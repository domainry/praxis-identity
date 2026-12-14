package runtimeidentity

import (
	"context"
	"errors"
	"testing"
	"time"

	domain "github.com/domainry/praxis-identity/internal/domain/runtimeidentity"
)

type audienceStatusStub struct {
	active   bool
	events   *[]domain.SecurityEvent
	auditErr error
}

func (stub audienceStatusStub) PrincipalActive(context.Context, domain.PrincipalClaims) (bool, error) {
	return stub.active, nil
}

func (stub audienceStatusStub) RecordRuntimeSecurityEvent(_ context.Context, event domain.SecurityEvent) error {
	if stub.events != nil {
		*stub.events = append(*stub.events, event)
	}
	return stub.auditErr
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

type audienceExchangeTestCaps struct {
	audienceStatusStub
	audienceAuthorizationStub
	*audienceIssuerStub
}

func (audienceExchangeTestCaps) NewRandomBytes(size int) ([]byte, error) {
	return make([]byte, size), nil
}

func TestAudienceExchangeNarrowsAudienceCapabilityAndTTL(t *testing.T) {
	now := time.Date(2026, 12, 10, 8, 0, 0, 0, time.UTC)
	baseAuthorization := authorizationSnapshot(RuntimeControlCapability)
	targetAuthorization := authorizationSnapshot("git_repository.proxy")
	base := audienceBaseClaims(now, baseAuthorization)
	issuer := &audienceIssuerStub{}
	token, err := ExchangeAudience(t.Context(), audienceExchangeTestCaps{
		audienceStatusStub:        audienceStatusStub{active: true},
		audienceAuthorizationStub: audienceAuthorizationStub{base: baseAuthorization, target: targetAuthorization},
		audienceIssuerStub:        issuer,
	}, ExchangeAudienceInput{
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
	_, err := ExchangeAudience(t.Context(), audienceExchangeTestCaps{
		audienceStatusStub:        audienceStatusStub{active: true},
		audienceAuthorizationStub: audienceAuthorizationStub{base: baseAuthorization, target: targetAuthorization},
		audienceIssuerStub:        &audienceIssuerStub{},
	}, ExchangeAudienceInput{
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
	token, err := ExchangeAudience(t.Context(), audienceExchangeTestCaps{
		audienceStatusStub:        audienceStatusStub{active: true},
		audienceAuthorizationStub: audienceAuthorizationStub{base: baseAuthorization, target: baseAuthorization},
		audienceIssuerStub:        issuer,
	}, ExchangeAudienceInput{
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

func TestAudienceExchangePersistsRedactedAuditBeforeReturningToken(t *testing.T) {
	now := time.Date(2026, 12, 10, 8, 0, 0, 0, time.UTC)
	baseAuthorization := authorizationSnapshot(RuntimeControlCapability)
	targetAuthorization := authorizationSnapshot("git_repository.proxy")
	events := []domain.SecurityEvent{}
	token, err := ExchangeAudience(t.Context(), audienceExchangeTestCaps{
		audienceStatusStub:        audienceStatusStub{active: true, events: &events},
		audienceAuthorizationStub: audienceAuthorizationStub{base: baseAuthorization, target: targetAuthorization},
		audienceIssuerStub:        &audienceIssuerStub{},
	}, ExchangeAudienceInput{
		BaseClaims: audienceBaseClaims(now, baseAuthorization), TargetAudience: "praxis-git-broker",
		TargetCapability: "git_repository.proxy", Issuer: "https://identity.example.test/runtime",
		TTL: 15 * time.Minute, Now: now,
	})
	if err != nil || token.AccessToken == "" || len(events) != 1 {
		t.Fatalf("token=%v events=%v err=%v", token, events, err)
	}
	event := events[0]
	if event.Validate() != nil || event.Event != domain.SecurityEventAudienceTokenIssued ||
		event.ResourceDigest == "" || event.Audience != "praxis-git-broker" || event.Capability != "git_repository.proxy" {
		t.Fatalf("event=%#v", event)
	}
}

func TestAudienceExchangeFailsClosedWhenAuditPersistenceFails(t *testing.T) {
	now := time.Date(2026, 12, 10, 8, 0, 0, 0, time.UTC)
	baseAuthorization := authorizationSnapshot(RuntimeControlCapability)
	targetAuthorization := authorizationSnapshot("git_repository.proxy")
	auditErr := errors.New("audit unavailable")
	token, err := ExchangeAudience(t.Context(), audienceExchangeTestCaps{
		audienceStatusStub:        audienceStatusStub{active: true, auditErr: auditErr},
		audienceAuthorizationStub: audienceAuthorizationStub{base: baseAuthorization, target: targetAuthorization},
		audienceIssuerStub:        &audienceIssuerStub{},
	}, ExchangeAudienceInput{
		BaseClaims: audienceBaseClaims(now, baseAuthorization), TargetAudience: "praxis-git-broker",
		TargetCapability: "git_repository.proxy", Issuer: "https://identity.example.test/runtime",
		TTL: 15 * time.Minute, Now: now,
	})
	if !errors.Is(err, auditErr) || token.AccessToken != "" {
		t.Fatalf("token=%v err=%v", token, err)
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
