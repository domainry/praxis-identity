package identitymodule

import (
	"context"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
	"time"

	identitysdk "github.com/domainry/domainry-identity-sdk"
	accesspolicy "github.com/domainry/praxis-identity/internal/domain/accesspolicy"
)

func TestAccessReviewChallengeBindsDecisionAndNeverForwardsVerification(t *testing.T) {
	assurance := &decisionAssuranceFixture{}
	var forwarded int
	handler := AccessPolicyManagementAlias(http.HandlerFunc(func(response http.ResponseWriter, request *http.Request) {
		forwarded++
		var value map[string]json.RawMessage
		if err := json.NewDecoder(request.Body).Decode(&value); err != nil || value["challenge_state"] != nil || value["verification_code"] != nil {
			t.Fatal("unexpected decision body forwarded to the owner")
		}
		_, _ = response.Write([]byte(`{"item":{"review_item_id":"item-1","review_id":"review-1","user_id":"user-1","role_id":"role-1","role_key":"admin","risk_level":"privileged","priority":"critical","status":"decided","decision":"revoke","reason":"Remove stale access","decided_at":"2026-12-10T00:00:00Z","version":2},"replayed":false}`))
	}), assurance, "https://console.acme.com")
	principal := identitysdk.Principal{
		Known: true, TenantID: "tenant-1", UserID: "operator-1", AuthorizationRevision: "rev-1",
		User: identitysdk.User{AccountType: "human"},
		AccessBundle: &identitysdk.AccessBundle{
			FunctionGrants: []identitysdk.FunctionGrant{{Resource: "identity.access_review_items", Action: "decide", Effect: identitysdk.EffectAllow}},
			DataPolicies:   []identitysdk.DataPolicy{{Resource: "identity.access_review_items", Action: "decide", Effect: identitysdk.EffectAllow}},
		},
	}
	const decision = `{"decision":"revoke","reason":"Remove stale access","expected_version":1`
	request := func(suffix, body, key string, subject identitysdk.Principal) *httptest.ResponseRecorder {
		r := httptest.NewRequest(http.MethodPost, AccessPolicyManagementBasePath+"/review-items/item-1/decision"+suffix, strings.NewReader(body))
		r.Header.Set("Origin", "https://console.acme.com")
		r.Header.Set("Content-Type", "application/json")
		r.Header.Set("Idempotency-Key", key)
		r.Header.Set("X-Operation-Confirmation", "confirmed")
		r = r.WithContext(identitysdk.WithRequestIdentity(r.Context(), identitysdk.RequestIdentity{Principal: subject}))
		response := httptest.NewRecorder()
		handler.ServeHTTP(response, r)
		return response
	}
	if response := request("", decision+"}", "key-1", principal); response.Code != http.StatusForbidden || forwarded != 0 {
		t.Fatal("unverified decision reached the owner")
	}
	challenge := request("/challenge", decision+"}", "key-1", principal)
	if challenge.Code != http.StatusOK || forwarded != 0 || challenge.Header().Get("Cache-Control") != "no-store" {
		t.Fatal("challenge was not bound before forwarding")
	}
	var payload struct{ State string }
	if err := json.NewDecoder(challenge.Body).Decode(&payload); err != nil || payload.State != accessReviewFixtureState {
		t.Fatal("challenge did not return the expected opaque state")
	}
	bound := decision + `,"challenge_state":"` + payload.State + `","verification_code":"012345"}`
	changed := principal
	changed.AuthorizationRevision = "rev-2"
	if request("", bound, "other-key", principal).Code != http.StatusForbidden || request("", bound, "key-1", changed).Code != http.StatusForbidden {
		t.Fatal("another key or authorization revision accepted the original challenge")
	}
	response := request("", bound, "key-1", principal)
	if response.Code != http.StatusOK || forwarded != 1 || strings.Contains(response.Body.String(), payload.State) || strings.Contains(response.Body.String(), "012345") {
		t.Fatal("exact verified decision did not produce a safe projection")
	}
	if request("", bound, "key-1", principal).Code != http.StatusForbidden || forwarded != 1 {
		t.Fatal("the consumed challenge could be replayed")
	}
}

const accessReviewFixtureState = "fixture-opaque-challenge-state"

type decisionAssuranceFixture struct {
	actor  accesspolicy.Actor
	intent accesspolicy.DecisionIntent
	used   bool
}

func (fixture *decisionAssuranceFixture) Begin(_ context.Context, actor accesspolicy.Actor, intent accesspolicy.DecisionIntent) (accesspolicy.Challenge, error) {
	fixture.actor, fixture.intent = actor, intent
	return accesspolicy.Challenge{State: accessReviewFixtureState, ExpiresAtMillis: time.Now().Add(time.Minute).UnixMilli()}, nil
}

func (fixture *decisionAssuranceFixture) Verify(_ context.Context, actor accesspolicy.Actor, intent accesspolicy.DecisionIntent, state, code string) error {
	if fixture.actor != actor || fixture.intent != intent || state != accessReviewFixtureState || code != "012345" || fixture.used {
		return accesspolicy.ErrForbidden
	}
	fixture.used = true
	return nil
}

