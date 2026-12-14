package runtimeidentity

import (
	"context"
	"crypto/ed25519"
	"encoding/base64"
	"encoding/json"
	"errors"
	"io"
	"mime"
	"net"
	"net/http"
	"strings"
	"sync"
	"time"

	"github.com/domainry/domainry-foundation/httpresponse"
	runtimeprincipal "github.com/domainry/praxis-identity-sdk/runtimeidentity"
	domain "github.com/domainry/praxis-identity/internal/domain/runtimeidentity"
	serviceidentity "github.com/domainry/praxis-identity/internal/domain/serviceidentity"
)

const serviceAudience = "praxis-identity"

var connectionTicketAudiences = map[string]struct{}{
	"praxis-control": {},
	"praxis-relay":   {},
}

var connectionTicketPurposes = map[string]map[string]struct{}{
	"praxis-control": {"control_runtime": {}},
	"praxis-relay": {
		"relay_client_proxy": {},
		"relay_node_tunnel":  {},
	},
}

var audienceExchangeCapabilities = map[string]string{
	"praxis-runtime":     domain.RuntimeControlCapability,
	"praxis-llm-gateway": "model.invoke",
	"praxis-git-broker":  "git_repository.proxy",
}

type AudienceExchangeConfig struct {
	PublicOrigin         string
	Development          bool
	DevelopmentHTTPHosts []string
	TokenTTL             time.Duration
}

type IssueBootstrapCommand struct {
	Spec                  domain.BootstrapSpec
	RequestedCapabilities []string
	CreatedBy             string
	Now                   time.Time
}

type RevokePrincipalCommand struct {
	TenantID     string
	RuntimeID    string
	FencingToken string
	ActorID      string
	Now          time.Time
}

type IntrospectPrincipalQuery struct {
	AccessToken string
	Issuer      string
	Audience    string
	TenantID    string
	Now         time.Time
}

type PrincipalIntrospectionResult struct {
	Active bool
	Claims domain.PrincipalClaims
}

type ExchangeAudienceCommand struct {
	BaseClaims       domain.PrincipalClaims
	TargetAudience   string
	TargetCapability string
	Issuer           string
	TTL              time.Duration
	Now              time.Time
}

type Operations interface {
	runtimeprincipal.ReplayStore
	VerificationKeys() map[string]ed25519.PublicKey
	JSONWebKeySet() any
	IssueBootstrap(context.Context, IssueBootstrapCommand) (domain.BootstrapCredential, error)
	ExchangeBootstrap(context.Context, domain.ExchangeBootstrapInput) (domain.RuntimePrincipalToken, error)
	ExchangeAudience(context.Context, ExchangeAudienceCommand) (domain.RuntimePrincipalToken, error)
	IntrospectPrincipal(context.Context, IntrospectPrincipalQuery) (PrincipalIntrospectionResult, error)
	RevokePrincipal(context.Context, RevokePrincipalCommand) error
	IssueConnectionTicket(context.Context, domain.IssueConnectionTicketInput) (domain.ConnectionTicket, error)
	RecordRuntimeSecurityEvent(context.Context, domain.SecurityEvent) error
}

type Routes struct {
	operations       Operations
	verifier         servicePrincipalVerifier
	issuer           string
	tokenTTL         time.Duration
	audienceTokenTTL time.Duration
	now              func() time.Time
	mux              *http.ServeMux
	exchangeAttempts *attemptLimiter
	audienceAttempts *attemptLimiter
	exchangeSlots    chan struct{}
}

type servicePrincipalVerifier interface {
	VerifyServicePrincipal(string, string, string, serviceidentity.Grant, time.Time) (serviceidentity.PrincipalClaims, error)
}

