package runtimeidentity

import (
	"context"
	"strings"
	"time"

	domain "github.com/domainry/praxis-identity/internal/domain/runtimeidentity"
)

type IssueConnectionTicketInput = domain.IssueConnectionTicketInput
type ConnectionTicket = domain.ConnectionTicket

type IssueConnectionTicketCapabilities interface {
	PrincipalActive(context.Context, domain.PrincipalClaims) (bool, error)
	ResolveRuntimeAuthorization(context.Context, string, string, []string) (domain.AuthorizationSnapshot, error)
	Verify(string, string, string, time.Time) (domain.PrincipalClaims, error)
	IssueConnectionTicket(domain.ConnectionTicketClaims) (string, error)
	NewRandomBytes(int) ([]byte, error)
	RecordRuntimeSecurityEvent(context.Context, domain.SecurityEvent) error
}

func IssueConnectionTicket(
	ctx context.Context,
	capabilities IssueConnectionTicketCapabilities,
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
	if capabilities == nil || !input.HasValidTarget() || !input.HasValidRequester() || !input.HasValidTTL() {
		return ConnectionTicket{}, domain.ErrInvalid
	}
	introspection, err := IntrospectPrincipal(ctx, capabilities, IntrospectPrincipalInput{
		AccessToken: input.RuntimeAccessToken, Issuer: input.Issuer, Audience: input.RuntimeAudience,
		TenantID: input.TenantID, Now: input.Now,
	})
	if err != nil {
		return ConnectionTicket{}, err
	}
	if !introspection.Active {
		return ConnectionTicket{}, domain.ErrForbidden
	}
	issuedAt := input.Now.UTC().Truncate(time.Second)
	expiresAt := issuedAt.Add(input.TTL).Truncate(time.Second)
	if expiresAt.After(introspection.Claims.ExpiresAt) {
		return ConnectionTicket{}, domain.ErrForbidden
	}
	tokenID, err := randomIdentifier(capabilities.NewRandomBytes, "cti", 18)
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
		IssuedAt:              issuedAt, ExpiresAt: expiresAt,
	}
	if claims.Validate(input.Now) != nil {
		return ConnectionTicket{}, domain.ErrInvalid
	}
	token, err := capabilities.IssueConnectionTicket(claims)
	if err != nil {
		return ConnectionTicket{}, err
	}
	if !domain.TokenValue(token).Valid() {
		return ConnectionTicket{}, domain.ErrInvalid
	}
	if err := capabilities.RecordRuntimeSecurityEvent(ctx, domain.SecurityEvent{
		TenantID: claims.TenantID, RuntimeID: claims.RuntimeID,
		Event: domain.SecurityEventConnectionTicketIssued, Outcome: domain.SecurityEventSucceeded,
		ActorID: claims.AuthorizedParty, ResourceKind: domain.SecurityResourceConnectionTicket,
		ResourceDigest: domain.SecurityResourceDigest(domain.SecurityResourceConnectionTicket, claims.TokenID),
		Audience:       claims.Audience, Capability: "connection_ticket.create", Purpose: claims.Purpose,
		Reason: domain.SecurityReasonCompleted, OccurredAt: input.Now,
	}); err != nil {
		token = ""
		return ConnectionTicket{}, err
	}
	return ConnectionTicket{AccessToken: token, TokenType: "Bearer", ExpiresAt: expiresAt, Claims: claims}, nil
}
