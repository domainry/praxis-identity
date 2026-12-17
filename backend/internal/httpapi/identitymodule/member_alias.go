package identitymodule

import (
	"encoding/json"
	"io"
	"net/http"
	"net/mail"
	"net/url"
	"strconv"
	"strings"
	"time"

	domain "github.com/domainry/praxis-identity/internal/domain/rolegovernance"
)

const MemberManagementBasePath = "/api/identity-management/v1/members"

type memberMutation struct {
	UserID      string `json:"user_id"`
	Name        string `json:"name"`
	Email       string `json:"email"`
	AccountType string `json:"account_type"`
	Locale      string `json:"locale,omitempty"`
	OrgID       string `json:"org_id"`
	WorkerNo    string `json:"worker_no,omitempty"`
	WorkerType  string `json:"worker_type"`
	Status      string `json:"status"`
}

type memberRoleAssignmentMutation struct {
	RoleID      string `json:"role_id"`
	ValidUntil  string `json:"valid_until,omitempty"`
	GrantReason string `json:"grant_reason"`
}

type memberRoleRevocationMutation struct {
	Reason string `json:"reason"`
}

type memberScopeContextMutation = domain.MemberScope

type memberScopeContextUpdateMutation struct {
	domain.MemberScope
	BusinessReason string              `json:"business_reason"`
	Preview        domain.PreviewProof `json:"preview"`
}

type memberWriteContract uint8

const (
	memberCommandWrite memberWriteContract = iota + 1
	memberJSONCommandWrite
	memberPreviewWrite
	memberCreateAuthoringWrite
	memberResourceAuthoringWrite
	memberScopeContextAuthoringWrite
)

