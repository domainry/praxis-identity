package oauth

import (
	"context"
	"database/sql"
	"encoding/json"
	"net/http/httptest"
	"strings"
	"testing"

	sdk "github.com/domainry/domainry-identity-sdk"
	app "github.com/domainry/praxis-identity/internal/domain/oauthapp"
	storage "github.com/domainry/praxis-identity/internal/runtimebindings/oauth"
	_ "modernc.org/sqlite"
)

type testRegistrar struct{}

func (testRegistrar) ApplyOwnedMigration(ctx context.Context, _ string, _ uint, _, _ string, apply func(context.Context) error) error {
	return apply(ctx)
}

func TestTenantApplications(t *testing.T) {
	db, err := sql.Open("sqlite", ":memory:")
	if err != nil {
		t.Fatal(err)
	}
	defer db.Close()
	db.SetMaxOpenConns(1)
	store := storage.New(db)
	if err = store.Prepare(t.Context(), testRegistrar{}); err != nil {
		t.Fatal(err)
	}
	s := sdk.SessionView{TenantID: "company", SubjectID: "member", User: sdk.User{UserID: "member", Email: "example@test.com", Name: "Test"}}
	p := provider{origin: "https://console.example.com", store: store, session: func(context.Context, string) (sdk.SessionView, error) { return s, nil }}
	call := func(body string, status int) string {
		t.Helper()
		method := "POST"
		if body == "" {
			method = "GET"
		}
		r := httptest.NewRequest(method, ManagementPath, strings.NewReader(body))
		r.Header.Set("Authorization", "Bearer user")
		r.Header.Set("Origin", p.origin)
		r.Header.Set("Content-Type", "application/json")
		r.Header.Set("Idempotency-Key", random())
		w := httptest.NewRecorder()
		p.handler().ServeHTTP(w, r)
		if w.Code != status {
			t.Fatalf("status %d want %d", w.Code, status)
		}
		return w.Body.String()
	}
	call("", 403)
	s.Permissions = []string{"auth.providers.setup"}
	for _, url := range []string{"http://example.com", "https://*.example.com", "https://example.com/?a=b", "https://user@example.com"} {
		call(`{"action":"create","name":"demo","scope":"profile","redirect_uri":"`+url+`"}`, 400)
	}
	var cred map[string]string
	if err = json.Unmarshal([]byte(call(`{"action":"create","name":"demo","scope":"profile","redirect_uri":"https://example.com/callback","members":["other"],"roles":["dev"]}`, 200)), &cred); err != nil {
		t.Fatal(err)
	}
	id := cred["client_id"]
	a, ok, err := p.lookup(t.Context(), id)
	if err != nil || !ok || a.Digest != hash(cred["client_secret"]) {
		t.Fatal("lookup failed")
	}
	if v := call("", 200); strings.Contains(v, a.Digest) || strings.Contains(v, cred["client_secret"]) || !strings.Contains(v, id) {
		t.Fatal("invalid public list")
	}
	if _, _, ok := p.identity(t.Context(), a, "Bearer session"); ok {
		t.Fatal("unlisted user")
	}
	s.Roles = []sdk.Role{{RoleID: "dev"}}
	info, _, ok := p.identity(t.Context(), a, "Bearer session")
	if !ok || info.Email != "" || info.Login != "" || info.Sub == "" {
		t.Fatal("profile scope")
	}
	rotate := `{"action":"rotate","client_id":"` + id + `","revision":1}`
	s.TenantID = "other"
	if strings.Contains(call("", 200), id) {
		t.Fatal("tenant leak")
	}
	call(rotate, 404)
	if _, _, ok := p.identity(t.Context(), a, "Bearer session"); ok {
		t.Fatal("foreign tenant")
	}
	s.TenantID = "company"
	call(rotate, 200)
	call(rotate, 409)
	b, ok, err := p.lookup(t.Context(), id)
	if err != nil || !ok || registration(a) == registration(b) || a.Digest == b.Digest {
		t.Fatal("stale grant")
	}
	call(`{"action":"disable","client_id":"`+id+`","revision":2}`, 200)
	if _, ok, _ := p.lookup(t.Context(), id); ok {
		t.Fatal("disabled application")
	}
	call(`{"action":"delete","client_id":"`+id+`","revision":3}`, 200)
	events, err := store.Events(t.Context(), "company", id)
	if err != nil || len(events) != 4 {
		t.Fatal("audit events", events, err)
	}
	if events, err = store.Events(t.Context(), "other", id); err != nil || len(events) != 0 {
		t.Fatal("tenant audit")
	}
}

var _ app.Registry = (*storage.Store)(nil)
