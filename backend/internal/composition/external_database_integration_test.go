package composition

import (
	"context"
	"crypto/ed25519"
	"crypto/rand"
	"errors"
	"fmt"
	"os"
	"strings"
	"testing"
	"time"

	identitysdk "github.com/domainry/domainry-identity-sdk"
	"github.com/domainry/praxis-identity/internal/composition/databasehost"
	runtimedomain "github.com/domainry/praxis-identity/internal/domain/runtimeidentity"
	servicedomain "github.com/domainry/praxis-identity/internal/domain/serviceidentity"
	runtimehandlers "github.com/domainry/praxis-identity/internal/handlers/runtimeidentity"
	servicehandlers "github.com/domainry/praxis-identity/internal/handlers/serviceidentity"
	runtimebindings "github.com/domainry/praxis-identity/internal/runtimebindings/runtimeidentity"
	servicebindings "github.com/domainry/praxis-identity/internal/runtimebindings/serviceidentity"
)

func TestExternalDatabaseIdentityContract(t *testing.T) {
	tests := []struct {
		name      string
		driver    string
		dsnEnv    string
		schemaEnv string
	}{
		{name: "postgres", driver: "postgres", dsnEnv: "PRAXIS_IDENTITY_TEST_POSTGRES_DSN", schemaEnv: "PRAXIS_IDENTITY_TEST_POSTGRES_SCHEMA"},
		{name: "mysql", driver: "mysql", dsnEnv: "PRAXIS_IDENTITY_TEST_MYSQL_DSN"},
		{name: "tidb", driver: "tidb", dsnEnv: "PRAXIS_IDENTITY_TEST_TIDB_DSN"},
	}
	for _, test := range tests {
		t.Run(test.name, func(t *testing.T) {
			dsn := strings.TrimSpace(os.Getenv(test.dsnEnv))
			if dsn == "" {
				t.Skipf("%s is not configured", test.dsnEnv)
			}
			host, err := databasehost.Open(t.Context(), databasehost.Config{
				Driver: test.driver,
				DSN:    dsn,
				Schema: strings.TrimSpace(os.Getenv(test.schemaEnv)),
			})
			if err != nil {
				t.Fatal(err)
			}
			defer host.Close()
			exerciseExternalIdentityContract(t, host, test.driver)
		})
	}
}

