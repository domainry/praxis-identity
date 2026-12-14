package trusteddevice

import (
	"context"
	"encoding/base64"
	"encoding/json"
	"errors"
	"math"
	"net/http"
	"net/url"
	"sort"
	"strconv"
	"strings"
	"time"

	"github.com/domainry/domainry-foundation/httpresponse"
	identitysdk "github.com/domainry/domainry-identity-sdk"
	identityhttpmiddleware "github.com/domainry/domainry-identity-sdk/httpmiddleware"
	domainservice "github.com/domainry/praxis-identity/internal/domain/serviceidentity"
	domain "github.com/domainry/praxis-identity/internal/domain/trusteddevice"
	protocol "github.com/domainry/praxis-protocol/go/v9"
	"github.com/domainry/praxis-protocol/go/v9/managementhttp"
)

type RegisterDeviceCommand struct {
	Principal        domain.Principal
	AccessToken      string
	AssuranceReceipt string
	Platform         string
	PublicKey        []byte
}

type Operations interface {
	List(context.Context, domain.Principal) ([]domain.Device, error)
	Register(context.Context, RegisterDeviceCommand) (domain.Device, bool, error)
	Revoke(context.Context, domain.Principal, string, string, string, uint64) (domain.Device, bool, error)
	Now() time.Time
}

type ManagementSecurity interface {
	RecordManagementSecurityEvent(context.Context, domainservice.ManagementSecurityEvent) error
	AllowManagementRequest(context.Context, domainservice.ManagementRateLimitRequest) (domainservice.ManagementRateLimitDecision, error)
}

type ManagementRoutes struct {
	operations Operations
	security   ManagementSecurity
	policies   map[string]ManagementEndpointPolicy
	transport  http.Handler
}

func NewManagementRoutes(
	operations Operations,
	security ManagementSecurity,
	middleware *identityhttpmiddleware.Middleware,
	allowedOrigins []string,
) (http.Handler, error) {
	if operations == nil || security == nil || middleware == nil {
		return nil, errors.New("Trusted Device management routes configuration is invalid")
	}
	origins, err := normalizeOrigins(allowedOrigins)
	if err != nil {
		return nil, err
	}
	policies, err := buildManagementEndpointPolicies(origins)
	if err != nil {
		return nil, err
	}
	routes := &ManagementRoutes{
		operations: operations, security: security,
		policies: make(map[string]ManagementEndpointPolicy, len(policies)),
	}
	securityPolicies := make([]protocol.ManagementEndpointSecurityPolicy, len(policies))
	for index, policy := range policies {
		routes.policies[policy.ID] = policy
		securityPolicies[index] = policy.ManagementEndpointSecurityPolicy
	}
	registry, err := managementhttp.New(managementhttp.Config{
		Policies:  securityPolicies,
		Reject:    writeTransportRejection,
		Observe:   routes.observeTransportRejection,
		Principal: managementPrincipalFacts,
	})
	if err != nil {
		return nil, err
	}
	for _, policy := range policies {
		var endpoint http.Handler
		switch policy.ID {
		case managementPolicyList:
			endpoint = http.HandlerFunc(routes.list)
		case managementPolicyRegister:
			endpoint = http.HandlerFunc(routes.register)
		case managementPolicyRevoke:
			endpoint = http.HandlerFunc(routes.revoke)
		default:
			return nil, errors.New("Trusted Device management endpoint policy is unknown")
		}
		secured := managementGuard(middleware, policy, routes.requireAccept(endpoint))
		if err := registry.Handle(policy.ID, secured); err != nil {
			return nil, err
		}
	}
	routes.transport, err = registry.Handler()
	if err != nil {
		return nil, err
	}
	return routes, nil
}

func (routes *ManagementRoutes) ServeHTTP(response http.ResponseWriter, request *http.Request) {
	routes.transport.ServeHTTP(response, request)
}

func managementGuard(middleware *identityhttpmiddleware.Middleware, policy ManagementEndpointPolicy, next http.Handler) http.Handler {
	handler := next
	if policy.Assurance.ReauthorizationRequired {
		resource, action := splitPermission(policy.Permission)
		handler = middleware.RequireReauthorization(identitysdk.AccessRequest{ObjectKey: resource, Action: action}, trustedDeviceReauthorizationFacts, handler)
	}
	handler = middleware.RequirePermission(policy.Permission, handler)
	handler = middleware.RequirePasswordChanged(handler)
	return middleware.Authenticate(handler)
}

func trustedDeviceReauthorizationFacts(request *http.Request) identitysdk.ResourceFacts {
	_, principal, ok := managementPrincipal(request)
	if !ok {
		return nil
	}
	recordID := request.PathValue("deviceID")
	if recordID == "" {
		recordID = managementPolicyRegister
	}
	return identitysdk.ResourceFacts{"tenant_id": principal.TenantID, "owner_user_id": principal.UserID, "record_id": recordID}
}

