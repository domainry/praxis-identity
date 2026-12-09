package serviceidentity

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
	"strings"
	"testing"
	"time"

	identitysdk "github.com/domainry/domainry-identity-sdk"
	identityhttpmiddleware "github.com/domainry/domainry-identity-sdk/httpmiddleware"
	domain "github.com/domainry/praxis-identity/internal/domain/serviceidentity"
	handlers "github.com/domainry/praxis-identity/internal/handlers/serviceidentity"
)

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
	allowed  bool
	requests []identitysdk.DecisionRequest
}

func (stub *managementAuthorizationStub) ResolveAccess(context.Context, identitysdk.AccessBundleRequest) (identitysdk.AccessBundle, error) {
	return identitysdk.AccessBundle{}, errors.New("not used")
}

func (stub *managementAuthorizationStub) Reauthorize(_ context.Context, request identitysdk.DecisionRequest) (identitysdk.AccessDecision, error) {
	stub.requests = append(stub.requests, request)
	return identitysdk.AccessDecision{Allowed: stub.allowed, ObjectKey: request.Access.ObjectKey, Action: request.Access.Action}, nil
}

type managementPersistenceStub struct {
	registered []domain.WorkloadKey
	reasons    []string
	listed     []domain.StoredWorkloadKey
	revoked    []handlers.RevokeWorkloadKeyInput
}

func (stub *managementPersistenceStub) RegisterWorkloadKey(_ context.Context, key domain.WorkloadKey, _ string, reason string, _ time.Time) error {
	stub.registered = append(stub.registered, key)
	stub.reasons = append(stub.reasons, reason)
	return nil
}

func (stub *managementPersistenceStub) CreateManagedWorkloadKey(_ context.Context, input handlers.CreateManagedWorkloadKeyInput) (domain.StoredWorkloadKey, error) {
	sourcePublicKey := append(ed25519.PublicKey(nil), input.Key.PublicKey...)
	sourcePublicKey[0] ^= 0xff
	source := domain.WorkloadKey{
		TenantID: input.Key.TenantID, ApplicationKey: input.Key.ApplicationKey, SubjectID: "control-a", KeyID: input.SourceKeyID,
		PublicKey: sourcePublicKey, AuthorizationRevision: "source-revision",
		Permissions: []domain.Permission{{Audience: "praxis-identity", Grant: domain.Grant{Resource: "connection_ticket", Action: "create"}}},
	}
	rotated, err := domain.RotateWorkloadKey(source, input.Key.KeyID, input.Key.PublicKey, input.Key.ExpiresAt, input.Now)
	if err != nil {
		return domain.StoredWorkloadKey{}, err
	}
	stub.registered = append(stub.registered, rotated)
	stub.reasons = append(stub.reasons, input.Reason)
	return domain.StoredWorkloadKey{Key: rotated, Status: domain.WorkloadKeyActive, CreatedAt: input.Now, UpdatedAt: input.Now}, nil
}

func (stub *managementPersistenceStub) ListWorkloadKeys(_ context.Context, query handlers.ListWorkloadKeysQuery) ([]domain.StoredWorkloadKey, error) {
	result := make([]domain.StoredWorkloadKey, 0, len(stub.listed))
	for _, value := range stub.listed {
		if value.Key.TenantID == query.TenantID {
			result = append(result, value)
		}
	}
	return result, nil
}

func (stub *managementPersistenceStub) RevokeWorkloadKey(_ context.Context, input handlers.RevokeWorkloadKeyInput) error {
	stub.revoked = append(stub.revoked, input)
	return nil
}