func NewRoutes(operations Operations, verifier servicePrincipalVerifier, issuer string, tokenTTL time.Duration, audienceConfig AudienceExchangeConfig) (http.Handler, error) {
	if operations == nil || verifier == nil || strings.TrimSpace(issuer) == "" || tokenTTL <= 0 || tokenTTL > time.Hour ||
		audienceConfig.TokenTTL <= 0 || audienceConfig.TokenTTL > time.Hour {
		return nil, errors.New("runtime identity routes configuration is invalid")
	}
	runtimeVerifier, err := runtimeprincipal.NewVerifierWithOptions(
		strings.TrimRight(strings.TrimSpace(issuer), "/"), operations.VerificationKeys(), operations,
		runtimeprincipal.VerifierOptions{Development: audienceConfig.Development, DevelopmentHTTPHosts: audienceConfig.DevelopmentHTTPHosts},
	)
	if err != nil {
		return nil, errors.New("runtime audience exchange verifier configuration is invalid")
	}
	routes := &Routes{
		operations: operations, verifier: verifier, issuer: strings.TrimRight(strings.TrimSpace(issuer), "/"),
		tokenTTL: tokenTTL, audienceTokenTTL: audienceConfig.TokenTTL, now: func() time.Time { return time.Now().UTC() }, mux: http.NewServeMux(),
		exchangeAttempts: newAttemptLimiter(60, time.Minute, 4096), audienceAttempts: newAttemptLimiter(30, time.Minute, 65_536),
		exchangeSlots: make(chan struct{}, 64),
	}
	routes.mux.HandleFunc("GET /praxis/.well-known/jwks.json", routes.jwks)
	routes.mux.HandleFunc("POST /praxis/internal/runtime-bootstraps", routes.authorizeService("runtime_identity_bootstrap", "create", routes.issueBootstrap))
	routes.mux.HandleFunc("POST /praxis/internal/runtime-principals/introspect", routes.authorizeService("runtime_identity_principal", "introspect", routes.introspectPrincipal))
	routes.mux.HandleFunc("POST /praxis/internal/runtime-principals/revoke", routes.authorizeService("runtime_identity_principal", "revoke", routes.revokePrincipal))
	routes.mux.HandleFunc("POST /praxis/internal/connection-tickets", routes.authorizeService("connection_ticket", "create", routes.issueConnectionTicket))
	routes.mux.HandleFunc("POST /praxis/public/runtime-principals/exchange", routes.exchangeBootstrap)
	audienceExchange, err := runtimeVerifier.Require(runtimeprincipal.EndpointPolicy{
		Audience: "praxis-runtime", Capability: domain.RuntimeControlCapability, PublicOrigin: audienceConfig.PublicOrigin,
	}, http.HandlerFunc(routes.exchangeAudience))
	if err != nil {
		return nil, errors.New("runtime audience exchange endpoint configuration is invalid")
	}
	routes.mux.Handle("POST /praxis/public/runtime-principals/exchange-audience", audienceExchange)
	return routes, nil
}

type issueConnectionTicketRequest struct {
	RuntimeAccessToken string `json:"runtime_access_token"`
	RuntimeAudience    string `json:"runtime_audience"`
	Audience           string `json:"audience"`
	RouteID            string `json:"route_id"`
	Purpose            string `json:"purpose"`
	ProofKeyThumbprint string `json:"proof_key_thumbprint"`
	ExpiresInSeconds   int64  `json:"expires_in_seconds"`
}

func (issueConnectionTicketRequest) String() string   { return "[redacted connection ticket request]" }
func (issueConnectionTicketRequest) GoString() string { return "[redacted connection ticket request]" }

type issueConnectionTicketResponse struct {
	AccessToken           string    `json:"access_token"`
	TokenType             string    `json:"token_type"`
	ExpiresAt             time.Time `json:"expires_at"`
	TenantID              string    `json:"tenant_id"`
	UserID                string    `json:"user_id"`
	RuntimeID             string    `json:"runtime_id"`
	ExecutionProfile      string    `json:"execution_profile"`
	NodeID                string    `json:"node_id"`
	Audience              string    `json:"audience"`
	RouteID               string    `json:"route_id"`
	Purpose               string    `json:"purpose"`
	AuthorizationRevision string    `json:"authorization_revision"`
	ProofKeyThumbprint    string    `json:"proof_key_thumbprint"`
}

func (issueConnectionTicketResponse) String() string { return "[redacted connection ticket response]" }
func (issueConnectionTicketResponse) GoString() string {
	return "[redacted connection ticket response]"
}

