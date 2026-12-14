package breakglass

import (
	"bytes"
	"crypto/ecdsa"
	"crypto/ed25519"
	"crypto/elliptic"
	"crypto/rand"
	"crypto/sha256"
	"encoding/base32"
	"encoding/base64"
	"encoding/binary"
	"encoding/json"
	"errors"
	"io"
	"path/filepath"
	"strings"
	"testing"
	"time"

	"github.com/domainry/praxis-identity/internal/composition/databasehost"
	domain "github.com/domainry/praxis-identity/internal/domain/breakglass"
	webauthndomain "github.com/domainry/praxis-identity/internal/domain/webauthn"
	handlers "github.com/domainry/praxis-identity/internal/handlers/breakglass"
	webauthnhandlers "github.com/domainry/praxis-identity/internal/handlers/webauthn"
	webauthnbindings "github.com/domainry/praxis-identity/internal/runtimebindings/webauthn"
	"github.com/domainry/praxis-identity/internal/runtimebindings/webauthn/ceremony"
)

type failingWriter struct{}

func (failingWriter) Write([]byte) (int, error) { return 0, errors.New("alert channel down") }

func openBreakGlassTestEnv(t *testing.T, alertSink io.Writer) (*SQLStore, *webauthnbindings.SQLStore, *Ed25519SessionSigner) {
	t.Helper()
	host, err := databasehost.Open(t.Context(), databasehost.Config{
		Driver: "sqlite", SQLitePath: filepath.Join(t.TempDir(), "breakglass.db"),
	})
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() { _ = host.Close() })
	migrations, err := databasehost.NewMigrationCoordinator(host)
	if err != nil {
		t.Fatal(err)
	}
	waStore, err := webauthnbindings.NewSQLStore(host.Database(), host.Profile(), host.Renderer())
	if err != nil {
		t.Fatal(err)
	}
	if err := waStore.Prepare(t.Context(), migrations); err != nil {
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
	bgStore, err := NewSQLStore(host.Database(), host.Profile(), host.Renderer(), waStore, signer, alertSink)
	if err != nil {
		t.Fatal(err)
	}
	if err := bgStore.Prepare(t.Context(), migrations); err != nil {
		t.Fatal(err)
	}
	return bgStore, waStore, signer
}

