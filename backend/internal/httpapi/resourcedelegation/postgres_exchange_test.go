package resourcedelegation

import (
	"context"
	"crypto/ed25519"
	"crypto/rand"
	"encoding/json"
	"errors"
	"net/http"
	"net/http/httptest"
	"net/url"
	"os"
	"strings"
	"testing"
	"time"

	"github.com/domainry/praxis-identity/internal/composition/databasehost"
	domain "github.com/domainry/praxis-identity/internal/domain/resourcedelegation"
	service "github.com/domainry/praxis-identity/internal/domain/serviceidentity"
	handlers "github.com/domainry/praxis-identity/internal/handlers/resourcedelegation"
	servicehandlers "github.com/domainry/praxis-identity/internal/handlers/serviceidentity"
	bindings "github.com/domainry/praxis-identity/internal/runtimebindings/resourcedelegation"
	servicebindings "github.com/domainry/praxis-identity/internal/runtimebindings/serviceidentity"
)

func TestPostgresDelegatedAccessRevocation(t *testing.T) {
	const (
		issuer    = "https://identity.example.test"
		tenant    = "tenant-a"
		user      = "user-a"
		actor     = "agent-a"
		workspace = "workspace-a"
	)
	dsn := os.Getenv("PRAXIS_IDENTITY_DELEGATION_TEST_DSN")
	if dsn == "" {
		t.Skip("isolated delegation PostgreSQL is not configured")
	}
	parsed, err := url.Parse(dsn)
	if err != nil || parsed.Scheme != "postgresql" || parsed.Hostname() != "127.0.0.1" || parsed.User == nil ||
		!strings.HasPrefix(parsed.Path, "/praxis_identity_test_") || parsed.User.Username() != strings.TrimPrefix(parsed.Path, "/") {
		t.Fatal("delegation acceptance requires a dedicated loopback PostgreSQL database and matching role")
	}
	ctx := t.Context()
	host, err := databasehost.Open(ctx, databasehost.Config{Driver: "postgres", DSN: dsn, Schema: "public"})
	if err != nil {
		t.Fatal("open isolated PostgreSQL")
	}
	t.Cleanup(func() { _ = host.Close() })
	var empty bool
	if err := host.Database().QueryRowContext(ctx, `SELECT NOT EXISTS (SELECT 1 FROM pg_catalog.pg_tables WHERE schemaname = 'public')`).Scan(&empty); err != nil || !empty {
		t.Fatal("the test PostgreSQL database must start empty")
	}
	migrations, err := databasehost.NewMigrationCoordinator(host)
	if err != nil {
		t.Fatal(err)
	}
	delegations, err := bindings.NewSQLStore(host.Database(), host.Profile(), host.Renderer())
	if err != nil {
		t.Fatal(err)
	}
	if err := delegations.Prepare(ctx, migrations); err != nil {
		t.Fatal(err)
	}
	workloads, err := servicebindings.NewSQLStore(host.Database(), host.Profile(), host.Renderer())
	if err != nil {
		t.Fatal(err)
	}
	if err := workloads.Prepare(ctx, migrations); err != nil {
		t.Fatal(err)
	}
	_, privateKey, err := ed25519.GenerateKey(rand.Reader)
	if err != nil {
		t.Fatal(err)
	}
	serviceSigner, err := servicebindings.NewEd25519Signer(privateKey)
	if err != nil {
		t.Fatal(err)
	}
	delegationSigner, err := bindings.NewDelegatedAccessSigner(privateKey)
	if err != nil {
		t.Fatal(err)
	}
	verifier, err := delegationSigner.ActiveVerifier(issuer)
	if err != nil {
		t.Fatal(err)
	}
	now := time.Now().UTC().Truncate(time.Second)
	issueService := func(tenantID, app string, grant service.Grant, ttl time.Duration) string {
		t.Helper()
		public, private, err := ed25519.GenerateKey(rand.Reader)
		if err != nil {
			t.Fatal(err)
		}
		key, err := servicehandlers.RegisterWorkloadKey(ctx, workloads, servicehandlers.RegisterWorkloadKeyInput{
			Key: service.WorkloadKey{TenantID: tenantID, ApplicationKey: app, SubjectID: app, KeyID: "fixture-key",
				PublicKey: public, Permissions: []service.Permission{{Audience: exchangeAudience, Grant: grant}}},
			ActorID: "system:deployment", Reason: "delegation acceptance fixture", Now: now,
		})
		if err != nil {
			t.Fatal(err)
		}
		attempt := service.ExchangeAttempt{TenantID: tenantID, ApplicationKey: app, KeyID: key.KeyID,
			Audience: exchangeAudience, Grants: []service.Grant{grant}, IssuedAt: now,
			Nonce: []byte("0123456789abcdef0123456789abcdef")}.Normalize()
		attempt.Signature = ed25519.Sign(private, attempt.SigningPayload())
		result, err := servicehandlers.Exchange(ctx, struct {
			*servicebindings.SQLStore
			*servicebindings.Ed25519Signer
		}{SQLStore: workloads, Ed25519Signer: serviceSigner}, servicehandlers.ExchangeInput{
			Attempt: attempt, Issuer: issuer, TTL: ttl, Now: now,
		})
		if err != nil {
			t.Fatal(err)
		}
		return result.AccessToken
	}
	actorToken := issueService(tenant, actor, exchangeGrant, 60*time.Second)
	controlToken := issueService(tenant, domain.ControlAudience, introspectionGrant, 2*time.Minute)
	otherTenantToken := issueService("tenant-b", domain.ControlAudience, introspectionGrant, time.Minute)
	wrongCallerToken := issueService(tenant, "other-service", introspectionGrant, time.Minute)

	directory := &delegationFixtureDirectory{SQLStore: delegations, tenantID: tenant, userID: user, actor: actor, revision: "human-revision-a"}
	create := handlers.CreateResourceDelegationInput{
		TenantID: tenant, UserID: user, ActorApplicationKey: actor, WorkspaceID: workspace,
		Purpose: domain.PurposeAgentExecution, AuthorizationRevision: directory.revision, ExpiresAt: now.Add(10 * time.Minute),
		Reason: "workspace fixture", IdempotencyKey: "create-delegation-fixture", Now: now,
	}
	createIntent, err := handlers.CreateIntent(create)
	if err != nil {
		t.Fatal(err)
	}
	create.Assurance = seedActionChallenge(t, host, createIntent, "create-fixture-state")
	changedCreate := create
	changedCreate.Purpose = domain.PurposeAutomationExecution
	if _, _, err := handlers.CreateResourceDelegation(ctx, directory, changedCreate); !errors.Is(err, domain.ErrAssuranceRequired) {
		t.Fatalf("changed purpose was eligible for the original challenge: %v", err)
	}
	delegation, _, err := handlers.CreateResourceDelegation(ctx, directory, create)
	if err != nil {
		t.Fatal(err)
	}
	if _, _, err := handlers.CreateResourceDelegation(ctx, directory, create); !errors.Is(err, domain.ErrAssuranceRequired) {
		t.Fatalf("verified challenge was accepted a second time: %v", err)
	}
	exchange, err := NewExchangeRoutes(serviceSigner, workloads, postgresExchangeTestOps{caps: postgresExchangeTestCaps{
		delegationFixtureDirectory: directory, DelegatedAccessSigner: delegationSigner,
	}}, issuer, 90*time.Second)
	if err != nil {
		t.Fatal(err)
	}
	introspect, err := NewIntrospectionRoutes(issuer, serviceSigner, verifier, workloads, postgresIntrospectionValidator{authorize: directory})
	if err != nil {
		t.Fatal(err)
	}
	request := func(handler http.Handler, path, bearer string, body any) *httptest.ResponseRecorder {
		t.Helper()
		content, err := json.Marshal(body)
		if err != nil {
			t.Fatal(err)
		}
		r := httptest.NewRequest(http.MethodPost, path, strings.NewReader(string(content)))
		r.Header.Set("Authorization", "Bearer "+bearer)
		r.Header.Set("Accept", "application/json")
		r.Header.Set("Content-Type", "application/json")
		response := httptest.NewRecorder()
		handler.ServeHTTP(response, r)
		return response
	}
	input := exchangeRequest{DelegationID: delegation.ID}
	response := request(exchange, ExchangePath, actorToken, input)
	var output exchangeResponse
	if response.Code != http.StatusOK || json.Unmarshal(response.Body.Bytes(), &output) != nil || output.AccessToken == "" ||
		output.ExpiresAtMillis != now.Add(time.Minute).UnixMilli() {
		t.Fatalf("workload exchange status=%d or token outlived the workload principal", response.Code)
	}
	assertIntrospection := func(name, bearer, workspaceID string, purpose domain.Purpose, expected int) {
		t.Helper()
		t.Run(name, func(t *testing.T) {
			result := request(introspect, IntrospectionPath, bearer, introspectionRequest{
				AccessToken: output.AccessToken, WorkspaceID: workspaceID, Purpose: purpose,
			})
			if result.Code != expected || strings.Contains(result.Body.String(), output.AccessToken) || result.Header().Get("Cache-Control") != "no-store" {
				t.Fatalf("introspection got status %d, want %d", result.Code, expected)
			}
		})
	}
	assertIntrospection("active", controlToken, workspace, delegation.Purpose, http.StatusNoContent)
	assertIntrospection("wrong_service", wrongCallerToken, workspace, delegation.Purpose, http.StatusForbidden)
	assertIntrospection("cross_tenant", otherTenantToken, workspace, delegation.Purpose, http.StatusForbidden)
	assertIntrospection("cross_workspace", controlToken, "workspace-b", delegation.Purpose, http.StatusForbidden)
	assertIntrospection("wrong_purpose", controlToken, workspace, domain.PurposeAutomationExecution, http.StatusForbidden)
	directory.revision = "human-revision-b"
	assertIntrospection("subject_revision_changed", controlToken, workspace, delegation.Purpose, http.StatusForbidden)
	directory.revision = "human-revision-a"
	directory.disabledActor = true
	assertIntrospection("actor_disabled", controlToken, workspace, delegation.Purpose, http.StatusForbidden)
	directory.disabledActor = false
	revoke := handlers.RevokeResourceDelegationInput{
		TenantID: tenant, UserID: user, DelegationID: delegation.ID, ExpectedRevision: delegation.Revision,
		AuthorizationRevision: directory.revision, Reason: "revoke fixture", IdempotencyKey: "revoke-delegation-fixture", Now: time.Now().UTC(),
		Assurance: create.Assurance,
	}
	if _, _, err := handlers.RevokeResourceDelegation(ctx, delegations, revoke); !errors.Is(err, domain.ErrAssuranceRequired) {
		t.Fatalf("create challenge was eligible for revocation: %v", err)
	}
	revokeIntent, err := handlers.RevokeIntent(revoke)
	if err != nil {
		t.Fatal(err)
	}
	revoke.Assurance = seedActionChallenge(t, host, revokeIntent, "revoke-fixture-state")
	withWrongVersion := revoke
	withWrongVersion.ExpectedRevision++
	if _, _, err := handlers.RevokeResourceDelegation(ctx, delegations, withWrongVersion); !errors.Is(err, domain.ErrAssuranceRequired) {
		t.Fatalf("changed version was eligible for the original challenge: %v", err)
	}
	results := make(chan error, 2)
	for range 2 {
		go func() {
			_, _, err := handlers.RevokeResourceDelegation(ctx, delegations, revoke)
			results <- err
		}()
	}
	var accepted, refused int
	for range 2 {
		switch err := <-results; {
		case err == nil:
			accepted++
		case errors.Is(err, domain.ErrAssuranceRequired):
			refused++
		default:
			t.Fatal(err)
		}
	}
	if accepted != 1 || refused != 1 {
		t.Fatalf("shared verification must admit one mutation: accepted=%d, refused=%d", accepted, refused)
	}
	assertIntrospection("previously_issued_token_revoked", controlToken, workspace, delegation.Purpose, http.StatusForbidden)
	if response := request(exchange, ExchangePath, actorToken, input); response.Code != http.StatusForbidden || strings.Contains(response.Body.String(), "access_token") {
		t.Fatalf("revoked delegation re-exchange returned %d", response.Code)
	}
	var auditCount int
	if err := host.Database().QueryRowContext(ctx, `SELECT count(*) FROM praxis_identity_resource_delegation_exchange_events WHERE tenant_id = $1 AND delegation_id = $2`, tenant, delegation.ID).Scan(&auditCount); err != nil || auditCount != 1 {
		t.Fatalf("expected exactly one audited issuance, rows=%d err=%v", auditCount, err)
	}
}

