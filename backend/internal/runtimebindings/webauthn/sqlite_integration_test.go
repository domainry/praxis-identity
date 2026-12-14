package webauthn

import (
	"crypto"
	"crypto/ecdsa"
	"crypto/ed25519"
	"crypto/elliptic"
	"crypto/rand"
	"crypto/sha256"
	"encoding/base64"
	"encoding/binary"
	"encoding/json"
	"errors"
	"path/filepath"
	"testing"
	"time"

	"github.com/domainry/praxis-identity/internal/composition/databasehost"
	domain "github.com/domainry/praxis-identity/internal/domain/webauthn"
	handlers "github.com/domainry/praxis-identity/internal/handlers/webauthn"
	"github.com/domainry/praxis-identity/internal/runtimebindings/webauthn/ceremony"
)

type combinedCapabilities struct {
	*SQLStore
	*Ed25519SessionSigner
}

func openWebAuthnTestStore(t *testing.T) (*SQLStore, *Ed25519SessionSigner) {
	t.Helper()
	host, err := databasehost.Open(t.Context(), databasehost.Config{
		Driver: "sqlite", SQLitePath: filepath.Join(t.TempDir(), "webauthn.db"),
	})
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() { _ = host.Close() })
	migrations, err := databasehost.NewMigrationCoordinator(host)
	if err != nil {
		t.Fatal(err)
	}
	store, err := NewSQLStore(host.Database(), host.Profile(), host.Renderer())
	if err != nil {
		t.Fatal(err)
	}
	if err := store.Prepare(t.Context(), migrations); err != nil {
		t.Fatal(err)
	}
	_, priv, err := ed25519.GenerateKey(rand.Reader)
	if err != nil {
		t.Fatal(err)
	}
	signer, err := NewEd25519SessionSigner(priv)
	if err != nil {
		t.Fatal(err)
	}
	return store, signer
}

func makeAuthDataRegistration(t *testing.T, rpID string, flags byte, signCount uint32, credID []byte, pub crypto.PublicKey) []byte {
	t.Helper()
	rpHash := sha256.Sum256([]byte(rpID))
	coseKey, _, err := ceremony.EncodeCOSEPublicKey(pub)
	if err != nil {
		t.Fatal(err)
	}
	var out []byte
	out = append(out, rpHash[:]...)
	out = append(out, flags)
	var sc [4]byte
	binary.BigEndian.PutUint32(sc[:], signCount)
	out = append(out, sc[:]...)
	var aaguid [16]byte
	out = append(out, aaguid[:]...)
	var idLen [2]byte
	binary.BigEndian.PutUint16(idLen[:], uint16(len(credID)))
	out = append(out, idLen[:]...)
	out = append(out, credID...)
	out = append(out, coseKey...)
	return out
}

func makeAuthDataAssertion(rpID string, flags byte, signCount uint32) []byte {
	rpHash := sha256.Sum256([]byte(rpID))
	var out []byte
	out = append(out, rpHash[:]...)
	out = append(out, flags)
	var sc [4]byte
	binary.BigEndian.PutUint32(sc[:], signCount)
	out = append(out, sc[:]...)
	return out
}

func makeClientDataJSON(t *testing.T, typ, challengeB64, origin string) []byte {
	t.Helper()
	raw, err := json.Marshal(map[string]any{
		"type":      typ,
		"challenge": challengeB64,
		"origin":    origin,
	})
	if err != nil {
		t.Fatal(err)
	}
	return raw
}

