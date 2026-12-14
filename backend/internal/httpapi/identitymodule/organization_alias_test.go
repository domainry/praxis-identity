package identitymodule

import (
	"encoding/json"
	"io"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
)

const organizationManagementTestOrigin = "https://console.example.test"

func TestOrganizationUnitManagementAliasNarrowsAndForwardsUpdate(t *testing.T) {
	var path, authorization, expectedHash string
	var mutation organizationUnitMutation
	next := http.HandlerFunc(func(response http.ResponseWriter, request *http.Request) {
		path = request.URL.Path
		authorization = request.Header.Get("Authorization")
		expectedHash = request.Header.Get("Expected-Schema-Hash")
		if err := json.NewDecoder(request.Body).Decode(&mutation); err != nil {
			t.Fatalf("decode forwarded mutation: %v", err)
		}
		response.WriteHeader(http.StatusNoContent)
	})
	handler := OrganizationUnitManagementAlias(next, organizationManagementTestOrigin)
	request := httptest.NewRequest(http.MethodPatch, OrganizationUnitManagementBasePath+"orgunit_engineering", strings.NewReader(validOrganizationUnitUpdateJSON))
	setOrganizationWriteHeaders(request, false)
	request.Header.Set("Authorization", "Bearer target-audience-token")
	response := httptest.NewRecorder()
	handler.ServeHTTP(response, request)
	if response.Code != http.StatusNoContent || path != "/identity/organization-units/orgunit_engineering" ||
		authorization != "Bearer target-audience-token" || expectedHash != strings.Repeat("a", 64) {
		t.Fatalf("status=%d path=%q authorization=%q expected_hash=%q", response.Code, path, authorization, expectedHash)
	}
	if mutation.OrganizationUnitID != "orgunit_engineering" || mutation.ID != 0 || mutation.Path != "" || mutation.Depth != 0 ||
		len(mutation.AncestorIDs) != 0 || mutation.Code != "ENG" || mutation.Status != "disabled" {
		t.Fatalf("forwarded mutation was not server-owned: %+v", mutation)
	}
}

func TestOrganizationUnitManagementAliasKeepsCreateIDButOwnsDerivedFields(t *testing.T) {
	var mutation organizationUnitMutation
	handler := OrganizationUnitManagementAlias(http.HandlerFunc(func(response http.ResponseWriter, request *http.Request) {
		if err := json.NewDecoder(request.Body).Decode(&mutation); err != nil {
			t.Fatalf("decode forwarded mutation: %v", err)
		}
		response.WriteHeader(http.StatusCreated)
	}), organizationManagementTestOrigin)
	request := httptest.NewRequest(http.MethodPost, OrganizationUnitManagementBasePath, strings.NewReader(validOrganizationUnitCreateJSON))
	setOrganizationWriteHeaders(request, true)
	response := httptest.NewRecorder()
	handler.ServeHTTP(response, request)
	if response.Code != http.StatusCreated {
		t.Fatalf("status=%d body=%s", response.Code, response.Body.String())
	}
	if mutation.OrganizationUnitID != "orgunit_0123456789abcdef0123456789abcdef" || mutation.Status != "active" ||
		mutation.Path != "" || mutation.Depth != 0 || len(mutation.AncestorIDs) != 0 {
		t.Fatalf("create mutation was not normalized: %+v", mutation)
	}
}

