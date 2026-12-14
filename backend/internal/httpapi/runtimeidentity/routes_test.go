package runtimeidentity

import (
	"bytes"
	"context"
	"crypto/ed25519"
	"crypto/rand"
	"encoding/base64"
	"encoding/json"
	"errors"
	"net/http"
	"net/http/httptest"
	"path/filepath"
	"strings"
	"testing"
	"time"

	"github.com/domainry/praxis-identity/internal/composition/databasehost"
	domain "github.com/domainry/praxis-identity/internal/domain/runtimeidentity"
	serviceidentity "github.com/domainry/praxis-identity/internal/domain/serviceidentity"
	handlers "github.com/domainry/praxis-identity/internal/handlers/runtimeidentity"
	bindings "github.com/domainry/praxis-identity/internal/runtimebindings/runtimeidentity"
)

type testRuntimeCaps struct {
	*bindings.SQLStore
	*authorizationStub
	*bindings.Ed25519Signer
}

type testRuntimeOps struct {
	caps testRuntimeCaps
}

func (ops testRuntimeOps) Consume(ctx context.Context, key string, now, expiresAt time.Time) (bool, error) {
	return ops.caps.SQLStore.Consume(ctx, key, now, expiresAt)
}

func (ops testRuntimeOps) VerificationKeys() map[string]ed25519.PublicKey {
	return ops.caps.Ed25519Signer.VerificationKeys()
}

func (ops testRuntimeOps) JSONWebKeySet() any {
	return ops.caps.Ed25519Signer.JSONWebKeySet()
}

func (ops testRuntimeOps) IssueBootstrap(ctx context.Context, input IssueBootstrapCommand) (domain.BootstrapCredential, error) {
	return handlers.IssueBootstrap(ctx, ops.caps, handlers.IssueBootstrapInput{
		Spec: input.Spec, RequestedCapabilities: input.RequestedCapabilities, CreatedBy: input.CreatedBy, Now: input.Now,
	})
}

func (ops testRuntimeOps) ExchangeBootstrap(ctx context.Context, input domain.ExchangeBootstrapInput) (domain.RuntimePrincipalToken, error) {
	return handlers.ExchangeBootstrap(ctx, ops.caps, input)
}

func (ops testRuntimeOps) ExchangeAudience(ctx context.Context, input ExchangeAudienceCommand) (domain.RuntimePrincipalToken, error) {
	return handlers.ExchangeAudience(ctx, ops.caps, handlers.ExchangeAudienceInput{
		BaseClaims: input.BaseClaims, TargetAudience: input.TargetAudience, TargetCapability: input.TargetCapability,
		Issuer: input.Issuer, TTL: input.TTL, Now: input.Now,
	})
}

func (ops testRuntimeOps) IntrospectPrincipal(ctx context.Context, input IntrospectPrincipalQuery) (PrincipalIntrospectionResult, error) {
	result, err := handlers.IntrospectPrincipal(ctx, ops.caps, handlers.IntrospectPrincipalInput{
		AccessToken: input.AccessToken, Issuer: input.Issuer, Audience: input.Audience, TenantID: input.TenantID, Now: input.Now,
	})
	if err != nil {
		return PrincipalIntrospectionResult{}, err
	}
	return PrincipalIntrospectionResult{Active: result.Active, Claims: result.Claims}, nil
}

func (ops testRuntimeOps) RevokePrincipal(ctx context.Context, input RevokePrincipalCommand) error {
	return handlers.RevokePrincipal(ctx, ops.caps, handlers.RevokePrincipalInput{
		TenantID: input.TenantID, RuntimeID: input.RuntimeID, FencingToken: input.FencingToken, ActorID: input.ActorID, Now: input.Now,
	})
}

func (ops testRuntimeOps) IssueConnectionTicket(ctx context.Context, input domain.IssueConnectionTicketInput) (domain.ConnectionTicket, error) {
	return handlers.IssueConnectionTicket(ctx, ops.caps, input)
}

func (ops testRuntimeOps) RecordRuntimeSecurityEvent(ctx context.Context, event domain.SecurityEvent) error {
	return ops.caps.SQLStore.RecordRuntimeSecurityEvent(ctx, event)
}

type verifierStub struct {
	principal serviceidentity.PrincipalClaims
	err       error
	request   verifierRequest
	calls     int
}

type verifierRequest struct {
	token    string
	issuer   string
	audience string
	grant    serviceidentity.Grant
	now      time.Time
}

type authorizationStub struct {
	snapshot  domain.AuthorizationSnapshot
	err       error
	requested []string
	calls     int
}

