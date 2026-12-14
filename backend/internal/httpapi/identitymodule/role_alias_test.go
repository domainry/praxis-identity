package identitymodule

import (
	"context"
	"encoding/json"
	"io"
	"net/http"
	"net/http/httptest"
	"net/url"
	"strings"
	"testing"

	identitysdk "github.com/domainry/domainry-identity-sdk"
	domain "github.com/domainry/praxis-identity/internal/domain/rolegovernance"
	rolebindings "github.com/domainry/praxis-identity/internal/runtimebindings/rolegovernance"
)

type onlyRoleTestHuman struct{}

func (onlyRoleTestHuman) ActiveHuman(_ context.Context, actor domain.Actor) (bool, error) {
	return actor.UserID == "admin-a", nil
}

const roleTestOrigin = "http://127.0.0.1:5173"

func TestRoleManagementAliasNarrowsSearchAndRemovesTenantContext(t *testing.T) {
	var path, rawQuery, authorization string
	handler := RoleManagementAlias(http.HandlerFunc(func(response http.ResponseWriter, request *http.Request) {
		path, rawQuery, authorization = request.URL.Path, request.URL.RawQuery, request.Header.Get("Authorization")
		response.Header().Set("Content-Type", "application/json")
		_, _ = io.WriteString(response, `{"items":[{"id":1,"role_id":"reviewer","tenant_id":"tenant-secret","scope_type":"tenant","source_owner":"identity","key":"reviewer","label":"Reviewer","description":"Reviews changes","definition":{"key":"reviewer","name":"Reviewer","permissions":[],"audience":"user","assignment_mode":"manual","risk_level":"normal"},"status":"active"}],"page_size":25,"total":1,"has_next":false}`)
	}), nil, nil, roleTestOrigin)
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
		_, _ = io.WriteString(response, `{"role":{"id":1,"role_id":"reviewer","tenant_id":"tenant-secret"},"definition":{},"permission_sets":[],"permission_set_groups":[],"guardrails":[],"permissions":[],"field_permissions":[],"export_rules":null,"menus":[],"members":[]}`)
	}), nil, nil)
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
	if rules, ok := body["export_rules"].([]any); !ok || len(rules) != 0 {
		t.Fatal("an empty role must present an empty export rule list")
	}
}

