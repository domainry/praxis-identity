package serviceidentity

import (
	"context"
	"encoding/base64"
	"errors"
	"math"
	"net"
	"net/http"
	"net/url"
	"sort"
	"strconv"
	"strings"
	"time"

	identitysdk "github.com/domainry/domainry-identity-sdk"
	identityhttpmiddleware "github.com/domainry/domainry-identity-sdk/httpmiddleware"
	domain "github.com/domainry/praxis-identity/internal/domain/serviceidentity"
	protocol "github.com/domainry/praxis-protocol/go/v9"
	"github.com/domainry/praxis-protocol/go/v9/managementhttp"
)

type CreateManagedWorkloadKeyCommand struct {
	Key                   domain.WorkloadKey
	SourceKeyID           string
	ActorID               string
	AuthorizationRevision string
	Reason                string
	IdempotencyKey        string
	Now                   time.Time
}

type ListWorkloadKeysQuery struct {
	SubjectID string
	TenantID  string
	After     domain.WorkloadKeyCursor
	Limit     int
}

type RevokeWorkloadKeyCommand struct {
	TenantID              string
	ApplicationKey        string
	KeyID                 string
	ActorID               string
	AuthorizationRevision string
	Reason                string
	IdempotencyKey        string
	ExpectedRevision      int64
	Now                   time.Time
}

type ManagementOperations interface {
	CreateManagedWorkloadKey(context.Context, CreateManagedWorkloadKeyCommand) (domain.StoredWorkloadKey, bool, error)
	ListWorkloadKeys(context.Context, ListWorkloadKeysQuery) ([]domain.StoredWorkloadKey, error)
	RevokeWorkloadKey(context.Context, RevokeWorkloadKeyCommand) (domain.StoredWorkloadKey, bool, error)
	RecordManagementSecurityEvent(context.Context, domain.ManagementSecurityEvent) error
	AllowManagementRequest(context.Context, domain.ManagementRateLimitRequest) (domain.ManagementRateLimitDecision, error)
}

type ManagementRoutes struct {
	operations ManagementOperations
	now        func() time.Time
	transport  http.Handler
}