func exerciseExternalIdentityContract(t *testing.T, host *databasehost.Host, driver string) {
	t.Helper()
	migrations, err := databasehost.NewMigrationCoordinator(host)
	if err != nil {
		t.Fatal(err)
	}
	catalog, err := databasehost.NewTenantCatalog(host)
	if err != nil {
		t.Fatal(err)
	}
	if err := catalog.Prepare(t.Context(), migrations); err != nil {
		t.Fatal(err)
	}
	runtimeStore, err := runtimebindings.NewSQLStore(host.Database(), host.Profile(), host.Renderer())
	if err != nil {
		t.Fatal(err)
	}
	if err := runtimeStore.Prepare(t.Context(), migrations); err != nil {
		t.Fatal(err)
	}
	serviceStore, err := servicebindings.NewSQLStore(host.Database(), host.Profile(), host.Renderer())
	if err != nil {
		t.Fatal(err)
	}
	if err := serviceStore.Prepare(t.Context(), migrations); err != nil {
		t.Fatal(err)
	}
	if err := runtimeStore.Prepare(t.Context(), migrations); err != nil {
		t.Fatalf("migration replay failed: %v", err)
	}

	suffix := fmt.Sprintf("%s-%d", driver, time.Now().UTC().UnixNano())
	tenantA := "tenant-a-" + suffix
	tenantB := "tenant-b-" + suffix
	referenceA := "reference-a-" + suffix
	if err := catalog.Register(t.Context(), host.Database(), identitysdk.TenantID(tenantA), identitysdk.TenantID(referenceA)); err != nil {
		t.Fatal(err)
	}
	known, err := catalog.Contains(t.Context(), identitysdk.TenantID(tenantA))
	if err != nil || !known {
		t.Fatalf("tenant known=%t err=%v", known, err)
	}
	known, err = catalog.Contains(t.Context(), identitysdk.TenantID(tenantB))
	if err != nil || known {
		t.Fatalf("unregistered tenant known=%t err=%v", known, err)
	}

	now := time.Now().UTC().Truncate(time.Millisecond)
	resolver := externalRuntimeAuthorization{tenantID: tenantA, userID: "user-a-" + suffix}
	credential, err := runtimehandlers.IssueBootstrap(t.Context(), struct {
		externalRuntimeAuthorization
		*runtimebindings.SQLStore
	}{externalRuntimeAuthorization: resolver, SQLStore: runtimeStore}, runtimehandlers.IssueBootstrapInput{
		Spec: runtimedomain.BootstrapSpec{
			TenantID: tenantA, UserID: resolver.userID, RuntimeID: "runtime-a-" + suffix, ExecutionProfile: "standard",
			NodeID: "node-a-" + suffix, ImageDigest: "sha256:aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
			FencingToken: "fencing-token-" + suffix, Audience: "praxis-gateway", ExpiresAt: now.Add(runtimedomain.MaxBootstrapTTL),
		},
		RequestedCapabilities: []string{"model.invoke"}, CreatedBy: "praxis-control", Now: now,
	})
	if err != nil {
		t.Fatal(err)
	}
	publicKey, privateKey, err := ed25519.GenerateKey(rand.Reader)
	if err != nil {
		t.Fatal(err)
	}
	_, signingKey, err := ed25519.GenerateKey(rand.Reader)
	if err != nil {
		t.Fatal(err)
	}
	signer, err := runtimebindings.NewEd25519Signer(signingKey)
	if err != nil {
		t.Fatal(err)
	}
	nonce := []byte("0123456789abcdef0123456789abcdef")
	token, err := runtimehandlers.ExchangeBootstrap(t.Context(), struct {
		*runtimebindings.SQLStore
		*runtimebindings.Ed25519Signer
	}{SQLStore: runtimeStore, Ed25519Signer: signer}, runtimehandlers.ExchangeBootstrapInput{
		BootstrapID: credential.BootstrapID, Secret: credential.Secret, PublicKey: publicKey, Nonce: nonce,
		Signature: ed25519.Sign(privateKey, runtimedomain.BootstrapProof(credential.BootstrapID, publicKey, nonce)),
		Now:       now.Add(time.Second), Issuer: "https://identity.example.com/runtime", TokenTTL: 15 * time.Minute,
	})
	if err != nil || token.TenantID != tenantA || token.UserID != resolver.userID {
		t.Fatalf("runtime token=%+v err=%v", token, err)
	}

	workloadPublic, workloadPrivate, err := ed25519.GenerateKey(rand.Reader)
	if err != nil {
		t.Fatal(err)
	}
	grant := servicedomain.Grant{Resource: "runtime_identity_bootstrap", Action: "create"}
	if _, err := servicehandlers.RegisterWorkloadKey(t.Context(), serviceStore, servicehandlers.RegisterWorkloadKeyInput{
		Key: servicedomain.WorkloadKey{
			TenantID: tenantA, ApplicationKey: "praxis-control", SubjectID: "control-a-" + suffix, KeyID: "key-a-" + suffix,
			PublicKey: workloadPublic, Permissions: []servicedomain.Permission{{Audience: "praxis-identity", Grant: grant}},
		},
		ActorID: "system:deployment", Reason: "external database contract", Now: now,
	}); err != nil {
		t.Fatal(err)
	}
	attempt := servicedomain.ExchangeAttempt{
		TenantID: tenantA, ApplicationKey: "praxis-control", KeyID: "key-a-" + suffix, Audience: "praxis-identity",
		Grants: []servicedomain.Grant{grant}, Nonce: []byte("abcdef0123456789abcdef0123456789"), IssuedAt: now,
	}.Normalize()
	attempt.Signature = ed25519.Sign(workloadPrivate, attempt.SigningPayload())
	if _, err := serviceStore.AuthorizeAndConsumeExchange(t.Context(), attempt, now); err != nil {
		t.Fatal(err)
	}
	if _, err := serviceStore.AuthorizeAndConsumeExchange(t.Context(), attempt, now); !errors.Is(err, servicedomain.ErrConflict) {
		t.Fatalf("replayed workload nonce error=%v", err)
	}
	crossTenant := attempt
	crossTenant.TenantID = tenantB
	crossTenant.Nonce = []byte("fedcba9876543210fedcba9876543210")
	crossTenant.Signature = ed25519.Sign(workloadPrivate, crossTenant.SigningPayload())
	if _, err := serviceStore.AuthorizeAndConsumeExchange(t.Context(), crossTenant, now); !errors.Is(err, servicedomain.ErrForbidden) {
		t.Fatalf("cross-tenant workload exchange error=%v", err)
	}
}

type externalRuntimeAuthorization struct {
	tenantID string
	userID   string
}

func (resolver externalRuntimeAuthorization) ResolveRuntimeAuthorization(_ context.Context, tenantID, userID string, _ []string) (runtimedomain.AuthorizationSnapshot, error) {
	if tenantID != resolver.tenantID || userID != resolver.userID {
		return runtimedomain.AuthorizationSnapshot{}, runtimedomain.ErrForbidden
	}
	return runtimedomain.AuthorizationSnapshot{
		AuthorizationRevision: "revision-a",
		Grants:                []runtimedomain.CapabilityGrant{{Capability: "model.invoke", DataScopes: []string{"owner"}}},
	}, nil
}
