package runtimeidentity_test

import (
	"context"
	"crypto/ed25519"
	"crypto/rand"
	"crypto/sha256"
	"encoding/base64"
	"encoding/hex"
	"encoding/json"
	"errors"
	"fmt"
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"strings"
	"testing"
	"time"

	consumer "github.com/domainry/praxis-identity-sdk/runtimeidentity"
	domain "github.com/domainry/praxis-identity/internal/domain/runtimeidentity"
	issuer "github.com/domainry/praxis-identity/internal/runtimebindings/runtimeidentity"
)

const (
	testIssuer     = "https://identity.example.test"
	testAudience   = "praxis-llm-gateway"
	testCapability = "model.invoke"
	testTargetURI  = "https://gateway.example.test/v1/models"
)

type fixture struct {
	accessToken       string
	runtimePrivateKey ed25519.PrivateKey
	verifier          *consumer.Verifier
	now               time.Time
}

func newFixture(t *testing.T) fixture {
	t.Helper()
	_, signingPrivateKey, err := ed25519.GenerateKey(rand.Reader)
	if err != nil {
		t.Fatal(err)
	}
	runtimePublicKey, runtimePrivateKey, err := ed25519.GenerateKey(rand.Reader)
	if err != nil {
		t.Fatal(err)
	}
	thumbprint, err := domain.PublicKeyThumbprint(runtimePublicKey)
	if err != nil {
		t.Fatal(err)
	}
	now := time.Now().UTC().Truncate(time.Second)
	fencingRevision, err := domain.FencingRevision("fencing-token-0001")
	if err != nil {
		t.Fatal(err)
	}
	signer, err := issuer.NewEd25519Signer(signingPrivateKey)
	if err != nil {
		t.Fatal(err)
	}
	accessToken, err := signer.Issue(domain.PrincipalClaims{
		Issuer: testIssuer, Subject: "runtime:runtime-a", Audience: testAudience,
		TokenID:  base64.RawURLEncoding.EncodeToString([]byte("0123456789abcdef")),
		TenantID: "tenant-a", UserID: "user-a", RuntimeID: "runtime-a", ExecutionProfile: "standard", NodeID: "node-a",
		ImageDigest: "sha256:" + strings.Repeat("a", 64), FencingRevision: fencingRevision,
		Authorization: domain.AuthorizationSnapshot{AuthorizationRevision: "revision-a", Grants: []domain.CapabilityGrant{
			{Capability: testCapability, DataScopes: []string{"owner"}},
		}},
		Assurance: domain.RuntimeKeyAssurance, PublicKeyThumbprint: thumbprint,
		IssuedAt: now.Add(-time.Second), ExpiresAt: now.Add(15 * time.Minute),
	})
	if err != nil {
		t.Fatal(err)
	}
	publicKey := signingPrivateKey.Public().(ed25519.PublicKey)
	digest := sha256.Sum256(publicKey)
	replay, err := consumer.NewMemoryReplayStore(128)
	if err != nil {
		t.Fatal(err)
	}
	verifier, err := consumer.NewVerifier(testIssuer, map[string]ed25519.PublicKey{
		hex.EncodeToString(digest[:8]): publicKey,
	}, replay)
	if err != nil {
		t.Fatal(err)
	}
	return fixture{accessToken: accessToken, runtimePrivateKey: runtimePrivateKey, verifier: verifier, now: now}
}

