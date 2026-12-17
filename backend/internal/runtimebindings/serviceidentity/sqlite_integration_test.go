package serviceidentity

import (
	"crypto/ed25519"
	"crypto/rand"
	"errors"
	"path/filepath"
	"testing"
	"time"

	"github.com/domainry/domainry-orm/query"
	"github.com/domainry/praxis-identity/internal/composition/databasehost"
	domain "github.com/domainry/praxis-identity/internal/domain/serviceidentity"
	handlers "github.com/domainry/praxis-identity/internal/handlers/serviceidentity"
)

func TestSQLiteWorkloadExchangeConsumesNonceExactlyOnce(t *testing.T) {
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
	publicKey, privateKey, err := ed25519.GenerateKey(rand.Reader)
	if err != nil {
		t.Fatal(err)
	}
	now := time.Now().UTC().Truncate(time.Millisecond)
	grant := domain.Grant{Resource: "runtime_identity_bootstrap", Action: "create"}
	registered, err := handlers.RegisterWorkloadKey(t.Context(), store, handlers.RegisterWorkloadKeyInput{
		Key: domain.WorkloadKey{
			TenantID: "tenant-a", ApplicationKey: "praxis-control", SubjectID: "control-a", KeyID: "key-a",
			PublicKey: publicKey, Permissions: []domain.Permission{{Audience: "praxis-identity", Grant: grant}},
		},
		ActorID: "system:deployment", Reason: "deployment bootstrap", Now: now,
	})
	if err != nil {
		t.Fatal(err)
	}
	if _, err := handlers.RegisterWorkloadKey(t.Context(), store, handlers.RegisterWorkloadKeyInput{
		Key: domain.WorkloadKey{
			TenantID: "tenant-a", ApplicationKey: "praxis-control", SubjectID: "control-a", KeyID: "key-a",
			PublicKey: publicKey, Permissions: []domain.Permission{{Audience: "praxis-identity", Grant: grant}},
		},
		ActorID: "system:deployment", Reason: "deployment bootstrap", Now: now.Add(time.Second),
	}); err != nil {
		t.Fatalf("idempotent registration failed: %v", err)
	}
	attempt := domain.ExchangeAttempt{
		TenantID: "tenant-a", ApplicationKey: "praxis-control", KeyID: "key-a", Audience: "praxis-identity",
		Grants: []domain.Grant{grant}, Nonce: []byte("0123456789abcdef0123456789abcdef"), IssuedAt: now,
	}.Normalize()
	attempt.Signature = ed25519.Sign(privateKey, attempt.SigningPayload())
	key, err := store.AuthorizeAndConsumeExchange(t.Context(), attempt, now)
	if err != nil || key.AuthorizationRevision != registered.AuthorizationRevision {
		t.Fatalf("key=%+v err=%v", key, err)
	}
	if _, err := store.AuthorizeAndConsumeExchange(t.Context(), attempt, now); !errors.Is(err, domain.ErrConflict) {
		t.Fatalf("replayed nonce error=%v", err)
	}

	crossTenant := attempt
	crossTenant.TenantID = "tenant-b"
	crossTenant.Signature = ed25519.Sign(privateKey, crossTenant.SigningPayload())
	if _, err := store.AuthorizeAndConsumeExchange(t.Context(), crossTenant, now); !errors.Is(err, domain.ErrForbidden) {
		t.Fatalf("cross-tenant exchange error=%v", err)
	}
}

