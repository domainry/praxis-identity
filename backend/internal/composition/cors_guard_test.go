package composition

import (
	"net/http"
	"net/http/httptest"
	"testing"
)

func TestEnforceExactCORSBlocksArbitraryOriginReflectionAndInternalCORS(t *testing.T) {
	downstream := http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if origin := r.Header.Get("Origin"); origin != "" {
			w.Header().Set("Access-Control-Allow-Origin", origin)
			w.Header().Set("Access-Control-Allow-Credentials", "true")
		}
		w.WriteHeader(http.StatusOK)
		_, _ = w.Write([]byte(`{"ok":true}`))
	})
	handler := enforceExactCORS(downstream, []string{"http://127.0.0.1:31800", "https://console.example.com"})

	t.Run("strips reflected unauthorized origin", func(t *testing.T) {
		req := httptest.NewRequest(http.MethodGet, "/api/identity-management/v1/roles", nil)
		req.Header.Set("Origin", "https://evil.example.com")
		rec := httptest.NewRecorder()
		handler.ServeHTTP(rec, req)
		if rec.Header().Get("Access-Control-Allow-Origin") != "" || rec.Header().Get("Access-Control-Allow-Credentials") != "" {
			t.Fatalf("unauthorized CORS headers leaked: %v", rec.Header())
		}
	})

	t.Run("rejects unauthorized preflight OPTIONS", func(t *testing.T) {
		req := httptest.NewRequest(http.MethodOptions, "/api/identity-management/v1/roles", nil)
		req.Header.Set("Origin", "https://evil.example.com")
		rec := httptest.NewRecorder()
		handler.ServeHTTP(rec, req)
		if rec.Code != http.StatusForbidden || rec.Header().Get("Access-Control-Allow-Origin") != "" {
			t.Fatalf("unexpected preflight response: status=%d headers=%v", rec.Code, rec.Header())
		}
	})

	t.Run("allows canonical exact origin", func(t *testing.T) {
		req := httptest.NewRequest(http.MethodGet, "/api/identity-management/v1/roles", nil)
		req.Header.Set("Origin", "http://127.0.0.1:31800")
		rec := httptest.NewRecorder()
		handler.ServeHTTP(rec, req)
		if rec.Header().Get("Access-Control-Allow-Origin") != "http://127.0.0.1:31800" {
			t.Fatalf("expected allowed origin, got %v", rec.Header())
		}
	})

	t.Run("strips CORS on internal and ops paths even for allowed origin", func(t *testing.T) {
		for _, path := range []string{"/ready", "/live", "/metrics", "/internal/monitoring/v2/snapshot", "/praxis/public/service-principals/exchange"} {
			req := httptest.NewRequest(http.MethodGet, path, nil)
			req.Header.Set("Origin", "http://127.0.0.1:31800")
			rec := httptest.NewRecorder()
			handler.ServeHTTP(rec, req)
			if rec.Header().Get("Access-Control-Allow-Origin") != "" {
				t.Fatalf("path %s leaked CORS header: %v", path, rec.Header())
			}
		}
	})
}
