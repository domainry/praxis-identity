package serviceidentity

import (
	"bytes"
	"context"
	"crypto/ed25519"
	"crypto/rand"
	"encoding/base64"
	"encoding/json"
	"errors"
	"io"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
	"time"

	identitysdk "github.com/domainry/domainry-identity-sdk"
	identityhttpmiddleware "github.com/domainry/domainry-identity-sdk/httpmiddleware"
	domain "github.com/domainry/praxis-identity/internal/domain/serviceidentity"
	handlers "github.com/domainry/praxis-identity/internal/handlers/serviceidentity"
	protocol "github.com/domainry/praxis-protocol/go/v9"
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
	security   []domain.ManagementSecurityEvent
	rate       []domain.ManagementRateLimitRequest
	rateResult domain.ManagementRateLimitDecision
	rateError  error
}

func TestManagementEndpointPoliciesExecuteFormalSecurityContract(t *testing.T) {
	policies, err := buildManagementEndpointPolicies([]string{"https://console.example.test"})
	if err != nil || len(policies) != 3 {
		t.Fatalf("policies=%d error=%v", len(policies), err)
	}
	for _, policy := range policies {
		if policy.CredentialMode != protocol.ManagementCredentialBearerOnly ||
			policy.CSRF != protocol.ManagementCSRFNotApplicableBearerOnly || policy.Permission == "" {
			t.Fatalf("incomplete policy: %#v", policy)
		}
		if policy.Kind == protocol.ManagementEndpointWrite &&
			(!policy.CORS.RequireOrigin || policy.Idempotency != protocol.ManagementIdempotencyRequired || !policy.Assurance.ReauthorizationRequired) {
			t.Fatalf("incomplete mutation policy: %#v", policy)
		}
		if policy.ExpectedVersionRequired != (policy.ID == managementPolicyRevoke) {
			t.Fatalf("policy=%s expected_version_required=%t", policy.ID, policy.ExpectedVersionRequired)
		}
	}
	create := policies[1]
	foundReason, foundPublicKey, foundConfirmation := false, false, false
	for _, field := range create.Body.Fields {
		foundReason = foundReason || field.JSONPointer == "/reason" && field.Kind == protocol.ManagementContentPlainText && field.Required
		foundPublicKey = foundPublicKey || field.JSONPointer == "/public_key" && field.Kind == protocol.ManagementContentCode && field.Required
		foundConfirmation = foundConfirmation || field.JSONPointer == "/confirmation" && field.Kind == protocol.ManagementContentEnum && field.Required
	}
	if !foundReason || !foundPublicKey || !foundConfirmation {
		t.Fatalf("create DTO content semantics are incomplete: %#v", create.Body.Fields)
	}
}

func (stub *managementPersistenceStub) RegisterWorkloadKey(_ context.Context, key domain.WorkloadKey, _ string, reason string, _ time.Time) error {
	stub.registered = append(stub.registered, key)
	stub.reasons = append(stub.reasons, reason)
	return nil
}

func (stub *managementPersistenceStub) CreateManagedWorkloadKey(_ context.Context, input handlers.CreateManagedWorkloadKeyInput) (domain.StoredWorkloadKey, bool, error) {
	sourcePublicKey := append(ed25519.PublicKey(nil), input.Key.PublicKey...)
	sourcePublicKey[0] ^= 0xff
	source := domain.WorkloadKey{
		TenantID: input.Key.TenantID, ApplicationKey: input.Key.ApplicationKey, SubjectID: "control-a", KeyID: input.SourceKeyID,
		PublicKey: sourcePublicKey, AuthorizationRevision: "source-revision",
		Permissions: []domain.Permission{{Audience: "praxis-identity", Grant: domain.Grant{Resource: "connection_ticket", Action: "create"}}},
	}
	rotated, err := domain.RotateWorkloadKey(source, input.Key.KeyID, input.Key.PublicKey, input.Key.ExpiresAt, input.Now)
	if err != nil {
		return domain.StoredWorkloadKey{}, false, err
	}
	stub.registered = append(stub.registered, rotated)
	stub.reasons = append(stub.reasons, input.Reason)
	return domain.StoredWorkloadKey{Key: rotated, Status: domain.WorkloadKeyActive, Revision: 1, CreatedAt: input.Now, UpdatedAt: input.Now}, false, nil
}