func TestSQLiteWorkloadManagementIsTenantScopedAndRevocationStopsExchange(t *testing.T) {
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
	now := time.Now().UTC().Truncate(time.Millisecond)
	publicA, privateA, err := ed25519.GenerateKey(rand.Reader)
	if err != nil {
		t.Fatal(err)
	}
	publicB, _, err := ed25519.GenerateKey(rand.Reader)
	if err != nil {
		t.Fatal(err)
	}
	permission := domain.Permission{Audience: "praxis-identity", Grant: domain.Grant{Resource: "connection_ticket", Action: "create"}}
	for _, key := range []domain.WorkloadKey{
		{TenantID: "tenant-a", ApplicationKey: "praxis-zeta", SubjectID: "zeta-a", KeyID: "key-b", PublicKey: publicB, Permissions: []domain.Permission{permission}},
		{TenantID: "tenant-a", ApplicationKey: "praxis-alpha", SubjectID: "alpha-a", KeyID: "key-a", PublicKey: publicA, Permissions: []domain.Permission{permission}},
		{TenantID: "tenant-b", ApplicationKey: "praxis-alpha", SubjectID: "alpha-b", KeyID: "key-a", PublicKey: publicB, Permissions: []domain.Permission{permission}},
	} {
		if _, err := handlers.RegisterWorkloadKey(t.Context(), store, handlers.RegisterWorkloadKeyInput{
			Key: key, ActorID: "human:admin", Reason: "initial registration", Now: now,
		}); err != nil {
			t.Fatal(err)
		}
	}
	filtered, err := handlers.ListWorkloadKeys(t.Context(), store, handlers.ListWorkloadKeysQuery{TenantID: "tenant-a", SubjectID: "zeta-a", Limit: 1})
	if err != nil || len(filtered) != 1 || filtered[0].Key.SubjectID != "zeta-a" {
		t.Fatalf("subject filter before pagination: %v, count %d", err, len(filtered))
	}
	page, err := handlers.ListWorkloadKeys(t.Context(), store, handlers.ListWorkloadKeysQuery{TenantID: "tenant-a", Limit: 3})
	if err != nil || len(page) != 2 || page[0].Key.ApplicationKey != "praxis-alpha" || page[1].Key.ApplicationKey != "praxis-zeta" {
		t.Fatalf("page=%+v err=%v", page, err)
	}
	page, err = handlers.ListWorkloadKeys(t.Context(), store, handlers.ListWorkloadKeysQuery{
		TenantID: "tenant-a", After: handlers.WorkloadKeyCursor{ApplicationKey: "praxis-alpha", KeyID: "key-a"}, Limit: 2,
	})
	if err != nil || len(page) != 1 || page[0].Key.ApplicationKey != "praxis-zeta" {
		t.Fatalf("cursor page=%+v err=%v", page, err)
	}
	revoked, replayed, err := handlers.RevokeWorkloadKey(t.Context(), store, handlers.RevokeWorkloadKeyInput{
		TenantID: "tenant-a", ApplicationKey: "praxis-alpha", KeyID: "key-a", ActorID: "human:admin",
		AuthorizationRevision: "revision-admin", Reason: "security incident 42", IdempotencyKey: "revoke-tenant-a-alpha-key-a", ExpectedRevision: 1, Now: now.Add(time.Second),
	})
	if err != nil || replayed || revoked.Status != domain.WorkloadKeyRevoked || revoked.Revision != 2 {
		t.Fatalf("revoked=%+v replayed=%t err=%v", revoked, replayed, err)
	}
	revoked, replayed, err = handlers.RevokeWorkloadKey(t.Context(), store, handlers.RevokeWorkloadKeyInput{
		TenantID: "tenant-a", ApplicationKey: "praxis-alpha", KeyID: "key-a", ActorID: "human:admin",
		AuthorizationRevision: "revision-admin", Reason: "security incident 42", IdempotencyKey: "revoke-tenant-a-alpha-key-a", ExpectedRevision: 1, Now: now.Add(2 * time.Second),
	})
	if err != nil || !replayed || revoked.Revision != 2 {
		t.Fatalf("replayed revoke=%+v replayed=%t err=%v", revoked, replayed, err)
	}
	if _, _, err := handlers.RevokeWorkloadKey(t.Context(), store, handlers.RevokeWorkloadKeyInput{
		TenantID: "tenant-a", ApplicationKey: "praxis-alpha", KeyID: "key-a", ActorID: "human:admin",
		AuthorizationRevision: "revision-admin-next", Reason: "security incident 42", IdempotencyKey: "revoke-tenant-a-alpha-key-a", ExpectedRevision: 1, Now: now.Add(3 * time.Second),
	}); !errors.Is(err, domain.ErrConflict) {
		t.Fatalf("authorization revision reused revoke idempotency key: %v", err)
	}
	if _, _, err := handlers.RevokeWorkloadKey(t.Context(), store, handlers.RevokeWorkloadKeyInput{
		TenantID: "tenant-a", ApplicationKey: "praxis-alpha", KeyID: "key-a", ActorID: "human:admin",
		AuthorizationRevision: "revision-admin", Reason: "security incident 42", IdempotencyKey: "revoke-tenant-a-alpha-key-a-different", ExpectedRevision: 1, Now: now.Add(3 * time.Second),
	}); !errors.Is(err, domain.ErrConflict) {
		t.Fatalf("stale revoke with different key error=%v", err)
	}
	if _, _, err := handlers.RevokeWorkloadKey(t.Context(), store, handlers.RevokeWorkloadKeyInput{
		TenantID: "tenant-b", ApplicationKey: "praxis-zeta", KeyID: "key-b", ActorID: "human:admin",
		AuthorizationRevision: "revision-admin", Reason: "cross tenant probe", IdempotencyKey: "cross-tenant-revoke-probe", ExpectedRevision: 1, Now: now.Add(time.Second),
	}); !errors.Is(err, domain.ErrNotFound) {
		t.Fatalf("cross-tenant revoke error=%v", err)
	}
	attempt := domain.ExchangeAttempt{
		TenantID: "tenant-a", ApplicationKey: "praxis-alpha", KeyID: "key-a", Audience: permission.Audience,
		Grants: []domain.Grant{permission.Grant}, Nonce: []byte("0123456789abcdef"), IssuedAt: now.Add(2 * time.Second),
	}.Normalize()
	attempt.Signature = ed25519.Sign(privateA, attempt.SigningPayload())
	if _, err := store.AuthorizeAndConsumeExchange(t.Context(), attempt, now.Add(2*time.Second)); !errors.Is(err, domain.ErrForbidden) {
		t.Fatalf("revoked key exchanged token: %v", err)
	}
	statement, arguments, err := query.NewSelectBuilder(store.renderer, auditTable).
		Columns("operation_reason").
		Where(query.And(
			query.Equal("tenant_id", "tenant-a"), query.Equal("application_key", "praxis-alpha"),
			query.Equal("key_id", "key-a"), query.Equal("event", "service.workload_key_revoked"),
		)).Build()
	if err != nil {
		t.Fatal(err)
	}
	var reason string
	if err := store.database.QueryRowContext(t.Context(), statement, arguments...).Scan(&reason); err != nil || reason != "security incident 42" {
		t.Fatalf("audit reason=%q err=%v", reason, err)
	}
}