func (routes *Routes) issueConnectionTicket(response http.ResponseWriter, request *http.Request, principal serviceidentity.PrincipalClaims) {
	var input issueConnectionTicketRequest
	if !decodeJSON(response, request, &input) {
		return
	}
	if _, allowed := connectionTicketAudiences[strings.TrimSpace(input.Audience)]; !allowed {
		writeError(response, http.StatusBadRequest, "invalid_ticket_audience")
		return
	}
	if _, allowed := connectionTicketPurposes[strings.TrimSpace(input.Audience)][strings.TrimSpace(input.Purpose)]; !allowed {
		writeError(response, http.StatusBadRequest, "invalid_ticket_purpose")
		return
	}
	if input.ExpiresInSeconds < 1 || input.ExpiresInSeconds > int64(domain.MaxConnectionTicketTTL/time.Second) {
		writeError(response, http.StatusBadRequest, "invalid_request")
		return
	}
	ticket, err := routes.operations.IssueConnectionTicket(
		request.Context(),
		domain.IssueConnectionTicketInput{
			RuntimeAccessToken: input.RuntimeAccessToken, RuntimeAudience: input.RuntimeAudience,
			TicketAudience: input.Audience, RouteID: input.RouteID, Purpose: input.Purpose, TenantID: principal.TenantID,
			AuthorizedParty: principal.Subject, Issuer: routes.issuer,
			ProofKeyThumbprint: input.ProofKeyThumbprint,
			TTL:                time.Duration(input.ExpiresInSeconds) * time.Second, Now: routes.now(),
		},
	)
	if errors.Is(err, domain.ErrForbidden) || errors.Is(err, domain.ErrNotFound) {
		routes.recordSecurityRejection(request.Context(), domain.SecurityEvent{
			TenantID: principal.TenantID,
			Event:    domain.SecurityEventConnectionTicketRejected, Outcome: domain.SecurityEventRejected,
			ActorID: principal.Subject, ResourceKind: domain.SecurityResourceRequestTarget,
			ResourceDigest: domain.SecurityResourceDigest(
				domain.SecurityResourceRequestTarget,
				strings.Join([]string{input.RouteID, input.Audience, input.Purpose, input.RuntimeAccessToken}, "\x00"),
			),
			Audience: input.Audience, Capability: "connection_ticket.create", Purpose: input.Purpose,
			Reason: domain.SecurityReasonRuntimePrincipalInvalid, OccurredAt: routes.now(),
		})
		writeError(response, http.StatusForbidden, "runtime_principal_invalid")
		return
	}
	if err != nil {
		writeDomainError(response, err)
		return
	}
	claims := ticket.Claims
	writeJSON(response, http.StatusCreated, issueConnectionTicketResponse{
		AccessToken: ticket.AccessToken, TokenType: ticket.TokenType, ExpiresAt: ticket.ExpiresAt,
		TenantID: claims.TenantID, UserID: claims.UserID, RuntimeID: claims.RuntimeID, ExecutionProfile: claims.ExecutionProfile, NodeID: claims.NodeID,
		Audience: claims.Audience, RouteID: claims.RouteID, Purpose: claims.Purpose, AuthorizationRevision: claims.AuthorizationRevision,
		ProofKeyThumbprint: claims.ProofKeyThumbprint,
	})
}

type introspectPrincipalRequest struct {
	AccessToken string `json:"access_token"`
	Audience    string `json:"audience"`
}

func (introspectPrincipalRequest) String() string {
	return "[redacted runtime principal introspection request]"
}
func (introspectPrincipalRequest) GoString() string {
	return "[redacted runtime principal introspection request]"
}

type introspectPrincipalResponse struct {
	Active                bool                     `json:"active"`
	ExpiresAt             time.Time                `json:"expires_at,omitempty"`
	TenantID              string                   `json:"tenant_id,omitempty"`
	UserID                string                   `json:"user_id,omitempty"`
	RuntimeID             string                   `json:"runtime_id,omitempty"`
	ExecutionProfile      string                   `json:"execution_profile,omitempty"`
	NodeID                string                   `json:"node_id,omitempty"`
	ImageDigest           string                   `json:"image_digest,omitempty"`
	Audience              string                   `json:"audience,omitempty"`
	FencingRevision       string                   `json:"fencing_revision,omitempty"`
	AuthorizationRevision string                   `json:"authorization_revision,omitempty"`
	CapabilityGrants      []domain.CapabilityGrant `json:"capability_grants,omitempty"`
	OrgID                 string                   `json:"org_id,omitempty"`
	OrgScopeIDs           []string                 `json:"org_scope_ids,omitempty"`
	SupportOrgID          string                   `json:"support_org_id,omitempty"`
	SupportOrgScopeIDs    []string                 `json:"support_org_scope_ids,omitempty"`
	ReportingScopeUserIDs []string                 `json:"reporting_scope_user_ids,omitempty"`
	Assurance             string                   `json:"assurance,omitempty"`
	PublicKeyThumbprint   string                   `json:"public_key_thumbprint,omitempty"`
}

func (routes *Routes) introspectPrincipal(response http.ResponseWriter, request *http.Request, principal serviceidentity.PrincipalClaims) {
	var input introspectPrincipalRequest
	if !decodeJSON(response, request, &input) {
		return
	}
	result, err := routes.operations.IntrospectPrincipal(request.Context(), IntrospectPrincipalQuery{
		AccessToken: input.AccessToken, Issuer: routes.issuer, Audience: input.Audience,
		TenantID: principal.TenantID, Now: routes.now(),
	})
	if errors.Is(err, domain.ErrForbidden) || errors.Is(err, domain.ErrNotFound) {
		routes.recordSecurityRejection(request.Context(), domain.SecurityEvent{
			TenantID: principal.TenantID,
			Event:    domain.SecurityEventPrincipalIntrospectionRejected, Outcome: domain.SecurityEventRejected,
			ActorID: principal.Subject, ResourceKind: domain.SecurityResourceRequestTarget,
			ResourceDigest: domain.SecurityResourceDigest(
				domain.SecurityResourceRequestTarget, input.Audience+"\x00"+input.AccessToken,
			),
			Audience: input.Audience, Reason: domain.SecurityReasonRuntimePrincipalInvalid, OccurredAt: routes.now(),
		})
		writeJSON(response, http.StatusOK, introspectPrincipalResponse{Active: false})
		return
	}
	if err != nil {
		writeDomainError(response, err)
		return
	}
	if !result.Active {
		writeJSON(response, http.StatusOK, introspectPrincipalResponse{Active: false})
		return
	}
	claims := result.Claims
	writeJSON(response, http.StatusOK, introspectPrincipalResponse{
		Active: true, ExpiresAt: claims.ExpiresAt, TenantID: claims.TenantID, UserID: claims.UserID,
		RuntimeID: claims.RuntimeID, ExecutionProfile: claims.ExecutionProfile, NodeID: claims.NodeID, ImageDigest: claims.ImageDigest,
		Audience:              claims.Audience,
		FencingRevision:       claims.FencingRevision,
		AuthorizationRevision: claims.Authorization.AuthorizationRevision,
		CapabilityGrants:      claims.Authorization.Grants, OrgID: claims.Authorization.OrgID,
		OrgScopeIDs: claims.Authorization.OrgScopeIDs, SupportOrgID: claims.Authorization.SupportOrgID,
		SupportOrgScopeIDs: claims.Authorization.SupportOrgScopeIDs, ReportingScopeUserIDs: claims.Authorization.ReportingScopeUserIDs,
		Assurance: claims.Assurance, PublicKeyThumbprint: claims.PublicKeyThumbprint,
	})
}

