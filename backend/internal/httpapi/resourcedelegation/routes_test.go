package resourcedelegation

import (
	"bytes"
	"context"
	"encoding/json"
	"errors"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
	"time"

	identitysdk "github.com/domainry/domainry-identity-sdk"
	identityhttpmiddleware "github.com/domainry/domainry-identity-sdk/httpmiddleware"
	domain "github.com/domainry/praxis-identity/internal/domain/resourcedelegation"
	securitydomain "github.com/domainry/praxis-identity/internal/domain/serviceidentity"
	handlers "github.com/domainry/praxis-identity/internal/handlers/resourcedelegation"
)

var managementTestNow = time.Date(2026, 12, 10, 12, 0, 0, 0, time.UTC)

type managementAuthenticatorStub struct {
	principal identitysdk.Principal
}

func (stub managementAuthenticatorStub) Authenticate(_ context.Context, token string) (identitysdk.Principal, error) {
	if token != "human-token" {
		return identitysdk.Principal{}, errors.New("invalid token")
	}
	return stub.principal, nil
}

type managementAuthorizationStub struct {
	requests []identitysdk.DecisionRequest
}

func (*managementAuthorizationStub) ResolveAccess(context.Context, identitysdk.AccessBundleRequest) (identitysdk.AccessBundle, error) {
	return identitysdk.AccessBundle{}, errors.New("not used")
}

func (stub *managementAuthorizationStub) Reauthorize(_ context.Context, request identitysdk.DecisionRequest) (identitysdk.AccessDecision, error) {
	stub.requests = append(stub.requests, request)
	return identitysdk.AccessDecision{Allowed: true, ObjectKey: request.Access.ObjectKey, Action: request.Access.Action}, nil
}

type managementCapabilitiesStub struct {
	serviceActors []handlers.ValidateServiceActorInput
	workspaces    []handlers.ValidateWorkspaceOwnershipInput
	created       []handlers.CreateResourceDelegationMutation
	revoked       []handlers.RevokeResourceDelegationMutation
	listed        []domain.Delegation
	security      []securitydomain.ManagementSecurityEvent
	rate          []securitydomain.ManagementRateLimitRequest
}

func (stub *managementCapabilitiesStub) ValidateServiceActor(_ context.Context, input handlers.ValidateServiceActorInput) error {
	stub.serviceActors = append(stub.serviceActors, input)
	return nil
}

func (stub *managementCapabilitiesStub) ValidateWorkspaceOwnership(_ context.Context, input handlers.ValidateWorkspaceOwnershipInput) error {
	stub.workspaces = append(stub.workspaces, input)
	return nil
}

func (*managementCapabilitiesStub) NewResourceDelegationID() (string, error) {
	return "delegation-a", nil
}

func (stub *managementCapabilitiesStub) CreateResourceDelegation(_ context.Context, input handlers.CreateResourceDelegationMutation) (domain.Delegation, bool, error) {
	stub.created = append(stub.created, input)
	return input.Delegation, false, nil
}

func (stub *managementCapabilitiesStub) RevokeResourceDelegation(_ context.Context, input handlers.RevokeResourceDelegationMutation) (domain.Delegation, bool, error) {
	stub.revoked = append(stub.revoked, input)
	value, err := domain.New(domain.CreateInput{
		ID: input.DelegationID, TenantID: input.TenantID, SubjectUserID: input.UserID,
		ActorApplicationKey: "svc-build", WorkspaceID: "workspace-a", Purpose: domain.PurposeAgentExecution,
		SubjectAuthorizationRevision: "revision-a", ExpiresAt: managementTestNow.Add(time.Hour),
		CreatedBy: input.UserID, Now: managementTestNow,
	})
	if err != nil {
		return domain.Delegation{}, false, err
	}
	revoked, err := value.Revoke(input.ExpectedRevision, input.Now)
	return revoked, false, err
}

func (stub *managementCapabilitiesStub) ListResourceDelegations(_ context.Context, tenantID, userID string, _ handlers.ResourceDelegationCursor, limit uint16) ([]domain.Delegation, error) {
	result := make([]domain.Delegation, 0, min(int(limit), len(stub.listed)))
	for _, value := range stub.listed {
		if value.TenantID == tenantID && value.SubjectUserID == userID && len(result) < int(limit) {
			result = append(result, value)
		}
	}
	return result, nil
}