func seedActionChallenge(t *testing.T, host *databasehost.Host, intent domain.ActionIntent, state string) domain.ActionProof {
	t.Helper()
	proof := domain.ActionProof{StateDigest: domain.ChallengeStateDigest(state), IntentDigest: intent.Digest(), ExpiresAt: time.Now().UTC().Add(time.Minute)}
	if _, err := host.Database().ExecContext(t.Context(), `INSERT INTO praxis_identity_resource_delegation_action_challenges
		(state_digest, intent_digest, tenant_id, user_id, provider, expires_at_ms) VALUES ($1, $2, $3, $4, $5, $6)`,
		proof.StateDigest, proof.IntentDigest, intent.TenantID, intent.UserID, "fixture-provider", proof.ExpiresAt.UnixMilli()); err != nil {
		t.Fatal(err)
	}
	return proof
}

type delegationFixtureDirectory struct {
	*bindings.SQLStore
	tenantID, userID, actor, revision string
	disabledActor                     bool
}

func (d *delegationFixtureDirectory) ResolveSubjectAuthorization(_ context.Context, tenantID, userID string) (string, error) {
	if tenantID != d.tenantID || userID != d.userID {
		return "", domain.ErrForbidden
	}
	return d.revision, nil
}

func (d *delegationFixtureDirectory) ValidateServiceActor(_ context.Context, input handlers.ValidateServiceActorInput) error {
	if input.TenantID != d.tenantID || input.ApplicationKey != d.actor || d.disabledActor {
		return domain.ErrForbidden
	}
	return nil
}