type revokePrincipalRequest struct {
	TenantID     string `json:"tenant_id"`
	RuntimeID    string `json:"runtime_id"`
	FencingToken string `json:"fencing_token"`
}

func (revokePrincipalRequest) String() string {
	return "[redacted runtime principal revocation request]"
}
func (revokePrincipalRequest) GoString() string {
	return "[redacted runtime principal revocation request]"
}

func (routes *Routes) revokePrincipal(response http.ResponseWriter, request *http.Request, principal serviceidentity.PrincipalClaims) {
	var input revokePrincipalRequest
	if !decodeJSON(response, request, &input) {
		return
	}
	if strings.TrimSpace(input.TenantID) != principal.TenantID {
		routes.recordSecurityRejection(request.Context(), domain.SecurityEvent{
			TenantID: principal.TenantID,
			Event:    domain.SecurityEventPrincipalRevokeRejected, Outcome: domain.SecurityEventRejected,
			ActorID: principal.Subject, ResourceKind: domain.SecurityResourceRequestTarget,
			ResourceDigest: domain.SecurityResourceDigest(
				domain.SecurityResourceRequestTarget, input.TenantID+"\x00"+input.RuntimeID,
			),
			Reason: domain.SecurityReasonTenantScopeMismatch, OccurredAt: routes.now(),
		})
		writeError(response, http.StatusForbidden, "tenant_scope_mismatch")
		return
	}
	err := routes.operations.RevokePrincipal(request.Context(), RevokePrincipalCommand{
		TenantID: input.TenantID, RuntimeID: input.RuntimeID, FencingToken: input.FencingToken,
		ActorID: principal.Subject, Now: routes.now(),
	})
	if err != nil {
		if errors.Is(err, domain.ErrForbidden) || errors.Is(err, domain.ErrNotFound) || errors.Is(err, domain.ErrConflict) {
			routes.recordSecurityRejection(request.Context(), domain.SecurityEvent{
				TenantID: principal.TenantID,
				Event:    domain.SecurityEventPrincipalRevokeRejected, Outcome: domain.SecurityEventRejected,
				ActorID: principal.Subject, ResourceKind: domain.SecurityResourceRequestTarget,
				ResourceDigest: domain.SecurityResourceDigest(domain.SecurityResourceRequestTarget, input.RuntimeID),
				Reason:         domain.SecurityReasonRuntimePrincipalInvalid, OccurredAt: routes.now(),
			})
		}
		writeDomainError(response, err)
		return
	}
	response.WriteHeader(http.StatusNoContent)
}

func (routes *Routes) ServeHTTP(response http.ResponseWriter, request *http.Request) {
	response.Header().Set("Cache-Control", "no-store")
	response.Header().Set("Content-Security-Policy", "default-src 'none'; frame-ancestors 'none'")
	response.Header().Set("X-Content-Type-Options", "nosniff")
	response.Header().Set("Referrer-Policy", "no-referrer")
	routes.mux.ServeHTTP(response, request)
}

func (routes *Routes) jwks(response http.ResponseWriter, _ *http.Request) {
	response.Header().Set("Cache-Control", "public, max-age=300")
	writeJSON(response, http.StatusOK, routes.operations.JSONWebKeySet())
}

type issueBootstrapRequest struct {
	TenantID         string   `json:"tenant_id"`
	UserID           string   `json:"user_id"`
	RuntimeID        string   `json:"runtime_id"`
	ExecutionProfile string   `json:"execution_profile"`
	NodeID           string   `json:"node_id"`
	ImageDigest      string   `json:"image_digest"`
	FencingToken     string   `json:"fencing_token"`
	Audience         string   `json:"audience"`
	Capabilities     []string `json:"capabilities"`
	ExpiresInSeconds int64    `json:"expires_in_seconds"`
}