func (stub *managementCapabilitiesStub) RecordManagementSecurityEvent(_ context.Context, event securitydomain.ManagementSecurityEvent) error {
	stub.security = append(stub.security, event)
	return nil
}

func (stub *managementCapabilitiesStub) AllowManagementRequest(_ context.Context, request securitydomain.ManagementRateLimitRequest) (securitydomain.ManagementRateLimitDecision, error) {
	stub.rate = append(stub.rate, request)
	return securitydomain.ManagementRateLimitDecision{Allowed: true}, nil
}

func TestManagementPoliciesRequireExactHighRiskMutationControls(t *testing.T) {
	policies, err := buildManagementEndpointPolicies([]string{"https://console.example.test"})
	if err != nil || len(policies) != 5 {
		t.Fatalf("policies=%d err=%v", len(policies), err)
	}
	for _, policy := range policies {
		if string(policy.Kind) == "write" && (!policy.Assurance.ReauthorizationRequired || !policy.CORS.RequireOrigin || !policy.ExpectedVersionRequired && policy.ID == managementPolicyRevoke) {
			t.Fatalf("incomplete write policy: %#v", policy)
		}
	}
}

func TestCreateResourceDelegationDerivesTenantAndUserAndRejectsCallerScope(t *testing.T) {
	capabilities := &managementCapabilitiesStub{}
	handler, authorization := newManagementTestHandler(t, capabilities)
	body, _ := json.Marshal(createDelegationRequest{
		ActorApplicationKey: "svc-build", WorkspaceID: "workspace-a", Purpose: "agent_execution",
		ExpiresAtMillis: managementTestNow.Add(time.Hour).UnixMilli(), Reason: "allow reviewed build automation", Confirmation: "confirmed",
		ChallengeState: "fixture-challenge-state", VerificationCode: "123456",
	})
	response := httptest.NewRecorder()
	handler.ServeHTTP(response, managementRequest(http.MethodPost, ManagementBasePath, body))
	if response.Code != http.StatusCreated || len(capabilities.created) != 1 || len(capabilities.workspaces) != 1 || len(capabilities.serviceActors) != 1 {
		t.Fatalf("status=%d created=%d workspaces=%d actors=%d body=%s", response.Code, len(capabilities.created), len(capabilities.workspaces), len(capabilities.serviceActors), response.Body.String())
	}
	created := capabilities.created[0].Delegation
	if created.TenantID != "tenant-a" || created.SubjectUserID != "user-admin" || created.CreatedBy != "user-admin" ||
		capabilities.workspaces[0].TenantID != "tenant-a" || capabilities.workspaces[0].UserID != "user-admin" ||
		strings.Contains(response.Body.String(), "tenant-a") || strings.Contains(response.Body.String(), "user-admin") {
		t.Fatalf("created=%#v workspace=%#v body=%s", created, capabilities.workspaces[0], response.Body.String())
	}
	if len(authorization.requests) != 1 || authorization.requests[0].Access.ObjectKey != managementResourceKey || authorization.requests[0].Access.Action != "create" {
		t.Fatalf("reauthorization=%+v", authorization.requests)
	}

	malicious := []byte(`{"tenant_id":"tenant-b","actor_application_key":"svc-build","workspace_id":"workspace-a","purpose":"agent_execution","expires_at_ms":1796911200000,"reason":"allow reviewed build automation","confirmation":"confirmed"}`)
	maliciousResponse := httptest.NewRecorder()
	handler.ServeHTTP(maliciousResponse, managementRequest(http.MethodPost, ManagementBasePath, malicious))
	if maliciousResponse.Code != http.StatusBadRequest || len(capabilities.created) != 1 {
		t.Fatalf("status=%d created=%d body=%s", maliciousResponse.Code, len(capabilities.created), maliciousResponse.Body.String())
	}
}

