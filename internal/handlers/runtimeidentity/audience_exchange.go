package runtimeidentity

import (
	"context"
	"crypto/rand"
	"encoding/base64"
	"reflect"
	"strings"
	"time"

	domain "github.com/domainry/praxis-identity/internal/domain/runtimeidentity"
)

const RuntimeControlCapability = "code.runtime.execute"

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
	status PrincipalStatusCapabilities,
	authorization ResolveRuntimeAuthorizationCapabilities,
	issuer RuntimeTokenIssuer,
	input ExchangeAudienceInput,
) (RuntimePrincipalToken, error) {
	input.TargetAudience = strings.TrimSpace(input.TargetAudience)
	input.TargetCapability = strings.TrimSpace(input.TargetCapability)
	input.Issuer = strings.TrimRight(strings.TrimSpace(input.Issuer), "/")
	input.Now = input.Now.UTC()
	base := input.BaseClaims
	renewal := input.TargetAudience == "praxis-runtime"
	if ctx == nil || status == nil || authorization == nil || issuer == nil || input.Issuer == "" ||
		!domain.ValidIdentity(input.TargetAudience) || !domain.ValidCapability(input.TargetCapability) ||
		input.TTL <= 0 || input.TTL > time.Hour || input.Now.IsZero() || base.Audience != "praxis-runtime" ||
		base.Assurance != domain.RuntimeKeyAssurance || !base.ExpiresAt.After(input.Now) ||
		(renewal && input.TargetCapability != RuntimeControlCapability) {
		return RuntimePrincipalToken{}, domain.ErrInvalid
	}
	controlGrant, controlAllowed := capabilityGrant(base.Authorization, RuntimeControlCapability)
	if !controlAllowed || !ownerOnly(controlGrant) {
		return RuntimePrincipalToken{}, domain.ErrForbidden
	}
	active, err := status.PrincipalActive(ctx, base)
	if err != nil {
		return RuntimePrincipalToken{}, err
	}
	if !active {
		return RuntimePrincipalToken{}, domain.ErrForbidden
	}
	currentBase, err := authorization.ResolveRuntimeAuthorization(ctx, base.TenantID, base.UserID, base.Authorization.Capabilities())
	if err != nil {
		return RuntimePrincipalToken{}, err
	}
	if !reflect.DeepEqual(currentBase.Normalize(), base.Authorization.Normalize()) {
		return RuntimePrincipalToken{}, domain.ErrForbidden
	}
	targetAuthorization, err := authorization.ResolveRuntimeAuthorization(ctx, base.TenantID, base.UserID, []string{input.TargetCapability})
	if err != nil {
		return RuntimePrincipalToken{}, err
	}
	targetAuthorization = targetAuthorization.Normalize()
	grant, allowed := capabilityGrant(targetAuthorization, input.TargetCapability)
	if !allowed || !ownerOnly(grant) || targetAuthorization.AuthorizationRevision != base.Authorization.AuthorizationRevision {
		return RuntimePrincipalToken{}, domain.ErrForbidden
	}
	tokenIDBytes := make([]byte, 16)
	if _, err := rand.Read(tokenIDBytes); err != nil {
		return RuntimePrincipalToken{}, err
	}
	expiresAt := input.Now.Add(input.TTL)
	if !renewal && expiresAt.After(base.ExpiresAt) {
		expiresAt = base.ExpiresAt
	}
	claims := domain.PrincipalClaims{
		Issuer: input.Issuer, Subject: base.Subject, Audience: input.TargetAudience,
		TokenID: base64.RawURLEncoding.EncodeToString(tokenIDBytes), TenantID: base.TenantID, UserID: base.UserID,
		RuntimeID: base.RuntimeID, ExecutionProfile: base.ExecutionProfile, NodeID: base.NodeID,
		ImageDigest: base.ImageDigest, FencingRevision: base.FencingRevision,
		Authorization: targetAuthorization, Assurance: base.Assurance, PublicKeyThumbprint: base.PublicKeyThumbprint,
		IssuedAt: input.Now, ExpiresAt: expiresAt,
	}
	token, err := issuer.Issue(claims)
	if err != nil {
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

func ownerOnly(grant domain.CapabilityGrant) bool {
	return len(grant.DataScopes) == 1 && grant.DataScopes[0] == "owner"
}