func (issueBootstrapRequest) String() string   { return "[redacted runtime bootstrap issue request]" }
func (issueBootstrapRequest) GoString() string { return "[redacted runtime bootstrap issue request]" }

type issueBootstrapResponse struct {
	BootstrapID string    `json:"bootstrap_id"`
	Secret      string    `json:"bootstrap_secret"`
	ExpiresAt   time.Time `json:"expires_at"`
}

func (issueBootstrapResponse) String() string   { return "[redacted runtime bootstrap response]" }
func (issueBootstrapResponse) GoString() string { return "[redacted runtime bootstrap response]" }

func (routes *Routes) issueBootstrap(response http.ResponseWriter, request *http.Request, principal serviceidentity.PrincipalClaims) {
	var input issueBootstrapRequest
	if !decodeJSON(response, request, &input) {
		return
	}
	if principal.TenantID != strings.TrimSpace(input.TenantID) {
		routes.recordSecurityRejection(request.Context(), domain.SecurityEvent{
			TenantID: principal.TenantID,
			Event:    domain.SecurityEventBootstrapIssueRejected, Outcome: domain.SecurityEventRejected,
			ActorID: principal.Subject, ResourceKind: domain.SecurityResourceRequestTarget,
			ResourceDigest: domain.SecurityResourceDigest(
				domain.SecurityResourceRequestTarget,
				strings.Join([]string{input.TenantID, input.UserID, input.RuntimeID}, "\x00"),
			),
			Reason: domain.SecurityReasonTenantScopeMismatch, OccurredAt: routes.now(),
		})
		writeError(response, http.StatusForbidden, "tenant_scope_mismatch")
		return
	}
	if input.ExpiresInSeconds < 1 || input.ExpiresInSeconds > int64(domain.MaxBootstrapTTL/time.Second) {
		writeError(response, http.StatusBadRequest, "invalid_request")
		return
	}
	now := routes.now()
	credential, err := routes.operations.IssueBootstrap(request.Context(), IssueBootstrapCommand{
		Spec: domain.BootstrapSpec{
			TenantID: input.TenantID, UserID: input.UserID, RuntimeID: input.RuntimeID, ExecutionProfile: input.ExecutionProfile, NodeID: input.NodeID,
			ImageDigest: input.ImageDigest, FencingToken: input.FencingToken, Audience: input.Audience,
			ExpiresAt: now.Add(time.Duration(input.ExpiresInSeconds) * time.Second),
		},
		RequestedCapabilities: input.Capabilities, CreatedBy: principal.Subject, Now: now,
	})
	if err != nil {
		if errors.Is(err, domain.ErrForbidden) || errors.Is(err, domain.ErrNotFound) {
			routes.recordSecurityRejection(request.Context(), domain.SecurityEvent{
				TenantID: principal.TenantID,
				Event:    domain.SecurityEventBootstrapIssueRejected, Outcome: domain.SecurityEventRejected,
				ActorID: principal.Subject, ResourceKind: domain.SecurityResourceRequestTarget,
				ResourceDigest: domain.SecurityResourceDigest(
					domain.SecurityResourceRequestTarget,
					strings.Join([]string{input.UserID, input.RuntimeID, input.Audience}, "\x00"),
				),
				Reason: domain.SecurityReasonAuthorizationDenied, OccurredAt: routes.now(),
			})
		}
		writeDomainError(response, err)
		return
	}
	writeJSON(response, http.StatusCreated, issueBootstrapResponse{BootstrapID: credential.BootstrapID, Secret: credential.Secret, ExpiresAt: credential.ExpiresAt})
}

type exchangeBootstrapRequest struct {
	BootstrapID string `json:"bootstrap_id"`
	Secret      string `json:"bootstrap_secret"`
	PublicKey   string `json:"public_key"`
	Nonce       string `json:"nonce"`
	Signature   string `json:"signature"`
}

func (exchangeBootstrapRequest) String() string {
	return "[redacted runtime bootstrap exchange request]"
}
func (exchangeBootstrapRequest) GoString() string {
	return "[redacted runtime bootstrap exchange request]"
}

type exchangeBootstrapResponse struct {
	AccessToken           string                   `json:"access_token"`
	TokenType             string                   `json:"token_type"`
	ExpiresAt             time.Time                `json:"expires_at"`
	TenantID              string                   `json:"tenant_id"`
	UserID                string                   `json:"user_id"`
	RuntimeID             string                   `json:"runtime_id"`
	ExecutionProfile      string                   `json:"execution_profile"`
	Audience              string                   `json:"audience"`
	FencingRevision       string                   `json:"fencing_revision"`
	AuthorizationRevision string                   `json:"authorization_revision"`
	CapabilityGrants      []domain.CapabilityGrant `json:"capability_grants"`
	OrgID                 string                   `json:"org_id,omitempty"`
	OrgScopeIDs           []string                 `json:"org_scope_ids,omitempty"`
	SupportOrgID          string                   `json:"support_org_id,omitempty"`
	SupportOrgScopeIDs    []string                 `json:"support_org_scope_ids,omitempty"`
	ReportingScopeUserIDs []string                 `json:"reporting_scope_user_ids,omitempty"`
	Assurance             string                   `json:"assurance"`
	PublicKeyThumbprint   string                   `json:"public_key_thumbprint"`
}

