package serviceidentity

import (
	"bytes"
	"context"
	"crypto/ed25519"
	"crypto/rand"
	"encoding/base64"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
	"time"

	domain "github.com/domainry/praxis-identity/internal/domain/serviceidentity"
	handlers "github.com/domainry/praxis-identity/internal/handlers/serviceidentity"
)

type testExchangeCaps struct {
	*authorizationStub
	issuerStub
}

func (testExchangeCaps) NewServiceTokenID() (string, error) { return "sat_test_token_id_1234", nil }

func (testExchangeCaps) VerifyEd25519Signature(publicKey, payload, signature []byte) bool {
	if len(publicKey) != ed25519.PublicKeySize || len(signature) != ed25519.SignatureSize {
		return false
	}
	return ed25519.Verify(ed25519.PublicKey(publicKey), payload, signature)
}

func (caps testExchangeCaps) Exchange(ctx context.Context, input ExchangeCommand) (ExchangeResult, error) {
	output, err := handlers.Exchange(ctx, caps, handlers.ExchangeInput{
		Attempt: input.Attempt, Issuer: input.Issuer, TTL: input.TTL, Now: input.Now,
	})
	if err != nil {
		return ExchangeResult{}, err
	}
	return ExchangeResult{
		AccessToken: output.AccessToken, TokenType: output.TokenType, ExpiresAt: output.ExpiresAt,
		TenantID: output.TenantID, ApplicationKey: output.ApplicationKey, Audience: output.Audience,
		AuthorizationRevision: output.AuthorizationRevision, Grants: output.Grants, Assurance: output.Assurance,
	}, nil
}

type authorizationStub struct {
	key domain.WorkloadKey
	err error
}

func (stub *authorizationStub) AuthorizeAndConsumeExchange(_ context.Context, _ domain.ExchangeAttempt, _ time.Time) (domain.WorkloadKey, error) {
	return stub.key, stub.err
}

type issuerStub struct{}

func (issuerStub) IssueServicePrincipal(domain.PrincipalClaims) (string, error) {
	return "short-service-token", nil
}

func TestExchangeRejectsTamperingAndNeverReflectsSignature(t *testing.T) {
	handler, privateKey, now := testRoutes(t)
	body := validExchangeBody(t, privateKey, now)
	allowed := performRequest(handler, body, "application/json")
	if allowed.Code != http.StatusOK || strings.Contains(allowed.Body.String(), bodySignature(t, body)) {
		t.Fatalf("allowed status=%d body=%s", allowed.Code, allowed.Body.String())
	}
	var output exchangeResponse
	if json.Unmarshal(allowed.Body.Bytes(), &output) != nil || output.AccessToken != "short-service-token" || output.TokenType != "Bearer" {
		t.Fatalf("output=%+v", output)
	}

	var tampered map[string]any
	if err := json.Unmarshal(body, &tampered); err != nil {
		t.Fatal(err)
	}
	tampered["audience"] = "praxis-secret"
	tamperedBody, _ := json.Marshal(tampered)
	denied := performRequest(handler, tamperedBody, "application/json")
	if denied.Code != http.StatusForbidden || denied.Body.String() != "{\"code\":\"service_exchange_invalid\"}\n" {
		t.Fatalf("denied status=%d body=%s", denied.Code, denied.Body.String())
	}
}

func TestExchangeUsesStrictJSONNoCORSAndBoundedContentType(t *testing.T) {
	handler, privateKey, now := testRoutes(t)
	body := validExchangeBody(t, privateKey, now)
	var value map[string]any
	if err := json.Unmarshal(body, &value); err != nil {
		t.Fatal(err)
	}
	value["unexpected"] = true
	unknown, _ := json.Marshal(value)
	response := performRequest(handler, unknown, "application/json")
	if response.Code != http.StatusBadRequest || response.Header().Get("Access-Control-Allow-Origin") != "" ||
		response.Header().Get("Cache-Control") != "no-store" || response.Header().Get("X-Content-Type-Options") != "nosniff" {
		t.Fatalf("status=%d headers=%v body=%s", response.Code, response.Header(), response.Body.String())
	}
	wrongType := performRequest(handler, body, "text/plain")
	if wrongType.Code != http.StatusUnsupportedMediaType {
		t.Fatalf("content type status=%d", wrongType.Code)
	}
}