type deviceResponse struct {
	DeviceID              string `json:"device_id"`
	Platform              string `json:"platform"`
	KeyFingerprint        string `json:"key_fingerprint"`
	Status                string `json:"status"`
	AuthorizationRevision string `json:"authorization_revision"`
	CreatedAtMillis       int64  `json:"created_at_ms"`
	TrustedAtMillis       int64  `json:"trusted_at_ms"`
	RevokedAtMillis       *int64 `json:"revoked_at_ms,omitempty"`
	Version               uint64 `json:"version"`
}

type deviceListResponse struct {
	Items []deviceResponse `json:"items"`
}

func (routes *ManagementRoutes) list(response http.ResponseWriter, request *http.Request) {
	_, principal, ok := managementPrincipal(request)
	if !ok || !routes.allowRequest(response, request, principal) {
		return
	}
	devices, err := routes.operations.List(request.Context(), principal)
	if err != nil {
		writeDomainError(response, err)
		return
	}
	items := make([]deviceResponse, 0, len(devices))
	for _, device := range devices {
		items = append(items, presentDevice(device))
	}
	writeJSON(response, http.StatusOK, deviceListResponse{Items: items})
}

type registerDeviceRequest struct {
	Platform         string `json:"platform"`
	PublicKey        string `json:"public_key"`
	AssuranceReceipt string `json:"assurance_receipt"`
	Confirmation     string `json:"confirmation"`
}

func (routes *ManagementRoutes) register(response http.ResponseWriter, request *http.Request) {
	identity, principal, ok := managementPrincipal(request)
	if !ok || !routes.allowRequest(response, request, principal) {
		return
	}
	policy := routes.policies[managementPolicyRegister]
	var input registerDeviceRequest
	if err := managementhttp.DecodeStrictJSON(request, policy.ManagementEndpointSecurityPolicy, &input); err != nil {
		routes.recordRequestRejection(request, managementhttp.DecodeErrorCode(err))
		writeError(response, http.StatusBadRequest, "invalid_request")
		return
	}
	publicKey, err := base64.RawURLEncoding.DecodeString(input.PublicKey)
	if err != nil || len(publicKey) != domain.PublicKeySize {
		writeError(response, http.StatusBadRequest, "invalid_request")
		return
	}
	device, replayed, err := routes.operations.Register(request.Context(), RegisterDeviceCommand{
		Principal: principal, AccessToken: identity.AccessToken, AssuranceReceipt: input.AssuranceReceipt,
		Platform: input.Platform, PublicKey: publicKey,
	})
	input.AssuranceReceipt = ""
	if err != nil {
		writeDomainError(response, err)
		return
	}
	status := http.StatusCreated
	if replayed {
		status = http.StatusOK
		response.Header().Set("Idempotency-Replayed", "true")
	}
	writeVersionedJSON(response, status, presentDevice(device), device.Version)
}

type revokeDeviceRequest struct {
	AssuranceReceipt string `json:"assurance_receipt"`
	Confirmation     string `json:"confirmation"`
}

func (routes *ManagementRoutes) revoke(response http.ResponseWriter, request *http.Request) {
	identity, principal, ok := managementPrincipal(request)
	if !ok || !routes.allowRequest(response, request, principal) {
		return
	}
	policy := routes.policies[managementPolicyRevoke]
	var input revokeDeviceRequest
	if err := managementhttp.DecodeStrictJSON(request, policy.ManagementEndpointSecurityPolicy, &input); err != nil {
		routes.recordRequestRejection(request, managementhttp.DecodeErrorCode(err))
		writeError(response, http.StatusBadRequest, "invalid_request")
		return
	}
	expectedVersion, err := expectedVersion(request)
	if err != nil {
		writeError(response, http.StatusBadRequest, "invalid_request")
		return
	}
	device, replayed, err := routes.operations.Revoke(
		request.Context(), principal,
		identity.AccessToken, input.AssuranceReceipt, request.PathValue("deviceID"), expectedVersion,
	)
	input.AssuranceReceipt = ""
	if err != nil {
		writeDomainError(response, err)
		return
	}
	if replayed {
		response.Header().Set("Idempotency-Replayed", "true")
	}
	writeVersionedJSON(response, http.StatusOK, presentDevice(device), device.Version)
}

func managementPrincipal(request *http.Request) (identitysdk.RequestIdentity, domain.Principal, bool) {
	if request == nil {
		return identitysdk.RequestIdentity{}, domain.Principal{}, false
	}
	identity, ok := identitysdk.RequestIdentityFromContext(request.Context())
	if !ok {
		return identitysdk.RequestIdentity{}, domain.Principal{}, false
	}
	principal := domain.Principal{
		TenantID: identity.Principal.TenantID, UserID: identity.Principal.UserID,
		AuthorizationRevision: identity.Principal.AuthorizationRevision,
	}
	return identity, principal, principal.Validate() == nil
}

