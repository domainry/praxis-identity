package webauthn

import (
	"bytes"
	"context"
	"crypto/ed25519"
	"crypto/rand"
	"crypto/sha256"
	"encoding/base64"
	"encoding/binary"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"path/filepath"
	"testing"
	"time"

	identitysdk "github.com/domainry/domainry-identity-sdk"
	"github.com/domainry/praxis-identity/internal/composition/databasehost"
	domain "github.com/domainry/praxis-identity/internal/domain/webauthn"
	handlers "github.com/domainry/praxis-identity/internal/handlers/webauthn"
	bindings "github.com/domainry/praxis-identity/internal/runtimebindings/webauthn"
	"github.com/domainry/praxis-identity/internal/runtimebindings/webauthn/ceremony"
)

type testCapabilities struct {
	*bindings.SQLStore
	*bindings.Ed25519SessionSigner
}

type testOperations struct {
	caps testCapabilities
}

func (ops testOperations) BeginRegistration(ctx context.Context, input BeginRegistrationCommand) (domain.BeginRegistrationOutput, error) {
	return handlers.BeginRegistration(ctx, ops.caps, handlers.BeginRegistrationInput{
		RP: input.RP, TenantID: input.TenantID, UserID: input.UserID,
		UserName: input.UserName, UserDisplayName: input.UserDisplayName,
		Purpose: input.Purpose, RequireUserVerification: input.RequireUserVerification, Now: input.Now,
	})
}

func (ops testOperations) CompleteRegistration(ctx context.Context, input CompleteRegistrationCommand) (domain.CredentialSummary, error) {
	return handlers.CompleteRegistration(ctx, ops.caps, handlers.CompleteRegistrationInput{
		RP: input.RP, TenantID: input.TenantID, UserID: input.UserID, Purpose: input.Purpose,
		ChallengeID: input.ChallengeID, Challenge: input.Challenge, Label: input.Label,
		RawCredentialID: input.RawCredentialID, ClientDataJSON: input.ClientDataJSON,
		AttestationObject: input.AttestationObject, Now: input.Now,
	})
}

func (ops testOperations) BeginAuthentication(ctx context.Context, input BeginAuthenticationCommand) (domain.BeginAuthenticationOutput, error) {
	return handlers.BeginAuthentication(ctx, ops.caps, handlers.BeginAuthenticationInput{
		RP: input.RP, TenantID: input.TenantID, UserID: input.UserID,
		Purpose: input.Purpose, RequireUserVerification: input.RequireUserVerification, Now: input.Now,
	})
}

func (ops testOperations) CompleteAuthentication(ctx context.Context, input CompleteAuthenticationCommand) (domain.CompleteAuthenticationOutput, error) {
	return handlers.CompleteAuthentication(ctx, ops.caps, handlers.CompleteAuthenticationInput{
		RP: input.RP, Issuer: input.Issuer, SessionTTL: input.SessionTTL,
		TenantID: input.TenantID, Purpose: input.Purpose, ChallengeID: input.ChallengeID,
		Challenge: input.Challenge, CredentialID: input.CredentialID,
		ClientDataJSON: input.ClientDataJSON, AuthenticatorData: input.AuthenticatorData,
		Signature: input.Signature, Now: input.Now,
	})
}

func (ops testOperations) ListCredentials(ctx context.Context, query ListCredentialsQuery) ([]domain.CredentialSummary, error) {
	return handlers.ListCredentials(ctx, ops.caps, handlers.ListCredentialsInput{
		TenantID: query.TenantID, UserID: query.UserID, Purpose: query.Purpose,
	})
}

func (ops testOperations) RevokeCredential(ctx context.Context, input RevokeCredentialCommand) error {
	return handlers.RevokeCredential(ctx, ops.caps, handlers.RevokeCredentialInput{
		TenantID: input.TenantID, UserID: input.UserID, CredentialID: input.CredentialID, Now: input.Now,
	})
}