func TestOrganizationUnitManagementAliasRejectsUnsafeMutationBodies(t *testing.T) {
	called := false
	handler := OrganizationUnitManagementAlias(http.HandlerFunc(func(http.ResponseWriter, *http.Request) { called = true }), organizationManagementTestOrigin)
	for _, test := range []struct {
		name        string
		contentType string
		body        string
		status      int
	}{
		{name: "wrong content type", contentType: "text/plain", body: validOrganizationUnitUpdateJSON, status: http.StatusUnsupportedMediaType},
		{name: "stored markup", contentType: "application/json", body: strings.Replace(validOrganizationUnitUpdateJSON, `"Engineering"`, `"<script>Engineering</script>"`, 1), status: http.StatusBadRequest},
		{name: "duplicate field", contentType: "application/json", body: strings.Replace(validOrganizationUnitUpdateJSON, `"code":"ENG"`, `"code":"ENG","code":"OTHER"`, 1), status: http.StatusBadRequest},
		{name: "client supplied id", contentType: "application/json", body: strings.Replace(validOrganizationUnitUpdateJSON, `{"code"`, `{"organization_unit_id":"orgunit_finance","code"`, 1), status: http.StatusBadRequest},
		{name: "client supplied hierarchy", contentType: "application/json", body: strings.Replace(validOrganizationUnitUpdateJSON, `{"code"`, `{"path":"/forged","code"`, 1), status: http.StatusBadRequest},
	} {
		t.Run(test.name, func(t *testing.T) {
			request := httptest.NewRequest(http.MethodPatch, OrganizationUnitManagementBasePath+"orgunit_engineering", strings.NewReader(test.body))
			setOrganizationWriteHeaders(request, false)
			request.Header.Set("Content-Type", test.contentType)
			response := httptest.NewRecorder()
			handler.ServeHTTP(response, request)
			if response.Code != test.status {
				t.Fatalf("status=%d want=%d body=%s", response.Code, test.status, response.Body.String())
			}
		})
	}
	if called {
		t.Fatal("unsafe organization mutation reached embedded Identity handler")
	}
}

func TestOrganizationUnitManagementAliasRequiresTrustedBrowserWriteContract(t *testing.T) {
	called := false
	handler := OrganizationUnitManagementAlias(http.HandlerFunc(func(http.ResponseWriter, *http.Request) { called = true }), organizationManagementTestOrigin)
	for _, test := range []struct {
		name   string
		mutate func(*http.Request)
		status int
	}{
		{name: "missing origin", mutate: func(request *http.Request) { request.Header.Del("Origin") }, status: http.StatusForbidden},
		{name: "untrusted origin", mutate: func(request *http.Request) { request.Header.Set("Origin", "https://evil.example.test") }, status: http.StatusForbidden},
		{name: "ambient cookie", mutate: func(request *http.Request) { request.Header.Set("Cookie", "session=ambient") }, status: http.StatusBadRequest},
		{name: "ambient tenant", mutate: func(request *http.Request) { request.Header.Set("X-Tenant-ID", "tenant-b") }, status: http.StatusBadRequest},
		{name: "missing builder task", mutate: func(request *http.Request) { request.Header.Del("Builder-Task-ID") }, status: http.StatusBadRequest},
		{name: "missing idempotency key", mutate: func(request *http.Request) { request.Header.Del("Idempotency-Key") }, status: http.StatusBadRequest},
		{name: "missing resource hash", mutate: func(request *http.Request) { request.Header.Del("Expected-Schema-Hash") }, status: http.StatusBadRequest},
		{name: "folded idempotency key", mutate: func(request *http.Request) { request.Header.Add("Idempotency-Key", "second") }, status: http.StatusBadRequest},
	} {
		t.Run(test.name, func(t *testing.T) {
			request := httptest.NewRequest(http.MethodPatch, OrganizationUnitManagementBasePath+"orgunit_engineering", strings.NewReader(validOrganizationUnitUpdateJSON))
			setOrganizationWriteHeaders(request, false)
			test.mutate(request)
			response := httptest.NewRecorder()
			handler.ServeHTTP(response, request)
			if response.Code != test.status {
				t.Fatalf("status=%d want=%d body=%s", response.Code, test.status, response.Body.String())
			}
		})
	}
	if called {
		t.Fatal("write contract bypass reached embedded Identity handler")
	}
}

