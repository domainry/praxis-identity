package accountsecurity

import (
	"context"
	"encoding/json"
	"errors"
	"math"
	"net/http"
	"net/url"
	"sort"
	"strconv"
	"strings"
	"time"

	"github.com/domainry/domainry-foundation/httpresponse"
	identitysdk "github.com/domainry/domainry-identity-sdk"
	identityhttpmiddleware "github.com/domainry/domainry-identity-sdk/httpmiddleware"
	domain "github.com/domainry/praxis-identity/internal/domain/accountsecurity"
	domainservice "github.com/domainry/praxis-identity/internal/domain/serviceidentity"
	protocol "github.com/domainry/praxis-protocol/go/v9"
	"github.com/domainry/praxis-protocol/go/v9/managementhttp"
)

type Operations interface {
	Read(context.Context, string, string) (domain.Profile, error)
	BeginFactorRevocation(context.Context, domain.FactorRevocation, string) (domain.Challenge, error)
	RevokeFactor(context.Context, domain.FactorRevocation, string, string, string) error
	Now() time.Time
}

type ManagementSecurity interface {
	RecordManagementSecurityEvent(context.Context, domainservice.ManagementSecurityEvent) error
	AllowManagementRequest(context.Context, domainservice.ManagementRateLimitRequest) (domainservice.ManagementRateLimitDecision, error)
}

type ManagementRoutes struct {
	operations Operations
	security   ManagementSecurity
	policies   map[string]ManagementEndpointPolicy
	transport  http.Handler
}

func NewManagementRoutes(
	operations Operations,
	security ManagementSecurity,
	middleware *identityhttpmiddleware.Middleware,
	allowedOrigins []string,
) (http.Handler, error) {
	if operations == nil || security == nil || middleware == nil {
		return nil, errors.New("Account Security management routes configuration is invalid")
	}
	origins, err := normalizeOrigins(allowedOrigins)
	if err != nil {
		return nil, err
	}
	policies, err := buildManagementEndpointPolicies(origins)
	if err != nil {
		return nil, err
	}
	routes := &ManagementRoutes{
		operations: operations, security: security,
		policies: make(map[string]ManagementEndpointPolicy, len(policies)),
	}
	securityPolicies := make([]protocol.ManagementEndpointSecurityPolicy, len(policies))
	for index, policy := range policies {
		routes.policies[policy.ID] = policy
		securityPolicies[index] = policy.ManagementEndpointSecurityPolicy
	}
	registry, err := managementhttp.New(managementhttp.Config{
		Policies: securityPolicies, Reject: writeTransportRejection,
		Observe: routes.observeTransportRejection, Principal: managementPrincipalFacts,
	})
	if err != nil {
		return nil, err
	}
	for _, policy := range policies {
		var endpoint http.Handler
		switch policy.ID {
		case managementPolicyRead:
			endpoint = http.HandlerFunc(routes.read)
		case managementPolicyRevoke, managementPolicyRevokeChallenge:
			endpoint = http.HandlerFunc(routes.revokeFactor)
		default:
			return nil, errors.New("Account Security management endpoint policy is unknown")
		}
		secured := managementGuard(middleware, policy, routes.requireAccept(endpoint))
		if err := registry.Handle(policy.ID, secured); err != nil {
			return nil, err
		}
	}
	routes.transport, err = registry.Handler()
	if err != nil {
		return nil, err
	}
	return routes, nil
}

func (routes *ManagementRoutes) ServeHTTP(response http.ResponseWriter, request *http.Request) {
	routes.transport.ServeHTTP(response, request)
}

func managementGuard(middleware *identityhttpmiddleware.Middleware, policy ManagementEndpointPolicy, next http.Handler) http.Handler {
	handler := middleware.RequirePermission(policy.Permission, next)
	handler = middleware.RequirePasswordChanged(handler)
	return middleware.Authenticate(handler)
}

type credentialResponse struct {
	PasswordUpdatedAt  string `json:"password_updated_at,omitempty"`
	LastLoginAt        string `json:"last_login_at,omitempty"`
	MustChangePassword bool   `json:"must_change_password"`
}

type factorResponse struct {
	FactorID   string `json:"factor_id"`
	Type       string `json:"type"`
	Label      string `json:"label,omitempty"`
	Provider   string `json:"provider,omitempty"`
	Status     string `json:"status"`
	VerifiedAt string `json:"verified_at,omitempty"`
	LastUsedAt string `json:"last_used_at,omitempty"`
	CreatedAt  string `json:"created_at,omitempty"`
}