func TestDelegationChallengeCannotWriteAndWriteRequiresVerification(t *testing.T) {
	capabilities := &managementCapabilitiesStub{}
	handler, _ := newManagementTestHandler(t, capabilities)
	input := createDelegationRequest{ActorApplicationKey: "svc-build", WorkspaceID: "workspace-a", Purpose: "agent_execution",
		ExpiresAtMillis: managementTestNow.Add(time.Hour).UnixMilli(), Reason: "test bound verification", Confirmation: "confirmed"}
	body, err := json.Marshal(input)
	if err != nil {
		t.Fatal(err)
	}
	response := httptest.NewRecorder()
	handler.ServeHTTP(response, managementRequest(http.MethodPost, ManagementBasePath+"/challenge", body))
	if response.Code != http.StatusOK || len(capabilities.created) != 0 || !strings.Contains(response.Body.String(), "fixture-challenge-state") {
		t.Fatalf("challenge status=%d creates=%d", response.Code, len(capabilities.created))
	}
	response = httptest.NewRecorder()
	handler.ServeHTTP(response, managementRequest(http.MethodPost, ManagementBasePath, body))
	if response.Code != http.StatusBadRequest || len(capabilities.created) != 0 || len(capabilities.workspaces) != 0 {
		t.Fatalf("unverified request status=%d creates=%d", response.Code, len(capabilities.created))
	}
	input.ChallengeState, input.VerificationCode = "fixture-challenge-state", "000000"
	body, err = json.Marshal(input)
	if err != nil {
		t.Fatal(err)
	}
	response = httptest.NewRecorder()
	handler.ServeHTTP(response, managementRequest(http.MethodPost, ManagementBasePath, body))
	if response.Code != http.StatusForbidden || len(capabilities.created) != 0 || strings.Contains(response.Body.String(), input.VerificationCode) {
		t.Fatalf("incorrect code status=%d creates=%d", response.Code, len(capabilities.created))
	}
}

func newManagementTestHandler(t *testing.T, capabilities *managementCapabilitiesStub) (http.Handler, *managementAuthorizationStub) {
	t.Helper()
	functionGrants := make([]identitysdk.FunctionGrant, 0, 3)
	dataPolicies := make([]identitysdk.DataPolicy, 0, 3)
	for _, permission := range []string{PermissionRead, PermissionCreate, PermissionRevoke} {
		separator := strings.LastIndexByte(permission, '.')
		resource, action := permission[:separator], permission[separator+1:]
		functionGrants = append(functionGrants, identitysdk.FunctionGrant{Resource: identitysdk.ResourceType(resource), Action: identitysdk.Action(action), Effect: identitysdk.EffectAllow})
		dataPolicies = append(dataPolicies, identitysdk.DataPolicy{Resource: identitysdk.ResourceType(resource), Action: identitysdk.Action(action), Effect: identitysdk.EffectAllow, DataScopes: []identitysdk.DataScope{identitysdk.DataScopeAll}})
	}
	principal := identitysdk.Principal{
		ContractVersion: identitysdk.PrincipalContextContractVersion, Known: true, TenantID: "tenant-a", UserID: "user-admin",
		AuthorizationRevision: "revision-a", AccessBundle: &identitysdk.AccessBundle{
			ContractVersion: "test", AuthorizationRevision: "revision-a", ExpiresAt: time.Now().UTC().Add(time.Hour),
			Subject: identitysdk.Subject{TenantID: "tenant-a", SubjectID: "user-admin"}, FunctionGrants: functionGrants, DataPolicies: dataPolicies,
		},
	}
	authorization := &managementAuthorizationStub{}
	middleware, err := identityhttpmiddleware.New(managementAuthenticatorStub{principal: principal}, identityhttpmiddleware.WithAuthorization(authorization))
	if err != nil {
		t.Fatal(err)
	}
	handler, err := NewManagementRoutes(managementTestOps{stub: capabilities}, managementAssuranceStub{}, capabilities, middleware, []string{"https://console.example.test"})
	if err != nil {
		t.Fatal(err)
	}
	handler.(*ManagementRoutes).now = func() time.Time { return managementTestNow }
	return handler, authorization
}

type managementAssuranceStub struct{}