func TestManagementRoutesDeriveTenantAndNeverReturnPublicKey(t *testing.T) {
	persistence := &managementPersistenceStub{}
	handler, authorization := newManagementTestHandler(t, persistence, true, false)
	publicKey, _, err := ed25519.GenerateKey(rand.Reader)
	if err != nil {
		t.Fatal(err)
	}
	encodedPublicKey := base64.RawURLEncoding.EncodeToString(publicKey)
	body, err := json.Marshal(createWorkloadKeyRequest{
		ApplicationKey: "praxis-control", SourceKeyID: "key-old", KeyID: "key-a", PublicKey: encodedPublicKey,
	})
	if err != nil {
		t.Fatal(err)
	}
	request := managementRequest(http.MethodPost, "/praxis/management/service-workload-keys", body)
	request.Header.Set("Origin", "https://console.example.test")
	request.Header.Set("X-Operation-Reason", "rotate after security review")
	response := httptest.NewRecorder()
	handler.ServeHTTP(response, request)
	if response.Code != http.StatusCreated || response.Header().Get("Access-Control-Allow-Origin") != "https://console.example.test" ||
		response.Header().Get("X-Content-Type-Options") != "nosniff" {
		t.Fatalf("status=%d headers=%v body=%s", response.Code, response.Header(), response.Body.String())
	}
	if len(persistence.registered) != 1 || persistence.registered[0].TenantID != "tenant-a" || persistence.registered[0].ApplicationKey != "praxis-control" ||
		len(persistence.reasons) != 1 || persistence.reasons[0] != "rotate after security review" {
		t.Fatalf("registered=%+v reasons=%v", persistence.registered, persistence.reasons)
	}
	if strings.Contains(response.Body.String(), encodedPublicKey) ||
		strings.Contains(response.Body.String(), `"tenant_id"`) {
		t.Fatalf("sensitive or unscoped field reflected: %s", response.Body.String())
	}
	if len(authorization.requests) != 1 || authorization.requests[0].Identity.Principal.TenantID != "tenant-a" ||
		authorization.requests[0].Access.ObjectKey != managementResourceKey || authorization.requests[0].Access.Action != "create" {
		t.Fatalf("reauthorization=%+v", authorization.requests)
	}

	malicious := []byte(`{"tenant_id":"tenant-b","application_key":"praxis-control","source_key_id":"key-old","key_id":"key-b","public_key":"` + encodedPublicKey + `","permissions":[]}`)
	maliciousRequest := managementRequest(http.MethodPost, "/praxis/management/service-workload-keys", malicious)
	maliciousResponse := httptest.NewRecorder()
	handler.ServeHTTP(maliciousResponse, maliciousRequest)
	if maliciousResponse.Code != http.StatusBadRequest || len(persistence.registered) != 1 {
		t.Fatalf("tenant injection status=%d registered=%d body=%s", maliciousResponse.Code, len(persistence.registered), maliciousResponse.Body.String())
	}
	xssRequest := managementRequest(http.MethodPost, "/praxis/management/service-workload-keys", body)
	xssRequest.Header.Set("X-Operation-Reason", "rotate <script>alert(1)</script>")
	xssResponse := httptest.NewRecorder()
	handler.ServeHTTP(xssResponse, xssRequest)
	if xssResponse.Code != http.StatusBadRequest || len(persistence.registered) != 1 {
		t.Fatalf("markup reason status=%d registered=%d body=%s", xssResponse.Code, len(persistence.registered), xssResponse.Body.String())
	}
}

func TestManagementRoutesEnforcePermissionOriginHeadersAndPasswordState(t *testing.T) {
	publicKey, _, err := ed25519.GenerateKey(rand.Reader)
	if err != nil {
		t.Fatal(err)
	}
	body, _ := json.Marshal(createWorkloadKeyRequest{
		ApplicationKey: "praxis-control", SourceKeyID: "key-old", KeyID: "key-a",
		PublicKey: base64.RawURLEncoding.EncodeToString(publicKey),
	})
	tests := []struct {
		name           string
		allowed        bool
		passwordChange bool
		mutate         func(*http.Request)
		status         int
	}{
		{name: "untrusted origin", allowed: true, mutate: func(request *http.Request) { request.Header.Set("Origin", "https://evil.example.test") }, status: http.StatusForbidden},
		{name: "duplicate authorization", allowed: true, mutate: func(request *http.Request) { request.Header.Add("Authorization", "Bearer attacker") }, status: http.StatusUnauthorized},
		{name: "missing confirmation", allowed: true, mutate: func(request *http.Request) { request.Header.Del("X-Operation-Confirmation") }, status: http.StatusBadRequest},
		{name: "permission denied", allowed: false, status: http.StatusForbidden},
		{name: "password change required", allowed: true, passwordChange: true, status: http.StatusForbidden},
	}
	for _, test := range tests {
		t.Run(test.name, func(t *testing.T) {
			persistence := &managementPersistenceStub{}
			handler, _ := newManagementTestHandler(t, persistence, test.allowed, test.passwordChange)
			request := managementRequest(http.MethodPost, "/praxis/management/service-workload-keys", body)
			if test.mutate != nil {
				test.mutate(request)
			}
			response := httptest.NewRecorder()
			handler.ServeHTTP(response, request)
			if response.Code != test.status || len(persistence.registered) != 0 {
				t.Fatalf("status=%d registered=%d body=%s", response.Code, len(persistence.registered), response.Body.String())
			}
		})
	}
}

