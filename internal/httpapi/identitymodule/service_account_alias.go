package identitymodule

import (
	"bytes"
	"encoding/json"
	"errors"
	"io"
	"net/http"
	"net/mail"
	"net/url"
	"strconv"
	"strings"
	"time"
)

const ServiceAccountManagementBasePath = "/praxis/management/service-accounts"

type serviceAccountMutation struct {
	UserID      string `json:"user_id"`
	Name        string `json:"name"`
	Email       string `json:"email"`
	AccountType string `json:"account_type"`
	OrgID       string `json:"org_id"`
	Status      string `json:"status"`
}

type serviceCredentialMutation struct {
	ApplicationKey string                   `json:"application_key"`
	Label          string                   `json:"label"`
	Audiences      []string                 `json:"audiences"`
	Grants         []serviceCredentialGrant `json:"grants"`
	ExpiresAt      string                   `json:"expires_at"`
}

type serviceCredentialGrant struct {
	Resource string `json:"resource"`
	Action   string `json:"action"`
}

type serviceRoleAssignmentMutation struct {
	RoleID      string `json:"role_id"`
	ValidUntil  string `json:"valid_until,omitempty"`
	GrantReason string `json:"grant_reason"`
}

type serviceRoleRevocationMutation struct {
	Reason string `json:"reason"`
}

func ServiceAccountManagementAlias(next http.Handler) http.Handler {
	return http.HandlerFunc(func(response http.ResponseWriter, request *http.Request) {
		response.Header().Set("Cache-Control", "no-store")
		if next == nil || request.URL.RawPath != "" || request.URL.Fragment != "" {
			http.NotFound(response, request)
			return
		}
		targetPath, methods, kind, accountID, found := serviceAccountTarget(request.URL.Path)
		if !found {
			http.NotFound(response, request)
			return
		}
		if !methodAllowed(request.Method, methods) {
			response.Header().Set("Allow", strings.Join(methods, ", "))
			http.Error(response, http.StatusText(http.StatusMethodNotAllowed), http.StatusMethodNotAllowed)
			return
		}
		if accountID != "" && !organizationUnitIdentifier.MatchString(accountID) {
			http.NotFound(response, request)
			return
		}
		switch {
		case request.URL.Path == ServiceAccountManagementBasePath && request.Method == http.MethodPost:
			targetPath, kind = "/identity/users", "create"
		case kind == "credentials" && request.Method == http.MethodPost:
			kind = "credential-create"
		case kind == "roles" && request.Method == http.MethodPost:
			kind = "role-assign"
		}

		targetQuery := ""
		switch kind {
		case "search":
			values, err := url.ParseQuery(request.URL.RawQuery)
			if err != nil {
				writeManagementError(response, http.StatusBadRequest, "invalid_service_account_query")
				return
			}
			var ok bool
			targetQuery, ok = serviceAccountSearchQuery(response, values)
			if !ok {
				return
			}
		case "create":
			var value serviceAccountMutation
			if request.URL.RawQuery != "" || !validIdempotencyOnly(request) ||
				!decodeManagementJSON(response, request, 32<<10, "invalid_service_account_request", &value) || !validServiceAccountMutation(value) {
				writeServiceAccountRequestErrorIfEmpty(response)
				return
			}
		case "credential-create":
			var value serviceCredentialMutation
			if request.URL.RawQuery != "" || !validIdempotencyOnly(request) ||
				!decodeManagementJSON(response, request, 64<<10, "invalid_service_credential_request", &value) || !validServiceCredentialMutation(value, accountID) {
				writeServiceAccountRequestErrorIfEmpty(response)
				return
			}
		case "role-assign":
			var value serviceRoleAssignmentMutation
			if request.URL.RawQuery != "" || !validServiceRoleMutationHeaders(request) ||
				!decodeManagementJSON(response, request, 16<<10, "invalid_service_role_request", &value) || !validServiceRoleAssignment(value) {
				writeServiceAccountRequestErrorIfEmpty(response)
				return
			}
		case "role-revoke":
			var value serviceRoleRevocationMutation
			if request.URL.RawQuery != "" || !validIdempotencyOnly(request) ||
				!decodeManagementJSON(response, request, 8<<10, "invalid_service_role_request", &value) || !validServiceRoleReason(value.Reason) {
				writeServiceAccountRequestErrorIfEmpty(response)
				return
			}
			targetQuery = url.Values{"reason": {strings.TrimSpace(value.Reason)}}.Encode()
			request.Body = http.NoBody
			request.ContentLength = 0
		case "credential-rotate", "credential-revoke", "disable", "enable":
			if request.URL.RawQuery != "" || !validIdempotencyOnly(request) || !emptyManagementBody(response, request) {
				writeServiceAccountRequestErrorIfEmpty(response)
				return
			}
		default:
			if request.URL.RawQuery != "" || request.Method != http.MethodGet && !emptyManagementBody(response, request) {
				if response.Header().Get("Content-Type") == "" {
					writeManagementError(response, http.StatusBadRequest, "invalid_service_account_request")
				}
				return
			}
		}
		if accountID != "" && serviceAccountOwnerPreflightRequired(kind) && !requireNonHumanServiceAccount(response, request, next, accountID) {
			return
		}

		forwarded := request.Clone(request.Context())
		forwardedURL := *request.URL
		forwardedURL.Path, forwardedURL.RawPath, forwardedURL.RawQuery = targetPath, "", targetQuery
		forwarded.URL = &forwardedURL
		serveProjectedServiceAccountResponse(response, forwarded, next, kind)
	})
}