func TestAccessPolicyManagementAliasProjectsReviewWithoutTenantOrInternalReceipt(t *testing.T) {
	handler := AccessPolicyManagementAlias(http.HandlerFunc(func(response http.ResponseWriter, request *http.Request) {
		if request.URL.Path != "/identity/access-reviews" || request.URL.Query().Get("status") != "open" {
			t.Fatalf("forwarded request=%s?%s", request.URL.Path, request.URL.RawQuery)
		}
		response.Header().Set("Content-Type", "application/json")
		_, _ = response.Write([]byte(`{"items":[{"id":9,"review_id":"review-1","tenant_id":"tenant-secret","period_start":"2026-12-01T00:00:00Z","period_end":"2026-12-08T00:00:00Z","due_at":"2026-12-15T00:00:00Z","status":"open","created_by":"admin-secret","created_at":"2026-12-08T00:00:00Z","updated_at":"2026-12-08T00:00:00Z","items":[{"id":7,"review_item_id":"item-1","review_id":"review-1","user_id":"user-1","role_id":"role-1","role_key":"developer","risk_level":"normal","priority":"normal","priority_reasons":[],"permission_states":[{"permission_key":"identity.users.update","state":"active","definition_status":"active","enabled":true,"source_owner":"domainry-identity"}],"status":"pending","version":1,"created_at":"2026-12-08T00:00:00Z","updated_at":"2026-12-08T00:00:00Z"}]}],"total":1}`))
	}), nil)
	request := httptest.NewRequest(http.MethodGet, AccessPolicyManagementBasePath+"/reviews?status=open", nil)
	response := httptest.NewRecorder()
	handler.ServeHTTP(response, request)
	if response.Code != http.StatusOK {
		t.Fatalf("status=%d body=%s", response.Code, response.Body.String())
	}
	body := response.Body.String()
	if !strings.Contains(body, `"priority":"normal"`) {
		t.Fatalf("ordinary assignment missing from review: %s", body)
	}
	for _, forbidden := range []string{"tenant-secret", "admin-secret", `\"id\":9`, `\"id\":7`} {
		if strings.Contains(body, forbidden) {
			t.Fatalf("response leaked %q: %s", forbidden, body)
		}
	}
}

func TestAccessPolicyManagementAliasInjectsDecisionIdempotency(t *testing.T) {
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
		_, _ = response.Write([]byte(`{"operation_id":"secret-operation","tenant_id":"secret-tenant","item_id":"item-1","idempotency_key":"decision-1","request_fingerprint":"secret-fingerprint","item":{"review_item_id":"item-1","review_id":"review-1","user_id":"user-1","role_id":"role-1","role_key":"admin","risk_level":"privileged","priority":"critical","status":"decided","decision":"keep","reason":"Remove stale privileged access","decided_at":"2026-12-10T00:00:00Z","version":2},"replayed":false,"created_at":"2026-12-10T00:00:00Z"}`))
	}), nil, "https://console.acme.com")
	body := `{"decision":"keep","reason":"Remove stale privileged access","expected_version":1}`
	request := httptest.NewRequest(http.MethodPost, AccessPolicyManagementBasePath+"/review-items/item-1/decision", strings.NewReader(body))
	request.Header.Set("Origin", "https://console.acme.com")
	request.Header.Set("Content-Type", "application/json")
	request.Header.Set("Idempotency-Key", "decision-1")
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
	if !strings.Contains(response.Body.String(), `"status":"completed"`) || strings.Contains(response.Body.String(), `"status":"decided"`) {
		t.Fatalf("decision status was not normalized: %s", response.Body.String())
	}
}

func TestAccessPolicyManagementAliasRejectsTenantSelectorsAndUnconfirmedRevocation(t *testing.T) {
	called := false
	handler := AccessPolicyManagementAlias(http.HandlerFunc(func(http.ResponseWriter, *http.Request) { called = true }), nil, "https://console.acme.com")
	requests := []*http.Request{
		httptest.NewRequest(http.MethodGet, AccessPolicyManagementBasePath+"/reviews?tenant_id=other", nil),
		httptest.NewRequest(http.MethodPost, AccessPolicyManagementBasePath+"/review-items/item-1/decision", strings.NewReader(`{"decision":"revoke","reason":"Remove stale privileged access","expected_version":1}`)),
	}
	requests[1].Header.Set("Content-Type", "application/json")
	requests[1].Header.Set("Origin", "https://console.acme.com")
	requests[1].Header.Set("Idempotency-Key", "decision-1")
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
	}), nil)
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
	}), nil)
	request := httptest.NewRequest(http.MethodGet, AccessPolicyManagementBasePath+"/report", nil)
	response := httptest.NewRecorder()
	handler.ServeHTTP(response, request)
	if response.Code != http.StatusForbidden || response.Body.String() != "{\"code\":\"backend.permission.denied\"}\n" {
		t.Fatalf("status=%d body=%s", response.Code, response.Body.String())
	}
}
