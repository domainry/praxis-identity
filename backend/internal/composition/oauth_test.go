package composition

import (
	oauthbindings "github.com/domainry/praxis-identity/internal/runtimebindings/oauth"
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"testing"
)

func TestOAuthMount(t *testing.T) {
	const origin = "http://127.0.0.1:31800"
	file := filepath.Join(t.TempDir(), "clients.json")
	if err := os.WriteFile(file, []byte(`{"grafana":{"secret":"0123456789abcdef0123456789abcdef","redirect_uri":"http://127.0.0.1:3300/login/generic_oauth","tenant":"tenant-default","permission":"monitoring.expert_link.read"}}`), 0600); err != nil {
		t.Fatal(err)
	}
	mux := http.NewServeMux()
	if err := mountOAuth(mux, Config{}, nil, nil); err != nil {
		t.Fatal(err)
	}
	probe := func(want int) {
		t.Helper()
		w := httptest.NewRecorder()
		mux.ServeHTTP(w, httptest.NewRequest("GET", "/oauth2/userinfo", nil))
		if w.Code != want {
			t.Fatalf("got status %d want %d", w.Code, want)
		}
	}
	probe(404)
	config := Config{OAuthOrigin: origin, OAuthClientsFile: file}
	if mountOAuth(mux, config, nil, oauthbindings.New(nil)) == nil {
		t.Fatal("accepted untrusted origin")
	}
	config.ManagementOrigins = []string{origin}
	if err := mountOAuth(mux, config, nil, oauthbindings.New(nil)); err != nil {
		t.Fatal(err)
	}
	probe(401)
}