func TestManagementRoutesListRevokeAndCORSPreflight(t *testing.T) {
	publicKey, _, err := ed25519.GenerateKey(rand.Reader)
	if err != nil {
		t.Fatal(err)
	}
	now := time.Now().UTC().Truncate(time.Millisecond)
	key := domain.WorkloadKey{
		TenantID: "tenant-a", ApplicationKey: "praxis-control", SubjectID: "control-a", KeyID: "key-a",
		PublicKey: publicKey, AuthorizationRevision: "revision-a",
		Permissions: []domain.Permission{{Audience: "praxis-identity", Grant: domain.Grant{Resource: "connection_ticket", Action: "create"}}},
	}
	persistence := &managementPersistenceStub{listed: []domain.StoredWorkloadKey{{Key: key, Status: domain.WorkloadKeyActive, CreatedAt: now, UpdatedAt: now}}}
	handler, _ := newManagementTestHandler(t, persistence, true, false)
	list := managementRequest(http.MethodGet, "/praxis/management/service-workload-keys?limit=20", nil)
	list.Header.Del("Content-Type")
	list.Header.Del("Idempotency-Key")
	list.Header.Del("X-Operation-Reason")
	list.Header.Del("X-Operation-Confirmation")
	listResponse := httptest.NewRecorder()
	handler.ServeHTTP(listResponse, list)
	if listResponse.Code != http.StatusOK || !strings.Contains(listResponse.Body.String(), "praxis-control") ||
		strings.Contains(listResponse.Body.String(), base64.RawURLEncoding.EncodeToString(publicKey)) || strings.Contains(listResponse.Body.String(), "tenant-a") {
		t.Fatalf("list status=%d body=%s", listResponse.Code, listResponse.Body.String())
	}

	revoke := managementRequest(http.MethodPost, "/praxis/management/service-workload-keys/praxis-control/key-a/revoke", nil)
	revoke.Header.Del("Content-Type")
	revoke.Header.Set("X-Operation-Reason", "key rotation complete")
	revokeResponse := httptest.NewRecorder()
	handler.ServeHTTP(revokeResponse, revoke)
	if revokeResponse.Code != http.StatusNoContent || len(persistence.revoked) != 1 || persistence.revoked[0].TenantID != "tenant-a" ||
		persistence.revoked[0].ApplicationKey != "praxis-control" || persistence.revoked[0].Reason != "key rotation complete" {
		t.Fatalf("revoke status=%d values=%+v body=%s", revokeResponse.Code, persistence.revoked, revokeResponse.Body.String())
	}

	preflight := httptest.NewRequest(http.MethodOptions, "/praxis/management/service-workload-keys", nil)
	preflight.Header.Set("Origin", "https://console.example.test")
	preflight.Header.Set("Access-Control-Request-Method", http.MethodPost)
	preflight.Header.Set("Access-Control-Request-Headers", "Authorization, Content-Type, Idempotency-Key")
	preflightResponse := httptest.NewRecorder()
	handler.ServeHTTP(preflightResponse, preflight)
	if preflightResponse.Code != http.StatusNoContent || preflightResponse.Header().Get("Access-Control-Allow-Origin") == "" {
		t.Fatalf("preflight status=%d headers=%v body=%s", preflightResponse.Code, preflightResponse.Header(), preflightResponse.Body.String())
	}
	badPreflight := preflight.Clone(context.Background())
	badPreflight.Header.Set("Access-Control-Request-Headers", "X-Injected-Admin")
	badResponse := httptest.NewRecorder()
	handler.ServeHTTP(badResponse, badPreflight)
	if badResponse.Code != http.StatusForbidden {
		t.Fatalf("bad preflight status=%d body=%s", badResponse.Code, badResponse.Body.String())
	}
	unknownPreflight := httptest.NewRequest(http.MethodOptions, "/praxis/management/service-workload-keys/not-a-route", nil)
	unknownPreflight.Header.Set("Origin", "https://console.example.test")
	unknownPreflight.Header.Set("Access-Control-Request-Method", http.MethodPost)
	unknownResponse := httptest.NewRecorder()
	handler.ServeHTTP(unknownResponse, unknownPreflight)
	if unknownResponse.Code != http.StatusForbidden {
		t.Fatalf("unknown preflight status=%d body=%s", unknownResponse.Code, unknownResponse.Body.String())
	}
	getPreflight := httptest.NewRequest(http.MethodOptions, "/praxis/management/service-workload-keys", nil)
	getPreflight.Header.Set("Origin", "https://console.example.test")
	getPreflight.Header.Set("Access-Control-Request-Method", http.MethodGet)
	getPreflight.Header.Set("Access-Control-Request-Headers", "Authorization, Content-Type")
	getResponse := httptest.NewRecorder()
	handler.ServeHTTP(getResponse, getPreflight)
	if getResponse.Code != http.StatusForbidden {
		t.Fatalf("overbroad GET preflight status=%d body=%s", getResponse.Code, getResponse.Body.String())
	}
}

