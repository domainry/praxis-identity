package resourcedelegation

import (
	"context"
	"errors"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
	"time"

	domain "github.com/domainry/praxis-identity/internal/domain/resourcedelegation"
	service "github.com/domainry/praxis-identity/internal/domain/serviceidentity"
	handlers "github.com/domainry/praxis-identity/internal/handlers/resourcedelegation"
)

type serviceVerifierStub struct {
	principal service.PrincipalClaims
	err       error
}

func (stub serviceVerifierStub) VerifyServicePrincipal(string, string, string, service.Grant, time.Time) (service.PrincipalClaims, error) {
	return stub.principal, stub.err
}

type exchangeCapabilitiesStub struct {
	delegation  domain.Delegation
	decision    domain.ExchangeRateLimitDecision
	rateInput   domain.ExchangeRateLimitRequest
	recorded    domain.AccessExchangeEvent
	auditErr    error
	loadCount   int
	workloadErr error
}

func (stub *exchangeCapabilitiesStub) AuthorizeCurrentWorkload(context.Context, service.PrincipalClaims, time.Time) error {
	return stub.workloadErr
}

func (stub *exchangeCapabilitiesStub) LoadResourceDelegation(context.Context, string, string) (domain.Delegation, error) {
	stub.loadCount++
	return stub.delegation, nil
}

func (stub *exchangeCapabilitiesStub) ResolveSubjectAuthorization(context.Context, string, string) (string, error) {
	return stub.delegation.SubjectAuthorizationRevision, nil
}

func (stub *exchangeCapabilitiesStub) ValidateServiceActor(context.Context, handlers.ValidateServiceActorInput) error {
	return nil
}

func (stub *exchangeCapabilitiesStub) AllowDelegatedAccessExchange(
	_ context.Context,
	request domain.ExchangeRateLimitRequest,
) (domain.ExchangeRateLimitDecision, error) {
	stub.rateInput = request
	return stub.decision, nil
}

func (stub *exchangeCapabilitiesStub) RecordDelegatedAccessExchange(_ context.Context, event domain.AccessExchangeEvent) error {
	stub.recorded = event
	return stub.auditErr
}

type delegatedTokenIDStub struct{}

func (delegatedTokenIDStub) NewDelegatedAccessTokenID() (string, error) { return "token-event-1", nil }

type delegatedIssuerStub struct{}

func (delegatedIssuerStub) IssueDelegatedAccess(domain.AccessClaims) (string, error) {
	return "signed.delegated.token", nil
}

func TestExchangeDerivesActorAndTenantAndPersistsRedactedAuditBeforeReturningToken(t *testing.T) {
	now := time.Date(2026, 12, 10, 8, 0, 0, 0, time.UTC)
	capabilities := &exchangeCapabilitiesStub{delegation: exchangeDelegation(t, now), decision: domain.ExchangeRateLimitDecision{Allowed: true}}
	routes := exchangeRoutesForTest(t, now, capabilities)
	response := performExchange(routes, `{"delegation_id":"delegation-1"}`)
	if response.Code != http.StatusOK {
		t.Fatalf("status=%d body=%s", response.Code, response.Body.String())
	}
	if capabilities.rateInput.TenantID != "tenant-1" || capabilities.rateInput.ActorApplicationKey != "agent-service-1" {
		t.Fatalf("rate input was not derived from verified service principal: %#v", capabilities.rateInput)
	}
	if capabilities.recorded.ActorApplicationKey != "agent-service-1" || capabilities.recorded.SubjectUserID != "user-1" ||
		capabilities.recorded.WorkspaceID != "workspace-1" || capabilities.recorded.TokenIDHash == "" ||
		capabilities.recorded.TokenIDHash == "token-event-1" || capabilities.recorded.Validate() != nil {
		t.Fatalf("invalid redacted exchange audit: %#v", capabilities.recorded)
	}
	body := response.Body.String()
	if !strings.Contains(body, `"access_token":"signed.delegated.token"`) || strings.Contains(body, "tenant-1") ||
		strings.Contains(body, "user-1") || strings.Contains(body, "credential-1") || strings.Contains(body, "token-event-1") {
		t.Fatalf("exchange response leaked identity or audit material: %s", body)
	}
}

func TestExchangeFailsClosedWhenAuditPersistenceFails(t *testing.T) {
	now := time.Date(2026, 12, 10, 8, 0, 0, 0, time.UTC)
	capabilities := &exchangeCapabilitiesStub{
		delegation: exchangeDelegation(t, now), decision: domain.ExchangeRateLimitDecision{Allowed: true},
		auditErr: errors.New("audit unavailable"),
	}
	response := performExchange(exchangeRoutesForTest(t, now, capabilities), `{"delegation_id":"delegation-1"}`)
	if response.Code != http.StatusServiceUnavailable || strings.Contains(response.Body.String(), "signed.delegated.token") {
		t.Fatalf("audit failure did not fail closed: status=%d body=%s", response.Code, response.Body.String())
	}
}