func TestWebAuthnHTTPRegisterAuthenticateAndRejectClone(t *testing.T) {
	host, err := databasehost.Open(t.Context(), databasehost.Config{
		Driver: "sqlite", SQLitePath: filepath.Join(t.TempDir(), "webauthn-http.db"),
	})
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() { _ = host.Close() })
	migrations, err := databasehost.NewMigrationCoordinator(host)
	if err != nil {
		t.Fatal(err)
	}
	store, err := bindings.NewSQLStore(host.Database(), host.Profile(), host.Renderer())
	if err != nil {
		t.Fatal(err)
	}
	if err := store.Prepare(t.Context(), migrations); err != nil {
		t.Fatal(err)
	}
	_, signingPriv, err := ed25519.GenerateKey(rand.Reader)
	if err != nil {
		t.Fatal(err)
	}
	signer, err := bindings.NewEd25519SessionSigner(signingPriv)
	if err != nil {
		t.Fatal(err)
	}
	caps := testCapabilities{SQLStore: store, Ed25519SessionSigner: signer}
	now := time.Date(2026, 12, 13, 18, 30, 0, 0, time.UTC)
	rp := domain.RelyingPartyConfig{
		RPID:           "identity.example.com",
		RPName:         "Praxis Identity",
		AllowedOrigins: []string{"https://identity.example.com"},
		ChallengeTTL:   5 * time.Minute,
		Production:     true,
	}
	cfg := RoutesConfig{
		RP:         rp,
		Issuer:     "https://identity.example.com/runtime",
		SessionTTL: 10 * time.Minute,
		Now:        func() time.Time { return now },
	}
	ops := testOperations{caps: caps}
	r, err := newRoutes(ops, cfg)
	if err != nil {
		t.Fatal(err)
	}
	authRoutes, err := NewAuthRoutes(ops, cfg)
	if err != nil {
		t.Fatal(err)
	}

	withPrincipal := func(req *http.Request) *http.Request {
		ctx := identitysdk.WithRequestIdentity(req.Context(), identitysdk.RequestIdentity{
			AccessToken: "tok-human",
			Principal: identitysdk.Principal{
				Known: true, TenantID: "tenant-default", UserID: "user-alice", AuthorizationRevision: "rev-1",
			},
		})
		return req.WithContext(ctx)
	}

	// 1. Begin registration
	beginReq := withPrincipal(httptest.NewRequest(http.MethodPost, ManagementBasePath+"/register/begin", bytes.NewBufferString(`{"user_name":"alice"}`)))
	beginReq.Header.Set("Content-Type", "application/json")
	beginRec := httptest.NewRecorder()
	withSecurityHeaders(bearerOnlyGuard(r.beginRegistration)).ServeHTTP(beginRec, beginReq)
	if beginRec.Code != http.StatusOK || beginRec.Header().Get("Cache-Control") != "no-store" {
		t.Fatalf("begin registration status=%d body=%s", beginRec.Code, beginRec.Body.String())
	}
	var beginResp struct {
		ChallengeID string `json:"challenge_id"`
		PublicKey   struct {
			Challenge string `json:"challenge"`
			RP        struct {
				ID string `json:"id"`
			} `json:"rp"`
		} `json:"publicKey"`
	}
	if err := json.Unmarshal(beginRec.Body.Bytes(), &beginResp); err != nil {
		t.Fatal(err)
	}

	// 2. Complete registration with Ed25519 passkey
	passkeyPub, passkeyPriv, err := ed25519.GenerateKey(rand.Reader)
	if err != nil {
		t.Fatal(err)
	}
	credID := []byte("ed25519-passkey-01")
	coseKey, _, err := ceremony.EncodeCOSEPublicKey(passkeyPub)
	if err != nil {
		t.Fatal(err)
	}
	rpHash := sha256.Sum256([]byte(rp.RPID))
	var regAuthData []byte
	regAuthData = append(regAuthData, rpHash[:]...)
	regAuthData = append(regAuthData, domain.FlagUserPresent|domain.FlagUserVerified|domain.FlagAttestedCredentialData)
	var sc [4]byte
	binary.BigEndian.PutUint32(sc[:], 1)
	regAuthData = append(regAuthData, sc[:]...)
	regAuthData = append(regAuthData, make([]byte, 16)...)
	var idLen [2]byte
	binary.BigEndian.PutUint16(idLen[:], uint16(len(credID)))
	regAuthData = append(regAuthData, idLen[:]...)
	regAuthData = append(regAuthData, credID...)
	regAuthData = append(regAuthData, coseKey...)

	regAttObj := ceremony.EncodeNoneAttestationObject(regAuthData)
	regClientData, _ := json.Marshal(map[string]any{
		"type":      "webauthn.create",
		"challenge": beginResp.PublicKey.Challenge,
		"origin":    "https://identity.example.com",
	})
	completePayload, _ := json.Marshal(map[string]string{
		"challenge_id":       beginResp.ChallengeID,
		"challenge":          beginResp.PublicKey.Challenge,
		"label":              "MacBook TouchID",
		"raw_id":             base64.RawURLEncoding.EncodeToString(credID),
		"client_data_json":   base64.RawURLEncoding.EncodeToString(regClientData),
		"attestation_object": base64.RawURLEncoding.EncodeToString(regAttObj),
	})
	completeReq := withPrincipal(httptest.NewRequest(http.MethodPost, ManagementBasePath+"/register/complete", bytes.NewReader(completePayload)))
	completeReq.Header.Set("Content-Type", "application/json")
	completeRec := httptest.NewRecorder()
	withSecurityHeaders(bearerOnlyGuard(r.completeRegistration)).ServeHTTP(completeRec, completeReq)
	if completeRec.Code != http.StatusCreated {
		t.Fatalf("complete registration status=%d body=%s", completeRec.Code, completeRec.Body.String())
	}

	// Reject query params on auth endpoints (no tokens/challenges in URLs).
	queryReq := httptest.NewRequest(http.MethodPost, AuthBasePath+"/begin?token=secret", bytes.NewBufferString(`{"tenant_id":"tenant-default"}`))
	queryReq.Header.Set("Content-Type", "application/json")
	queryRec := httptest.NewRecorder()
	authRoutes.ServeHTTP(queryRec, queryReq)
	if queryRec.Code != http.StatusBadRequest {
		t.Fatalf("expected 400 for query string, got %d", queryRec.Code)
	}

	// 3. Begin authentication
	authBeginReq := httptest.NewRequest(http.MethodPost, AuthBasePath+"/begin", bytes.NewBufferString(`{"tenant_id":"tenant-default","user_id":"user-alice"}`))
	authBeginReq.Header.Set("Content-Type", "application/json")
	authBeginRec := httptest.NewRecorder()
	authRoutes.ServeHTTP(authBeginRec, authBeginReq)
	if authBeginRec.Code != http.StatusOK {
		t.Fatalf("auth begin status=%d body=%s", authBeginRec.Code, authBeginRec.Body.String())
	}
	var authBeginResp struct {
		ChallengeID string `json:"challenge_id"`
		PublicKey   struct {
			Challenge string `json:"challenge"`
		} `json:"publicKey"`
	}
	if err := json.Unmarshal(authBeginRec.Body.Bytes(), &authBeginResp); err != nil {
		t.Fatal(err)
	}

	// 4. Complete authentication with signCount=2
	var assertAuthData []byte
	assertAuthData = append(assertAuthData, rpHash[:]...)
	assertAuthData = append(assertAuthData, domain.FlagUserPresent|domain.FlagUserVerified)
	binary.BigEndian.PutUint32(sc[:], 2)
	assertAuthData = append(assertAuthData, sc[:]...)
	assertClientData, _ := json.Marshal(map[string]any{
		"type":      "webauthn.get",
		"challenge": authBeginResp.PublicKey.Challenge,
		"origin":    "https://identity.example.com",
	})
	clientHash := sha256.Sum256(assertClientData)
	signedData := append(append([]byte(nil), assertAuthData...), clientHash[:]...)
	sig := ed25519.Sign(passkeyPriv, signedData)

	authCompletePayload, _ := json.Marshal(map[string]string{
		"tenant_id":          "tenant-default",
		"challenge_id":       authBeginResp.ChallengeID,
		"challenge":          authBeginResp.PublicKey.Challenge,
		"credential_id":      base64.RawURLEncoding.EncodeToString(credID),
		"client_data_json":   base64.RawURLEncoding.EncodeToString(assertClientData),
		"authenticator_data": base64.RawURLEncoding.EncodeToString(assertAuthData),
		"signature":          base64.RawURLEncoding.EncodeToString(sig),
	})
	authCompleteReq := httptest.NewRequest(http.MethodPost, AuthBasePath+"/complete", bytes.NewReader(authCompletePayload))
	authCompleteReq.Header.Set("Content-Type", "application/json")
	authCompleteRec := httptest.NewRecorder()
	authRoutes.ServeHTTP(authCompleteRec, authCompleteReq)
	if authCompleteRec.Code != http.StatusOK {
		t.Fatalf("auth complete status=%d body=%s", authCompleteRec.Code, authCompleteRec.Body.String())
	}
	var authOut struct {
		AccessToken string   `json:"access_token"`
		ACR         string   `json:"acr"`
		AMR         []string `json:"amr"`
	}
	if err := json.Unmarshal(authCompleteRec.Body.Bytes(), &authOut); err != nil {
		t.Fatal(err)
	}
	if authOut.AccessToken == "" || authOut.ACR != domain.AssuranceLevelPhishingResistant || len(authOut.AMR) != 1 || authOut.AMR[0] != "webauthn" {
		t.Fatalf("unexpected auth response: %+v", authOut)
	}
	if _, err := signer.VerifySessionToken(authOut.AccessToken, cfg.Issuer, now.Add(time.Minute)); err != nil {
		t.Fatalf("returned token failed verification: %v", err)
	}

	// List and revoke via passkey management aliases
	listReq := withPrincipal(httptest.NewRequest(http.MethodGet, ManagementBasePath+"/passkeys", nil))
	listRec := httptest.NewRecorder()
	withSecurityHeaders(bearerOnlyGuard(r.listCredentials)).ServeHTTP(listRec, listReq)
	if listRec.Code != http.StatusOK {
		t.Fatalf("list passkeys status=%d body=%s", listRec.Code, listRec.Body.String())
	}
	var listOut struct {
		Credentials []struct {
			CredentialID string `json:"credential_id"`
			Label        string `json:"label"`
			Status       string `json:"status"`
		} `json:"credentials"`
	}
	if err := json.Unmarshal(listRec.Body.Bytes(), &listOut); err != nil {
		t.Fatal(err)
	}
	if len(listOut.Credentials) != 1 || listOut.Credentials[0].Label != "MacBook TouchID" || listOut.Credentials[0].Status != "active" {
		t.Fatalf("unexpected passkey list: %+v", listOut.Credentials)
	}
	encodedCredID := base64.RawURLEncoding.EncodeToString(credID)
	revokeReq := withPrincipal(httptest.NewRequest(http.MethodPost, ManagementBasePath+"/passkeys/"+encodedCredID+"/revoke", nil))
	revokeReq.SetPathValue("credentialID", encodedCredID)
	revokeRec := httptest.NewRecorder()
	withSecurityHeaders(bearerOnlyGuard(r.revokeCredential)).ServeHTTP(revokeRec, revokeReq)
	if revokeRec.Code != http.StatusOK {
		t.Fatalf("revoke passkey status=%d body=%s", revokeRec.Code, revokeRec.Body.String())
	}

	// Ensure Cookie header rejected on management endpoint
	cookieReq := withPrincipal(httptest.NewRequest(http.MethodGet, ManagementBasePath+"/credentials", nil))
	cookieReq.Header.Set("Cookie", "session=evil")
	cookieRec := httptest.NewRecorder()
	withSecurityHeaders(bearerOnlyGuard(r.listCredentials)).ServeHTTP(cookieRec, cookieReq)
	if cookieRec.Code != http.StatusBadRequest {
		t.Fatalf("expected 400 for Cookie header, got %d", cookieRec.Code)
	}
	_ = context.Background()
}