func TestExchangeMapsReplayAndUnknownKeyToSameResponse(t *testing.T) {
	handler, privateKey, now := testRoutes(t)
	body := validExchangeBody(t, privateKey, now)
	routes := handler.(*Routes)
	routes.operations.(testExchangeCaps).authorizationStub.err = domain.ErrConflict
	replay := performRequest(handler, body, "application/json")
	routes.operations.(testExchangeCaps).authorizationStub.err = domain.ErrForbidden
	unknown := performRequest(handler, body, "application/json")
	if replay.Code != http.StatusForbidden || unknown.Code != http.StatusForbidden || replay.Body.String() != unknown.Body.String() {
		t.Fatalf("replay=%d %s unknown=%d %s", replay.Code, replay.Body.String(), unknown.Code, unknown.Body.String())
	}
}

func testRoutes(t *testing.T) (http.Handler, ed25519.PrivateKey, time.Time) {
	t.Helper()
	publicKey, privateKey, err := ed25519.GenerateKey(rand.Reader)
	if err != nil {
		t.Fatal(err)
	}
	now := time.Now().UTC().Truncate(time.Millisecond)
	grant := domain.Grant{Resource: "runtime_identity_bootstrap", Action: "create"}
	routes, err := NewRoutes(testExchangeCaps{authorizationStub: &authorizationStub{key: domain.WorkloadKey{
		TenantID: "tenant-a", ApplicationKey: "praxis-control", SubjectID: "control-a", KeyID: "key-a",
		PublicKey: publicKey, AuthorizationRevision: "revision-1",
		Permissions: []domain.Permission{{Audience: "praxis-identity", Grant: grant}},
	}}}, "https://identity.example.test", time.Minute)
	if err != nil {
		t.Fatal(err)
	}
	typed := routes.(*Routes)
	typed.now = func() time.Time { return now }
	return routes, privateKey, now
}

func validExchangeBody(t *testing.T, privateKey ed25519.PrivateKey, now time.Time) []byte {
	t.Helper()
	attempt := domain.ExchangeAttempt{
		TenantID: "tenant-a", ApplicationKey: "praxis-control", KeyID: "key-a", Audience: "praxis-identity",
		Grants: []domain.Grant{{Resource: "runtime_identity_bootstrap", Action: "create"}},
		Nonce:  []byte("0123456789abcdef0123456789abcdef"), IssuedAt: now,
	}.Normalize()
	attempt.Signature = ed25519.Sign(privateKey, attempt.SigningPayload())
	body, err := json.Marshal(exchangeRequest{
		TenantID: attempt.TenantID, ApplicationKey: attempt.ApplicationKey, KeyID: attempt.KeyID,
		Audience: attempt.Audience, Grants: attempt.Grants,
		Nonce: base64.RawURLEncoding.EncodeToString(attempt.Nonce), IssuedAtMillis: attempt.IssuedAt.UnixMilli(),
		Signature: base64.RawURLEncoding.EncodeToString(attempt.Signature),
	})
	if err != nil {
		t.Fatal(err)
	}
	return body
}

func bodySignature(t *testing.T, body []byte) string {
	t.Helper()
	var input exchangeRequest
	if err := json.Unmarshal(body, &input); err != nil {
		t.Fatal(err)
	}
	return input.Signature
}

func performRequest(handler http.Handler, body []byte, contentType string) *httptest.ResponseRecorder {
	request := httptest.NewRequest(http.MethodPost, "/praxis/public/service-principals/exchange", bytes.NewReader(body))
	request.Header.Set("Content-Type", contentType)
	response := httptest.NewRecorder()
	handler.ServeHTTP(response, request)
	return response
}
