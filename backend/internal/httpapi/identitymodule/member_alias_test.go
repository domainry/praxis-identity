package identitymodule

import (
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

func TestMemberManagementAliasForcesHumanSearchScope(t *testing.T) {
	var path, rawQuery, authorization string
	handler := MemberManagementAlias(http.HandlerFunc(func(response http.ResponseWriter, request *http.Request) {
		path, rawQuery, authorization = request.URL.Path, request.URL.RawQuery, request.Header.Get("Authorization")
		response.WriteHeader(http.StatusNoContent)
	}), nil, nil)
	request := httptest.NewRequest(http.MethodGet, MemberManagementBasePath+"?search=Alice&status=active&limit=25", nil)
	request.Header.Set("Authorization", "Bearer target-audience-token")
	response := httptest.NewRecorder()
	handler.ServeHTTP(response, request)
	if response.Code != http.StatusNoContent || path != "/identity/users/search" || authorization != "Bearer target-audience-token" {
		t.Fatalf("status=%d path=%q authorization=%q", response.Code, path, authorization)
	}
	query, err := url.ParseQuery(rawQuery)
	if err != nil {
		t.Fatal(err)
	}
	var filters map[string]string
	if err := json.Unmarshal([]byte(query.Get("filters")), &filters); err != nil {
		t.Fatal(err)
	}
	if query.Get("page_size") != "25" || query.Get("search") != "Alice" || filters["account_type"] != "human" || filters["status"] != "active" || query.Has("tenant_id") {
		t.Fatalf("query=%v filters=%v", query, filters)
	}
}

func TestMemberManagementAliasForwardsStrictCreate(t *testing.T) {
	var path, body string
	handler := MemberManagementAlias(http.HandlerFunc(func(response http.ResponseWriter, request *http.Request) {
		path = request.URL.Path
		content, _ := io.ReadAll(request.Body)
		body = string(content)
		response.WriteHeader(http.StatusCreated)
	}), nil, nil, memberManagementTestOrigin)
	request := httptest.NewRequest(http.MethodPost, MemberManagementBasePath, strings.NewReader(validMemberMutationJSON))
	setMemberWriteHeaders(request, true)
	response := httptest.NewRecorder()
	handler.ServeHTTP(response, request)
	if response.Code != http.StatusCreated || path != "/identity/users" || body != validMemberMutationJSON {
		t.Fatalf("status=%d path=%q body=%q", response.Code, path, body)
	}
}

func TestMemberManagementAliasBindsScopeContextPreviewAndUpdate(t *testing.T) {
	const member = "user_alice"
	const draft = `{"org_id":"orgunit_engineering","support_org_id":"orgunit_support","manager_user_id":"user_manager"}`
	const expectedWrite = `{"org_id":"orgunit_engineering","support_org_id":"orgunit_support","manager_user_id":"user_manager","business_reason":"align reporting scope"}`
	hash := strings.Repeat("a", 64)
	proofs, err := rolebindings.NewPreviewProofs([]byte(strings.Repeat("b", 32)))
	if err != nil {
		t.Fatal(err)
	}
	var writes int
	handler := MemberManagementAlias(http.HandlerFunc(func(response http.ResponseWriter, request *http.Request) {
		payload, _ := io.ReadAll(request.Body)
		switch request.Method {
		case http.MethodGet:
			response.Header().Set("X-Resource-Hash", hash)
		case http.MethodPost:
			if string(payload) != draft || request.URL.Path != "/identity/users/"+member+"/scope-context-impact" {
				t.Fatalf("unexpected owner preview: %s %s", request.URL.Path, payload)
			}
			_, _ = io.WriteString(response, `{"user_id":"`+member+`","proposed":`+draft+`,"scope_revision_will_change":true}`)
		case http.MethodPut:
			if string(payload) != expectedWrite || request.URL.Path != "/identity/users/"+member+"/scope-context" {
				t.Fatalf("unexpected owner publication: %s %s", request.URL.Path, payload)
			}
			writes++
			response.WriteHeader(http.StatusNoContent)
		}
	}), proofs, onlyRoleTestHuman{}, memberManagementTestOrigin)
	principal := identitysdk.Principal{Known: true, TenantID: "tenant-a", UserID: "admin-a", AuthorizationRevision: "revision-a"}
	send := func(method, path, body, operation string, principal identitysdk.Principal) *httptest.ResponseRecorder {
		request := httptest.NewRequest(method, MemberManagementBasePath+path, strings.NewReader(body))
		request.Header.Set("Origin", memberManagementTestOrigin)
		request.Header.Set("Content-Type", "application/json")
		if operation != "" {
			setMemberScopeContextWriteHeaders(request)
			request.Header.Set("Idempotency-Key", operation)
			request.Header.Set("Expected-Schema-Hash", hash)
		}
		request = request.WithContext(identitysdk.WithRequestIdentity(request.Context(), identitysdk.RequestIdentity{Principal: principal}))
		response := httptest.NewRecorder()
		handler.ServeHTTP(response, request)
		return response
	}
	preview := send(http.MethodPost, "/"+member+"/scope-context-impact", strings.TrimSuffix(draft, "}")+`,"schema_hash":"`+hash+`"}`, "", principal)
	var result struct {
		Preview domain.PreviewProof `json:"preview"`
	}
	if preview.Code != http.StatusOK || json.Unmarshal(preview.Body.Bytes(), &result) != nil || result.Preview.ID == "" {
		t.Fatalf("preview: %d %s", preview.Code, preview.Body.String())
	}
	proof, _ := json.Marshal(result.Preview)
	update := strings.TrimSuffix(expectedWrite, "}") + `,"preview":` + string(proof) + `}`
	path := "/" + member + "/scope-context"
	for name, body := range map[string]string{"missing preview": expectedWrite, "changed draft": strings.Replace(update, "orgunit_support", "other_org", 1)} {
		t.Run(name, func(t *testing.T) {
			if response := send(http.MethodPut, path, body, result.Preview.ID, principal); response.Code != http.StatusConflict {
				t.Fatalf("status %d", response.Code)
			}
		})
	}
	changed := principal
	changed.TenantID = "tenant-b"
	if response := send(http.MethodPut, path, update, result.Preview.ID, changed); response.Code != http.StatusConflict {
		t.Fatalf("cross-tenant status %d", response.Code)
	}
	if response := send(http.MethodPut, path, update, result.Preview.ID, principal); response.Code != http.StatusNoContent || writes != 1 {
		t.Fatalf("publication status %d, writes %d", response.Code, writes)
	}
}

func TestMemberScopeContextContractsRejectAuthoritySmuggling(t *testing.T) {
	called := false
	handler := MemberManagementAlias(http.HandlerFunc(func(http.ResponseWriter, *http.Request) { called = true }), nil, nil, memberManagementTestOrigin)
	previewPath := MemberManagementBasePath + "/user_alice/scope-context-impact"
	updatePath := MemberManagementBasePath + "/user_alice/scope-context"
	for _, test := range []struct {
		name   string
		method string
		path   string
		body   string
		setup  func(*http.Request)
		mutate func(*http.Request)
	}{
		{name: "preview idempotency", method: http.MethodPost, path: previewPath, body: `{"org_id":"orgunit_engineering"}`, setup: setMemberScopeContextPreviewHeaders, mutate: func(request *http.Request) { request.Header.Set("Idempotency-Key", "smuggled") }},
		{name: "preview tenant body", method: http.MethodPost, path: previewPath, body: `{"org_id":"orgunit_engineering","tenant_id":"tenant-b"}`, setup: setMemberScopeContextPreviewHeaders},
		{name: "preview ambient principal", method: http.MethodPost, path: previewPath, body: `{"org_id":"orgunit_engineering"}`, setup: setMemberScopeContextPreviewHeaders, mutate: func(request *http.Request) { request.Header.Set("X-Principal-ID", "principal-b") }},
		{name: "update missing hash", method: http.MethodPut, path: updatePath, body: `{"org_id":"orgunit_engineering","business_reason":"align reporting scope"}`, setup: setMemberScopeContextWriteHeaders, mutate: func(request *http.Request) { request.Header.Del("Expected-Schema-Hash") }},
		{name: "update empty hash", method: http.MethodPut, path: updatePath, body: `{"org_id":"orgunit_engineering","business_reason":"align reporting scope"}`, setup: setMemberScopeContextWriteHeaders, mutate: func(request *http.Request) { request.Header.Set("Expected-Schema-Hash", "empty") }},
		{name: "update markup reason", method: http.MethodPut, path: updatePath, body: `{"org_id":"orgunit_engineering","business_reason":"<script>move</script>"}`, setup: setMemberScopeContextWriteHeaders},
		{name: "update invalid manager", method: http.MethodPut, path: updatePath, body: `{"org_id":"orgunit_engineering","manager_user_id":"../admin","business_reason":"align reporting scope"}`, setup: setMemberScopeContextWriteHeaders},
	} {
		t.Run(test.name, func(t *testing.T) {
			request := httptest.NewRequest(test.method, test.path, strings.NewReader(test.body))
			test.setup(request)
			if test.mutate != nil {
				test.mutate(request)
			}
			response := httptest.NewRecorder()
			handler.ServeHTTP(response, request)
			if response.Code != http.StatusBadRequest {
				t.Fatalf("status=%d body=%s", response.Code, response.Body.String())
			}
		})
	}
	if called {
		t.Fatal("invalid scope context request reached embedded Identity handler")
	}
}

func TestMemberManagementAliasForwardsRoleAssignmentAndRevocation(t *testing.T) {
	var paths, queries, bodies []string
	handler := MemberManagementAlias(http.HandlerFunc(func(response http.ResponseWriter, request *http.Request) {
		content, _ := io.ReadAll(request.Body)
		paths = append(paths, request.URL.Path)
		queries = append(queries, request.URL.RawQuery)
		bodies = append(bodies, string(content))
		if request.Method == http.MethodPost {
			response.Header().Set("Content-Type", "application/json")
			_, _ = io.WriteString(response, `{"resource":{"user_id":"user_alice","role_id":"reviewer"},"resource_hash":"`+strings.Repeat("a", 64)+`"}`)
			return
		}
		response.WriteHeader(http.StatusNoContent)
	}), nil, nil, memberManagementTestOrigin)

	assignmentBody := `{"role_id":"reviewer","grant_reason":"approved access"}`
	assignment := httptest.NewRequest(http.MethodPost, MemberManagementBasePath+"/user_alice/role-assignments", strings.NewReader(assignmentBody))
	setMemberWriteHeaders(assignment, true)
	assignmentResponse := httptest.NewRecorder()
	handler.ServeHTTP(assignmentResponse, assignment)
	if assignmentResponse.Code != http.StatusOK {
		t.Fatalf("assignment status=%d body=%s", assignmentResponse.Code, assignmentResponse.Body.String())
	}

	revocationBody := `{"reason":"access no longer required"}`
	revocation := httptest.NewRequest(http.MethodDelete, MemberManagementBasePath+"/user_alice/role-assignments/reviewer", strings.NewReader(revocationBody))
	setMemberRoleRevocationHeaders(revocation)
	revocationResponse := httptest.NewRecorder()
	handler.ServeHTTP(revocationResponse, revocation)
	if revocationResponse.Code != http.StatusNoContent {
		t.Fatalf("revocation status=%d body=%s", revocationResponse.Code, revocationResponse.Body.String())
	}
	query, err := url.ParseQuery(queries[1])
	if err != nil {
		t.Fatal(err)
	}
	if paths[0] != "/identity/users/user_alice/role-assignments" || bodies[0] != assignmentBody ||
		paths[1] != "/identity/users/user_alice/role-assignments/reviewer" || bodies[1] != "" || query.Get("reason") != "access no longer required" {
		t.Fatalf("paths=%v queries=%v bodies=%v", paths, queries, bodies)
	}
}

func TestMemberManagementAliasProjectsAssignableRoles(t *testing.T) {
	handler := MemberManagementAlias(http.HandlerFunc(func(response http.ResponseWriter, _ *http.Request) {
		response.Header().Set("Content-Type", "application/json")
		response.Header().Set("Set-Cookie", "ambient=forbidden")
		_, _ = io.WriteString(response, `[{"id":7,"role_id":"reviewer","tenant_id":"tenant-secret","scope_type":"tenant","source_owner":"identity","key":"reviewer","label":"Reviewer","description":"Reviews changes","definition":{},"status":"active"}]`)
	}), nil, nil)
	response := httptest.NewRecorder()
	handler.ServeHTTP(response, httptest.NewRequest(http.MethodGet, MemberManagementBasePath+"/user_alice/assignable-roles", nil))
	if response.Code != http.StatusOK || response.Header().Get("Set-Cookie") != "" || strings.Contains(response.Body.String(), "tenant-secret") || strings.Contains(response.Body.String(), "tenant_id") {
		t.Fatalf("status=%d cookie=%q body=%s", response.Code, response.Header().Get("Set-Cookie"), response.Body.String())
	}
}

func TestMemberManagementAliasRejectsUnsafeInputs(t *testing.T) {
	called := false
	handler := MemberManagementAlias(http.HandlerFunc(func(http.ResponseWriter, *http.Request) { called = true }), nil, nil, memberManagementTestOrigin)
	for _, test := range []struct {
		name        string
		method      string
		path        string
		contentType string
		body        string
		status      int
	}{
		{name: "unknown tenant field", method: http.MethodPost, path: MemberManagementBasePath, contentType: "application/json", body: strings.Replace(validMemberMutationJSON, `"status":"active"`, `"status":"active","tenant_id":"tenant-b"`, 1), status: http.StatusBadRequest},
		{name: "tenant create query", method: http.MethodPost, path: MemberManagementBasePath + "?tenant_id=tenant-b", contentType: "application/json", body: validMemberMutationJSON, status: http.StatusBadRequest},
		{name: "service account confusion", method: http.MethodPost, path: MemberManagementBasePath, contentType: "application/json", body: strings.Replace(validMemberMutationJSON, `"account_type":"human"`, `"account_type":"service"`, 1), status: http.StatusBadRequest},
		{name: "stored markup", method: http.MethodPost, path: MemberManagementBasePath + "/invitations", contentType: "application/json", body: strings.Replace(validMemberMutationJSON, `"Alice Example"`, `"<script>Alice</script>"`, 1), status: http.StatusBadRequest},
		{name: "action body", method: http.MethodPost, path: MemberManagementBasePath + "/user_alice/disable", contentType: "application/json", body: `{}`, status: http.StatusBadRequest},
		{name: "unknown query", method: http.MethodGet, path: MemberManagementBasePath + "?tenant_id=tenant-b", status: http.StatusBadRequest},
		{name: "malformed query", method: http.MethodGet, path: MemberManagementBasePath + "?search=Alice;tenant_id=tenant-b", status: http.StatusBadRequest},
		{name: "delete not exposed", method: http.MethodDelete, path: MemberManagementBasePath + "/user_alice", status: http.StatusMethodNotAllowed},
		{name: "nested route", method: http.MethodGet, path: MemberManagementBasePath + "/user_alice/security", status: http.StatusNotFound},
	} {
		t.Run(test.name, func(t *testing.T) {
			request := httptest.NewRequest(test.method, test.path, strings.NewReader(test.body))
			if test.method == http.MethodPost {
				authoring := test.path == MemberManagementBasePath || test.path == MemberManagementBasePath+"/invitations"
				setMemberWriteHeaders(request, authoring)
			}
			if test.contentType != "" {
				request.Header.Set("Content-Type", test.contentType)
			}
			response := httptest.NewRecorder()
			handler.ServeHTTP(response, request)
			if response.Code != test.status {
				t.Fatalf("status=%d want=%d body=%s", response.Code, test.status, response.Body.String())
			}
		})
	}
	if called {
		t.Fatal("unsafe member request reached embedded Identity handler")
	}
}

func TestMemberManagementAliasRequiresTrustedWriteContract(t *testing.T) {
	called := false
	handler := MemberManagementAlias(http.HandlerFunc(func(http.ResponseWriter, *http.Request) { called = true }), nil, nil, memberManagementTestOrigin)
	for _, test := range []struct {
		name   string
		path   string
		body   string
		mutate func(*http.Request)
		status int
	}{
		{name: "missing origin", path: MemberManagementBasePath, body: validMemberMutationJSON, mutate: func(request *http.Request) { request.Header.Del("Origin") }, status: http.StatusForbidden},
		{name: "untrusted origin", path: MemberManagementBasePath, body: validMemberMutationJSON, mutate: func(request *http.Request) { request.Header.Set("Origin", "https://evil.example.test") }, status: http.StatusForbidden},
		{name: "ambient cookie", path: MemberManagementBasePath, body: validMemberMutationJSON, mutate: func(request *http.Request) { request.Header.Set("Cookie", "session=ambient") }, status: http.StatusBadRequest},
		{name: "ambient tenant", path: MemberManagementBasePath, body: validMemberMutationJSON, mutate: func(request *http.Request) { request.Header.Set("X-Tenant-ID", "tenant-b") }, status: http.StatusBadRequest},
		{name: "missing idempotency", path: MemberManagementBasePath, body: validMemberMutationJSON, mutate: func(request *http.Request) { request.Header.Del("Idempotency-Key") }, status: http.StatusBadRequest},
		{name: "missing builder task", path: MemberManagementBasePath, body: validMemberMutationJSON, mutate: func(request *http.Request) { request.Header.Del("Builder-Task-ID") }, status: http.StatusBadRequest},
		{name: "missing expected hash", path: MemberManagementBasePath, body: validMemberMutationJSON, mutate: func(request *http.Request) { request.Header.Del("Expected-Schema-Hash") }, status: http.StatusBadRequest},
		{name: "folded idempotency", path: MemberManagementBasePath + "/user_alice/disable", mutate: func(request *http.Request) { request.Header.Add("Idempotency-Key", "second") }, status: http.StatusBadRequest},
		{name: "authoring headers on command", path: MemberManagementBasePath + "/user_alice/disable", mutate: func(request *http.Request) { request.Header.Set("Builder-Task-ID", "member-disable.task") }, status: http.StatusBadRequest},
	} {
		t.Run(test.name, func(t *testing.T) {
			authoring := test.path == MemberManagementBasePath || test.path == MemberManagementBasePath+"/invitations"
			request := httptest.NewRequest(http.MethodPost, test.path, strings.NewReader(test.body))
			setMemberWriteHeaders(request, authoring)
			test.mutate(request)
			response := httptest.NewRecorder()
			handler.ServeHTTP(response, request)
			if response.Code != test.status {
				t.Fatalf("status=%d want=%d body=%s", response.Code, test.status, response.Body.String())
			}
		})
	}
	if called {
		t.Fatal("invalid member write contract reached embedded Identity handler")
	}
}

func TestMemberRoleMutationsRejectSmuggledAuthorityAndAmbiguousCommands(t *testing.T) {
	called := false
	handler := MemberManagementAlias(http.HandlerFunc(func(http.ResponseWriter, *http.Request) { called = true }), nil, nil, memberManagementTestOrigin)
	assignmentPath := MemberManagementBasePath + "/user_alice/role-assignments"
	revocationPath := assignmentPath + "/reviewer"
	for _, test := range []struct {
		name   string
		method string
		path   string
		body   string
		mutate func(*http.Request)
	}{
		{name: "assignment tenant smuggling", method: http.MethodPost, path: assignmentPath, body: `{"role_id":"reviewer","grant_reason":"approved access","tenant_id":"tenant-b"}`},
		{name: "assignment markup reason", method: http.MethodPost, path: assignmentPath, body: `{"role_id":"reviewer","grant_reason":"<script>approve</script>"}`},
		{name: "assignment missing expected hash", method: http.MethodPost, path: assignmentPath, body: `{"role_id":"reviewer","grant_reason":"approved access"}`, mutate: func(request *http.Request) { request.Header.Del("Expected-Schema-Hash") }},
		{name: "revocation query reason", method: http.MethodDelete, path: revocationPath + "?reason=query-leak", body: `{"reason":"access no longer required"}`},
		{name: "revocation ambient user", method: http.MethodDelete, path: revocationPath, body: `{"reason":"access no longer required"}`, mutate: func(request *http.Request) { request.Header.Set("X-User-ID", "admin") }},
		{name: "revocation authoring header", method: http.MethodDelete, path: revocationPath, body: `{"reason":"access no longer required"}`, mutate: func(request *http.Request) { request.Header.Set("Builder-Task-ID", "smuggled") }},
		{name: "revocation duplicate idempotency", method: http.MethodDelete, path: revocationPath, body: `{"reason":"access no longer required"}`, mutate: func(request *http.Request) { request.Header.Add("Idempotency-Key", "second") }},
		{name: "revocation markup reason", method: http.MethodDelete, path: revocationPath, body: `{"reason":"<b>remove</b>"}`},
	} {
		t.Run(test.name, func(t *testing.T) {
			request := httptest.NewRequest(test.method, test.path, strings.NewReader(test.body))
			if test.method == http.MethodPost {
				setMemberWriteHeaders(request, true)
			} else {
				setMemberRoleRevocationHeaders(request)
			}
			if test.mutate != nil {
				test.mutate(request)
			}
			response := httptest.NewRecorder()
			handler.ServeHTTP(response, request)
			if response.Code != http.StatusBadRequest {
				t.Fatalf("status=%d body=%s", response.Code, response.Body.String())
			}
		})
	}
	if called {
		t.Fatal("invalid member role mutation reached embedded Identity handler")
	}
}

func setMemberWriteHeaders(request *http.Request, authoring bool) {
	request.Header.Set("Origin", memberManagementTestOrigin)
	request.Header.Set("Idempotency-Key", "member-operation")
	if authoring {
		request.Header.Set("Content-Type", "application/json")
		request.Header.Set("Builder-Task-ID", "member-create.member-operation")
		request.Header.Set("Expected-Schema-Hash", "empty")
	}
}

func setMemberRoleRevocationHeaders(request *http.Request) {
	request.Header.Set("Origin", memberManagementTestOrigin)
	request.Header.Set("Content-Type", "application/json")
	request.Header.Set("Idempotency-Key", "member-role-revoke")
}

func setMemberScopeContextPreviewHeaders(request *http.Request) {
	request.Header.Set("Origin", memberManagementTestOrigin)
	request.Header.Set("Content-Type", "application/json")
}

func setMemberScopeContextWriteHeaders(request *http.Request) {
	request.Header.Set("Origin", memberManagementTestOrigin)
	request.Header.Set("Content-Type", "application/json")
	request.Header.Set("Idempotency-Key", "member-scope-context-update")
	request.Header.Set("Builder-Task-ID", "member-scope-context.member-scope-context-update")
	request.Header.Set("Expected-Schema-Hash", strings.Repeat("a", 64))
}

const memberManagementTestOrigin = "https://console.example.test"
const validMemberMutationJSON = `{"user_id":"user_alice","name":"Alice Example","email":"alice@example.com","account_type":"human","locale":"en-US","org_id":"orgunit_engineering","worker_no":"E001","worker_type":"employee","status":"active"}`

func TestMemberAccessUsesAssignableRoleKeys(t *testing.T) {
	handler := MemberManagementAlias(http.HandlerFunc(func(w http.ResponseWriter, _ *http.Request) {
		_ = json.NewEncoder(w).Encode(map[string]any{"user_id": "user_alice", "known": true, "role_keys": []string{"praxis_developer", "praxis_t_" + strings.Repeat("a", 64) + "_qa_e2e_auditor"}, "permissions": []any{}})
	}), nil, nil)
	response := httptest.NewRecorder()
	handler.ServeHTTP(response, httptest.NewRequest(http.MethodGet, MemberManagementBasePath+"/user_alice/effective-access", nil))
	var access struct {
		Roles []string `json:"roles"`
	}
	if response.Code != http.StatusOK || json.Unmarshal(response.Body.Bytes(), &access) != nil || strings.Join(access.Roles, ",") != "praxis_developer,qa_e2e_auditor" {
		t.Fatalf("unexpected role projection: %d %s", response.Code, response.Body.String())
	}
}