func MemberManagementAlias(next http.Handler, proofs RolePreviewProofs, humans RoleHumanActors, allowedOrigins ...string) http.Handler {
	origins := trustedManagementOrigins(allowedOrigins)
	return http.HandlerFunc(func(response http.ResponseWriter, request *http.Request) {
		response.Header().Set("Cache-Control", "no-store")
		if next == nil || request.URL.RawPath != "" || request.URL.Fragment != "" {
			writeNotFound(response, request)
			return
		}
		targetPath, allowedMethod, memberID, kind, found := memberManagementTarget(request.URL.Path)
		if !found {
			writeNotFound(response, request)
			return
		}
		if request.URL.Path == MemberManagementBasePath && request.Method == http.MethodPost {
			targetPath, allowedMethod, kind = "/identity/users", http.MethodPost, "create"
		}
		if kind == "roles" && request.Method == http.MethodPost {
			allowedMethod, kind = http.MethodPost, "role-assign"
		}
		if request.Method != allowedMethod {
			allow := allowedMethod
			if request.URL.Path == MemberManagementBasePath || strings.HasSuffix(request.URL.Path, "/role-assignments") {
				allow = "GET, POST"
			}
			response.Header().Set("Allow", allow)
			writeMethodNotAllowed(response, request)
			return
		}
		if request.Method != http.MethodGet && !validateMemberWriteBoundary(response, request, origins, memberWriteContractForKind(kind)) {
			return
		}
		targetQuery := ""
		switch kind {
		case "search":
			values, err := url.ParseQuery(request.URL.RawQuery)
			if err != nil {
				writeManagementError(response, http.StatusBadRequest, "invalid_member_query")
				return
			}
			var ok bool
			targetQuery, ok = memberSearchQuery(response, values)
			if !ok {
				return
			}
		case "create", "invite":
			if request.URL.RawQuery != "" {
				writeManagementError(response, http.StatusBadRequest, "invalid_member_request")
				return
			}
			var mutation memberMutation
			if !decodeManagementJSON(response, request, 32<<10, "invalid_member_request", &mutation) || !validMemberMutation(mutation) {
				if response.Header().Get("Content-Type") == "" {
					writeManagementError(response, http.StatusBadRequest, "invalid_member_request")
				}
				return
			}
		case "roles", "assignable-roles":
			if request.URL.RawQuery != "" {
				writeManagementError(response, http.StatusBadRequest, "invalid_member_role_request")
				return
			}
		case "role-assign":
			var mutation memberRoleAssignmentMutation
			if request.URL.RawQuery != "" ||
				!decodeManagementJSON(response, request, 16<<10, "invalid_member_role_request", &mutation) ||
				!validMemberRoleAssignment(mutation) {
				if response.Header().Get("Content-Type") == "" {
					writeManagementError(response, http.StatusBadRequest, "invalid_member_role_request")
				}
				return
			}
		case "role-revoke":
			var mutation memberRoleRevocationMutation
			if request.URL.RawQuery != "" ||
				!decodeManagementJSON(response, request, 8<<10, "invalid_member_role_request", &mutation) ||
				!boundedManagementPlainText(mutation.Reason, 3, 512) {
				if response.Header().Get("Content-Type") == "" {
					writeManagementError(response, http.StatusBadRequest, "invalid_member_role_request")
				}
				return
			}
			targetQuery = url.Values{"reason": {strings.TrimSpace(mutation.Reason)}}.Encode()
			request.Body = http.NoBody
			request.ContentLength = 0
		case "scope-impact":
			var mutation struct {
				domain.MemberScope
				SchemaHash string `json:"schema_hash"`
			}
			if request.URL.RawQuery != "" ||
				!decodeManagementJSON(response, request, 16<<10, "invalid_member_scope_context_request", &mutation) ||
				!validMemberScopeContext(mutation.MemberScope) || !roleSchemaHash.MatchString(mutation.SchemaHash) {
				if response.Header().Get("Content-Type") == "" {
					writeManagementError(response, http.StatusBadRequest, "invalid_member_scope_context_request")
				}
				return
			}
			serveMemberScopePreview(response, request, next, proofs, humans, memberID, mutation.SchemaHash, mutation.MemberScope)
			return
		case "scope-update":
			var mutation memberScopeContextUpdateMutation
			if request.URL.RawQuery != "" ||
				!decodeManagementJSON(response, request, 16<<10, "invalid_member_scope_context_request", &mutation) ||
				!validMemberScopeContext(mutation.MemberScope) ||
				!boundedManagementPlainText(mutation.BusinessReason, 3, 512) {
				if response.Header().Get("Content-Type") == "" {
					writeManagementError(response, http.StatusBadRequest, "invalid_member_scope_context_request")
				}
				return
			}
			if !prepareMemberScopeWrite(response, request, proofs, humans, memberID, mutation) {
				return
			}
		default:
			if request.URL.RawQuery != "" || (request.Method == http.MethodPost && !emptyManagementBody(response, request)) {
				if response.Header().Get("Content-Type") == "" {
					writeManagementError(response, http.StatusBadRequest, "invalid_member_request")
				}
				return
			}
		}
		if memberID != "" && !organizationUnitIdentifier.MatchString(memberID) {
			writeNotFound(response, request)
			return
		}
		forwarded := request.Clone(request.Context())
		forwardedURL := *request.URL
		forwardedURL.Path = targetPath
		forwardedURL.RawPath = ""
		forwardedURL.RawQuery = targetQuery
		forwarded.URL = &forwardedURL
		if kind == "effective-access" {
			serveMemberAccess(response, forwarded, next, memberID)
			return
		}
		if kind == "assignable-roles" {
			serveProjectedMemberAssignableRoles(response, forwarded, next)
			return
		}
		next.ServeHTTP(response, forwarded)
	})
}

func memberWriteContractForKind(kind string) memberWriteContract {
	switch kind {
	case "create", "invite":
		return memberCreateAuthoringWrite
	case "role-assign":
		return memberResourceAuthoringWrite
	case "scope-impact":
		return memberPreviewWrite
	case "scope-update":
		return memberScopeContextAuthoringWrite
	case "role-revoke":
		return memberJSONCommandWrite
	default:
		return memberCommandWrite
	}
}

