package identitymodule

import (
	"encoding/json"
	"io"
	"net/http"
	"net/http/httptest"
	"net/url"
	"strings"
	"testing"
)

func TestRoleManagementAliasNarrowsSearchAndRemovesTenantContext(t *testing.T) {
	var path, rawQuery, authorization string
	handler := RoleManagementAlias(http.HandlerFunc(func(response http.ResponseWriter, request *http.Request) {
		path, rawQuery, authorization = request.URL.Path, request.URL.RawQuery, request.Header.Get("Authorization")
		response.Header().Set("Content-Type", "application/json")
		_, _ = io.WriteString(response, `{"items":[{"id":1,"role_id":"reviewer","tenant_id":"tenant-secret","scope_type":"tenant","source_owner":"identity","key":"reviewer","label":"Reviewer","description":"Reviews changes","definition":{"key":"reviewer","name":"Reviewer","permissions":[],"audience":"user","assignment_mode":"manual","risk_level":"normal"},"status":"active"}],"page_size":25,"total":1,"has_next":false}`)
	}))
	request := httptest.NewRequest(http.MethodGet, RoleManagementBasePath+"?search=review&limit=25", nil)
	request.Header.Set("Authorization", "Bearer target-audience-token")
	response := httptest.NewRecorder()
	handler.ServeHTTP(response, request)
	if response.Code != http.StatusOK || path != "/identity/roles/search" || authorization != "Bearer target-audience-token" {
		t.Fatalf("status=%d path=%q authorization=%q", response.Code, path, authorization)
	}
	query, err := url.ParseQuery(rawQuery)
	if err != nil {
		t.Fatal(err)
	}
	if query.Get("page_size") != "25" || query.Get("search") != "review" || query.Get("search_fields") != "label,key,description" || query.Has("tenant_id") {
		t.Fatalf("query=%v", query)
	}
	var body map[string]any
	if err := json.Unmarshal(response.Body.Bytes(), &body); err != nil {
		t.Fatal(err)
	}
	items := body["items"].([]any)
	if _, leaked := items[0].(map[string]any)["tenant_id"]; leaked {
		t.Fatal("projected role response leaked tenant_id")
	}
}

func TestRoleManagementAliasProjectsGovernanceDetailAndPreservesHash(t *testing.T) {
	handler := RoleManagementAlias(http.HandlerFunc(func(response http.ResponseWriter, request *http.Request) {
		if request.URL.Path != "/identity/roles/reviewer/governance-detail" {
			t.Fatalf("path=%q", request.URL.Path)
		}
		response.Header().Set("X-Resource-Hash", strings.Repeat("a", 64))
		response.Header().Set("Set-Cookie", "domainry_session=must-not-pass")
		_, _ = io.WriteString(response, `{"role":{"id":1,"role_id":"reviewer","tenant_id":"tenant-secret"},"definition":{},"permission_sets":[],"permission_set_groups":[],"guardrails":[],"permissions":[],"field_permissions":[],"export_rules":[],"menus":[],"members":[]}`)
	}))
	response := httptest.NewRecorder()
	handler.ServeHTTP(response, httptest.NewRequest(http.MethodGet, RoleManagementBasePath+"/reviewer", nil))
	if response.Code != http.StatusOK || response.Header().Get("X-Resource-Hash") != strings.Repeat("a", 64) || response.Header().Get("Set-Cookie") != "" {
		t.Fatalf("status=%d hash=%q cookie=%q", response.Code, response.Header().Get("X-Resource-Hash"), response.Header().Get("Set-Cookie"))
	}
	var body map[string]any
	if err := json.Unmarshal(response.Body.Bytes(), &body); err != nil {
		t.Fatal(err)
	}
	if _, leaked := body["role"].(map[string]any)["tenant_id"]; leaked {
		t.Fatal("projected governance response leaked tenant_id")
	}
}

