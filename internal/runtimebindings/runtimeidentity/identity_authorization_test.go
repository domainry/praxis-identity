package runtimeidentity

import (
	"context"
	"errors"
	"testing"
	"time"

	identitysdk "github.com/domainry/domainry-identity-sdk"
	domain "github.com/domainry/praxis-identity/internal/domain/runtimeidentity"
)

type principalResolverStub struct {
	resolution identitysdk.PrincipalResolution
	err        error
	request    identitysdk.PrincipalResolutionRequest
}

func (stub *principalResolverStub) Resolve(_ context.Context, request identitysdk.PrincipalResolutionRequest) (identitysdk.PrincipalResolution, error) {
	stub.request = request
	return stub.resolution, stub.err
}

func TestPrincipalAuthorizationResolverDerivesRevisionAndDataScope(t *testing.T) {
	stub := &principalResolverStub{resolution: validPrincipalResolution()}
	resolver, err := NewPrincipalAuthorizationResolver(stub)
	if err != nil {
		t.Fatal(err)
	}
	snapshot, err := resolver.ResolveRuntimeAuthorization(t.Context(), "tenant-a", "user-a", []string{"model.invoke"})
	if err != nil {
		t.Fatal(err)
	}
	if stub.request.SubjectID != "user-a" || snapshot.AuthorizationRevision != "revision-a" || snapshot.OrgID != "org-a" ||
		len(snapshot.Grants) != 1 || snapshot.Grants[0].Capability != "model.invoke" || len(snapshot.Grants[0].DataScopes) != 1 || snapshot.Grants[0].DataScopes[0] != "owner" {
		t.Fatalf("snapshot=%+v request=%+v", snapshot, stub.request)
	}
}

func TestPrincipalAuthorizationResolverFailsClosedForUnrepresentablePolicy(t *testing.T) {
	resolution := validPrincipalResolution()
	resolution.AccessBundle.DataPolicies[0].Predicate = identitysdk.Predicate{Fact: "record.owner_id", Operator: identitysdk.OperatorEqual, Value: "user-a"}
	stub := &principalResolverStub{resolution: resolution}
	resolver, err := NewPrincipalAuthorizationResolver(stub)
	if err != nil {
		t.Fatal(err)
	}
	_, err = resolver.ResolveRuntimeAuthorization(t.Context(), "tenant-a", "user-a", []string{"model.invoke"})
	if !errors.Is(err, domain.ErrForbidden) {
		t.Fatalf("conditional policy err=%v", err)
	}
}

func TestPrincipalAuthorizationResolverRejectsRequestedPrivilegeAndTenantMismatch(t *testing.T) {
	stub := &principalResolverStub{resolution: validPrincipalResolution()}
	resolver, err := NewPrincipalAuthorizationResolver(stub)
	if err != nil {
		t.Fatal(err)
	}
	if _, err := resolver.ResolveRuntimeAuthorization(t.Context(), "tenant-a", "user-a", []string{"secret.read"}); !errors.Is(err, domain.ErrForbidden) {
		t.Fatalf("ungranted capability err=%v", err)
	}
	if _, err := resolver.ResolveRuntimeAuthorization(t.Context(), "tenant-b", "user-a", []string{"model.invoke"}); !errors.Is(err, domain.ErrForbidden) {
		t.Fatalf("tenant mismatch err=%v", err)
	}
}

func validPrincipalResolution() identitysdk.PrincipalResolution {
	bundle := identitysdk.AccessBundle{
		AuthorizationRevision: "revision-a", ExpiresAt: time.Now().UTC().Add(time.Hour),
		Subject:        identitysdk.Subject{TenantID: "tenant-a", SubjectID: "user-a", OrgID: "org-a", OrgScopeIDs: []string{"org-a"}},
		FunctionGrants: []identitysdk.FunctionGrant{{Resource: "model", Action: "invoke", Effect: identitysdk.EffectAllow}},
		DataPolicies:   []identitysdk.DataPolicy{{Resource: "model", Action: "invoke", Effect: identitysdk.EffectAllow, DataScopes: []identitysdk.DataScope{identitysdk.DataScopeOwner}}},
	}
	return identitysdk.PrincipalResolution{
		Principal:    identitysdk.Principal{Known: true, TenantID: "tenant-a", UserID: "user-a", OrgID: "org-a", OrgScopeIDs: []string{"org-a"}, AuthorizationRevision: "revision-a"},
		AccessBundle: bundle,
	}
}
