package composition

import (
	"context"
	"errors"
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"runtime"
	"strings"
	"testing"
	"time"
)

func TestConfigRequiresSafeIssuerAndBoundedTokenTTL(t *testing.T) {
	t.Setenv("PRAXIS_RUNTIME_SIGNING_KEY_FILE", "/secure/runtime.key")
	t.Setenv("PRAXIS_IDENTITY_CONTROL_WORKLOAD_KEY_ID", "praxis-identity-control-v1")
	t.Setenv("PRAXIS_IDENTITY_CONTROL_WORKLOAD_PRIVATE_KEY_FILE", "/secure/control-workload.key")
	t.Setenv("PRAXIS_IDENTITY_RUNTIME_ISSUER", "https://identity.example.com/runtime")
	t.Setenv("PRAXIS_RUNTIME_TOKEN_TTL", "15m")
	t.Setenv("PRAXIS_RUNTIME_PREVIOUS_PUBLIC_KEY_FILES", "/secure/runtime-old-a.pub, /secure/runtime-old-b.pub")
	t.Setenv("HTTP_BIND_HOST", "127.0.0.1")
	t.Setenv("PORT", "8081")
	t.Setenv("DATABASE_DSN", "postgres://identity@database/identity")
	config, err := ConfigFromEnvironment()
	if err != nil {
		t.Fatal(err)
	}
	if config.Address != "127.0.0.1:8081" || config.RuntimeTokenTTL != 15*time.Minute ||
		config.ServiceTokenTTL != 5*time.Minute ||
		config.Database.Driver != "postgres" || config.Database.Schema != "public" ||
		len(config.PreviousRuntimePublicKeyFiles) != 2 || config.PreviousRuntimePublicKeyFiles[1] != "/secure/runtime-old-b.pub" {
		t.Fatalf("config=%+v", config)
	}
	t.Setenv("PRAXIS_IDENTITY_RUNTIME_ISSUER", "http://identity.example.com/runtime")
	if _, err := ConfigFromEnvironment(); err == nil {
		t.Fatal("non-local HTTP issuer accepted")
	}
	t.Setenv("PRAXIS_IDENTITY_RUNTIME_ISSUER", "http://localhost:8081/runtime")
	if _, err := ConfigFromEnvironment(); err != nil {
		t.Fatalf("local HTTP issuer rejected: %v", err)
	}
	t.Setenv("PRAXIS_RUNTIME_TOKEN_TTL", "2h")
	if _, err := ConfigFromEnvironment(); err == nil {
		t.Fatal("overlong Runtime token TTL accepted")
	}
	t.Setenv("PRAXIS_RUNTIME_TOKEN_TTL", "15m")
	t.Setenv("PRAXIS_SERVICE_TOKEN_TTL", "6m")
	if _, err := ConfigFromEnvironment(); err == nil {
		t.Fatal("overlong Service token TTL accepted")
	}
}

func TestHealthHandlerDoesNotLeakDependencyErrors(t *testing.T) {
	tests := []struct {
		name   string
		check  func(context.Context) error
		status int
		body   string
	}{
		{name: "live", status: http.StatusNoContent},
		{name: "ready", check: func(context.Context) error { return nil }, status: http.StatusNoContent},
		{name: "unavailable", check: func(context.Context) error { return errors.New("sensitive database detail") }, status: http.StatusServiceUnavailable, body: "{\"code\":\"identity.unavailable\",\"message\":\"Service Unavailable\",\"request_id\":\"\"}\n"},
	}
	for _, test := range tests {
		t.Run(test.name, func(t *testing.T) {
			response := httptest.NewRecorder()
			request := httptest.NewRequest(http.MethodGet, "/ready", nil)
			healthHandler(test.check).ServeHTTP(response, request)
			if response.Code != test.status || response.Body.String() != test.body {
				t.Fatalf("status=%d body=%q", response.Code, response.Body.String())
			}
			if response.Header().Get("Cache-Control") != "no-store" || response.Header().Get("Content-Security-Policy") == "" {
				t.Fatalf("health security headers=%v", response.Header())
			}
		})
	}
}

func TestIdentityBrowserGatewayRequiresExplicitTenant(t *testing.T) {
	development := identityBrowserGatewayConfig(Config{Environment: "development"})
	if !development.AllowGlobalApplication || !development.RequireExplicitTenant || development.DefaultTenantID != "" {
		t.Fatalf("browser tenant boundary is not explicit: %+v", development)
	}
	if development.ApplicationKey != identityApplicationKey || development.Cookie.Path != "/api/identity/v1/auth" || development.Cookie.Secure {
		t.Fatalf("development browser gateway config=%+v", development)
	}
	production := identityBrowserGatewayConfig(Config{Environment: "production"})
	if !production.Cookie.Secure {
		t.Fatal("production refresh cookie is not secure")
	}
}