func TestRoleManagementAliasForwardsStrictRoleMutation(t *testing.T) {
	var path, method, body string
	handler := RoleManagementAlias(http.HandlerFunc(func(response http.ResponseWriter, request *http.Request) {
		path, method = request.URL.Path, request.Method
		content, _ := io.ReadAll(request.Body)
		body = string(content)
		response.WriteHeader(http.StatusNoContent)
	}))
	request := httptest.NewRequest(http.MethodPut, RoleManagementBasePath+"/reviewer/permissions", strings.NewReader(validRolePermissionMutation))
	request.Header.Set("Content-Type", "application/json")
	request.Header.Set("Idempotency-Key", "operation-1")
	request.Header.Set("Expected-Schema-Hash", strings.Repeat("a", 64))
	response := httptest.NewRecorder()
	handler.ServeHTTP(response, request)
	if response.Code != http.StatusNoContent || path != "/identity/roles/reviewer/permissions" || method != http.MethodPut || body != validRolePermissionMutation {
		t.Fatalf("status=%d path=%q method=%q body=%q", response.Code, path, method, body)
	}
}

func TestRoleManagementAliasRejectsUnsafeInputs(t *testing.T) {
	called := false
	handler := RoleManagementAlias(http.HandlerFunc(func(http.ResponseWriter, *http.Request) { called = true }))
	for _, test := range []struct {
		name, method, path, body string
		headers                  map[string]string
		status                   int
	}{
		{name: "tenant query", method: http.MethodGet, path: RoleManagementBasePath + "?tenant_id=other", status: http.StatusBadRequest},
		{name: "missing operation", method: http.MethodPost, path: RoleManagementBasePath, body: validRoleCreateMutation, headers: map[string]string{"Content-Type": "application/json"}, status: http.StatusBadRequest},
		{name: "create hash smuggling", method: http.MethodPost, path: RoleManagementBasePath, body: validRoleCreateMutation, headers: roleTestHeaders("operation-1", strings.Repeat("a", 64)), status: http.StatusBadRequest},
		{name: "unknown tenant field", method: http.MethodPost, path: RoleManagementBasePath, body: strings.Replace(validRoleCreateMutation, `"business_reason"`, `"tenant_id":"other","business_reason"`, 1), headers: roleTestHeaders("operation-1", ""), status: http.StatusBadRequest},
		{name: "markup", method: http.MethodPost, path: RoleManagementBasePath, body: strings.Replace(validRoleCreateMutation, `"Reviewer"`, `"<script>Reviewer</script>"`, 1), headers: roleTestHeaders("operation-1", ""), status: http.StatusBadRequest},
		{name: "invalid scope", method: http.MethodPut, path: RoleManagementBasePath + "/reviewer/permissions", body: strings.Replace(validRolePermissionMutation, `"org"`, `"cross_tenant"`, 1), headers: roleTestHeaders("operation-1", strings.Repeat("a", 64)), status: http.StatusBadRequest},
		{name: "editable hidden field", method: http.MethodPut, path: RoleManagementBasePath + "/reviewer/field-permissions", body: `{"field_permissions":[{"resource":"users","field":"email","visible":false,"editable":true}],"business_reason":"reviewed change"}`, headers: roleTestHeaders("operation-1", strings.Repeat("a", 64)), status: http.StatusBadRequest},
		{name: "raw identity route", method: http.MethodGet, path: "/identity/roles", status: http.StatusNotFound},
		{name: "nested route", method: http.MethodGet, path: RoleManagementBasePath + "/reviewer/versions", status: http.StatusNotFound},
	} {
		t.Run(test.name, func(t *testing.T) {
			request := httptest.NewRequest(test.method, test.path, strings.NewReader(test.body))
			for key, value := range test.headers {
				request.Header.Set(key, value)
			}
			response := httptest.NewRecorder()
			handler.ServeHTTP(response, request)
			if response.Code != test.status {
				t.Fatalf("status=%d want=%d body=%s", response.Code, test.status, response.Body.String())
			}
		})
	}
	if called {
		t.Fatal("unsafe role request reached embedded Identity handler")
	}
}

func roleTestHeaders(operation, hash string) map[string]string {
	values := map[string]string{"Content-Type": "application/json", "Idempotency-Key": operation}
	if hash != "" {
		values["Expected-Schema-Hash"] = hash
	}
	return values
}

const validRoleCreateMutation = `{"role":{"key":"reviewer","name":"Reviewer","permissions":[],"audience":"user","assignment_mode":"manual","risk_level":"normal"},"business_reason":"reviewed change"}`
const validRolePermissionMutation = `{"permissions":[{"permission_key":"identity.users.search","data_scope":"org"}],"business_reason":"reviewed change"}`
