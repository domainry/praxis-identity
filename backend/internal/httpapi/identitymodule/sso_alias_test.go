package identitymodule

import (
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
)

const validSSOProviderMutationJSON = `{"expected_revision":1,"label":"Corporate OIDC","type":"oidc","issuer":"https://id.acme.com","auth_url":"https://id.acme.com/oauth2/authorize","token_url":"https://id.acme.com/oauth2/token","userinfo_url":"https://id.acme.com/oauth2/userinfo","client_id":"praxis-console","client_secret":"replacement-secret","redirect_url":"https://console.acme.com/api/auth/providers/corp_oidc/callback","scope":"openid profile email","auto_create_users":true,"default_role_key":"engineer","role_mappings":[{"claim":"groups","match":"engineering","role_key":"engineer"}]}`

func TestSSOManagementAliasNarrowsAndForwardsRoutes(t *testing.T) {
	var method, path string
	next := http.HandlerFunc(func(response http.ResponseWriter, request *http.Request) {
		method, path = request.Method, request.URL.Path
		response.WriteHeader(http.StatusBadRequest)
		_, _ = response.Write([]byte(`{"code":"auth.permission_denied"}`))
	})
	handler := SSOManagementAlias(next, []string{"https://console.acme.com"})
	for _, test := range []struct {
		method, source, target, body string
		mutation                     bool
	}{
		{method: http.MethodGet, source: SSOManagementBasePath + "/providers", target: "/identity/auth-providers"},
		{method: http.MethodGet, source: SSOManagementBasePath + "/providers/corp_oidc/setup-check", target: "/auth/providers/corp_oidc/setup-check"},
		{method: http.MethodPut, source: SSOManagementBasePath + "/providers/corp_oidc", target: "/auth/providers/corp_oidc/setup", body: validSSOProviderMutationJSON, mutation: true},
		{method: http.MethodGet, source: SSOManagementBasePath + "/login-policy", target: "/identity/login-policy"},
		{method: http.MethodPut, source: SSOManagementBasePath + "/login-policy", target: "/identity/login-policy", body: `{"local_password_enabled":true,"require_mfa_when_enrolled":true,"expected_revision":2}`, mutation: true},
		{method: http.MethodGet, source: SSOManagementBasePath + "/domains", target: "/identity/enterprise-domains"},
		{method: http.MethodPost, source: SSOManagementBasePath + "/domains", target: "/identity/enterprise-domains", body: `{"domain":"acme.com"}`, mutation: true},
		{method: http.MethodPost, source: SSOManagementBasePath + "/domains/domain_acme/verify", target: "/identity/enterprise-domains/domain_acme/verify", body: `{"expected_revision":1}`, mutation: true},
	} {
		t.Run(test.method+test.source, func(t *testing.T) {
			request := httptest.NewRequest(test.method, test.source, strings.NewReader(test.body))
			if test.body != "" {
				request.Header.Set("Content-Type", "application/json")
			}
			if test.mutation {
				request.Header.Set("Origin", "https://console.acme.com")
				request.Header.Set("Idempotency-Key", "sso-operation-1")
			}
			response := httptest.NewRecorder()
			handler.ServeHTTP(response, request)
			if response.Code != http.StatusBadRequest || method != test.method || path != test.target {
				t.Fatalf("status=%d method=%q path=%q", response.Code, method, path)
			}
		})
	}
}

func TestSSOManagementAliasProjectsProviderDetailsAndKeepsOnlyRecognizedErrorCodes(t *testing.T) {
	owner := http.HandlerFunc(func(response http.ResponseWriter, request *http.Request) {
		switch request.URL.Path {
		case "/identity/auth-providers":
			_, _ = response.Write([]byte(`[{"key":"local","label":"Password","type":"password","enabled":true},{"key":"corp","label":"Corporate","type":"oidc","enabled":false,"revision":1,"client_secret":"secret-sentinel","role_mappings":[{"Claim":"groups","Match":"admin","RoleKey":"reviewer","token":"token-sentinel"}]}]`))
		case "/auth/providers/corp/setup-check":
			_, _ = response.Write([]byte(`{"provider":"corp","status":"configured","enabled":true,"checks":[],"next_steps":[],"remote_check":{"provider_message":"provider-sentinel"},"token":"token-sentinel"}`))
		default:
			response.Header().Set("Operation-ID", "op-verification")
			response.Header().Set("Idempotency-Replayed", "true")
			response.Header().Set("Set-Cookie", "owner_cookie=discard")
			response.WriteHeader(http.StatusServiceUnavailable)
			_, _ = response.Write([]byte(`{"code":"auth.enterprise_domain_dns_lookup_failed","message":"resolver-sentinel","params":{"token":"token-sentinel"}}`))
		}
	})
	handler := SSOManagementAlias(owner, []string{"https://console.acme.com"})
	for _, tc := range []struct {
		method, path, body, wantBody string
		wantStatus                   int
	}{
		{http.MethodGet, "/providers", "", `"role_mappings":[{"claim":"groups","match":"admin","role_key":"reviewer"}]`, http.StatusOK},
		{http.MethodGet, "/providers/corp/setup-check", "", `"status":"configured"`, http.StatusOK},
		{http.MethodPost, "/domains/domain-1/verify", `{"expected_revision":1}`, `"code":"auth.enterprise_domain_dns_lookup_failed"`, http.StatusServiceUnavailable},
	} {
		t.Run(tc.path, func(t *testing.T) {
			request := httptest.NewRequest(tc.method, SSOManagementBasePath+tc.path, strings.NewReader(tc.body))
			if tc.body != "" {
				request.Header.Set("Content-Type", "application/json")
				request.Header.Set("Origin", "https://console.acme.com")
				request.Header.Set("Idempotency-Key", "domain-verification")
			}
			response := httptest.NewRecorder()
			handler.ServeHTTP(response, request)
			if response.Code != tc.wantStatus || !strings.Contains(response.Body.String(), tc.wantBody) ||
				strings.Contains(response.Body.String(), "-sentinel") || strings.Contains(response.Body.String(), `"key":"local"`) {
				t.Fatalf("unexpected projected response status=%d", response.Code)
			}
			if tc.body != "" && (response.Header().Get("Operation-ID") != "op-verification" ||
				response.Header().Get("Idempotency-Replayed") != "true" || response.Header().Get("Set-Cookie") != "") {
				t.Fatal("unexpected verification response headers")
			}
		})
	}
}

