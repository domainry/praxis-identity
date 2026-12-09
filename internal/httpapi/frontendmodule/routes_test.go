package frontendmodule

import (
	"bytes"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
)

func TestEmbeddedFrontendDistributionIsSelfConsistent(t *testing.T) {
	handler, err := NewRoutes()
	if err != nil {
		t.Fatal(err)
	}
	manifestRequest := httptest.NewRequest(http.MethodGet, manifestPath, nil)
	manifestResponse := httptest.NewRecorder()
	handler.ServeHTTP(manifestResponse, manifestRequest)
	if manifestResponse.Code != http.StatusOK || manifestResponse.Header().Get("Content-Type") != "application/json" ||
		manifestResponse.Header().Get("Cache-Control") != "no-store" || manifestResponse.Header().Get("Access-Control-Allow-Origin") != "" {
		t.Fatalf("manifest response: status=%d headers=%v", manifestResponse.Code, manifestResponse.Header())
	}
	var value descriptor
	if err := json.Unmarshal(manifestResponse.Body.Bytes(), &value); err != nil {
		t.Fatal(err)
	}
	if value.ModuleKey != "praxis-identity" || value.OwnerService != "praxis-identity" || value.FrontendEntry != assetPath ||
		len(value.APIBindings) != 1 || value.APIBindings[0].Audience != "praxis-identity" {
		t.Fatalf("descriptor=%+v", value)
	}

	assetRequest := httptest.NewRequest(http.MethodGet, assetPath, nil)
	assetResponse := httptest.NewRecorder()
	handler.ServeHTTP(assetResponse, assetRequest)
	if assetResponse.Code != http.StatusOK || assetResponse.Header().Get("Content-Type") != "text/javascript; charset=utf-8" ||
		assetResponse.Header().Get("Cache-Control") != "public, max-age=31536000, immutable" || assetResponse.Header().Get("ETag") == "" ||
		assetResponse.Header().Get("Access-Control-Allow-Origin") != "" || !strings.Contains(assetResponse.Body.String(), "mountPraxisIdentityModule") {
		t.Fatalf("asset response: status=%d headers=%v length=%d", assetResponse.Code, assetResponse.Header(), assetResponse.Body.Len())
	}
	for _, forbidden := range []string{
		"@layer base{", ":root,:host{", "*,:after,:before,::backdrop", "button,input,select,optgroup,textarea",
		".visible{", ".fixed{", ".container{", ".table{",
	} {
		if strings.Contains(assetResponse.Body.String(), forbidden) {
			t.Fatalf("asset contains host-global Tailwind CSS marker %q", forbidden)
		}
	}
	conditional := httptest.NewRequest(http.MethodGet, assetPath, nil)
	conditional.Header.Set("If-None-Match", assetResponse.Header().Get("ETag"))
	conditionalResponse := httptest.NewRecorder()
	handler.ServeHTTP(conditionalResponse, conditional)
	if conditionalResponse.Code != http.StatusNotModified || conditionalResponse.Body.Len() != 0 {
		t.Fatalf("conditional response: status=%d body=%q", conditionalResponse.Code, conditionalResponse.Body.String())
	}
}

func TestFrontendDistributionRejectsTampering(t *testing.T) {
	manifest, err := distribution.ReadFile("assets/module.json")
	if err != nil {
		t.Fatal(err)
	}
	asset, err := distribution.ReadFile("assets/" + assetName)
	if err != nil {
		t.Fatal(err)
	}
	tests := []struct {
		name     string
		manifest []byte
		asset    []byte
	}{
		{name: "asset", manifest: manifest, asset: append(bytes.Clone(asset), 0)},
		{name: "digest", manifest: bytes.Replace(manifest, []byte(`"content_digest_sha256": "`), []byte(`"content_digest_sha256": "00`), 1), asset: asset},
		{name: "audience", manifest: bytes.Replace(manifest, []byte(`"audience": "praxis-identity"`), []byte(`"audience": "praxis-code"`), 1), asset: asset},
		{name: "capability", manifest: bytes.Replace(manifest, []byte(`praxis_service_workload_key.read`), []byte(`praxis_service_workload_key.admin`), 1), asset: asset},
		{name: "entry", manifest: bytes.Replace(manifest, []byte(assetPath), []byte(`/tenant/uploaded.js`), 1), asset: asset},
		{name: "unknown field", manifest: bytes.Replace(manifest, []byte(`"schema":`), []byte(`"unexpected":true,"schema":`), 1), asset: asset},
	}
	for _, test := range tests {
		t.Run(test.name, func(t *testing.T) {
			if _, err := newRoutes(test.manifest, test.asset); err == nil {
				t.Fatal("tampered frontend distribution accepted")
			}
		})
	}
}

func TestFrontendRoutesAreExactAndReadOnly(t *testing.T) {
	handler, err := NewRoutes()
	if err != nil {
		t.Fatal(err)
	}
	tests := []struct {
		method string
		target string
		status int
	}{
		{method: http.MethodPost, target: manifestPath, status: http.StatusMethodNotAllowed},
		{method: http.MethodGet, target: manifestPath + "?tenant=tenant-a", status: http.StatusBadRequest},
		{method: http.MethodGet, target: ModuleBasePath + "/../module.json", status: http.StatusNotFound},
		{method: http.MethodGet, target: ModuleBasePath + "/other.js", status: http.StatusNotFound},
		{method: http.MethodHead, target: assetPath, status: http.StatusOK},
	}
	for _, test := range tests {
		t.Run(test.method+" "+test.target, func(t *testing.T) {
			request := httptest.NewRequest(test.method, test.target, nil)
			response := httptest.NewRecorder()
			handler.ServeHTTP(response, request)
			if response.Code != test.status {
				t.Fatalf("status=%d body=%q", response.Code, response.Body.String())
			}
			if response.Header().Get("X-Content-Type-Options") != "nosniff" || response.Header().Get("Access-Control-Allow-Origin") != "" {
				t.Fatalf("security headers=%v", response.Header())
			}
			if test.method == http.MethodHead && response.Body.Len() != 0 {
				t.Fatalf("HEAD returned body length=%d", response.Body.Len())
			}
		})
	}
}