func (managementAssuranceStub) Begin(context.Context, domain.ActionIntent, string) (domain.ActionChallenge, error) {
	return domain.ActionChallenge{State: "fixture-challenge-state", ExpiresAt: managementTestNow.Add(time.Minute)}, nil
}

func (managementAssuranceStub) Verify(_ context.Context, intent domain.ActionIntent, token, state, code string) (domain.ActionProof, error) {
	if token != "human-token" || intent.TenantID != "tenant-a" || intent.UserID != "user-admin" || state != "fixture-challenge-state" || code != "123456" {
		return domain.ActionProof{}, domain.ErrAssuranceRequired
	}
	return domain.ActionProof{StateDigest: domain.ChallengeStateDigest(state), IntentDigest: intent.Digest(), ExpiresAt: managementTestNow.Add(time.Minute)}, nil
}

type managementTestOps struct {
	stub *managementCapabilitiesStub
}

func (ops managementTestOps) ListResourceDelegations(ctx context.Context, tenantID, userID string, after domain.ResourceDelegationCursor, limit uint16) ([]domain.Delegation, error) {
	return handlers.ListResourceDelegations(ctx, ops.stub, tenantID, userID, after, limit)
}

func (managementTestOps) CreateIntent(input CreateDelegationCommand) (domain.ActionIntent, error) {
	return handlers.CreateIntent(handlers.CreateResourceDelegationInput{
		Assurance: input.Assurance, TenantID: input.TenantID, UserID: input.UserID,
		AuthorizationRevision: input.AuthorizationRevision, ActorApplicationKey: input.ActorApplicationKey,
		WorkspaceID: input.WorkspaceID, Purpose: input.Purpose, ExpiresAt: input.ExpiresAt,
		Reason: input.Reason, IdempotencyKey: input.IdempotencyKey, Now: input.Now,
	})
}

func (ops managementTestOps) CreateResourceDelegation(ctx context.Context, input CreateDelegationCommand) (domain.Delegation, bool, error) {
	return handlers.CreateResourceDelegation(ctx, ops.stub, handlers.CreateResourceDelegationInput{
		Assurance: input.Assurance, TenantID: input.TenantID, UserID: input.UserID,
		AuthorizationRevision: input.AuthorizationRevision, ActorApplicationKey: input.ActorApplicationKey,
		WorkspaceID: input.WorkspaceID, Purpose: input.Purpose, ExpiresAt: input.ExpiresAt,
		Reason: input.Reason, IdempotencyKey: input.IdempotencyKey, Now: input.Now,
	})
}

func (managementTestOps) RevokeIntent(input RevokeDelegationCommand) (domain.ActionIntent, error) {
	return handlers.RevokeIntent(handlers.RevokeResourceDelegationInput{
		Assurance: input.Assurance, TenantID: input.TenantID, UserID: input.UserID,
		AuthorizationRevision: input.AuthorizationRevision, DelegationID: input.DelegationID,
		ExpectedRevision: input.ExpectedRevision, Reason: input.Reason,
		IdempotencyKey: input.IdempotencyKey, Now: input.Now,
	})
}

func (ops managementTestOps) RevokeResourceDelegation(ctx context.Context, input RevokeDelegationCommand) (domain.Delegation, bool, error) {
	return handlers.RevokeResourceDelegation(ctx, ops.stub, handlers.RevokeResourceDelegationInput{
		Assurance: input.Assurance, TenantID: input.TenantID, UserID: input.UserID,
		AuthorizationRevision: input.AuthorizationRevision, DelegationID: input.DelegationID,
		ExpectedRevision: input.ExpectedRevision, Reason: input.Reason,
		IdempotencyKey: input.IdempotencyKey, Now: input.Now,
	})
}

func managementRequest(method, target string, body []byte) *http.Request {
	request := httptest.NewRequest(method, target, bytes.NewReader(body))
	request.Header.Set("Authorization", "Bearer human-token")
	request.Header.Set("Accept", "application/json")
	request.Header.Set("Origin", "https://console.example.test")
	request.Header.Set("Content-Type", "application/json")
	request.Header.Set("Idempotency-Key", "resource-delegation-operation-0001")
	return request
}
