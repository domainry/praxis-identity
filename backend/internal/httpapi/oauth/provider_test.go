package oauth

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	sdk "github.com/domainry/domainry-identity-sdk"
	"github.com/domainry/praxis-identity/internal/composition/databasehost"
	pg "github.com/domainry/praxis-identity/internal/runtimebindings/oauth"
	"net/http"
	"net/http/httptest"
	"net/url"
	"os"
	"strings"
	"sync"
	"testing"
	"time"
)

func postgresStores(t *testing.T) (*pg.Store, *pg.Store, *databasehost.Host) {
	t.Helper()
	dsn := os.Getenv("PRAXIS_IDENTITY_OAUTH_TEST_DSN")
	if dsn == "" {
		t.Skip("set PRAXIS_IDENTITY_OAUTH_TEST_DSN for PostgreSQL OAuth tests")
	}
	u, err := url.Parse(dsn)
	if err != nil || (u.Scheme != "postgres" && u.Scheme != "postgresql") {
		t.Fatal("expected a PostgreSQL test URL")
	}
	open := func(schema string) *databasehost.Host {
		host, err := databasehost.Open(t.Context(), databasehost.Config{Driver: "postgres", DSN: u.String(), Schema: schema})
		if err != nil {
			t.Fatal(err)
		}
		t.Cleanup(func() { host.Close() })
		return host
	}
	admin := open("public")
	schema := fmt.Sprintf("test_oauth_%d", time.Now().UnixNano())
	if _, err = admin.Database().ExecContext(t.Context(), "CREATE SCHEMA "+schema); err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() {
		if _, err := admin.Database().ExecContext(context.Background(), "DROP SCHEMA "+schema+" CASCADE"); err != nil {
			t.Error(err)
		}
	})
	q := u.Query()
	q.Set("search_path", schema)
	u.RawQuery = q.Encode()
	connect := func() (*pg.Store, *databasehost.Host) {
		host := open(schema)
		var current string
		if err := host.Database().QueryRowContext(t.Context(), "SELECT current_schema()").Scan(&current); err != nil || current != schema {
			t.Fatal("test schema isolation failed")
		}
		migrations, err := databasehost.NewMigrationCoordinator(host)
		if err != nil {
			t.Fatal(err)
		}
		store := pg.New(host.Database())
		if err := store.Prepare(t.Context(), migrations); err != nil {
			t.Fatal(err)
		}
		return store, host
	}
	first, _ := connect()
	second, host := connect()
	return first, second, host
}