func validateMemberWriteBoundary(response http.ResponseWriter, request *http.Request, allowedOrigins map[string]struct{}, contract memberWriteContract) bool {
	origin, ok := singleOrganizationUnitHeader(request, "Origin")
	canonicalOrigin, canonical := canonicalManagementOrigin(origin)
	if !ok || !canonical {
		writeManagementError(response, http.StatusForbidden, "member_origin_required")
		return false
	}
	if _, trusted := allowedOrigins[canonicalOrigin]; !trusted {
		writeManagementError(response, http.StatusForbidden, "member_origin_forbidden")
		return false
	}
	for _, name := range []string{"Cookie", "X-Tenant-ID", "X-User-ID", "X-Principal-ID", "X-Organization-ID", "X-Authorization-Revision"} {
		if len(request.Header.Values(name)) != 0 {
			writeManagementError(response, http.StatusBadRequest, "member_ambient_identity_forbidden")
			return false
		}
	}
	idempotencyKey, idempotencyOK := singleOrganizationUnitHeader(request, "Idempotency-Key")
	builderTaskID, builderTaskOK := singleOrganizationUnitHeader(request, "Builder-Task-ID")
	expectedHash, expectedHashOK := singleOrganizationUnitHeader(request, "Expected-Schema-Hash")
	switch contract {
	case memberPreviewWrite:
		if len(request.Header.Values("Content-Type")) != 1 || idempotencyOK || builderTaskOK || expectedHashOK ||
			len(request.Header.Values("Idempotency-Key")) != 0 || len(request.Header.Values("Builder-Task-ID")) != 0 || len(request.Header.Values("Expected-Schema-Hash")) != 0 {
			writeManagementError(response, http.StatusBadRequest, "member_preview_contract_invalid")
			return false
		}
	case memberCreateAuthoringWrite:
		if len(request.Header.Values("Content-Type")) != 1 || !idempotencyOK || !organizationUnitIdentifier.MatchString(idempotencyKey) || !builderTaskOK || !organizationUnitIdentifier.MatchString(builderTaskID) || !expectedHashOK || expectedHash != "empty" {
			writeManagementError(response, http.StatusBadRequest, "member_write_contract_required")
			return false
		}
	case memberResourceAuthoringWrite:
		if len(request.Header.Values("Content-Type")) != 1 || !idempotencyOK || !organizationUnitIdentifier.MatchString(idempotencyKey) || !builderTaskOK || !organizationUnitIdentifier.MatchString(builderTaskID) || !expectedHashOK || expectedHash != "empty" && !roleSchemaHash.MatchString(expectedHash) {
			writeManagementError(response, http.StatusBadRequest, "member_write_contract_required")
			return false
		}
	case memberScopeContextAuthoringWrite:
		if len(request.Header.Values("Content-Type")) != 1 || !idempotencyOK || !organizationUnitIdentifier.MatchString(idempotencyKey) || !builderTaskOK || !organizationUnitIdentifier.MatchString(builderTaskID) || !expectedHashOK || !roleSchemaHash.MatchString(expectedHash) {
			writeManagementError(response, http.StatusBadRequest, "member_write_contract_required")
			return false
		}
	case memberJSONCommandWrite:
		if len(request.Header.Values("Content-Type")) != 1 || !idempotencyOK || !organizationUnitIdentifier.MatchString(idempotencyKey) || builderTaskOK || expectedHashOK || len(request.Header.Values("Builder-Task-ID")) != 0 || len(request.Header.Values("Expected-Schema-Hash")) != 0 {
			writeManagementError(response, http.StatusBadRequest, "member_command_contract_invalid")
			return false
		}
	case memberCommandWrite:
		if len(request.Header.Values("Content-Type")) != 0 || !idempotencyOK || !organizationUnitIdentifier.MatchString(idempotencyKey) || builderTaskOK || expectedHashOK || len(request.Header.Values("Builder-Task-ID")) != 0 || len(request.Header.Values("Expected-Schema-Hash")) != 0 {
			writeManagementError(response, http.StatusBadRequest, "member_command_contract_invalid")
			return false
		}
	default:
		writeManagementError(response, http.StatusBadRequest, "member_write_contract_required")
		return false
	}
	return true
}

