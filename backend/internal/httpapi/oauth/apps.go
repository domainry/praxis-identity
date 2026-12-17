package oauth

import (
	"context"
	"encoding/json"
	"errors"
	"io"
	"net/http"
	"slices"
	"strconv"
	"strings"

	app "github.com/domainry/praxis-identity/internal/domain/oauthapp"
)

const ManagementPath = "/api/identity-management/v1/sso/oauth-apps"

func (p *provider) system(id string, c client) app.Application {
	return app.Application{ID: id, Tenant: c.Tenant, Digest: hash(c.Secret), Permission: c.Permission, Enabled: true, Managed: true, Settings: app.Settings{Name: id, Redirect: c.Redirect, Scope: "profile email"}}
}
func (p *provider) lookup(ctx context.Context, id string) (app.Application, bool, error) {
	if c, ok := p.clients[id]; ok {
		return p.system(id, c), true, nil
	}
	if !strings.HasPrefix(id, "px_") {
		return app.Application{}, false, nil
	}
	a, ok, err := p.store.Find(ctx, id)
	return a, ok && a.Enabled, err
}
func registration(a app.Application) string {
	return hash(strings.Join([]string{a.Tenant, a.ID, a.Redirect, a.Permission, a.Digest, strconv.FormatInt(a.Revision, 10)}, "\x00"))
}
func validSettings(s app.Settings) bool {
	if s.Name == "" || len(s.Name) > 180 || len(s.Description) > 1200 || !validURL(s.Redirect) || len(s.Redirect) > 2048 || strings.ContainsAny(s.Redirect, "* \\\r\n\t") || (s.Scope != "profile" && s.Scope != "profile email") {
		return false
	}
	if len(s.Members)+len(s.Roles) > 100 {
		return false
	}
	for _, values := range [][]string{s.Members, s.Roles} {
		for _, v := range values {
			if strings.TrimSpace(v) == "" || len(v) > 160 {
				return false
			}
		}
	}
	return true
}
func (p *provider) manage(w http.ResponseWriter, r *http.Request) {
	token, ok := strings.CutPrefix(r.Header.Get("Authorization"), "Bearer ")
	if !ok || token == "" {
		fail(w, 401, "unauthorized")
		return
	}
	s, err := p.session(r.Context(), token)
	if err != nil || s.MustChangePassword || s.TenantID == "" || s.User.UserID == "" || string(s.SubjectID) != s.User.UserID || !slices.Contains(s.Permissions, "auth.providers.setup") {
		fail(w, 403, "forbidden")
		return
	}
	tenant := string(s.TenantID)
	ctx := r.Context()
	if r.Method == "GET" {
		if id := r.URL.Query().Get("client_id"); id != "" {
			events, err := p.store.Events(ctx, tenant, id)
			if err != nil {
				fail(w, 503, "unavailable")
				return
			}
			write(w, 200, events)
			return
		}
		apps, err := p.store.List(ctx, tenant)
		if err != nil {
			fail(w, 503, "unavailable")
			return
		}
		for id, c := range p.clients {
			if c.Tenant == tenant {
				apps = append(apps, p.system(id, c))
			}
		}
		write(w, 200, map[string]any{"origin": p.origin, "items": apps})
		return
	}
	if r.Header.Get("Origin") != p.origin || r.Header.Get("Content-Type") != "application/json" || r.Header.Get("Cookie") != "" || r.Header.Get("Idempotency-Key") == "" {
		fail(w, 403, "forbidden")
		return
	}
	var in struct {
		app.Settings
		Action   string `json:"action"`
		ID       string `json:"client_id"`
		Revision int64  `json:"revision"`
	}
	d := json.NewDecoder(r.Body)
	d.DisallowUnknownFields()
	if d.Decode(&in) != nil || d.Decode(new(any)) != io.EOF {
		fail(w, 400, "invalid_request")
		return
	}
	a := app.Application{Tenant: tenant, Enabled: true}
	if in.Action != "create" {
		var found bool
		a, found, err = p.store.Find(ctx, in.ID)
		if err != nil {
			fail(w, 503, "unavailable")
			return
		}
		if !found || a.Tenant != tenant {
			fail(w, 404, "not_found")
			return
		}
		if a.Revision != in.Revision {
			fail(w, 409, "revision_conflict")
			return
		}
	}
	var secret string
	switch in.Action {
	case "create", "edit":
		in.Name = strings.TrimSpace(in.Name)
		in.Redirect = strings.TrimSpace(in.Redirect)
		if !validSettings(in.Settings) {
			fail(w, 400, "invalid_settings")
			return
		}
		a.Settings = in.Settings
		if in.Action == "create" {
			a.ID = "px_" + random()[:24]
		}
	case "rotate":
	case "enable", "disable":
		a.Enabled = in.Action == "enable"
	case "delete":
		if a.Enabled {
			fail(w, 409, "disable_first")
			return
		}
	default:
		fail(w, 400, "invalid_action")
		return
	}
	if in.Action == "create" || in.Action == "rotate" {
		secret = random()
		a.Digest = hash(secret)
	}
	err = p.store.Change(ctx, a, s.User.UserID, in.Action)
	if errors.Is(err, app.ErrConflict) {
		fail(w, 409, "revision_conflict")
		return
	}
	if err != nil {
		fail(w, 503, "unavailable")
		return
	}
	write(w, 200, map[string]string{"client_id": a.ID, "client_secret": secret})
}
