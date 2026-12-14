package runtimeidentity

import (
	"context"
	"crypto/ed25519"
	"crypto/rand"
	"encoding/base64"
	"errors"
	"os"
	"path/filepath"
	"slices"
	"strings"
	"testing"
	"time"

	"github.com/domainry/praxis-identity/internal/composition/databasehost"
	domain "github.com/domainry/praxis-identity/internal/domain/runtimeidentity"
	handlers "github.com/domainry/praxis-identity/internal/handlers/runtimeidentity"
)

func TestBootstrapExchangeIsOneTimeReplayableAndRejectsKeyReplacement(t *testing.T) {
	store := openTestStore(t)
	_, signingKey, err := ed25519.GenerateKey(rand.Reader)
	if err != nil {
		t.Fatal(err)
	}
	signer, err := NewEd25519Signer(signingKey)
	if err != nil {
		t.Fatal(err)
	}
	now := time.Date(2026, 12, 8, 2, 0, 0, 0, time.UTC)
	credential := issueTestBootstrap(t, store, now, "runtime-a")
	publicKey, privateKey, err := ed25519.GenerateKey(rand.Reader)
	if err != nil {
		t.Fatal(err)
	}
	first := exchangeTestBootstrap(t, store, signer, credential, publicKey, privateKey, now.Add(time.Second))
	second := exchangeTestBootstrap(t, store, signer, credential, publicKey, privateKey, now.Add(2*time.Second))
	if !second.Replayed || first.AccessToken != second.AccessToken || first.PublicKeyThumbprint != second.PublicKeyThumbprint {
		t.Fatalf("first=%+v second=%+v", first, second)
	}
	otherPublic, otherPrivate, err := ed25519.GenerateKey(rand.Reader)
	if err != nil {
		t.Fatal(err)
	}
	_, err = exchangeBootstrap(store, signer, credential, otherPublic, otherPrivate, now.Add(3*time.Second))
	if !errors.Is(err, domain.ErrConflict) {
		t.Fatalf("key replacement err=%v", err)
	}
}

func TestNewerBootstrapFencesAnOlderUnconsumedBootstrap(t *testing.T) {
	store := openTestStore(t)
	_, signingKey, err := ed25519.GenerateKey(rand.Reader)
	if err != nil {
		t.Fatal(err)
	}
	signer, err := NewEd25519Signer(signingKey)
	if err != nil {
		t.Fatal(err)
	}
	now := time.Date(2026, 12, 8, 2, 0, 0, 0, time.UTC)
	older := issueTestBootstrap(t, store, now, "runtime-a")
	newer := issueTestBootstrap(t, store, now.Add(time.Second), "runtime-a")
	newPublic, newPrivate, err := ed25519.GenerateKey(rand.Reader)
	if err != nil {
		t.Fatal(err)
	}
	exchangeTestBootstrap(t, store, signer, newer, newPublic, newPrivate, now.Add(2*time.Second))
	oldPublic, oldPrivate, err := ed25519.GenerateKey(rand.Reader)
	if err != nil {
		t.Fatal(err)
	}
	_, err = exchangeBootstrap(store, signer, older, oldPublic, oldPrivate, now.Add(3*time.Second))
	if !errors.Is(err, domain.ErrConflict) {
		t.Fatalf("older bootstrap err=%v", err)
	}
}

