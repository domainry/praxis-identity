package identitymodule

import (
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
)

func TestEnterpriseManagementWritesHaveOnePublicIngress(t *testing.T) {
	embedded := http.HandlerFunc(func(response http.ResponseWriter, _ *http.Request) {
		response.WriteHeader(http.StatusTeapot)
	})
	public := http.NewServeMux()
	public.Handle(SSOManagementBasePath+"/", SSOManagementAlias(embedded, []string{"https://console.acme.com"}))
	public.Handle(AccessPolicyManagementBasePath+"/", AccessPolicyManagementAlias(embedded, nil, "https://console.acme.com"))
	HideDirectEnterpriseManagementRoutes(public)
	public.Handle("/", embedded)

	for _, tc := range []struct {
		method, path string
		want         int
	}{
		{http.MethodPut, loginPolicyOwnerPath, http.StatusNotFound},
		{http.MethodPost, enterpriseDomainOwnerPath, http.StatusNotFound},
		{http.MethodPost, enterpriseDomainOwnerPath + "/domain-1/verify", http.StatusNotFound},
		{http.MethodPut, "/auth/providers/corp/setup", http.StatusNotFound},
		{http.MethodGet, "/auth/providers/corp/setup-check", http.StatusNotFound},
		{http.MethodGet, "/identity/auth-providers", http.StatusNotFound},
		{http.MethodPost, accessReviewOwnerPath, http.StatusNotFound},
		{http.MethodPost, accessReviewDecisionOwnerPath + "item-1/decision", http.StatusNotFound},
		{http.MethodGet, loginPolicyOwnerPath, http.StatusNotFound},
		{http.MethodGet, enterpriseDomainOwnerPath, http.StatusNotFound},
		{http.MethodGet, accessReviewOwnerPath, http.StatusNotFound},
		{http.MethodGet, accessGovernanceReportPath, http.StatusNotFound},
		{http.MethodGet, "/identity/users/member-1/security", http.StatusNotFound},
		{http.MethodDelete, "/identity/users/member-1/mfa/factor-1", http.StatusNotFound},
		{http.MethodPost, "/identity/users/member-1/role-assignments", http.StatusNotFound},
		{http.MethodDelete, "/identity/users/member-1/role-assignments/role-1", http.StatusNotFound},
		{http.MethodPost, "/identity/users/member-1/scope-context-impact", http.StatusNotFound},
		{http.MethodPut, "/identity/users/member-1/scope-context", http.StatusNotFound},
		{http.MethodPost, "/identity/roles", http.StatusNotFound},
		{http.MethodPatch, "/identity/roles/role-1", http.StatusNotFound},
		{http.MethodDelete, "/identity/roles/role-1", http.StatusNotFound},
		{http.MethodPut, "/identity/roles/role-1/permissions", http.StatusNotFound},
		{http.MethodPut, "/identity/roles/role-1/field-permissions", http.StatusNotFound},
		{http.MethodGet, "/identity/roles/role-1/permissions", http.StatusNotFound},
		{http.MethodGet, "/identity/roles/role-1/field-permissions", http.StatusNotFound},
		{http.MethodGet, "/identity/roles/role-1/versions", http.StatusNotFound},
		{http.MethodPost, "/identity/roles/role-1/impact-preview", http.StatusNotFound},
		{http.MethodGet, "/auth/providers", http.StatusTeapot},
		{http.MethodGet, AccessPolicyManagementBasePath + "/report", http.StatusTeapot},
	} {
		t.Run(tc.method+" "+tc.path, func(t *testing.T) {
			response := httptest.NewRecorder()
			public.ServeHTTP(response, httptest.NewRequest(tc.method, tc.path, nil))
			if response.Code != tc.want {
				t.Fatalf("status=%d, want %d", response.Code, tc.want)
			}
		})
	}
}

func TestEnterpriseManagementWriteBoundaryRejectsAmbientIdentity(t *testing.T) {
	for _, tc := range []struct {
		name, header, value string
		want                int
	}{
		{"missing origin", "", "", http.StatusForbidden},
		{"duplicate origin", "Origin", "https://console.acme.com", http.StatusForbidden},
		{"ambient cookie", "Cookie", "unused=value", http.StatusBadRequest},
		{"caller tenant", "X-Tenant-ID", "tenant-other", http.StatusBadRequest},
		{"duplicate content type", "Content-Type", "application/json", http.StatusUnsupportedMediaType},
	} {
		t.Run(tc.name, func(t *testing.T) {
			for _, path := range []string{SSOManagementBasePath + "/domains", AccessPolicyManagementBasePath + "/reviews"} {
				request := httptest.NewRequest(http.MethodPost, path, strings.NewReader("{}"))
				if tc.name != "missing origin" {
					request.Header.Set("Origin", "https://console.acme.com")
				}
				request.Header.Set("Content-Type", "application/json")
				if tc.header != "" {
					request.Header.Add(tc.header, tc.value)
				}
				response := httptest.NewRecorder()
				owner := http.HandlerFunc(func(http.ResponseWriter, *http.Request) { t.Fatal("write reached embedded Identity") })
				public := http.NewServeMux()
				public.Handle(SSOManagementBasePath+"/", SSOManagementAlias(owner, []string{"https://console.acme.com"}))
				public.Handle(AccessPolicyManagementBasePath+"/", AccessPolicyManagementAlias(owner, nil, "https://console.acme.com"))
				public.ServeHTTP(response, request)
				if response.Code != tc.want {
					t.Fatalf("%s status=%d, want %d", path, response.Code, tc.want)
				}
			}
		})
	}
}
