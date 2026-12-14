package identitymodule

import (
	"bytes"
	"encoding/json"
	"errors"
	"io"
	"net/http"
	"net/url"
	"regexp"
	"strconv"
	"strings"

	domain "github.com/domainry/praxis-identity/internal/domain/rolegovernance"
)

const RoleManagementBasePath = "/api/identity-management/v1/roles"

var roleSchemaHash = regexp.MustCompile(`^[a-f0-9]{64}$`)

type roleDefinitionMutation struct {
	Role           roleDefinition `json:"role"`
	BusinessReason string         `json:"business_reason"`
}

type roleDefinition struct {
	Key              string            `json:"key"`
	Name             string            `json:"name"`
	Description      string            `json:"description,omitempty"`
	Permissions      []rolePermission  `json:"permissions"`
	FieldPermissions []fieldPermission `json:"field_permissions,omitempty"`
	Audience         string            `json:"audience"`
	AssignmentMode   string            `json:"assignment_mode"`
	RiskLevel        string            `json:"risk_level"`
}

type roleDefinitionUpdate struct {
	Name           string `json:"name"`
	Description    string `json:"description,omitempty"`
	BusinessReason string `json:"business_reason"`
}

type roleDefinitionDelete struct {
	BusinessReason string              `json:"business_reason"`
	Preview        domain.PreviewProof `json:"preview"`
}

type rolePermissionPublication struct {
	Permissions    []rolePermission    `json:"permissions"`
	BusinessReason string              `json:"business_reason"`
	Preview        domain.PreviewProof `json:"preview"`
}

type rolePermission = domain.Permission

type roleFieldPermissionPublication struct {
	FieldPermissions []fieldPermission   `json:"field_permissions"`
	BusinessReason   string              `json:"business_reason"`
	Preview          domain.PreviewProof `json:"preview"`
}

type fieldPermission = domain.FieldPermission

type roleImpactPreview struct {
	Operation        domain.Operation  `json:"operation"`
	SchemaHash       string            `json:"schema_hash"`
	Permissions      []rolePermission  `json:"permissions,omitempty"`
	FieldPermissions []fieldPermission `json:"field_permissions,omitempty"`
}