func serviceAccountTarget(path string) (string, []string, string, string, bool) {
	if path == ServiceAccountManagementBasePath {
		return "/identity/users/search", []string{http.MethodGet, http.MethodPost}, "search", "", true
	}
	if !strings.HasPrefix(path, ServiceAccountManagementBasePath+"/") {
		return "", nil, "", "", false
	}
	segments := strings.Split(strings.TrimPrefix(path, ServiceAccountManagementBasePath+"/"), "/")
	if len(segments) < 1 || !organizationUnitIdentifier.MatchString(segments[0]) {
		return "", nil, "", "", false
	}
	accountID := segments[0]
	userBase := "/identity/users/" + accountID
	credentialBase := "/identity/service-accounts/" + accountID + "/credentials"
	switch {
	case len(segments) == 1:
		return userBase, []string{http.MethodGet}, "account", accountID, true
	case len(segments) == 2 && segments[1] == "disable-impact":
		return userBase + "/disable-impact", []string{http.MethodGet}, "impact", accountID, true
	case len(segments) == 2 && segments[1] == "disable":
		return userBase + "/disable", []string{http.MethodPost}, "disable", accountID, true
	case len(segments) == 2 && segments[1] == "enable":
		return userBase + "/enable", []string{http.MethodPost}, "enable", accountID, true
	case len(segments) == 2 && segments[1] == "credentials":
		return credentialBase, []string{http.MethodGet, http.MethodPost}, "credentials", accountID, true
	case len(segments) == 2 && segments[1] == "role-assignments":
		return userBase + "/role-assignments", []string{http.MethodGet, http.MethodPost}, "roles", accountID, true
	case len(segments) == 2 && segments[1] == "assignable-roles":
		return userBase + "/assignable-roles", []string{http.MethodGet}, "assignable-roles", accountID, true
	case len(segments) == 2 && segments[1] == "effective-access":
		return userBase + "/effective-access", []string{http.MethodGet}, "effective-access", accountID, true
	case len(segments) == 4 && segments[1] == "credentials" && organizationUnitIdentifier.MatchString(segments[2]) && segments[3] == "rotate":
		return credentialBase + "/" + segments[2] + "/rotate", []string{http.MethodPost}, "credential-rotate", accountID, true
	case len(segments) == 3 && segments[1] == "credentials" && organizationUnitIdentifier.MatchString(segments[2]):
		return credentialBase + "/" + segments[2], []string{http.MethodDelete}, "credential-revoke", accountID, true
	case len(segments) == 3 && segments[1] == "role-assignments" && organizationUnitIdentifier.MatchString(segments[2]):
		return userBase + "/role-assignments/" + segments[2], []string{http.MethodDelete}, "role-revoke", accountID, true
	default:
		return "", nil, "", "", false
	}
}

func serviceAccountSearchQuery(response http.ResponseWriter, values url.Values) (string, bool) {
	for key, items := range values {
		if (key != "after" && key != "limit" && key != "search" && key != "status" && key != "type") || len(items) != 1 {
			writeManagementError(response, http.StatusBadRequest, "invalid_service_account_query")
			return "", false
		}
	}
	after, search, status, accountType := strings.TrimSpace(values.Get("after")), strings.TrimSpace(values.Get("search")), strings.TrimSpace(values.Get("status")), strings.TrimSpace(values.Get("type"))
	if accountType != "service" && accountType != "automation" ||
		after != "" && !organizationUnitIdentifier.MatchString(after) ||
		search != "" && !boundedManagementPlainText(search, 1, 256) ||
		status != "" && status != "active" && status != "disabled" {
		writeManagementError(response, http.StatusBadRequest, "invalid_service_account_query")
		return "", false
	}
	limit := 50
	if raw := strings.TrimSpace(values.Get("limit")); raw != "" {
		parsed, err := strconv.Atoi(raw)
		if err != nil || parsed < 1 || parsed > 100 || strconv.Itoa(parsed) != raw {
			writeManagementError(response, http.StatusBadRequest, "invalid_service_account_query")
			return "", false
		}
		limit = parsed
	}
	filters := map[string]string{"account_type": accountType}
	if status != "" {
		filters["status"] = status
	}
	encodedFilters, _ := json.Marshal(filters)
	target := url.Values{
		"page_size": {strconv.Itoa(limit)}, "search_fields": {"name,email,worker_no"},
		"filters": {string(encodedFilters)}, "sort": {"name:asc,id:asc"},
	}
	if after != "" {
		target.Set("after_id", after)
	}
	if search != "" {
		target.Set("search", search)
	}
	return target.Encode(), true
}

