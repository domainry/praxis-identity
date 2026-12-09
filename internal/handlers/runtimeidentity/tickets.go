package runtimeidentity

import (
	"context"
	"strings"
	"time"

	domain "github.com/domainry/praxis-identity/internal/domain/runtimeidentity"
)

type ConnectionTicketIssuer interface {
	IssueConnectionTicket(domain.ConnectionTicketClaims) (string, error)
}

type IssueConnectionTicketInput struct {
	RuntimeAccessToken string
	RuntimeAudience    string
	TicketAudience     string
	RouteID            string
	Purpose            string
	TenantID           string
	AuthorizedParty    string
	ProofKeyThumbprint string
	Issuer             string
	TTL                time.Duration
	Now                time.Time
}

type ConnectionTicket struct {
	AccessToken string
	TokenType   string
	ExpiresAt   time.Time
	Claims      domain.ConnectionTicketClaims
}

func IssueConnectionTicket(
	ctx context.Context,
	status PrincipalStatusCapabilities,
	authorization ResolveRuntimeAuthorizationCapabilities,
	verifier RuntimeTokenVerifier,
	issuer ConnectionTicketIssuer,
	input IssueConnectionTicketInput,
) (ConnectionTicket, error) {
	input.RuntimeAccessToken = strings.TrimSpace(input.RuntimeAccessToken)
	input.RuntimeAudience = strings.TrimSpace(input.RuntimeAudience)
	input.TicketAudience = strings.TrimSpace(input.TicketAudience)
	input.RouteID = strings.TrimSpace(input.RouteID)
	input.Purpose = strings.TrimSpace(input.Purpose)
	input.TenantID = strings.TrimSpace(input.TenantID)
	input.AuthorizedParty = strings.TrimSpace(input.AuthorizedParty)
	input.ProofKeyThumbprint = strings.TrimSpace(input.ProofKeyThumbprint)
	input.Issuer = strings.TrimRight(strings.TrimSpace(input.Issuer), "/")
	input.Now = input.Now.UTC()
	if issuer == nil || !domain.ValidIdentity(input.TicketAudience) || !domain.ValidIdentity(input.RouteID) || !domain.ValidIdentity(input.Purpose) ||
		!domain.ValidIdentity(input.AuthorizedParty) || !domain.ValidPublicKeyThumbprint(input.ProofKeyThumbprint) || input.TTL <= 0 || input.TTL > domain.MaxConnectionTicketTTL {
		return ConnectionTicket{}, domain.ErrInvalid
	}
	introspection, err := IntrospectPrincipal(ctx, status, authorization, verifier, IntrospectPrincipalInput{
		AccessToken: input.RuntimeAccessToken, Issuer: input.Issuer, Audience: input.RuntimeAudience,
		TenantID: input.TenantID, Now: input.Now,
	})
	if err != nil {
		return ConnectionTicket{}, err
	}
	if !introspection.Active {
		return ConnectionTicket{}, domain.ErrForbidden
	}
	expiresAt := input.Now.Add(input.TTL)
	if expiresAt.After(introspection.Claims.ExpiresAt) {
		return ConnectionTicket{}, domain.ErrForbidden
	}
	tokenID, err := randomIdentifier("cti", 18)
	if err != nil {
		return ConnectionTicket{}, err
	}
	claims := domain.ConnectionTicketClaims{
		Issuer: input.Issuer, Subject: "runtime:" + introspection.Claims.RuntimeID,
		Audience: input.TicketAudience, AuthorizedParty: input.AuthorizedParty, TokenID: tokenID,
		TenantID: introspection.Claims.TenantID, UserID: introspection.Claims.UserID,
		RuntimeID: introspection.Claims.RuntimeID, ExecutionProfile: introspection.Claims.ExecutionProfile,
		NodeID: introspection.Claims.NodeID, RouteID: input.RouteID,
		Purpose:               input.Purpose,
		AuthorizationRevision: introspection.Claims.Authorization.AuthorizationRevision,
		ProofKeyThumbprint:    input.ProofKeyThumbprint,
		IssuedAt:              input.Now, ExpiresAt: expiresAt,
	}
	if claims.Validate(input.Now) != nil {
		return ConnectionTicket{}, domain.ErrInvalid
	}
	token, err := issuer.IssueConnectionTicket(claims)
	if err != nil {
		return ConnectionTicket{}, err
	}
	return ConnectionTicket{AccessToken: token, TokenType: "Bearer", ExpiresAt: expiresAt, Claims: claims}, nil
}
