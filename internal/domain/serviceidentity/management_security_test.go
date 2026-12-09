package serviceidentity

import (
	"strings"
	"testing"
	"time"
)

func TestManagementSecurityEventContainsOnlyLowSensitivityFacts(t *testing.T) {
	event := ManagementSecurityEvent{
		EventID: strings.Repeat("a", 64), TenantID: "tenant-a", UserID: "user-a",
		AuthorizationRevision: "revision-a", EndpointPolicy: "identity.service_workload_key.create",
		Method: "POST", Reason: "content_contract_invalid", OriginDigest: strings.Repeat("b", 64),
		OccurredAt: time.Now().UTC(),
	}
	if err := event.Validate(); err != nil {
		t.Fatal(err)
	}
	anonymous := event
	anonymous.TenantID, anonymous.UserID, anonymous.AuthorizationRevision = "", "", ""
	if err := anonymous.Validate(); err != nil {
		t.Fatalf("anonymous transport rejection must be auditable: %v", err)
	}
	partial := anonymous
	partial.UserID = "user-a"
	if partial.Validate() == nil {
		t.Fatal("partial principal facts must be rejected")
	}
	secret := event
	secret.Reason = "Bearer secret"
	if secret.Validate() == nil {
		t.Fatal("free-form rejection reason must be rejected")
	}
}

func TestManagementRateLimitContractsAreTenantUserAndEndpointBound(t *testing.T) {
	request := ManagementRateLimitRequest{
		TenantID: "tenant-a", UserID: "user-a", EndpointPolicy: "identity.service_workload_key.create",
		Scope: ManagementRateLimitScopeTenantUserEndpoint, MaximumRequests: 30, WindowSeconds: 60,
	}
	if err := request.Validate(); err != nil {
		t.Fatal(err)
	}
	for _, invalid := range []ManagementRateLimitRequest{
		{},
		{TenantID: "tenant-a", UserID: "user-a", EndpointPolicy: request.EndpointPolicy, Scope: request.Scope, WindowSeconds: 60},
		{TenantID: "tenant-a", UserID: "user-a", EndpointPolicy: request.EndpointPolicy, Scope: "tenant", MaximumRequests: 30, WindowSeconds: 60},
	} {
		if invalid.Validate() == nil {
			t.Fatalf("invalid rate limit request accepted: %#v", invalid)
		}
	}
	if (ManagementRateLimitDecision{Allowed: true}).Validate() != nil ||
		(ManagementRateLimitDecision{RetryAfter: time.Second}).Validate() != nil ||
		(ManagementRateLimitDecision{}).Validate() == nil {
		t.Fatal("rate limit decision contract is inconsistent")
	}
}
