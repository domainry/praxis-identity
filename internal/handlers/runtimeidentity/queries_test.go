package runtimeidentity

import (
	"context"
	"testing"
	"time"

	domain "github.com/domainry/praxis-identity/internal/domain/runtimeidentity"
)

type tokenVerifierStub struct {
	claims domain.PrincipalClaims
}

func (stub tokenVerifierStub) Verify(string, string, string, time.Time) (domain.PrincipalClaims, error) {
	return stub.claims, nil
}

type principalStatusStub struct {
	active bool
}

func (stub principalStatusStub) PrincipalActive(context.Context, domain.PrincipalClaims) (bool, error) {
	return stub.active, nil
}

type currentAuthorizationStub struct {
	snapshot domain.AuthorizationSnapshot
	calls    int
}

func (stub *currentAuthorizationStub) ResolveRuntimeAuthorization(context.Context, string, string, []string) (domain.AuthorizationSnapshot, error) {
	stub.calls++
	return stub.snapshot, nil
}

func TestIntrospectionRejectsStaleAuthorizationRevision(t *testing.T) {
	issued := domain.AuthorizationSnapshot{AuthorizationRevision: "revision-a", Grants: []domain.CapabilityGrant{{Capability: "model.invoke", DataScopes: []string{"owner"}}}}
	current := &currentAuthorizationStub{snapshot: domain.AuthorizationSnapshot{AuthorizationRevision: "revision-b", Grants: issued.Grants}}
	result, err := IntrospectPrincipal(t.Context(), principalStatusStub{active: true}, current, tokenVerifierStub{claims: domain.PrincipalClaims{
		TenantID: "tenant-a", UserID: "user-a", Authorization: issued,
	}}, IntrospectPrincipalInput{
		AccessToken: "runtime-token", Issuer: "https://identity.example.com/runtime", Audience: "praxis-gateway",
		TenantID: "tenant-a", Now: time.Now().UTC(),
	})
	if err != nil {
		t.Fatal(err)
	}
	if result.Active || current.calls != 1 {
		t.Fatalf("active=%t resolver_calls=%d", result.Active, current.calls)
	}
}

func TestIntrospectionSkipsIdentityResolutionForRevokedPrincipal(t *testing.T) {
	authorization := domain.AuthorizationSnapshot{AuthorizationRevision: "revision-a", Grants: []domain.CapabilityGrant{{Capability: "model.invoke", DataScopes: []string{"owner"}}}}
	current := &currentAuthorizationStub{snapshot: authorization}
	result, err := IntrospectPrincipal(t.Context(), principalStatusStub{active: false}, current, tokenVerifierStub{claims: domain.PrincipalClaims{
		TenantID: "tenant-a", UserID: "user-a", Authorization: authorization,
	}}, IntrospectPrincipalInput{
		AccessToken: "runtime-token", Issuer: "https://identity.example.com/runtime", Audience: "praxis-gateway",
		TenantID: "tenant-a", Now: time.Now().UTC(),
	})
	if err != nil {
		t.Fatal(err)
	}
	if result.Active || current.calls != 0 {
		t.Fatalf("active=%t resolver_calls=%d", result.Active, current.calls)
	}
}
