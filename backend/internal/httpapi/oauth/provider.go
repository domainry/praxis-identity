package oauth

import (
	"context"
	"crypto/rand"
	"crypto/sha256"
	"crypto/subtle"
	"encoding/base64"
	"encoding/json"
	"errors"
	"net/http"
	"net/url"
	"os"
	"regexp"
	"slices"
	"strings"

	sdk "github.com/domainry/domainry-identity-sdk"
	app "github.com/domainry/praxis-identity/internal/domain/oauthapp"
)

type client struct {
	Secret     string `json:"secret"`
	Redirect   string `json:"redirect_uri"`
	Tenant     string `json:"tenant"`
	Permission string `json:"permission"`
}
type profile struct {
	Sub   string `json:"sub"`
	Login string `json:"login,omitempty"`
	Email string `json:"email,omitempty"`
	Name  string `json:"name"`
}
type grant struct {
	application                       app.Application
	Client, State, Challenge, Binding string
	Profile                           profile
	Registration                      string
}
type provider struct {
	origin  string
	session SessionResolver
	clients map[string]client
	store   GrantStore
}

func random() string {
	var b [32]byte
	rand.Read(b[:])
	return base64.RawURLEncoding.EncodeToString(b[:])
}
func hash(v string) string {
	b := sha256.Sum256([]byte(v))
	return base64.RawURLEncoding.EncodeToString(b[:])
}
func equal(a, b string) bool { return a != "" && subtle.ConstantTimeCompare([]byte(a), []byte(b)) == 1 }

// GrantStore receives only SHA-256 digests of bearer credentials.
type GrantStore interface {
	app.Registry
	Create(context.Context, string, []byte) error
	Read(context.Context, string, string) ([]byte, error)
	Redeem(context.Context, string, string, []byte) (bool, error)
}

func (p *provider) load(ctx context.Context, stage, key string) (grant, bool, error) {
	if !challenge.MatchString(key) {
		return grant{}, false, nil
	}
	data, err := p.store.Read(ctx, stage, hash(key))
	if err != nil || data == nil {
		return grant{}, false, err
	}
	var g grant
	if err = json.Unmarshal(data, &g); err != nil {
		return grant{}, false, err
	}
	c, ok, err := p.lookup(ctx, g.Client)
	g.application = c
	return g, ok && g.Registration == registration(c), err
}

func (p *provider) redeem(ctx context.Context, key string, g grant) (string, error) {
	next := random()
	g.Binding, g.State = "", ""
	g.Challenge = ""
	data, err := json.Marshal(g)
	if err != nil {
		return "", err
	}
	ok, err := p.store.Redeem(ctx, hash(key), hash(next), data)
	if !ok || err != nil {
		return "", err
	}
	return next, nil
}
func write(w http.ResponseWriter, status int, v any) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	json.NewEncoder(w).Encode(v)
}
func fail(w http.ResponseWriter, status int, msg string) {
	write(w, status, map[string]string{"error": msg})
}

var challenge = regexp.MustCompile("^[a-zA-Z0-9_-]{43}$")
var verifier = regexp.MustCompile("^[a-zA-Z0-9._~-]{43,128}$")

func unique(q url.Values) bool {
	for _, v := range q {
		if len(v) != 1 {
			return false
		}
	}
	return true
}
func (p *provider) start(w http.ResponseWriter, r *http.Request) {
	q, err := url.ParseQuery(r.URL.RawQuery)
	id := q.Get("client_id")
	c, ok, lookupErr := p.lookup(r.Context(), id)
	if lookupErr != nil {
		fail(w, 503, "temporarily_unavailable")
		return
	}
	g := grant{Client: id, State: q.Get("state"), Challenge: q.Get("code_challenge")}
	if err != nil || !unique(q) || !ok || q.Get("redirect_uri") != c.Redirect || q.Get("response_type") != "code" || g.State == "" || len(g.State) > 1024 || q.Get("code_challenge_method") != "S256" || !challenge.MatchString(g.Challenge) || q.Get("scope") != c.Scope {
		fail(w, 400, "invalid_request")
		return
	}
	binding := random()
	g.Binding = hash(binding)
	g.Registration = registration(c)
	key := random()
	data, err := json.Marshal(g)
	if err != nil || p.store.Create(r.Context(), hash(key), data) != nil {
		fail(w, 503, "temporarily_unavailable")
		return
	}
	http.SetCookie(w, &http.Cookie{Name: "praxis_oauth_" + key, Value: binding, Path: "/oauth2/approve", MaxAge: 300, Secure: strings.HasPrefix(p.origin, "https://"), HttpOnly: true, SameSite: http.SameSiteLaxMode})
	http.Redirect(w, r, p.origin+"/?praxis_oauth="+key, 303)
}

