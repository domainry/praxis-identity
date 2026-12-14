package breakglass

import (
	"bytes"
	"context"
	"crypto/ed25519"
	"crypto/rand"
	"encoding/base64"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"path/filepath"
	"testing"
	"time"

	"github.com/domainry/praxis-identity/internal/composition/databasehost"
	domain "github.com/domainry/praxis-identity/internal/domain/breakglass"
	webauthndomain "github.com/domainry/praxis-identity/internal/domain/webauthn"
	handlers "github.com/domainry/praxis-identity/internal/handlers/breakglass"
	bindings "github.com/domainry/praxis-identity/internal/runtimebindings/breakglass"
	webauthnbindings "github.com/domainry/praxis-identity/internal/runtimebindings/webauthn"
)

type testBreakGlassOperations struct {
	store *bindings.SQLStore
}

func (ops testBreakGlassOperations) RegisterAccount(ctx context.Context, input RegisterAccountCommand) (domain.AccountSummary, error) {
	return handlers.RegisterAccount(ctx, ops.store, handlers.RegisterAccountInput{
		TenantID: input.TenantID, AccountID: input.AccountID, CustodianName: input.CustodianName,
		CustodianEmail: input.CustodianEmail, Ed25519PublicKey: input.Ed25519PublicKey,
		TOTPSecret: input.TOTPSecret, WebAuthnEnabled: input.WebAuthnEnabled,
		ActorUserID: input.ActorUserID, Reason: input.Reason, Now: input.Now,
	})
}

func (ops testBreakGlassOperations) BeginChallenge(ctx context.Context, input BeginChallengeCommand) (domain.BeginChallengeOutput, error) {
	return handlers.BeginChallenge(ctx, ops.store, handlers.BeginChallengeInput{
		RP: input.RP, TenantID: input.TenantID, AccountID: input.AccountID, AuthMethod: input.AuthMethod, Now: input.Now,
	})
}

func (ops testBreakGlassOperations) Login(ctx context.Context, input LoginCommand) (domain.LoginOutput, error) {
	return handlers.Login(ctx, ops.store, handlers.LoginInput{
		RP: input.RP, Issuer: input.Issuer, SessionTTL: input.SessionTTL,
		TenantID: input.TenantID, AccountID: input.AccountID, ChallengeID: input.ChallengeID,
		Challenge: input.Challenge, AuthMethod: input.AuthMethod, Reason: input.Reason,
		WebAuthn: input.WebAuthn, TOTPCode: input.TOTPCode, SignedSignature: input.SignedSignature, Now: input.Now,
	})
}

func (ops testBreakGlassOperations) VerifyAndAuditSessionUse(ctx context.Context, input VerifySessionUseCommand) (domain.SessionUseOutput, error) {
	return handlers.VerifyAndAuditSessionUse(ctx, ops.store, handlers.VerifySessionUseInput{
		Issuer: input.Issuer, AccessToken: input.AccessToken, RequiredCapability: input.RequiredCapability,
		Action: input.Action, Reason: input.Reason, Now: input.Now,
	})
}

func (ops testBreakGlassOperations) RejectRefresh(ctx context.Context, input RejectRefreshCommand) error {
	return handlers.RejectRefresh(ctx, ops.store, handlers.RejectRefreshInput{
		TenantID: input.TenantID, AccountID: input.AccountID, SessionID: input.SessionID, Route: input.Route, Now: input.Now,
	})
}

func (ops testBreakGlassOperations) RevokeSession(ctx context.Context, input RevokeSessionCommand) (string, error) {
	return handlers.RevokeSession(ctx, ops.store, handlers.RevokeSessionInput{
		Issuer: input.Issuer, AccessToken: input.AccessToken, Now: input.Now,
	})
}

func (ops testBreakGlassOperations) ListAuditEvents(ctx context.Context, tenantID string, limit int) (domain.AuditReport, error) {
	return handlers.ListAuditEvents(ctx, ops.store, tenantID, limit)
}

func (ops testBreakGlassOperations) ListSecurityAlerts(ctx context.Context, tenantID string, limit int) ([]domain.SecurityAlert, error) {
	return handlers.ListSecurityAlerts(ctx, ops.store, tenantID, limit)
}

