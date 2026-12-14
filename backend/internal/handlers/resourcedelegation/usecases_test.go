package resourcedelegation

import (
	"context"
	"errors"
	"testing"
	"time"

	domain "github.com/domainry/praxis-identity/internal/domain/resourcedelegation"
)

type capabilitiesStub struct {
	actorError       error
	workspaceError   error
	created          domain.Delegation
	loaded           domain.Delegation
	subjectRevision  string
	revoked          domain.Delegation
	actorChecked     bool
	workspaceChecked bool
}

func (stub *capabilitiesStub) ValidateServiceActor(_ context.Context, input ValidateServiceActorInput) error {
	stub.actorChecked = input.TenantID == "tenant-a" && input.ApplicationKey == "automation-a"
	return stub.actorError
}

func (stub *capabilitiesStub) ValidateWorkspaceOwnership(_ context.Context, input ValidateWorkspaceOwnershipInput) error {
	stub.workspaceChecked = input.TenantID == "tenant-a" && input.UserID == "user-a" && input.WorkspaceID == "workspace-a"
	return stub.workspaceError
}

func (*capabilitiesStub) NewResourceDelegationID() (string, error) { return "delegation-a", nil }

func (stub *capabilitiesStub) CreateResourceDelegation(_ context.Context, input CreateResourceDelegationMutation) (domain.Delegation, bool, error) {
	stub.created = input.Delegation
	return input.Delegation, false, nil
}

func (stub *capabilitiesStub) RevokeResourceDelegation(_ context.Context, input RevokeResourceDelegationMutation) (domain.Delegation, bool, error) {
	return stub.revoked, false, nil
}

func (stub *capabilitiesStub) LoadResourceDelegation(_ context.Context, tenantID, delegationID string) (domain.Delegation, error) {
	if tenantID != "tenant-a" || delegationID != "delegation-a" {
		return domain.Delegation{}, domain.ErrForbidden
	}
	return stub.loaded, nil
}

func (stub *capabilitiesStub) ResolveSubjectAuthorization(_ context.Context, tenantID, userID string) (string, error) {
	if tenantID != "tenant-a" || userID != "user-a" {
		return "", domain.ErrForbidden
	}
	return stub.subjectRevision, nil
}

func TestCreateValidatesActorAndWorkspaceBeforePersistence(t *testing.T) {
	now := time.Unix(1_800_000_000, 0).UTC()
	stub := &capabilitiesStub{}
	created, replayed, err := CreateResourceDelegation(t.Context(), stub, validCreateHandlerInput(now))
	if err != nil {
		t.Fatal(err)
	}
	if replayed || !stub.actorChecked || !stub.workspaceChecked || created.ID != "delegation-a" || stub.created.ID != created.ID {
		t.Fatal("delegation creation skipped an ownership boundary")
	}
}

func TestCreateStopsBeforeWorkspaceAndPersistenceWhenActorIsInvalid(t *testing.T) {
	now := time.Unix(1_800_000_000, 0).UTC()
	stub := &capabilitiesStub{actorError: domain.ErrForbidden}
	if _, _, err := CreateResourceDelegation(t.Context(), stub, validCreateHandlerInput(now)); !errors.Is(err, domain.ErrForbidden) {
		t.Fatalf("unexpected error: %v", err)
	}
	if stub.workspaceChecked || stub.created.ID != "" {
		t.Fatal("invalid actor reached workspace or persistence boundary")
	}
}