func (resolver *authorizationStub) ResolveRuntimeAuthorization(_ context.Context, tenantID, userID string, requested []string) (domain.AuthorizationSnapshot, error) {
	resolver.calls++
	resolver.requested = append([]string(nil), requested...)
	if tenantID != "tenant-a" || userID != "user-a" {
		return domain.AuthorizationSnapshot{}, domain.ErrForbidden
	}
	return resolver.snapshot, resolver.err
}

func (verifier *verifierStub) VerifyServicePrincipal(token, issuer, audience string, grant serviceidentity.Grant, now time.Time) (serviceidentity.PrincipalClaims, error) {
	verifier.calls++
	verifier.request = verifierRequest{token: token, issuer: issuer, audience: audience, grant: grant, now: now}
	if token != "service-token" || audience != verifier.principal.Audience || !verifier.principal.Allows(grant) {
		return serviceidentity.PrincipalClaims{}, errors.New("invalid token")
	}
	return verifier.principal, verifier.err
}

func TestInternalBootstrapRequiresExactServiceTokenAndTenant(t *testing.T) {
	handler, verifier, authorization := testRoutes(t)
	body := validIssueBody("tenant-a")

	missing := performJSON(handler, http.MethodPost, "/praxis/internal/runtime-bootstraps", body, "")
	if missing.Code != http.StatusUnauthorized || verifier.calls != 0 {
		t.Fatalf("missing status=%d calls=%d", missing.Code, verifier.calls)
	}
	if missing.Header().Get("Access-Control-Allow-Origin") != "" {
		t.Fatal("internal route published CORS")
	}

	duplicateRequest := httptest.NewRequest(http.MethodPost, "/praxis/internal/runtime-bootstraps", bytes.NewReader(body))
	duplicateRequest.Header.Set("Content-Type", "application/json")
	duplicateRequest.Header.Add("Authorization", "Bearer service-token")
	duplicateRequest.Header.Add("Authorization", "Bearer other-token")
	duplicate := httptest.NewRecorder()
	handler.ServeHTTP(duplicate, duplicateRequest)
	if duplicate.Code != http.StatusUnauthorized || verifier.calls != 0 {
		t.Fatalf("duplicate status=%d calls=%d", duplicate.Code, verifier.calls)
	}

	crossTenant := performJSON(handler, http.MethodPost, "/praxis/internal/runtime-bootstraps", validIssueBody("tenant-b"), "service-token")
	if crossTenant.Code != http.StatusForbidden {
		t.Fatalf("cross-tenant status=%d body=%s", crossTenant.Code, crossTenant.Body.String())
	}
	verifier.principal.Audience = "another-service"
	wrongServiceAudience := performJSON(handler, http.MethodPost, "/praxis/internal/runtime-bootstraps", body, "service-token")
	if wrongServiceAudience.Code != http.StatusUnauthorized {
		t.Fatalf("wrong service audience status=%d body=%s", wrongServiceAudience.Code, wrongServiceAudience.Body.String())
	}
	verifier.principal.Audience = serviceAudience

	allowed := performJSON(handler, http.MethodPost, "/praxis/internal/runtime-bootstraps", body, "service-token")
	if allowed.Code != http.StatusCreated {
		t.Fatalf("allowed status=%d body=%s", allowed.Code, allowed.Body.String())
	}
	if verifier.request.audience != serviceAudience || verifier.request.grant.Resource != "runtime_identity_bootstrap" || verifier.request.grant.Action != "create" {
		t.Fatalf("verification request=%+v", verifier.request)
	}
	if allowed.Header().Get("Cache-Control") != "no-store" || allowed.Header().Get("X-Content-Type-Options") != "nosniff" {
		t.Fatalf("security headers=%v", allowed.Header())
	}
	if authorization.calls != 1 || len(authorization.requested) != 1 || authorization.requested[0] != "model.invoke" {
		t.Fatalf("authorization calls=%d requested=%v", authorization.calls, authorization.requested)
	}
	authorization.err = domain.ErrForbidden
	denied := performJSON(handler, http.MethodPost, "/praxis/internal/runtime-bootstraps", validIssueBody("tenant-a"), "service-token")
	if denied.Code != http.StatusForbidden {
		t.Fatalf("unauthorized capability status=%d body=%s", denied.Code, denied.Body.String())
	}
}

