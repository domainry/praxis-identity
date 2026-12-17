package composition

import (
	"crypto"
	"crypto/rand"
	"crypto/rsa"
	"crypto/sha256"
	"encoding/base64"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"net/url"
	"sync/atomic"
	"testing"
	"time"

	identitysdk "github.com/domainry/domainry-identity-sdk"
)

// Use a one-use authorization code and a fresh signing key per test. Only the
// fixture hostname is mapped to this TLS server in the acceptance test binary.
func exerciseOIDCExchange(t *testing.T, browser http.Handler, challenge identitysdk.ProviderChallenge, issuer, clientID, secret, callback, returnURL, loginDomain string) {
	auth, err := url.Parse(challenge.AuthURL)
	if err != nil {
		t.Fatal(err)
	}
	q := auth.Query()
	key, err := rsa.GenerateKey(rand.Reader, 2048)
	if err != nil {
		t.Fatal(err)
	}
	enc := base64.RawURLEncoding.EncodeToString
	part := func(v any) string { b, _ := json.Marshal(v); return enc(b) }
	var exchanged atomic.Bool
	email := "oidc-member@" + loginDomain
	code := rand.Text()
	idp := httptest.NewTLSServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Content-Type", "application/json")
		send := json.NewEncoder(w).Encode
		switch r.URL.Path {
		case "/.well-known/openid-configuration":
			send(map[string]any{"issuer": issuer, "authorization_endpoint": issuer + "/authorize", "token_endpoint": issuer + "/token", "jwks_uri": issuer + "/keys", "id_token_signing_alg_values_supported": []string{"RS256"}})
		case "/keys":
			send(map[string]any{"keys": []any{map[string]string{"kid": "test", "alg": "RS256", "kty": "RSA", "use": "sig", "e": "AQAB", "n": enc(key.N.Bytes())}}})
		case "/token":
			id, pw, ok := r.BasicAuth()
			if !ok {
				id, pw = r.FormValue("client_id"), r.FormValue("client_secret")
			}
			digest := sha256.Sum256([]byte(r.FormValue("code_verifier")))
			if r.Method != "POST" || id != clientID || pw != secret || r.FormValue("grant_type") != "authorization_code" || r.FormValue("code") != code || r.FormValue("redirect_uri") != callback || enc(digest[:]) != q.Get("code_challenge") || exchanged.Swap(true) {
				t.Error("OIDC token request failed client, redirect, one-use code or PKCE checks")
				w.WriteHeader(400)
				return
			}
			now := time.Now()
			jwt := part(map[string]string{"kid": "test", "alg": "RS256", "typ": "JWT"}) + "." + part(map[string]any{"iss": issuer, "sub": "test-oidc-member", "aud": clientID, "nonce": q.Get("nonce"), "iat": now.Unix(), "exp": now.Add(time.Minute).Unix(), "email": email, "email_verified": true, "name": "Test Member"})
			hash := sha256.Sum256([]byte(jwt))
			sig, err := rsa.SignPKCS1v15(rand.Reader, key, crypto.SHA256, hash[:])
			if err != nil {
				t.Error(err)
				w.WriteHeader(500)
				return
			}
			send(map[string]any{"access_token": rand.Text(), "token_type": "Bearer", "expires_in": 60, "id_token": jwt + "." + enc(sig)})
		default:
			t.Error("unexpected IdP request")
			w.WriteHeader(404)
		}
	}))
	defer idp.Close()
	original := http.DefaultTransport
	target, err := url.Parse(idp.URL)
	if err != nil {
		t.Fatal(err)
	}
	http.DefaultTransport = oidcFixtureRoundTrip(func(req *http.Request) (*http.Response, error) {
		if req.URL.Host != "oidc-idp.example.edu" {
			return original.RoundTrip(req)
		}
		r := req.Clone(req.Context())
		r.URL.Host = target.Host
		return idp.Client().Transport.RoundTrip(r)
	})
	defer func() { http.DefaultTransport = original }()
	invoke := func() *httptest.ResponseRecorder {
		w := httptest.NewRecorder()
		browser.ServeHTTP(w, httptest.NewRequest("GET", callback+"?"+url.Values{"state": {challenge.State}, "code": {code}}.Encode(), nil))
		return w
	}
	reply := invoke()
	readReviewResponse(t, reply, http.StatusSeeOther, nil)
	dest, err := url.Parse(reply.Header().Get("Location"))
	if err != nil {
		t.Fatal(err)
	}
	params := dest.Query()
	dest.RawQuery = ""
	if !exchanged.Load() || dest.String() != returnURL || params.Get("state") != challenge.State || params.Get("code") == "" || params.Get("code") == code {
		t.Fatal("missing verified OIDC callback")
	}
	readReviewResponse(t, invoke(), http.StatusForbidden, nil)
	input := map[string]string{"return_url": returnURL, "code": params.Get("code")}
	exchange := func() *httptest.ResponseRecorder {
		return enterpriseBrowserPost(t, browser, authOrigin(returnURL)+"/api/auth/code/exchange", input)
	}
	var session identitysdk.AuthSession
	readReviewResponse(t, exchange(), http.StatusOK, &session)
	if session.TenantID != "tenant-default" || session.User.Email != email || session.AccessToken == "" || session.RefreshToken != "" {
		t.Fatal("OIDC session mapping failed")
	}
	readReviewResponse(t, exchange(), http.StatusForbidden, nil)
}
func authOrigin(raw string) string { u, _ := url.Parse(raw); return u.Scheme + "://" + u.Host }

type oidcFixtureRoundTrip func(*http.Request) (*http.Response, error)

func (f oidcFixtureRoundTrip) RoundTrip(r *http.Request) (*http.Response, error) { return f(r) }
