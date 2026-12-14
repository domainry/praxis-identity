package identitymonitoring

import (
	"context"
	"errors"
	"strings"
	"time"

	identitysdk "github.com/domainry/domainry-identity-sdk"
	"github.com/domainry/domainry-monitoring-sdk/contract"
	"github.com/domainry/domainry-monitoring-sdk/modulehost"
	monitoringdomain "github.com/domainry/praxis-identity/internal/domain/identitymonitoring"
)

const (
	ownerKey      = "identity"
	windowSeconds = int64(monitoringdomain.ObservationWindow / time.Second)
)

type Provider struct {
	base            modulehost.Provider
	authentication  identitysdk.Authentication
	tenantID        identitysdk.TenantID
	recorder        *monitoringdomain.Recorder
	serviceTokenTTL time.Duration
	signingKeyCount int
	descriptor      contract.OwnerDescriptor
	now             func() time.Time
}

func NewProvider(
	base modulehost.Provider,
	authentication identitysdk.Authentication,
	tenantID identitysdk.TenantID,
	recorder *monitoringdomain.Recorder,
	serviceTokenTTL time.Duration,
	signingKeyCount int,
) (*Provider, error) {
	if base == nil || authentication == nil || !tenantID.Valid() || recorder == nil ||
		serviceTokenTTL <= 0 || serviceTokenTTL > 5*time.Minute || signingKeyCount < 1 {
		return nil, errors.New("Identity monitoring provider configuration is invalid")
	}
	descriptor := base.Descriptor()
	if err := descriptor.Validate(); err != nil || descriptor.Owner != ownerKey {
		return nil, errors.New("Identity monitoring source descriptor is invalid")
	}
	descriptor.CapacityKeys = append(descriptor.CapacityKeys,
		"identity.security_failures", "identity.service_token_revocation_window", "identity.signing_keys",
	)
	descriptor.DependencyKeys = append(descriptor.DependencyKeys, "identity.signing_material", "identity.sso")
	descriptor.SLOKeys = append(descriptor.SLOKeys,
		"identity.authentication_requests", "identity.sso_authentication_requests", "identity.token_exchange_requests",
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
	)
	descriptor = contract.SealOwnerDescriptor(descriptor)
	if err := descriptor.Validate(); err != nil {
		return nil, err
	}
	return &Provider{
		base: base, authentication: authentication, tenantID: tenantID, recorder: recorder,
		serviceTokenTTL: serviceTokenTTL, signingKeyCount: signingKeyCount, descriptor: descriptor,
		now: func() time.Time { return time.Now().UTC() },
	}, nil
}

func (provider *Provider) Descriptor() contract.OwnerDescriptor {
	if provider == nil {
		return contract.OwnerDescriptor{}
	}
	return provider.descriptor
}

func (provider *Provider) Observe(ctx context.Context) (contract.OwnerObservation, error) {
	if provider == nil || provider.base == nil || provider.authentication == nil || provider.recorder == nil || provider.now == nil {
		return contract.OwnerObservation{}, errors.New("Identity monitoring provider is unavailable")
	}
	base, err := provider.base.Observe(ctx)
	if err != nil {
		return contract.OwnerObservation{}, err
	}
	if base.Descriptor.Owner != provider.base.Descriptor().Owner || base.Descriptor.SchemaHash != provider.base.Descriptor().SchemaHash {
		return contract.OwnerObservation{}, errors.New("Identity monitoring source descriptor changed")
	}
	now := provider.now().UTC()
	facts := provider.recorder.Snapshot(now)
	base.Descriptor = provider.descriptor
	base.Capacities = append(base.Capacities,
		securityFailures(facts), serviceTokenRevocationWindow(provider.serviceTokenTTL, now), signingKeys(provider.signingKeyCount, now),
	)
	base.Dependencies = append(base.Dependencies, signingMaterial(now), provider.ssoDependency(ctx, facts))
	base.SLOInputs = append(base.SLOInputs,
		slo("identity.authentication_requests", facts.Authentication, now),
		slo("identity.sso_authentication_requests", facts.SSOAuthentication, now),
		slo("identity.token_exchange_requests", facts.TokenExchange, now),
		slo("identity.organization_read_requests", facts.OrganizationRead, now),
		slo("identity.organization_mutation_requests", facts.OrganizationWrite, now),
		slo("identity.member_read_requests", facts.MemberRead, now),
		slo("identity.member_mutation_requests", facts.MemberWrite, now),
		slo("identity.role_read_requests", facts.RoleRead, now),
		slo("identity.role_mutation_requests", facts.RoleWrite, now),
		slo("identity.service_account_read_requests", facts.ServiceAccountRead, now),
		slo("identity.service_account_mutation_requests", facts.ServiceAccountWrite, now),
		slo("identity.workload_identity_read_requests", facts.WorkloadIdentityRead, now),
		slo("identity.workload_identity_mutation_requests", facts.WorkloadIdentityWrite, now),
		slo("identity.sso_management_read_requests", facts.SSOManagementRead, now),
		slo("identity.sso_management_mutation_requests", facts.SSOManagementWrite, now),
		slo("identity.access_policy_read_requests", facts.AccessPolicyRead, now),
		slo("identity.access_policy_mutation_requests", facts.AccessPolicyWrite, now),
		slo("identity.trusted_device_read_requests", facts.TrustedDeviceRead, now),
		slo("identity.trusted_device_mutation_requests", facts.TrustedDeviceWrite, now),
		slo("identity.resource_delegation_read_requests", facts.ResourceDelegationRead, now),
		slo("identity.resource_delegation_mutation_requests", facts.ResourceDelegationWrite, now),
		slo("identity.account_security_requests", facts.AccountSecurity, now),
	)
	base.Status = extendedStatus(base)
	base = base.Normalize()
	if err := base.Validate(); err != nil {
		return contract.OwnerObservation{}, err
	}
	return base, nil
}

