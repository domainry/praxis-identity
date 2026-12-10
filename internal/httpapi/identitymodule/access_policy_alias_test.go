package identitymodule

import (
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
)

func TestAccessPolicyManagementAliasProjectsReviewWithoutTenantOrInternalReceipt(t *testing.T) {
	handler := AccessPolicyManagementAlias(http.HandlerFunc(func(response http.ResponseWriter, request *http.Request) {
		if request.URL.Path != "/identity/access-reviews" || request.URL.Query().Get("status") != "open" {
			t.Fatalf("forwarded request=%s?%s", request.URL.Path, request.URL.RawQuery)
		}
		response.Header().Set("Content-Type", "application/json")
		_, _ = response.Write([]byte(`{"items":[{"id":9,"review_id":"review-1","tenant_id":"tenant-secret","period_start":"2026-12-01T00:00:00Z","period_end":"2026-12-08T00:00:00Z","due_at":"2026-12-15T00:00:00Z","status":"open","created_by":"admin-secret","created_at":"2026-12-08T00:00:00Z","updated_at":"2026-12-08T00:00:00Z","items":[{"id":7,"review_item_id":"item-1","review_id":"review-1","user_id":"user-1","role_id":"role-1","role_key":"admin","risk_level":"privileged","priority":"critical","priority_reasons":["privileged_role"],"permission_states":[{"permission_key":"identity.users.update","state":"active","definition_status":"active","enabled":true,"source_owner":"domainry-identity"}],"status":"pending","version":1,"created_at":"2026-12-08T00:00:00Z","updated_at":"2026-12-08T00:00:00Z"}]}],"total":1}`))
	}))
	request := httptest.NewRequest(http.MethodGet, AccessPolicyManagementBasePath+"/reviews?status=open", nil)
	response := httptest.NewRecorder()
	handler.ServeHTTP(response, request)
	if response.Code != http.StatusOK {
		t.Fatalf("status=%d body=%s", response.Code, response.Body.String())
	}
	body := response.Body.String()
	for _, forbidden := range []string{"tenant-secret", "admin-secret", `\"id\":9`, `\"id\":7`} {
		if strings.Contains(body, forbidden) {
			t.Fatalf("response leaked %q: %s", forbidden, body)
		}
	}
}

func TestAccessPolicyManagementAliasInjectsDecisionIdempotencyAndRequiresConfirmation(t *testing.T) {
	called := false
	handler := AccessPolicyManagementAlias(http.HandlerFunc(func(response http.ResponseWriter, request *http.Request) {
		called = true
		var value accessReviewDecisionRequest
		if err := json.NewDecoder(request.Body).Decode(&value); err != nil {
			t.Fatal(err)
		}
		if value.IdempotencyKey != "decision-1" || value.Reason != "Remove stale privileged access" {
			t.Fatalf("decision=%+v", value)
		}
		_, _ = response.Write([]byte(`{"operation_id":"secret-operation","tenant_id":"secret-tenant","item_id":"item-1","idempotency_key":"decision-1","request_fingerprint":"secret-fingerprint","item":{"review_item_id":"item-1","review_id":"review-1","user_id":"user-1","role_id":"role-1","role_key":"admin","risk_level":"privileged","priority":"critical","status":"completed","decision":"revoke","reason":"Remove stale privileged access","decided_at":"2026-12-10T00:00:00Z","version":2},"replayed":false,"created_at":"2026-12-10T00:00:00Z"}`))
	}))
	body := `{"decision":"revoke","reason":"Remove stale privileged access","expected_version":1}`
	request := httptest.NewRequest(http.MethodPost, AccessPolicyManagementBasePath+"/review-items/item-1/decision", strings.NewReader(body))
	request.Header.Set("Content-Type", "application/json")
	request.Header.Set("Idempotency-Key", "decision-1")
	request.Header.Set("X-Operation-Reason", "Remove stale privileged access")
	request.Header.Set("X-Operation-Confirmation", "confirmed")
	response := httptest.NewRecorder()
	handler.ServeHTTP(response, request)
	if response.Code != http.StatusOK || !called {
		t.Fatalf("status=%d called=%v body=%s", response.Code, called, response.Body.String())
	}
	for _, forbidden := range []string{"secret-operation", "secret-tenant", "secret-fingerprint", "decision-1"} {
		if strings.Contains(response.Body.String(), forbidden) {
			t.Fatalf("response leaked %q: %s", forbidden, response.Body.String())
		}
	}
}

