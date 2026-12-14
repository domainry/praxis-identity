package trusteddevice

import (
	"errors"
	"strings"

	protocol "github.com/domainry/praxis-protocol/go/v9"
)

const (
	ManagementBasePath       = "/api/identity-management/v1/trusted-devices"
	managementPolicyList     = "identity.trusted_device.list"
	managementPolicyRegister = "identity.trusted_device.register"
	managementPolicyRevoke   = "identity.trusted_device.revoke"
	managementAudience       = "praxis-identity"
	managementMinimumACR     = "identity.authenticated"
)

type ManagementEndpointPolicy struct {
	protocol.ManagementEndpointSecurityPolicy
	Permission string
}

func buildManagementEndpointPolicies(origins []string) ([]ManagementEndpointPolicy, error) {
	policies := []ManagementEndpointPolicy{
		managementReadPolicy(managementPolicyList, ManagementBasePath, PermissionRead),
		managementWritePolicy(managementPolicyRegister, ManagementBasePath, PermissionRegister, false, 12<<10, []protocol.ManagementFieldPolicy{
			managementField("/platform", protocol.ManagementContentPlainText, 2, 64),
			managementField("/public_key", protocol.ManagementContentCode, 43, 43),
			managementField("/assurance_receipt", protocol.ManagementContentSecret, 1, 8<<10),
			managementEnum("/confirmation", "confirmed"),
		}),
		managementWritePolicy(managementPolicyRevoke, ManagementBasePath+"/{deviceID}/revoke", PermissionRevoke, true, 9<<10, []protocol.ManagementFieldPolicy{
			managementField("/assurance_receipt", protocol.ManagementContentSecret, 1, 8<<10),
			managementEnum("/confirmation", "confirmed"),
		}),
	}
	securityPolicies := make([]protocol.ManagementEndpointSecurityPolicy, len(policies))
	for index := range policies {
		policies[index].CORS.AllowedOrigins = append([]string(nil), origins...)
		securityPolicies[index] = policies[index].ManagementEndpointSecurityPolicy
	}
	if err := (protocol.ManagementSecurityAPISchema{Policies: securityPolicies}).Validate(); err != nil {
		return nil, errors.New("Trusted Device management endpoint security policies are invalid")
	}
	return policies, nil
}

func managementReadPolicy(id, path, permission string) ManagementEndpointPolicy {
	resource, action := splitPermission(permission)
	return ManagementEndpointPolicy{
		ManagementEndpointSecurityPolicy: protocol.ManagementEndpointSecurityPolicy{
			ContractVersion: protocol.ManagementEndpointSecurityContractVersion,
			ID:              id, Kind: protocol.ManagementEndpointRead, Method: protocol.ManagementMethodGet,
			PathPattern: path, Audience: managementAudience,
			ExactPermission:        protocol.ManagementPermission{Resource: resource, Action: action},
			Assurance:              protocol.ManagementAssurancePolicy{MinimumACR: managementMinimumACR},
			CredentialMode:         protocol.ManagementCredentialBearerOnly,
			CORS:                   protocol.ManagementCORSPolicy{Mode: protocol.ManagementCORSExactOrigins},
			CSRF:                   protocol.ManagementCSRFNotApplicableBearerOnly,
			AllowedQueryParameters: []string{},
			Body:                   protocol.ManagementBodyPolicy{DTOPolicyID: id + ".v1"},
			Idempotency:            protocol.ManagementIdempotencyNotApplicable,
			RateLimit:              protocol.ManagementRateLimitPolicy{MaximumRequests: 120, WindowSeconds: 60},
			Audit:                  protocol.ManagementAuditPolicy{SuccessEvent: id + ".succeeded", RejectionEvent: "identity.trusted_device.management.rejected"},
		},
		Permission: permission,
	}
}

func managementWritePolicy(
	id string,
	path string,
	permission string,
	expectedVersion bool,
	maximumBytes uint64,
	fields []protocol.ManagementFieldPolicy,
) ManagementEndpointPolicy {
	resource, action := splitPermission(permission)
	contentType := "application/json"
	return ManagementEndpointPolicy{
		ManagementEndpointSecurityPolicy: protocol.ManagementEndpointSecurityPolicy{
			ContractVersion: protocol.ManagementEndpointSecurityContractVersion,
			ID:              id, Kind: protocol.ManagementEndpointWrite, Method: protocol.ManagementMethodPost,
			PathPattern: path, Audience: managementAudience,
			ExactPermission:        protocol.ManagementPermission{Resource: resource, Action: action},
			Assurance:              protocol.ManagementAssurancePolicy{MinimumACR: managementMinimumACR, ReauthorizationRequired: true},
			CredentialMode:         protocol.ManagementCredentialBearerOnly,
			CORS:                   protocol.ManagementCORSPolicy{Mode: protocol.ManagementCORSExactOrigins, RequireOrigin: true},
			CSRF:                   protocol.ManagementCSRFNotApplicableBearerOnly,
			AllowedQueryParameters: []string{},
			Body: protocol.ManagementBodyPolicy{
				MaximumBytes: maximumBytes, ContentType: &contentType, StrictJSON: true,
				DTOPolicyID: id + ".v1", Fields: fields,
			},
			Idempotency:             protocol.ManagementIdempotencyRequired,
			ExpectedVersionRequired: expectedVersion,
			RateLimit:               protocol.ManagementRateLimitPolicy{MaximumRequests: 30, WindowSeconds: 60},
			Audit:                   protocol.ManagementAuditPolicy{SuccessEvent: id + ".succeeded", RejectionEvent: "identity.trusted_device.management.rejected"},
		},
		Permission: permission,
	}
}

func managementField(pointer string, kind protocol.ManagementContentKind, minimum, maximum uint64) protocol.ManagementFieldPolicy {
	return protocol.ManagementFieldPolicy{
		JSONPointer: pointer, Kind: kind, Required: minimum > 0, MinimumBytes: minimum, MaximumBytes: maximum,
	}
}

func managementEnum(pointer string, values ...string) protocol.ManagementFieldPolicy {
	return protocol.ManagementFieldPolicy{
		JSONPointer: pointer, Kind: protocol.ManagementContentEnum, Required: true,
		MinimumBytes: 1, MaximumBytes: 64, AllowedValues: append([]string(nil), values...),
	}
}

func splitPermission(permission string) (string, string) {
	separator := strings.LastIndexByte(permission, '.')
	if separator <= 0 || separator == len(permission)-1 {
		return "", ""
	}
	return permission[:separator], permission[separator+1:]
}