func TestRequireValidatesRuntimePrincipalAndFreshDPoPProof(t *testing.T) {
	testFixture := newFixture(t)
	proof := signProof(t, testFixture.runtimePrivateKey, testFixture.accessToken, http.MethodGet, testTargetURI, testFixture.now, nil)
	var principal consumer.Principal
	handler, err := testFixture.verifier.Require(consumer.EndpointPolicy{
		Audience: testAudience, Capability: testCapability, PublicOrigin: "https://gateway.example.test",
	}, http.HandlerFunc(func(response http.ResponseWriter, request *http.Request) {
		var found bool
		principal, found = consumer.PrincipalFromContext(request.Context())
		if !found {
			t.Fatal("runtime principal missing from request context")
		}
		response.WriteHeader(http.StatusNoContent)
	}))
	if err != nil {
		t.Fatal(err)
	}
	request := httptest.NewRequest(http.MethodGet, "http://untrusted.internal/v1/models?credential=must-not-bind", nil)
	request.Header.Set("Authorization", "DPoP "+testFixture.accessToken)
	request.Header.Set("DPoP", proof)
	response := httptest.NewRecorder()
	handler.ServeHTTP(response, request)
	if response.Code != http.StatusNoContent || principal.TenantID != "tenant-a" || principal.RuntimeID != "runtime-a" {
		t.Fatalf("status=%d principal=%+v body=%s", response.Code, principal, response.Body.String())
	}
	grant, allowed := principal.Grant(testCapability)
	if !allowed || len(grant.DataScopes) != 1 || grant.DataScopes[0] != "owner" {
		t.Fatalf("grant=%+v allowed=%v", grant, allowed)
	}
	if response.Header().Get("Access-Control-Allow-Origin") != "" || response.Header().Get("Cache-Control") != "no-store" {
		t.Fatalf("security headers=%v", response.Header())
	}

	replayResponse := httptest.NewRecorder()
	handler.ServeHTTP(replayResponse, request.Clone(context.Background()))
	if replayResponse.Code != http.StatusUnauthorized {
		t.Fatalf("replayed proof status=%d", replayResponse.Code)
	}
}

func TestRuntimePrincipalRejectsBearerAndDPoPBindingBypasses(t *testing.T) {
	tests := []struct {
		name      string
		authorize func(fixture) string
		proof     func(*testing.T, fixture) string
		mutate    func(*http.Request)
	}{
		{name: "bearer downgrade", authorize: func(value fixture) string { return "Bearer " + value.accessToken }, proof: validProof},
		{name: "missing proof", authorize: validAuthorization},
		{
			name: "wrong method", authorize: validAuthorization,
			proof: func(t *testing.T, value fixture) string {
				return signProof(t, value.runtimePrivateKey, value.accessToken, http.MethodPost, testTargetURI, value.now, nil)
			},
		},
		{
			name: "wrong target", authorize: validAuthorization,
			proof: func(t *testing.T, value fixture) string {
				return signProof(t, value.runtimePrivateKey, value.accessToken, http.MethodGet, "https://evil.example.test/v1/models", value.now, nil)
			},
		},
		{
			name: "wrong token hash", authorize: validAuthorization,
			proof: func(t *testing.T, value fixture) string {
				return signProof(t, value.runtimePrivateKey, "stolen-token", http.MethodGet, testTargetURI, value.now, nil)
			},
		},
		{
			name: "wrong runtime key", authorize: validAuthorization,
			proof: func(t *testing.T, value fixture) string {
				_, attackerKey, err := ed25519.GenerateKey(rand.Reader)
				if err != nil {
					t.Fatal(err)
				}
				return signProof(t, attackerKey, value.accessToken, http.MethodGet, testTargetURI, value.now, nil)
			},
		},
		{
			name: "expired proof", authorize: validAuthorization,
			proof: func(t *testing.T, value fixture) string {
				return signProof(t, value.runtimePrivateKey, value.accessToken, http.MethodGet, testTargetURI, value.now.Add(-2*time.Minute), nil)
			},
		},
		{
			name: "duplicate proof header", authorize: validAuthorization, proof: validProof,
			mutate: func(request *http.Request) { request.Header.Add("DPoP", "attacker") },
		},
	}
	for _, test := range tests {
		t.Run(test.name, func(t *testing.T) {
			testFixture := newFixture(t)
			handler, err := testFixture.verifier.Require(consumer.EndpointPolicy{
				Audience: testAudience, Capability: testCapability, PublicOrigin: "https://gateway.example.test",
			}, http.HandlerFunc(func(http.ResponseWriter, *http.Request) { t.Fatal("invalid request reached handler") }))
			if err != nil {
				t.Fatal(err)
			}
			request := httptest.NewRequest(http.MethodGet, "http://internal.invalid/v1/models", nil)
			if test.authorize != nil {
				request.Header.Set("Authorization", test.authorize(testFixture))
			}
			if test.proof != nil {
				request.Header.Set("DPoP", test.proof(t, testFixture))
			}
			if test.mutate != nil {
				test.mutate(request)
			}
			response := httptest.NewRecorder()
			handler.ServeHTTP(response, request)
			if response.Code != http.StatusUnauthorized || response.Header().Get("WWW-Authenticate") != `DPoP error="invalid_dpop_proof"` ||
				strings.Contains(response.Body.String(), testFixture.accessToken) {
				t.Fatalf("status=%d headers=%v body=%s", response.Code, response.Header(), response.Body.String())
			}
		})
	}
}