func securityFailures(facts monitoringdomain.Snapshot) contract.CapacityObservation {
	state := contract.CapacityStateNormal
	if facts.SecurityFailures > 0 {
		state = contract.CapacityStateWarning
	}
	if facts.SecurityFailures >= 20 {
		state = contract.CapacityStateCritical
	}
	return contract.CapacityObservation{
		Key: "identity.security_failures", Owner: ownerKey, ResourceKind: "security_failure",
		Meta:    contract.AvailableMeta(facts.ObservedAt, "identity_http_outcomes", "events", windowSeconds),
		Current: contract.Number(float64(facts.SecurityFailures)), State: state, ThresholdProfile: "identity_security_failures_5m",
	}
}

func serviceTokenRevocationWindow(ttl time.Duration, observedAt time.Time) contract.CapacityObservation {
	seconds := ttl.Seconds()
	state := contract.CapacityStateNormal
	if ttl > 4*time.Minute {
		state = contract.CapacityStateWarning
	}
	return contract.CapacityObservation{
		Key: "identity.service_token_revocation_window", Owner: ownerKey, ResourceKind: "seconds",
		Meta:    contract.AvailableMeta(observedAt, "identity_configuration", "seconds", 0),
		Current: contract.Number(seconds), State: state,
		ThresholdProfile: "service_token_maximum_ttl",
	}
}

func signingKeys(count int, observedAt time.Time) contract.CapacityObservation {
	return contract.CapacityObservation{
		Key: "identity.signing_keys", Owner: ownerKey, ResourceKind: "signing_key",
		Meta:    contract.AvailableMeta(observedAt, "identity_signer", "keys", 0),
		Current: contract.Number(float64(count)), State: contract.CapacityStateNormal, ThresholdProfile: "at_least_one_verification_key",
	}
}

func signingMaterial(observedAt time.Time) contract.DependencyObservation {
	return contract.DependencyObservation{
		Key: "identity.signing_material", Owner: ownerKey, Kind: "signing_material", Required: true,
		Meta: contract.AvailableMeta(observedAt, "identity_signer", "availability", 0), State: contract.DependencyAvailable,
		ErrorRatio: contract.Number(0),
	}
}

func (provider *Provider) ssoDependency(ctx context.Context, facts monitoringdomain.Snapshot) contract.DependencyObservation {
	value := contract.DependencyObservation{Key: "identity.sso", Owner: ownerKey, Kind: "federated_identity_provider"}
	providers, err := provider.authentication.Providers(ctx, identitysdk.ProviderQuery{TenantID: provider.tenantID})
	if err != nil {
		value.Required = true
		value.Meta = contract.AvailableMeta(facts.ObservedAt, "identity_provider_catalog", "availability", 0)
		value.State = contract.DependencyUnavailable
		value.ErrorRatio = contract.Number(1)
		return value
	}
	configured := false
	for _, current := range providers {
		if current.Enabled && federatedProviderType(current.Type) {
			configured = true
			break
		}
	}
	callbacks := facts.SSOCallbackAvailability
	if !configured && callbacks.Total == 0 {
		value.Meta = contract.NotConfiguredMeta("identity_provider_catalog", "availability")
		value.State = contract.DependencyNotConfigured
		return value
	}
	value.Required = true
	if callbacks.Total == 0 {
		value.Meta = contract.UnknownMeta("identity_sso_callback_outcomes", "availability", "sso_not_observed")
		value.State = contract.DependencyUnknown
		return value
	}
	value.Meta = contract.AvailableMeta(facts.ObservedAt, "identity_sso_callback_outcomes", "availability", windowSeconds)
	ratio := float64(callbacks.Bad) / float64(callbacks.Total)
	value.ErrorRatio = contract.Number(ratio)
	switch {
	case callbacks.Bad == 0:
		value.State = contract.DependencyAvailable
	case callbacks.Good == 0:
		value.State = contract.DependencyUnavailable
	default:
		value.State = contract.DependencyDegraded
	}
	return value
}

func federatedProviderType(value string) bool {
	switch strings.ToLower(strings.TrimSpace(value)) {
	case "oidc", "oauth2", "saml", "ldap":
		return true
	default:
		return false
	}
}

func slo(key string, outcome monitoringdomain.Outcome, observedAt time.Time) contract.SLOInput {
	return contract.SLOInput{
		Key: key, Owner: ownerKey, Meta: contract.AvailableMeta(observedAt, "identity_http_outcomes", "requests", windowSeconds),
		Objective: contract.Number(.99), Total: contract.Number(float64(outcome.Total)),
		Good: contract.Number(float64(outcome.Good)), Bad: contract.Number(float64(outcome.Bad)),
	}
}

func extendedStatus(observation contract.OwnerObservation) contract.OwnerStatus {
	status := observation.Status
	for _, dependency := range observation.Dependencies {
		if dependency.State == contract.DependencyUnavailable && dependency.Required {
			return contract.OwnerStatusUnavailable
		}
		if (dependency.State == contract.DependencyDegraded || dependency.Required && dependency.State == contract.DependencyUnknown) && status == contract.OwnerStatusHealthy {
			status = contract.OwnerStatusDegraded
		}
	}
	for _, capacity := range observation.Capacities {
		if (capacity.State == contract.CapacityStateCritical || capacity.State == contract.CapacityStateExhausted) && status == contract.OwnerStatusHealthy {
			status = contract.OwnerStatusDegraded
		}
	}
	return status
}