func (exchangeBootstrapResponse) String() string   { return "[redacted runtime principal response]" }
func (exchangeBootstrapResponse) GoString() string { return "[redacted runtime principal response]" }

func (routes *Routes) exchangeBootstrap(response http.ResponseWriter, request *http.Request) {
	if !routes.exchangeAttempts.Allow(remoteAddress(request), routes.now()) {
		response.Header().Set("Retry-After", "60")
		writeError(response, http.StatusTooManyRequests, "rate_limited")
		return
	}
	select {
	case routes.exchangeSlots <- struct{}{}:
		defer func() { <-routes.exchangeSlots }()
	default:
		writeError(response, http.StatusServiceUnavailable, "exchange_busy")
		return
	}
	var input exchangeBootstrapRequest
	if !decodeJSON(response, request, &input) {
		return
	}
	publicKey, publicErr := base64.RawURLEncoding.DecodeString(strings.TrimSpace(input.PublicKey))
	nonce, nonceErr := base64.RawURLEncoding.DecodeString(strings.TrimSpace(input.Nonce))
	signature, signatureErr := base64.RawURLEncoding.DecodeString(strings.TrimSpace(input.Signature))
	if publicErr != nil || nonceErr != nil || signatureErr != nil {
		writeError(response, http.StatusBadRequest, "invalid_request")
		return
	}
	token, err := routes.operations.ExchangeBootstrap(request.Context(), domain.ExchangeBootstrapInput{
		BootstrapID: input.BootstrapID, Secret: input.Secret, PublicKey: publicKey, Nonce: nonce,
		Signature: signature, Now: routes.now(), Issuer: routes.issuer, TokenTTL: routes.tokenTTL,
	})
	if err != nil {
		if errors.Is(err, domain.ErrNotFound) || errors.Is(err, domain.ErrForbidden) {
			routes.recordSecurityRejection(request.Context(), domain.SecurityEvent{
				Event: domain.SecurityEventBootstrapExchangeRejected, Outcome: domain.SecurityEventRejected,
				ResourceKind:   domain.SecurityResourceRequestTarget,
				ResourceDigest: domain.SecurityResourceDigest(domain.SecurityResourceRequestTarget, input.BootstrapID),
				Reason:         domain.SecurityReasonBootstrapInvalid, OccurredAt: routes.now(),
			})
			writeError(response, http.StatusForbidden, "bootstrap_invalid")
			return
		}
		writeDomainError(response, err)
		return
	}
	if token.Replayed {
		response.Header().Set("Idempotency-Replayed", "true")
	}
	writeJSON(response, http.StatusOK, exchangeBootstrapResponse{
		AccessToken: token.AccessToken, TokenType: token.TokenType, ExpiresAt: token.ExpiresAt,
		TenantID: token.TenantID, UserID: token.UserID, RuntimeID: token.RuntimeID, ExecutionProfile: token.ExecutionProfile, Audience: token.Audience,
		FencingRevision:       token.FencingRevision,
		AuthorizationRevision: token.Authorization.AuthorizationRevision,
		CapabilityGrants:      token.Authorization.Grants, OrgID: token.Authorization.OrgID,
		OrgScopeIDs: token.Authorization.OrgScopeIDs, SupportOrgID: token.Authorization.SupportOrgID,
		SupportOrgScopeIDs: token.Authorization.SupportOrgScopeIDs, ReportingScopeUserIDs: token.Authorization.ReportingScopeUserIDs,
		Assurance: token.Assurance, PublicKeyThumbprint: token.PublicKeyThumbprint,
	})
}

type exchangeAudienceRequest struct {
	Audience string `json:"audience"`
}

