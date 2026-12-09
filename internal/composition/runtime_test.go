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
	t.Setenv("PRAXIS_IDENTITY_RUNTIME_ISSUER", "https://identity.example.com/runtime")
	t.Setenv("PRAXIS_RUNTIME_TOKEN_TTL", "15m")
	t.Setenv("PRAXIS_RUNTIME_PREVIOUS_PUBLIC_KEY_FILES", "/secure/runtime-old-a.pub, /secure/runtime-old-b.pub")
	t.Setenv("HTTP_BIND_HOST", "127.0.0.1")
	t.Setenv("PORT", "8081")
	config, err := ConfigFromEnvironment()
	if err != nil {
		t.Fatal(err)
	}
	if config.Address != "127.0.0.1:8081" || config.RuntimeTokenTTL != 15*time.Minute ||
		config.ServiceTokenTTL != 5*time.Minute ||
		config.Database.Driver != "sqlite" || config.Database.SQLitePath != "data/identity.db" ||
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
		{name: "unavailable", check: func(context.Context) error { return errors.New("sensitive database detail") }, status: http.StatusServiceUnavailable, body: "unavailable\n"},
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

func TestProductionContainerUsesSingleGoIdentityEntryPoint(t *testing.T) {
	_, file, _, ok := runtime.Caller(0)
	if !ok {
		t.Fatal("source path unavailable")
	}
	containerfilePath := filepath.Clean(filepath.Join(filepath.Dir(file), "../../deploy/Containerfile"))
	content, err := os.ReadFile(containerfilePath)
	if err != nil {
		t.Fatal(err)
	}
	value := string(content)
	for _, required := range []string{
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
	for _, forbidden := range []string{"go run", "COPY frontend/node_modules", "AUTH_DEFAULT_PASSWORD", "AUTH_JWT_SECRET", "IDENTITY_DATA_SECRET_KEY"} {
		if strings.Contains(value, forbidden) {
			t.Errorf("production Containerfile contains forbidden build or credential path %q", forbidden)
		}
	}
}
