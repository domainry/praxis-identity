package identitymodule

import (
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
)

func TestOrganizationUnitManagementAliasNarrowsAndForwardsRoutes(t *testing.T) {
	var path, authorization, expectedHash string
	next := http.HandlerFunc(func(response http.ResponseWriter, request *http.Request) {
		path = request.URL.Path
		authorization = request.Header.Get("Authorization")
		expectedHash = request.Header.Get("Expected-Schema-Hash")
		response.WriteHeader(http.StatusNoContent)
	})
	handler := OrganizationUnitManagementAlias(next)
	request := httptest.NewRequest(http.MethodPatch, OrganizationUnitManagementBasePath+"orgunit_engineering", strings.NewReader(validOrganizationUnitMutationJSON))
	request.Header.Set("Content-Type", "application/json")
	request.Header.Set("Authorization", "Bearer target-audience-token")
	request.Header.Set("Expected-Schema-Hash", "resource-hash")
	response := httptest.NewRecorder()
	handler.ServeHTTP(response, request)
	if response.Code != http.StatusNoContent || path != "/identity/organization-units/orgunit_engineering" ||
		authorization != "Bearer target-audience-token" || expectedHash != "resource-hash" {
		t.Fatalf("status=%d path=%q authorization=%q expected_hash=%q", response.Code, path, authorization, expectedHash)
	}
}

func TestOrganizationUnitManagementAliasRejectsUnsafeMutationBodies(t *testing.T) {
	called := false
	handler := OrganizationUnitManagementAlias(http.HandlerFunc(func(http.ResponseWriter, *http.Request) { called = true }))
	for _, test := range []struct {
		name        string
		contentType string
		body        string
		status      int
	}{
		{name: "wrong content type", contentType: "text/plain", body: validOrganizationUnitMutationJSON, status: http.StatusUnsupportedMediaType},
		{name: "stored markup", contentType: "application/json", body: strings.Replace(validOrganizationUnitMutationJSON, `"Engineering"`, `"<script>Engineering</script>"`, 1), status: http.StatusBadRequest},
		{name: "duplicate field", contentType: "application/json", body: strings.Replace(validOrganizationUnitMutationJSON, `"code":"ENG"`, `"code":"ENG","code":"OTHER"`, 1), status: http.StatusBadRequest},
		{name: "path body mismatch", contentType: "application/json", body: strings.Replace(validOrganizationUnitMutationJSON, "orgunit_engineering", "orgunit_finance", 1), status: http.StatusBadRequest},
	} {
		t.Run(test.name, func(t *testing.T) {
			request := httptest.NewRequest(http.MethodPatch, OrganizationUnitManagementBasePath+"orgunit_engineering", strings.NewReader(test.body))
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

func TestOrganizationUnitManagementAliasRejectsBroaderIdentitySurface(t *testing.T) {
	called := false
	handler := OrganizationUnitManagementAlias(http.HandlerFunc(func(http.ResponseWriter, *http.Request) { called = true }))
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

const validOrganizationUnitMutationJSON = `{"id":7,"organization_unit_id":"orgunit_engineering","code":"ENG","name":"Engineering","node_type":"department","parent_id":"orgunit_company","path":"/orgunit_company/orgunit_engineering","ancestor_ids":["orgunit_company"],"depth":1,"sort_order":100,"status":"active"}`