func TestProductionContainerUsesSingleGoIdentityEntryPoint(t *testing.T) {
	_, file, _, ok := runtime.Caller(0)
	if !ok {
		t.Fatal("source path unavailable")
	}
	containerfilePath := filepath.Clean(filepath.Join(filepath.Dir(file), "../../../deploy/Containerfile"))
	content, err := os.ReadFile(containerfilePath)
	if err != nil {
		t.Fatal(err)
	}
	value := string(content)
	for _, required := range []string{
		"COPY backend/go.mod backend/go.sum ./",
		"COPY backend/cmd ./cmd",
		"COPY backend/internal ./internal",
		"go build -trimpath",
		"./cmd/runtime",
		`USER 10007:10007`,
		`EXPOSE 31810`,
		`ENTRYPOINT ["/usr/local/bin/praxis-identity"]`,
	} {
		if !strings.Contains(value, required) {
			t.Errorf("production Containerfile is missing %q", required)
		}
	}
	for _, forbidden := range []string{
		"go run", "COPY go.mod", "COPY cmd", "COPY internal", "COPY runtimeidentity", "COPY serviceidentity",
		"COPY frontend/node_modules", "AUTH_DEFAULT_PASSWORD", "AUTH_JWT_SECRET", "IDENTITY_DATA_SECRET_KEY",
	} {
		if strings.Contains(value, forbidden) {
			t.Errorf("production Containerfile contains forbidden build or credential path %q", forbidden)
		}
	}
}

func TestProductionStartupFailsClosedOnDefaultAccountsPasswordsAndBreakGlassPolicy(t *testing.T) {
	setValidProdEnv := func(t *testing.T) {
		t.Helper()
		t.Setenv("APP_ENV", "production")
		t.Setenv("PRAXIS_RUNTIME_SIGNING_KEY_FILE", "/secure/runtime.key")
		t.Setenv("PRAXIS_IDENTITY_CONTROL_WORKLOAD_KEY_ID", "praxis-identity-control-v1")
		t.Setenv("PRAXIS_IDENTITY_CONTROL_WORKLOAD_PRIVATE_KEY_FILE", "/secure/control-workload.key")
		t.Setenv("PRAXIS_IDENTITY_RUNTIME_ISSUER", "https://identity.acme-corp.io/runtime")
		t.Setenv("PRAXIS_CONTROL_SERVICE_ENDPOINT", "https://control.acme-corp.io")
		t.Setenv("DATABASE_DSN", "postgres://identity@database/identity")
		t.Setenv("IDENTITY_GLOBAL_BROWSER_APPLICATIONS", "praxis-console=https://console.acme-corp.io/auth/callback")
		t.Setenv("IDENTITY_GLOBAL_BROWSER_CREDENTIALS", "praxis-console=prod-browser-secret-2026")
		t.Setenv("IDENTITY_GLOBAL_CATALOG_SOURCE_OWNERS", "praxis-console=module:audit")
		t.Setenv("PRAXIS_IDENTITY_INITIAL_ADMIN_USER_ID", "usr-secops-bootstrap-01")
		t.Setenv("PRAXIS_IDENTITY_INITIAL_ADMIN_LOGIN", "secops-bootstrap@acme-corp.io")
		t.Setenv("AUTH_DEFAULT_PASSWORD", "K9!mP4@xQ7#vL2$nR8%wZ1")
		t.Setenv("AUTH_INITIAL_CREDENTIAL_ROTATION_REQUIRED", "true")
		t.Setenv("PRAXIS_BREAK_GLASS_SESSION_TTL", "10m")
	}

	t.Run("valid production config succeeds", func(t *testing.T) {
		setValidProdEnv(t)
		cfg, err := ConfigFromEnvironment()
		if err != nil {
			t.Fatalf("valid production config rejected: %v", err)
		}
		if cfg.BreakGlassSessionTTL != 10*time.Minute || cfg.WebAuthnRPID != "identity.acme-corp.io" {
			t.Fatalf("unexpected prod config: %+v", cfg)
		}
	})

	cases := []struct {
		name string
		env  map[string]string
	}{
		{"default admin login admin@example.com", map[string]string{"PRAXIS_IDENTITY_INITIAL_ADMIN_LOGIN": "admin@example.com"}},
		{"default admin user-admin", map[string]string{"PRAXIS_IDENTITY_INITIAL_ADMIN_USER_ID": "user-admin"}},
		{"development default password", map[string]string{"AUTH_DEFAULT_PASSWORD": developmentAdminPassword}},
		{"common default password", map[string]string{"AUTH_DEFAULT_PASSWORD": "password123"}},
		{"rotation disabled in production", map[string]string{"AUTH_INITIAL_CREDENTIAL_ROTATION_REQUIRED": "false"}},
		{"forbidden break-glass audit disable env", map[string]string{"PRAXIS_BREAK_GLASS_DISABLE_AUDIT": "true"}},
		{"forbidden default admin password env", map[string]string{"DEFAULT_ADMIN_PASSWORD": "any"}},
		{"break-glass session TTL exceeds 15m", map[string]string{"PRAXIS_BREAK_GLASS_SESSION_TTL": "16m"}},
	}
	for _, tc := range cases {
		t.Run(tc.name, func(t *testing.T) {
			setValidProdEnv(t)
			for k, v := range tc.env {
				t.Setenv(k, v)
			}
			if _, err := ConfigFromEnvironment(); err == nil {
				t.Fatalf("expected ConfigFromEnvironment to fail closed for %s", tc.name)
			}
		})
	}

	t.Run("Run fails closed programmatically on default admin in production", func(t *testing.T) {
		err := Run(t.Context(), Config{
			Environment:          "production",
			BreakGlassSessionTTL: 10 * time.Minute,
			InitialTenant: InitialTenantConfig{
				AdminUserID:                       "user-admin",
				AdminLoginID:                      "admin@example.com",
				AdminPassword:                     developmentAdminPassword,
				InitialCredentialRotationRequired: true,
			},
		})
		if err == nil {
			t.Fatal("expected Run to fail closed for default admin in production")
		}
	})
}
