package accountsecurity

import (
	"errors"
	"strings"

	protocol "github.com/domainry/praxis-protocol/go/v9"
)

const (
	ManagementBasePath              = "/api/identity-management/v1/member-security"
	managementPolicyRead            = "identity.member_security.read"
	managementPolicyRevoke          = "identity.member_security.factor_revoke"
	managementPolicyRevokeChallenge = "identity.member_security.factor_revoke_challenge"
	factorRevokePath                = ManagementBasePath + "/{userID}/factors/{factorID}/revoke"
	managementAudience              = "praxis-identity"
	managementMinimumACR            = "identity.authenticated"
	PermissionSecurityRead          = "identity.users.security_get"
	PermissionFactorRevoke          = "identity.users.mfa_revoke"
)

type ManagementEndpointPolicy struct {
	protocol.ManagementEndpointSecurityPolicy
	Permission string
}

func buildManagementEndpointPolicies(origins []string) ([]ManagementEndpointPolicy, error) {
	policies := []ManagementEndpointPolicy{
		managementReadPolicy(
			managementPolicyRead,
			ManagementBasePath+"/{userID}",
			PermissionSecurityRead,
		),
		managementWritePolicy(
			managementPolicyRevoke,
			factorRevokePath,
			PermissionFactorRevoke,
			4<<10,
			[]protocol.ManagementFieldPolicy{
				managementField("/challenge_state", protocol.ManagementContentSecret, 16, 2048),
				managementField("/verification_code", protocol.ManagementContentSecret, 6, 6),
				managementEnum("/confirmation", "revoke"),
			},
		),
		managementWritePolicy(managementPolicyRevokeChallenge, factorRevokePath+"/challenge", PermissionFactorRevoke, 512,
			[]protocol.ManagementFieldPolicy{managementEnum("/confirmation", "revoke")}),
	}
	securityPolicies := make([]protocol.ManagementEndpointSecurityPolicy, len(policies))
	for index := range policies {
		policies[index].CORS.AllowedOrigins = append([]string(nil), origins...)
		securityPolicies[index] = policies[index].ManagementEndpointSecurityPolicy
	}
	if err := (protocol.ManagementSecurityAPISchema{Policies: securityPolicies}).Validate(); err != nil {
		return nil, errors.New("Account Security management endpoint security policies are invalid")
	}
	return policies, nil
}

func managementReadPolicy(id string, path string, permission string) ManagementEndpointPolicy {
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
			Audit: protocol.ManagementAuditPolicy{
				SuccessEvent: id + ".succeeded", RejectionEvent: "identity.member_security.management.rejected",
			},
		},
		Permission: permission,
	}
}

func managementWritePolicy(
	id string,
	path string,
	permission string,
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
			Assurance:              protocol.ManagementAssurancePolicy{MinimumACR: managementMinimumACR},
			CredentialMode:         protocol.ManagementCredentialBearerOnly,
			CORS:                   protocol.ManagementCORSPolicy{Mode: protocol.ManagementCORSExactOrigins, RequireOrigin: true},
			CSRF:                   protocol.ManagementCSRFNotApplicableBearerOnly,
			AllowedQueryParameters: []string{},
			Body: protocol.ManagementBodyPolicy{
				MaximumBytes: maximumBytes, ContentType: &contentType, StrictJSON: true,
				DTOPolicyID: id + ".v1", Fields: fields,
			},
			Idempotency: protocol.ManagementIdempotencyRequired,
			RateLimit:   protocol.ManagementRateLimitPolicy{MaximumRequests: 20, WindowSeconds: 60},
			Audit: protocol.ManagementAuditPolicy{
				SuccessEvent: id + ".succeeded", RejectionEvent: "identity.member_security.management.rejected",
			},
		},
		Permission: permission,
	}
}

func managementField(pointer string, kind protocol.ManagementContentKind, minimum uint64, maximum uint64) protocol.ManagementFieldPolicy {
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