func TestSQLiteRegistrationCannotMutateExistingKeyThroughBootstrapFile(t *testing.T) {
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
	publicKey, _, err := ed25519.GenerateKey(rand.Reader)
	if err != nil {
		t.Fatal(err)
	}
	now := time.Now().UTC()
	base := domain.WorkloadKey{
		TenantID: "tenant-a", ApplicationKey: "praxis-control", SubjectID: "control-a", KeyID: "key-a",
		PublicKey: publicKey, Permissions: []domain.Permission{{Audience: "praxis-identity", Grant: domain.Grant{Resource: "connection_ticket", Action: "create"}}},
	}
	if _, err := handlers.RegisterWorkloadKey(t.Context(), store, handlers.RegisterWorkloadKeyInput{Key: base, ActorID: "system:deployment", Reason: "deployment bootstrap", Now: now}); err != nil {
		t.Fatal(err)
	}
	escalated := base
	escalated.Permissions = append(escalated.Permissions, domain.Permission{
		Audience: "praxis-identity", Grant: domain.Grant{Resource: "runtime_identity_principal", Action: "revoke"},
	})
	if _, err := handlers.RegisterWorkloadKey(t.Context(), store, handlers.RegisterWorkloadKeyInput{Key: escalated, ActorID: "system:deployment", Reason: "deployment bootstrap", Now: now}); !errors.Is(err, domain.ErrConflict) {
		t.Fatalf("mutated bootstrap registration error=%v", err)
	}
}

