package runtimeidentity

import (
	"context"
	"encoding/base64"
	"strings"
	"time"

	domain "github.com/domainry/praxis-identity/internal/domain/runtimeidentity"
)

const RuntimeControlCapability = domain.RuntimeControlCapability

type ExchangeAudienceCapabilities interface {
	PrincipalActive(context.Context, domain.PrincipalClaims) (bool, error)
	ResolveRuntimeAuthorization(context.Context, string, string, []string) (domain.AuthorizationSnapshot, error)
	Issue(domain.PrincipalClaims) (string, error)
	NewRandomBytes(int) ([]byte, error)
	RecordRuntimeSecurityEvent(context.Context, domain.SecurityEvent) error
}

type ExchangeAudienceInput struct {
	BaseClaims       domain.PrincipalClaims
	TargetAudience   string
	TargetCapability string
	Issuer           string
	TTL              time.Duration
	Now              time.Time
}

func ExchangeAudience(
	ctx context.Context,
	capabilities ExchangeAudienceCapabilities,
	input ExchangeAudienceInput,
) (RuntimePrincipalToken, error) {
	input.TargetAudience = strings.TrimSpace(input.TargetAudience)
	input.TargetCapability = strings.TrimSpace(input.TargetCapability)
	input.Issuer = strings.TrimRight(strings.TrimSpace(input.Issuer), "/")
	input.Now = input.Now.UTC()
	base := input.BaseClaims
	renewal := input.TargetAudience == "praxis-runtime"
	if ctx == nil || capabilities == nil || input.Issuer == "" {
		return RuntimePrincipalToken{}, domain.ErrInvalid
	}
	if !domain.ValidIdentity(input.TargetAudience) || !domain.ValidCapability(input.TargetCapability) || input.Now.IsZero() {
		return RuntimePrincipalToken{}, domain.ErrInvalid
	}
	if input.TTL <= 0 || input.TTL > time.Hour || !base.CanExchangeAudience(input.Now) {
		return RuntimePrincipalToken{}, domain.ErrInvalid
	}
	if renewal && input.TargetCapability != RuntimeControlCapability {
		return RuntimePrincipalToken{}, domain.ErrInvalid
	}
	controlGrant, controlAllowed := capabilityGrant(base.Authorization, RuntimeControlCapability)
	if !controlAllowed || !controlGrant.IsOwnerOnly() {
		return RuntimePrincipalToken{}, domain.ErrForbidden
	}
	active, err := capabilities.PrincipalActive(ctx, base)
	if err != nil {
		return RuntimePrincipalToken{}, err
	}
	if !active {
		return RuntimePrincipalToken{}, domain.ErrForbidden
	}
	currentBase, err := capabilities.ResolveRuntimeAuthorization(ctx, base.TenantID, base.UserID, base.Authorization.Capabilities())
	if err != nil {
		return RuntimePrincipalToken{}, err
	}
	if !currentBase.Equal(base.Authorization) {
		return RuntimePrincipalToken{}, domain.ErrForbidden
	}
	targetAuthorization, err := capabilities.ResolveRuntimeAuthorization(ctx, base.TenantID, base.UserID, []string{input.TargetCapability})
	if err != nil {
		return RuntimePrincipalToken{}, err
	}
	targetAuthorization = targetAuthorization.Normalize()
	grant, allowed := capabilityGrant(targetAuthorization, input.TargetCapability)
	if !allowed || !grant.IsOwnerOnly() || targetAuthorization.AuthorizationRevision != base.Authorization.AuthorizationRevision {
		return RuntimePrincipalToken{}, domain.ErrForbidden
	}
	tokenIDBytes, err := capabilities.NewRandomBytes(16)
	if err != nil {
		return RuntimePrincipalToken{}, err
	}
	issuedAt := input.Now.UTC().Truncate(time.Second)
	expiresAt := issuedAt.Add(input.TTL).Truncate(time.Second)
	if !renewal && expiresAt.After(base.ExpiresAt) {
		expiresAt = base.ExpiresAt.UTC().Truncate(time.Second)
	}
	claims := domain.PrincipalClaims{
		Issuer: input.Issuer, Subject: base.Subject, Audience: input.TargetAudience,
		TokenID: base64.RawURLEncoding.EncodeToString(tokenIDBytes), TenantID: base.TenantID, UserID: base.UserID,
		RuntimeID: base.RuntimeID, ExecutionProfile: base.ExecutionProfile, NodeID: base.NodeID,
		ImageDigest: base.ImageDigest, FencingRevision: base.FencingRevision,
		Authorization: targetAuthorization, Assurance: base.Assurance, PublicKeyThumbprint: base.PublicKeyThumbprint,
		IssuedAt: issuedAt, ExpiresAt: expiresAt,
	}
	token, err := capabilities.Issue(claims)
	if err != nil {
		return RuntimePrincipalToken{}, err
	}
	if !domain.TokenValue(token).Valid() {
		return RuntimePrincipalToken{}, domain.ErrInvalid
	}
	if err := capabilities.RecordRuntimeSecurityEvent(ctx, domain.SecurityEvent{
		TenantID: claims.TenantID, RuntimeID: claims.RuntimeID,
		Event: domain.SecurityEventAudienceTokenIssued, Outcome: domain.SecurityEventSucceeded,
		ActorID: base.Subject, ResourceKind: domain.SecurityResourceAudienceToken,
		ResourceDigest: domain.SecurityResourceDigest(domain.SecurityResourceAudienceToken, claims.TokenID),
		Audience:       claims.Audience, Capability: input.TargetCapability,
		Reason: domain.SecurityReasonCompleted, OccurredAt: input.Now,
	}); err != nil {
		token = ""
		return RuntimePrincipalToken{}, err
	}
	return RuntimePrincipalToken{
		AccessToken: token, TokenType: "DPoP", ExpiresAt: claims.ExpiresAt,
		TenantID: claims.TenantID, UserID: claims.UserID, RuntimeID: claims.RuntimeID,
		ExecutionProfile: claims.ExecutionProfile, Audience: claims.Audience, FencingRevision: claims.FencingRevision,
		Authorization: claims.Authorization, Assurance: claims.Assurance, PublicKeyThumbprint: claims.PublicKeyThumbprint,
	}, nil
}

func capabilityGrant(snapshot domain.AuthorizationSnapshot, capability string) (domain.CapabilityGrant, bool) {
	for _, grant := range snapshot.Grants {
		if grant.Capability == capability {
			return grant, true
		}
	}
	return domain.CapabilityGrant{}, false
}