func (routes *Routes) exchangeAudience(response http.ResponseWriter, request *http.Request) {
	if request.URL.RawQuery != "" || request.Header.Get("Origin") != "" || request.Header.Get("Cookie") != "" ||
		request.Header.Get("Forwarded") != "" || request.Header.Get("X-Forwarded-For") != "" {
		writeError(response, http.StatusBadRequest, "invalid_request")
		return
	}
	principal, ok := runtimeprincipal.PrincipalFromContext(request.Context())
	if !ok || principal.Audience != "praxis-runtime" || principal.Assurance != runtimeprincipal.RuntimeKeyAssurance {
		writeError(response, http.StatusForbidden, "runtime_principal_invalid")
		return
	}
	if !routes.audienceAttempts.Allow(principal.TenantID+"\x00"+principal.RuntimeID, routes.now()) {
		response.Header().Set("Retry-After", "60")
		writeError(response, http.StatusTooManyRequests, "rate_limited")
		return
	}
	select {
	case routes.exchangeSlots <- struct{}{}:
		defer func() { <-routes.exchangeSlots }()
	default:
		writeError(response, http.StatusServiceUnavailable, "exchange_busy")
		return
	}
	var input exchangeAudienceRequest
	if !decodeJSON(response, request, &input) {
		return
	}
	input.Audience = strings.TrimSpace(input.Audience)
	capability, allowed := audienceExchangeCapabilities[input.Audience]
	if !allowed {
		writeError(response, http.StatusBadRequest, "invalid_audience")
		return
	}
	token, err := routes.operations.ExchangeAudience(request.Context(), ExchangeAudienceCommand{
		BaseClaims: runtimePrincipalClaims(principal), TargetAudience: input.Audience, TargetCapability: capability,
		Issuer: routes.issuer, TTL: routes.audienceTokenTTL, Now: routes.now(),
	})
	if errors.Is(err, domain.ErrForbidden) || errors.Is(err, domain.ErrNotFound) {
		routes.recordSecurityRejection(request.Context(), domain.SecurityEvent{
			TenantID: principal.TenantID, RuntimeID: principal.RuntimeID,
			Event: domain.SecurityEventAudienceTokenRejected, Outcome: domain.SecurityEventRejected,
			ActorID: principal.Subject, ResourceKind: domain.SecurityResourcePrincipalToken,
			ResourceDigest: domain.SecurityResourceDigest(domain.SecurityResourcePrincipalToken, principal.TokenID),
			Audience:       input.Audience, Capability: capability,
			Reason: domain.SecurityReasonRuntimePrincipalInvalid, OccurredAt: routes.now(),
		})
		writeError(response, http.StatusForbidden, "runtime_principal_invalid")
		return
	}
	if err != nil {
		writeDomainError(response, err)
		return
	}
	writeJSON(response, http.StatusCreated, exchangeBootstrapResponse{
		AccessToken: token.AccessToken, TokenType: token.TokenType, ExpiresAt: token.ExpiresAt,
		TenantID: token.TenantID, UserID: token.UserID, RuntimeID: token.RuntimeID, ExecutionProfile: token.ExecutionProfile,
		Audience: token.Audience, FencingRevision: token.FencingRevision,
		AuthorizationRevision: token.Authorization.AuthorizationRevision, CapabilityGrants: token.Authorization.Grants,
		OrgID: token.Authorization.OrgID, OrgScopeIDs: token.Authorization.OrgScopeIDs,
		SupportOrgID: token.Authorization.SupportOrgID, SupportOrgScopeIDs: token.Authorization.SupportOrgScopeIDs,
		ReportingScopeUserIDs: token.Authorization.ReportingScopeUserIDs,
		Assurance:             token.Assurance, PublicKeyThumbprint: token.PublicKeyThumbprint,
	})
}

func runtimePrincipalClaims(principal runtimeprincipal.Principal) domain.PrincipalClaims {
	grants := make([]domain.CapabilityGrant, 0, len(principal.Authorization.Grants))
	for _, grant := range principal.Authorization.Grants {
		grants = append(grants, domain.CapabilityGrant{Capability: grant.Capability, DataScopes: append([]string(nil), grant.DataScopes...)})
	}
	return domain.PrincipalClaims{
		Issuer: principal.Issuer, Subject: principal.Subject, Audience: principal.Audience, TokenID: principal.TokenID,
		TenantID: principal.TenantID, UserID: principal.UserID, RuntimeID: principal.RuntimeID,
		ExecutionProfile: principal.ExecutionProfile, NodeID: principal.NodeID, ImageDigest: principal.ImageDigest,
		FencingRevision: principal.FencingRevision,
		Authorization: domain.AuthorizationSnapshot{
			AuthorizationRevision: principal.Authorization.AuthorizationRevision, OrgID: principal.Authorization.OrgID,
			OrgScopeIDs: append([]string(nil), principal.Authorization.OrgScopeIDs...), SupportOrgID: principal.Authorization.SupportOrgID,
			SupportOrgScopeIDs:    append([]string(nil), principal.Authorization.SupportOrgScopeIDs...),
			ReportingScopeUserIDs: append([]string(nil), principal.Authorization.ReportingScopeUserIDs...), Grants: grants,
		},
		Assurance: principal.Assurance, PublicKeyThumbprint: principal.PublicKeyThumbprint,
		IssuedAt: principal.IssuedAt, ExpiresAt: principal.ExpiresAt,
	}
}

func (routes *Routes) recordSecurityRejection(ctx context.Context, event domain.SecurityEvent) {
	if routes == nil || routes.operations == nil {
		return
	}
	event = event.Normalize()
	if event.Validate() != nil || event.Outcome != domain.SecurityEventRejected {
		return
	}
	if ctx == nil {
		ctx = context.Background()
	} else {
		ctx = context.WithoutCancel(ctx)
	}
	auditContext, cancel := context.WithTimeout(ctx, 500*time.Millisecond)
	defer cancel()
	_ = routes.operations.RecordRuntimeSecurityEvent(auditContext, event)
}

