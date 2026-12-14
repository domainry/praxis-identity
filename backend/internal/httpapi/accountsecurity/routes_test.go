package accountsecurity

import (
	"bytes"
	"context"
	"errors"
	"io"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
	"time"

	identitysdk "github.com/domainry/domainry-identity-sdk"
	identityhttpmiddleware "github.com/domainry/domainry-identity-sdk/httpmiddleware"
	domain "github.com/domainry/praxis-identity/internal/domain/accountsecurity"
	securitydomain "github.com/domainry/praxis-identity/internal/domain/serviceidentity"
	handlers "github.com/domainry/praxis-identity/internal/handlers/accountsecurity"
)

type accountSecurityTestCaps struct {
	*accountSecurityCapabilitiesStub
	accountSecurityClock
}

type accountSecurityTestOps struct {
	caps accountSecurityTestCaps
}

func (ops accountSecurityTestOps) Read(ctx context.Context, accessToken, targetUserID string) (domain.Profile, error) {
	return handlers.Read(ctx, ops.caps, accessToken, targetUserID)
}

func (ops accountSecurityTestOps) BeginFactorRevocation(ctx context.Context, intent domain.FactorRevocation, accessToken string) (domain.Challenge, error) {
	return handlers.BeginFactorRevocation(ctx, ops.caps, intent, accessToken)
}

func (ops accountSecurityTestOps) RevokeFactor(ctx context.Context, intent domain.FactorRevocation, accessToken, state, code string) error {
	return handlers.RevokeFactor(ctx, ops.caps, intent, accessToken, state, code)
}

func (ops accountSecurityTestOps) Now() time.Time {
	return ops.caps.Now()
}

var accountSecurityTestNow = time.Date(2026, time.December, 13, 12, 0, 0, 0, time.UTC)

type accountSecurityAuthenticatorStub struct {
	principal identitysdk.Principal
}

func (stub accountSecurityAuthenticatorStub) Authenticate(_ context.Context, token string) (identitysdk.Principal, error) {
	if token != "human-token" {
		return identitysdk.Principal{}, errors.New("invalid token")
	}
	return stub.principal, nil
}

type accountSecurityCapabilitiesStub struct {
	profile       domain.Profile
	revokedUserID string
	revokedFactor string
	challenge     domain.ChallengeBinding
	verified      int
	consumed      bool
	security      []securitydomain.ManagementSecurityEvent
	rate          []securitydomain.ManagementRateLimitRequest
}

func (stub *accountSecurityCapabilitiesStub) MemberSecurity(_ context.Context, accessToken string, userID string) (domain.Profile, error) {
	if accessToken != "human-token" || userID != stub.profile.UserID {
		return domain.Profile{}, domain.ErrForbidden
	}
	return stub.profile, nil
}

func (stub *accountSecurityCapabilitiesStub) RevokeFactor(_ context.Context, accessToken string, userID string, factorID string) error {
	if accessToken != "human-token" {
		return domain.ErrForbidden
	}
	stub.revokedUserID, stub.revokedFactor = userID, factorID
	return nil
}

const fixtureChallenge = "member-factor-challenge-fixture"

func (*accountSecurityCapabilitiesStub) BeginChallenge(_ context.Context, principal domain.Principal, token string) (domain.Challenge, string, error) {
	if principal.UserID != "user-admin" || principal.TenantID != "tenant-a" || token != "human-token" {
		return domain.Challenge{}, "", domain.ErrForbidden
	}
	return domain.Challenge{State: fixtureChallenge, ExpiresAt: accountSecurityTestNow.Add(time.Minute)}, "domainry_totp", nil
}

func (stub *accountSecurityCapabilitiesStub) VerifyChallenge(_ context.Context, _ domain.Principal, token, provider, state, code string) error {
	if token != "human-token" || provider != "domainry_totp" || state != fixtureChallenge || code != "123456" {
		return domain.ErrAssuranceRequired
	}
	stub.verified++
	return nil
}

func (stub *accountSecurityCapabilitiesStub) SaveChallenge(_ context.Context, _ domain.FactorRevocation, challenge domain.ChallengeBinding, _ time.Time) error {
	stub.challenge = challenge
	return nil
}

func (stub *accountSecurityCapabilitiesStub) PendingChallenge(_ context.Context, _ domain.FactorRevocation, state, intent string, _ time.Time) (domain.ChallengeBinding, error) {
	if stub.consumed || stub.challenge.StateDigest != state || stub.challenge.IntentDigest != intent {
		return domain.ChallengeBinding{}, domain.ErrAssuranceRequired
	}
	return stub.challenge, nil
}