func NewManagementRoutes(operations ManagementOperations, middleware *identityhttpmiddleware.Middleware, allowedOrigins []string) (http.Handler, error) {
	if operations == nil || middleware == nil {
		return nil, errors.New("Service Identity management routes configuration is invalid")
	}
	origins, err := normalizeManagementOrigins(allowedOrigins)
	if err != nil {
		return nil, err
	}
	policies, err := buildManagementEndpointPolicies(origins)
	if err != nil {
		return nil, err
	}
	routes := &ManagementRoutes{operations: operations, now: func() time.Time { return time.Now().UTC() }}
	securityPolicies := make([]protocol.ManagementEndpointSecurityPolicy, len(policies))
	for index := range policies {
		securityPolicies[index] = policies[index].ManagementEndpointSecurityPolicy
	}
	registry, err := managementhttp.New(managementhttp.Config{
		Policies: securityPolicies, Reject: writeManagementTransportRejection,
		Observe: routes.observeTransportRejection, Principal: managementPrincipalFacts,
	})
	if err != nil {
		return nil, err
	}
	for _, policy := range policies {
		var endpoint http.Handler
		switch policy.ID {
		case managementPolicyList:
			endpoint = http.HandlerFunc(routes.list)
		case managementPolicyCreate:
			endpoint = http.HandlerFunc(routes.create)
		case managementPolicyRevoke:
			endpoint = http.HandlerFunc(routes.revoke)
		default:
			return nil, errors.New("Service Identity management endpoint policy is unknown")
		}
		secured := managementGuard(middleware, policy, routes.requireManagementAccept(endpoint))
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

func managementGuard(middleware *identityhttpmiddleware.Middleware, policy ManagementEndpointPolicy, next http.Handler) http.Handler {
	handler := next
	if policy.Assurance.ReauthorizationRequired {
		separator := strings.LastIndexByte(policy.Permission, '.')
		handler = middleware.RequireReauthorization(identitysdk.AccessRequest{
			ObjectKey: policy.Permission[:separator], Action: policy.Permission[separator+1:],
		}, managementReauthorizationFacts, handler)
	}
	handler = middleware.RequirePermission(policy.Permission, handler)
	handler = middleware.RequirePasswordChanged(handler)
	return middleware.Authenticate(handler)
}

func managementReauthorizationFacts(request *http.Request) identitysdk.ResourceFacts {
	if request == nil {
		return nil
	}
	identity, ok := identitysdk.RequestIdentityFromContext(request.Context())
	if !ok || !identity.Principal.Known || strings.TrimSpace(identity.Principal.TenantID) == "" {
		return nil
	}
	policy, ok := managementhttp.PolicyFromContext(request.Context())
	if !ok || strings.TrimSpace(policy.ID) == "" {
		return nil
	}
	recordID := policy.ID
	if applicationKey := strings.TrimSpace(request.PathValue("applicationKey")); applicationKey != "" {
		recordID += ":" + applicationKey
	}
	if keyID := strings.TrimSpace(request.PathValue("keyID")); keyID != "" {
		recordID += ":" + keyID
	}
	return identitysdk.ResourceFacts{
		"tenant_id": identity.Principal.TenantID,
		"record_id": recordID,
	}
}

func (routes *ManagementRoutes) ServeHTTP(response http.ResponseWriter, request *http.Request) {
	routes.transport.ServeHTTP(response, request)
}

type workloadKeyResponse struct {
	ApplicationKey        string              `json:"application_key"`
	SubjectID             string              `json:"subject_id"`
	KeyID                 string              `json:"key_id"`
	PublicKeyThumbprint   string              `json:"public_key_thumbprint"`
	AuthorizationRevision string              `json:"authorization_revision"`
	Permissions           []domain.Permission `json:"permissions"`
	Status                string              `json:"status"`
	Revision              int64               `json:"revision"`
	ExpiresAtMillis       *int64              `json:"expires_at_ms,omitempty"`
	CreatedAtMillis       int64               `json:"created_at_ms"`
	UpdatedAtMillis       int64               `json:"updated_at_ms"`
}

type workloadKeyRevocationResponse struct {
	ApplicationKey  string `json:"application_key"`
	KeyID           string `json:"key_id"`
	Status          string `json:"status"`
	Revision        int64  `json:"revision"`
	UpdatedAtMillis int64  `json:"updated_at_ms"`
}

type workloadKeyPageResponse struct {
	Items      []workloadKeyResponse `json:"items"`
	NextCursor string                `json:"next_cursor,omitempty"`
}

func (routes *ManagementRoutes) list(response http.ResponseWriter, request *http.Request) {
	principal, ok := managementPrincipal(request)
	if !ok {
		writeError(response, http.StatusUnauthorized, "auth.token_invalid")
		return
	}
	if !routes.allowManagementRequest(response, request, principal) {
		return
	}
	valuesQuery := request.URL.Query()
	limit, after, ok := managementListQuery(valuesQuery)
	if !ok {
		writeError(response, http.StatusBadRequest, "invalid_query")
		return
	}
	values, err := routes.operations.ListWorkloadKeys(request.Context(), ListWorkloadKeysQuery{
		TenantID: principal.TenantID, SubjectID: valuesQuery.Get("subject_id"), After: after, Limit: limit + 1,
	})
	if err != nil {
		writeManagementDomainError(response, err)
		return
	}
	result := workloadKeyPageResponse{Items: make([]workloadKeyResponse, 0, min(limit, len(values)))}
	if len(values) > limit {
		cursorKey := values[limit-1].Key
		result.NextCursor = encodeManagementCursor(domain.WorkloadKeyCursor{ApplicationKey: cursorKey.ApplicationKey, KeyID: cursorKey.KeyID})
		values = values[:limit]
	}
	for _, value := range values {
		item, err := managementWorkloadKey(value)
		if err != nil {
			writeError(response, http.StatusInternalServerError, "internal_error")
			return
		}
		result.Items = append(result.Items, item)
	}
	writeJSON(response, http.StatusOK, result)
}

type createWorkloadKeyRequest struct {
	ApplicationKey  string `json:"application_key"`
	SourceKeyID     string `json:"source_key_id"`
	KeyID           string `json:"key_id"`
	PublicKey       string `json:"public_key"`
	ExpiresAtMillis *int64 `json:"expires_at_ms,omitempty"`
	Reason          string `json:"reason"`
	Confirmation    string `json:"confirmation"`
}

func (routes *ManagementRoutes) create(response http.ResponseWriter, request *http.Request) {
	principal, ok := managementPrincipal(request)
	if !ok {
		writeError(response, http.StatusUnauthorized, "auth.token_invalid")
		return
	}
	if !routes.allowManagementRequest(response, request, principal) {
		return
	}
	var input createWorkloadKeyRequest
	if !routes.decodeManagementInput(response, request, &input) {
		return
	}
	publicKey, err := base64.RawURLEncoding.DecodeString(strings.TrimSpace(input.PublicKey))
	if err != nil || len(publicKey) != domain.PublicKeySize {
		writeError(response, http.StatusBadRequest, "invalid_request")
		return
	}
	key := domain.WorkloadKey{
		TenantID: principal.TenantID, ApplicationKey: input.ApplicationKey, KeyID: input.KeyID,
		PublicKey: publicKey,
	}
	if input.ExpiresAtMillis != nil {
		key.ExpiresAt = time.UnixMilli(*input.ExpiresAtMillis).UTC()
	}
	stored, replayed, err := routes.operations.CreateManagedWorkloadKey(request.Context(), CreateManagedWorkloadKeyCommand{
		Key: key, SourceKeyID: input.SourceKeyID, ActorID: "human:" + principal.UserID,
		AuthorizationRevision: principal.AuthorizationRevision,
		Reason:                input.Reason, IdempotencyKey: request.Header.Get("Idempotency-Key"), Now: routes.now(),
	})
	if err != nil {
		writeManagementDomainError(response, err)
		return
	}
	value, err := managementWorkloadKey(stored)
	if err != nil {
		writeError(response, http.StatusInternalServerError, "internal_error")
		return
	}
	status := http.StatusCreated
	if replayed {
		status = http.StatusOK
	}
	writeVersionedManagementJSON(response, status, value, stored.Revision, replayed)
}

type revokeWorkloadKeyRequest struct {
	Reason       string `json:"reason"`
	Confirmation string `json:"confirmation"`
}

func (routes *ManagementRoutes) revoke(response http.ResponseWriter, request *http.Request) {
	principal, ok := managementPrincipal(request)
	if !ok {
		writeError(response, http.StatusUnauthorized, "auth.token_invalid")
		return
	}
	if !routes.allowManagementRequest(response, request, principal) {
		return
	}
	var input revokeWorkloadKeyRequest
	if !routes.decodeManagementInput(response, request, &input) {
		return
	}
	expectedRevision, err := expectedWorkloadKeyRevision(request)
	if err != nil {
		writeError(response, http.StatusBadRequest, "invalid_request")
		return
	}
	stored, replayed, err := routes.operations.RevokeWorkloadKey(request.Context(), RevokeWorkloadKeyCommand{
		TenantID: principal.TenantID, ApplicationKey: request.PathValue("applicationKey"), KeyID: request.PathValue("keyID"),
		ActorID: "human:" + principal.UserID, AuthorizationRevision: principal.AuthorizationRevision, Reason: input.Reason,
		IdempotencyKey: request.Header.Get("Idempotency-Key"), ExpectedRevision: expectedRevision, Now: routes.now(),
	})
	if err != nil {
		writeManagementDomainError(response, err)
		return
	}
	writeVersionedManagementJSON(response, http.StatusOK, workloadKeyRevocationResponse{
		ApplicationKey: stored.Key.ApplicationKey, KeyID: stored.Key.KeyID, Status: string(stored.Status),
		Revision: stored.Revision, UpdatedAtMillis: stored.UpdatedAt.UnixMilli(),
	}, stored.Revision, replayed)
}

func expectedWorkloadKeyRevision(request *http.Request) (int64, error) {
	values := request.Header.Values("If-Match")
	if len(values) != 1 {
		return 0, domain.ErrInvalid
	}
	raw := strings.TrimSpace(values[0])
	if len(raw) < 3 || raw[0] != '"' || raw[len(raw)-1] != '"' {
		return 0, domain.ErrInvalid
	}
	token := raw[1 : len(raw)-1]
	revision, err := strconv.ParseInt(token, 10, 64)
	if err != nil || revision < 1 || revision == math.MaxInt64 || strconv.FormatInt(revision, 10) != token {
		return 0, domain.ErrInvalid
	}
	return revision, nil
}

func workloadKeyRevisionETag(revision int64) string {
	return `"` + strconv.FormatInt(revision, 10) + `"`
}

func writeVersionedManagementJSON(response http.ResponseWriter, status int, value any, revision int64, replayed bool) {
	if revision < 1 {
		writeError(response, http.StatusInternalServerError, "internal_error")
		return
	}
	response.Header().Set("ETag", workloadKeyRevisionETag(revision))
	response.Header().Set("Access-Control-Expose-Headers", "ETag, Idempotency-Replayed")
	if replayed {
		response.Header().Set("Idempotency-Replayed", "true")
	}
	writeJSON(response, status, value)
}

func managementPrincipal(request *http.Request) (identitysdk.Principal, bool) {
	principal, ok := identitysdk.PrincipalFromContext(request.Context())
	return principal, ok && principal.Known && strings.TrimSpace(principal.TenantID) != "" && strings.TrimSpace(principal.UserID) != ""
}

func (routes *ManagementRoutes) allowManagementRequest(
	response http.ResponseWriter,
	request *http.Request,
	principal identitysdk.Principal,
) bool {
	policy, ok := managementhttp.PolicyFromContext(request.Context())
	if !ok {
		routes.recordRequestRejection(request, "rate_limit_unavailable")
		writeError(response, http.StatusServiceUnavailable, "rate_limit_unavailable")
		return false
	}
	decision, err := routes.operations.AllowManagementRequest(request.Context(), domain.ManagementRateLimitRequest{
		TenantID: principal.TenantID, UserID: principal.UserID, EndpointPolicy: policy.ID,
		Scope:           domain.ManagementRateLimitScopeTenantUserEndpoint,
		MaximumRequests: int64(policy.RateLimit.MaximumRequests), WindowSeconds: int64(policy.RateLimit.WindowSeconds),
	})
	if err != nil || decision.Validate() != nil {
		routes.recordRequestRejection(request, "rate_limit_unavailable")
		writeError(response, http.StatusServiceUnavailable, "rate_limit_unavailable")
		return false
	}
	if decision.Allowed {
		return true
	}
	seconds := (decision.RetryAfter + time.Second - 1) / time.Second
	response.Header().Set("Retry-After", strconv.FormatInt(int64(seconds), 10))
	routes.recordRequestRejection(request, "rate_limited")
	writeError(response, http.StatusTooManyRequests, "rate_limited")
	return false
}

func (routes *ManagementRoutes) decodeManagementInput(response http.ResponseWriter, request *http.Request, target any) bool {
	policy, ok := managementhttp.PolicyFromContext(request.Context())
	if !ok || managementhttp.DecodeStrictJSON(request, policy, target) != nil {
		routes.recordRequestRejection(request, "content_contract_invalid")
		writeError(response, http.StatusBadRequest, "invalid_request")
		return false
	}
	return true
}

func managementListQuery(values url.Values) (int, domain.WorkloadKeyCursor, bool) {
	for key, candidates := range values {
		if key != "limit" && key != "after" && key != "subject_id" || len(candidates) != 1 || key == "subject_id" && !domain.ValidIdentity(candidates[0]) {
			return 0, domain.WorkloadKeyCursor{}, false
		}
	}
	limit := 50
	if value := values.Get("limit"); value != "" {
		parsed, err := strconv.Atoi(value)
		if err != nil || parsed < 1 || parsed > domain.MaxWorkloadKeyPageSize {
			return 0, domain.WorkloadKeyCursor{}, false
		}
		limit = parsed
	}
	after, err := decodeManagementCursor(values.Get("after"))
	return limit, after, err == nil
}

func encodeManagementCursor(value domain.WorkloadKeyCursor) string {
	return base64.RawURLEncoding.EncodeToString([]byte(value.ApplicationKey + "\x00" + value.KeyID))
}

func decodeManagementCursor(value string) (domain.WorkloadKeyCursor, error) {
	if value == "" {
		return domain.WorkloadKeyCursor{}, nil
	}
	if len(value) > 512 || value != strings.TrimSpace(value) {
		return domain.WorkloadKeyCursor{}, domain.ErrInvalid
	}
	decoded, err := base64.RawURLEncoding.DecodeString(value)
	if err != nil {
		return domain.WorkloadKeyCursor{}, domain.ErrInvalid
	}
	parts := strings.Split(string(decoded), "\x00")
	if len(parts) != 2 {
		return domain.WorkloadKeyCursor{}, domain.ErrInvalid
	}
	cursor := domain.WorkloadKeyCursor{ApplicationKey: parts[0], KeyID: parts[1]}.Normalize()
	return cursor, cursor.Validate()
}

func managementWorkloadKey(value domain.StoredWorkloadKey) (workloadKeyResponse, error) {
	value = value.Normalize()
	if value.Validate() != nil {
		return workloadKeyResponse{}, domain.ErrInvalid
	}
	thumbprint, err := domain.PublicKeyThumbprint(value.Key.PublicKey)
	if err != nil {
		return workloadKeyResponse{}, err
	}
	result := workloadKeyResponse{
		ApplicationKey: value.Key.ApplicationKey, SubjectID: value.Key.SubjectID, KeyID: value.Key.KeyID,
		PublicKeyThumbprint: thumbprint, AuthorizationRevision: value.Key.AuthorizationRevision,
		Permissions: value.Key.Permissions, Status: string(value.Status), Revision: value.Revision,
		CreatedAtMillis: value.CreatedAt.UnixMilli(), UpdatedAtMillis: value.UpdatedAt.UnixMilli(),
	}
	if !value.Key.ExpiresAt.IsZero() {
		expiresAtMillis := value.Key.ExpiresAt.UnixMilli()
		result.ExpiresAtMillis = &expiresAtMillis
	}
	return result, nil
}

func normalizeManagementOrigins(values []string) ([]string, error) {
	unique := make(map[string]struct{}, len(values))
	for _, value := range values {
		origin, err := canonicalManagementOrigin(strings.TrimSpace(value))
		if err != nil {
			return nil, errors.New("Service Identity management Origin is invalid")
		}
		unique[origin] = struct{}{}
	}
	if len(unique) == 0 {
		return nil, errors.New("Service Identity management requires at least one trusted Origin")
	}
	result := make([]string, 0, len(unique))
	for origin := range unique {
		result = append(result, origin)
	}
	sort.Strings(result)
	return result, nil
}

func canonicalManagementOrigin(value string) (string, error) {
	parsed, err := url.Parse(value)
	if err != nil || parsed.User != nil || parsed.RawQuery != "" || parsed.ForceQuery || parsed.Fragment != "" || parsed.Opaque != "" ||
		parsed.Path != "" && parsed.Path != "/" || parsed.Host == "" {
		return "", domain.ErrInvalid
	}
	scheme := strings.ToLower(parsed.Scheme)
	hostname := strings.ToLower(parsed.Hostname())
	if scheme != "https" && !(scheme == "http" && localManagementHost(hostname)) {
		return "", domain.ErrInvalid
	}
	port := parsed.Port()
	if scheme == "https" && port == "443" || scheme == "http" && port == "80" {
		port = ""
	}
	host := hostname
	if port != "" {
		host = net.JoinHostPort(hostname, port)
	} else if strings.Contains(hostname, ":") {
		host = "[" + hostname + "]"
	}
	return scheme + "://" + host, nil
}

func localManagementHost(value string) bool {
	value = strings.ToLower(strings.TrimSpace(value))
	if value == "localhost" {
		return true
	}
	address := net.ParseIP(value)
	return address != nil && address.IsLoopback()
}

func writeManagementDomainError(response http.ResponseWriter, err error) {
	switch {
	case errors.Is(err, domain.ErrInvalid):
		writeError(response, http.StatusBadRequest, "invalid_request")
	case errors.Is(err, domain.ErrForbidden):
		writeError(response, http.StatusForbidden, "operation_forbidden")
	case errors.Is(err, domain.ErrConflict):
		writeError(response, http.StatusConflict, "workload_key_conflict")
	case errors.Is(err, domain.ErrNotFound):
		writeError(response, http.StatusNotFound, "workload_key_not_found")
	default:
		writeError(response, http.StatusInternalServerError, "internal_error")
	}
}
