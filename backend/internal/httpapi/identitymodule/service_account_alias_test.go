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

func TestServiceAccountAliasForcesOneNonHumanType(t *testing.T) {
	var path, rawQuery string
	handler := ServiceAccountManagementAlias(http.HandlerFunc(func(response http.ResponseWriter, request *http.Request) {
		path, rawQuery = request.URL.Path, request.URL.RawQuery
		response.Header().Set("Content-Type", "application/json")
		_, _ = io.WriteString(response, `{"items":[],"page_size":25,"total":0,"has_next":false}`)
	}))
	request := httptest.NewRequest(http.MethodGet, ServiceAccountManagementBasePath+"?type=automation&status=active&limit=25&search=build", nil)
	response := httptest.NewRecorder()
	handler.ServeHTTP(response, request)
	if response.Code != http.StatusOK || path != "/identity/users/search" {
		t.Fatalf("status=%d path=%q", response.Code, path)
	}
	query, err := url.ParseQuery(rawQuery)
	if err != nil {
		t.Fatal(err)
	}
	var filters map[string]string
	if err := json.Unmarshal([]byte(query.Get("filters")), &filters); err != nil {
		t.Fatal(err)
	}
	if filters["account_type"] != "automation" || filters["status"] != "active" || query.Has("tenant_id") || query.Get("search_fields") != "name,email,worker_no" {
		t.Fatalf("query=%v filters=%v", query, filters)
	}
}

func TestServiceAccountAliasProjectsAccountSecretsAndCookies(t *testing.T) {
	handler := ServiceAccountManagementAlias(http.HandlerFunc(func(response http.ResponseWriter, request *http.Request) {
		response.Header().Set("Content-Type", "application/json")
		response.Header().Add("Set-Cookie", "unsafe=secret")
		response.WriteHeader(http.StatusCreated)
		_, _ = io.WriteString(response, `{"id":1,"user_id":"svc_build","name":"Build","email":"build@example.com","account_type":"service","reporting_path":"/","status":"active","version":1,"created_at":"2026-12-10T00:00:00Z","updated_at":"2026-12-10T00:00:00Z","tenant_id":"tenant-secret","initial_password":"must-not-leak","must_change_password":false,"token":"must-not-leak"}`)
	}))
	request := httptest.NewRequest(http.MethodPost, ServiceAccountManagementBasePath, strings.NewReader(validServiceAccountMutationJSON))
	request.Header.Set("Content-Type", "application/json")
	request.Header.Set("Builder-Task-ID", "praxis-identity.service-create-1")
	request.Header.Set("Idempotency-Key", "service-create-1")
	request.Header.Set("Expected-Schema-Hash", "empty")
	response := httptest.NewRecorder()
	handler.ServeHTTP(response, request)
	if response.Code != http.StatusCreated || response.Header().Get("Set-Cookie") != "" {
		t.Fatalf("status=%d set-cookie=%q", response.Code, response.Header().Get("Set-Cookie"))
	}
	for _, forbidden := range []string{"tenant_id", "initial_password", "must_change_password", "must-not-leak", `"token"`} {
		if strings.Contains(response.Body.String(), forbidden) {
			t.Fatalf("response leaked %q: %s", forbidden, response.Body.String())
		}
	}
}

func TestServiceAccountAliasDoesNotExposeStaticCredentials(t *testing.T) {
	called := false
	handler := ServiceAccountManagementAlias(http.HandlerFunc(func(http.ResponseWriter, *http.Request) { called = true }))
	for _, request := range []*http.Request{
		httptest.NewRequest(http.MethodGet, ServiceAccountManagementBasePath+"/svc_build/credentials", nil),
		httptest.NewRequest(http.MethodPost, ServiceAccountManagementBasePath+"/svc_build/credentials", strings.NewReader(`{}`)),
		httptest.NewRequest(http.MethodPost, ServiceAccountManagementBasePath+"/svc_build/credentials/credential-1/rotate", nil),
		httptest.NewRequest(http.MethodDelete, ServiceAccountManagementBasePath+"/svc_build/credentials/credential-1", nil),
	} {
		response := httptest.NewRecorder()
		handler.ServeHTTP(response, request)
		if response.Code != http.StatusNotFound {
			t.Fatalf("%s %s status=%d", request.Method, request.URL.Path, response.Code)
		}
	}
	if called {
		t.Fatal("static credential request reached embedded Identity")
	}
}

func TestServiceAccountAliasNormalizesEmptyEffectiveAccessCollections(t *testing.T) {
	handler := ServiceAccountManagementAlias(http.HandlerFunc(func(response http.ResponseWriter, request *http.Request) {
		response.Header().Set("Content-Type", "application/json")
		if request.URL.Path == "/identity/users/svc_build" {
			_, _ = io.WriteString(response, `{"id":1,"user_id":"svc_build","name":"Build","email":"build@example.com","account_type":"service","reporting_path":"/","status":"active","version":1,"created_at":"2026-12-10T00:00:00Z","updated_at":"2026-12-10T00:00:00Z"}`)
			return
		}
		_, _ = io.WriteString(response, `{"user_id":"svc_build","known":true,"role_keys":null,"permissions":null,"data_access":null,"field_access":null}`)
	}))
	request := httptest.NewRequest(http.MethodGet, ServiceAccountManagementBasePath+"/svc_build/effective-access", nil)
	response := httptest.NewRecorder()
	handler.ServeHTTP(response, request)
	if response.Code != http.StatusOK || response.Body.String() != `{"data_access":[],"field_access":[],"known":true,"permissions":[],"role_keys":[],"user_id":"svc_build"}` {
		t.Fatalf("status=%d body=%s", response.Code, response.Body.String())
	}
}