func memberManagementTarget(path string) (string, string, string, string, bool) {
	switch path {
	case MemberManagementBasePath:
		return "/identity/users/search", http.MethodGet, "", "search", true
	case MemberManagementBasePath + "/invitations":
		return "/identity/invitations", http.MethodPost, "", "invite", true
	}
	if !strings.HasPrefix(path, MemberManagementBasePath+"/") {
		return "", "", "", "", false
	}
	segments := strings.Split(strings.TrimPrefix(path, MemberManagementBasePath+"/"), "/")
	if len(segments) == 1 && organizationUnitIdentifier.MatchString(segments[0]) {
		return "/identity/users/" + segments[0], http.MethodGet, segments[0], "get", true
	}
	if !organizationUnitIdentifier.MatchString(segments[0]) {
		return "", "", "", "", false
	}
	base := "/identity/users/" + segments[0] + "/"
	if len(segments) == 3 && segments[1] == "role-assignments" && organizationUnitIdentifier.MatchString(segments[2]) {
		return base + "role-assignments/" + segments[2], http.MethodDelete, segments[0], "role-revoke", true
	}
	if len(segments) != 2 {
		return "", "", "", "", false
	}
	switch segments[1] {
	case "effective-access":
		return base + "effective-access", http.MethodGet, segments[0], "effective-access", true
	case "scope-context-impact":
		return base + "scope-context-impact", http.MethodPost, segments[0], "scope-impact", true
	case "scope-context":
		return base + "scope-context", http.MethodPut, segments[0], "scope-update", true
	case "disable-impact":
		return base + "disable-impact", http.MethodGet, segments[0], "disable-impact", true
	case "disable":
		return base + "disable", http.MethodPost, segments[0], "disable", true
	case "enable":
		return base + "enable", http.MethodPost, segments[0], "enable", true
	case "invitation":
		return base + "invitation", http.MethodPost, segments[0], "invitation", true
	case "role-assignments":
		return base + "role-assignments", http.MethodGet, segments[0], "roles", true
	case "assignable-roles":
		return base + "assignable-roles", http.MethodGet, segments[0], "assignable-roles", true
	default:
		return "", "", "", "", false
	}
}

func validMemberScopeContext(value memberScopeContextMutation) bool {
	if value.OrgID != strings.TrimSpace(value.OrgID) || !organizationUnitIdentifier.MatchString(value.OrgID) {
		return false
	}
	for _, optional := range []string{value.SupportOrgID, value.ManagerUserID} {
		if optional != strings.TrimSpace(optional) || optional != "" && !organizationUnitIdentifier.MatchString(optional) {
			return false
		}
	}
	return true
}

func memberSearchQuery(response http.ResponseWriter, values url.Values) (string, bool) {
	for key := range values {
		if key != "after" && key != "limit" && key != "search" && key != "status" {
			writeManagementError(response, http.StatusBadRequest, "invalid_member_query")
			return "", false
		}
		if len(values[key]) != 1 {
			writeManagementError(response, http.StatusBadRequest, "invalid_member_query")
			return "", false
		}
	}
	after, search, status := strings.TrimSpace(values.Get("after")), strings.TrimSpace(values.Get("search")), strings.TrimSpace(values.Get("status"))
	if after != "" && !organizationUnitIdentifier.MatchString(after) ||
		search != "" && !boundedManagementPlainText(search, 1, 256) ||
		status != "" && status != "active" && status != "disabled" {
		writeManagementError(response, http.StatusBadRequest, "invalid_member_query")
		return "", false
	}
	limit := 50
	if rawLimit := strings.TrimSpace(values.Get("limit")); rawLimit != "" {
		parsed, err := strconv.Atoi(rawLimit)
		if err != nil || parsed < 1 || parsed > 100 || strconv.Itoa(parsed) != rawLimit {
			writeManagementError(response, http.StatusBadRequest, "invalid_member_query")
			return "", false
		}
		limit = parsed
	}
	filters := map[string]string{"account_type": "human"}
	if status != "" {
		filters["status"] = status
	}
	encodedFilters, err := json.Marshal(filters)
	if err != nil {
		writeManagementError(response, http.StatusInternalServerError, "member_query_unavailable")
		return "", false
	}
	target := url.Values{
		"page_size":     {strconv.Itoa(limit)},
		"search_fields": {"name,email,worker_no"},
		"filters":       {string(encodedFilters)},
		"sort":          {"name:asc,id:asc"},
	}
	if after != "" {
		target.Set("after_id", after)
	}
	if search != "" {
		target.Set("search", search)
	}
	return target.Encode(), true
}

func validMemberMutation(value memberMutation) bool {
	value.Email = strings.TrimSpace(value.Email)
	address, err := mail.ParseAddress(value.Email)
	if err != nil || !strings.EqualFold(address.Address, value.Email) || len(value.Email) > 320 || strings.ContainsAny(value.Email, "\x00\r\n<>") {
		return false
	}
	if !organizationUnitIdentifier.MatchString(value.UserID) || !boundedManagementPlainText(value.Name, 1, 256) ||
		value.AccountType != "human" || !organizationUnitIdentifier.MatchString(value.OrgID) ||
		value.Status != "active" || value.WorkerNo != "" && !boundedManagementPlainText(value.WorkerNo, 1, 128) {
		return false
	}
	switch value.Locale {
	case "", "en-US", "zh-CN", "ja-JP":
	default:
		return false
	}
	switch value.WorkerType {
	case "employee", "contractor", "partner_staff", "temporary":
		return true
	default:
		return false
	}
}

