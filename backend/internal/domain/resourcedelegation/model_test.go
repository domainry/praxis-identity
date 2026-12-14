package resourcedelegation

import (
	"fmt"
	"strings"
	"testing"
	"time"
)

func TestDelegationBindsOneWorkspaceActorAndPurpose(t *testing.T) {
	now := time.Unix(1_800_000_000, 0).UTC()
	value, err := New(validCreateInput(now))
	if err != nil {
		t.Fatal(err)
	}
	if value.Audience != ControlAudience || value.Resource != RuntimeWorkspaceResource ||
		value.Action != OperateAction || value.Purpose != PurposeAutomationExecution ||
		value.SubjectUserID != value.CreatedBy || value.Status != StatusActive || value.Revision != 1 {
		t.Fatalf("unexpected delegation: %s", value)
	}
	if err := value.Authorize("automation-a", "user-revision-a", now.Add(time.Minute)); err != nil {
		t.Fatal(err)
	}
	for name, values := range map[string][2]string{
		"wrong actor":   {"automation-b", "user-revision-a"},
		"stale subject": {"automation-a", "user-revision-b"},
	} {
		t.Run(name, func(t *testing.T) {
			if err := value.Authorize(values[0], values[1], now.Add(time.Minute)); err == nil {
				t.Fatal("scope confusion was accepted")
			}
		})
	}
}

func TestDelegationRejectsCrossUserAndOpenEndedGrants(t *testing.T) {
	now := time.Unix(1_800_000_000, 0).UTC()
	tests := map[string]func(*CreateInput){
		"cross user creator": func(input *CreateInput) { input.CreatedBy = "user-b" },
		"unknown purpose":    func(input *CreateInput) { input.Purpose = "arbitrary_admin" },
		"too short":          func(input *CreateInput) { input.ExpiresAt = now.Add(MinimumValidity - time.Second) },
		"too long":           func(input *CreateInput) { input.ExpiresAt = now.Add(MaximumValidity + time.Second) },
		"missing workspace":  func(input *CreateInput) { input.WorkspaceID = "" },
	}
	for name, mutate := range tests {
		t.Run(name, func(t *testing.T) {
			input := validCreateInput(now)
			mutate(&input)
			if _, err := New(input); err == nil {
				t.Fatal("unsafe delegation was accepted")
			}
		})
	}
}

func TestRevocationChangesRevisionAndStopsAuthorization(t *testing.T) {
	now := time.Unix(1_800_000_000, 0).UTC()
	value, err := New(validCreateInput(now))
	if err != nil {
		t.Fatal(err)
	}
	before, err := value.AuthorizationRevision()
	if err != nil {
		t.Fatal(err)
	}
	revoked, err := value.Revoke(1, now.Add(time.Minute))
	if err != nil {
		t.Fatal(err)
	}
	after, err := revoked.AuthorizationRevision()
	if err != nil {
		t.Fatal(err)
	}
	if before == after || revoked.Status != StatusRevoked || revoked.Revision != 2 {
		t.Fatal("revocation did not fence the delegation")
	}
	if err := revoked.Authorize("automation-a", "user-revision-a", now.Add(2*time.Minute)); err == nil {
		t.Fatal("revoked delegation was authorized")
	}
}

func TestDelegationFormattingRedactsTenantUserAndWorkspace(t *testing.T) {
	now := time.Unix(1_800_000_000, 0).UTC()
	value, err := New(validCreateInput(now))
	if err != nil {
		t.Fatal(err)
	}
	formatted := fmt.Sprintf("%s|%v|%+v|%#v", value, value, value, value)
	for _, sensitive := range []string{"tenant-a", "user-a", "workspace-a", "automation-a"} {
		if strings.Contains(formatted, sensitive) {
			t.Fatalf("delegation formatting leaked %q: %s", sensitive, formatted)
		}
	}
}

func validCreateInput(now time.Time) CreateInput {
	return CreateInput{
		ID: "delegation-a", TenantID: "tenant-a", SubjectUserID: "user-a",
		ActorApplicationKey: "automation-a", WorkspaceID: "workspace-a",
		Purpose: PurposeAutomationExecution, SubjectAuthorizationRevision: "user-revision-a",
		ExpiresAt: now.Add(24 * time.Hour), CreatedBy: "user-a", Now: now,
	}
}