func TestWorkloadIdentityOnlyBlocksEmbeddedStaticCredentialRoutes(t *testing.T) {
	called := false
	handler := WorkloadIdentityOnly(http.HandlerFunc(func(response http.ResponseWriter, _ *http.Request) {
		called = true
		response.WriteHeader(http.StatusNoContent)
	}))
	for _, path := range []string{
		"/identity/service-accounts/svc_build/credentials",
		"/identity/service-accounts/svc_build/credentials/credential-1",
		"/identity/service-accounts/svc_build/credentials/credential-1/rotate",
		"/identity/application-service/token",
		"/identity/application-service/verify",
		"/scim/v2/Users",
	} {
		response := httptest.NewRecorder()
		handler.ServeHTTP(response, httptest.NewRequest(http.MethodPost, path, nil))
		if response.Code != http.StatusNotFound {
			t.Fatalf("%s status=%d", path, response.Code)
		}
	}
	if called {
		t.Fatal("embedded static credential request reached Domainry Identity")
	}

	response := httptest.NewRecorder()
	handler.ServeHTTP(response, httptest.NewRequest(http.MethodGet, "/identity/users/svc_build", nil))
	if response.Code != http.StatusNoContent || !called {
		t.Fatalf("non-credential status=%d called=%v", response.Code, called)
	}
}

func TestServiceAccountAliasRejectsTenantAndScopeConfusion(t *testing.T) {
	called := false
	handler := ServiceAccountManagementAlias(http.HandlerFunc(func(http.ResponseWriter, *http.Request) { called = true }))
	credential := `{"application_key":"svc_build","label":"CI","audiences":["*"],"grants":[{"resource":"code.run","action":"execute"}],"expires_at":"2027-01-01T00:00:00Z"}`
	for _, test := range []struct {
		method, path, body, contentType string
	}{
		{http.MethodGet, ServiceAccountManagementBasePath + "?type=service&tenant_id=tenant-b", "", ""},
		{http.MethodGet, ServiceAccountManagementBasePath + "?type=human", "", ""},
		{http.MethodPost, ServiceAccountManagementBasePath, strings.Replace(validServiceAccountMutationJSON, `"status":"active"`, `"status":"active","tenant_id":"tenant-b"`, 1), "application/json"},
		{http.MethodPost, ServiceAccountManagementBasePath, strings.Replace(validServiceAccountMutationJSON, `"account_type":"service"`, `"account_type":"human"`, 1), "application/json"},
		{http.MethodPost, ServiceAccountManagementBasePath, strings.Replace(validServiceAccountMutationJSON, `"Build Agent"`, `<script>agent</script>`, 1), "application/json"},
		{http.MethodPost, ServiceAccountManagementBasePath + "/svc_build/credentials", credential, "application/json"},
		{http.MethodPost, ServiceAccountManagementBasePath + "/svc_build/disable", `{}`, "application/json"},
	} {
		request := httptest.NewRequest(test.method, test.path, strings.NewReader(test.body))
		if test.contentType != "" {
			request.Header.Set("Content-Type", test.contentType)
		}
		request.Header.Set("Idempotency-Key", "test-operation-1")
		response := httptest.NewRecorder()
		handler.ServeHTTP(response, request)
		if response.Code < 400 {
			t.Fatalf("%s %s status=%d body=%s", test.method, test.path, response.Code, response.Body.String())
		}
	}
	if called {
		t.Fatal("unsafe service account request reached Identity")
	}
}

func TestServiceAccountAliasRejectsHumanOwnerBeforeMutation(t *testing.T) {
	mutationReached := false
	handler := ServiceAccountManagementAlias(http.HandlerFunc(func(response http.ResponseWriter, request *http.Request) {
		response.Header().Set("Content-Type", "application/json")
		if request.Method == http.MethodGet && request.URL.Path == "/identity/users/user_human" {
			_, _ = io.WriteString(response, `{"id":1,"user_id":"user_human","name":"Human","email":"human@example.com","account_type":"human","reporting_path":"/","status":"active","version":1,"created_at":"2026-12-10T00:00:00Z","updated_at":"2026-12-10T00:00:00Z"}`)
			return
		}
		mutationReached = true
		response.WriteHeader(http.StatusNoContent)
	}))
	request := httptest.NewRequest(http.MethodPost, ServiceAccountManagementBasePath+"/user_human/disable", nil)
	request.Header.Set("Idempotency-Key", "disable-human-1")
	response := httptest.NewRecorder()
	handler.ServeHTTP(response, request)
	if response.Code != http.StatusNotFound || mutationReached {
		t.Fatalf("status=%d mutationReached=%v body=%s", response.Code, mutationReached, response.Body.String())
	}
}

const validServiceAccountMutationJSON = `{"user_id":"svc_build","name":"Build Agent","email":"build@example.com","account_type":"service","org_id":"orgunit_engineering","status":"active"}`