func validMemberRoleAssignment(value memberRoleAssignmentMutation) bool {
	if !organizationUnitIdentifier.MatchString(value.RoleID) || !boundedManagementPlainText(value.GrantReason, 3, 512) {
		return false
	}
	if value.ValidUntil == "" {
		return true
	}
	expiresAt, err := time.Parse(time.RFC3339, strings.TrimSpace(value.ValidUntil))
	return err == nil && expiresAt.After(time.Now().UTC().Add(5*time.Minute)) && expiresAt.Before(time.Now().UTC().Add(366*24*time.Hour))
}

func serveProjectedMemberAssignableRoles(response http.ResponseWriter, request *http.Request, next http.Handler) {
	capture := newRoleResponseCapture()
	next.ServeHTTP(capture, request)
	if capture.overflow {
		writeManagementError(response, http.StatusBadGateway, "invalid_member_role_response")
		return
	}
	copyRoleResponseHeaders(response.Header(), capture.header)
	body := capture.body.Bytes()
	if capture.status >= http.StatusOK && capture.status < http.StatusMultipleChoices {
		var roles []map[string]any
		decoder := json.NewDecoder(strings.NewReader(string(body)))
		decoder.UseNumber()
		if decoder.Decode(&roles) != nil || decoder.Decode(&struct{}{}) != io.EOF {
			writeManagementError(response, http.StatusBadGateway, "invalid_member_role_response")
			return
		}
		for _, role := range roles {
			delete(role, "tenant_id")
			projectRoleKey(role)
		}
		var err error
		body, err = json.Marshal(roles)
		if err != nil {
			writeManagementError(response, http.StatusBadGateway, "invalid_member_role_response")
			return
		}
		response.Header().Set("Content-Type", "application/json")
	}
	response.Header().Del("Content-Length")
	response.WriteHeader(capture.status)
	_, _ = response.Write(body)
}

func emptyManagementBody(response http.ResponseWriter, request *http.Request) bool {
	request.Body = http.MaxBytesReader(response, request.Body, 1)
	content, err := io.ReadAll(request.Body)
	if err != nil || len(content) != 0 {
		writeManagementError(response, http.StatusBadRequest, "request_body_must_be_empty")
		return false
	}
	request.Body = http.NoBody
	request.ContentLength = 0
	return true
}

// Project only fields required to verify access after a management action.
func serveMemberAccess(w http.ResponseWriter, r *http.Request, next http.Handler, user string) {
	cap := newManagementResponseCapture()
	next.ServeHTTP(cap, r)
	if cap.status != 200 {
		writeSSOOwnerError(w, cap)
		return
	}
	var snapshot struct {
		User        string   `json:"user_id"`
		Known       *bool    `json:"known"`
		Org         string   `json:"org_id"`
		Path        string   `json:"organization_path"`
		Roles       []string `json:"role_keys"`
		Permissions []struct {
			Key   string `json:"key"`
			Scope string `json:"data_scope"`
		} `json:"permissions"`
	}
	var fields map[string]json.RawMessage
	if cap.overflow || json.Unmarshal(cap.body.Bytes(), &snapshot) != nil || snapshot.User != user || snapshot.Known == nil || json.Unmarshal(cap.body.Bytes(), &fields) != nil || fields["permissions"] == nil || fields["role_keys"] == nil {
		writeError(w, 502, "member.invalid_access")
		return
	}
	roles := make([]string, len(snapshot.Roles))
	for i, key := range snapshot.Roles {
		roles[i] = domain.DisplayRoleKey(key)
	}
	inherited := []string{}
	keys := make([]string, 0, len(snapshot.Permissions))
	for _, p := range snapshot.Permissions {
		if p.Key == "" {
			writeError(w, 502, "member.invalid_access")
			return
		}
		if p.Scope == "org_child" {
			inherited = append(inherited, p.Key)
		}
		keys = append(keys, p.Key)
	}
	w.Header().Set("Content-Type", "application/json")
	_ = json.NewEncoder(w).Encode(map[string]any{"user_id": user, "known": *snapshot.Known, "org_id": snapshot.Org, "organization_path": snapshot.Path, "roles": roles, "permissions": keys, "org_child": inherited})
}