func (stub *accountSecurityCapabilitiesStub) ConsumeChallenge(_ context.Context, _ domain.FactorRevocation, _ domain.ChallengeBinding, _ time.Time) error {
	stub.consumed = true
	return nil
}

func (stub *accountSecurityCapabilitiesStub) RecordManagementSecurityEvent(_ context.Context, event securitydomain.ManagementSecurityEvent) error {
	stub.security = append(stub.security, event)
	return nil
}

func (stub *accountSecurityCapabilitiesStub) AllowManagementRequest(_ context.Context, request securitydomain.ManagementRateLimitRequest) (securitydomain.ManagementRateLimitDecision, error) {
	stub.rate = append(stub.rate, request)
	return securitydomain.ManagementRateLimitDecision{Allowed: true}, nil
}

type accountSecurityClock struct{}

func (accountSecurityClock) Now() time.Time { return accountSecurityTestNow }

func TestMemberSecurityReadProjectsOnlyBoundedPublicFacts(t *testing.T) {
	capabilities := accountSecurityTestCapabilities()
	handler := newAccountSecurityTestHandler(t, capabilities)
	response := httptest.NewRecorder()
	request := accountSecurityRequest(http.MethodGet, ManagementBasePath+"/user-member", nil)
	request.Header.Del("Origin")
	handler.ServeHTTP(response, request)
	if response.Code != http.StatusOK {
		t.Fatalf("status=%d body=%s events=%+v", response.Code, response.Body.String(), capabilities.security)
	}
	body := response.Body.String()
	for _, forbidden := range []string{"user-member", "session-id", "provider-reference", "human-token", "assurance"} {
		if strings.Contains(body, forbidden) {
			t.Fatalf("response leaks %q: %s", forbidden, body)
		}
	}
	if !strings.Contains(body, `"active_sessions":2`) || !strings.Contains(body, `"factor_id":"factor-totp"`) {
		t.Fatalf("response misses bounded projection: %s", body)
	}
}

func TestFactorRevocationBindsIntentBeforeVerification(t *testing.T) {
	capabilities := accountSecurityTestCapabilities()
	handler := newAccountSecurityTestHandler(t, capabilities)
	path := ManagementBasePath + "/user-member/factors/factor-totp/revoke"
	body := []byte(`{"challenge_state":"` + fixtureChallenge + `","verification_code":"123456","confirmation":"revoke"}`)
	send := func(path, key string, body []byte) *httptest.ResponseRecorder {
		request := accountSecurityRequest(http.MethodPost, path, body)
		if key != "" {
			request.Header.Set("Idempotency-Key", key)
		}
		response := httptest.NewRecorder()
		handler.ServeHTTP(response, request)
		return response
	}
	if response := send(path, "", body); response.Code != http.StatusForbidden {
		t.Fatalf("unbound action returned %d", response.Code)
	}
	if response := send(path+"/challenge", "", []byte(`{"confirmation":"revoke"}`)); response.Code != http.StatusOK ||
		capabilities.challenge.StateDigest != domain.ChallengeStateDigest(fixtureChallenge) || capabilities.verified != 0 {
		t.Fatalf("begin status %d changed factor or stored raw authority", response.Code)
	}
	if response := send(path, "different-account-operation", body); response.Code != http.StatusForbidden || capabilities.verified != 0 {
		t.Fatalf("retargeted action returned %d or used the verifier", response.Code)
	}
	response := send(path, "", body)
	if response.Code != http.StatusOK || capabilities.revokedUserID != "user-member" || capabilities.revokedFactor != "factor-totp" ||
		!capabilities.consumed || capabilities.verified != 1 {
		t.Fatalf("revocation status=%d body=%s", response.Code, response.Body.String())
	}
	for _, value := range []string{fixtureChallenge, "123456", "user-member"} {
		if strings.Contains(response.Body.String(), value) {
			t.Fatal("mutation response exposed authority or subject material")
		}
	}
	if response := send(path, "", body); response.Code != http.StatusForbidden || capabilities.verified != 1 {
		t.Fatalf("replayed action returned %d", response.Code)
	}
}