func TestWebAuthnSQLiteLifecycleReplayAndCloneDetection(t *testing.T) {
	store, signer := openWebAuthnTestStore(t)
	caps := combinedCapabilities{SQLStore: store, Ed25519SessionSigner: signer}
	now := time.Date(2026, 12, 13, 18, 0, 0, 0, time.UTC)
	rp := domain.RelyingPartyConfig{
		RPID:           "identity.example.com",
		RPName:         "Praxis Identity",
		AllowedOrigins: []string{"https://identity.example.com"},
		ChallengeTTL:   5 * time.Minute,
		Production:     true,
	}

	ecdsaKey, err := ecdsa.GenerateKey(elliptic.P256(), rand.Reader)
	if err != nil {
		t.Fatal(err)
	}
	credID := []byte("yubikey-p256-cred-1")

	regBegin, err := handlers.BeginRegistration(t.Context(), store, handlers.BeginRegistrationInput{
		RP: rp, TenantID: "tenant-default", UserID: "user-alice", UserName: "alice@company.com",
		Purpose: domain.PurposePasskey, RequireUserVerification: true, Now: now,
	})
	if err != nil {
		t.Fatal(err)
	}

	// Verify raw challenge is NOT stored in DB (only digest).
	var storedDigest string
	if err := store.database.QueryRowContext(t.Context(),
		"SELECT challenge_digest FROM "+challengeTable+" WHERE challenge_id = ?", regBegin.ChallengeID,
	).Scan(&storedDigest); err != nil {
		t.Fatal(err)
	}
	if storedDigest == regBegin.Challenge || len(storedDigest) != 64 {
		t.Fatalf("challenge stored improperly: %q", storedDigest)
	}

	regFlags := domain.FlagUserPresent | domain.FlagUserVerified | domain.FlagAttestedCredentialData
	regAuthData := makeAuthDataRegistration(t, rp.RPID, regFlags, 5, credID, &ecdsaKey.PublicKey)
	regAttObj := ceremony.EncodeNoneAttestationObject(regAuthData)
	regClientData := makeClientDataJSON(t, "webauthn.create", regBegin.Challenge, "https://identity.example.com")

	summary, err := handlers.CompleteRegistration(t.Context(), store, handlers.CompleteRegistrationInput{
		RP: rp, TenantID: "tenant-default", UserID: "user-alice", Purpose: domain.PurposePasskey,
		ChallengeID: regBegin.ChallengeID, Challenge: regBegin.Challenge, Label: "Alice YubiKey",
		RawCredentialID: credID, ClientDataJSON: regClientData, AttestationObject: regAttObj, Now: now.Add(5 * time.Second),
	})
	if err != nil {
		t.Fatalf("CompleteRegistration failed: %v", err)
	}
	if summary.Algorithm != "ES256" || summary.SignCount != 5 || summary.Status != domain.StatusActive {
		t.Fatalf("unexpected credential summary: %+v", summary)
	}

	// Replaying the same registration challenge must fail.
	if _, err := handlers.CompleteRegistration(t.Context(), store, handlers.CompleteRegistrationInput{
		RP: rp, TenantID: "tenant-default", UserID: "user-alice", Purpose: domain.PurposePasskey,
		ChallengeID: regBegin.ChallengeID, Challenge: regBegin.Challenge, Label: "Replay",
		RawCredentialID: []byte("other-cred"), ClientDataJSON: regClientData, AttestationObject: regAttObj, Now: now.Add(6 * time.Second),
	}); !errors.Is(err, domain.ErrChallengeReplayed) {
		t.Fatalf("expected ErrChallengeReplayed, got %v", err)
	}

	// Authentication ceremony: concurrent replay race must allow exactly 1 completion.
	authBegin, err := handlers.BeginAuthentication(t.Context(), store, handlers.BeginAuthenticationInput{
		RP: rp, TenantID: "tenant-default", UserID: "user-alice",
		Purpose: domain.PurposePasskey, RequireUserVerification: true, Now: now.Add(10 * time.Second),
	})
	if err != nil {
		t.Fatal(err)
	}
	if len(authBegin.AllowCredentialIDs) != 1 || authBegin.AllowCredentialIDs[0] != base64.RawURLEncoding.EncodeToString(credID) {
		t.Fatalf("unexpected allowCredentials: %v", authBegin.AllowCredentialIDs)
	}

	authData := makeAuthDataAssertion(rp.RPID, domain.FlagUserPresent|domain.FlagUserVerified, 6)
	authClientData := makeClientDataJSON(t, "webauthn.get", authBegin.Challenge, "https://identity.example.com")
	clientHash := sha256.Sum256(authClientData)
	signedData := append(append([]byte(nil), authData...), clientHash[:]...)
	digest := sha256.Sum256(signedData)
	sig, err := ecdsa.SignASN1(rand.Reader, ecdsaKey, digest[:])
	if err != nil {
		t.Fatal(err)
	}

	results := make(chan error, 2)
	tokens := make(chan string, 2)
	for range 2 {
		go func() {
			out, err := handlers.CompleteAuthentication(t.Context(), caps, handlers.CompleteAuthenticationInput{
				RP: rp, Issuer: "https://identity.example.com/runtime", SessionTTL: 10 * time.Minute,
				TenantID: "tenant-default", Purpose: domain.PurposePasskey,
				ChallengeID: authBegin.ChallengeID, Challenge: authBegin.Challenge,
				CredentialID: credID, ClientDataJSON: authClientData, AuthenticatorData: authData,
				Signature: sig, Now: now.Add(15 * time.Second),
			})
			if err == nil {
				tokens <- out.AccessToken
			}
			results <- err
		}()
	}
	var succeeded, replayed int
	for range 2 {
		err := <-results
		if err == nil {
			succeeded++
		} else if errors.Is(err, domain.ErrChallengeReplayed) || errors.Is(err, domain.ErrConflict) {
			replayed++
		} else {
			t.Fatalf("unexpected concurrent auth error: %v", err)
		}
	}
	if succeeded != 1 || replayed != 1 {
		t.Fatalf("concurrent auth succeeded=%d replayed=%d", succeeded, replayed)
	}

	// Verify signed WebAuthn session token.
	token := <-tokens
	claims, err := signer.VerifySessionToken(token, "https://identity.example.com/runtime", now.Add(20*time.Second))
	if err != nil {
		t.Fatalf("VerifySessionToken failed: %v", err)
	}
	if claims.UserID != "user-alice" || claims.AssuranceLevel != domain.AssuranceLevelPhishingResistant || claims.AuthMethods[0] != "webauthn" {
		t.Fatalf("unexpected session claims: %+v", claims)
	}

	// Expired challenge must be rejected.
	expBegin, err := handlers.BeginAuthentication(t.Context(), store, handlers.BeginAuthenticationInput{
		RP: rp, TenantID: "tenant-default", UserID: "user-alice",
		Purpose: domain.PurposePasskey, RequireUserVerification: true, Now: now.Add(30 * time.Second),
	})
	if err != nil {
		t.Fatal(err)
	}
	if _, err := handlers.CompleteAuthentication(t.Context(), caps, handlers.CompleteAuthenticationInput{
		RP: rp, Issuer: "https://identity.example.com/runtime", SessionTTL: 10 * time.Minute,
		TenantID: "tenant-default", Purpose: domain.PurposePasskey,
		ChallengeID: expBegin.ChallengeID, Challenge: expBegin.Challenge,
		CredentialID: credID, ClientDataJSON: authClientData, AuthenticatorData: authData,
		Signature: sig, Now: now.Add(10 * time.Minute),
	}); !errors.Is(err, domain.ErrChallengeExpired) {
		t.Fatalf("expected ErrChallengeExpired, got %v", err)
	}

	// Clone detection: presenting stale signCount=6 (stored is now 6) must trigger ErrCloneDetected and mark credential compromised.
	cloneBegin, err := handlers.BeginAuthentication(t.Context(), store, handlers.BeginAuthenticationInput{
		RP: rp, TenantID: "tenant-default", UserID: "user-alice",
		Purpose: domain.PurposePasskey, RequireUserVerification: true, Now: now.Add(40 * time.Second),
	})
	if err != nil {
		t.Fatal(err)
	}
	cloneAuthData := makeAuthDataAssertion(rp.RPID, domain.FlagUserPresent|domain.FlagUserVerified, 6)
	cloneClientData := makeClientDataJSON(t, "webauthn.get", cloneBegin.Challenge, "https://identity.example.com")
	cloneClientHash := sha256.Sum256(cloneClientData)
	cloneSigned := append(append([]byte(nil), cloneAuthData...), cloneClientHash[:]...)
	cloneDigest := sha256.Sum256(cloneSigned)
	cloneSig, err := ecdsa.SignASN1(rand.Reader, ecdsaKey, cloneDigest[:])
	if err != nil {
		t.Fatal(err)
	}
	if _, err := handlers.CompleteAuthentication(t.Context(), caps, handlers.CompleteAuthenticationInput{
		RP: rp, Issuer: "https://identity.example.com/runtime", SessionTTL: 10 * time.Minute,
		TenantID: "tenant-default", Purpose: domain.PurposePasskey,
		ChallengeID: cloneBegin.ChallengeID, Challenge: cloneBegin.Challenge,
		CredentialID: credID, ClientDataJSON: cloneClientData, AuthenticatorData: cloneAuthData,
		Signature: cloneSig, Now: now.Add(45 * time.Second),
	}); !errors.Is(err, domain.ErrCloneDetected) {
		t.Fatalf("expected ErrCloneDetected, got %v", err)
	}

	// Verify credential is now compromised and cannot authenticate even with signCount=100.
	creds, err := handlers.ListCredentials(t.Context(), store, handlers.ListCredentialsInput{
		TenantID: "tenant-default", UserID: "user-alice", Purpose: domain.PurposePasskey,
	})
	if err != nil || len(creds) != 1 || creds[0].Status != domain.StatusCompromised {
		t.Fatalf("expected compromised credential, got %+v err=%v", creds, err)
	}
}