func TestRoleManagementAliasRequiresExactPreviewForPublication(t *testing.T) {
	const roleID = "role_generated_id"
	const testDraft = `{"operation":"permissions","schema_hash":"HASH","permissions":[{"permission_key":"identity.users.search","data_scope":"org"}]}`
	hash := strings.Repeat("a", 64)
	proofs, err := rolebindings.NewPreviewProofs([]byte(strings.Repeat("k", 32)))
	if err != nil {
		t.Fatal(err)
	}
	var writes int
	owner := http.HandlerFunc(func(response http.ResponseWriter, request *http.Request) {
		switch request.Method {
		case http.MethodGet:
			if request.URL.Path == "/identity/roles/"+roleID {
				_, _ = io.WriteString(response, `{"role_id":"`+roleID+`","key":"`+domain.TenantRolePrefix("tenant-a")+`reviewer","scope_type":"tenant","tenant_id":"tenant-a"}`)
				return
			}
			response.Header().Set("X-Resource-Hash", hash)
			_, _ = io.WriteString(response, `[]`)
		case http.MethodPost:
			payload, _ := io.ReadAll(request.Body)
			if !strings.Contains(string(payload), `"data_scope":"org"`) || request.URL.Path != "/identity/roles/"+roleID+"/impact-preview" {
				t.Fatalf("owner preview input: %s %s", request.URL.Path, payload)
			}
			_, _ = io.WriteString(response, `{"role_key":"`+roleID+`"}`)
		case http.MethodPut:
			writes++
			content, _ := io.ReadAll(request.Body)
			if string(content) != validRolePermissionMutation || request.URL.Path != "/identity/roles/"+roleID+"/permissions" {
				t.Fatalf("owner mutation input: %s %s", request.URL.Path, content)
			}
			response.WriteHeader(http.StatusNoContent)
		}
	})
	handler := RoleManagementAlias(owner, proofs, onlyRoleTestHuman{}, roleTestOrigin)
	actor := identitysdk.Principal{Known: true, TenantID: "tenant-a", UserID: "admin-a", AuthorizationRevision: "rev-a", User: identitysdk.User{AccountType: "human"}}
	makeRequest := func(method, path, body string, principal identitysdk.Principal, headers map[string]string) *httptest.ResponseRecorder {
		request := httptest.NewRequest(method, RoleManagementBasePath+path, strings.NewReader(body))
		for key, value := range headers {
			request.Header.Set(key, value)
		}
		request = request.WithContext(identitysdk.WithRequestIdentity(request.Context(), identitysdk.RequestIdentity{Principal: principal}))
		response := httptest.NewRecorder()
		handler.ServeHTTP(response, request)
		return response
	}
	preview := makeRequest(http.MethodPost, "/"+roleID+"/impact-preview", strings.Replace(testDraft, "HASH", hash, 1), actor, map[string]string{"Origin": roleTestOrigin, "Content-Type": "application/json"})
	var result struct {
		Preview domain.PreviewProof `json:"preview"`
	}
	if preview.Code != http.StatusOK || json.Unmarshal(preview.Body.Bytes(), &result) != nil || result.Preview.ID == "" {
		t.Fatalf("preview: %d %s", preview.Code, preview.Body.String())
	}
	signed, _ := json.Marshal(result.Preview)
	body := strings.TrimSuffix(validRolePermissionMutation, "}") + `,"preview":` + string(signed) + `}`
	path := "/" + roleID + "/permissions"
	headers := roleTestHeaders(result.Preview.ID, hash)
	for _, tc := range []struct {
		name, path, body string
		principal        identitysdk.Principal
		headers          map[string]string
	}{
		{"no receipt", path, validRolePermissionMutation, actor, headers},
		{"draft changed", path, strings.Replace(body, `"org"`, `"all"`, 1), actor, headers},
		{"role changed", "/other-role/permissions", body, actor, headers},
		{"operation ID changed", path, body, actor, roleTestHeaders("replacement", hash)},
		{"role version changed", path, body, actor, roleTestHeaders(result.Preview.ID, strings.Repeat("b", 64))},
	} {
		t.Run(tc.name, func(t *testing.T) {
			response := makeRequest(http.MethodPut, tc.path, tc.body, tc.principal, tc.headers)
			if response.Code != http.StatusConflict {
				t.Fatalf("status=%d, %s", response.Code, response.Body.String())
			}
		})
	}
	foreign := actor
	foreign.TenantID = "tenant-b"
	if response := makeRequest(http.MethodPut, path, body, foreign, headers); response.Code != http.StatusConflict {
		t.Fatalf("foreign tenant status=%d", response.Code)
	}
	if response := makeRequest(http.MethodPut, path, body, actor, headers); response.Code != http.StatusNoContent || writes != 1 {
		t.Fatalf("publication status=%d writes=%d", response.Code, writes)
	}
}

