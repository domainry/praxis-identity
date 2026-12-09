package serviceidentity

import (
	"crypto/ed25519"
	"encoding/base64"
	"errors"
	"net"
	"net/http"
	"net/url"
	"strconv"
	"strings"
	"time"

	identitysdk "github.com/domainry/domainry-identity-sdk"
	identityhttpmiddleware "github.com/domainry/domainry-identity-sdk/httpmiddleware"
	domain "github.com/domainry/praxis-identity/internal/domain/serviceidentity"
	handlers "github.com/domainry/praxis-identity/internal/handlers/serviceidentity"
)

type managementCapabilities interface {
	handlers.CreateManagedWorkloadKeyCapabilities
	handlers.ListWorkloadKeysCapabilities
	handlers.RevokeWorkloadKeyCapabilities
}

type ManagementRoutes struct {
	persistence managementCapabilities
	now         func() time.Time
	mux         *http.ServeMux
	origins     map[string]struct{}
}

func NewManagementRoutes(persistence managementCapabilities, middleware *identityhttpmiddleware.Middleware, allowedOrigins []string) (http.Handler, error) {
	if persistence == nil || middleware == nil {
		return nil, errors.New("Service Identity management routes configuration is invalid")
	}
	origins, err := normalizeManagementOrigins(allowedOrigins)
	if err != nil {
		return nil, err
	}
	routes := &ManagementRoutes{persistence: persistence, now: func() time.Time { return time.Now().UTC() }, mux: http.NewServeMux(), origins: origins}
	routes.mux.Handle("GET /praxis/management/service-workload-keys", managementGuard(middleware, ManagementPermissionRead, false, http.HandlerFunc(routes.list)))
	routes.mux.Handle("POST /praxis/management/service-workload-keys", managementGuard(middleware, ManagementPermissionCreate, true, http.HandlerFunc(routes.create)))
	routes.mux.Handle("POST /praxis/management/service-workload-keys/{applicationKey}/{keyID}/revoke", managementGuard(middleware, ManagementPermissionRevoke, true, http.HandlerFunc(routes.revoke)))
	return routes, nil
}

func managementGuard(middleware *identityhttpmiddleware.Middleware, permission string, reauthorize bool, next http.Handler) http.Handler {
	handler := next
	if reauthorize {
		separator := strings.LastIndexByte(permission, '.')
		handler = middleware.RequireReauthorization(identitysdk.AccessRequest{
			ObjectKey: permission[:separator], Action: permission[separator+1:],
		}, nil, handler)
	}
	handler = middleware.RequirePermission(permission, handler)
	handler = middleware.RequirePasswordChanged(handler)
	return middleware.Authenticate(handler)
}

func (routes *ManagementRoutes) ServeHTTP(response http.ResponseWriter, request *http.Request) {
	setManagementSecurityHeaders(response.Header())
	if !routes.allowOrigin(response, request) {
		return
	}
	if request.Method == http.MethodOptions {
		routes.preflight(response, request)
		return
	}
	authorization := request.Header.Values("Authorization")
	if len(authorization) != 1 || strings.Contains(authorization[0], ",") {
		writeError(response, http.StatusUnauthorized, "auth.token_required")
		return
	}
	routes.mux.ServeHTTP(response, request)
}