func RoleManagementAlias(next http.Handler, proofs RolePreviewProofs, humans RoleHumanActors, allowedOrigins ...string) http.Handler {
	origins := trustedManagementOrigins(allowedOrigins)
	return http.HandlerFunc(func(response http.ResponseWriter, request *http.Request) {
		response.Header().Set("Cache-Control", "no-store")
		if next == nil || request.URL.RawPath != "" || request.URL.Fragment != "" {
			writeNotFound(response, request)
			return
		}
		targetPath, allowedMethods, kind, roleID, found := roleManagementTarget(request.URL.Path)
		if !found {
			writeNotFound(response, request)
			return
		}
		if !methodAllowed(request.Method, allowedMethods) {
			response.Header().Set("Allow", strings.Join(allowedMethods, ", "))
			writeMethodNotAllowed(response, request)
			return
		}
		switch {
		case request.URL.Path == RoleManagementBasePath && request.Method == http.MethodPost:
			targetPath, kind = "/identity/roles", "create"
		case kind == "detail" && request.Method == http.MethodPatch:
			targetPath, kind = "/identity/roles/"+roleID, "update"
		case kind == "detail" && request.Method == http.MethodDelete:
			targetPath, kind = "/identity/roles/"+roleID, "delete"
		case kind == "permissions-read" && request.Method == http.MethodPut:
			kind = "permissions-write"
		case kind == "fields-read" && request.Method == http.MethodPut:
			kind = "fields-write"
		}
		if request.Method != http.MethodGet && !validateRoleWriteBoundary(response, request, origins, kind) {
			return
		}
		var publication domain.Draft
		var proof domain.PreviewProof
		var reason string
		targetQuery := ""
		switch kind {
		case "search":
			values, err := url.ParseQuery(request.URL.RawQuery)
			if err != nil {
				writeManagementError(response, http.StatusBadRequest, "invalid_role_query")
				return
			}
			var ok bool
			targetQuery, ok = roleSearchQuery(response, values)
			if !ok {
				return
			}
		case "catalog":
			values, err := url.ParseQuery(request.URL.RawQuery)
			if err != nil || len(values) > 1 || len(values["locale"]) > 1 || len(values) == 1 && !values.Has("locale") {
				writeManagementError(response, http.StatusBadRequest, "invalid_role_query")
				return
			}
			locale := values.Get("locale")
			if locale != "" && locale != "en-US" && locale != "zh-CN" && locale != "ja-JP" {
				writeManagementError(response, http.StatusBadRequest, "invalid_role_query")
				return
			}
			if locale != "" {
				targetQuery = url.Values{"locale": {locale}}.Encode()
			}
		case "detail", "permissions-read", "fields-read":
			if request.URL.RawQuery != "" {
				writeManagementError(response, http.StatusBadRequest, "invalid_role_request")
				return
			}
			if kind != "detail" && !allowRolePolicyRead(response, request, next, roleID) {
				return
			}
		case "create":
			var value roleDefinitionMutation
			if request.URL.RawQuery != "" ||
				!decodeManagementJSON(response, request, 64<<10, "invalid_role_request", &value) ||
				!validRoleDefinition(value.Role, true) || !validRoleBusinessReason(value.BusinessReason) {
				writeRoleRequestErrorIfEmpty(response)
				return
			}
			actor, ok := rolePublicationActor(response, request, humans)
			if !ok {
				return
			}
			if len(value.Role.Key) > domain.MaxLocalRoleKeyLength || domain.DisplayRoleKey(value.Role.Key) != value.Role.Key {
				writeManagementError(response, http.StatusBadRequest, "invalid_role_request")
				return
			}
			value.Role.Key = domain.TenantRolePrefix(actor.TenantID) + value.Role.Key
			setRoleRequestBody(request, value)
		case "update":
			var value roleDefinitionUpdate
			if request.URL.RawQuery != "" ||
				!decodeManagementJSON(response, request, 32<<10, "invalid_role_request", &value) ||
				!boundedManagementPlainText(value.Name, 1, 256) || value.Description != "" && !boundedManagementPlainText(value.Description, 1, 2_048) ||
				!validRoleBusinessReason(value.BusinessReason) {
				writeRoleRequestErrorIfEmpty(response)
				return
			}
			actor, ok := rolePublicationActor(response, request, humans)
			if !ok || !requireOwnedRole(response, request, next, roleID, actor) {
				return
			}
		case "delete":
			var value roleDefinitionDelete
			if request.URL.RawQuery != "" ||
				!decodeManagementJSON(response, request, 8<<10, "invalid_role_request", &value) || !validRoleBusinessReason(value.BusinessReason) {
				writeRoleRequestErrorIfEmpty(response)
				return
			}
			publication, proof, reason = domain.Draft{Operation: domain.DisableRole}, value.Preview, value.BusinessReason
		case "permissions-write":
			var value rolePermissionPublication
			if request.URL.RawQuery != "" ||
				!decodeManagementJSON(response, request, 128<<10, "invalid_role_request", &value) ||
				!validRolePermissions(value.Permissions) || !validRoleBusinessReason(value.BusinessReason) {
				writeRoleRequestErrorIfEmpty(response)
				return
			}
			publication, proof, reason = domain.Draft{Operation: domain.PublishPermissions, Permissions: value.Permissions}, value.Preview, value.BusinessReason
		case "fields-write":
			var value roleFieldPermissionPublication
			if request.URL.RawQuery != "" ||
				!decodeManagementJSON(response, request, 128<<10, "invalid_role_request", &value) ||
				value.FieldPermissions == nil || !validFieldPermissions(value.FieldPermissions) || !validRoleBusinessReason(value.BusinessReason) {
				writeRoleRequestErrorIfEmpty(response)
				return
			}
			publication, proof, reason = domain.Draft{Operation: domain.PublishFields, FieldPermissions: value.FieldPermissions}, value.Preview, value.BusinessReason
		case "impact":
			var value roleImpactPreview
			if request.URL.RawQuery != "" || !decodeManagementJSON(response, request, 128<<10, "invalid_role_request", &value) ||
				!value.valid() {
				writeRoleRequestErrorIfEmpty(response)
				return
			}
			serveRolePreview(response, request, next, proofs, humans, roleID, value)
			return
		}
		if publication.Operation != "" && !preparePreviewedRoleWrite(response, request, next, proofs, humans, roleID, publication, proof, reason) {
			return
		}
		forwarded := request.Clone(request.Context())
		forwardedURL := *request.URL
		forwardedURL.Path, forwardedURL.RawPath, forwardedURL.RawQuery = targetPath, "", targetQuery
		forwarded.URL = &forwardedURL
		if kind == "search" || kind == "detail" || kind == "create" || kind == "update" {
			serveProjectedRoleResponse(response, forwarded, next, kind)
			return
		}
		next.ServeHTTP(response, forwarded)
	})
}

