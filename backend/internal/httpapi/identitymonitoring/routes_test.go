package identitymonitoring

import (
	"context"
	"errors"
	"net/http"
	"net/http/httptest"
	"testing"
	"time"

	monitoringsdk "github.com/domainry/domainry-monitoring-sdk"
	"github.com/domainry/domainry-monitoring-sdk/contract"
	serviceidentity "github.com/domainry/praxis-identity/internal/domain/serviceidentity"
)

var routesTestNow = time.Date(2026, time.December, 11, 10, 0, 0, 0, time.UTC)

type verifierStub struct {
	principal serviceidentity.PrincipalClaims
	err       error
}

func (stub verifierStub) VerifyServicePrincipal(
	_, _, _ string,
	_ serviceidentity.Grant,
	_ time.Time,
) (serviceidentity.PrincipalClaims, error) {
	return stub.principal, stub.err
}

type providerStub struct {
	descriptor contract.OwnerDescriptor
}

func newProviderStub() providerStub {
	return providerStub{descriptor: contract.SealOwnerDescriptor(contract.OwnerDescriptor{
		Owner: "identity", Module: "identity", Service: "domainry_identity", Topology: "module", FreshnessSeconds: 60,
	})}
}

func (stub providerStub) Descriptor() contract.OwnerDescriptor {
	return stub.descriptor
}

func (stub providerStub) Observe(context.Context) (contract.OwnerObservation, error) {
	return contract.OwnerObservation{
		Descriptor: stub.descriptor, ObservedAt: routesTestNow, Status: contract.OwnerStatusHealthy,
		Capacities: []contract.CapacityObservation{}, Queues: []contract.QueueObservation{},
		Dependencies: []contract.DependencyObservation{}, SLOInputs: []contract.SLOInput{}, Controls: []contract.ControlDescriptor{},
	}, nil
}

func validPrincipal(caller string, grant serviceidentity.Grant) serviceidentity.PrincipalClaims {
	return serviceidentity.PrincipalClaims{
		Subject: "service:" + caller, Audience: audience, TenantID: "tenant-default",
		ApplicationKey: caller, AuthorizationRevision: "revision-a", Assurance: serviceidentity.WorkloadKeyAssurance,
		Grants: []serviceidentity.Grant{grant}, IssuedAt: routesTestNow.Add(-time.Minute), ExpiresAt: routesTestNow.Add(time.Minute),
	}
}

func newRoutesForTest(t *testing.T, principal serviceidentity.PrincipalClaims) *Routes {
	t.Helper()
	routes, err := NewRoutes(verifierStub{principal: principal}, "https://identity.example.test", "tenant-default", newProviderStub())
	if err != nil {
		t.Fatal(err)
	}
	routes.now = func() time.Time { return routesTestNow }
	return routes
}

func snapshotRequest() *http.Request {
	request := httptest.NewRequest(http.MethodGet, monitoringsdk.InternalSnapshotPath, nil)
	request.Header.Set("Accept", "application/json")
	request.Header.Set("Authorization", "Bearer token")
	return request
}

func metricsRequest() *http.Request {
	request := httptest.NewRequest(http.MethodGet, MetricsPath, nil)
	request.Header.Set("Accept", "application/openmetrics-text")
	request.Header.Set("Authorization", "Bearer token")
	return request
}

func TestRoutesRejectBrowserAndSelfReportedIdentityContext(t *testing.T) {
	for _, header := range []string{"Cookie", "Origin", "X-Tenant-ID", "X-User-ID", "DPoP", "Forwarded"} {
		request := snapshotRequest()
		request.Header.Set(header, "attacker-controlled")
		response := httptest.NewRecorder()
		newRoutesForTest(t, validPrincipal(snapshotCaller, snapshotGrant)).ServeHTTP(response, request)
		if response.Code != http.StatusBadRequest {
			t.Fatalf("header %s status = %d, want %d", header, response.Code, http.StatusBadRequest)
		}
	}
}