type profileResponse struct {
	Credential           *credentialResponse `json:"credential,omitempty"`
	Factors              []factorResponse    `json:"factors"`
	MFAEnabled           bool                `json:"mfa_enabled"`
	ActiveSessions       int                 `json:"active_sessions"`
	ExternalAccountCount int                 `json:"external_account_count"`
	Locked               bool                `json:"locked"`
}

func (routes *ManagementRoutes) read(response http.ResponseWriter, request *http.Request) {
	identity, principal, ok := managementPrincipal(request)
	if !ok || !routes.allowRequest(response, request, principal) {
		return
	}
	profile, err := routes.operations.Read(request.Context(), identity.AccessToken, request.PathValue("userID"))
	if err != nil {
		writeDomainError(response, err)
		return
	}
	writeJSON(response, http.StatusOK, presentProfile(profile))
}

type revokeFactorRequest struct {
	ChallengeState   string `json:"challenge_state,omitempty"`
	VerificationCode string `json:"verification_code,omitempty"`
	Confirmation     string `json:"confirmation"`
}

func (routes *ManagementRoutes) revokeFactor(response http.ResponseWriter, request *http.Request) {
	identity, principal, ok := managementPrincipal(request)
	if !ok || !routes.allowRequest(response, request, principal) {
		return
	}
	transport, _ := managementhttp.PolicyFromContext(request.Context())
	policy := routes.policies[transport.ID]
	var input revokeFactorRequest
	if err := managementhttp.DecodeStrictJSON(request, policy.ManagementEndpointSecurityPolicy, &input); err != nil {
		routes.recordRequestRejection(request, managementhttp.DecodeErrorCode(err))
		writeError(response, http.StatusBadRequest, "invalid_request")
		return
	}
	intent := domain.FactorRevocation{Principal: principal, TargetUserID: request.PathValue("userID"), FactorID: request.PathValue("factorID"),
		IdempotencyKey: request.Header.Get("Idempotency-Key")}
	if transport.ID == managementPolicyRevokeChallenge {
		if input.ChallengeState != "" || input.VerificationCode != "" {
			writeDomainError(response, domain.ErrInvalid)
			return
		}
		challenge, err := routes.operations.BeginFactorRevocation(request.Context(), intent, identity.AccessToken)
		if err != nil {
			writeDomainError(response, err)
			return
		}
		writeJSON(response, http.StatusOK, struct {
			State           string `json:"state"`
			ExpiresAtMillis int64  `json:"expires_at_ms"`
		}{challenge.State, challenge.ExpiresAt.UnixMilli()})
		return
	}
	err := routes.operations.RevokeFactor(request.Context(), intent, identity.AccessToken, input.ChallengeState, input.VerificationCode)
	input.ChallengeState, input.VerificationCode = "", ""
	if err != nil {
		writeDomainError(response, err)
		return
	}
	writeJSON(response, http.StatusOK, map[string]string{
		"status": "revoked", "factor_id": request.PathValue("factorID"),
	})
}

func managementPrincipal(request *http.Request) (identitysdk.RequestIdentity, domain.Principal, bool) {
	if request == nil {
		return identitysdk.RequestIdentity{}, domain.Principal{}, false
	}
	identity, ok := identitysdk.RequestIdentityFromContext(request.Context())
	if !ok || !identity.Principal.Known || identity.Principal.Workload != nil || identity.AccessToken == "" {
		return identitysdk.RequestIdentity{}, domain.Principal{}, false
	}
	principal := domain.Principal{
		TenantID: identity.Principal.TenantID, UserID: identity.Principal.UserID,
		AuthorizationRevision: identity.Principal.AuthorizationRevision,
	}
	return identity, principal, principal.Validate() == nil
}

func presentProfile(profile domain.Profile) profileResponse {
	result := profileResponse{
		Factors:    make([]factorResponse, 0, len(profile.Factors)),
		MFAEnabled: profile.MFAEnabled, ActiveSessions: profile.ActiveSessions,
		ExternalAccountCount: profile.ExternalAccountCount, Locked: profile.Locked,
	}
	if profile.Credential != nil {
		result.Credential = &credentialResponse{
			PasswordUpdatedAt:  formatOptionalTime(profile.Credential.PasswordUpdatedAt),
			LastLoginAt:        formatOptionalTime(profile.Credential.LastLoginAt),
			MustChangePassword: profile.Credential.MustChangePassword,
		}
	}
	for _, factor := range profile.Factors {
		result.Factors = append(result.Factors, factorResponse{
			FactorID: factor.ID, Type: factor.Type, Label: factor.Label, Provider: factor.Provider, Status: factor.Status,
			VerifiedAt: formatOptionalTime(factor.VerifiedAt), LastUsedAt: formatOptionalTime(factor.LastUsedAt),
			CreatedAt: formatOptionalTime(factor.CreatedAt),
		})
	}
	return result
}