func TestRuntimePrincipalRejectsDuplicateProofClaimsAndInsecurePublicOrigin(t *testing.T) {
	testFixture := newFixture(t)
	duplicatePayload := fmt.Sprintf(
		`{"jti":"%s","jti":"%s","htm":"GET","htu":"%s","iat":%d,"ath":"%s"}`,
		base64.RawURLEncoding.EncodeToString([]byte("0123456789abcdef")),
		base64.RawURLEncoding.EncodeToString([]byte("fedcba9876543210")),
		testTargetURI,
		testFixture.now.Unix(),
		accessTokenHash(testFixture.accessToken),
	)
	proof := signProof(t, testFixture.runtimePrivateKey, testFixture.accessToken, http.MethodGet, testTargetURI, testFixture.now, []byte(duplicatePayload))
	_, err := testFixture.verifier.VerifyRequest(
		context.Background(), testFixture.accessToken, proof, http.MethodGet, testTargetURI,
		testAudience, testCapability, testFixture.now,
	)
	if !errors.Is(err, consumer.ErrForbidden) {
		t.Fatalf("duplicate proof claims err=%v", err)
	}
	if _, err := testFixture.verifier.Require(consumer.EndpointPolicy{
		Audience: testAudience, Capability: testCapability, PublicOrigin: "http://gateway.example.test",
	}, http.HandlerFunc(func(http.ResponseWriter, *http.Request) {})); err == nil {
		t.Fatal("non-loopback plaintext HTTP public origin accepted")
	}
}

func TestVerifierDevelopmentHTTPHostsAreExplicit(t *testing.T) {
	publicKey, _, err := ed25519.GenerateKey(rand.Reader)
	if err != nil {
		t.Fatal(err)
	}
	replay, err := consumer.NewMemoryReplayStore(16)
	if err != nil {
		t.Fatal(err)
	}
	keys := map[string]ed25519.PublicKey{"key-a": publicKey}
	if _, err := consumer.NewVerifierWithOptions(
		testIssuer, keys, replay,
		consumer.VerifierOptions{DevelopmentHTTPHosts: []string{"llm-gateway"}},
	); err == nil {
		t.Fatal("development HTTP host accepted outside development mode")
	}
	verifier, err := consumer.NewVerifierWithOptions(
		testIssuer, keys, replay,
		consumer.VerifierOptions{Development: true, DevelopmentHTTPHosts: []string{"llm-gateway"}},
	)
	if err != nil {
		t.Fatalf("explicit development HTTP host rejected: %v", err)
	}
	policy := consumer.EndpointPolicy{Audience: testAudience, Capability: testCapability}
	policy.PublicOrigin = "http://llm-gateway:31940"
	if _, err := verifier.Require(policy, http.HandlerFunc(func(http.ResponseWriter, *http.Request) {})); err != nil {
		t.Fatalf("approved development public origin rejected: %v", err)
	}
	policy.PublicOrigin = "http://secret:31942"
	if _, err := verifier.Require(policy, http.HandlerFunc(func(http.ResponseWriter, *http.Request) {})); err == nil {
		t.Fatal("unapproved development public origin accepted")
	}
}