func TestAuthorizePreservesActorAndRejectsStaleSubjectRevision(t *testing.T) {
	now := time.Unix(1_800_000_000, 0).UTC()
	delegation, err := domain.New(domain.CreateInput{
		ID: "delegation-a", TenantID: "tenant-a", SubjectUserID: "user-a", ActorApplicationKey: "automation-a",
		WorkspaceID: "workspace-a", Purpose: domain.PurposeAutomationExecution,
		SubjectAuthorizationRevision: "user-revision-a", ExpiresAt: now.Add(time.Hour), CreatedBy: "user-a", Now: now,
	})
	if err != nil {
		t.Fatal(err)
	}
	stub := &capabilitiesStub{loaded: delegation, subjectRevision: "user-revision-a"}
	output, err := AuthorizeDelegatedAccess(t.Context(), stub, AuthorizeDelegatedAccessInput{
		TenantID: "tenant-a", DelegationID: "delegation-a", ActorApplicationKey: "automation-a",
		ActorCredentialID: "credential-a", ActorAuthorizationRevision: "actor-revision-a", Now: now.Add(time.Minute),
	})
	if err != nil {
		t.Fatal(err)
	}
	if output.Delegation.SubjectUserID != "user-a" || output.ActorCredentialID != "credential-a" || output.DelegationRevision == "" {
		t.Fatal("delegated authorization lost subject or actor evidence")
	}
	stub.subjectRevision = "user-revision-b"
	if _, err := AuthorizeDelegatedAccess(t.Context(), stub, AuthorizeDelegatedAccessInput{
		TenantID: "tenant-a", DelegationID: "delegation-a", ActorApplicationKey: "automation-a",
		ActorCredentialID: "credential-a", ActorAuthorizationRevision: "actor-revision-a", Now: now.Add(time.Minute),
	}); !errors.Is(err, domain.ErrForbidden) {
		t.Fatalf("stale subject authorization was not rejected: %v", err)
	}
}

func TestRevokeRequiresOwnerAndExpectedRevision(t *testing.T) {
	now := time.Unix(1_800_000_000, 0).UTC()
	delegation, err := domain.New(domain.CreateInput{
		ID: "delegation-a", TenantID: "tenant-a", SubjectUserID: "user-a", ActorApplicationKey: "automation-a",
		WorkspaceID: "workspace-a", Purpose: domain.PurposeAutomationExecution,
		SubjectAuthorizationRevision: "user-revision-a", ExpiresAt: now.Add(time.Hour), CreatedBy: "user-a", Now: now,
	})
	if err != nil {
		t.Fatal(err)
	}
	revoked, err := delegation.Revoke(1, now.Add(time.Minute))
	if err != nil {
		t.Fatal(err)
	}
	stub := &capabilitiesStub{revoked: revoked}
	input := RevokeResourceDelegationInput{
		TenantID: "tenant-a", UserID: "user-a", AuthorizationRevision: "user-revision-a",
		DelegationID: "delegation-a", ExpectedRevision: 1, Reason: "No longer required",
		IdempotencyKey: "revoke-key-a", Now: now.Add(time.Minute),
	}
	intent, err := RevokeIntent(input)
	if err != nil {
		t.Fatal(err)
	}
	input.Assurance = fixtureActionProof(intent, input.Now)
	output, replayed, err := RevokeResourceDelegation(t.Context(), stub, input)
	if err != nil || replayed || output.Status != domain.StatusRevoked {
		t.Fatalf("revoke failed: replayed=%t output=%s err=%v", replayed, output, err)
	}
}

func validCreateHandlerInput(now time.Time) CreateResourceDelegationInput {
	input := CreateResourceDelegationInput{
		TenantID: "tenant-a", UserID: "user-a", AuthorizationRevision: "user-revision-a",
		ActorApplicationKey: "automation-a", WorkspaceID: "workspace-a", Purpose: domain.PurposeAutomationExecution,
		ExpiresAt: now.Add(time.Hour), Reason: "Automation needs this workspace",
		IdempotencyKey: "create-key-a", Now: now,
	}
	intent, _ := CreateIntent(input)
	input.Assurance = fixtureActionProof(intent, now)
	return input
}

func fixtureActionProof(intent domain.ActionIntent, now time.Time) domain.ActionProof {
	return domain.ActionProof{StateDigest: domain.ChallengeStateDigest("fixture-state-for-unit"), IntentDigest: intent.Digest(), ExpiresAt: now.Add(time.Minute)}
}
