package serviceidentity_test

import (
	"testing"

	identitysdk "github.com/domainry/praxis-identity-sdk/serviceidentity"
	domain "github.com/domainry/praxis-identity/internal/domain/serviceidentity"
)

func TestSDKServiceExchangeContractMatchesIdentityDomain(t *testing.T) {
	if identitysdk.ExchangeContractVersion != domain.ExchangeContractVersion ||
		identitysdk.WorkloadKeyAssurance != domain.WorkloadKeyAssurance {
		t.Fatal("Praxis Identity SDK and service exchange contracts diverged")
	}
}