// SessionResolver validates an access token scoped to Praxis Identity.
type SessionResolver func(context.Context, string) (sdk.SessionView, error)

func (p *provider) identity(ctx context.Context, c app.Application, bearer string) (profile, string, bool) {
	token, ok := strings.CutPrefix(bearer, "Bearer ")
	if !ok || token == "" {
		return profile{}, "", false
	}
	s, err := p.session(ctx, token)
	if err != nil || string(s.TenantID) != c.Tenant || s.SubjectID == "" || string(s.SubjectID) != s.User.UserID || s.MustChangePassword || (c.Permission != "" && !slices.Contains(s.Permissions, c.Permission)) {
		return profile{}, "", false
	}
	if len(c.Members)+len(c.Roles) > 0 && !slices.Contains(c.Members, s.User.UserID) && !slices.ContainsFunc(s.Roles, func(r sdk.Role) bool { return slices.Contains(c.Roles, r.RoleID) }) {
		return profile{}, "", false
	}
	info := profile{Sub: hash(c.Tenant + "\x00" + s.User.UserID), Name: s.User.Name}
	if c.Scope == "profile email" {
		if s.User.Email == "" {
			return profile{}, "", false
		}
		info.Email = s.User.Email
		info.Login = s.User.Email
	}
	return info, s.User.UserID, true
}