func TestMemberSecurityManagementRejectsCallerScopeAndAmbiguousWrites(t *testing.T) {
	capabilities := accountSecurityTestCapabilities()
	handler := newAccountSecurityTestHandler(t, capabilities)
	tests := []struct {
		name   string
		target string
		body   string
		origin string
	}{
		{name: "caller tenant", target: ManagementBasePath + "/user-member/factors/factor-totp/revoke", body: `{"assurance_receipt":"receipt","confirmation":"revoke","tenant_id":"tenant-b"}`, origin: "https://console.example.test"},
		{name: "query scope", target: ManagementBasePath + "/user-member/factors/factor-totp/revoke?user_id=other", body: `{"challenge_state":"member-factor-challenge-fixture","verification_code":"123456","confirmation":"revoke"}`, origin: "https://console.example.test"},
		{name: "wrong origin", target: ManagementBasePath + "/user-member/factors/factor-totp/revoke", body: `{"challenge_state":"member-factor-challenge-fixture","verification_code":"123456","confirmation":"revoke"}`, origin: "https://attacker.example.test"},
		{name: "wrong confirmation", target: ManagementBasePath + "/user-member/factors/factor-totp/revoke", body: `{"assurance_receipt":"receipt","confirmation":"confirmed"}`, origin: "https://console.example.test"},
	}
	for _, test := range tests {
		t.Run(test.name, func(t *testing.T) {
			request := accountSecurityRequest(http.MethodPost, test.target, []byte(test.body))
			request.Header.Set("Origin", test.origin)
			response := httptest.NewRecorder()
			handler.ServeHTTP(response, request)
			if response.Code < 400 || response.Code >= 500 {
				t.Fatalf("status=%d body=%s", response.Code, response.Body.String())
			}
		})
	}
	if capabilities.revokedFactor != "" {
		t.Fatalf("revoke reached owner: %q", capabilities.revokedFactor)
	}
}

func accountSecurityTestCapabilities() *accountSecurityCapabilitiesStub {
	return &accountSecurityCapabilitiesStub{profile: domain.Profile{
		UserID: "user-member", MFAEnabled: true, ActiveSessions: 2, ExternalAccountCount: 1,
		Credential: &domain.CredentialSummary{PasswordUpdatedAt: accountSecurityTestNow.Add(-24 * time.Hour), LastLoginAt: accountSecurityTestNow.Add(-time.Hour)},
		Factors: []domain.Factor{{
			ID: "factor-totp", Type: "totp", Label: "Authenticator", Provider: "totp", Status: "active",
			VerifiedAt: accountSecurityTestNow.Add(-24 * time.Hour), CreatedAt: accountSecurityTestNow.Add(-24 * time.Hour),
		}},
	}}
}

func newAccountSecurityTestHandler(t *testing.T, capabilities *accountSecurityCapabilitiesStub) http.Handler {
	t.Helper()
	functionGrants := make([]identitysdk.FunctionGrant, 0, 2)
	dataPolicies := make([]identitysdk.DataPolicy, 0, 2)
	for _, permission := range []string{PermissionSecurityRead, PermissionFactorRevoke} {
		separator := strings.LastIndexByte(permission, '.')
		resource, action := permission[:separator], permission[separator+1:]
		functionGrants = append(functionGrants, identitysdk.FunctionGrant{
			Resource: identitysdk.ResourceType(resource), Action: identitysdk.Action(action), Effect: identitysdk.EffectAllow,
		})
		dataPolicies = append(dataPolicies, identitysdk.DataPolicy{
			Resource: identitysdk.ResourceType(resource), Action: identitysdk.Action(action), Effect: identitysdk.EffectAllow,
			DataScopes: []identitysdk.DataScope{identitysdk.DataScopeAll},
		})
	}
	principal := identitysdk.Principal{
		ContractVersion: identitysdk.PrincipalContextContractVersion, Known: true,
		TenantID: "tenant-a", UserID: "user-admin", AuthorizationRevision: "revision-a",
		AccessBundle: &identitysdk.AccessBundle{
			ContractVersion: "test", AuthorizationRevision: "revision-a", ExpiresAt: accountSecurityTestNow.Add(time.Hour),
			Subject:        identitysdk.Subject{TenantID: "tenant-a", SubjectID: "user-admin"},
			FunctionGrants: functionGrants, DataPolicies: dataPolicies,
		},
	}
	middleware, err := identityhttpmiddleware.New(accountSecurityAuthenticatorStub{principal: principal})
	if err != nil {
		t.Fatal(err)
	}
	handler, err := NewManagementRoutes(accountSecurityTestOps{caps: accountSecurityTestCaps{accountSecurityCapabilitiesStub: capabilities}}, capabilities, middleware, []string{"https://console.example.test"})
	if err != nil {
		t.Fatal(err)
	}
	return handler
}

func accountSecurityRequest(method string, target string, body []byte) *http.Request {
	var input io.Reader = http.NoBody
	if body != nil {
		input = bytes.NewReader(body)
	}
	request := httptest.NewRequest(method, target, input)
	request.Header.Set("Authorization", "Bearer human-token")
	request.Header.Set("Accept", "application/json")
	request.Header.Set("Origin", "https://console.example.test")
	if method != http.MethodGet {
		request.Header.Set("Content-Type", "application/json")
		request.Header.Set("Idempotency-Key", "account-security-operation-0001")
	}
	return request
}