func TestSSOManagementAliasRejectsUnsafeRequests(t *testing.T) {
	called := false
	handler := SSOManagementAlias(http.HandlerFunc(func(http.ResponseWriter, *http.Request) { called = true }), []string{"https://console.acme.com"})
	for _, test := range []struct {
		name, method, path, body, contentType, idempotency string
		status                                             int
	}{
		{name: "wrong method", method: http.MethodDelete, path: SSOManagementBasePath + "/providers/corp_oidc", status: http.StatusMethodNotAllowed},
		{name: "missing idempotency", method: http.MethodPut, path: SSOManagementBasePath + "/providers/corp_oidc", body: validSSOProviderMutationJSON, contentType: "application/json", status: http.StatusBadRequest},
		{name: "markup label", method: http.MethodPut, path: SSOManagementBasePath + "/providers/corp_oidc", body: strings.Replace(validSSOProviderMutationJSON, "Corporate OIDC", "<script>OIDC</script>", 1), contentType: "application/json", idempotency: "sso-operation-1", status: http.StatusBadRequest},
		{name: "metadata endpoint", method: http.MethodPut, path: SSOManagementBasePath + "/providers/corp_oidc", body: strings.Replace(validSSOProviderMutationJSON, "https://id.acme.com/oauth2/token", "https://169.254.169.254/token", 1), contentType: "application/json", idempotency: "sso-operation-1", status: http.StatusBadRequest},
		{name: "untrusted callback", method: http.MethodPut, path: SSOManagementBasePath + "/providers/corp_oidc", body: strings.Replace(validSSOProviderMutationJSON, "https://console.acme.com/api/auth/providers/corp_oidc/callback", "https://other.acme.com/api/auth/providers/corp_oidc/callback", 1), contentType: "application/json", idempotency: "sso-operation-1", status: http.StatusBadRequest},
		{name: "console application return", method: http.MethodPut, path: SSOManagementBasePath + "/providers/corp_oidc", body: strings.Replace(validSSOProviderMutationJSON, "https://console.acme.com/api/auth/providers/corp_oidc/callback", "https://console.acme.com/auth/callback", 1), contentType: "application/json", idempotency: "sso-operation-1", status: http.StatusBadRequest},
		{name: "different provider callback", method: http.MethodPut, path: SSOManagementBasePath + "/providers/another_oidc", body: validSSOProviderMutationJSON, contentType: "application/json", idempotency: "sso-operation-1", status: http.StatusBadRequest},
		{name: "local password lockout", method: http.MethodPut, path: SSOManagementBasePath + "/login-policy", body: `{"local_password_enabled":false,"require_mfa_when_enrolled":true,"expected_revision":2}`, contentType: "application/json", idempotency: "sso-operation-1", status: http.StatusConflict},
		{name: "duplicate member", method: http.MethodPost, path: SSOManagementBasePath + "/domains", body: `{"domain":"acme.com","domain":"evil.com"}`, contentType: "application/json", idempotency: "sso-operation-1", status: http.StatusBadRequest},
		{name: "reserved domain", method: http.MethodPost, path: SSOManagementBasePath + "/domains", body: `{"domain":"login.example.com"}`, contentType: "application/json", idempotency: "sso-operation-1", status: http.StatusBadRequest},
		{name: "noncanonical domain", method: http.MethodPost, path: SSOManagementBasePath + "/domains", body: `{"domain":"Login.Acme.com"}`, contentType: "application/json", idempotency: "sso-operation-1", status: http.StatusBadRequest},
		{name: "verify revision", method: http.MethodPost, path: SSOManagementBasePath + "/domains/domain_acme/verify", body: `{"expected_revision":0}`, contentType: "application/json", idempotency: "sso-operation-1", status: http.StatusBadRequest},
		{name: "query rejected", method: http.MethodGet, path: SSOManagementBasePath + "/providers?tenant_id=other", status: http.StatusNotFound},
	} {
		t.Run(test.name, func(t *testing.T) {
			request := httptest.NewRequest(test.method, test.path, strings.NewReader(test.body))
			request.Header.Set("Origin", "https://console.acme.com")
			if test.contentType != "" {
				request.Header.Set("Content-Type", test.contentType)
			}
			if test.idempotency != "" {
				request.Header.Set("Idempotency-Key", test.idempotency)
			}
			response := httptest.NewRecorder()
			handler.ServeHTTP(response, request)
			if response.Code != test.status {
				t.Fatalf("status=%d want=%d body=%s", response.Code, test.status, response.Body.String())
			}
		})
	}
	if called {
		t.Fatal("unsafe SSO request reached embedded Identity handler")
	}
}