func (p *provider) approve(w http.ResponseWriter, r *http.Request) {
	var input struct {
		Request  string `json:"request"`
		Decision string `json:"decision"`
	}
	auth := r.Header.Get("Authorization")
	if r.Header.Get("Origin") != p.origin || r.Header.Get("Content-Type") != "application/json" || !strings.HasPrefix(auth, "Bearer ") || json.NewDecoder(r.Body).Decode(&input) != nil || !challenge.MatchString(input.Request) {
		fail(w, 403, "access_denied")
		return
	}
	cookie, err := r.Cookie("praxis_oauth_" + input.Request)
	if err != nil {
		fail(w, 403, "access_denied")
		return
	}
	g, ok, err := p.load(r.Context(), "request", input.Request)
	if err != nil {
		fail(w, 503, "temporarily_unavailable")
		return
	}
	if !ok || !equal(g.Binding, hash(cookie.Value)) {
		fail(w, 403, "access_denied")
		return
	}
	c := g.application
	var actor string
	g.Profile, actor, ok = p.identity(r.Context(), c, auth)
	if !ok {
		fail(w, 403, "access_denied")
		return
	}
	if !c.Managed && input.Decision == "" {
		write(w, 200, map[string]string{"name": c.Name, "client_id": c.ID, "redirect_uri": c.Redirect, "scope": c.Scope})
		return
	}
	if c.Managed {
		input.Decision = "allow"
	}
	if input.Decision != "allow" && input.Decision != "deny" {
		fail(w, 400, "invalid_request")
		return
	}
	code := random()
	params := url.Values{"state": {g.State}}
	if input.Decision == "deny" {
		params.Set("error", "access_denied")
	} else {
		params.Set("code", code)
	}
	g.Binding, g.State = "", ""
	data, err := json.Marshal(g)
	if err == nil {
		ok, err = p.store.Decide(r.Context(), c.Tenant, app.Event{Client: c.ID, Actor: actor, Action: input.Decision}, hash(input.Request), hash(code), data)
	}
	if err != nil {
		fail(w, 503, "temporarily_unavailable")
		return
	}
	if !ok {
		fail(w, 403, "access_denied")
		return
	}
	http.SetCookie(w, &http.Cookie{Name: cookie.Name, Path: "/oauth2/approve", MaxAge: -1, HttpOnly: true, Secure: strings.HasPrefix(p.origin, "https://")})
	write(w, 200, map[string]string{"redirect": c.Redirect + "?" + params.Encode()})
}
func (p *provider) token(w http.ResponseWriter, r *http.Request) {
	if r.URL.RawQuery != "" || r.ParseForm() != nil || !unique(r.PostForm) {
		fail(w, 400, "invalid_request")
		return
	}
	f := r.PostForm
	id, secret, ok := r.BasicAuth()
	if !ok {
		id, secret = f.Get("client_id"), f.Get("client_secret")
	}
	c, ok, lookupErr := p.lookup(r.Context(), id)
	if lookupErr != nil {
		fail(w, 503, "temporarily_unavailable")
		return
	}
	if !ok || !equal(c.Digest, hash(secret)) {
		fail(w, 401, "invalid_client")
		return
	}
	if f.Get("grant_type") != "authorization_code" || f.Get("redirect_uri") != c.Redirect || !verifier.MatchString(f.Get("code_verifier")) {
		fail(w, 400, "invalid_request")
		return
	}
	g, ok, err := p.load(r.Context(), "code", f.Get("code"))
	if err != nil {
		fail(w, 503, "temporarily_unavailable")
		return
	}
	if !ok || g.Client != id || registration(c) != g.Registration || !equal(g.Challenge, hash(f.Get("code_verifier"))) {
		fail(w, 400, "invalid_grant")
		return
	}
	token, err := p.redeem(r.Context(), f.Get("code"), g)
	if token == "" && err == nil {
		fail(w, 400, "invalid_grant")
		return
	}
	if err != nil {
		fail(w, 503, "temporarily_unavailable")
		return
	}
	write(w, 200, map[string]any{"token_type": "Bearer", "access_token": token, "expires_in": 120, "scope": c.Scope})
}
func (p *provider) info(w http.ResponseWriter, r *http.Request) {
	token, bearer := strings.CutPrefix(r.Header.Get("Authorization"), "Bearer ")
	g, ok, err := p.load(r.Context(), "access", token)
	if err != nil {
		fail(w, 503, "temporarily_unavailable")
		return
	}
	if !bearer || !ok {
		fail(w, 401, "invalid_token")
		return
	}
	write(w, 200, g.Profile)
}
func (p *provider) handler() http.Handler {
	mux := http.NewServeMux()
	mux.HandleFunc("GET "+ManagementPath, p.manage)
	mux.HandleFunc("POST "+ManagementPath, p.manage)
	mux.HandleFunc("GET /oauth2/authorize", p.start)
	mux.HandleFunc("POST /oauth2/approve", p.approve)
	mux.HandleFunc("POST /oauth2/token", p.token)
	mux.HandleFunc("GET /oauth2/userinfo", p.info)
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Cache-Control", "no-store")
		w.Header().Set("Referrer-Policy", "no-referrer")
		limit := int64(8192)
		if r.URL.Path == ManagementPath {
			limit = 32768
		}
		r.Body = http.MaxBytesReader(w, r.Body, limit)
		mux.ServeHTTP(w, r)
	})
}
func validURL(v string) bool {
	u, e := url.Parse(v)
	return e == nil && u.Hostname() != "" && u.User == nil && !strings.ContainsAny(v, "?#") && (u.Scheme == "https" || u.Scheme == "http" && (u.Hostname() == "127.0.0.1" || u.Hostname() == "localhost"))
}
func (p *provider) validate() error {
	if !validURL(p.origin) {
		return errors.New("invalid public origin")
	}
	for id, c := range p.clients {
		if id == "" || len(c.Secret) < 32 || !validURL(c.Redirect) || c.Tenant == "" || c.Permission == "" {
			return errors.New("invalid OAuth application registration")
		}
	}
	return nil
}

func New(origin, filename string, store GrantStore, session SessionResolver) (http.Handler, error) {
	p := provider{origin: origin, session: session, store: store}
	data := []byte("{}")
	var err error
	if filename != "" {
		data, err = os.ReadFile(filename)
	}
	if err != nil {
		return nil, err
	}
	if store == nil || session == nil || json.Unmarshal(data, &p.clients) != nil {
		return nil, errors.New("invalid OAuth configuration")
	}
	if err := p.validate(); err != nil {
		return nil, err
	}
	return p.handler(), nil
}