func TestExchangeRateLimitRunsBeforeDelegationLookup(t *testing.T) {
	now := time.Date(2026, 12, 10, 8, 0, 0, 0, time.UTC)
	capabilities := &exchangeCapabilitiesStub{
		delegation: exchangeDelegation(t, now), decision: domain.ExchangeRateLimitDecision{RetryAfter: 12 * time.Second},
	}
	response := performExchange(exchangeRoutesForTest(t, now, capabilities), `{"delegation_id":"delegation-1"}`)
	if response.Code != http.StatusTooManyRequests || response.Header().Get("Retry-After") != "12" || capabilities.loadCount != 0 {
		t.Fatalf("rate limit was not enforced before lookup: status=%d retry=%q loads=%d", response.Code, response.Header().Get("Retry-After"), capabilities.loadCount)
	}
}

func TestExchangeRejectsRevokedWorkloadBeforeDelegationLookup(t *testing.T) {
	now := time.Date(2026, 12, 10, 8, 0, 0, 0, time.UTC)
	capabilities := &exchangeCapabilitiesStub{workloadErr: service.ErrForbidden}
	response := performExchange(exchangeRoutesForTest(t, now, capabilities), `{"delegation_id":"delegation-1"}`)
	if response.Code != http.StatusForbidden || capabilities.loadCount != 0 || strings.Contains(response.Body.String(), "access_token") {
		t.Fatalf("revoked workload status=%d, delegation lookups=%d", response.Code, capabilities.loadCount)
	}
}

func exchangeRoutesForTest(t *testing.T, now time.Time, capabilities *exchangeCapabilitiesStub) *ExchangeRoutes {
	t.Helper()
	verifier := serviceVerifierStub{principal: service.PrincipalClaims{
		Issuer: "https://identity.example.com", Subject: "service:agent-service-1",
		TenantID: "tenant-1", ApplicationKey: "agent-service-1", Audience: exchangeAudience,
		KeyID: "credential-1", TokenID: "service-token-1", AuthorizationRevision: "actor-revision-1",
		Grants: []service.Grant{exchangeGrant}, Assurance: service.WorkloadKeyAssurance,
		IssuedAt: now.Add(-time.Second), ExpiresAt: now.Add(2 * time.Minute),
	}}
	handler, err := NewExchangeRoutes(verifier, capabilities, exchangeTestOps{caps: exchangeTestCaps{
		exchangeCapabilitiesStub: capabilities,
	}}, "https://identity.example.com", time.Minute)
	if err != nil {
		t.Fatal(err)
	}
	routes := handler.(*ExchangeRoutes)
	routes.now = func() time.Time { return now }
	return routes
}

func performExchange(handler http.Handler, body string) *httptest.ResponseRecorder {
	request := httptest.NewRequest(http.MethodPost, "https://identity.example.com"+ExchangePath, strings.NewReader(body))
	request.Header.Set("Authorization", "Bearer workload-service-token")
	request.Header.Set("Accept", "application/json")
	request.Header.Set("Content-Type", "application/json")
	response := httptest.NewRecorder()
	handler.ServeHTTP(response, request)
	return response
}

func exchangeDelegation(t *testing.T, now time.Time) domain.Delegation {
	t.Helper()
	value, err := domain.New(domain.CreateInput{
		ID: "delegation-1", TenantID: "tenant-1", SubjectUserID: "user-1", ActorApplicationKey: "agent-service-1",
		WorkspaceID: "workspace-1", Purpose: domain.PurposeAgentExecution, SubjectAuthorizationRevision: "subject-revision-1",
		ExpiresAt: now.Add(time.Hour), CreatedBy: "user-1", Now: now.Add(-time.Minute),
	})
	if err != nil {
		t.Fatal(err)
	}
	return value
}

type exchangeTestCaps struct {
	*exchangeCapabilitiesStub
	delegatedTokenIDStub
	delegatedIssuerStub
}

type exchangeTestOps struct {
	caps exchangeTestCaps
}

func (ops exchangeTestOps) AllowDelegatedAccessExchange(ctx context.Context, request domain.ExchangeRateLimitRequest) (domain.ExchangeRateLimitDecision, error) {
	return ops.caps.exchangeCapabilitiesStub.AllowDelegatedAccessExchange(ctx, request)
}

func (ops exchangeTestOps) ExchangeDelegatedAccess(ctx context.Context, input ExchangeCommand) (domain.ExchangeDelegatedAccessOutput, error) {
	return handlers.ExchangeDelegatedAccess(ctx, ops.caps, handlers.ExchangeDelegatedAccessInput{
		TenantID: input.TenantID, DelegationID: input.DelegationID,
		ActorApplicationKey: input.ActorApplicationKey, ActorCredentialID: input.ActorCredentialID,
		ActorAuthorizationRevision: input.ActorAuthorizationRevision, Issuer: input.Issuer,
		TTL: input.TTL, Now: input.Now,
	})
}

var _ handlers.ExchangeDelegatedAccessCapabilities = exchangeTestCaps{}
