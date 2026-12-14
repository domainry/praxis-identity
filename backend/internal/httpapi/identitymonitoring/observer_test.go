package identitymonitoring

import (
	"net/http"
	"net/http/httptest"
	"testing"
	"time"

	monitoringdomain "github.com/domainry/praxis-identity/internal/domain/identitymonitoring"
)

func TestObserverRecordsOnlyClosedRouteFamilies(t *testing.T) {
	now := time.Date(2026, time.December, 11, 10, 0, 0, 0, time.UTC)
	recorder := monitoringdomain.NewRecorder()
	observer := Observe(http.HandlerFunc(func(response http.ResponseWriter, _ *http.Request) {
		response.WriteHeader(http.StatusUnauthorized)
	}), recorder).(*Observer)
	observer.now = func() time.Time { return now }
	for _, request := range []*http.Request{
		httptest.NewRequest(http.MethodPost, "/auth/login", nil),
		httptest.NewRequest(http.MethodPost, "/auth/providers/corporate/callback", nil),
		httptest.NewRequest(http.MethodPost, "/praxis/public/service-principals/exchange", nil),
		httptest.NewRequest(http.MethodGet, "/api/identity-management/v1/organization-units/", nil),
		httptest.NewRequest(http.MethodPatch, "/api/identity-management/v1/organization-units/orgunit_engineering", nil),
		httptest.NewRequest(http.MethodGet, "/api/identity-management/v1/members?limit=50", nil),
		httptest.NewRequest(http.MethodPost, "/api/identity-management/v1/members/user_alice/disable", nil),
		httptest.NewRequest(http.MethodDelete, "/api/identity-management/v1/members/user_alice/role-assignments/reviewer", nil),
		httptest.NewRequest(http.MethodPost, "/api/identity-management/v1/members/user_alice/scope-context-impact", nil),
		httptest.NewRequest(http.MethodPut, "/api/identity-management/v1/members/user_alice/scope-context", nil),
		httptest.NewRequest(http.MethodGet, "/api/identity-management/v1/roles?limit=50", nil),
		httptest.NewRequest(http.MethodPut, "/api/identity-management/v1/roles/reviewer/permissions", nil),
		httptest.NewRequest(http.MethodGet, "/api/identity-management/v1/service-accounts?type=service", nil),
		httptest.NewRequest(http.MethodPost, "/api/identity-management/v1/service-accounts/svc_build/disable", nil),
		httptest.NewRequest(http.MethodGet, "/api/identity-management/v1/service-workload-keys", nil),
		httptest.NewRequest(http.MethodPost, "/api/identity-management/v1/service-workload-keys/svc_build/key_1/revoke", nil),
		httptest.NewRequest(http.MethodGet, "/api/identity-management/v1/sso/providers", nil),
		httptest.NewRequest(http.MethodPut, "/api/identity-management/v1/sso/providers/corp", nil),
		httptest.NewRequest(http.MethodGet, "/api/identity-management/v1/access-policy/reviews", nil),
		httptest.NewRequest(http.MethodPost, "/api/identity-management/v1/access-policy/review-items/item_1/decision", nil),
		httptest.NewRequest(http.MethodGet, "/api/identity-management/v1/trusted-devices", nil),
		httptest.NewRequest(http.MethodPost, "/api/identity-management/v1/trusted-devices/device_1/revoke", nil),
		httptest.NewRequest(http.MethodGet, "/api/identity-management/v1/resource-delegations", nil),
		httptest.NewRequest(http.MethodPost, "/api/identity-management/v1/resource-delegations/delegation_1/revoke", nil),
		httptest.NewRequest(http.MethodPost, "/api/identity-management/v1/account-security/totp", nil),
		httptest.NewRequest(http.MethodPost, "/api/identity-management/v1/action-assurance/challenges", nil),
		httptest.NewRequest(http.MethodPost, "/api/identity-management/v1/action-assurance/challenges/verify", nil),
		httptest.NewRequest(http.MethodGet, "/api/identity-management/v1/member-security/user_alice", nil),
		httptest.NewRequest(http.MethodPost, "/api/identity-management/v1/member-security/user_alice/factors/factor_1/revoke", nil),
		httptest.NewRequest(http.MethodPost, "/identity/users", nil),
	} {
		observer.ServeHTTP(httptest.NewRecorder(), request)
	}
	snapshot := recorder.Snapshot(now)
	if snapshot.Authentication.Total != 1 || snapshot.SSOAuthentication.Total != 1 || snapshot.TokenExchange.Total != 1 ||
		snapshot.OrganizationRead.Total != 1 || snapshot.OrganizationWrite.Total != 1 ||
		snapshot.MemberRead.Total != 2 || snapshot.MemberWrite.Total != 3 ||
		snapshot.RoleRead.Total != 1 || snapshot.RoleWrite.Total != 1 ||
		snapshot.ServiceAccountRead.Total != 1 || snapshot.ServiceAccountWrite.Total != 1 ||
		snapshot.WorkloadIdentityRead.Total != 1 || snapshot.WorkloadIdentityWrite.Total != 1 ||
		snapshot.SSOManagementRead.Total != 1 || snapshot.SSOManagementWrite.Total != 1 ||
		snapshot.AccessPolicyRead.Total != 1 || snapshot.AccessPolicyWrite.Total != 1 ||
		snapshot.TrustedDeviceRead.Total != 1 || snapshot.TrustedDeviceWrite.Total != 1 ||
		snapshot.ResourceDelegationRead.Total != 1 || snapshot.ResourceDelegationWrite.Total != 1 ||
		snapshot.AccountSecurity.Total != 5 || snapshot.SecurityFailures != 29 {
		t.Fatalf("unexpected closed-route snapshot: %#v", snapshot)
	}
}

func TestObserverClassifiesFederatedCallbacksAndMFASeparately(t *testing.T) {
	now := time.Now().UTC()
	recorder := monitoringdomain.NewRecorder()
	for _, scenario := range []struct {
		method string
		path   string
		status int
	}{
		{http.MethodPost, "/identity/browser/providers/corporate/start", http.StatusOK},
		{http.MethodPost, "/identity/browser/providers/domainry_totp/verify", http.StatusForbidden},
		{http.MethodGet, "/auth/providers/corporate/callback?state=fixture-sso-state&code=fixture-sso-code", http.StatusSeeOther},
		{http.MethodPost, "/auth/providers/corporate/callback", http.StatusForbidden},
		{http.MethodGet, "/auth/providers/corporate/callback", http.StatusBadGateway},
		{http.MethodGet, "/api/identity/v1/auth/callback", http.StatusNoContent},
		{http.MethodGet, "/identity/browser/providers/corporate/start", http.StatusMethodNotAllowed},
	} {
		handler := Observe(http.HandlerFunc(func(w http.ResponseWriter, _ *http.Request) {
			w.WriteHeader(scenario.status)
		}), recorder).(*Observer)
		handler.now = func() time.Time { return now }
		handler.ServeHTTP(httptest.NewRecorder(), httptest.NewRequest(scenario.method, scenario.path, nil))
	}
	facts := recorder.Snapshot(now)
	if facts.Authentication != (monitoringdomain.Outcome{Total: 1, Bad: 1}) ||
		facts.SSOAuthentication != (monitoringdomain.Outcome{Total: 4, Good: 2, Bad: 2}) ||
		facts.SSOCallbackAvailability != (monitoringdomain.Outcome{Total: 2, Good: 1, Bad: 1}) || facts.SecurityFailures != 2 {
		t.Fatalf("unexpected authentication and callback outcomes: %+v", facts)
	}
}