func TestAccessPolicyManagementAliasRejectsTenantSelectorsAndUnconfirmedRevocation(t *testing.T) {
	called := false
	handler := AccessPolicyManagementAlias(http.HandlerFunc(func(http.ResponseWriter, *http.Request) { called = true }))
	requests := []*http.Request{
		httptest.NewRequest(http.MethodGet, AccessPolicyManagementBasePath+"/reviews?tenant_id=other", nil),
		httptest.NewRequest(http.MethodPost, AccessPolicyManagementBasePath+"/review-items/item-1/decision", strings.NewReader(`{"decision":"revoke","reason":"Remove stale privileged access","expected_version":1}`)),
	}
	requests[1].Header.Set("Content-Type", "application/json")
	requests[1].Header.Set("Idempotency-Key", "decision-1")
	requests[1].Header.Set("X-Operation-Reason", "Remove stale privileged access")
	for _, request := range requests {
		response := httptest.NewRecorder()
		handler.ServeHTTP(response, request)
		if response.Code != http.StatusBadRequest {
			t.Fatalf("status=%d body=%s", response.Code, response.Body.String())
		}
	}
	if called {
		t.Fatal("unsafe request reached Identity")
	}
}

func TestAccessPolicyManagementAliasRejectsInconsistentUpstreamDecisionState(t *testing.T) {
	handler := AccessPolicyManagementAlias(http.HandlerFunc(func(response http.ResponseWriter, _ *http.Request) {
		_, _ = response.Write([]byte(`{"items":[{"review_id":"review-1","period_start":"2026-12-01T00:00:00Z","period_end":"2026-12-08T00:00:00Z","due_at":"2026-12-15T00:00:00Z","status":"completed","created_at":"2026-12-08T00:00:00Z","updated_at":"2026-12-10T00:00:00Z","items":[{"review_item_id":"item-1","review_id":"review-1","user_id":"user-1","role_id":"role-1","role_key":"admin","risk_level":"privileged","priority":"critical","status":"completed","decision":"revoke","version":2}]}],"total":1}`))
	}))
	request := httptest.NewRequest(http.MethodGet, AccessPolicyManagementBasePath+"/reviews?status=completed", nil)
	response := httptest.NewRecorder()
	handler.ServeHTTP(response, request)
	if response.Code != http.StatusBadGateway || !strings.Contains(response.Body.String(), "invalid_access_policy_response") {
		t.Fatalf("status=%d body=%s", response.Code, response.Body.String())
	}
}

func TestAccessPolicyManagementAliasCollapsesUpstreamErrorDetails(t *testing.T) {
	handler := AccessPolicyManagementAlias(http.HandlerFunc(func(response http.ResponseWriter, _ *http.Request) {
		response.WriteHeader(http.StatusForbidden)
		_, _ = response.Write([]byte(`{"code":"backend.permission.denied","params":{"tenant_id":"secret-tenant"}}`))
	}))
	request := httptest.NewRequest(http.MethodGet, AccessPolicyManagementBasePath+"/report", nil)
	response := httptest.NewRecorder()
	handler.ServeHTTP(response, request)
	if response.Code != http.StatusForbidden || response.Body.String() != "{\"code\":\"backend.permission.denied\"}\n" {
		t.Fatalf("status=%d body=%s", response.Code, response.Body.String())
	}
}
