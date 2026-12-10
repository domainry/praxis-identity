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

func TestMemberManagementAliasForcesHumanSearchScope(t *testing.T) {
	var path, rawQuery, authorization string
	handler := MemberManagementAlias(http.HandlerFunc(func(response http.ResponseWriter, request *http.Request) {
		path, rawQuery, authorization = request.URL.Path, request.URL.RawQuery, request.Header.Get("Authorization")
		response.WriteHeader(http.StatusNoContent)
	}))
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
	}))
	request := httptest.NewRequest(http.MethodPost, MemberManagementBasePath, strings.NewReader(validMemberMutationJSON))
	request.Header.Set("Content-Type", "application/json")
	response := httptest.NewRecorder()
	handler.ServeHTTP(response, request)
	if response.Code != http.StatusCreated || path != "/identity/users" || body != validMemberMutationJSON {
		t.Fatalf("status=%d path=%q body=%q", response.Code, path, body)
	}
}

func TestMemberManagementAliasRejectsUnsafeInputs(t *testing.T) {
	called := false
	handler := MemberManagementAlias(http.HandlerFunc(func(http.ResponseWriter, *http.Request) { called = true }))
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

const validMemberMutationJSON = `{"user_id":"user_alice","name":"Alice Example","email":"alice@example.com","account_type":"human","locale":"en-US","org_id":"orgunit_engineering","worker_no":"E001","worker_type":"employee","status":"active"}`