type workloadKeyResponse struct {
	ApplicationKey        string              `json:"application_key"`
	SubjectID             string              `json:"subject_id"`
	KeyID                 string              `json:"key_id"`
	PublicKeyThumbprint   string              `json:"public_key_thumbprint"`
	AuthorizationRevision string              `json:"authorization_revision"`
	Permissions           []domain.Permission `json:"permissions"`
	Status                string              `json:"status"`
	ExpiresAtMillis       *int64              `json:"expires_at_ms,omitempty"`
	CreatedAtMillis       int64               `json:"created_at_ms"`
	UpdatedAtMillis       int64               `json:"updated_at_ms"`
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
	limit, after, ok := managementListQuery(request.URL.Query())
	if !ok {
		writeError(response, http.StatusBadRequest, "invalid_query")
		return
	}
	values, err := handlers.ListWorkloadKeys(request.Context(), routes.persistence, handlers.ListWorkloadKeysQuery{
		TenantID: principal.TenantID, After: after, Limit: limit + 1,
	})
	if err != nil {
		writeManagementDomainError(response, err)
		return
	}
	result := workloadKeyPageResponse{Items: make([]workloadKeyResponse, 0, min(limit, len(values)))}
	if len(values) > limit {
		cursorKey := values[limit-1].Key
		result.NextCursor = encodeManagementCursor(handlers.WorkloadKeyCursor{ApplicationKey: cursorKey.ApplicationKey, KeyID: cursorKey.KeyID})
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
}

func (routes *ManagementRoutes) create(response http.ResponseWriter, request *http.Request) {
	principal, ok := managementPrincipal(request)
	if !ok {
		writeError(response, http.StatusUnauthorized, "auth.token_invalid")
		return
	}
	idempotencyKey, reason, ok := requireManagementMutationHeaders(response, request)
	if !ok {
		return
	}
	var input createWorkloadKeyRequest
	if !decodeJSON(response, request, &input) {
		return
	}
	publicKey, err := base64.RawURLEncoding.DecodeString(strings.TrimSpace(input.PublicKey))
	if err != nil || len(publicKey) != ed25519.PublicKeySize {
		writeError(response, http.StatusBadRequest, "invalid_request")
		return
	}
	key := domain.WorkloadKey{
		TenantID: principal.TenantID, ApplicationKey: input.ApplicationKey, KeyID: input.KeyID,
		PublicKey: ed25519.PublicKey(publicKey),
	}
	if input.ExpiresAtMillis != nil {
		key.ExpiresAt = time.UnixMilli(*input.ExpiresAtMillis).UTC()
	}
	stored, err := handlers.CreateManagedWorkloadKey(request.Context(), routes.persistence, handlers.CreateManagedWorkloadKeyInput{
		Key: key, SourceKeyID: input.SourceKeyID, ActorID: "human:" + principal.UserID,
		Reason: reason, IdempotencyKey: idempotencyKey, Now: routes.now(),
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
	writeJSON(response, http.StatusCreated, value)
}

func (routes *ManagementRoutes) revoke(response http.ResponseWriter, request *http.Request) {
	principal, ok := managementPrincipal(request)
	if !ok {
		writeError(response, http.StatusUnauthorized, "auth.token_invalid")
		return
	}
	idempotencyKey, reason, ok := requireManagementMutationHeaders(response, request)
	if !ok {
		return
	}
	if request.ContentLength > 0 || len(request.TransferEncoding) != 0 {
		writeError(response, http.StatusBadRequest, "request_body_not_allowed")
		return
	}
	err := handlers.RevokeWorkloadKey(request.Context(), routes.persistence, handlers.RevokeWorkloadKeyInput{
		TenantID: principal.TenantID, ApplicationKey: request.PathValue("applicationKey"), KeyID: request.PathValue("keyID"),
		ActorID: "human:" + principal.UserID, Reason: reason, IdempotencyKey: idempotencyKey, Now: routes.now(),
	})
	if err != nil {
		writeManagementDomainError(response, err)
		return
	}
	response.WriteHeader(http.StatusNoContent)
}

func managementPrincipal(request *http.Request) (identitysdk.Principal, bool) {
	principal, ok := identitysdk.PrincipalFromContext(request.Context())
	return principal, ok && principal.Known && strings.TrimSpace(principal.TenantID) != "" && strings.TrimSpace(principal.UserID) != ""
}

func requireManagementMutationHeaders(response http.ResponseWriter, request *http.Request) (string, string, bool) {
	values := request.Header.Values("Idempotency-Key")
	reasonValues := request.Header.Values("X-Operation-Reason")
	confirmationValues := request.Header.Values("X-Operation-Confirmation")
	if len(values) != 1 || len(reasonValues) != 1 || len(confirmationValues) != 1 || confirmationValues[0] != "confirmed" {
		writeError(response, http.StatusBadRequest, "operations.confirmation_required")
		return "", "", false
	}
	idempotencyKey := strings.TrimSpace(values[0])
	reason := strings.TrimSpace(reasonValues[0])
	if len(idempotencyKey) < 8 || len(idempotencyKey) > 128 || strings.ContainsAny(idempotencyKey, "\x00\r\n \t") ||
		len(reason) < 3 || len(reason) > 512 || strings.ContainsAny(reason, "\x00\r\n") {
		writeError(response, http.StatusBadRequest, "invalid_operation_headers")
		return "", "", false
	}
	return idempotencyKey, reason, true
}

func managementListQuery(values url.Values) (int, handlers.WorkloadKeyCursor, bool) {
	for key, candidates := range values {
		if key != "limit" && key != "after" || len(candidates) != 1 {
			return 0, handlers.WorkloadKeyCursor{}, false
		}
	}
	limit := 50
	if value := values.Get("limit"); value != "" {
		parsed, err := strconv.Atoi(value)
		if err != nil || parsed < 1 || parsed > handlers.MaxWorkloadKeyPageSize {
			return 0, handlers.WorkloadKeyCursor{}, false
		}
		limit = parsed
	}
	after, err := decodeManagementCursor(values.Get("after"))
	return limit, after, err == nil
}

func encodeManagementCursor(value handlers.WorkloadKeyCursor) string {
	return base64.RawURLEncoding.EncodeToString([]byte(value.ApplicationKey + "\x00" + value.KeyID))
}

func decodeManagementCursor(value string) (handlers.WorkloadKeyCursor, error) {
	if value == "" {
		return handlers.WorkloadKeyCursor{}, nil
	}
	if len(value) > 512 || value != strings.TrimSpace(value) {
		return handlers.WorkloadKeyCursor{}, domain.ErrInvalid
	}
	decoded, err := base64.RawURLEncoding.DecodeString(value)
	if err != nil {
		return handlers.WorkloadKeyCursor{}, domain.ErrInvalid
	}
	parts := strings.Split(string(decoded), "\x00")
	if len(parts) != 2 {
		return handlers.WorkloadKeyCursor{}, domain.ErrInvalid
	}
	cursor := handlers.WorkloadKeyCursor{ApplicationKey: parts[0], KeyID: parts[1]}.Normalize()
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
		Permissions: value.Key.Permissions, Status: string(value.Status),
		CreatedAtMillis: value.CreatedAt.UnixMilli(), UpdatedAtMillis: value.UpdatedAt.UnixMilli(),
	}
	if !value.Key.ExpiresAt.IsZero() {
		expiresAtMillis := value.Key.ExpiresAt.UnixMilli()
		result.ExpiresAtMillis = &expiresAtMillis
	}
	return result, nil
}

func normalizeManagementOrigins(values []string) (map[string]struct{}, error) {
	result := make(map[string]struct{}, len(values))
	for _, value := range values {
		origin, err := canonicalManagementOrigin(strings.TrimSpace(value))
		if err != nil {
			return nil, errors.New("Service Identity management Origin is invalid")
		}
		result[origin] = struct{}{}
	}
	if len(result) == 0 {
		return nil, errors.New("Service Identity management requires at least one trusted Origin")
	}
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

func (routes *ManagementRoutes) allowOrigin(response http.ResponseWriter, request *http.Request) bool {
	origins := request.Header.Values("Origin")
	if len(origins) == 0 {
		return true
	}
	if len(origins) != 1 {
		writeError(response, http.StatusForbidden, "origin_not_allowed")
		return false
	}
	if origins[0] != strings.TrimSpace(origins[0]) || strings.Contains(origins[0], ",") {
		writeError(response, http.StatusForbidden, "origin_not_allowed")
		return false
	}
	origin, err := canonicalManagementOrigin(origins[0])
	if err != nil {
		writeError(response, http.StatusForbidden, "origin_not_allowed")
		return false
	}
	if _, allowed := routes.origins[origin]; !allowed {
		writeError(response, http.StatusForbidden, "origin_not_allowed")
		return false
	}
	response.Header().Set("Access-Control-Allow-Origin", origins[0])
	response.Header().Add("Vary", "Origin")
	return true
}

func (routes *ManagementRoutes) preflight(response http.ResponseWriter, request *http.Request) {
	methods := request.Header.Values("Access-Control-Request-Method")
	if len(methods) != 1 {
		writeError(response, http.StatusForbidden, "cors_preflight_rejected")
		return
	}
	method := strings.TrimSpace(methods[0])
	if method != http.MethodGet && method != http.MethodPost {
		writeError(response, http.StatusForbidden, "cors_preflight_rejected")
		return
	}
	probe := request.Clone(request.Context())
	probe.Method = method
	_, pattern := routes.mux.Handler(probe)
	if pattern == "" {
		writeError(response, http.StatusForbidden, "cors_preflight_rejected")
		return
	}
	allowedHeaders := map[string]struct{}{
		"authorization": {},
	}
	allowHeaderValue := "Authorization"
	if method == http.MethodPost {
		allowedHeaders["content-type"] = struct{}{}
		allowedHeaders["idempotency-key"] = struct{}{}
		allowedHeaders["x-operation-reason"] = struct{}{}
		allowedHeaders["x-operation-confirmation"] = struct{}{}
		allowHeaderValue = "Authorization, Content-Type, Idempotency-Key, X-Operation-Reason, X-Operation-Confirmation"
	}
	requestedValues := request.Header.Values("Access-Control-Request-Headers")
	if len(requestedValues) > 1 {
		writeError(response, http.StatusForbidden, "cors_preflight_rejected")
		return
	}
	requested := []string{}
	if len(requestedValues) == 1 {
		requested = strings.Split(requestedValues[0], ",")
	}
	for _, header := range requested {
		header = strings.ToLower(strings.TrimSpace(header))
		if header == "" {
			continue
		}
		if _, allowed := allowedHeaders[header]; !allowed {
			writeError(response, http.StatusForbidden, "cors_preflight_rejected")
			return
		}
	}
	response.Header().Set("Access-Control-Allow-Methods", method)
	response.Header().Set("Access-Control-Allow-Headers", allowHeaderValue)
	response.Header().Set("Access-Control-Max-Age", "300")
	response.WriteHeader(http.StatusNoContent)
}

func setManagementSecurityHeaders(header http.Header) {
	header.Set("Cache-Control", "no-store")
	header.Set("Content-Security-Policy", "default-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'")
	header.Set("X-Content-Type-Options", "nosniff")
	header.Set("Referrer-Policy", "no-referrer")
	header.Set("X-Frame-Options", "DENY")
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