func TestBootstrapExchangeBindsRuntimeKeyAndHidesExistence(t *testing.T) {
	handler, _, _ := testRoutes(t)
	issued := performJSON(handler, http.MethodPost, "/praxis/internal/runtime-bootstraps", validIssueBody("tenant-a"), "service-token")
	if issued.Code != http.StatusCreated {
		t.Fatalf("issue status=%d body=%s", issued.Code, issued.Body.String())
	}
	var credential issueBootstrapResponse
	if err := json.Unmarshal(issued.Body.Bytes(), &credential); err != nil {
		t.Fatal(err)
	}
	publicKey, privateKey, err := ed25519.GenerateKey(rand.Reader)
	if err != nil {
		t.Fatal(err)
	}
	nonce := make([]byte, 24)
	if _, err := rand.Read(nonce); err != nil {
		t.Fatal(err)
	}
	signature := ed25519.Sign(privateKey, domain.BootstrapProof(credential.BootstrapID, publicKey, nonce))
	body, err := json.Marshal(exchangeBootstrapRequest{
		BootstrapID: credential.BootstrapID, Secret: credential.Secret,
		PublicKey: base64.RawURLEncoding.EncodeToString(publicKey), Nonce: base64.RawURLEncoding.EncodeToString(nonce),
		Signature: base64.RawURLEncoding.EncodeToString(signature),
	})
	if err != nil {
		t.Fatal(err)
	}
	exchanged := performJSON(handler, http.MethodPost, "/praxis/public/runtime-principals/exchange", body, "")
	if exchanged.Code != http.StatusOK || strings.Contains(exchanged.Body.String(), credential.Secret) {
		t.Fatalf("exchange status=%d body=%s", exchanged.Code, exchanged.Body.String())
	}
	var token exchangeBootstrapResponse
	if json.Unmarshal(exchanged.Body.Bytes(), &token) != nil || token.AccessToken == "" || token.TokenType != "DPoP" || token.RuntimeID != "runtime-a" || token.TenantID != "tenant-a" || token.ExecutionProfile != "standard" {
		t.Fatalf("token=%+v", token)
	}
	if token.AuthorizationRevision != "revision-a" || token.Assurance != domain.RuntimeKeyAssurance ||
		len(token.CapabilityGrants) != 1 || token.CapabilityGrants[0].Capability != "model.invoke" || token.CapabilityGrants[0].DataScopes[0] != "owner" {
		t.Fatalf("runtime authorization=%+v", token)
	}
	introspectionBody, err := json.Marshal(introspectPrincipalRequest{AccessToken: token.AccessToken, Audience: "praxis-gateway"})
	if err != nil {
		t.Fatal(err)
	}
	introspection := performJSON(handler, http.MethodPost, "/praxis/internal/runtime-principals/introspect", introspectionBody, "service-token")
	if introspection.Code != http.StatusOK || strings.Contains(introspection.Body.String(), "fencing-token-0001") ||
		strings.Contains(introspection.Body.String(), `"fencing_token"`) {
		t.Fatalf("introspection status=%d body=%s", introspection.Code, introspection.Body.String())
	}
	var introspected introspectPrincipalResponse
	if json.Unmarshal(introspection.Body.Bytes(), &introspected) != nil || !introspected.Active || introspected.RuntimeID != "runtime-a" {
		t.Fatalf("introspection=%+v", introspected)
	}
	ticketBody, err := json.Marshal(issueConnectionTicketRequest{
		RuntimeAccessToken: token.AccessToken, RuntimeAudience: "praxis-gateway", Audience: "praxis-relay",
		RouteID: "route-a", Purpose: "relay_client_proxy", ProofKeyThumbprint: base64.RawURLEncoding.EncodeToString(make([]byte, 32)), ExpiresInSeconds: 60,
	})
	if err != nil {
		t.Fatal(err)
	}
	ticketResponse := performJSON(handler, http.MethodPost, "/praxis/internal/connection-tickets", ticketBody, "service-token")
	if ticketResponse.Code != http.StatusCreated {
		t.Fatalf("ticket status=%d body=%s", ticketResponse.Code, ticketResponse.Body.String())
	}
	var ticket issueConnectionTicketResponse
	if json.Unmarshal(ticketResponse.Body.Bytes(), &ticket) != nil || ticket.AccessToken == "" || ticket.TenantID != "tenant-a" ||
		ticket.UserID != "user-a" || ticket.RuntimeID != "runtime-a" || ticket.ExecutionProfile != "standard" || ticket.Audience != "praxis-relay" || ticket.RouteID != "route-a" ||
		ticket.Purpose != "relay_client_proxy" || ticket.AuthorizationRevision != "revision-a" || !domain.ValidPublicKeyThumbprint(ticket.ProofKeyThumbprint) {
		t.Fatalf("ticket=%+v", ticket)
	}
	invalidAudienceBody, _ := json.Marshal(issueConnectionTicketRequest{
		RuntimeAccessToken: token.AccessToken, RuntimeAudience: "praxis-gateway", Audience: "untrusted-service",
		RouteID: "route-a", Purpose: "relay_client_proxy", ProofKeyThumbprint: base64.RawURLEncoding.EncodeToString(make([]byte, 32)), ExpiresInSeconds: 60,
	})
	invalidAudience := performJSON(handler, http.MethodPost, "/praxis/internal/connection-tickets", invalidAudienceBody, "service-token")
	if invalidAudience.Code != http.StatusBadRequest {
		t.Fatalf("invalid ticket audience status=%d body=%s", invalidAudience.Code, invalidAudience.Body.String())
	}
	invalidPurposeBody, _ := json.Marshal(issueConnectionTicketRequest{
		RuntimeAccessToken: token.AccessToken, RuntimeAudience: "praxis-gateway", Audience: "praxis-relay",
		RouteID: "route-a", Purpose: "control_runtime", ProofKeyThumbprint: base64.RawURLEncoding.EncodeToString(make([]byte, 32)), ExpiresInSeconds: 60,
	})
	invalidPurpose := performJSON(handler, http.MethodPost, "/praxis/internal/connection-tickets", invalidPurposeBody, "service-token")
	if invalidPurpose.Code != http.StatusBadRequest {
		t.Fatalf("invalid ticket purpose status=%d body=%s", invalidPurpose.Code, invalidPurpose.Body.String())
	}
	missingProofBody, _ := json.Marshal(issueConnectionTicketRequest{
		RuntimeAccessToken: token.AccessToken, RuntimeAudience: "praxis-gateway", Audience: "praxis-relay",
		RouteID: "route-a", Purpose: "relay_client_proxy", ExpiresInSeconds: 60,
	})
	missingProof := performJSON(handler, http.MethodPost, "/praxis/internal/connection-tickets", missingProofBody, "service-token")
	if missingProof.Code != http.StatusBadRequest {
		t.Fatalf("missing proof thumbprint status=%d body=%s", missingProof.Code, missingProof.Body.String())
	}
	replayed := performJSON(handler, http.MethodPost, "/praxis/public/runtime-principals/exchange", body, "")
	if replayed.Code != http.StatusOK || replayed.Header().Get("Idempotency-Replayed") != "true" || replayed.Body.String() != exchanged.Body.String() {
		t.Fatalf("replay status=%d headers=%v body=%s", replayed.Code, replayed.Header(), replayed.Body.String())
	}

	unknownBody := exchangeBootstrapRequest{
		BootstrapID: "rtb_unknown", Secret: credential.Secret, PublicKey: base64.RawURLEncoding.EncodeToString(publicKey),
		Nonce: base64.RawURLEncoding.EncodeToString(nonce), Signature: base64.RawURLEncoding.EncodeToString(signature),
	}
	unknownJSON, _ := json.Marshal(unknownBody)
	unknown := performJSON(handler, http.MethodPost, "/praxis/public/runtime-principals/exchange", unknownJSON, "")
	wrongBody := unknownBody
	wrongBody.BootstrapID = credential.BootstrapID
	wrongBody.Secret = base64.RawURLEncoding.EncodeToString(make([]byte, 32))
	wrongJSON, _ := json.Marshal(wrongBody)
	wrong := performJSON(handler, http.MethodPost, "/praxis/public/runtime-principals/exchange", wrongJSON, "")
	if unknown.Code != http.StatusForbidden || wrong.Code != http.StatusForbidden || unknown.Body.String() != wrong.Body.String() {
		t.Fatalf("unknown=%d %s wrong=%d %s", unknown.Code, unknown.Body.String(), wrong.Code, wrong.Body.String())
	}
}