const maximumRoleProjectionBytes = 2 << 20

type roleResponseCapture struct {
	header      http.Header
	status      int
	wroteHeader bool
	body        bytes.Buffer
	overflow    bool
}

func newRoleResponseCapture() *roleResponseCapture {
	return &roleResponseCapture{header: make(http.Header), status: http.StatusOK}
}

func (capture *roleResponseCapture) Header() http.Header { return capture.header }

func (capture *roleResponseCapture) WriteHeader(status int) {
	if capture.wroteHeader {
		return
	}
	capture.status = status
	capture.wroteHeader = true
}

func (capture *roleResponseCapture) Write(value []byte) (int, error) {
	if !capture.wroteHeader {
		capture.WriteHeader(http.StatusOK)
	}
	if capture.body.Len()+len(value) > maximumRoleProjectionBytes {
		capture.overflow = true
		return len(value), nil
	}
	return capture.body.Write(value)
}

func serveProjectedRoleResponse(response http.ResponseWriter, request *http.Request, next http.Handler, kind string) {
	capture := newRoleResponseCapture()
	next.ServeHTTP(capture, request)
	if capture.overflow {
		writeManagementError(response, http.StatusBadGateway, "invalid_role_response")
		return
	}
	copyRoleResponseHeaders(response.Header(), capture.header)
	body := capture.body.Bytes()
	if capture.status >= http.StatusOK && capture.status < http.StatusMultipleChoices {
		projected, err := projectRoleResponse(body, kind)
		if err != nil {
			writeManagementError(response, http.StatusBadGateway, "invalid_role_response")
			return
		}
		body = projected
		response.Header().Set("Content-Type", "application/json")
	}
	response.Header().Del("Content-Length")
	response.WriteHeader(capture.status)
	_, _ = response.Write(body)
}

func copyRoleResponseHeaders(target, source http.Header) {
	for key, values := range source {
		if strings.EqualFold(key, "Content-Length") || strings.EqualFold(key, "Set-Cookie") {
			continue
		}
		for _, value := range values {
			target.Add(key, value)
		}
	}
}

func projectRoleResponse(body []byte, kind string) ([]byte, error) {
	var value map[string]any
	decoder := json.NewDecoder(bytes.NewReader(body))
	decoder.UseNumber()
	if err := decoder.Decode(&value); err != nil {
		return nil, err
	}
	if err := decoder.Decode(&struct{}{}); !errors.Is(err, io.EOF) {
		return nil, errors.New("role response contains trailing data")
	}
	switch kind {
	case "search":
		items, ok := value["items"].([]any)
		if !ok {
			return nil, errors.New("role page items are invalid")
		}
		for _, item := range items {
			role, ok := item.(map[string]any)
			if !ok {
				return nil, errors.New("role page item is invalid")
			}
			delete(role, "tenant_id")
			projectRoleKey(role)
		}
	case "detail":
		role, ok := value["role"].(map[string]any)
		if !ok {
			return nil, errors.New("role detail is invalid")
		}
		delete(role, "tenant_id")
		projectRoleKey(role)
		if definition, ok := value["definition"].(map[string]any); ok {
			projectRoleKey(definition)
		}
		if value["export_rules"] == nil {
			value["export_rules"] = []any{}
		}
		members, ok := value["members"].([]any)
		if !ok {
			return nil, errors.New("role members are invalid")
		}
		active := make([]map[string]string, 0, len(members))
		for _, item := range members {
			member, ok := item.(map[string]any)
			if !ok {
				return nil, errors.New("role member is invalid")
			}
			if member["status"] != "active" {
				continue
			}
			userID, userOK := member["user_id"].(string)
			roleID, roleOK := member["role_id"].(string)
			if !userOK || !roleOK || userID == "" || roleID != role["role_id"] {
				return nil, errors.New("role member identifiers are invalid")
			}
			active = append(active, map[string]string{"user_id": userID, "role_id": roleID, "status": "active"})
		}
		value["members"] = active
	case "create", "update":
		projectRoleKey(value)
	default:
		return nil, errors.New("role projection kind is invalid")
	}
	return json.Marshal(value)
}