func TestManagementOriginsAreCanonicalAndAuthorizationCannotBeFolded(t *testing.T) {
	persistence := &managementPersistenceStub{}
	authorization := &managementAuthorizationStub{allowed: true}
	principal := identitysdk.Principal{
		ContractVersion: identitysdk.PrincipalContextContractVersion, Known: true, TenantID: "tenant-a", UserID: "user-admin",
		AuthorizationRevision: "revision-a", AccessBundle: &identitysdk.AccessBundle{
			ContractVersion: "test", AuthorizationRevision: "revision-a", ExpiresAt: time.Now().Add(time.Minute),
			Subject:        identitysdk.Subject{TenantID: "tenant-a", SubjectID: "user-admin"},
			FunctionGrants: []identitysdk.FunctionGrant{{Resource: identitysdk.ResourceType(managementResourceKey), Action: "read", Effect: identitysdk.EffectAllow}},
			DataPolicies:   []identitysdk.DataPolicy{{Resource: identitysdk.ResourceType(managementResourceKey), Action: "read", Effect: identitysdk.EffectAllow, DataScopes: []identitysdk.DataScope{identitysdk.DataScopeAll}}},
		},
	}
	middleware, err := identityhttpmiddleware.New(managementAuthenticatorStub{principal: principal}, identityhttpmiddleware.WithAuthorization(authorization))
	if err != nil {
		t.Fatal(err)
	}
	handler, err := NewManagementRoutes(persistence, middleware, []string{"https://CONSOLE.example.test:443/"})
	if err != nil {
		t.Fatal(err)
	}
	request := managementRequest(http.MethodGet, "/praxis/management/service-workload-keys", nil)
	request.Header.Set("Origin", "https://console.example.test")
	request.Header.Set("Authorization", "Bearer human-token, Bearer attacker")
	response := httptest.NewRecorder()
	handler.ServeHTTP(response, request)
	if response.Code != http.StatusUnauthorized {
		t.Fatalf("folded authorization status=%d body=%s", response.Code, response.Body.String())
	}
	request.Header.Set("Authorization", "Bearer human-token")
	response = httptest.NewRecorder()
	handler.ServeHTTP(response, request)
	if response.Code != http.StatusOK || response.Header().Get("Access-Control-Allow-Origin") != "https://console.example.test" {
		t.Fatalf("canonical origin status=%d headers=%v body=%s", response.Code, response.Header(), response.Body.String())
	}
}

func newManagementTestHandler(t *testing.T, persistence *managementPersistenceStub, allowed, mustChangePassword bool) (http.Handler, *managementAuthorizationStub) {
	t.Helper()
	functionGrants := []identitysdk.FunctionGrant{}
	dataPolicies := []identitysdk.DataPolicy{}
	if allowed {
		for _, permission := range []string{ManagementPermissionRead, ManagementPermissionCreate, ManagementPermissionRevoke} {
			separator := strings.LastIndexByte(permission, '.')
			resource, action := permission[:separator], permission[separator+1:]
			functionGrants = append(functionGrants, identitysdk.FunctionGrant{Resource: identitysdk.ResourceType(resource), Action: identitysdk.Action(action), Effect: identitysdk.EffectAllow})
			dataPolicies = append(dataPolicies, identitysdk.DataPolicy{Resource: identitysdk.ResourceType(resource), Action: identitysdk.Action(action), Effect: identitysdk.EffectAllow, DataScopes: []identitysdk.DataScope{identitysdk.DataScopeAll}})
		}
	}
	principal := identitysdk.Principal{
		ContractVersion: identitysdk.PrincipalContextContractVersion, Known: true, TenantID: "tenant-a", UserID: "user-admin",
		AuthorizationRevision: "revision-a", MustChangePassword: mustChangePassword,
		AccessBundle: &identitysdk.AccessBundle{
			ContractVersion: "test", AuthorizationRevision: "revision-a", ExpiresAt: time.Now().Add(time.Minute),
			Subject: identitysdk.Subject{TenantID: "tenant-a", SubjectID: "user-admin"}, FunctionGrants: functionGrants, DataPolicies: dataPolicies,
		},
	}
	authorization := &managementAuthorizationStub{allowed: allowed}
	middleware, err := identityhttpmiddleware.New(managementAuthenticatorStub{principal: principal}, identityhttpmiddleware.WithAuthorization(authorization))
	if err != nil {
		t.Fatal(err)
	}
	handler, err := NewManagementRoutes(persistence, middleware, []string{"https://console.example.test"})
	if err != nil {
		t.Fatal(err)
	}
	return handler, authorization
}

func managementRequest(method, target string, body []byte) *http.Request {
	request := httptest.NewRequest(method, target, bytes.NewReader(body))
	request.Header.Set("Authorization", "Bearer human-token")
	request.Header.Set("Content-Type", "application/json")
	request.Header.Set("Idempotency-Key", "operation-0001")
	request.Header.Set("X-Operation-Reason", "security review")
	request.Header.Set("X-Operation-Confirmation", "confirmed")
	return request
}