func TestStrictJSONAndNoBrowserCORS(t *testing.T) {
	handler, _, _ := testRoutes(t)
	body := []byte(`{"tenant_id":"tenant-a","unknown":true}`)
	response := performJSON(handler, http.MethodPost, "/praxis/internal/runtime-bootstraps", body, "service-token")
	if response.Code != http.StatusBadRequest || response.Header().Get("Access-Control-Allow-Origin") != "" {
		t.Fatalf("status=%d headers=%v body=%s", response.Code, response.Header(), response.Body.String())
	}
	request := httptest.NewRequest(http.MethodPost, "/praxis/internal/runtime-bootstraps", bytes.NewReader(validIssueBody("tenant-a")))
	request.Header.Set("Content-Type", "text/plain")
	request.Header.Set("Authorization", "Bearer service-token")
	recorder := httptest.NewRecorder()
	handler.ServeHTTP(recorder, request)
	if recorder.Code != http.StatusUnsupportedMediaType {
		t.Fatalf("content-type status=%d", recorder.Code)
	}
}

func TestExchangeAttemptLimiterIsBoundedAndUsesSocketPeer(t *testing.T) {
	now := time.Date(2026, 12, 8, 3, 0, 0, 0, time.UTC)
	limiter := newAttemptLimiter(2, time.Minute, 2)
	if !limiter.Allow("192.0.2.1", now) || !limiter.Allow("192.0.2.1", now) || limiter.Allow("192.0.2.1", now) {
		t.Fatal("per-peer attempt limit is invalid")
	}
	if !limiter.Allow("192.0.2.2", now) || limiter.Allow("192.0.2.3", now) {
		t.Fatal("bounded peer map is invalid")
	}
	if !limiter.Allow("192.0.2.3", now.Add(time.Minute)) {
		t.Fatal("expired attempt window was not reclaimed")
	}
	request := httptest.NewRequest(http.MethodPost, "/", nil)
	request.RemoteAddr = "198.51.100.7:4567"
	request.Header.Set("X-Forwarded-For", "203.0.113.9")
	if peer := remoteAddress(request); peer != "198.51.100.7" {
		t.Fatalf("peer=%q", peer)
	}
}

