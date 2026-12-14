package identitymodule

import (
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
)

func TestAccountSecurityTOTPAliasProjectsEnrollmentResponse(t *testing.T) {
	called := false
	handler := AccountSecurityTOTPAlias(http.HandlerFunc(func(response http.ResponseWriter, request *http.Request) {
		called = true
		if request.Method != http.MethodPost || request.URL.Path != "/auth/totp" || request.RequestURI != "/auth/totp" ||
			request.Header.Get("Authorization") != "Bearer target-session" {
			t.Fatalf("forwarded request=%s %s request_uri=%q headers=%v", request.Method, request.URL.String(), request.RequestURI, request.Header)
		}
		var input accountSecurityTOTPRequest
		if err := json.NewDecoder(request.Body).Decode(&input); err != nil || input.Operation != "enroll" || input.CurrentPassword != "correct horse battery staple" {
			t.Fatalf("forwarded input=%+v err=%v", input, err)
		}
		response.Header().Set("Content-Type", "application/json")
		response.WriteHeader(http.StatusOK)
		_, _ = response.Write([]byte(`{"enabled":false,"state":"enrollment_state_1234567890","setup_key":"JBSWY3DPEHPK3PXPJBSWY3DPEHPK3PXP","otpauth_url":"otpauth://totp/issuer%3Atenant%2Faccount?algorithm=SHA1&digits=6&issuer=issuer&period=30&secret=JBSWY3DPEHPK3PXPJBSWY3DPEHPK3PXP","expires_at":"2030-01-01T00:05:00Z"}`))
	}))
	request := httptest.NewRequest(http.MethodPost, AccountSecurityTOTPPath, strings.NewReader(`{"operation":"enroll","current_password":"correct horse battery staple"}`))
	request.Header.Set("Content-Type", "application/json")
	request.Header.Set("Authorization", "Bearer target-session")
	response := httptest.NewRecorder()
	handler.ServeHTTP(response, request)
	if !called || response.Code != http.StatusOK || response.Header().Get("Cache-Control") != "no-store" ||
		strings.Contains(response.Body.String(), "otpauth_url") || strings.Contains(response.Body.String(), "tenant/account") {
		t.Fatalf("called=%v status=%d headers=%v body=%s", called, response.Code, response.Header(), response.Body.String())
	}
	var projected accountSecurityTOTPResponse
	if err := json.Unmarshal(response.Body.Bytes(), &projected); err != nil || projected.State != "enrollment_state_1234567890" ||
		projected.SetupKey != "JBSWY3DPEHPK3PXPJBSWY3DPEHPK3PXP" || projected.ExpiresAt != "2030-01-01T00:05:00Z" {
		t.Fatalf("projected=%+v err=%v", projected, err)
	}
}

func TestAccountSecurityTOTPAliasRejectsUnsafeRequests(t *testing.T) {
	called := false
	handler := AccountSecurityTOTPAlias(http.HandlerFunc(func(http.ResponseWriter, *http.Request) { called = true }))
	tests := []struct {
		name        string
		method      string
		target      string
		contentType string
		body        string
		configure   func(*http.Request)
		status      int
	}{
		{name: "wrong method", method: http.MethodGet, target: AccountSecurityTOTPPath, status: http.StatusMethodNotAllowed},
		{name: "query", method: http.MethodPost, target: AccountSecurityTOTPPath + "?tenant_id=other", contentType: "application/json", body: `{"operation":"status"}`, status: http.StatusNotFound},
		{name: "wrong content type", method: http.MethodPost, target: AccountSecurityTOTPPath, contentType: "text/plain", body: `{"operation":"status"}`, status: http.StatusUnsupportedMediaType},
		{name: "tenant injection", method: http.MethodPost, target: AccountSecurityTOTPPath, contentType: "application/json", body: `{"operation":"status","tenant_id":"other"}`, status: http.StatusBadRequest},
		{name: "duplicate operation", method: http.MethodPost, target: AccountSecurityTOTPPath, contentType: "application/json", body: `{"operation":"status","operation":"enroll"}`, status: http.StatusBadRequest},
		{name: "status with password", method: http.MethodPost, target: AccountSecurityTOTPPath, contentType: "application/json", body: `{"operation":"status","current_password":"secret"}`, status: http.StatusBadRequest},
		{name: "confirm with invalid code", method: http.MethodPost, target: AccountSecurityTOTPPath, contentType: "application/json", body: `{"operation":"confirm","state":"enrollment_state_1234567890","code":"12345a"}`, status: http.StatusBadRequest},
		{name: "cookie credential", method: http.MethodPost, target: AccountSecurityTOTPPath, contentType: "application/json", body: `{"operation":"status"}`, configure: func(request *http.Request) { request.Header.Set("Cookie", "session=unexpected") }, status: http.StatusBadRequest},
		{name: "tenant header", method: http.MethodPost, target: AccountSecurityTOTPPath, contentType: "application/json", body: `{"operation":"status"}`, configure: func(request *http.Request) { request.Header.Set("X-Tenant-ID", "other") }, status: http.StatusBadRequest},
	}
	for _, test := range tests {
		t.Run(test.name, func(t *testing.T) {
			request := httptest.NewRequest(test.method, test.target, strings.NewReader(test.body))
			if test.contentType != "" {
				request.Header.Set("Content-Type", test.contentType)
			}
			if test.configure != nil {
				test.configure(request)
			}
			response := httptest.NewRecorder()
			handler.ServeHTTP(response, request)
			if response.Code != test.status {
				t.Fatalf("status=%d want=%d body=%s", response.Code, test.status, response.Body.String())
			}
		})
	}
	if called {
		t.Fatal("rejected account security request reached embedded Identity handler")
	}
}

func TestAccountSecurityTOTPAliasRejectsUnexpectedOwnerResponse(t *testing.T) {
	handler := AccountSecurityTOTPAlias(http.HandlerFunc(func(response http.ResponseWriter, _ *http.Request) {
		response.Header().Set("Content-Type", "application/json")
		_, _ = response.Write([]byte(`{"enabled":false,"setup_key":"secret-leak"}`))
	}))
	request := httptest.NewRequest(http.MethodPost, AccountSecurityTOTPPath, strings.NewReader(`{"operation":"status"}`))
	request.Header.Set("Content-Type", "application/json")
	response := httptest.NewRecorder()
	handler.ServeHTTP(response, request)
	if response.Code != http.StatusBadGateway || strings.Contains(response.Body.String(), "secret-leak") {
		t.Fatalf("status=%d body=%s", response.Code, response.Body.String())
	}
}

func TestAccountSecurityTOTPAliasProjectsOwnerErrorsToStableCodeOnly(t *testing.T) {
	handler := AccountSecurityTOTPAlias(http.HandlerFunc(func(response http.ResponseWriter, _ *http.Request) {
		response.Header().Set("Content-Type", "application/json")
		response.WriteHeader(http.StatusForbidden)
		_, _ = response.Write([]byte(`{"code":"auth.invalid_credentials","message":"must-not-cross-boundary","params":{"password":"must-not-leak"}}`))
	}))
	request := httptest.NewRequest(http.MethodPost, AccountSecurityTOTPPath, strings.NewReader(`{"operation":"status"}`))
	request.Header.Set("Content-Type", "application/json")
	response := httptest.NewRecorder()
	handler.ServeHTTP(response, request)
	if response.Code != http.StatusForbidden || strings.TrimSpace(response.Body.String()) != `{"code":"auth.invalid_credentials"}` {
		t.Fatalf("status=%d body=%s", response.Code, response.Body.String())
	}
}