func TestRuntimeIdentityRejectsExecutionProfileReplacement(t *testing.T) {
	store := openTestStore(t)
	_, signingKey, err := ed25519.GenerateKey(rand.Reader)
	if err != nil {
		t.Fatal(err)
	}
	signer, err := NewEd25519Signer(signingKey)
	if err != nil {
		t.Fatal(err)
	}
	now := time.Date(2026, 12, 8, 2, 0, 0, 0, time.UTC)
	standard := issueTestBootstrapWithProfile(t, store, now, "runtime-a", "standard")
	publicKey, privateKey, err := ed25519.GenerateKey(rand.Reader)
	if err != nil {
		t.Fatal(err)
	}
	exchangeTestBootstrap(t, store, signer, standard, publicKey, privateKey, now.Add(time.Second))

	privileged := issueTestBootstrapWithProfile(t, store, now.Add(2*time.Second), "runtime-a", "privileged")
	privilegedPublicKey, privilegedPrivateKey, err := ed25519.GenerateKey(rand.Reader)
	if err != nil {
		t.Fatal(err)
	}
	_, err = exchangeBootstrap(store, signer, privileged, privilegedPublicKey, privilegedPrivateKey, now.Add(3*time.Second))
	if !errors.Is(err, domain.ErrConflict) {
		t.Fatalf("execution profile replacement err=%v", err)
	}
}

func TestBootstrapRejectsWrongSecretAndExpiredCredential(t *testing.T) {
	store := openTestStore(t)
	_, signingKey, err := ed25519.GenerateKey(rand.Reader)
	if err != nil {
		t.Fatal(err)
	}
	signer, err := NewEd25519Signer(signingKey)
	if err != nil {
		t.Fatal(err)
	}
	now := time.Date(2026, 12, 8, 2, 0, 0, 0, time.UTC)
	credential := issueTestBootstrap(t, store, now, "runtime-a")
	publicKey, privateKey, err := ed25519.GenerateKey(rand.Reader)
	if err != nil {
		t.Fatal(err)
	}
	wrong := credential
	wrong.Secret = base64.RawURLEncoding.EncodeToString(make([]byte, 32))
	if _, err := exchangeBootstrap(store, signer, wrong, publicKey, privateKey, now.Add(time.Second)); !errors.Is(err, domain.ErrForbidden) {
		t.Fatalf("wrong secret err=%v", err)
	}
	if _, err := exchangeBootstrap(store, signer, credential, publicKey, privateKey, credential.ExpiresAt); !errors.Is(err, domain.ErrForbidden) {
		t.Fatalf("expired bootstrap err=%v", err)
	}
}

func TestRuntimeSecurityAuditPersistsOnlyTypedDigests(t *testing.T) {
	store := openTestStore(t)
	_, signingKey, err := ed25519.GenerateKey(rand.Reader)
	if err != nil {
		t.Fatal(err)
	}
	signer, err := NewEd25519Signer(signingKey)
	if err != nil {
		t.Fatal(err)
	}
	now := time.Date(2026, 12, 12, 9, 0, 0, 0, time.UTC)
	credential := issueTestBootstrap(t, store, now, "runtime-a")
	publicKey, privateKey, err := ed25519.GenerateKey(rand.Reader)
	if err != nil {
		t.Fatal(err)
	}
	token := exchangeTestBootstrap(t, store, signer, credential, publicKey, privateKey, now.Add(time.Second))
	rows, err := store.database.QueryContext(t.Context(), `
		SELECT event, outcome, actor_id, resource_kind, resource_digest, audience, capability, purpose, reason
		FROM praxis_runtime_identity_audit_events
		ORDER BY event_id`)
	if err != nil {
		t.Fatal(err)
	}
	defer rows.Close()
	events := []string{}
	values := []string{}
	for rows.Next() {
		var event, outcome, actorID, resourceKind, resourceDigest, audience, capability, purpose, reason string
		if err := rows.Scan(&event, &outcome, &actorID, &resourceKind, &resourceDigest, &audience, &capability, &purpose, &reason); err != nil {
			t.Fatal(err)
		}
		events = append(events, event)
		values = append(values, event, outcome, actorID, resourceKind, resourceDigest, audience, capability, purpose, reason)
		if len(resourceDigest) != 64 {
			t.Fatalf("resource digest=%q", resourceDigest)
		}
	}
	if err := rows.Err(); err != nil {
		t.Fatal(err)
	}
	wantEvents := []string{
		string(domain.SecurityEventBootstrapIssued),
		string(domain.SecurityEventBootstrapExchanged),
		string(domain.SecurityEventPrincipalTokenIssued),
	}
	if !slices.Equal(events, wantEvents) {
		t.Fatalf("events=%v", events)
	}
	auditText := strings.Join(values, "\n")
	for _, sensitive := range []string{credential.Secret, credential.BootstrapID, token.AccessToken, "fencing-token-0001"} {
		if strings.Contains(auditText, sensitive) {
			t.Fatalf("audit leaked sensitive value %q", sensitive)
		}
	}
}

