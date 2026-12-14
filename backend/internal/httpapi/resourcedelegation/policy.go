package resourcedelegation

import (
	"errors"
	"strings"

	protocol "github.com/domainry/praxis-protocol/go/v9"
)

const (
	ManagementBasePath              = "/api/identity-management/v1/resource-delegations"
	managementPolicyList            = "identity.resource_delegation.list"
	managementPolicyCreate          = "identity.resource_delegation.create"
	managementPolicyRevoke          = "identity.resource_delegation.revoke"
	managementPolicyCreateChallenge = "identity.resource_delegation.create_challenge"
	managementPolicyRevokeChallenge = "identity.resource_delegation.revoke_challenge"
	managementAudience              = "praxis-identity"
	managementMinimumACR            = "identity.authenticated"
)

type ManagementEndpointPolicy struct {
	protocol.ManagementEndpointSecurityPolicy
	Permission string
}

func buildManagementEndpointPolicies(origins []string) ([]ManagementEndpointPolicy, error) {
	createFields := []protocol.ManagementFieldPolicy{
		managementField("/actor_application_key", protocol.ManagementContentOpaqueID, 1, 128),
		managementField("/workspace_id", protocol.ManagementContentOpaqueID, 1, 128),
		managementEnum("/purpose", "agent_execution", "automation_execution", "integration_execution"),
		managementField("/reason", protocol.ManagementContentPlainText, 3, 512),
		managementEnum("/confirmation", "confirmed"),
	}
	revokeFields := []protocol.ManagementFieldPolicy{
		managementField("/reason", protocol.ManagementContentPlainText, 3, 512),
		managementEnum("/confirmation", "confirmed"),
	}
	verificationFields := []protocol.ManagementFieldPolicy{
		managementField("/challenge_state", protocol.ManagementContentSecret, 16, 2048),
		managementField("/verification_code", protocol.ManagementContentSecret, 6, 6),
	}
	values := []ManagementEndpointPolicy{
		managementReadPolicy(managementPolicyList, ManagementBasePath, PermissionRead),
		managementWritePolicy(managementPolicyCreate, ManagementBasePath, PermissionCreate, false, 8<<10, append(createFields, verificationFields...)),
		managementWritePolicy(managementPolicyRevoke, ManagementBasePath+"/{delegationID}/revoke", PermissionRevoke, true, 8<<10, append(revokeFields, verificationFields...)),
		managementWritePolicy(managementPolicyCreateChallenge, ManagementBasePath+"/challenge", PermissionCreate, false, 4<<10, createFields),
		managementWritePolicy(managementPolicyRevokeChallenge, ManagementBasePath+"/{delegationID}/revoke/challenge", PermissionRevoke, true, 1<<10, revokeFields),
	}
	securityPolicies := make([]protocol.ManagementEndpointSecurityPolicy, len(values))
	for index := range values {
		values[index].CORS.AllowedOrigins = append([]string(nil), origins...)
		securityPolicies[index] = values[index].ManagementEndpointSecurityPolicy
	}
	if err := (protocol.ManagementSecurityAPISchema{Policies: securityPolicies}).Validate(); err != nil {
		return nil, errors.New("Resource Delegation management endpoint security policies are invalid")
	}
	return values, nil
}

func managementReadPolicy(id, path, permission string) ManagementEndpointPolicy {
	resource, action := splitPermission(permission)
	return ManagementEndpointPolicy{ManagementEndpointSecurityPolicy: protocol.ManagementEndpointSecurityPolicy{
		ContractVersion: protocol.ManagementEndpointSecurityContractVersion,
		ID:              id, Kind: protocol.ManagementEndpointRead, Method: protocol.ManagementMethodGet, PathPattern: path,
		Audience: managementAudience, ExactPermission: protocol.ManagementPermission{Resource: resource, Action: action},
		Assurance:      protocol.ManagementAssurancePolicy{MinimumACR: managementMinimumACR},
		CredentialMode: protocol.ManagementCredentialBearerOnly,
		CORS:           protocol.ManagementCORSPolicy{Mode: protocol.ManagementCORSExactOrigins},
		CSRF:           protocol.ManagementCSRFNotApplicableBearerOnly, AllowedQueryParameters: []string{"after", "limit"},
		Body:        protocol.ManagementBodyPolicy{DTOPolicyID: id + ".v1"},
		Idempotency: protocol.ManagementIdempotencyNotApplicable,
		RateLimit:   protocol.ManagementRateLimitPolicy{MaximumRequests: 120, WindowSeconds: 60},
		Audit:       protocol.ManagementAuditPolicy{SuccessEvent: id + ".succeeded", RejectionEvent: "identity.resource_delegation.management.rejected"},
	}, Permission: permission}
}

func managementWritePolicy(
	id, path, permission string,
	expectedVersion bool,
	maximumBytes uint64,
	fields []protocol.ManagementFieldPolicy,
) ManagementEndpointPolicy {
	resource, action := splitPermission(permission)
	contentType := "application/json"
	return ManagementEndpointPolicy{ManagementEndpointSecurityPolicy: protocol.ManagementEndpointSecurityPolicy{
		ContractVersion: protocol.ManagementEndpointSecurityContractVersion,
		ID:              id, Kind: protocol.ManagementEndpointWrite, Method: protocol.ManagementMethodPost, PathPattern: path,
		Audience: managementAudience, ExactPermission: protocol.ManagementPermission{Resource: resource, Action: action},
		Assurance:      protocol.ManagementAssurancePolicy{MinimumACR: managementMinimumACR, ReauthorizationRequired: true},
		CredentialMode: protocol.ManagementCredentialBearerOnly,
		CORS:           protocol.ManagementCORSPolicy{Mode: protocol.ManagementCORSExactOrigins, RequireOrigin: true},
		CSRF:           protocol.ManagementCSRFNotApplicableBearerOnly, AllowedQueryParameters: []string{},
		Body:        protocol.ManagementBodyPolicy{MaximumBytes: maximumBytes, ContentType: &contentType, StrictJSON: true, DTOPolicyID: id + ".v1", Fields: fields},
		Idempotency: protocol.ManagementIdempotencyRequired, ExpectedVersionRequired: expectedVersion,
		RateLimit: protocol.ManagementRateLimitPolicy{MaximumRequests: 20, WindowSeconds: 60},
		Audit:     protocol.ManagementAuditPolicy{SuccessEvent: id + ".succeeded", RejectionEvent: "identity.resource_delegation.management.rejected"},
	}, Permission: permission}
}

func managementField(pointer string, kind protocol.ManagementContentKind, minimum, maximum uint64) protocol.ManagementFieldPolicy {
	return protocol.ManagementFieldPolicy{JSONPointer: pointer, Kind: kind, Required: minimum > 0, MinimumBytes: minimum, MaximumBytes: maximum}
}

func managementEnum(pointer string, values ...string) protocol.ManagementFieldPolicy {
	return protocol.ManagementFieldPolicy{JSONPointer: pointer, Kind: protocol.ManagementContentEnum, Required: true, MinimumBytes: 1, MaximumBytes: 64, AllowedValues: append([]string(nil), values...)}
}

func splitPermission(permission string) (string, string) {
	separator := strings.LastIndexByte(permission, '.')
	if separator <= 0 || separator == len(permission)-1 {
		return "", ""
	}
	return permission[:separator], permission[separator+1:]
}