func validServiceAccountMutation(value serviceAccountMutation) bool {
	address, err := mail.ParseAddress(strings.TrimSpace(value.Email))
	return err == nil && strings.EqualFold(address.Address, strings.TrimSpace(value.Email)) && len(value.Email) <= 320 &&
		!strings.ContainsAny(value.Email, "\x00\r\n<>") && organizationUnitIdentifier.MatchString(value.UserID) &&
		boundedManagementPlainText(value.Name, 1, 256) && (value.AccountType == "service" || value.AccountType == "automation") &&
		organizationUnitIdentifier.MatchString(value.OrgID) && value.Status == "active"
}

func validServiceCredentialMutation(value serviceCredentialMutation, accountID string) bool {
	if value.ApplicationKey != accountID || !organizationUnitIdentifier.MatchString(value.ApplicationKey) ||
		!boundedManagementPlainText(value.Label, 1, 120) || len(value.Audiences) < 1 || len(value.Audiences) > 16 ||
		len(value.Grants) < 1 || len(value.Grants) > 64 {
		return false
	}
	expiresAt, err := time.Parse(time.RFC3339, strings.TrimSpace(value.ExpiresAt))
	if err != nil || expiresAt.Before(time.Now().UTC().Add(5*time.Minute)) || expiresAt.After(time.Now().UTC().Add(366*24*time.Hour)) {
		return false
	}
	seenAudiences := map[string]bool{}
	for _, audience := range value.Audiences {
		audience = strings.TrimSpace(audience)
		if !validExactServiceIdentifier(audience) || seenAudiences[audience] {
			return false
		}
		seenAudiences[audience] = true
	}
	seenGrants := map[string]bool{}
	for _, grant := range value.Grants {
		key := strings.TrimSpace(grant.Resource) + "\x00" + strings.TrimSpace(grant.Action)
		if !validExactServiceIdentifier(strings.TrimSpace(grant.Resource)) || !validExactServiceIdentifier(strings.TrimSpace(grant.Action)) || seenGrants[key] {
			return false
		}
		seenGrants[key] = true
	}
	return true
}

func validExactServiceIdentifier(value string) bool {
	return organizationUnitIdentifier.MatchString(value) && !strings.ContainsAny(value, "*?[]{}")
}

func validServiceRoleAssignment(value serviceRoleAssignmentMutation) bool {
	if !organizationUnitIdentifier.MatchString(value.RoleID) || !validServiceRoleReason(value.GrantReason) {
		return false
	}
	if value.ValidUntil == "" {
		return true
	}
	expiresAt, err := time.Parse(time.RFC3339, strings.TrimSpace(value.ValidUntil))
	return err == nil && expiresAt.After(time.Now().UTC().Add(5*time.Minute)) && expiresAt.Before(time.Now().UTC().Add(366*24*time.Hour))
}

func validServiceRoleReason(value string) bool {
	return boundedManagementPlainText(value, 3, 512)
}

func validIdempotencyOnly(request *http.Request) bool {
	return organizationUnitIdentifier.MatchString(strings.TrimSpace(request.Header.Get("Idempotency-Key"))) && strings.TrimSpace(request.Header.Get("Expected-Schema-Hash")) == ""
}

func validServiceRoleMutationHeaders(request *http.Request) bool {
	idempotencyKey := strings.TrimSpace(request.Header.Get("Idempotency-Key"))
	builderTaskID := strings.TrimSpace(request.Header.Get("Builder-Task-ID"))
	expectedHash := strings.TrimSpace(request.Header.Get("Expected-Schema-Hash"))
	return organizationUnitIdentifier.MatchString(idempotencyKey) && organizationUnitIdentifier.MatchString(builderTaskID) &&
		(expectedHash == "empty" || roleSchemaHash.MatchString(expectedHash))
}

func writeServiceAccountRequestErrorIfEmpty(response http.ResponseWriter) {
	if response.Header().Get("Content-Type") == "" {
		writeManagementError(response, http.StatusBadRequest, "invalid_service_account_request")
	}
}