func TestSQLiteHostUsesPrivateRegularDatabaseFile(t *testing.T) {
	directory := t.TempDir()
	path := filepath.Join(directory, "runtime.db")
	host, err := databasehost.Open(t.Context(), databasehost.Config{Driver: "sqlite", SQLitePath: path})
	if err != nil {
		t.Fatal(err)
	}
	if err := host.Close(); err != nil {
		t.Fatal(err)
	}
	information, err := os.Stat(path)
	if err != nil {
		t.Fatal(err)
	}
	if information.Mode().Perm() != 0o600 {
		t.Fatalf("mode=%v", information.Mode().Perm())
	}
	symlink := filepath.Join(directory, "runtime-link.db")
	if err := os.Symlink(path, symlink); err != nil {
		t.Fatal(err)
	}
	if _, err := databasehost.Open(t.Context(), databasehost.Config{Driver: "sqlite", SQLitePath: symlink}); err == nil {
		t.Fatal("symlinked database accepted")
	}
}

func TestPrincipalIntrospectionFailsClosedAfterRevocation(t *testing.T) {
	store := openTestStore(t)
	_, signingKey, err := ed25519.GenerateKey(rand.Reader)
	if err != nil {
		t.Fatal(err)
	}
	signer, err := NewEd25519Signer(signingKey)
	if err != nil {
		t.Fatal(err)
	}
	now := time.Date(2026, 12, 8, 2, 0, 0, 0, time.UTC)
	credential := issueTestBootstrap(t, store, now, "runtime-a")
	publicKey, privateKey, err := ed25519.GenerateKey(rand.Reader)
	if err != nil {
		t.Fatal(err)
	}
	token := exchangeTestBootstrap(t, store, signer, credential, publicKey, privateKey, now.Add(time.Second))
	introspection, err := handlers.IntrospectPrincipal(t.Context(), struct {
		*SQLStore
		staticAuthorizationResolver
		*Ed25519Signer
	}{SQLStore: store, Ed25519Signer: signer}, handlers.IntrospectPrincipalInput{
		AccessToken: token.AccessToken, Issuer: "https://identity.example.com/runtime", Audience: "praxis-gateway",
		TenantID: "tenant-a", Now: now.Add(2 * time.Second),
	})
	if err != nil || !introspection.Active {
		t.Fatalf("before revoke=%+v err=%v", introspection, err)
	}
	if err := handlers.RevokePrincipal(t.Context(), store, handlers.RevokePrincipalInput{
		TenantID: "tenant-a", RuntimeID: "runtime-a", FencingToken: "wrong-fencing-token", ActorID: "praxis-control", Now: now.Add(3 * time.Second),
	}); !errors.Is(err, domain.ErrConflict) {
		t.Fatalf("wrong fencing err=%v", err)
	}
	if err := handlers.RevokePrincipal(t.Context(), store, handlers.RevokePrincipalInput{
		TenantID: "tenant-a", RuntimeID: "runtime-a", FencingToken: "fencing-token-0001", ActorID: "praxis-control", Now: now.Add(3 * time.Second),
	}); err != nil {
		t.Fatal(err)
	}
	introspection, err = handlers.IntrospectPrincipal(t.Context(), struct {
		*SQLStore
		staticAuthorizationResolver
		*Ed25519Signer
	}{SQLStore: store, Ed25519Signer: signer}, handlers.IntrospectPrincipalInput{
		AccessToken: token.AccessToken, Issuer: "https://identity.example.com/runtime", Audience: "praxis-gateway",
		TenantID: "tenant-a", Now: now.Add(4 * time.Second),
	})
	if err != nil || introspection.Active {
		t.Fatalf("after revoke=%+v err=%v", introspection, err)
	}
}

