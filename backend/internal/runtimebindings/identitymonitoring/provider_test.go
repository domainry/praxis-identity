package identitymonitoring

import (
	"context"
	"encoding/json"
	"errors"
	"strings"
	"testing"
	"time"

	identitysdk "github.com/domainry/domainry-identity-sdk"
	"github.com/domainry/domainry-monitoring-sdk/contract"
	monitoringdomain "github.com/domainry/praxis-identity/internal/domain/identitymonitoring"
)

type baseProviderStub struct {
	descriptor contract.OwnerDescriptor
}

func newBaseProviderStub() baseProviderStub {
	return baseProviderStub{descriptor: contract.SealOwnerDescriptor(contract.OwnerDescriptor{
		Owner: ownerKey, Module: "identity", Service: "domainry_identity", Topology: "module", FreshnessSeconds: 60,
	})}
}

func (provider baseProviderStub) Descriptor() contract.OwnerDescriptor {
	return provider.descriptor
}

func (provider baseProviderStub) Observe(context.Context) (contract.OwnerObservation, error) {
	return contract.OwnerObservation{
		Descriptor: provider.descriptor, ObservedAt: testNow, Status: contract.OwnerStatusHealthy,
		Capacities: []contract.CapacityObservation{}, Queues: []contract.QueueObservation{},
		Dependencies: []contract.DependencyObservation{}, SLOInputs: []contract.SLOInput{}, Controls: []contract.ControlDescriptor{},
	}, nil
}

type authenticationStub struct {
	identitysdk.Authentication
	providers []identitysdk.Provider
	err       error
}

func (stub authenticationStub) Providers(context.Context, identitysdk.ProviderQuery) ([]identitysdk.Provider, error) {
	return stub.providers, stub.err
}

var testNow = time.Date(2026, time.December, 11, 10, 0, 0, 0, time.UTC)

func TestConfiguredSSOWithoutTrafficIsUnknown(t *testing.T) {
	provider, err := NewProvider(
		newBaseProviderStub(), authenticationStub{providers: []identitysdk.Provider{{Type: "oidc", Enabled: true}}},
		"tenant-default", monitoringdomain.NewRecorder(), 5*time.Minute, 2,
	)
	if err != nil {
		t.Fatal(err)
	}
	provider.now = func() time.Time { return testNow }
	observation, err := provider.Observe(t.Context())
	if err != nil {
		t.Fatal(err)
	}
	for _, dependency := range observation.Dependencies {
		if dependency.Key == "identity.sso" && dependency.State == contract.DependencyUnknown && dependency.Meta.Availability == contract.AvailabilityUnknown {
			return
		}
	}
	t.Fatalf("configured but unobserved SSO did not stay unknown: %#v", observation.Dependencies)
}

func TestSSODependencyUsesCallbackAvailability(t *testing.T) {
	for _, scenario := range []struct {
		name         string
		configured   bool
		statuses     []int
		expected     contract.DependencyState
		expectedRate *float64
	}{
		{name: "only denied", configured: true, statuses: []int{403, 429}, expected: contract.DependencyUnknown},
		{name: "available despite denials", configured: true, statuses: []int{303, 403}, expected: contract.DependencyAvailable, expectedRate: contract.Number(0)},
		{name: "callback outage", configured: true, statuses: []int{502, 403}, expected: contract.DependencyUnavailable, expectedRate: contract.Number(1)},
		{name: "activity in another tenant", statuses: []int{303, 503}, expected: contract.DependencyDegraded, expectedRate: contract.Number(.5)},
	} {
		t.Run(scenario.name, func(t *testing.T) {
			recorder := monitoringdomain.NewRecorder()
			recorder.Record(monitoringdomain.OperationSSOAuthentication, 200, testNow)
			for _, status := range scenario.statuses {
				recorder.Record(monitoringdomain.OperationSSOCallback, status, testNow)
			}
			var authentication authenticationStub
			if scenario.configured {
				authentication.providers = []identitysdk.Provider{{Type: "oidc", Enabled: true}}
			}
			provider, err := NewProvider(newBaseProviderStub(), authentication, "tenant-default", recorder, time.Minute, 1)
			if err != nil {
				t.Fatal(err)
			}
			dependency := provider.ssoDependency(t.Context(), recorder.Snapshot(testNow))
			if dependency.State != scenario.expected ||
				(dependency.ErrorRatio == nil) != (scenario.expectedRate == nil) ||
				(scenario.expectedRate != nil && *dependency.ErrorRatio != *scenario.expectedRate) {
				t.Fatalf("unexpected callback availability: %+v", dependency)
			}
		})
	}
}