func TestRoutesRejectWrongCallerTenantGrantAndAmbiguousBearer(t *testing.T) {
	tests := map[string]func(*serviceidentity.PrincipalClaims, *http.Request){
		"caller": func(principal *serviceidentity.PrincipalClaims, _ *http.Request) {
			principal.ApplicationKey = "attacker"
		},
		"tenant": func(principal *serviceidentity.PrincipalClaims, _ *http.Request) { principal.TenantID = "tenant-other" },
		"grant": func(principal *serviceidentity.PrincipalClaims, _ *http.Request) {
			principal.Grants = []serviceidentity.Grant{metricsGrant}
		},
		"expiry": func(principal *serviceidentity.PrincipalClaims, _ *http.Request) {
			principal.ExpiresAt = routesTestNow.Add(6 * time.Minute)
		},
	}
	for name, mutate := range tests {
		t.Run(name, func(t *testing.T) {
			principal := validPrincipal(snapshotCaller, snapshotGrant)
			request := snapshotRequest()
			mutate(&principal, request)
			response := httptest.NewRecorder()
			newRoutesForTest(t, principal).ServeHTTP(response, request)
			if response.Code != http.StatusForbidden {
				t.Fatalf("status = %d, want %d", response.Code, http.StatusForbidden)
			}
		})
	}
	duplicate := snapshotRequest()
	duplicate.Header.Add("Authorization", "Bearer second")
	response := httptest.NewRecorder()
	newRoutesForTest(t, validPrincipal(snapshotCaller, snapshotGrant)).ServeHTTP(response, duplicate)
	if response.Code != http.StatusUnauthorized {
		t.Fatalf("duplicate bearer status = %d, want %d", response.Code, http.StatusUnauthorized)
	}
}

func TestRoutesReturnOnlyAuthenticatedSourceOwnedSnapshot(t *testing.T) {
	response := httptest.NewRecorder()
	newRoutesForTest(t, validPrincipal(snapshotCaller, snapshotGrant)).ServeHTTP(response, snapshotRequest())
	if response.Code != http.StatusOK {
		t.Fatalf("status = %d, body = %s", response.Code, response.Body.String())
	}
	if response.Header().Get("Access-Control-Allow-Origin") != "" || response.Header().Get("Cache-Control") != "no-store" {
		t.Fatal("monitoring endpoint exposed CORS or omitted no-store")
	}
}

func TestRoutesKeepSnapshotAndMetricsCallersDisjoint(t *testing.T) {
	tests := []struct {
		name      string
		principal serviceidentity.PrincipalClaims
		request   *http.Request
		want      int
	}{
		{name: "snapshot", principal: validPrincipal(snapshotCaller, snapshotGrant), request: snapshotRequest(), want: http.StatusOK},
		{name: "metrics", principal: validPrincipal(metricsCaller, metricsGrant), request: metricsRequest(), want: http.StatusOK},
		{name: "scraper cannot read snapshot", principal: validPrincipal(metricsCaller, snapshotGrant), request: snapshotRequest(), want: http.StatusForbidden},
		{name: "monitor cannot scrape metrics", principal: validPrincipal(snapshotCaller, metricsGrant), request: metricsRequest(), want: http.StatusForbidden},
	}
	for _, test := range tests {
		t.Run(test.name, func(t *testing.T) {
			response := httptest.NewRecorder()
			newRoutesForTest(t, test.principal).ServeHTTP(response, test.request)
			if response.Code != test.want {
				t.Fatalf("status = %d, want %d, body = %s", response.Code, test.want, response.Body.String())
			}
		})
	}
}

func TestRoutesRedactVerifierFailure(t *testing.T) {
	routes, err := NewRoutes(verifierStub{err: errors.New("raw token parser detail")}, "https://identity.example.test", "tenant-default", newProviderStub())
	if err != nil {
		t.Fatal(err)
	}
	routes.now = func() time.Time { return routesTestNow }
	response := httptest.NewRecorder()
	routes.ServeHTTP(response, snapshotRequest())
	if response.Code != http.StatusForbidden || response.Body.String() == "raw token parser detail" {
		t.Fatalf("unexpected verifier failure response: %d %s", response.Code, response.Body.String())
	}
}
