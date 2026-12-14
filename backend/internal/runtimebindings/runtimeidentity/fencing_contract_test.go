package runtimeidentity_test

import (
	"testing"

	identitysdk "github.com/domainry/praxis-identity-sdk/serviceidentity"
	domain "github.com/domainry/praxis-identity/internal/domain/runtimeidentity"
)

func TestSDKFencingContractMatchesIdentityDomain(t *testing.T) {
	token, err := identitysdk.RuntimeFencingToken("runtime-a", "owner-a", 7)
	if err != nil {
		t.Fatal(err)
	}
	publicRevision, err := identitysdk.RuntimeFencingRevision(token)
	if err != nil {
		t.Fatal(err)
	}
	internalRevision, err := domain.FencingRevision(token)
	if err != nil || publicRevision != internalRevision {
		t.Fatalf("public=%q internal=%q err=%v", publicRevision, internalRevision, err)
	}
}