func TestGrafanaAuthorization(t *testing.T) {
	c := client{strings.Repeat("s", 48), "http://127.0.0.1:3300/login/generic_oauth", "tenant-default", "monitoring.expert_link.read"}
	session := func(_ context.Context, token string) (sdk.SessionView, error) {
		if token != "valid" {
			return sdk.SessionView{}, errors.New("invalid token")
		}
		return sdk.SessionView{TenantID: "tenant-default", SubjectID: "123", User: sdk.User{UserID: "123", Email: "admin@example.com", Name: "Administrator"}, Permissions: []string{c.Permission}}, nil
	}
	first, second, host := postgresStores(t)
	p := provider{origin: "http://127.0.0.1:31800", session: session, clients: map[string]client{"grafana": c}, store: first}
	if err := p.validate(); err != nil {
		t.Fatal(err)
	}
	replica := p
	replica.store = second
	active := p.handler()
	send := func(r *http.Request, status int) *httptest.ResponseRecorder {
		t.Helper()
		w := httptest.NewRecorder()
		active.ServeHTTP(w, r)
		if w.Code != status {
			t.Fatalf("%s: %d instead of %d", r.URL.Path, w.Code, status)
		}
		return w
	}
	v := random()
	q := url.Values{"state": {"state"}, "client_id": {"grafana"}, "response_type": {"code"}, "redirect_uri": {c.Redirect}, "scope": {"profile email"}, "code_challenge": {hash(v)}, "code_challenge_method": {"S256"}}
	start := func(status int) *httptest.ResponseRecorder {
		return send(httptest.NewRequest("GET", "/oauth2/authorize?"+q.Encode(), nil), status)
	}
	q.Set("redirect_uri", c.Redirect+"/other")
	start(400)
	q.Set("redirect_uri", c.Redirect)
	q.Set("code_challenge_method", "plain")
	start(400)
	q.Set("code_challenge_method", "S256")
	res := start(303).Result()
	target, _ := res.Location()
	approve := func(cookie bool, status int) *httptest.ResponseRecorder {
		body := fmt.Sprintf(`{"request":%q}`, target.Query().Get("praxis_oauth"))
		r := httptest.NewRequest("POST", "/oauth2/approve", strings.NewReader(body))
		if cookie {
			r.AddCookie(res.Cookies()[0])
		}
		r.Header.Set("Origin", p.origin)
		r.Header.Set("Content-Type", "application/json")
		r.Header.Set("Authorization", "Bearer valid")
		return send(r, status)
	}
	active = replica.handler()
	approve(false, 403)
	var out struct{ Redirect string }
	json.Unmarshal(approve(true, 200).Body.Bytes(), &out)
	approve(true, 403)
	callback, _ := url.Parse(out.Redirect)
	if callback.Query().Get("state") != "state" || !strings.HasPrefix(out.Redirect, c.Redirect+"?") {
		t.Fatal("invalid redirect")
	}
	form := url.Values{"code": {callback.Query().Get("code")}, "grant_type": {"authorization_code"}, "redirect_uri": {c.Redirect}, "code_verifier": {v}}
	exchange := func(secret string, status int) *httptest.ResponseRecorder {
		r := httptest.NewRequest("POST", "/oauth2/token", strings.NewReader(form.Encode()))
		r.Header.Set("Content-Type", "application/x-www-form-urlencoded")
		r.SetBasicAuth("grafana", secret)
		return send(r, status)
	}
	exchange("bad", 401)
	var tok struct {
		Access string `json:"access_token"`
	}
	// Race the same code through two independent handlers and DB pools.
	handlers := []http.Handler{p.handler(), replica.handler()}
	responses := make([]*httptest.ResponseRecorder, 12)
	startRace := make(chan struct{})
	var wg sync.WaitGroup
	for i := range responses {
		wg.Add(1)
		go func() {
			defer wg.Done()
			req := httptest.NewRequest("POST", "/oauth2/token", strings.NewReader(form.Encode()))
			req.Header.Set("Content-Type", "application/x-www-form-urlencoded")
			req.SetBasicAuth("grafana", c.Secret)
			responses[i] = httptest.NewRecorder()
			<-startRace
			handlers[i%2].ServeHTTP(responses[i], req)
		}()
	}
	close(startRace)
	wg.Wait()
	successes := 0
	for _, rr := range responses {
		switch rr.Code {
		case 200:
			successes++
			if err := json.Unmarshal(rr.Body.Bytes(), &tok); err != nil {
				t.Fatal(err)
			}
		case 400:
			if !strings.Contains(rr.Body.String(), "invalid_grant") {
				t.Fatal(rr.Body.String())
			}
		default:
			t.Fatalf("unexpected status %d", rr.Code)
		}
	}
	if successes != 1 || tok.Access == "" {
		t.Fatalf("successful redemptions: %d", successes)
	}
	active = p.handler()
	exchange(c.Secret, 400)
	r := httptest.NewRequest("GET", "/oauth2/userinfo", nil)
	send(r, 401)
	r.Header.Set("Authorization", "Bearer "+tok.Access)
	var u profile
	json.Unmarshal(send(r, 200).Body.Bytes(), &u)
	if u.Login != "admin@example.com" || u.Sub == "" || u.Name != "Administrator" {
		t.Fatal(u)
	}
	active = replica.handler()
	send(r, 200)
	var digest string
	if err := host.Database().QueryRowContext(t.Context(), "SELECT digest FROM praxis_identity_oauth_grants WHERE stage='access'").Scan(&digest); err != nil || digest != hash(tok.Access) {
		t.Fatal("unexpected token storage")
	}
	expire := func() {
		if _, err := host.Database().ExecContext(t.Context(), "UPDATE praxis_identity_oauth_grants SET expires_at=now()-interval '1 second'"); err != nil {
			t.Fatal(err)
		}
	}
	expire()
	send(r, 401)
	res = start(303).Result()
	target, _ = res.Location()
	json.Unmarshal(approve(true, 200).Body.Bytes(), &out)
	callback, _ = url.Parse(out.Redirect)
	form.Set("code", callback.Query().Get("code"))
	form.Set("code_verifier", random())
	exchange(c.Secret, 400)
	form.Set("code_verifier", v)
	expire()
	exchange(c.Secret, 400)
	res = start(303).Result()
	target, _ = res.Location()
	expire()
	approve(true, 403)
	if err := first.Purge(t.Context()); err != nil {
		t.Fatal(err)
	}
	var count int
	if err := host.Database().QueryRowContext(t.Context(), "SELECT count(*) FROM praxis_identity_oauth_grants").Scan(&count); err != nil || count != 0 {
		t.Fatalf("cleanup failed: %d %v", count, err)
	}
	for _, denied := range []client{{Tenant: c.Tenant, Permission: "admin"}, {Tenant: "other", Permission: c.Permission}} {
		if _, _, ok := p.identity(t.Context(), p.system("grafana", denied), "Bearer valid"); ok {
			t.Fatal("unauthorized")
		}
	}
}
