package rolegovernance

import (
	"testing"
	"time"

	domain "github.com/domainry/praxis-identity/internal/domain/rolegovernance"
)

func TestPreviewProofBindsActorOperationAndFieldPolicy(t *testing.T) {
	key := make([]byte, 32)
	proofs, err := NewPreviewProofs(key)
	if err != nil {
		t.Fatal(err)
	}
	now := time.Now()
	proofs.now = func() time.Time { return now }
	draft := domain.Draft{Operation: domain.PublishFields, FieldPermissions: []domain.FieldPermission{{Resource: "project", Field: "name", Visible: true}}}
	original := domain.Publication{
		Actor:      domain.Actor{TenantID: "tenant-a", UserID: "admin-a", AuthorizationRevision: "rev-a"},
		ResourceID: "role-a", SchemaHash: draft.Digest(), DraftHash: draft.Digest(),
	}
	proof, err := proofs.Issue(original)
	if err != nil || !proofs.Accept(original, proof) {
		t.Fatalf("exact proof was rejected: %v", err)
	}
	for _, change := range []func(*domain.Publication){
		func(value *domain.Publication) { value.Actor.TenantID = "tenant-b" },
		func(value *domain.Publication) { value.Actor.UserID = "admin-b" },
		func(value *domain.Publication) { value.Actor.AuthorizationRevision = "rev-b" },
		func(value *domain.Publication) {
			value.DraftHash = (domain.Draft{Operation: domain.DisableRole}).Digest()
		},
		func(value *domain.Publication) {
			changed := domain.Draft{Operation: domain.PublishFields, FieldPermissions: []domain.FieldPermission{{Resource: "project", Field: "name", Visible: true, Editable: true}}}
			value.DraftHash = changed.Digest()
		},
	} {
		changed := original
		change(&changed)
		if proofs.Accept(changed, proof) {
			t.Fatal("changed publication accepted an exact preview proof")
		}
	}
	now = now.Add(6 * time.Minute)
	if proofs.Accept(original, proof) {
		t.Fatal("expired proof was accepted")
	}
}
