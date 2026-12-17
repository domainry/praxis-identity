package serviceidentity

import (
	"errors"
	"net/http"
	"strings"

	protocol "github.com/domainry/praxis-protocol/go/v9"
	"github.com/domainry/praxis-protocol/go/v9/managementhttp"
)

const (
	managementPolicyList   = "identity.service_workload_key.list"
	managementPolicyCreate = "identity.service_workload_key.create"
	managementPolicyRevoke = "identity.service_workload_key.revoke"
	managementAudience     = "praxis-identity"
	managementMinimumACR   = "identity.authenticated"
)

type ManagementEndpointPolicy struct {
	protocol.ManagementEndpointSecurityPolicy
	Permission string
}

func buildManagementEndpointPolicies(origins []string) ([]ManagementEndpointPolicy, error) {
	values := []ManagementEndpointPolicy{
		managementEndpointPolicy(managementPolicyList, http.MethodGet, "/api/identity-management/v1/service-workload-keys", ManagementPermissionRead, nil),
		managementEndpointPolicy(managementPolicyCreate, http.MethodPost, "/api/identity-management/v1/service-workload-keys", ManagementPermissionCreate, []protocol.ManagementFieldPolicy{
			managementField("/application_key", protocol.ManagementContentOpaqueID, true, 1, 191),
			managementField("/source_key_id", protocol.ManagementContentOpaqueID, true, 1, 191),
			managementField("/key_id", protocol.ManagementContentOpaqueID, true, 1, 191),
			managementField("/public_key", protocol.ManagementContentCode, true, 43, 43),
			managementField("/reason", protocol.ManagementContentPlainText, true, 3, 512),
			managementEnum("/confirmation", "confirmed"),
		}),
		managementEndpointPolicy(managementPolicyRevoke, http.MethodPost, "/api/identity-management/v1/service-workload-keys/{applicationKey}/{keyID}/revoke", ManagementPermissionRevoke, []protocol.ManagementFieldPolicy{
			managementField("/reason", protocol.ManagementContentPlainText, true, 3, 512),
			managementEnum("/confirmation", "confirmed"),
		}),
	}
	securityPolicies := make([]protocol.ManagementEndpointSecurityPolicy, len(values))
	for index := range values {
		values[index].CORS.AllowedOrigins = append([]string(nil), origins...)
		securityPolicies[index] = values[index].ManagementEndpointSecurityPolicy
	}
	if err := (protocol.ManagementSecurityAPISchema{Policies: securityPolicies}).Validate(); err != nil {
		return nil, errors.New("Service Identity management endpoint security policies are invalid")
	}
	for _, value := range values {
		permission := value.ExactPermission.Resource + "." + value.ExactPermission.Action
		if permission != value.Permission || value.Audience != managementAudience {
			return nil, errors.New("Service Identity management endpoint policy binding is invalid")
		}
	}
	return values, nil
}

func managementEndpointPolicy(
	id, method, path, permission string,
	fields []protocol.ManagementFieldPolicy,
) ManagementEndpointPolicy {
	separator := strings.LastIndexByte(permission, '.')
	write := method != http.MethodGet
	kind := protocol.ManagementEndpointRead
	protocolMethod := protocol.ManagementMethodGet
	idempotency := protocol.ManagementIdempotencyNotApplicable
	body := protocol.ManagementBodyPolicy{DTOPolicyID: id + ".v1"}
	maximumRequests := uint64(120)
	if write {
		kind = protocol.ManagementEndpointWrite
		protocolMethod = protocol.ManagementMethodPost
		idempotency = protocol.ManagementIdempotencyRequired
		maximumRequests = 30
		contentType := "application/json"
		maximumBytes := uint64(4 << 10)
		if id == managementPolicyRevoke {
			maximumBytes = 1 << 10
		}
		body = protocol.ManagementBodyPolicy{
			MaximumBytes: maximumBytes, ContentType: &contentType, StrictJSON: true,
			DTOPolicyID: id + ".v1", Fields: fields,
		}
	}
	query := []string{}
	if id == managementPolicyList {
		query = []string{"after", "limit", "subject_id"}
	}
	return ManagementEndpointPolicy{
		ManagementEndpointSecurityPolicy: protocol.ManagementEndpointSecurityPolicy{
			ContractVersion: protocol.ManagementEndpointSecurityContractVersion,
			ID:              id, Kind: kind, Method: protocolMethod, PathPattern: path, Audience: managementAudience,
			ExactPermission: protocol.ManagementPermission{Resource: permission[:separator], Action: permission[separator+1:]},
			Assurance: protocol.ManagementAssurancePolicy{
				MinimumACR: managementMinimumACR, ReauthorizationRequired: write,
			},
			CredentialMode: protocol.ManagementCredentialBearerOnly,
			CORS: protocol.ManagementCORSPolicy{
				Mode: protocol.ManagementCORSExactOrigins, RequireOrigin: write,
			},
			CSRF:                   protocol.ManagementCSRFNotApplicableBearerOnly,
			AllowedQueryParameters: query,
			Body:                   body, Idempotency: idempotency,
			ExpectedVersionRequired: id == managementPolicyRevoke,
			RateLimit:               protocol.ManagementRateLimitPolicy{MaximumRequests: maximumRequests, WindowSeconds: 60},
			Audit: protocol.ManagementAuditPolicy{
				SuccessEvent: id + ".succeeded", RejectionEvent: "identity.service_workload_key.management.rejected",
			},
		},
		Permission: permission,
	}
}

func managementField(pointer string, kind protocol.ManagementContentKind, required bool, minimum, maximum uint64) protocol.ManagementFieldPolicy {
	return protocol.ManagementFieldPolicy{
		JSONPointer: pointer, Kind: kind, Required: required, MinimumBytes: minimum, MaximumBytes: maximum,
	}
}

func managementEnum(pointer string, values ...string) protocol.ManagementFieldPolicy {
	return protocol.ManagementFieldPolicy{
		JSONPointer: pointer, Kind: protocol.ManagementContentEnum, Required: true,
		MinimumBytes: 1, MaximumBytes: 64, AllowedValues: append([]string(nil), values...),
	}
}

func (routes *ManagementRoutes) requireManagementAccept(next http.Handler) http.Handler {
	return http.HandlerFunc(func(response http.ResponseWriter, request *http.Request) {
		values := request.Header.Values("Accept")
		if len(values) != 1 || strings.ToLower(strings.TrimSpace(values[0])) != "application/json" {
			routes.recordRequestRejection(request, "accept_invalid")
			writeError(response, http.StatusBadRequest, "invalid_request")
			return
		}
		next.ServeHTTP(response, request)
	})
}

func writeManagementTransportRejection(response http.ResponseWriter, rejection managementhttp.Rejection) {
	code := "invalid_request"
	switch rejection.Status {
	case http.StatusUnauthorized:
		code = "auth.token_required"
		response.Header().Set("WWW-Authenticate", "Bearer")
	case http.StatusForbidden:
		code = "origin_not_allowed"
	case http.StatusNotFound:
		code = "not_found"
	case http.StatusServiceUnavailable:
		code = "unavailable"
	}
	writeError(response, rejection.Status, code)
}