func presentDevice(device domain.Device) deviceResponse {
	value := deviceResponse{
		DeviceID: device.DeviceID, Platform: device.Platform, KeyFingerprint: device.KeyFingerprint,
		Status: string(device.Trust), AuthorizationRevision: device.AuthorizationRevision,
		CreatedAtMillis: device.CreatedAt.UnixMilli(), TrustedAtMillis: device.TrustedAt.UnixMilli(), Version: device.Version,
	}
	if !device.RevokedAt.IsZero() {
		millis := device.RevokedAt.UnixMilli()
		value.RevokedAtMillis = &millis
	}
	return value
}

func expectedVersion(request *http.Request) (uint64, error) {
	values := request.Header.Values("If-Match")
	if len(values) != 1 {
		return 0, domain.ErrInvalid
	}
	raw := strings.TrimSpace(values[0])
	if len(raw) < 3 || raw[0] != '"' || raw[len(raw)-1] != '"' {
		return 0, domain.ErrInvalid
	}
	token := raw[1 : len(raw)-1]
	version, err := strconv.ParseUint(token, 10, 64)
	if err != nil || version == 0 || version == math.MaxUint64 || strconv.FormatUint(version, 10) != token {
		return 0, domain.ErrInvalid
	}
	return version, nil
}

func (routes *ManagementRoutes) requireAccept(next http.Handler) http.Handler {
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

func (routes *ManagementRoutes) allowRequest(response http.ResponseWriter, request *http.Request, principal domain.Principal) bool {
	policy, ok := managementhttp.PolicyFromContext(request.Context())
	if !ok {
		writeError(response, http.StatusInternalServerError, "internal_error")
		return false
	}
	decision, err := routes.security.AllowManagementRequest(request.Context(), domainservice.ManagementRateLimitRequest{
		TenantID: principal.TenantID, UserID: principal.UserID, EndpointPolicy: policy.ID,
		Scope:           domainservice.ManagementRateLimitScopeTenantUserEndpoint,
		MaximumRequests: int64(policy.RateLimit.MaximumRequests), WindowSeconds: int64(policy.RateLimit.WindowSeconds),
	})
	if err != nil {
		writeError(response, http.StatusServiceUnavailable, "unavailable")
		return false
	}
	if !decision.Allowed {
		seconds := int64(math.Ceil(decision.RetryAfter.Seconds()))
		response.Header().Set("Retry-After", strconv.FormatInt(max(1, seconds), 10))
		routes.recordRequestRejection(request, "rate_limited")
		writeError(response, http.StatusTooManyRequests, "rate_limited")
		return false
	}
	return true
}

func normalizeOrigins(values []string) ([]string, error) {
	set := make(map[string]struct{}, len(values))
	for _, value := range values {
		value = strings.TrimRight(strings.TrimSpace(value), "/")
		parsed, err := url.Parse(value)
		if err != nil || parsed.Scheme == "" || parsed.Host == "" || parsed.User != nil || parsed.Path != "" ||
			parsed.RawQuery != "" || parsed.Fragment != "" || (parsed.Scheme != "https" && parsed.Scheme != "http") {
			return nil, errors.New("Trusted Device management origin is invalid")
		}
		set[parsed.Scheme+"://"+strings.ToLower(parsed.Host)] = struct{}{}
	}
	result := make([]string, 0, len(set))
	for value := range set {
		result = append(result, value)
	}
	sort.Strings(result)
	if len(result) == 0 {
		return nil, errors.New("Trusted Device management origins are required")
	}
	return result, nil
}

func writeVersionedJSON(response http.ResponseWriter, status int, value any, version uint64) {
	response.Header().Set("ETag", `"`+strconv.FormatUint(version, 10)+`"`)
	writeJSON(response, status, value)
}

func writeJSON(response http.ResponseWriter, status int, value any) {
	response.Header().Set("Cache-Control", "no-store")
	response.Header().Set("Content-Type", "application/json")
	response.Header().Set("X-Content-Type-Options", "nosniff")
	response.WriteHeader(status)
	_ = json.NewEncoder(response).Encode(value)
}

func writeError(response http.ResponseWriter, status int, code string) {
	response.Header().Set("Cache-Control", "no-store")
	response.Header().Set("X-Content-Type-Options", "nosniff")
	httpresponse.WriteJSON(response, status, struct {
		Code string `json:"code"`
	}{Code: code})
}

func writeDomainError(response http.ResponseWriter, err error) {
	switch {
	case errors.Is(err, domain.ErrInvalid):
		writeError(response, http.StatusBadRequest, "invalid_request")
	case errors.Is(err, domain.ErrForbidden):
		writeError(response, http.StatusForbidden, "forbidden")
	case errors.Is(err, domain.ErrNotFound):
		writeError(response, http.StatusNotFound, "not_found")
	case errors.Is(err, domain.ErrConflict):
		writeError(response, http.StatusConflict, "conflict")
	default:
		writeError(response, http.StatusInternalServerError, "internal_error")
	}
}
