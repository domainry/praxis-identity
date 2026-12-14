package composition

import (
	"crypto/rand"
	"crypto/rsa"
	"crypto/x509"
	"crypto/x509/pkix"
	"encoding/base64"
	"encoding/json"
	"encoding/pem"
	"math/big"
	"net/http"
	"net/http/httptest"
	"net/url"
	"os"
	"strings"
	"testing"
	"time"

	"github.com/beevik/etree"
	"github.com/crewjam/saml"
	identitysdk "github.com/domainry/domainry-identity-sdk"
	"github.com/domainry/domainry-identity-sdk/browsergateway"
	identityremote "github.com/domainry/domainry-identity-sdk/remote"
	identityhttp "github.com/domainry/praxis-identity/internal/httpapi/identitymodule"
)

func exerciseSAMLLogin(t *testing.T, ownerRequest identityFixtureRequest, owner http.Handler, returnOrigin, callbackOrigin, loginDomain string) {
	const providerKey = "corporate_saml"
	const entityID = "praxis-fixture"
	const providerBase = "/api/auth/providers/" + providerKey
	callbackURL := callbackOrigin + providerBase + "/callback"
	returnURL := returnOrigin + "/auth/callback"
	idp, certificate := newSAMLFixtureProvider(t)
	idp.ServiceProviderProvider = samlFixtureServiceProvider{
		EntityID: entityID,
		SPSSODescriptors: []saml.SPSSODescriptor{{
			AssertionConsumerServices: []saml.IndexedEndpoint{{Binding: saml.HTTPPostBinding, Location: callbackURL}},
		}},
	}

	var saved struct {
		Provider struct {
			Enabled     bool   `json:"enabled"`
			RedirectURL string `json:"redirect_url"`
		} `json:"provider"`
	}
	readReviewResponse(t, ownerRequest(t, http.MethodPut, identityhttp.SSOManagementBasePath+"/providers/"+providerKey, "saml-fixture-config", map[string]any{
		"expected_revision": 0, "label": "Corporate SAML", "type": "saml",
		"issuer": idp.MetadataURL.String(), "auth_url": idp.SSOURL.String(), "client_id": entityID,
		"client_secret": certificate, "redirect_url": callbackURL, "auto_create_users": true,
		"default_role_key": "member", "role_mappings": []any{},
	}), http.StatusOK, &saved)
	if !saved.Provider.Enabled || saved.Provider.RedirectURL != callbackURL {
		t.Fatal("the saved SAML provider must advertise its verified callback")
	}

	mux := newEnterpriseBrowserGateway(t, owner)
	browserRequest := func(target, contentType, body string) *httptest.ResponseRecorder {
		response := httptest.NewRecorder()
		request := httptest.NewRequest(http.MethodPost, target, strings.NewReader(body))
		request.Header.Set("Content-Type", contentType)
		mux.ServeHTTP(response, request)
		return response
	}
	postJSON := func(target string, data map[string]string) *httptest.ResponseRecorder {
		body, err := json.Marshal(data)
		if err != nil {
			t.Fatal("encode the browser fixture request")
		}
		return browserRequest(target, "application/json", string(body))
	}

	var challenge identitysdk.ProviderChallenge
	var discovered []identitysdk.Provider
	discoverURL := returnOrigin + "/api/auth/providers/discover"
	readReviewResponse(t, postJSON(discoverURL, map[string]string{"enterprise_domain": "unknown.example.edu"}), http.StatusOK, &discovered)
	if discovered == nil || len(discovered) != 0 {
		t.Fatal("unknown domains must receive an empty provider list")
	}
	discovery := postJSON(discoverURL, map[string]string{"enterprise_domain": strings.ToUpper(loginDomain)})
	readReviewResponse(t, discovery, http.StatusOK, &discovered)
	if discovery.Header().Get("Cache-Control") != "no-store" || len(discovered) != 1 ||
		discovered[0].Key != providerKey || discovered[0].Type != "saml" || !discovered[0].Enabled ||
		discovered[0].Issuer != "" || discovered[0].RedirectURL != "" || discovered[0].AuthURL != "" {
		t.Fatal("the verified domain must disclose only configured sign-in options")
	}
	startURL := returnOrigin + providerBase + "/start"
	readReviewResponse(t, postJSON(startURL, map[string]string{"return_url": returnURL}), http.StatusForbidden, nil)
	readReviewResponse(t, postJSON(startURL, map[string]string{
		"return_url": returnURL, "enterprise_domain": loginDomain,
	}), http.StatusOK, &challenge)
	authn, err := saml.NewIdpAuthnRequest(idp, httptest.NewRequest(http.MethodGet, challenge.AuthURL, nil))
	if err != nil {
		t.Fatal("decode the SAML authentication request", err)
	}
	if err := authn.Validate(); err != nil {
		t.Fatal("the IdP rejected the SAML authentication request", err)
	}
	if authn.Request.AssertionConsumerServiceURL != callbackURL || authn.RelayState != challenge.State || challenge.State == "" {
		t.Fatal("the SAML login challenge must send the exact registered callback and relay state to the IdP")
	}
	if err := (saml.DefaultAssertionMaker{}).MakeAssertion(authn, &saml.Session{
		CreateTime: authn.Now, NameID: "fixture-subject",
		CustomAttributes: []saml.Attribute{
			{Name: "email", Values: []saml.AttributeValue{{Value: "fixture-member@" + loginDomain}}},
		},
	}); err != nil {
		t.Fatal("create the ordinary SAML assertion")
	}
	if err := authn.MakeResponse(); err != nil {
		t.Fatal("sign SAML assertion and response with ephemeral IdP key")
	}
	document := etree.NewDocument()
	document.SetRoot(authn.ResponseEl)
	xml, err := document.WriteToBytes()
	if err != nil {
		t.Fatal("marshal the signed SAML response")
	}
	form := url.Values{"RelayState": {authn.RelayState}, "SAMLResponse": {base64.StdEncoding.EncodeToString(xml)}}
	redirect := browserRequest(callbackURL, "application/x-www-form-urlencoded", form.Encode())
	readReviewResponse(t, redirect, http.StatusSeeOther, nil)
	destination, err := url.Parse(redirect.Header().Get("Location"))
	if err != nil {
		t.Fatal("gateway returned an invalid Console redirect")
	}
	authorizationCode, state := destination.Query().Get("code"), destination.Query().Get("state")
	destination.RawQuery = ""
	if destination.String() != returnURL || authorizationCode == "" || state != challenge.State {
		t.Fatal("callback must return a Praxis authorization code and the original state to the registered Console return")
	}
	repeatedCallback := browserRequest(callbackURL, "application/x-www-form-urlencoded", form.Encode())
	readReviewResponse(t, repeatedCallback, http.StatusForbidden, nil)
	if repeatedCallback.Header().Get("Location") != "" {
		t.Fatal("a callback retry must not return a second authorization code")
	}

	var session identitysdk.AuthSession
	exchangeURL := returnOrigin + "/api/auth/code/exchange"
	exchangeInput := map[string]string{"return_url": returnURL, "code": authorizationCode}
	exchange := postJSON(exchangeURL, exchangeInput)
	readReviewResponse(t, exchange, http.StatusOK, &session)
	if session.TenantID != "tenant-default" || session.User.Email != "fixture-member@"+loginDomain || session.AccessToken == "" || session.RefreshToken != "" {
		t.Fatal("code exchange must create a browser session for the configured tenant")
	}
	repeatedExchange := postJSON(exchangeURL, exchangeInput)
	readReviewResponse(t, repeatedExchange, http.StatusForbidden, nil)
	if len(repeatedExchange.Result().Cookies()) != 0 {
		t.Fatal("an exchanged code must not mint a second browser session")
	}
	for _, cookie := range exchange.Result().Cookies() {
		if cookie.Name == browsergateway.DefaultRefreshCookieName && cookie.HttpOnly && cookie.Value != "" {
			return
		}
	}
	t.Fatal("the browser session must keep the refresh credential in an HttpOnly cookie")
}