func serviceAccountOwnerPreflightRequired(kind string) bool {
	switch kind {
	case "account", "impact", "disable", "enable", "roles", "role-assign", "role-revoke", "assignable-roles", "effective-access":
		return true
	default:
		return false
	}
}

func requireNonHumanServiceAccount(response http.ResponseWriter, request *http.Request, next http.Handler, accountID string) bool {
	probe := request.Clone(request.Context())
	probe.Method = http.MethodGet
	probe.Body = http.NoBody
	probe.ContentLength = 0
	probeURL := *request.URL
	probeURL.Path, probeURL.RawPath, probeURL.RawQuery = "/identity/users/"+accountID, "", ""
	probe.URL = &probeURL
	capture := newRoleResponseCapture()
	next.ServeHTTP(capture, probe)
	if capture.overflow {
		writeManagementError(response, http.StatusBadGateway, "service_account_owner_unavailable")
		return false
	}
	if capture.status < http.StatusOK || capture.status >= http.StatusMultipleChoices {
		switch capture.status {
		case http.StatusUnauthorized, http.StatusForbidden:
			writeManagementError(response, capture.status, "service_account_access_denied")
		case http.StatusNotFound:
			writeManagementError(response, http.StatusNotFound, "service_account_not_found")
		default:
			writeManagementError(response, http.StatusBadGateway, "service_account_owner_unavailable")
		}
		return false
	}
	var value map[string]any
	decoder := json.NewDecoder(bytes.NewReader(capture.body.Bytes()))
	if decoder.Decode(&value) != nil || decoder.Decode(&struct{}{}) != io.EOF || value["user_id"] != accountID || !nonHumanAccountType(value["account_type"]) {
		writeManagementError(response, http.StatusNotFound, "service_account_not_found")
		return false
	}
	return true
}

func nonHumanAccountType(value any) bool {
	return value == "service" || value == "automation"
}

func serveProjectedServiceAccountResponse(response http.ResponseWriter, request *http.Request, next http.Handler, kind string) {
	capture := newRoleResponseCapture()
	next.ServeHTTP(capture, request)
	if capture.overflow {
		writeManagementError(response, http.StatusBadGateway, "invalid_service_account_response")
		return
	}
	copyRoleResponseHeaders(response.Header(), capture.header)
	body := capture.body.Bytes()
	if capture.status >= http.StatusOK && capture.status < http.StatusMultipleChoices && capture.status != http.StatusNoContent && len(body) > 0 {
		projected, err := projectServiceAccountResponse(body, kind)
		if err != nil {
			writeManagementError(response, http.StatusBadGateway, "invalid_service_account_response")
			return
		}
		body = projected
		response.Header().Set("Content-Type", "application/json")
	}
	if kind == "credential-create" || kind == "credential-rotate" {
		response.Header().Set("Cache-Control", "no-store")
		response.Header().Set("Pragma", "no-cache")
	}
	response.Header().Del("Content-Length")
	response.WriteHeader(capture.status)
	_, _ = response.Write(body)
}

func projectServiceAccountResponse(body []byte, kind string) ([]byte, error) {
	var value any
	decoder := json.NewDecoder(bytes.NewReader(body))
	decoder.UseNumber()
	if err := decoder.Decode(&value); err != nil {
		return nil, err
	}
	if err := decoder.Decode(&struct{}{}); !errors.Is(err, io.EOF) {
		return nil, errors.New("service account response contains trailing data")
	}
	secretResponse := kind == "credential-create" || kind == "credential-rotate"
	if kind == "account" {
		object, ok := value.(map[string]any)
		if !ok || !nonHumanAccountType(object["account_type"]) {
			return nil, errors.New("service account owner projection is invalid")
		}
	}
	if secretResponse {
		object, ok := value.(map[string]any)
		token, tokenOK := object["token"].(string)
		if !ok || !tokenOK || len(token) < 16 || len(token) > 1024 || strings.ContainsAny(token, "\x00\r\n") {
			return nil, errors.New("service credential secret response is invalid")
		}
	}
	scrubServiceAccountProjection(value, secretResponse)
	return json.Marshal(value)
}

func scrubServiceAccountProjection(value any, preserveTopLevelToken bool) {
	var walk func(any, bool)
	walk = func(current any, top bool) {
		switch typed := current.(type) {
		case map[string]any:
			delete(typed, "tenant_id")
			delete(typed, "initial_password")
			delete(typed, "must_change_password")
			if !(top && preserveTopLevelToken) {
				delete(typed, "token")
			}
			for _, nested := range typed {
				walk(nested, false)
			}
		case []any:
			for _, nested := range typed {
				walk(nested, false)
			}
		}
	}
	walk(value, true)
}