func (stub *managementPersistenceStub) ListWorkloadKeys(_ context.Context, query handlers.ListWorkloadKeysQuery) ([]domain.StoredWorkloadKey, error) {
	result := make([]domain.StoredWorkloadKey, 0, len(stub.listed))
	for _, value := range stub.listed {
		if value.Key.TenantID == query.TenantID && (query.SubjectID == "" || value.Key.SubjectID == query.SubjectID) {
			result = append(result, value)
		}
	}
	return result, nil
}

func (stub *managementPersistenceStub) RevokeWorkloadKey(_ context.Context, input handlers.RevokeWorkloadKeyInput) (domain.StoredWorkloadKey, bool, error) {
	stub.revoked = append(stub.revoked, input)
	for _, value := range stub.listed {
		if value.Key.TenantID == input.TenantID && value.Key.ApplicationKey == input.ApplicationKey && value.Key.KeyID == input.KeyID {
			value.Status = domain.WorkloadKeyRevoked
			value.Revision = input.ExpectedRevision + 1
			value.UpdatedAt = input.Now
			return value, false, nil
		}
	}
	return domain.StoredWorkloadKey{}, false, domain.ErrNotFound
}

func (stub *managementPersistenceStub) RecordManagementSecurityEvent(_ context.Context, event domain.ManagementSecurityEvent) error {
	stub.security = append(stub.security, event)
	return nil
}