func newEnterpriseBrowserGateway(t *testing.T, owner http.Handler) http.Handler {
	t.Helper()
	transport := httptest.NewServer(owner)
	t.Cleanup(transport.Close)
	const applicationKey = "praxis-console"
	factory := identityremote.NewFactory(identityremote.Config{
		Endpoint: transport.URL, Issuer: "http://127.0.0.1:31810", Audience: applicationKey,
		BrowserApplicationCredential: "praxis-console-local-browser-credential-2026",
	})
	binding, err := factory.Open(t.Context(), identitysdk.ApplicationRef{ApplicationKey: applicationKey})
	if err != nil {
		t.Fatal("connect Console to the isolated Identity HTTP owner", err)
	}
	t.Cleanup(func() { _ = binding.Close(t.Context()) })
	gateway, err := browsergateway.New(binding, browsergateway.Config{
		ApplicationKey: applicationKey, AllowGlobalApplication: true,
	})
	if err != nil {
		t.Fatal("initialize the Console browser gateway for the isolated Identity", err)
	}
	mux := http.NewServeMux()
	if err := gateway.RegisterRoutes(mux, "/api"); err != nil {
		t.Fatal("mount the Console browser authentication routes", err)
	}
	return mux
}

type samlFixtureServiceProvider saml.EntityDescriptor

func (sp samlFixtureServiceProvider) GetServiceProvider(_ *http.Request, key string) (*saml.EntityDescriptor, error) {
	if key != sp.EntityID {
		return nil, os.ErrNotExist
	}
	metadata := saml.EntityDescriptor(sp)
	return &metadata, nil
}

func newSAMLFixtureProvider(t *testing.T) (*saml.IdentityProvider, string) {
	t.Helper()
	key, err := rsa.GenerateKey(rand.Reader, 2048)
	if err != nil {
		t.Fatal("generate the isolated IdP signing key")
	}
	now := time.Now()
	template := &x509.Certificate{
		SerialNumber: big.NewInt(1), Subject: pkix.Name{CommonName: "Praxis SAML fixture IdP"},
		NotBefore: now.Add(-time.Hour), NotAfter: now.Add(time.Hour),
		KeyUsage: x509.KeyUsageDigitalSignature,
	}
	der, err := x509.CreateCertificate(rand.Reader, template, template, &key.PublicKey, key)
	if err != nil {
		t.Fatal("issue the isolated IdP signing certificate")
	}
	cert, err := x509.ParseCertificate(der)
	if err != nil {
		t.Fatal("parse the isolated IdP signing certificate")
	}
	idp := &saml.IdentityProvider{
		Key: key, Certificate: cert,
		MetadataURL:     url.URL{Scheme: "https", Host: "fixture-idp.example.com", Path: "/metadata"},
		SSOURL:          url.URL{Scheme: "https", Host: "fixture-idp.example.com", Path: "/sso"},
		SignatureMethod: "http://www.w3.org/2001/04/xmldsig-more#rsa-sha256",
	}
	return idp, string(pem.EncodeToMemory(&pem.Block{Type: "CERTIFICATE", Bytes: der}))
}