func TestOrganizationUnitManagementAliasRejectsBroaderIdentitySurface(t *testing.T) {
	called := false
	handler := OrganizationUnitManagementAlias(http.HandlerFunc(func(http.ResponseWriter, *http.Request) { called = true }), organizationManagementTestOrigin)
	for _, test := range []struct {
		method string
		path   string
		status int
	}{
		{method: http.MethodDelete, path: OrganizationUnitManagementBasePath + "orgunit_engineering", status: http.StatusMethodNotAllowed},
		{method: http.MethodPost, path: OrganizationUnitManagementBasePath + "orgunit_engineering", status: http.StatusMethodNotAllowed},
		{method: http.MethodPatch, path: OrganizationUnitManagementBasePath, status: http.StatusMethodNotAllowed},
		{method: http.MethodGet, path: OrganizationUnitManagementBasePath + "orgunit_engineering/roles", status: http.StatusNotFound},
		{method: http.MethodGet, path: "/identity/users", status: http.StatusNotFound},
		{method: http.MethodGet, path: OrganizationUnitManagementBasePath + "?tenant_id=tenant-b", status: http.StatusBadRequest},
	} {
		response := httptest.NewRecorder()
		handler.ServeHTTP(response, httptest.NewRequest(test.method, test.path, nil))
		if response.Code != test.status {
			t.Fatalf("%s %s status=%d want=%d", test.method, test.path, response.Code, test.status)
		}
	}
	if called {
		t.Fatal("rejected alias request reached embedded Identity handler")
	}
}

func TestOrganizationUnitManagementAliasForwardsOnlyBoundedListQuery(t *testing.T) {
	forwarded := ""
	handler := OrganizationUnitManagementAlias(http.HandlerFunc(func(response http.ResponseWriter, request *http.Request) {
		forwarded = request.URL.RawQuery
		response.WriteHeader(http.StatusNoContent)
	}), organizationManagementTestOrigin)
	valid := "page_size=50&after_id=25&search=Engineering&filters=%7B%22status%22%3A%22active%22%7D"
	response := httptest.NewRecorder()
	handler.ServeHTTP(response, httptest.NewRequest(http.MethodGet, OrganizationUnitManagementBasePath+"?"+valid, nil))
	if response.Code != http.StatusNoContent || forwarded != valid {
		t.Fatalf("status=%d forwarded=%q", response.Code, forwarded)
	}
	for _, query := range []string{
		"tenant_id=tenant-b", "page_size=201", "page_size=20&page_size=30", "after_id=-1",
		"search=%3Cscript%3E", "filters=%7B%22status%22%3A%22active%22%2C%22status%22%3A%22disabled%22%7D",
		"filters=%7B%22tenant_id%22%3A%22tenant-b%22%7D",
	} {
		forwarded = ""
		response = httptest.NewRecorder()
		handler.ServeHTTP(response, httptest.NewRequest(http.MethodGet, OrganizationUnitManagementBasePath+"?"+query, nil))
		if response.Code != http.StatusBadRequest || forwarded != "" {
			t.Fatalf("query=%q status=%d forwarded=%q", query, response.Code, forwarded)
		}
	}
}

func TestOrganizationUnitManagementAliasRejectsOversizedBodyBeforeForwarding(t *testing.T) {
	handler := OrganizationUnitManagementAlias(http.HandlerFunc(func(http.ResponseWriter, *http.Request) {
		t.Fatal("oversized body reached embedded Identity handler")
	}), organizationManagementTestOrigin)
	request := httptest.NewRequest(http.MethodPost, OrganizationUnitManagementBasePath, io.LimitReader(strings.NewReader(strings.Repeat("x", 20<<10)), 20<<10))
	request.ContentLength = 20 << 10
	setOrganizationWriteHeaders(request, true)
	response := httptest.NewRecorder()
	handler.ServeHTTP(response, request)
	if response.Code != http.StatusRequestEntityTooLarge {
		t.Fatalf("status=%d body=%s", response.Code, response.Body.String())
	}
}

func setOrganizationWriteHeaders(request *http.Request, create bool) {
	request.Header.Set("Origin", organizationManagementTestOrigin)
	request.Header.Set("Content-Type", "application/json")
	request.Header.Set("Builder-Task-ID", "organization-unit.operation")
	request.Header.Set("Idempotency-Key", "organization-unit-operation")
	if create {
		request.Header.Set("Expected-Schema-Hash", "empty")
	} else {
		request.Header.Set("Expected-Schema-Hash", strings.Repeat("a", 64))
	}
}

const validOrganizationUnitCreateJSON = `{"organization_unit_id":"orgunit_0123456789abcdef0123456789abcdef","code":"ENG","name":"Engineering","node_type":"department","parent_id":"orgunit_company","sort_order":100}`
const validOrganizationUnitUpdateJSON = `{"code":"ENG","name":"Engineering","node_type":"department","parent_id":"orgunit_company","sort_order":100,"status":"disabled"}`