type attemptWindow struct {
	startedAt time.Time
	count     int
}

type attemptLimiter struct {
	mu      sync.Mutex
	limit   int
	window  time.Duration
	maxKeys int
	entries map[string]attemptWindow
}

func newAttemptLimiter(limit int, window time.Duration, maxKeys int) *attemptLimiter {
	return &attemptLimiter{limit: limit, window: window, maxKeys: maxKeys, entries: map[string]attemptWindow{}}
}

func (limiter *attemptLimiter) Allow(key string, now time.Time) bool {
	limiter.mu.Lock()
	defer limiter.mu.Unlock()
	key = strings.TrimSpace(key)
	if key == "" {
		key = "unknown"
	}
	entry, found := limiter.entries[key]
	if found && now.Sub(entry.startedAt) < limiter.window {
		if entry.count >= limiter.limit {
			return false
		}
		entry.count++
		limiter.entries[key] = entry
		return true
	}
	if len(limiter.entries) >= limiter.maxKeys {
		for candidate, value := range limiter.entries {
			if now.Sub(value.startedAt) >= limiter.window {
				delete(limiter.entries, candidate)
			}
		}
		if len(limiter.entries) >= limiter.maxKeys {
			return false
		}
	}
	limiter.entries[key] = attemptWindow{startedAt: now, count: 1}
	return true
}

func remoteAddress(request *http.Request) string {
	host, _, err := net.SplitHostPort(strings.TrimSpace(request.RemoteAddr))
	if err == nil && host != "" {
		return host
	}
	return strings.TrimSpace(request.RemoteAddr)
}

type serviceHandler func(http.ResponseWriter, *http.Request, serviceidentity.PrincipalClaims)

func (routes *Routes) authorizeService(resource, action string, next serviceHandler) http.HandlerFunc {
	return func(response http.ResponseWriter, request *http.Request) {
		token, ok := bearerToken(request)
		if !ok {
			response.Header().Set("WWW-Authenticate", "Bearer")
			writeError(response, http.StatusUnauthorized, "service_token_required")
			return
		}
		principal, err := routes.verifier.VerifyServicePrincipal(
			token, routes.issuer, serviceAudience, serviceidentity.Grant{Resource: resource, Action: action}, routes.now(),
		)
		if err != nil {
			response.Header().Set("WWW-Authenticate", "Bearer")
			writeError(response, http.StatusUnauthorized, "service_token_invalid")
			return
		}
		next(response, request, principal)
	}
}

func bearerToken(request *http.Request) (string, bool) {
	values := request.Header.Values("Authorization")
	if len(values) != 1 {
		return "", false
	}
	parts := strings.Fields(values[0])
	if len(parts) != 2 || !strings.EqualFold(parts[0], "Bearer") || strings.TrimSpace(parts[1]) == "" {
		return "", false
	}
	return parts[1], true
}

func decodeJSON(response http.ResponseWriter, request *http.Request, target any) bool {
	mediaType, parameters, err := mime.ParseMediaType(request.Header.Get("Content-Type"))
	if err != nil || mediaType != "application/json" || len(parameters) != 0 {
		writeError(response, http.StatusUnsupportedMediaType, "content_type_must_be_application_json")
		return false
	}
	request.Body = http.MaxBytesReader(response, request.Body, 64<<10)
	decoder := json.NewDecoder(request.Body)
	decoder.DisallowUnknownFields()
	if err := decoder.Decode(target); err != nil {
		writeError(response, http.StatusBadRequest, "invalid_json")
		return false
	}
	if err := decoder.Decode(&struct{}{}); !errors.Is(err, io.EOF) {
		writeError(response, http.StatusBadRequest, "invalid_json")
		return false
	}
	return true
}

func writeDomainError(response http.ResponseWriter, err error) {
	switch {
	case errors.Is(err, domain.ErrInvalid):
		writeError(response, http.StatusBadRequest, "invalid_request")
	case errors.Is(err, domain.ErrForbidden):
		writeError(response, http.StatusForbidden, "forbidden")
	case errors.Is(err, domain.ErrConflict):
		writeError(response, http.StatusConflict, "conflict")
	case errors.Is(err, domain.ErrNotFound):
		writeError(response, http.StatusNotFound, "not_found")
	default:
		writeError(response, http.StatusInternalServerError, "internal_error")
	}
}

func writeError(response http.ResponseWriter, status int, code string) {
	httpresponse.WriteJSON(response, status, struct {
		Code string `json:"code"`
	}{Code: code})
}

func writeJSON(response http.ResponseWriter, status int, value any) {
	response.Header().Set("Content-Type", "application/json")
	response.WriteHeader(status)
	_ = json.NewEncoder(response).Encode(value)
}