func formatOptionalTime(value time.Time) string {
	if value.IsZero() {
		return ""
	}
	return value.UTC().Format(time.RFC3339Nano)
}

func (routes *ManagementRoutes) requireAccept(next http.Handler) http.Handler {
	return http.HandlerFunc(func(response http.ResponseWriter, request *http.Request) {
		values := request.Header.Values("Accept")
		if len(values) != 1 || strings.ToLower(strings.TrimSpace(values[0])) != "application/json" {
			routes.recordRequestRejection(request, "accept_invalid")
			writeError(response, http.StatusBadRequest, "invalid_request")
			return
		}
		next.ServeHTTP(response, request)
	})
}

func (routes *ManagementRoutes) allowRequest(response http.ResponseWriter, request *http.Request, principal domain.Principal) bool {
	policy, ok := managementhttp.PolicyFromContext(request.Context())
	if !ok {
		writeError(response, http.StatusInternalServerError, "internal_error")
		return false
	}
	decision, err := routes.security.AllowManagementRequest(request.Context(), domainservice.ManagementRateLimitRequest{
		TenantID: principal.TenantID, UserID: principal.UserID, EndpointPolicy: policy.ID,
		Scope:           domainservice.ManagementRateLimitScopeTenantUserEndpoint,
		MaximumRequests: int64(policy.RateLimit.MaximumRequests), WindowSeconds: int64(policy.RateLimit.WindowSeconds),
	})
	if err != nil {
		writeError(response, http.StatusServiceUnavailable, "unavailable")
		return false
	}
	if !decision.Allowed {
		seconds := int64(math.Ceil(decision.RetryAfter.Seconds()))
		response.Header().Set("Retry-After", strconv.FormatInt(max(1, seconds), 10))
		routes.recordRequestRejection(request, "rate_limited")
		writeError(response, http.StatusTooManyRequests, "rate_limited")
		return false
	}
	return true
}

func normalizeOrigins(values []string) ([]string, error) {
	set := make(map[string]struct{}, len(values))
	for _, value := range values {
		value = strings.TrimRight(strings.TrimSpace(value), "/")
		parsed, err := url.Parse(value)
		if err != nil || parsed.Scheme == "" || parsed.Host == "" || parsed.User != nil || parsed.Path != "" ||
			parsed.RawQuery != "" || parsed.Fragment != "" || (parsed.Scheme != "https" && parsed.Scheme != "http") {
			return nil, errors.New("Account Security management origin is invalid")
		}
		set[parsed.Scheme+"://"+strings.ToLower(parsed.Host)] = struct{}{}
	}
	result := make([]string, 0, len(set))
	for value := range set {
		result = append(result, value)
	}
	sort.Strings(result)
	if len(result) == 0 {
		return nil, errors.New("Account Security management origins are required")
	}
	return result, nil
}

func writeJSON(response http.ResponseWriter, status int, value any) {
	response.Header().Set("Cache-Control", "no-store")
	response.Header().Set("Content-Type", "application/json")
	response.Header().Set("X-Content-Type-Options", "nosniff")
	response.WriteHeader(status)
	_ = json.NewEncoder(response).Encode(value)
}

func writeError(response http.ResponseWriter, status int, code string) {
	response.Header().Set("Cache-Control", "no-store")
	response.Header().Set("X-Content-Type-Options", "nosniff")
	httpresponse.WriteJSON(response, status, struct {
		Code string `json:"code"`
	}{Code: code})
}

func writeDomainError(response http.ResponseWriter, err error) {
	switch {
	case errors.Is(err, domain.ErrAssuranceRequired):
		writeError(response, http.StatusForbidden, "member_factor_assurance_required")
	case errors.Is(err, domain.ErrAssuranceFactorRequired):
		writeError(response, http.StatusForbidden, "member_factor_assurance_factor_required")
	case errors.Is(err, domain.ErrInvalid):
		writeError(response, http.StatusBadRequest, "invalid_request")
	case errors.Is(err, domain.ErrForbidden):
		writeError(response, http.StatusForbidden, "forbidden")
	case errors.Is(err, domain.ErrNotFound):
		writeError(response, http.StatusNotFound, "not_found")
	case errors.Is(err, domain.ErrConflict):
		writeError(response, http.StatusConflict, "conflict")
	case errors.Is(err, domain.ErrUnavailable):
		writeError(response, http.StatusServiceUnavailable, "unavailable")
	default:
		writeError(response, http.StatusInternalServerError, "internal_error")
	}
}