func projectRoleKey(value map[string]any) {
	if key, ok := value["key"].(string); ok {
		value["key"] = domain.DisplayRoleKey(key)
	}
	if _, hasPermissions := value["permissions"]; hasPermissions && value["permissions"] == nil {
		value["permissions"] = []any{}
	}
	if definition, ok := value["definition"].(map[string]any); ok {
		projectRoleKey(definition)
	}
}

func roleManagementTarget(path string) (string, []string, string, string, bool) {
	if path == RoleManagementBasePath {
		return "/identity/roles/search", []string{http.MethodGet, http.MethodPost}, "search", "", true
	}
	if path == RoleManagementBasePath+"/permission-catalog" {
		return "/identity/permissions", []string{http.MethodGet}, "catalog", "", true
	}
	segments := strings.Split(strings.TrimPrefix(path, RoleManagementBasePath+"/"), "/")
	if !strings.HasPrefix(path, RoleManagementBasePath+"/") || len(segments) < 1 || !organizationUnitIdentifier.MatchString(segments[0]) {
		return "", nil, "", "", false
	}
	roleID := segments[0]
	base := "/identity/roles/" + roleID
	if len(segments) == 1 {
		return base + "/governance-detail", []string{http.MethodGet, http.MethodPatch, http.MethodDelete}, "detail", roleID, true
	}
	if len(segments) != 2 {
		return "", nil, "", "", false
	}
	switch segments[1] {
	case "permissions":
		return base + "/permissions", []string{http.MethodGet, http.MethodPut}, "permissions-read", roleID, true
	case "field-permissions":
		return base + "/field-permissions", []string{http.MethodGet, http.MethodPut}, "fields-read", roleID, true
	case "impact-preview":
		return base + "/impact-preview", []string{http.MethodPost}, "impact", roleID, true
	default:
		return "", nil, "", "", false
	}
}

func methodAllowed(method string, allowed []string) bool {
	for _, candidate := range allowed {
		if method == candidate {
			return true
		}
	}
	return false
}

func roleSearchQuery(response http.ResponseWriter, values url.Values) (string, bool) {
	for key, items := range values {
		if (key != "after" && key != "limit" && key != "search") || len(items) != 1 {
			writeManagementError(response, http.StatusBadRequest, "invalid_role_query")
			return "", false
		}
	}
	after, search := strings.TrimSpace(values.Get("after")), strings.TrimSpace(values.Get("search"))
	if after != "" && !organizationUnitIdentifier.MatchString(after) || search != "" && !boundedManagementPlainText(search, 1, 256) {
		writeManagementError(response, http.StatusBadRequest, "invalid_role_query")
		return "", false
	}
	limit := 50
	if raw := strings.TrimSpace(values.Get("limit")); raw != "" {
		parsed, err := strconv.Atoi(raw)
		if err != nil || parsed < 1 || parsed > 100 || strconv.Itoa(parsed) != raw {
			writeManagementError(response, http.StatusBadRequest, "invalid_role_query")
			return "", false
		}
		limit = parsed
	}
	target := url.Values{"page_size": {strconv.Itoa(limit)}, "search_fields": {"label,key,description"}}
	if after != "" {
		target.Set("after_id", after)
	}
	if search != "" {
		target.Set("search", search)
	}
	return target.Encode(), true
}