func (d *delegationFixtureDirectory) ValidateWorkspaceOwnership(_ context.Context, input handlers.ValidateWorkspaceOwnershipInput) error {
	if input.TenantID != d.tenantID || input.UserID != d.userID || input.WorkspaceID != "workspace-a" {
		return domain.ErrForbidden
	}
	return nil
}

func (*delegationFixtureDirectory) NewResourceDelegationID() (string, error) {
	return "delegation-fixture", nil
}

type postgresExchangeTestCaps struct {
	*delegationFixtureDirectory
	bindings.CryptographicIDGenerator
	*bindings.DelegatedAccessSigner
}

type postgresExchangeTestOps struct {
	caps postgresExchangeTestCaps
}

func (ops postgresExchangeTestOps) AllowDelegatedAccessExchange(ctx context.Context, request domain.ExchangeRateLimitRequest) (domain.ExchangeRateLimitDecision, error) {
	return ops.caps.delegationFixtureDirectory.AllowDelegatedAccessExchange(ctx, request)
}

func (ops postgresExchangeTestOps) ExchangeDelegatedAccess(ctx context.Context, input ExchangeCommand) (domain.ExchangeDelegatedAccessOutput, error) {
	return handlers.ExchangeDelegatedAccess(ctx, ops.caps, handlers.ExchangeDelegatedAccessInput{
		TenantID: input.TenantID, DelegationID: input.DelegationID,
		ActorApplicationKey: input.ActorApplicationKey, ActorCredentialID: input.ActorCredentialID,
		ActorAuthorizationRevision: input.ActorAuthorizationRevision, Issuer: input.Issuer,
		TTL: input.TTL, Now: input.Now,
	})
}

type postgresIntrospectionValidator struct {
	authorize handlers.AuthorizeDelegatedAccessCapabilities
}

func (v postgresIntrospectionValidator) ValidateCurrentAccess(ctx context.Context, claims domain.AccessClaims, now time.Time) error {
	return handlers.ValidateCurrentAccess(ctx, v.authorize, claims, now)
}
