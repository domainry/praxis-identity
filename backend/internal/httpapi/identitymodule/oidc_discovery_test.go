package identitymodule

import (
	"io"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
)

type oidcRoundTrip func(*http.Request) *http.Response

func (f oidcRoundTrip) RoundTrip(r *http.Request) (*http.Response, error) { return f(r), nil }

func TestOIDCDiscovery(t *testing.T) {
	const issuer = "https://id.example.com/tenant"
	const doc = `{"issuer":"https://id.example.com/tenant","authorization_endpoint":"https://id.example.com/login","token_endpoint":"https://id.example.com/token","userinfo_endpoint":"https://id.example.com/me","private":"not-for-console"}`
	for _, tc := range []struct {
		name, origin, input, body string
		upstream, want, calls     int
	}{
		{"valid", "https://console.example.com", issuer, doc, 200, 200, 1},
		{"full url", "https://console.example.com", issuer + discoverySuffix, doc, 200, 200, 1},
		{"wrong issuer", "https://console.example.com", issuer, strings.Replace(doc, "/tenant", "/other", 1), 200, 422, 1},
		{"invalid endpoint", "https://console.example.com", issuer, strings.Replace(doc, "https://id.example.com/token", "http://localhost/token", 1), 200, 502, 1},
		{"missing endpoints", "https://console.example.com", issuer, "{}", 200, 502, 1},
		{"duplicate", "https://console.example.com", issuer, strings.Replace(doc, "{", `{"issuer":"other",`, 1), 200, 502, 1},
		{"redirect", "https://console.example.com", issuer, doc, 302, 502, 1},
		{"loopback", "https://console.example.com", "https://127.0.0.1", doc, 200, 400, 0},
		{"untrusted", "https://foreign.example.com", issuer, doc, 200, 403, 0},
	} {
		t.Run(tc.name, func(t *testing.T) {
			calls := 0
			h := oidcDiscovery([]string{"https://console.example.com"}, oidcRoundTrip(func(req *http.Request) *http.Response {
				calls++
				if req.URL.String() != issuer+discoverySuffix || req.Header.Get("Authorization") != "" || req.Header.Get("Cookie") != "" {
					t.Fatal("unexpected discovery request")
				}
				return &http.Response{StatusCode: tc.upstream, Header: http.Header{"Location": {"https://foreign.example.com"}}, Body: io.NopCloser(strings.NewReader(tc.body))}
			}))
			req := httptest.NewRequest("POST", OIDCDiscoveryPath, strings.NewReader(`{"issuer":"`+tc.input+`"}`))
			req.Header.Set("Origin", tc.origin)
			req.Header.Set("Authorization", "Bearer admin-example")
			req.Header.Set("Content-Type", "application/json")
			res := httptest.NewRecorder()
			h.ServeHTTP(res, req)
			if calls != tc.calls || res.Code != tc.want || strings.Contains(res.Body.String(), "not-for-console") || tc.want == 200 && !strings.Contains(res.Body.String(), "userinfo_endpoint") {
				t.Fatal(calls, res.Code, res.Body.String())
			}
		})
	}
}