func validateRoleWriteBoundary(response http.ResponseWriter, request *http.Request, allowedOrigins map[string]struct{}, kind string) bool {
	origin, ok := singleOrganizationUnitHeader(request, "Origin")
	canonicalOrigin, canonical := canonicalManagementOrigin(origin)
	if !ok || !canonical {
		writeManagementError(response, http.StatusForbidden, "role_origin_required")
		return false
	}
	if _, trusted := allowedOrigins[canonicalOrigin]; !trusted {
		writeManagementError(response, http.StatusForbidden, "role_origin_forbidden")
		return false
	}
	for _, name := range []string{"Cookie", "X-Tenant-ID", "X-User-ID", "X-Principal-ID", "X-Organization-ID", "X-Authorization-Revision"} {
		if len(request.Header.Values(name)) != 0 {
			writeManagementError(response, http.StatusBadRequest, "role_ambient_identity_forbidden")
			return false
		}
	}
	if len(request.Header.Values("Content-Type")) != 1 {
		writeManagementError(response, http.StatusUnsupportedMediaType, "content_type_must_be_application_json")
		return false
	}
	if kind == "impact" {
		for _, name := range []string{"Idempotency-Key", "Builder-Task-ID", "Expected-Schema-Hash"} {
			if len(request.Header.Values(name)) != 0 {
				writeManagementError(response, http.StatusBadRequest, "role_preview_contract_invalid")
				return false
			}
		}
		return true
	}
	if kind != "create" && kind != "update" && kind != "delete" && kind != "permissions-write" && kind != "fields-write" {
		writeManagementError(response, http.StatusBadRequest, "role_write_contract_required")
		return false
	}
	idempotencyKey, idempotencyOK := singleOrganizationUnitHeader(request, "Idempotency-Key")
	builderTaskID, builderTaskOK := singleOrganizationUnitHeader(request, "Builder-Task-ID")
	expectedHash, expectedHashOK := singleOrganizationUnitHeader(request, "Expected-Schema-Hash")
	if !idempotencyOK || !builderTaskOK || !expectedHashOK ||
		!organizationUnitIdentifier.MatchString(idempotencyKey) || !organizationUnitIdentifier.MatchString(builderTaskID) ||
		kind == "create" && expectedHash != "empty" || kind != "create" && !roleSchemaHash.MatchString(expectedHash) {
		writeManagementError(response, http.StatusBadRequest, "role_write_contract_required")
		return false
	}
	return true
}

func validRoleDefinition(value roleDefinition, create bool) bool {
	if !organizationUnitIdentifier.MatchString(value.Key) || !boundedManagementPlainText(value.Name, 1, 256) ||
		value.Description != "" && !boundedManagementPlainText(value.Description, 1, 2_048) || !validRolePermissions(value.Permissions) || !validFieldPermissions(value.FieldPermissions) {
		return false
	}
	if create && (len(value.Permissions) != 0 || len(value.FieldPermissions) != 0) {
		return false
	}
	if value.Audience != "user" && value.Audience != "service" && value.Audience != "business_profile" && value.Audience != "any" {
		return false
	}
	if value.AssignmentMode != "manual" && value.AssignmentMode != "request_only" && value.AssignmentMode != "system_managed" {
		return false
	}
	return value.RiskLevel == "normal" || value.RiskLevel == "elevated" || value.RiskLevel == "privileged"
}

func validRolePermissions(values []rolePermission) bool {
	if values == nil || len(values) > 2_000 {
		return false
	}
	seen := make(map[string]struct{}, len(values))
	for _, value := range values {
		if !organizationUnitIdentifier.MatchString(value.PermissionKey) || !validDataScope(value.DataScope) {
			return false
		}
		if _, duplicate := seen[value.PermissionKey]; duplicate {
			return false
		}
		seen[value.PermissionKey] = struct{}{}
	}
	return true
}

func validFieldPermissions(values []fieldPermission) bool {
	if len(values) > 2_000 {
		return false
	}
	seen := make(map[string]struct{}, len(values))
	for _, value := range values {
		if !organizationUnitIdentifier.MatchString(value.Resource) || !organizationUnitIdentifier.MatchString(value.Field) || value.Editable && !value.Visible {
			return false
		}
		key := value.Resource + "\x00" + value.Field
		if _, duplicate := seen[key]; duplicate {
			return false
		}
		seen[key] = struct{}{}
	}
	return true
}

func validDataScope(value string) bool {
	return value == "all" || value == "owner" || value == "org" || value == "org_child" || value == "target_org"
}

func validRoleBusinessReason(value string) bool {
	return boundedManagementPlainText(value, 1, 512)
}

func writeRoleRequestErrorIfEmpty(response http.ResponseWriter) {
	if response.Header().Get("Content-Type") == "" {
		writeManagementError(response, http.StatusBadRequest, "invalid_role_request")
	}
}