func TestRoleManagementAliasRejectsUnsafeInputs(t *testing.T) {
	called := false
	handler := RoleManagementAlias(http.HandlerFunc(func(http.ResponseWriter, *http.Request) { called = true }), nil, nil, roleTestOrigin)
	for _, test := range []struct {
		name, method, path, body string
		headers                  map[string]string
		status                   int
	}{
		{name: "tenant query", method: http.MethodGet, path: RoleManagementBasePath + "?tenant_id=other", status: http.StatusBadRequest},
		{name: "missing origin", method: http.MethodPost, path: RoleManagementBasePath, body: validRoleCreateMutation, headers: roleTestHeadersWithout("Origin", "operation-1", "empty"), status: http.StatusForbidden},
		{name: "untrusted origin", method: http.MethodPost, path: RoleManagementBasePath, body: validRoleCreateMutation, headers: roleTestHeadersWithOrigin("https://attacker.example", "operation-1", "empty"), status: http.StatusForbidden},
		{name: "missing operation", method: http.MethodPost, path: RoleManagementBasePath, body: validRoleCreateMutation, headers: roleTestHeaders("", "empty"), status: http.StatusBadRequest},
		{name: "create hash smuggling", method: http.MethodPost, path: RoleManagementBasePath, body: validRoleCreateMutation, headers: roleTestHeaders("operation-1", strings.Repeat("a", 64)), status: http.StatusBadRequest},
		{name: "ambient tenant", method: http.MethodPost, path: RoleManagementBasePath, body: validRoleCreateMutation, headers: roleTestHeadersWith("X-Tenant-ID", "other", "operation-1", "empty"), status: http.StatusBadRequest},
		{name: "ambient cookie", method: http.MethodPost, path: RoleManagementBasePath, body: validRoleCreateMutation, headers: roleTestHeadersWith("Cookie", "session=ambient", "operation-1", "empty"), status: http.StatusBadRequest},
		{name: "unknown tenant field", method: http.MethodPost, path: RoleManagementBasePath, body: strings.Replace(validRoleCreateMutation, `"business_reason"`, `"tenant_id":"other","business_reason"`, 1), headers: roleTestHeaders("operation-1", "empty"), status: http.StatusBadRequest},
		{name: "markup", method: http.MethodPost, path: RoleManagementBasePath, body: strings.Replace(validRoleCreateMutation, `"Reviewer"`, `"<script>Reviewer</script>"`, 1), headers: roleTestHeaders("operation-1", "empty"), status: http.StatusBadRequest},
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

func TestRoleManagementAliasRejectsFoldedWriteHeadersAndPreviewAuthoringHeaders(t *testing.T) {
	called := false
	handler := RoleManagementAlias(http.HandlerFunc(func(http.ResponseWriter, *http.Request) { called = true }), nil, nil, roleTestOrigin)

	duplicate := httptest.NewRequest(http.MethodPut, RoleManagementBasePath+"/reviewer/permissions", strings.NewReader(validRolePermissionMutation))
	for key, value := range roleTestHeaders("operation-1", strings.Repeat("a", 64)) {
		duplicate.Header.Set(key, value)
	}
	duplicate.Header.Add("Idempotency-Key", "operation-2")
	duplicateResponse := httptest.NewRecorder()
	handler.ServeHTTP(duplicateResponse, duplicate)
	if duplicateResponse.Code != http.StatusBadRequest {
		t.Fatalf("duplicate idempotency status=%d body=%s", duplicateResponse.Code, duplicateResponse.Body.String())
	}

	preview := httptest.NewRequest(http.MethodPost, RoleManagementBasePath+"/reviewer/impact-preview", strings.NewReader(`{"role":{"key":"reviewer","name":"Reviewer","permissions":[],"audience":"user","assignment_mode":"manual","risk_level":"normal"}}`))
	preview.Header.Set("Origin", roleTestOrigin)
	preview.Header.Set("Content-Type", "application/json")
	preview.Header.Set("Idempotency-Key", "operation-1")
	previewResponse := httptest.NewRecorder()
	handler.ServeHTTP(previewResponse, preview)
	if previewResponse.Code != http.StatusBadRequest {
		t.Fatalf("preview authoring status=%d body=%s", previewResponse.Code, previewResponse.Body.String())
	}
	if called {
		t.Fatal("unsafe role request reached embedded Identity handler")
	}
}

func roleTestHeaders(operation, hash string) map[string]string {
	values := map[string]string{
		"Origin":               roleTestOrigin,
		"Content-Type":         "application/json",
		"Builder-Task-ID":      "role-change.test-operation",
		"Expected-Schema-Hash": hash,
	}
	if operation != "" {
		values["Idempotency-Key"] = operation
	}
	return values
}

func roleTestHeadersWithOrigin(origin, operation, hash string) map[string]string {
	values := roleTestHeaders(operation, hash)
	values["Origin"] = origin
	return values
}

func roleTestHeadersWithout(name, operation, hash string) map[string]string {
	values := roleTestHeaders(operation, hash)
	delete(values, name)
	return values
}

func roleTestHeadersWith(name, value, operation, hash string) map[string]string {
	values := roleTestHeaders(operation, hash)
	values[name] = value
	return values
}

const validRoleCreateMutation = `{"role":{"key":"reviewer","name":"Reviewer","permissions":[],"audience":"user","assignment_mode":"manual","risk_level":"normal"},"business_reason":"reviewed change"}`
const validRolePermissionMutation = `{"permissions":[{"permission_key":"identity.users.search","data_scope":"org"}],"business_reason":"reviewed change"}`

func TestRoleDetailKeepsOnlyActiveMemberIdentifiers(t *testing.T) {
	body := []byte(`{
	  "role":{"role_id":"reviewer","tenant_id":"tenant-a"},
	  "definition":{},
	  "members":[
	    {"role_id":"reviewer","user_id":"active-user","status":"active","granted_by":"operator","grant_reason":"internal detail"},
	    {"role_id":"reviewer","user_id":"revoked-user","status":"revoked","revoked_by":"operator"}
	  ]
	}`)
	result, err := projectRoleResponse(body, "detail")
	if err != nil {
		t.Fatal(err)
	}
	var projected struct {
		Members []map[string]string `json:"members"`
	}
	if err := json.Unmarshal(result, &projected); err != nil {
		t.Fatal(err)
	}
	if len(projected.Members) != 1 || len(projected.Members[0]) != 3 || projected.Members[0]["user_id"] != "active-user" {
		t.Fatal("role detail exposed assignment history or lost the active member")
	}
}