func testRoutes(t *testing.T) (http.Handler, *verifierStub, *authorizationStub) {
	t.Helper()
	host, err := databasehost.Open(t.Context(), databasehost.Config{
		Driver: "sqlite", SQLitePath: filepath.Join(t.TempDir(), "runtime.db"),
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
	_, privateKey, err := ed25519.GenerateKey(rand.Reader)
	if err != nil {
		t.Fatal(err)
	}
	signer, err := bindings.NewEd25519Signer(privateKey)
	if err != nil {
		t.Fatal(err)
	}
	verifier := &verifierStub{principal: serviceidentity.PrincipalClaims{
		Issuer: "https://identity.example.com/runtime", Subject: "service:praxis-control", Audience: serviceAudience,
		TokenID: "sat_test", TenantID: "tenant-a", ApplicationKey: "praxis-control", KeyID: "key-a",
		AuthorizationRevision: "revision-a", Assurance: serviceidentity.WorkloadKeyAssurance,
		Grants: []serviceidentity.Grant{
			{Resource: "connection_ticket", Action: "create"},
			{Resource: "runtime_identity_bootstrap", Action: "create"},
			{Resource: "runtime_identity_principal", Action: "introspect"},
			{Resource: "runtime_identity_principal", Action: "revoke"},
		},
		IssuedAt: time.Now().Add(-time.Minute), ExpiresAt: time.Now().Add(time.Minute),
	}}
	authorization := &authorizationStub{snapshot: domain.AuthorizationSnapshot{
		AuthorizationRevision: "revision-a", OrgID: "org-a", OrgScopeIDs: []string{"org-a"},
		Grants: []domain.CapabilityGrant{{Capability: "model.invoke", DataScopes: []string{"owner"}}},
	}}
	handler, err := NewRoutes(testRuntimeOps{caps: testRuntimeCaps{
		SQLStore: store, authorizationStub: authorization, Ed25519Signer: signer,
	}}, verifier, "https://identity.example.com/runtime", 15*time.Minute, AudienceExchangeConfig{
		PublicOrigin: "https://identity.example.com", TokenTTL: 15 * time.Minute,
	})
	if err != nil {
		t.Fatal(err)
	}
	return handler, verifier, authorization
}

func validIssueBody(tenantID string) []byte {
	value, _ := json.Marshal(issueBootstrapRequest{
		TenantID: tenantID, UserID: "user-a", RuntimeID: "runtime-a", ExecutionProfile: "standard", NodeID: "node-a",
		ImageDigest:  "sha256:aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
		FencingToken: "fencing-token-0001", Audience: "praxis-gateway",
		Capabilities: []string{"model.invoke"}, ExpiresInSeconds: 300,
	})
	return value
}

func performJSON(handler http.Handler, method, path string, body []byte, token string) *httptest.ResponseRecorder {
	request := httptest.NewRequest(method, path, bytes.NewReader(body))
	request.Header.Set("Content-Type", "application/json")
	if token != "" {
		request.Header.Set("Authorization", "Bearer "+token)
	}
	response := httptest.NewRecorder()
	handler.ServeHTTP(response, request)
	return response
}