func TestSQLiteManagementIdempotencyBindsActorTenantOperationAndPayload(t *testing.T) {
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
	publicKey, _, err := ed25519.GenerateKey(rand.Reader)
	if err != nil {
		t.Fatal(err)
	}
	sourcePublicKey, _, err := ed25519.GenerateKey(rand.Reader)
	if err != nil {
		t.Fatal(err)
	}
	now := time.Now().UTC().Truncate(time.Millisecond)
	permission := domain.Permission{Audience: "praxis-identity", Grant: domain.Grant{Resource: "connection_ticket", Action: "create"}}
	if _, err := handlers.RegisterWorkloadKey(t.Context(), store, handlers.RegisterWorkloadKeyInput{
		Key: domain.WorkloadKey{
			TenantID: "tenant-a", ApplicationKey: "praxis-control", SubjectID: "control-a", KeyID: "key-source",
			PublicKey: sourcePublicKey, Permissions: []domain.Permission{permission},
		},
		ActorID: "system:deployment", Reason: "deployment bootstrap", Now: now.Add(-time.Second),
	}); err != nil {
		t.Fatal(err)
	}
	input := handlers.CreateManagedWorkloadKeyInput{
		Key: domain.WorkloadKey{
			TenantID: "tenant-a", ApplicationKey: "praxis-control", KeyID: "key-a", PublicKey: publicKey,
		},
		SourceKeyID: "key-source", ActorID: "human:admin", AuthorizationRevision: "revision-admin", Reason: "approved workload registration", IdempotencyKey: "create-control-key-a", Now: now,
	}
	created, createReplayed, err := handlers.CreateManagedWorkloadKey(t.Context(), store, input)
	if err != nil || createReplayed || created.Revision != 1 || !created.CreatedAt.Equal(now) || !created.UpdatedAt.Equal(now) || created.Key.SubjectID != "control-a" ||
		len(created.Key.Permissions) != 1 || created.Key.Permissions[0] != permission {
		t.Fatalf("created=%+v err=%v", created, err)
	}
	input.Now = now.Add(time.Minute)
	replayedKey, createReplayed, err := handlers.CreateManagedWorkloadKey(t.Context(), store, input)
	if err != nil || !createReplayed || !replayedKey.CreatedAt.Equal(now) || !replayedKey.UpdatedAt.Equal(now) {
		t.Fatalf("replayed=%+v replayedFlag=%t err=%v", replayedKey, createReplayed, err)
	}
	changedAuthorization := input
	changedAuthorization.AuthorizationRevision = "revision-admin-next"
	if _, _, err := handlers.CreateManagedWorkloadKey(t.Context(), store, changedAuthorization); !errors.Is(err, domain.ErrConflict) {
		t.Fatalf("authorization revision reused idempotency key: %v", err)
	}
	duplicateCreate := input
	duplicateCreate.IdempotencyKey = "duplicate-create-control-key-a"
	if _, _, err := handlers.CreateManagedWorkloadKey(t.Context(), store, duplicateCreate); !errors.Is(err, domain.ErrConflict) {
		t.Fatalf("new idempotency key duplicated resource: %v", err)
	}
	if _, _, err := handlers.RevokeWorkloadKey(t.Context(), store, handlers.RevokeWorkloadKeyInput{
		TenantID: "tenant-a", ApplicationKey: "praxis-control", KeyID: "key-source", ActorID: "human:admin",
		AuthorizationRevision: "revision-admin", Reason: "source key rotation completed", IdempotencyKey: "revoke-source-key-after-rotation", ExpectedRevision: 1, Now: now.Add(2 * time.Minute),
	}); err != nil {
		t.Fatal(err)
	}
	input.Now = now.Add(3 * time.Minute)
	if _, _, err := handlers.CreateManagedWorkloadKey(t.Context(), store, input); err != nil {
		t.Fatalf("exact create replay after source revocation: %v", err)
	}
	fromRevokedSource := input
	fromRevokedSource.Key.KeyID = "key-c"
	fromRevokedSource.IdempotencyKey = "create-from-revoked-source"
	if _, _, err := handlers.CreateManagedWorkloadKey(t.Context(), store, fromRevokedSource); !errors.Is(err, domain.ErrForbidden) {
		t.Fatalf("new rotation from revoked source error=%v", err)
	}
	crossTenant := input
	crossTenant.Key.TenantID = "tenant-b"
	crossTenant.Key.KeyID = "key-cross"
	crossTenant.IdempotencyKey = "cross-tenant-source-probe"
	if _, _, err := handlers.CreateManagedWorkloadKey(t.Context(), store, crossTenant); !errors.Is(err, domain.ErrNotFound) {
		t.Fatalf("cross-tenant source error=%v", err)
	}
	changedReason := input
	changedReason.Reason = "different approval reason"
	if _, _, err := handlers.CreateManagedWorkloadKey(t.Context(), store, changedReason); !errors.Is(err, domain.ErrConflict) {
		t.Fatalf("changed reason reused idempotency key: %v", err)
	}
	changedResource := input
	changedResource.Key.KeyID = "key-b"
	if _, _, err := handlers.CreateManagedWorkloadKey(t.Context(), store, changedResource); !errors.Is(err, domain.ErrConflict) {
		t.Fatalf("changed resource reused idempotency key: %v", err)
	}
	if _, _, err := handlers.RevokeWorkloadKey(t.Context(), store, handlers.RevokeWorkloadKeyInput{
		TenantID: "tenant-a", ApplicationKey: "praxis-control", KeyID: "key-a", ActorID: "human:admin",
		AuthorizationRevision: "revision-admin", Reason: "retire rotated key", IdempotencyKey: "revoke-rotated-control-key-a", ExpectedRevision: 1, Now: now.Add(4 * time.Minute),
	}); err != nil {
		t.Fatal(err)
	}
	input.Now = now.Add(5 * time.Minute)
	if _, _, err := handlers.CreateManagedWorkloadKey(t.Context(), store, input); !errors.Is(err, domain.ErrConflict) {
		t.Fatalf("create receipt replayed after target revocation: %v", err)
	}

	countRows := func(table, column string, predicates ...query.Predicate) int {
		t.Helper()
		builder := query.NewSelectBuilder(store.renderer, table).Columns(column)
		if len(predicates) > 0 {
			builder = builder.Where(query.And(predicates...))
		}
		statement, arguments, err := builder.Build()
		if err != nil {
			t.Fatal(err)
		}
		rows, err := store.database.QueryContext(t.Context(), statement, arguments...)
		if err != nil {
			t.Fatal(err)
		}
		defer rows.Close()
		count := 0
		for rows.Next() {
			var value any
			if err := rows.Scan(&value); err != nil {
				t.Fatal(err)
			}
			count++
		}
		if err := rows.Err(); err != nil {
			t.Fatal(err)
		}
		return count
	}
	if count := countRows(managementOperationTable, "idempotency_hash", query.Equal("tenant_id", "tenant-a"), query.Equal("actor_id", "human:admin")); count != 3 {
		t.Fatalf("management operation count=%d", count)
	}
	if count := countRows(auditTable, "event_id", query.Equal("event", "service.workload_key_registered")); count != 2 {
		t.Fatalf("registration audit count=%d", count)
	}
}