func TestProviderEmitsOnlyBoundedSchemaAndNoSensitiveValues(t *testing.T) {
	recorder := monitoringdomain.NewRecorder()
	recorder.Record(monitoringdomain.OperationAuthentication, 401, testNow)
	recorder.Record(monitoringdomain.OperationOrganizationRead, 200, testNow)
	recorder.Record(monitoringdomain.OperationOrganizationMutation, 403, testNow)
	recorder.Record(monitoringdomain.OperationMemberRead, 200, testNow)
	recorder.Record(monitoringdomain.OperationMemberMutation, 403, testNow)
	recorder.Record(monitoringdomain.OperationRoleRead, 200, testNow)
	recorder.Record(monitoringdomain.OperationRoleMutation, 403, testNow)
	recorder.Record(monitoringdomain.OperationServiceAccountRead, 200, testNow)
	recorder.Record(monitoringdomain.OperationServiceAccountMutation, 403, testNow)
	recorder.Record(monitoringdomain.OperationWorkloadIdentityRead, 200, testNow)
	recorder.Record(monitoringdomain.OperationWorkloadIdentityMutation, 403, testNow)
	recorder.Record(monitoringdomain.OperationSSOManagementRead, 200, testNow)
	recorder.Record(monitoringdomain.OperationSSOManagementMutation, 403, testNow)
	recorder.Record(monitoringdomain.OperationAccessPolicyRead, 200, testNow)
	recorder.Record(monitoringdomain.OperationAccessPolicyMutation, 403, testNow)
	recorder.Record(monitoringdomain.OperationTrustedDeviceRead, 200, testNow)
	recorder.Record(monitoringdomain.OperationTrustedDeviceMutation, 403, testNow)
	recorder.Record(monitoringdomain.OperationResourceDelegationRead, 200, testNow)
	recorder.Record(monitoringdomain.OperationResourceDelegationMutation, 403, testNow)
	recorder.Record(monitoringdomain.OperationAccountSecurity, 403, testNow)
	provider, err := NewProvider(newBaseProviderStub(), authenticationStub{}, "tenant-default", recorder, time.Minute, 1)
	if err != nil {
		t.Fatal(err)
	}
	provider.now = func() time.Time { return testNow }
	observation, err := provider.Observe(t.Context())
	if err != nil {
		t.Fatal(err)
	}
	encoded, err := json.Marshal(observation)
	if err != nil {
		t.Fatal(err)
	}
	text := strings.ToLower(string(encoded))
	for _, forbidden := range []string{"access_token", "refresh_token", "authorization", "password", "private_key", "email", "user_id", "tenant_id"} {
		if strings.Contains(text, forbidden) {
			t.Fatalf("monitoring observation contains forbidden field %q", forbidden)
		}
	}
	for _, required := range []string{
		"identity.organization_read_requests", "identity.organization_mutation_requests",
		"identity.member_read_requests", "identity.member_mutation_requests",
		"identity.role_read_requests", "identity.role_mutation_requests",
		"identity.service_account_read_requests", "identity.service_account_mutation_requests",
		"identity.workload_identity_read_requests", "identity.workload_identity_mutation_requests",
		"identity.sso_management_read_requests", "identity.sso_management_mutation_requests",
		"identity.access_policy_read_requests", "identity.access_policy_mutation_requests",
		"identity.trusted_device_read_requests", "identity.trusted_device_mutation_requests",
		"identity.resource_delegation_read_requests", "identity.resource_delegation_mutation_requests",
		"identity.account_security_requests",
	} {
		if !strings.Contains(text, required) {
			t.Fatalf("monitoring observation is missing %q", required)
		}
	}
}

func TestProviderReportsProviderCatalogFailureWithoutLeakingError(t *testing.T) {
	provider, err := NewProvider(
		newBaseProviderStub(), authenticationStub{err: errors.New("secret provider detail")},
		"tenant-default", monitoringdomain.NewRecorder(), time.Minute, 1,
	)
	if err != nil {
		t.Fatal(err)
	}
	provider.now = func() time.Time { return testNow }
	observation, err := provider.Observe(t.Context())
	if err != nil {
		t.Fatal(err)
	}
	encoded, _ := json.Marshal(observation)
	if strings.Contains(string(encoded), "secret provider detail") {
		t.Fatal("provider error detail leaked into observation")
	}
}