func TestBreakGlassEndToEndWebAuthnTOTPSignedAndTamperEvidentAudit(t *testing.T) {
	var alertLog bytes.Buffer
	bgStore, waStore, _ := openBreakGlassTestEnv(t, &alertLog)
	now := time.Date(2026, 12, 13, 20, 0, 0, 0, time.UTC)
	rp := webauthndomain.RelyingPartyConfig{
		RPID:           "identity.example.com",
		RPName:         "Praxis Identity",
		AllowedOrigins: []string{"https://identity.example.com"},
		ChallengeTTL:   5 * time.Minute,
		Production:     true,
	}

	// Provision independent strong auth materials: Ed25519 key + TOTP secret + WebAuthn P-256 key.
	edPub, edPriv, err := ed25519.GenerateKey(rand.Reader)
	if err != nil {
		t.Fatal(err)
	}
	totpRaw := make([]byte, 20)
	_, _ = rand.Read(totpRaw)
	totpSecret := base32.StdEncoding.WithPadding(base32.NoPadding).EncodeToString(totpRaw)

	summary, err := handlers.RegisterAccount(t.Context(), bgStore, handlers.RegisterAccountInput{
		TenantID: "tenant-prod", AccountID: "bg-custodian-alpha",
		CustodianName: "Elena Vance", CustodianEmail: "elena.vance@corp-security.io",
		Ed25519PublicKey: edPub, TOTPSecret: totpSecret, WebAuthnEnabled: true,
		Reason: "Quarterly custodian onboarding ticket SEC-2041", Now: now,
	})
	if err != nil {
		t.Fatalf("RegisterAccount failed: %v", err)
	}
	if summary.AlertID == "" || summary.AuditEventHash == "" {
		t.Fatalf("expected audit hash and alert ID: %+v", summary)
	}

	// Register a break-glass WebAuthn P-256 credential for the custodian.
	ecdsaKey, err := ecdsa.GenerateKey(elliptic.P256(), rand.Reader)
	if err != nil {
		t.Fatal(err)
	}
	waCredID := []byte("bg-yubikey-p256-01")
	regBegin, err := webauthnhandlers.BeginRegistration(t.Context(), waStore, webauthnhandlers.BeginRegistrationInput{
		RP: rp, TenantID: "tenant-prod", UserID: "bg-custodian-alpha", UserName: "elena.vance@corp-security.io",
		Purpose: webauthndomain.PurposeBreakGlass, RequireUserVerification: true, Now: now.Add(time.Second),
	})
	if err != nil {
		t.Fatal(err)
	}
	coseKey, _, err := ceremony.EncodeCOSEPublicKey(&ecdsaKey.PublicKey)
	if err != nil {
		t.Fatal(err)
	}
	rpHash := sha256.Sum256([]byte(rp.RPID))
	var regAuthData []byte
	regAuthData = append(regAuthData, rpHash[:]...)
	regAuthData = append(regAuthData, webauthndomain.FlagUserPresent|webauthndomain.FlagUserVerified|webauthndomain.FlagAttestedCredentialData)
	var sc [4]byte
	binary.BigEndian.PutUint32(sc[:], 1)
	regAuthData = append(regAuthData, sc[:]...)
	regAuthData = append(regAuthData, make([]byte, 16)...)
	var idLen [2]byte
	binary.BigEndian.PutUint16(idLen[:], uint16(len(waCredID)))
	regAuthData = append(regAuthData, idLen[:]...)
	regAuthData = append(regAuthData, waCredID...)
	regAuthData = append(regAuthData, coseKey...)
	regClientData, _ := json.Marshal(map[string]any{
		"type": "webauthn.create", "challenge": regBegin.Challenge, "origin": "https://identity.example.com",
	})
	if _, err := webauthnhandlers.CompleteRegistration(t.Context(), waStore, webauthnhandlers.CompleteRegistrationInput{
		RP: rp, TenantID: "tenant-prod", UserID: "bg-custodian-alpha", Purpose: webauthndomain.PurposeBreakGlass,
		ChallengeID: regBegin.ChallengeID, Challenge: regBegin.Challenge, Label: "Vault YubiKey A",
		RawCredentialID: waCredID, ClientDataJSON: regClientData, AttestationObject: ceremony.EncodeNoneAttestationObject(regAuthData),
		Now: now.Add(2 * time.Second),
	}); err != nil {
		t.Fatalf("break-glass WebAuthn registration failed: %v", err)
	}

	// 1. Login with WebAuthn + mandatory reason.
	chWA, err := handlers.BeginChallenge(t.Context(), bgStore, handlers.BeginChallengeInput{
		RP: rp, TenantID: "tenant-prod", AccountID: "bg-custodian-alpha",
		AuthMethod: domain.AuthMethodWebAuthn, Now: now.Add(10 * time.Second),
	})
	if err != nil {
		t.Fatal(err)
	}
	var assertAuthData []byte
	assertAuthData = append(assertAuthData, rpHash[:]...)
	assertAuthData = append(assertAuthData, webauthndomain.FlagUserPresent|webauthndomain.FlagUserVerified)
	binary.BigEndian.PutUint32(sc[:], 2)
	assertAuthData = append(assertAuthData, sc[:]...)
	assertClientData, _ := json.Marshal(map[string]any{
		"type": "webauthn.get", "challenge": chWA.Challenge, "origin": "https://identity.example.com",
	})
	clientHash := sha256.Sum256(assertClientData)
	signed := append(append([]byte(nil), assertAuthData...), clientHash[:]...)
	digest := sha256.Sum256(signed)
	waSig, err := ecdsa.SignASN1(rand.Reader, ecdsaKey, digest[:])
	if err != nil {
		t.Fatal(err)
	}

	// Missing reason must fail closed.
	if _, err := handlers.Login(t.Context(), bgStore, handlers.LoginInput{
		RP: rp, Issuer: "https://identity.example.com/runtime", SessionTTL: 10 * time.Minute,
		TenantID: "tenant-prod", AccountID: "bg-custodian-alpha",
		ChallengeID: chWA.ChallengeID, Challenge: chWA.Challenge, AuthMethod: domain.AuthMethodWebAuthn,
		Reason: "short", WebAuthn: &handlers.WebAuthnProof{
			CredentialID: waCredID, ClientDataJSON: assertClientData, AuthenticatorData: assertAuthData, Signature: waSig,
		}, Now: now.Add(12 * time.Second),
	}); !errors.Is(err, domain.ErrReasonRequired) {
		t.Fatalf("expected ErrReasonRequired, got %v", err)
	}

	loginWA, err := handlers.Login(t.Context(), bgStore, handlers.LoginInput{
		RP: rp, Issuer: "https://identity.example.com/runtime", SessionTTL: 12 * time.Minute,
		TenantID: "tenant-prod", AccountID: "bg-custodian-alpha",
		ChallengeID: chWA.ChallengeID, Challenge: chWA.Challenge, AuthMethod: domain.AuthMethodWebAuthn,
		Reason: "INC-7701 Okta SAML certificate expired blocking all admins",
		WebAuthn: &handlers.WebAuthnProof{
			CredentialID: waCredID, ClientDataJSON: assertClientData, AuthenticatorData: assertAuthData, Signature: waSig,
		}, Now: now.Add(15 * time.Second),
	})
	if err != nil {
		t.Fatalf("WebAuthn break-glass login failed: %v", err)
	}
	if loginWA.Refreshable || loginWA.ExpiresAt.Sub(loginWA.IssuedAt) > domain.MaxSessionTTL || !IsBreakGlassToken(loginWA.AccessToken) {
		t.Fatalf("invalid break-glass session output: %+v", loginWA)
	}

	// Every session use is strictly audited and emits alert.
	useOut, err := handlers.VerifyAndAuditSessionUse(t.Context(), bgStore, handlers.VerifySessionUseInput{
		Issuer: "https://identity.example.com/runtime", AccessToken: loginWA.AccessToken,
		RequiredCapability: domain.CapabilitySSORepair, Action: "sso.provider.repair",
		Reason: "INC-7701 upload rotated IdP certificate", Now: now.Add(20 * time.Second),
	})
	if err != nil || useOut.Session.UseCount != 1 || useOut.AlertID == "" {
		t.Fatalf("VerifyAndAuditSessionUse failed: out=%+v err=%v", useOut, err)
	}

	// Refresh must always be rejected and audited.
	if err := handlers.RejectRefresh(t.Context(), bgStore, handlers.RejectRefreshInput{
		TenantID: "tenant-prod", AccountID: "bg-custodian-alpha", SessionID: loginWA.SessionID,
		Route: "/api/identity/v1/auth/refresh", Now: now.Add(25 * time.Second),
	}); !errors.Is(err, domain.ErrNotRefreshable) {
		t.Fatalf("expected ErrNotRefreshable, got %v", err)
	}

	// 2. Login with Signed Ed25519 Break-glass Credential.
	chSigned, err := handlers.BeginChallenge(t.Context(), bgStore, handlers.BeginChallengeInput{
		TenantID: "tenant-prod", AccountID: "bg-custodian-alpha",
		AuthMethod: domain.AuthMethodSignedCredential, Now: now.Add(30 * time.Second),
	})
	if err != nil {
		t.Fatal(err)
	}
	rawSignedChallenge, _ := base64.RawURLEncoding.DecodeString(chSigned.Challenge)
	reason2 := "INC-7702 offline hardware key verification drill"
	edSig := ed25519.Sign(edPriv, domain.SignedBreakGlassPayload("tenant-prod", "bg-custodian-alpha", rawSignedChallenge, reason2))
	if _, err := handlers.Login(t.Context(), bgStore, handlers.LoginInput{
		Issuer: "https://identity.example.com/runtime", SessionTTL: 10 * time.Minute,
		TenantID: "tenant-prod", AccountID: "bg-custodian-alpha",
		ChallengeID: chSigned.ChallengeID, Challenge: chSigned.Challenge, AuthMethod: domain.AuthMethodSignedCredential,
		Reason: reason2, SignedSignature: edSig, Now: now.Add(32 * time.Second),
	}); err != nil {
		t.Fatalf("signed credential break-glass login failed: %v", err)
	}

	// 3. Login with TOTP + verify replay protection.
	chTOTP, err := handlers.BeginChallenge(t.Context(), bgStore, handlers.BeginChallengeInput{
		TenantID: "tenant-prod", AccountID: "bg-custodian-alpha",
		AuthMethod: domain.AuthMethodTOTP, Now: now.Add(40 * time.Second),
	})
	if err != nil {
		t.Fatal(err)
	}
	totpNow := now.Add(42 * time.Second)
	code := GenerateTOTP(totpRaw, totpNow.UTC().Unix()/30)
	if _, err := handlers.Login(t.Context(), bgStore, handlers.LoginInput{
		Issuer: "https://identity.example.com/runtime", SessionTTL: 10 * time.Minute,
		TenantID: "tenant-prod", AccountID: "bg-custodian-alpha",
		ChallengeID: chTOTP.ChallengeID, Challenge: chTOTP.Challenge, AuthMethod: domain.AuthMethodTOTP,
		Reason: "INC-7703 secondary TOTP factor verification", TOTPCode: code, Now: totpNow,
	}); err != nil {
		t.Fatalf("TOTP break-glass login failed: %v", err)
	}

	// Verify alert log never contains raw tokens or secrets!
	if strings.Contains(alertLog.String(), loginWA.AccessToken) || strings.Contains(alertLog.String(), totpSecret) {
		t.Fatal("security alert output leaked access token or TOTP secret")
	}

	// Verify hash-chained tamper-evident audit log is valid.
	report, err := handlers.ListAuditEvents(t.Context(), bgStore, "tenant-prod", 100)
	if err != nil || !report.ChainValid || len(report.Events) < 7 {
		t.Fatalf("audit chain invalid or incomplete: valid=%t count=%d err=%v", report.ChainValid, len(report.Events), err)
	}

	// Tamper directly with an audit row in SQLite -> ChainValid MUST become false!
	if _, err := bgStore.database.ExecContext(t.Context(),
		"UPDATE "+auditTable+" SET reason_summary = 'tampered' WHERE sequence = 1"); err != nil {
		t.Fatal(err)
	}
	tamperedReport, err := handlers.ListAuditEvents(t.Context(), bgStore, "tenant-prod", 100)
	if err != nil || tamperedReport.ChainValid {
		t.Fatalf("tampered audit chain was not detected! valid=%t err=%v", tamperedReport.ChainValid, err)
	}
}

func TestBreakGlassFailsClosedWhenMandatoryAlertSinkFails(t *testing.T) {
	bgStore, _, _ := openBreakGlassTestEnv(t, failingWriter{})
	now := time.Date(2026, 12, 13, 21, 0, 0, 0, time.UTC)
	edPub, _, err := ed25519.GenerateKey(rand.Reader)
	if err != nil {
		t.Fatal(err)
	}
	if _, err := handlers.RegisterAccount(t.Context(), bgStore, handlers.RegisterAccountInput{
		TenantID: "tenant-prod", AccountID: "bg-custodian-beta",
		CustodianName: "Marcus Cole", CustodianEmail: "marcus.cole@corp-security.io",
		Ed25519PublicKey: edPub, Reason: "Quarterly custodian onboarding ticket SEC-2099", Now: now,
	}); !errors.Is(err, domain.ErrMandatoryObservabilityFail) {
		t.Fatalf("expected ErrMandatoryObservabilityFail when alert sink fails, got %v", err)
	}
}
