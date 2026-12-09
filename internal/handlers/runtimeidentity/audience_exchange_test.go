package runtimeidentity

import (
	"context"
	"errors"
	"testing"
	"time"

	domain "github.com/domainry/praxis-identity/internal/domain/runtimeidentity"
)

type audienceStatusStub struct {
	active bool
}

func (stub audienceStatusStub) PrincipalActive(context.Context, domain.PrincipalClaims) (bool, error) {
	return stub.active, nil
}

type audienceAuthorizationStub struct {
	base   domain.AuthorizationSnapshot
	target domain.AuthorizationSnapshot
}

func (stub audienceAuthorizationStub) ResolveRuntimeAuthorization(_ context.Context, _, _ string, capabilities []string) (domain.AuthorizationSnapshot, error) {
	if len(capabilities) != 1 {
		return domain.AuthorizationSnapshot{}, domain.ErrForbidden
	}
	switch capabilities[0] {
	case RuntimeControlCapability:
		return stub.base, nil
	case "git_repository.proxy":
		return stub.target, nil
	default:
		return domain.AuthorizationSnapshot{}, domain.ErrForbidden
	}
}

type audienceIssuerStub struct {
	claims domain.PrincipalClaims
}

func (stub *audienceIssuerStub) Issue(claims domain.PrincipalClaims) (string, error) {
	stub.claims = claims
	return "target-token", nil
}

func TestAudienceExchangeNarrowsAudienceCapabilityAndTTL(t *testing.T) {
	now := time.Date(2026, 12, 10, 8, 0, 0, 0, time.UTC)
	baseAuthorization := authorizationSnapshot(RuntimeControlCapability)
	targetAuthorization := authorizationSnapshot("git_repository.proxy")
	base := audienceBaseClaims(now, baseAuthorization)
	issuer := &audienceIssuerStub{}
	token, err := ExchangeAudience(t.Context(), audienceStatusStub{active: true}, audienceAuthorizationStub{
		base: baseAuthorization, target: targetAuthorization,
	}, issuer, ExchangeAudienceInput{
		BaseClaims: base, TargetAudience: "praxis-git-broker", TargetCapability: "git_repository.proxy",
		Issuer: "https://identity.example.test/runtime", TTL: 15 * time.Minute, Now: now,
	})
	if err != nil {
		t.Fatal(err)
	}
	if token.AccessToken != "target-token" || issuer.claims.Audience != "praxis-git-broker" ||
		issuer.claims.Authorization.Grants[0].Capability != "git_repository.proxy" ||
		issuer.claims.ExpiresAt != base.ExpiresAt || issuer.claims.PublicKeyThumbprint != base.PublicKeyThumbprint {
		t.Fatalf("token=%+v claims=%+v", token, issuer.claims)
	}
}

func TestAudienceExchangeFailsClosedWithoutTargetOwnerGrant(t *testing.T) {
	now := time.Date(2026, 12, 10, 8, 0, 0, 0, time.UTC)
	baseAuthorization := authorizationSnapshot(RuntimeControlCapability)
	targetAuthorization := authorizationSnapshot("git_repository.proxy")
	targetAuthorization.Grants[0].DataScopes = []string{"all"}
	_, err := ExchangeAudience(t.Context(), audienceStatusStub{active: true}, audienceAuthorizationStub{
		base: baseAuthorization, target: targetAuthorization,
	}, &audienceIssuerStub{}, ExchangeAudienceInput{
		BaseClaims: audienceBaseClaims(now, baseAuthorization), TargetAudience: "praxis-git-broker",
		TargetCapability: "git_repository.proxy", Issuer: "https://identity.example.test/runtime",
		TTL: 15 * time.Minute, Now: now,
	})
	if !errors.Is(err, domain.ErrForbidden) {
		t.Fatalf("err=%v", err)
	}
}

func TestAudienceExchangeRenewsBasePrincipalForTheSameHolder(t *testing.T) {
	now := time.Date(2026, 12, 10, 8, 0, 0, 0, time.UTC)
	baseAuthorization := authorizationSnapshot(RuntimeControlCapability)
	base := audienceBaseClaims(now, baseAuthorization)
	issuer := &audienceIssuerStub{}
	token, err := ExchangeAudience(t.Context(), audienceStatusStub{active: true}, audienceAuthorizationStub{
		base: baseAuthorization, target: baseAuthorization,
	}, issuer, ExchangeAudienceInput{
		BaseClaims: base, TargetAudience: "praxis-runtime", TargetCapability: RuntimeControlCapability,
		Issuer: "https://identity.example.test/runtime", TTL: 15 * time.Minute, Now: now,
	})
	if err != nil {
		t.Fatal(err)
	}
	if token.ExpiresAt != now.Add(15*time.Minute) || token.ExpiresAt == base.ExpiresAt ||
		issuer.claims.PublicKeyThumbprint != base.PublicKeyThumbprint ||
		issuer.claims.FencingRevision != base.FencingRevision ||
		issuer.claims.Authorization.AuthorizationRevision != base.Authorization.AuthorizationRevision {
		t.Fatalf("token=%+v claims=%+v", token, issuer.claims)
	}
}

func authorizationSnapshot(capability string) domain.AuthorizationSnapshot {
	return domain.AuthorizationSnapshot{
		AuthorizationRevision: "authorization-a",
		Grants:                []domain.CapabilityGrant{{Capability: capability, DataScopes: []string{"owner"}}},
	}
}

func audienceBaseClaims(now time.Time, authorization domain.AuthorizationSnapshot) domain.PrincipalClaims {
	return domain.PrincipalClaims{
		Issuer: "https://identity.example.test/runtime", Subject: "runtime:runtime-a", Audience: "praxis-runtime",
		TokenID: "dG9rZW4taWRlbnRpZmllcg", TenantID: "tenant-a", UserID: "user-a", RuntimeID: "runtime-a",
		ExecutionProfile: "default", NodeID: "node-a", ImageDigest: "sha256:aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
		FencingRevision: "ZmVuY2luZy1yZXZpc2lvbi1maXhlZC0zMi1ieXRlcyEhISE", Authorization: authorization,
		Assurance: domain.RuntimeKeyAssurance, PublicKeyThumbprint: "cHVibGljLWtleS10aHVtYnByaW50LWZpeGVkLTMyYnl0ZXM",
		IssuedAt: now.Add(-time.Minute), ExpiresAt: now.Add(10 * time.Minute),
	}
}