func TestMemoryReplayStoreFailsClosedAtCapacity(t *testing.T) {
	store, err := consumer.NewMemoryReplayStore(1)
	if err != nil {
		t.Fatal(err)
	}
	now := time.Now().UTC()
	if consumed, err := store.Consume(context.Background(), "proof-a", now, now.Add(time.Minute)); err != nil || !consumed {
		t.Fatalf("first consume=%v err=%v", consumed, err)
	}
	if consumed, err := store.Consume(context.Background(), "proof-b", now, now.Add(time.Minute)); err == nil || consumed {
		t.Fatalf("full store consume=%v err=%v", consumed, err)
	}
	if consumed, err := store.Consume(context.Background(), "proof-a", now, now.Add(time.Minute)); err != nil || consumed {
		t.Fatalf("replay consume=%v err=%v", consumed, err)
	}
}

func TestLoadVerifierRejectsSymlinkedTrustBundle(t *testing.T) {
	publicKey, _, err := ed25519.GenerateKey(rand.Reader)
	if err != nil {
		t.Fatal(err)
	}
	digest := sha256.Sum256(publicKey)
	document := map[string]any{"keys": []map[string]string{{
		"kty": "OKP", "use": "sig", "alg": "EdDSA", "kid": hex.EncodeToString(digest[:8]),
		"crv": "Ed25519", "x": base64.RawURLEncoding.EncodeToString(publicKey),
	}}}
	content, err := json.Marshal(document)
	if err != nil {
		t.Fatal(err)
	}
	directory := t.TempDir()
	path := filepath.Join(directory, "jwks.json")
	if err := os.WriteFile(path, content, 0o600); err != nil {
		t.Fatal(err)
	}
	replay, err := consumer.NewMemoryReplayStore(8)
	if err != nil {
		t.Fatal(err)
	}
	if _, err := consumer.LoadVerifier(testIssuer, path, replay); err != nil {
		t.Fatalf("safe trust bundle rejected: %v", err)
	}
	link := filepath.Join(directory, "jwks-link.json")
	if err := os.Symlink(path, link); err != nil {
		t.Fatal(err)
	}
	if _, err := consumer.LoadVerifier(testIssuer, link, replay); err == nil {
		t.Fatal("symbolic-link trust bundle accepted")
	}
}

func validAuthorization(value fixture) string {
	return "DPoP " + value.accessToken
}

func validProof(t *testing.T, value fixture) string {
	return signProof(t, value.runtimePrivateKey, value.accessToken, http.MethodGet, testTargetURI, value.now, nil)
}

func signProof(
	t *testing.T,
	privateKey ed25519.PrivateKey,
	accessToken string,
	method string,
	targetURI string,
	issuedAt time.Time,
	rawPayload []byte,
) string {
	t.Helper()
	publicKey := privateKey.Public().(ed25519.PublicKey)
	header, err := json.Marshal(map[string]any{
		"alg": "EdDSA", "typ": "dpop+jwt",
		"jwk": map[string]string{"kty": "OKP", "crv": "Ed25519", "x": base64.RawURLEncoding.EncodeToString(publicKey)},
	})
	if err != nil {
		t.Fatal(err)
	}
	if rawPayload == nil {
		rawPayload, err = json.Marshal(map[string]any{
			"jti": base64.RawURLEncoding.EncodeToString([]byte("proof-0123456789")),
			"htm": method, "htu": targetURI, "iat": issuedAt.Unix(), "ath": accessTokenHash(accessToken),
		})
		if err != nil {
			t.Fatal(err)
		}
	}
	encodedHeader := base64.RawURLEncoding.EncodeToString(header)
	encodedPayload := base64.RawURLEncoding.EncodeToString(rawPayload)
	signingInput := encodedHeader + "." + encodedPayload
	return signingInput + "." + base64.RawURLEncoding.EncodeToString(ed25519.Sign(privateKey, []byte(signingInput)))
}

func accessTokenHash(accessToken string) string {
	digest := sha256.Sum256([]byte(accessToken))
	return base64.RawURLEncoding.EncodeToString(digest[:])
}