func TestBreakGlassHTTPLoginUseRefreshRejectionAndRevocation(t *testing.T) {
	host, err := databasehost.Open(t.Context(), databasehost.Config{
		Driver: "sqlite", SQLitePath: filepath.Join(t.TempDir(), "bg-http.db"),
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
	_, signingPriv, err := ed25519.GenerateKey(rand.Reader)
	if err != nil {
		t.Fatal(err)
	}
	signer, err := bindings.NewEd25519SessionSigner(signingPriv)
	if err != nil {
		t.Fatal(err)
	}
	var alertsBuf bytes.Buffer
	bgStore, err := bindings.NewSQLStore(host.Database(), host.Profile(), host.Renderer(), waStore, signer, &alertsBuf)
	if err != nil {
		t.Fatal(err)
	}
	if err := bgStore.Prepare(t.Context(), migrations); err != nil {
		t.Fatal(err)
	}

	now := time.Date(2026, 12, 13, 21, 0, 0, 0, time.UTC)
	edPub, edPriv, err := ed25519.GenerateKey(rand.Reader)
	if err != nil {
		t.Fatal(err)
	}
	if _, err := handlers.RegisterAccount(t.Context(), bgStore, handlers.RegisterAccountInput{
		TenantID: "tenant-prod", AccountID: "bg-custodian-1",
		CustodianName: "Avery Quinn", CustodianEmail: "avery.quinn@corp-sec.io",
		Ed25519PublicKey: edPub, Reason: "Break-glass onboarding ticket SEC-1102", Now: now,
	}); err != nil {
		t.Fatal(err)
	}

	cfg := RoutesConfig{
		RP: webauthndomain.RelyingPartyConfig{
			RPID: "identity.example.com", RPName: "Praxis Identity",
			AllowedOrigins: []string{"https://identity.example.com"}, ChallengeTTL: 5 * time.Minute, Production: true,
		},
		Issuer:     "https://identity.example.com/runtime",
		SessionTTL: 10 * time.Minute,
		Now:        func() time.Time { return now },
	}
	ops := testBreakGlassOperations{store: bgStore}
	authRoutes, err := NewAuthRoutes(ops, cfg)
	if err != nil {
		t.Fatal(err)
	}

	// 1. Begin challenge
	chReq := httptest.NewRequest(http.MethodPost, AuthBasePath+"/challenge",
		bytes.NewBufferString(`{"tenant_id":"tenant-prod","account_id":"bg-custodian-1","auth_method":"signed_break_glass_credential"}`))
	chReq.Header.Set("Content-Type", "application/json")
	chRec := httptest.NewRecorder()
	authRoutes.ServeHTTP(chRec, chReq)
	if chRec.Code != http.StatusOK {
		t.Fatalf("challenge status=%d body=%s", chRec.Code, chRec.Body.String())
	}
	var chResp struct {
		ChallengeID string `json:"challenge_id"`
		Challenge   string `json:"challenge"`
	}
	if err := json.Unmarshal(chRec.Body.Bytes(), &chResp); err != nil {
		t.Fatal(err)
	}

	// 2. Login with signed credential + mandatory reason
	rawCh, _ := base64.RawURLEncoding.DecodeString(chResp.Challenge)
	reason := "INC-9001 IdP down restoring tenant SSO config"
	sig := ed25519.Sign(edPriv, domain.SignedBreakGlassPayload("tenant-prod", "bg-custodian-1", rawCh, reason))
	loginBody, _ := json.Marshal(map[string]any{
		"tenant_id":         "tenant-prod",
		"account_id":        "bg-custodian-1",
		"challenge_id":      chResp.ChallengeID,
		"challenge":         chResp.Challenge,
		"auth_method":       "signed_break_glass_credential",
		"reason":            reason,
		"signed_credential": base64.RawURLEncoding.EncodeToString(sig),
	})
	loginReq := httptest.NewRequest(http.MethodPost, AuthBasePath+"/login", bytes.NewReader(loginBody))
	loginReq.Header.Set("Content-Type", "application/json")
	loginRec := httptest.NewRecorder()
	authRoutes.ServeHTTP(loginRec, loginReq)
	if loginRec.Code != http.StatusOK {
		t.Fatalf("login status=%d body=%s", loginRec.Code, loginRec.Body.String())
	}
	var loginResp struct {
		AccessToken string `json:"access_token"`
		Refreshable bool   `json:"refreshable"`
		AlertID     string `json:"alert_id"`
	}
	if err := json.Unmarshal(loginRec.Body.Bytes(), &loginResp); err != nil {
		t.Fatal(err)
	}
	if loginResp.Refreshable || loginResp.AccessToken == "" || loginResp.AlertID == "" {
		t.Fatalf("unexpected login response: %+v", loginResp)
	}

	// 3. Reject /refresh on break-glass refresh route, wrapped /api/identity/v1/auth/refresh, and wrapped /auth/refresh!
	wrappedAuth := RejectBreakGlassRefresh(authRoutes, ops, func() time.Time { return now })
	for _, refreshPath := range []string{AuthBasePath + "/refresh", "/api/identity/v1/auth/refresh", "/auth/refresh"} {
		refReq := httptest.NewRequest(http.MethodPost, refreshPath, bytes.NewBufferString(`{"refresh_token":"`+loginResp.AccessToken+`"}`))
		refReq.Header.Set("Content-Type", "application/json")
		refReq.Header.Set("Authorization", "Bearer "+loginResp.AccessToken)
		refRec := httptest.NewRecorder()
		if refreshPath == AuthBasePath+"/refresh" {
			wrappedAuth.ServeHTTP(refRec, refReq)
		} else {
			wrapped := RejectBreakGlassRefresh(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
				w.WriteHeader(http.StatusOK)
			}), ops, func() time.Time { return now })
			wrapped.ServeHTTP(refRec, refReq)
		}
		if refRec.Code != http.StatusForbidden {
			t.Fatalf("refresh on %s returned %d, want 403 body=%s", refreshPath, refRec.Code, refRec.Body.String())
		}
	}

	// 4. Audited session use succeeds through wrapped handler and increments use_count
	useReq := httptest.NewRequest(http.MethodPost, AuthBasePath+"/session/use",
		bytes.NewBufferString(`{"capability":"identity.break_glass.sso_repair","action":"sso.repair","reason":"INC-9001 replacing expired SAML cert"}`))
	useReq.Header.Set("Content-Type", "application/json")
	useReq.Header.Set("Authorization", "Bearer "+loginResp.AccessToken)
	useRec := httptest.NewRecorder()
	wrappedAuth.ServeHTTP(useRec, useReq)
	if useRec.Code != http.StatusOK {
		t.Fatalf("session use status=%d body=%s", useRec.Code, useRec.Body.String())
	}

	// 5. Logout revokes session; subsequent use fails with 401
	logoutReq := httptest.NewRequest(http.MethodPost, AuthBasePath+"/logout", nil)
	logoutReq.Header.Set("Authorization", "Bearer "+loginResp.AccessToken)
	logoutRec := httptest.NewRecorder()
	authRoutes.ServeHTTP(logoutRec, logoutReq)
	if logoutRec.Code != http.StatusOK {
		t.Fatalf("logout status=%d body=%s", logoutRec.Code, logoutRec.Body.String())
	}

	afterLogoutReq := httptest.NewRequest(http.MethodGet, AuthBasePath+"/session", nil)
	afterLogoutReq.Header.Set("Authorization", "Bearer "+loginResp.AccessToken)
	afterLogoutRec := httptest.NewRecorder()
	authRoutes.ServeHTTP(afterLogoutRec, afterLogoutReq)
	if afterLogoutRec.Code != http.StatusUnauthorized {
		t.Fatalf("revoked session returned %d, want 401", afterLogoutRec.Code)
	}

	// Verify tamper-evident audit chain is intact across all HTTP operations!
	report, err := handlers.ListAuditEvents(t.Context(), bgStore, "tenant-prod", 100)
	if err != nil || !report.ChainValid || len(report.Events) < 6 {
		t.Fatalf("audit chain valid=%t count=%d err=%v", report.ChainValid, len(report.Events), err)
	}
}
