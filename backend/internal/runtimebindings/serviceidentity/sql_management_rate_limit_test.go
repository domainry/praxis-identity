package serviceidentity

import (
	"path/filepath"
	"testing"

	"github.com/domainry/praxis-identity/internal/composition/databasehost"
	domain "github.com/domainry/praxis-identity/internal/domain/serviceidentity"
)

func TestSQLiteManagementRateLimitIsTenantUserAndEndpointBound(t *testing.T) {
	host, err := databasehost.Open(t.Context(), databasehost.Config{
		Driver: "sqlite", SQLitePath: filepath.Join(t.TempDir(), "identity-rate-limit.db"),
	})
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() { _ = host.Close() })
	migrations, err := databasehost.NewMigrationCoordinator(host)
	if err != nil {
		t.Fatal(err)
	}
	store, err := NewSQLStore(host.Database(), host.Profile(), host.Renderer())
	if err != nil {
		t.Fatal(err)
	}
	if err := store.Prepare(t.Context(), migrations); err != nil {
		t.Fatal(err)
	}
	request := domain.ManagementRateLimitRequest{
		TenantID: "tenant-a", UserID: "user-a", EndpointPolicy: "identity.service_workload_key.create",
		Scope: domain.ManagementRateLimitScopeTenantUserEndpoint, MaximumRequests: 1, WindowSeconds: 60,
	}
	allowed, err := store.AllowManagementRequest(t.Context(), request)
	if err != nil || !allowed.Allowed {
		t.Fatalf("first request decision=%+v error=%v", allowed, err)
	}
	denied, err := store.AllowManagementRequest(t.Context(), request)
	if err != nil || denied.Allowed || denied.RetryAfter <= 0 {
		t.Fatalf("second request decision=%+v error=%v", denied, err)
	}
	request.UserID = "user-b"
	isolated, err := store.AllowManagementRequest(t.Context(), request)
	if err != nil || !isolated.Allowed {
		t.Fatalf("isolated request decision=%+v error=%v", isolated, err)
	}
}