func (stub *managementPersistenceStub) AllowManagementRequest(_ context.Context, request domain.ManagementRateLimitRequest) (domain.ManagementRateLimitDecision, error) {
	stub.rate = append(stub.rate, request)
	if stub.rateError != nil {
		return domain.ManagementRateLimitDecision{}, stub.rateError
	}
	if stub.rateResult != (domain.ManagementRateLimitDecision{}) {
		return stub.rateResult, nil
	}
	return domain.ManagementRateLimitDecision{Allowed: true}, nil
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
		Reason: "rotate after security review", Confirmation: "confirmed",
	})
	if err != nil {
		t.Fatal(err)
	}
	request := managementRequest(http.MethodPost, "/api/identity-management/v1/service-workload-keys", body)
	request.Header.Set("Origin", "https://console.example.test")
	response := httptest.NewRecorder()
	handler.ServeHTTP(response, request)
	if response.Code != http.StatusCreated || response.Header().Get("Access-Control-Allow-Origin") != "https://console.example.test" ||
		response.Header().Get("ETag") != `"1"` || response.Header().Get("Access-Control-Expose-Headers") != "ETag, Idempotency-Replayed" ||
		response.Header().Get("X-Content-Type-Options") != "nosniff" {
		t.Fatalf("status=%d headers=%v body=%s", response.Code, response.Header(), response.Body.String())
	}
	if len(persistence.registered) != 1 || persistence.registered[0].TenantID != "tenant-a" || persistence.registered[0].ApplicationKey != "praxis-control" ||
		len(persistence.reasons) != 1 || persistence.reasons[0] != "rotate after security review" {
		t.Fatalf("registered=%+v reasons=%v", persistence.registered, persistence.reasons)
	}
	if len(persistence.rate) != 1 || persistence.rate[0].TenantID != "tenant-a" || persistence.rate[0].UserID != "user-admin" ||
		persistence.rate[0].EndpointPolicy != managementPolicyCreate || persistence.rate[0].MaximumRequests != 30 {
		t.Fatalf("rate limit scope=%+v", persistence.rate)
	}
	if strings.Contains(response.Body.String(), encodedPublicKey) ||
		strings.Contains(response.Body.String(), `"tenant_id"`) {
		t.Fatalf("sensitive or unscoped field reflected: %s", response.Body.String())
	}
	if len(authorization.requests) != 1 || authorization.requests[0].Identity.Principal.TenantID != "tenant-a" ||
		authorization.requests[0].Access.ObjectKey != managementResourceKey || authorization.requests[0].Access.Action != "create" ||
		authorization.requests[0].Facts["tenant_id"] != "tenant-a" || authorization.requests[0].Facts["record_id"] != managementPolicyCreate {
		t.Fatalf("reauthorization=%+v", authorization.requests)
	}

	malicious := []byte(`{"tenant_id":"tenant-b","application_key":"praxis-control","source_key_id":"key-old","key_id":"key-b","public_key":"` + encodedPublicKey + `","permissions":[],"reason":"security review","confirmation":"confirmed"}`)
	maliciousRequest := managementRequest(http.MethodPost, "/api/identity-management/v1/service-workload-keys", malicious)
	maliciousResponse := httptest.NewRecorder()
	handler.ServeHTTP(maliciousResponse, maliciousRequest)
	if maliciousResponse.Code != http.StatusBadRequest || len(persistence.registered) != 1 {
		t.Fatalf("tenant injection status=%d registered=%d body=%s", maliciousResponse.Code, len(persistence.registered), maliciousResponse.Body.String())
	}
	xssBody, err := json.Marshal(createWorkloadKeyRequest{
		ApplicationKey: "praxis-control", SourceKeyID: "key-old", KeyID: "key-a", PublicKey: encodedPublicKey,
		Reason: "rotate <script>alert(1)</script>", Confirmation: "confirmed",
	})
	if err != nil {
		t.Fatal(err)
	}
	xssRequest := managementRequest(http.MethodPost, "/api/identity-management/v1/service-workload-keys", xssBody)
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
		Reason:    "security review", Confirmation: "confirmed",
	})
	missingConfirmationBody, _ := json.Marshal(createWorkloadKeyRequest{
		ApplicationKey: "praxis-control", SourceKeyID: "key-old", KeyID: "key-a",
		PublicKey: base64.RawURLEncoding.EncodeToString(publicKey), Reason: "security review",
	})
	tests := []struct {
		name           string
		allowed        bool
		passwordChange bool
		body           []byte
		mutate         func(*http.Request)
		status         int
	}{
		{name: "untrusted origin", allowed: true, mutate: func(request *http.Request) { request.Header.Set("Origin", "https://evil.example.test") }, status: http.StatusForbidden},
		{name: "duplicate authorization", allowed: true, mutate: func(request *http.Request) { request.Header.Add("Authorization", "Bearer attacker") }, status: http.StatusUnauthorized},
		{name: "missing confirmation", allowed: true, body: missingConfirmationBody, status: http.StatusBadRequest},
		{name: "ambient cookie", allowed: true, mutate: func(request *http.Request) { request.Header.Set("Cookie", "session=ambient") }, status: http.StatusUnauthorized},
		{name: "permission denied", allowed: false, status: http.StatusForbidden},
		{name: "password change required", allowed: true, passwordChange: true, status: http.StatusForbidden},
	}
	for _, test := range tests {
		t.Run(test.name, func(t *testing.T) {
			persistence := &managementPersistenceStub{}
			handler, _ := newManagementTestHandler(t, persistence, test.allowed, test.passwordChange)
			requestBody := body
			if test.body != nil {
				requestBody = test.body
			}
			request := managementRequest(http.MethodPost, "/api/identity-management/v1/service-workload-keys", requestBody)
			if test.mutate != nil {
				test.mutate(request)
			}
			response := httptest.NewRecorder()
			handler.ServeHTTP(response, request)
			if response.Code != test.status || len(persistence.registered) != 0 {
				t.Fatalf("status=%d registered=%d body=%s", response.Code, len(persistence.registered), response.Body.String())
			}
			if len(persistence.security) == 0 {
				t.Fatalf("security rejection was not audited: status=%d body=%s", response.Code, response.Body.String())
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
	persistence := &managementPersistenceStub{listed: []domain.StoredWorkloadKey{{Key: key, Status: domain.WorkloadKeyActive, Revision: 1, CreatedAt: now, UpdatedAt: now}}}
	handler, authorization := newManagementTestHandler(t, persistence, true, false)
	list := managementRequest(http.MethodGet, "/api/identity-management/v1/service-workload-keys?limit=20&subject_id=control-a", nil)
	listResponse := httptest.NewRecorder()
	handler.ServeHTTP(listResponse, list)
	if listResponse.Code != http.StatusOK || !strings.Contains(listResponse.Body.String(), "praxis-control") ||
		strings.Contains(listResponse.Body.String(), base64.RawURLEncoding.EncodeToString(publicKey)) || strings.Contains(listResponse.Body.String(), "tenant-a") {
		t.Fatalf("list status=%d body=%s events=%+v", listResponse.Code, listResponse.Body.String(), persistence.security)
	}

	other := managementRequest(http.MethodGet, "/api/identity-management/v1/service-workload-keys?subject_id=other-account", nil)
	filtered := httptest.NewRecorder()
	handler.ServeHTTP(filtered, other)
	if filtered.Code != http.StatusOK || !strings.Contains(filtered.Body.String(), `"items":[]`) {
		t.Fatalf("subject filter status=%d body=%s", filtered.Code, filtered.Body.String())
	}

	revokeBody, _ := json.Marshal(revokeWorkloadKeyRequest{Reason: "key rotation complete", Confirmation: "confirmed"})
	revoke := managementRequest(http.MethodPost, "/api/identity-management/v1/service-workload-keys/praxis-control/key-a/revoke", revokeBody)
	revoke.Header.Set("If-Match", `"1"`)
	revokeResponse := httptest.NewRecorder()
	handler.ServeHTTP(revokeResponse, revoke)
	if revokeResponse.Code != http.StatusOK || revokeResponse.Header().Get("ETag") != `"2"` || len(persistence.revoked) != 1 || persistence.revoked[0].TenantID != "tenant-a" ||
		persistence.revoked[0].ApplicationKey != "praxis-control" || persistence.revoked[0].Reason != "key rotation complete" ||
		persistence.revoked[0].ExpectedRevision != 1 || !strings.Contains(revokeResponse.Body.String(), `"revision":2`) {
		t.Fatalf("revoke status=%d values=%+v body=%s", revokeResponse.Code, persistence.revoked, revokeResponse.Body.String())
	}
	if len(authorization.requests) != 1 || authorization.requests[0].Facts["tenant_id"] != "tenant-a" ||
		authorization.requests[0].Facts["record_id"] != managementPolicyRevoke+":praxis-control:key-a" {
		t.Fatalf("revoke reauthorization=%+v", authorization.requests)
	}

	preflight := httptest.NewRequest(http.MethodOptions, "/api/identity-management/v1/service-workload-keys", nil)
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
	revokePreflight := httptest.NewRequest(http.MethodOptions, "/api/identity-management/v1/service-workload-keys/praxis-control/key-a/revoke", nil)
	revokePreflight.Header.Set("Origin", "https://console.example.test")
	revokePreflight.Header.Set("Access-Control-Request-Method", http.MethodPost)
	revokePreflight.Header.Set("Access-Control-Request-Headers", "Authorization, Content-Type, Idempotency-Key, If-Match")
	revokePreflightResponse := httptest.NewRecorder()
	handler.ServeHTTP(revokePreflightResponse, revokePreflight)
	if revokePreflightResponse.Code != http.StatusNoContent ||
		revokePreflightResponse.Header().Get("Access-Control-Allow-Headers") != "Authorization, Content-Type, Idempotency-Key, If-Match" {
		t.Fatalf("revoke preflight status=%d headers=%v", revokePreflightResponse.Code, revokePreflightResponse.Header())
	}
	unknownPreflight := httptest.NewRequest(http.MethodOptions, "/api/identity-management/v1/service-workload-keys/not-a-route", nil)
	unknownPreflight.Header.Set("Origin", "https://console.example.test")
	unknownPreflight.Header.Set("Access-Control-Request-Method", http.MethodPost)
	unknownResponse := httptest.NewRecorder()
	handler.ServeHTTP(unknownResponse, unknownPreflight)
	if unknownResponse.Code != http.StatusForbidden {
		t.Fatalf("unknown preflight status=%d body=%s", unknownResponse.Code, unknownResponse.Body.String())
	}
	getPreflight := httptest.NewRequest(http.MethodOptions, "/api/identity-management/v1/service-workload-keys", nil)
	getPreflight.Header.Set("Origin", "https://console.example.test")
	getPreflight.Header.Set("Access-Control-Request-Method", http.MethodGet)
	getPreflight.Header.Set("Access-Control-Request-Headers", "Authorization, Content-Type")
	getResponse := httptest.NewRecorder()
	handler.ServeHTTP(getResponse, getPreflight)
	if getResponse.Code != http.StatusForbidden {
		t.Fatalf("overbroad GET preflight status=%d body=%s", getResponse.Code, getResponse.Body.String())
	}
}

func TestExpectedWorkloadKeyRevisionRequiresOneCanonicalStrongETag(t *testing.T) {
	tests := []struct {
		name   string
		values []string
		want   int64
		valid  bool
	}{
		{name: "canonical", values: []string{`"42"`}, want: 42, valid: true},
		{name: "missing"},
		{name: "weak", values: []string{`W/"1"`}},
		{name: "unquoted", values: []string{"1"}},
		{name: "leading zero", values: []string{`"01"`}},
		{name: "zero", values: []string{`"0"`}},
		{name: "maximum", values: []string{`"9223372036854775807"`}},
		{name: "duplicate", values: []string{`"1"`, `"1"`}},
	}
	for _, test := range tests {
		t.Run(test.name, func(t *testing.T) {
			request := httptest.NewRequest(http.MethodPost, "/", nil)
			for _, value := range test.values {
				request.Header.Add("If-Match", value)
			}
			got, err := expectedWorkloadKeyRevision(request)
			if test.valid {
				if err != nil || got != test.want {
					t.Fatalf("revision=%d error=%v", got, err)
				}
				return
			}
			if err == nil {
				t.Fatalf("accepted revision=%d values=%v", got, test.values)
			}
		})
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
	middleware, err := identityhttpmiddleware.New(
		managementAuthenticatorStub{principal: principal},
		identityhttpmiddleware.WithAuthorization(authorization),
		identityhttpmiddleware.WithErrorWriter(ManagementIdentityErrorWriter(persistence, func() time.Time { return time.Now().UTC() })),
	)
	if err != nil {
		t.Fatal(err)
	}
	handler, err := NewManagementRoutes(managementTestOps{stub: persistence}, middleware, []string{"https://CONSOLE.example.test:443/"})
	if err != nil {
		t.Fatal(err)
	}
	request := managementRequest(http.MethodGet, "/api/identity-management/v1/service-workload-keys", nil)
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
	middleware, err := identityhttpmiddleware.New(
		managementAuthenticatorStub{principal: principal},
		identityhttpmiddleware.WithAuthorization(authorization),
		identityhttpmiddleware.WithErrorWriter(ManagementIdentityErrorWriter(persistence, func() time.Time { return time.Now().UTC() })),
	)
	if err != nil {
		t.Fatal(err)
	}
	handler, err := NewManagementRoutes(managementTestOps{stub: persistence}, middleware, []string{"https://console.example.test"})
	if err != nil {
		t.Fatal(err)
	}
	return handler, authorization
}

func managementRequest(method, target string, body []byte) *http.Request {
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
		request.Header.Set("Idempotency-Key", "operation-0001")
	}
	return request
}

type managementTestOps struct {
	stub *managementPersistenceStub
}

func (ops managementTestOps) CreateManagedWorkloadKey(ctx context.Context, input CreateManagedWorkloadKeyCommand) (domain.StoredWorkloadKey, bool, error) {
	return handlers.CreateManagedWorkloadKey(ctx, ops.stub, handlers.CreateManagedWorkloadKeyInput{
		Key: input.Key, SourceKeyID: input.SourceKeyID, ActorID: input.ActorID,
		AuthorizationRevision: input.AuthorizationRevision, Reason: input.Reason,
		IdempotencyKey: input.IdempotencyKey, Now: input.Now,
	})
}

func (ops managementTestOps) ListWorkloadKeys(ctx context.Context, query ListWorkloadKeysQuery) ([]domain.StoredWorkloadKey, error) {
	return handlers.ListWorkloadKeys(ctx, ops.stub, handlers.ListWorkloadKeysQuery{
		TenantID: query.TenantID, SubjectID: query.SubjectID, After: query.After, Limit: query.Limit,
	})
}

func (ops managementTestOps) RevokeWorkloadKey(ctx context.Context, input RevokeWorkloadKeyCommand) (domain.StoredWorkloadKey, bool, error) {
	return handlers.RevokeWorkloadKey(ctx, ops.stub, handlers.RevokeWorkloadKeyInput{
		TenantID: input.TenantID, ApplicationKey: input.ApplicationKey, KeyID: input.KeyID,
		ActorID: input.ActorID, AuthorizationRevision: input.AuthorizationRevision, Reason: input.Reason,
		IdempotencyKey: input.IdempotencyKey, ExpectedRevision: input.ExpectedRevision, Now: input.Now,
	})
}

func (ops managementTestOps) RecordManagementSecurityEvent(ctx context.Context, event domain.ManagementSecurityEvent) error {
	return ops.stub.RecordManagementSecurityEvent(ctx, event)
}

func (ops managementTestOps) AllowManagementRequest(ctx context.Context, request domain.ManagementRateLimitRequest) (domain.ManagementRateLimitDecision, error) {
	return ops.stub.AllowManagementRequest(ctx, request)
}