func openTestStore(t *testing.T) *SQLStore {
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
	store, err := NewSQLStore(host.Database(), host.Profile(), host.Renderer())
	if err != nil {
		t.Fatal(err)
	}
	if err := store.Prepare(t.Context(), migrations); err != nil {
		t.Fatal(err)
	}
	return store
}

func issueTestBootstrap(t *testing.T, store *SQLStore, now time.Time, runtimeID string) handlers.BootstrapCredential {
	return issueTestBootstrapWithProfile(t, store, now, runtimeID, "standard")
}

func issueTestBootstrapWithProfile(t *testing.T, store *SQLStore, now time.Time, runtimeID, executionProfile string) handlers.BootstrapCredential {
	t.Helper()
	credential, err := handlers.IssueBootstrap(t.Context(), struct {
		staticAuthorizationResolver
		*SQLStore
	}{SQLStore: store}, handlers.IssueBootstrapInput{
		Spec: domain.BootstrapSpec{
			TenantID: "tenant-a", UserID: "user-a", RuntimeID: runtimeID, ExecutionProfile: executionProfile, NodeID: "node-a",
			ImageDigest:  "sha256:aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
			FencingToken: "fencing-token-0001", Audience: "praxis-gateway",
			ExpiresAt: now.Add(domain.MaxBootstrapTTL),
		},
		RequestedCapabilities: []string{"model.invoke"}, CreatedBy: "praxis-control", Now: now,
	})
	if err != nil {
		t.Fatal(err)
	}
	return credential
}

type staticAuthorizationResolver struct{}

func (staticAuthorizationResolver) ResolveRuntimeAuthorization(_ context.Context, tenantID, userID string, _ []string) (domain.AuthorizationSnapshot, error) {
	if tenantID != "tenant-a" || userID != "user-a" {
		return domain.AuthorizationSnapshot{}, domain.ErrForbidden
	}
	return runtimeAuthorization(), nil
}

func exchangeTestBootstrap(t *testing.T, store *SQLStore, signer *Ed25519Signer, credential handlers.BootstrapCredential, publicKey ed25519.PublicKey, privateKey ed25519.PrivateKey, now time.Time) handlers.RuntimePrincipalToken {
	t.Helper()
	token, err := exchangeBootstrap(store, signer, credential, publicKey, privateKey, now)
	if err != nil {
		t.Fatal(err)
	}
	return token
}

func exchangeBootstrap(store *SQLStore, signer *Ed25519Signer, credential handlers.BootstrapCredential, publicKey ed25519.PublicKey, privateKey ed25519.PrivateKey, now time.Time) (handlers.RuntimePrincipalToken, error) {
	nonce := make([]byte, 24)
	if _, err := rand.Read(nonce); err != nil {
		return handlers.RuntimePrincipalToken{}, err
	}
	signature := ed25519.Sign(privateKey, domain.BootstrapProof(credential.BootstrapID, publicKey, nonce))
	return handlers.ExchangeBootstrap(context.Background(), struct {
		*SQLStore
		*Ed25519Signer
	}{SQLStore: store, Ed25519Signer: signer}, handlers.ExchangeBootstrapInput{
		BootstrapID: credential.BootstrapID, Secret: credential.Secret, PublicKey: publicKey, Nonce: nonce,
		Signature: signature, Now: now, Issuer: "https://identity.example.com/runtime", TokenTTL: 15 * time.Minute,
	})
}
