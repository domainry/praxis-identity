package serviceidentity

import (
	"context"
	"crypto/ed25519"
	"crypto/sha256"
	"database/sql"
	"encoding/hex"
	"encoding/json"
	"errors"
	"slices"
	"strings"
	"time"

	ormdialect "github.com/domainry/domainry-orm/dialect"
	ormdriver "github.com/domainry/domainry-orm/driver"
	"github.com/domainry/domainry-orm/query"
	"github.com/domainry/domainry-orm/schema"
	"github.com/domainry/domainry-orm/sqlhost"
	domain "github.com/domainry/praxis-identity/internal/domain/serviceidentity"
	handlers "github.com/domainry/praxis-identity/internal/handlers/serviceidentity"
)

const (
	workloadKeyTable         = "praxis_service_identity_workload_keys"
	nonceTable               = "praxis_service_identity_exchange_nonces"
	auditTable               = "praxis_service_identity_audit_events"
	managementOperationTable = "praxis_service_identity_management_operations"
	managementSecurityTable  = "praxis_service_identity_management_security_events"
	managementRateLimitTable = "praxis_service_identity_management_rate_limit_buckets"
)

type MigrationRegistrar interface {
	ApplyOwnedMigration(context.Context, string, uint, string, string, func(context.Context) error) error
}

type SQLStore struct {
	database *sql.DB
	profile  ormdriver.Profile
	renderer ormdialect.Renderer
}

func NewSQLStore(database *sql.DB, profile ormdriver.Profile, renderer ormdialect.Renderer) (*SQLStore, error) {
	if database == nil || profile == nil || renderer.Name() != profile.Name() {
		return nil, errors.New("Service Identity SQL binding configuration is invalid")
	}
	return &SQLStore{database: database, profile: profile, renderer: renderer}, nil
}

func (binding *SQLStore) Prepare(ctx context.Context, migrations MigrationRegistrar) error {
	if binding == nil || migrations == nil {
		return errors.New("Service Identity migration registrar is required")
	}
	statements, err := binding.baselineStatements()
	if err != nil {
		return err
	}
	digest := sha256.Sum256([]byte(strings.Join(statements, "\x00")))
	return migrations.ApplyOwnedMigration(ctx, "praxis_service_identity", 1, "baseline", hex.EncodeToString(digest[:]), func(ctx context.Context) error {
		for _, statement := range statements {
			if _, err := binding.database.ExecContext(ctx, statement); err != nil {
				return err
			}
		}
		return nil
	})
}

func (binding *SQLStore) baselineStatements() ([]string, error) {
	builders := []*schema.TableBuilder{
		schema.NewTable(binding.renderer, workloadKeyTable).IfNotExists().Columns(
			schema.Column("tenant_id", schema.TextKey(191)).NotNull(),
			schema.Column("application_key", schema.TextKey(191)).NotNull(),
			schema.Column("key_id", schema.TextKey(191)).NotNull(),
			schema.Column("subject_id", schema.TextKey(191)).NotNull(),
			schema.Column("public_key", schema.Binary()).NotNull(),
			schema.Column("authorization_revision", schema.TextKey(255)).NotNull(),
			schema.Column("permissions_json", schema.JSONText()).NotNull(),
			schema.Column("status", schema.TextKey(32)).NotNull(),
			schema.Column("revision", schema.BigInt()).NotNull(),
			schema.Column("expires_at_ms", schema.BigInt()),
			schema.Column("created_at_ms", schema.BigInt()).NotNull(),
			schema.Column("updated_at_ms", schema.BigInt()).NotNull(),
		).PrimaryKey("tenant_id", "application_key", "key_id"),
		schema.NewTable(binding.renderer, nonceTable).IfNotExists().Columns(
			schema.Column("tenant_id", schema.TextKey(191)).NotNull(),
			schema.Column("application_key", schema.TextKey(191)).NotNull(),
			schema.Column("key_id", schema.TextKey(191)).NotNull(),
			schema.Column("nonce_hash", schema.TextKey(64)).NotNull(),
			schema.Column("issued_at_ms", schema.BigInt()).NotNull(),
			schema.Column("expires_at_ms", schema.BigInt()).NotNull(),
		).PrimaryKey("tenant_id", "application_key", "key_id", "nonce_hash"),
		schema.NewTable(binding.renderer, auditTable).IfNotExists().Columns(
			schema.Column("event_id", schema.BigInt()).NotNull().AutoIncrement(),
			schema.Column("tenant_id", schema.TextKey(191)).NotNull(),
			schema.Column("application_key", schema.TextKey(191)).NotNull(),
			schema.Column("key_id", schema.TextKey(191)).NotNull(),
			schema.Column("event", schema.TextKey(191)).NotNull(),
			schema.Column("actor_id", schema.TextKey(191)).NotNull(),
			schema.Column("operation_reason", schema.Text()).NotNull(),
			schema.Column("occurred_at_ms", schema.BigInt()).NotNull(),
		).PrimaryKey("event_id"),
		schema.NewTable(binding.renderer, managementOperationTable).IfNotExists().Columns(
			schema.Column("tenant_id", schema.TextKey(191)).NotNull(),
			schema.Column("actor_id", schema.TextKey(191)).NotNull(),
			schema.Column("authorization_revision", schema.TextKey(255)).NotNull(),
			schema.Column("idempotency_hash", schema.TextKey(64)).NotNull(),
			schema.Column("operation_kind", schema.TextKey(64)).NotNull(),
			schema.Column("request_hash", schema.TextKey(64)).NotNull(),
			schema.Column("application_key", schema.TextKey(191)).NotNull(),
			schema.Column("key_id", schema.TextKey(191)).NotNull(),
			schema.Column("operation_reason", schema.Text()).NotNull(),
			schema.Column("occurred_at_ms", schema.BigInt()).NotNull(),
		).PrimaryKey("tenant_id", "actor_id", "idempotency_hash"),
		schema.NewTable(binding.renderer, managementSecurityTable).IfNotExists().Columns(
			schema.Column("event_id", schema.TextKey(64)).NotNull(),
			schema.Column("tenant_id", schema.TextKey(191)).NotNull(),
			schema.Column("user_id", schema.TextKey(191)).NotNull(),
			schema.Column("authorization_revision", schema.TextKey(255)).NotNull(),
			schema.Column("endpoint_policy", schema.TextKey(160)).NotNull(),
			schema.Column("method", schema.TextKey(16)).NotNull(),
			schema.Column("reason", schema.TextKey(128)).NotNull(),
			schema.Column("origin_digest", schema.TextKey(64)).NotNull(),
			schema.Column("occurred_at_ms", schema.BigInt()).NotNull(),
		).PrimaryKey("event_id"),
		schema.NewTable(binding.renderer, managementRateLimitTable).IfNotExists().Columns(
			schema.Column("tenant_id", schema.TextKey(191)).NotNull(),
			schema.Column("user_id", schema.TextKey(191)).NotNull(),
			schema.Column("endpoint_policy", schema.TextKey(160)).NotNull(),
			schema.Column("window_started_at_ms", schema.BigInt()).NotNull(),
			schema.Column("request_count", schema.BigInt()).NotNull(),
			schema.Column("revision", schema.BigInt()).NotNull(),
			schema.Column("updated_at_ms", schema.BigInt()).NotNull(),
		).PrimaryKey("tenant_id", "user_id", "endpoint_policy"),
	}
	statements := make([]string, 0, len(builders)+5)
	for _, builder := range builders {
		statement, arguments, err := builder.Build()
		if err != nil {
			return nil, err
		}
		if len(arguments) != 0 {
			return nil, errors.New("Service Identity schema unexpectedly contains bind arguments")
		}
		statements = append(statements, statement)
	}
	for _, builder := range []*schema.IndexBuilder{
		schema.NewIndex(binding.renderer, "idx_praxis_service_nonce_expiry", nonceTable).Columns("expires_at_ms"),
		schema.NewIndex(binding.renderer, "idx_praxis_service_audit_owner", auditTable).Columns("tenant_id", "application_key", "event_id"),
		schema.NewIndex(binding.renderer, "idx_praxis_service_management_operations_owner", managementOperationTable).Columns("tenant_id", "application_key", "key_id", "occurred_at_ms"),
		schema.NewIndex(binding.renderer, "idx_praxis_service_management_security_owner", managementSecurityTable).Columns("tenant_id", "occurred_at_ms", "event_id"),
		schema.NewIndex(binding.renderer, "idx_praxis_service_management_rate_limit_updated", managementRateLimitTable).Columns("updated_at_ms"),
	} {
		statement, arguments, err := binding.profile.ApplyCreateIndex(builder).Build()
		if err != nil {
			return nil, err
		}
		if len(arguments) != 0 {
			return nil, errors.New("Service Identity index unexpectedly contains bind arguments")
		}
		statements = append(statements, statement)
	}
	return statements, nil
}

func (binding *SQLStore) RecordManagementSecurityEvent(ctx context.Context, event domain.ManagementSecurityEvent) error {
	if binding == nil || event.Validate() != nil {
		return domain.ErrInvalid
	}
	statement, arguments, err := query.NewInsertBuilder(binding.renderer, managementSecurityTable).
		Columns(
			"event_id", "tenant_id", "user_id", "authorization_revision", "endpoint_policy",
			"method", "reason", "origin_digest", "occurred_at_ms",
		).
		Values(
			event.EventID, event.TenantID, event.UserID, event.AuthorizationRevision, event.EndpointPolicy,
			string(event.Method), event.Reason, event.OriginDigest, event.OccurredAt.UTC().UnixMilli(),
		).
		Build()
	if err != nil {
		return err
	}
	_, err = binding.database.ExecContext(ctx, statement, arguments...)
	return err
}

func (binding *SQLStore) RegisterWorkloadKey(ctx context.Context, key domain.WorkloadKey, actorID, reason string, now time.Time) error {
	transaction, err := binding.profile.BeginWrite(ctx, binding.database)
	if err != nil {
		return err
	}
	defer transaction.Rollback(ctx)
	_, _, err = binding.registerWorkloadKey(ctx, transaction, key, actorID, reason, now)
	if err != nil {
		return err
	}
	return transaction.Commit(ctx)
}

func (binding *SQLStore) CreateManagedWorkloadKey(ctx context.Context, input handlers.CreateManagedWorkloadKeyInput) (domain.StoredWorkloadKey, bool, error) {
	transaction, err := binding.profile.BeginWrite(ctx, binding.database)
	if err != nil {
		return domain.StoredWorkloadKey{}, false, err
	}
	defer transaction.Rollback(ctx)
	requestHash, err := managementCreateRequestHash(input)
	if err != nil {
		return domain.StoredWorkloadKey{}, false, err
	}
	replay, err := binding.claimManagementOperation(ctx, transaction, managementOperation{
		TenantID: input.Key.TenantID, ActorID: input.ActorID, AuthorizationRevision: input.AuthorizationRevision, IdempotencyKey: input.IdempotencyKey,
		Kind: "workload_key.create", RequestHash: requestHash, ApplicationKey: input.Key.ApplicationKey,
		KeyID: input.Key.KeyID, Reason: input.Reason, OccurredAt: input.Now,
	})
	if err != nil {
		return domain.StoredWorkloadKey{}, false, err
	}
	var stored domain.StoredWorkloadKey
	if replay {
		stored, err = binding.loadStoredWorkloadKey(ctx, transaction, input.Key.TenantID, input.Key.ApplicationKey, input.Key.KeyID)
		if err == nil && (stored.Status != domain.WorkloadKeyActive || stored.Revision != 1) {
			err = domain.ErrConflict
		}
	} else {
		var source domain.StoredWorkloadKey
		source, err = binding.loadStoredWorkloadKeyLocked(ctx, transaction, input.Key.TenantID, input.Key.ApplicationKey, input.SourceKeyID)
		if errors.Is(err, sql.ErrNoRows) {
			err = domain.ErrNotFound
		}
		if err == nil && source.Status != domain.WorkloadKeyActive {
			err = domain.ErrForbidden
		}
		if err == nil {
			input.Key, err = domain.RotateWorkloadKey(source.Key, input.Key.KeyID, input.Key.PublicKey, input.Key.ExpiresAt, input.Now)
		}
		if err == nil {
			var created bool
			stored, created, err = binding.registerWorkloadKey(ctx, transaction, input.Key, input.ActorID, input.Reason, input.Now)
			if err == nil && !created {
				err = domain.ErrConflict
			}
		}
	}
	if err != nil {
		return domain.StoredWorkloadKey{}, false, err
	}
	if err := transaction.Commit(ctx); err != nil {
		return domain.StoredWorkloadKey{}, false, err
	}
	return stored, replay, nil
}

func (binding *SQLStore) registerWorkloadKey(ctx context.Context, transaction ormdriver.Transaction, key domain.WorkloadKey, actorID, reason string, now time.Time) (domain.StoredWorkloadKey, bool, error) {
	key = key.Normalize()
	permissions, err := json.Marshal(key.Permissions)
	if err != nil {
		return domain.StoredWorkloadKey{}, false, err
	}
	var expiresAt any
	if !key.ExpiresAt.IsZero() {
		expiresAt = key.ExpiresAt.UnixMilli()
	}
	insert := query.NewInsertBuilder(binding.renderer, workloadKeyTable).
		Columns("tenant_id", "application_key", "key_id", "subject_id", "public_key", "authorization_revision", "permissions_json", "status", "revision", "expires_at_ms", "created_at_ms", "updated_at_ms").
		Values(key.TenantID, key.ApplicationKey, key.KeyID, key.SubjectID, []byte(key.PublicKey), key.AuthorizationRevision, string(permissions), "active", int64(1), expiresAt, now.UnixMilli(), now.UnixMilli()).
		OnConflictDoNothing("tenant_id", "application_key", "key_id")
	statement, arguments, err := insert.Build()
	if err != nil {
		return domain.StoredWorkloadKey{}, false, err
	}
	result, err := transaction.ExecContext(ctx, statement, arguments...)
	if err != nil {
		return domain.StoredWorkloadKey{}, false, err
	}
	changed, err := result.RowsAffected()
	if err != nil {
		return domain.StoredWorkloadKey{}, false, err
	}
	if changed == 0 {
		existing, loadErr := binding.loadStoredWorkloadKey(ctx, transaction, key.TenantID, key.ApplicationKey, key.KeyID)
		if loadErr != nil {
			return domain.StoredWorkloadKey{}, false, loadErr
		}
		if existing.Status != domain.WorkloadKeyActive || existing.Revision != 1 || existing.Key.SubjectID != key.SubjectID || existing.Key.AuthorizationRevision != key.AuthorizationRevision ||
			!slices.Equal(existing.Key.PublicKey, key.PublicKey) || !slices.Equal(existing.Key.Permissions, key.Permissions) || !existing.Key.ExpiresAt.Equal(key.ExpiresAt) {
			return domain.StoredWorkloadKey{}, false, domain.ErrConflict
		}
		return existing, false, nil
	}
	if changed != 1 {
		return domain.StoredWorkloadKey{}, false, domain.ErrConflict
	}
	if err := binding.insertAudit(ctx, transaction, key.TenantID, key.ApplicationKey, key.KeyID, "service.workload_key_registered", actorID, reason, now); err != nil {
		return domain.StoredWorkloadKey{}, false, err
	}
	return domain.StoredWorkloadKey{Key: key, Status: domain.WorkloadKeyActive, Revision: 1, CreatedAt: now, UpdatedAt: now}.Normalize(), true, nil
}

func (binding *SQLStore) loadStoredWorkloadKey(ctx context.Context, transaction ormdriver.Transaction, tenantID, applicationKey, keyID string) (domain.StoredWorkloadKey, error) {
	return binding.loadStoredWorkloadKeyWithLock(ctx, transaction, tenantID, applicationKey, keyID, false)
}

func (binding *SQLStore) loadStoredWorkloadKeyLocked(ctx context.Context, transaction ormdriver.Transaction, tenantID, applicationKey, keyID string) (domain.StoredWorkloadKey, error) {
	return binding.loadStoredWorkloadKeyWithLock(ctx, transaction, tenantID, applicationKey, keyID, true)
}

func (binding *SQLStore) loadStoredWorkloadKeyWithLock(ctx context.Context, transaction ormdriver.Transaction, tenantID, applicationKey, keyID string, lock bool) (domain.StoredWorkloadKey, error) {
	selectBuilder := query.NewSelectBuilder(binding.renderer, workloadKeyTable).
		Columns("subject_id", "public_key", "authorization_revision", "permissions_json", "status", "revision", "expires_at_ms", "created_at_ms", "updated_at_ms").
		Where(query.And(query.Equal("tenant_id", tenantID), query.Equal("application_key", applicationKey), query.Equal("key_id", keyID)))
	if lock {
		var err error
		selectBuilder, err = binding.profile.ApplyClaimLock(selectBuilder, false)
		if err != nil {
			return domain.StoredWorkloadKey{}, err
		}
	}
	statement, arguments, err := selectBuilder.Build()
	if err != nil {
		return domain.StoredWorkloadKey{}, err
	}
	var subjectID, authorizationRevision, permissionsJSON, status string
	var publicKey []byte
	var expiresAt sql.NullInt64
	var resourceRevision, createdAt, updatedAt int64
	if err := transaction.QueryRowContext(ctx, statement, arguments...).Scan(&subjectID, &publicKey, &authorizationRevision, &permissionsJSON, &status, &resourceRevision, &expiresAt, &createdAt, &updatedAt); err != nil {
		return domain.StoredWorkloadKey{}, err
	}
	var permissions []domain.Permission
	if json.Unmarshal([]byte(permissionsJSON), &permissions) != nil {
		return domain.StoredWorkloadKey{}, errors.New("service workload permissions persistence is invalid")
	}
	key := domain.WorkloadKey{
		TenantID: tenantID, ApplicationKey: applicationKey, SubjectID: subjectID, KeyID: keyID,
		PublicKey: ed25519.PublicKey(publicKey), AuthorizationRevision: authorizationRevision, Permissions: permissions,
	}
	if expiresAt.Valid {
		key.ExpiresAt = time.UnixMilli(expiresAt.Int64).UTC()
	}
	return domain.StoredWorkloadKey{
		Key: key, Status: domain.WorkloadKeyStatus(status), Revision: resourceRevision,
		CreatedAt: time.UnixMilli(createdAt).UTC(), UpdatedAt: time.UnixMilli(updatedAt).UTC(),
	}.Normalize(), nil
}

const maxExchangeSerializationRetries = 4

func isRetryableSerializationError(err error) bool {
	if err == nil {
		return false
	}
	var sqlStateErr interface{ SQLState() string }
	if errors.As(err, &sqlStateErr) && sqlStateErr.SQLState() == "40001" {
		return true
	}
	msg := err.Error()
	return strings.Contains(msg, "SQLSTATE 40001") || strings.Contains(msg, "could not serialize access")
}

func (binding *SQLStore) AuthorizeAndConsumeExchange(ctx context.Context, attempt domain.ExchangeAttempt, now time.Time) (domain.WorkloadKey, error) {
	var lastErr error
	for try := 0; try < maxExchangeSerializationRetries; try++ {
		key, err := binding.authorizeAndConsumeExchangeOnce(ctx, attempt, now)
		if err == nil {
			return key, nil
		}
		if !isRetryableSerializationError(err) || try+1 >= maxExchangeSerializationRetries {
			return domain.WorkloadKey{}, err
		}
		lastErr = err
		backoff := time.Duration(try+1) * 15 * time.Millisecond
		select {
		case <-ctx.Done():
			return domain.WorkloadKey{}, ctx.Err()
		case <-time.After(backoff):
		}
	}
	return domain.WorkloadKey{}, lastErr
}

func (binding *SQLStore) authorizeAndConsumeExchangeOnce(ctx context.Context, attempt domain.ExchangeAttempt, now time.Time) (domain.WorkloadKey, error) {
	transaction, err := binding.profile.BeginWrite(ctx, binding.database)
	if err != nil {
		return domain.WorkloadKey{}, err
	}
	defer transaction.Rollback(ctx)
	key, err := binding.loadWorkloadKey(ctx, transaction, attempt.TenantID, attempt.ApplicationKey, attempt.KeyID, now)
	if err != nil {
		return domain.WorkloadKey{}, err
	}
	if attempt.Verify(key, now, (*Ed25519Signer)(nil).VerifyEd25519Signature) != nil {
		return domain.WorkloadKey{}, domain.ErrForbidden
	}
	cleanup, cleanupArguments, err := query.NewDeleteBuilder(binding.renderer, nonceTable).
		Where(query.LessThanOrEqual("expires_at_ms", now.UnixMilli())).Build()
	if err != nil {
		return domain.WorkloadKey{}, err
	}
	if _, err := transaction.ExecContext(ctx, cleanup, cleanupArguments...); err != nil {
		return domain.WorkloadKey{}, err
	}
	nonceHash := attempt.NonceHash()
	insert, insertArguments, err := query.NewInsertBuilder(binding.renderer, nonceTable).
		Columns("tenant_id", "application_key", "key_id", "nonce_hash", "issued_at_ms", "expires_at_ms").
		Values(attempt.TenantID, attempt.ApplicationKey, attempt.KeyID, hex.EncodeToString(nonceHash[:]), attempt.IssuedAt.UnixMilli(), now.Add(domain.MaxServiceTokenTTL).UnixMilli()).
		OnConflictDoNothing("tenant_id", "application_key", "key_id", "nonce_hash").
		Build()
	if err != nil {
		return domain.WorkloadKey{}, err
	}
	result, err := transaction.ExecContext(ctx, insert, insertArguments...)
	if err != nil {
		return domain.WorkloadKey{}, err
	}
	changed, err := result.RowsAffected()
	if err != nil {
		return domain.WorkloadKey{}, err
	}
	if changed != 1 {
		return domain.WorkloadKey{}, domain.ErrConflict
	}
	if err := binding.insertAudit(ctx, transaction, key.TenantID, key.ApplicationKey, key.KeyID, "service.token_exchanged", key.SubjectID, "workload key exchange", now); err != nil {
		return domain.WorkloadKey{}, err
	}
	if err := transaction.Commit(ctx); err != nil {
		return domain.WorkloadKey{}, err
	}
	return key, nil
}

func (binding *SQLStore) AuthorizeCurrentWorkload(ctx context.Context, principal domain.PrincipalClaims, now time.Time) error {
	if binding == nil || ctx == nil || principal.Validate(now) != nil {
		return domain.ErrForbidden
	}
	return binding.VerifyCurrentWorkloadGrant(ctx, principal.TenantID, principal.ApplicationKey, principal.KeyID,
		principal.AuthorizationRevision, principal.Audience, principal.Grants, now)
}

func (binding *SQLStore) VerifyCurrentWorkloadGrant(ctx context.Context, tenantID, applicationKey, keyID, revision, audience string, grants []domain.Grant, now time.Time) error {
	if binding == nil || ctx == nil || !domain.ValidIdentity(tenantID) || !domain.ValidIdentity(applicationKey) ||
		!domain.ValidIdentity(keyID) || !domain.ValidAuthorizationRevision(revision) || !domain.ValidIdentity(audience) || now.IsZero() {
		return domain.ErrForbidden
	}
	transaction, err := binding.profile.BeginWrite(ctx, binding.database)
	if err != nil {
		return err
	}
	defer transaction.Rollback(ctx)
	key, err := binding.loadWorkloadKey(ctx, transaction, tenantID, applicationKey, keyID, now)
	if err != nil {
		return err
	}
	if key.AuthorizationRevision != revision || !key.Authorizes(audience, grants) {
		return domain.ErrForbidden
	}
	return transaction.Commit(ctx)
}

func (binding *SQLStore) loadWorkloadKey(ctx context.Context, transaction ormdriver.Transaction, tenantID, applicationKey, keyID string, now time.Time) (domain.WorkloadKey, error) {
	selectBuilder := query.NewSelectBuilder(binding.renderer, workloadKeyTable).
		Columns("subject_id", "public_key", "authorization_revision", "permissions_json", "status", "expires_at_ms").
		Where(query.And(query.Equal("tenant_id", tenantID), query.Equal("application_key", applicationKey), query.Equal("key_id", keyID)))
	locked, err := binding.profile.ApplyClaimLock(selectBuilder, false)
	if err != nil {
		return domain.WorkloadKey{}, err
	}
	statement, arguments, err := locked.Build()
	if err != nil {
		return domain.WorkloadKey{}, err
	}
	var subjectID, revision, permissionsJSON, status string
	var publicKey []byte
	var expiresAt sql.NullInt64
	err = transaction.QueryRowContext(ctx, statement, arguments...).Scan(&subjectID, &publicKey, &revision, &permissionsJSON, &status, &expiresAt)
	if errors.Is(err, sql.ErrNoRows) {
		return domain.WorkloadKey{}, domain.ErrForbidden
	}
	if err != nil {
		return domain.WorkloadKey{}, err
	}
	if status != "active" {
		return domain.WorkloadKey{}, domain.ErrForbidden
	}
	var permissions []domain.Permission
	if json.Unmarshal([]byte(permissionsJSON), &permissions) != nil {
		return domain.WorkloadKey{}, errors.New("service workload permissions persistence is invalid")
	}
	key := domain.WorkloadKey{
		TenantID: tenantID, ApplicationKey: applicationKey, SubjectID: subjectID, KeyID: keyID,
		PublicKey: ed25519.PublicKey(publicKey), AuthorizationRevision: revision, Permissions: permissions,
	}
	if expiresAt.Valid {
		key.ExpiresAt = time.UnixMilli(expiresAt.Int64).UTC()
	}
	if key.Normalize().Validate(now) != nil {
		return domain.WorkloadKey{}, domain.ErrForbidden
	}
	return key.Normalize(), nil
}

func (binding *SQLStore) ListWorkloadKeys(ctx context.Context, scope handlers.ListWorkloadKeysQuery) ([]domain.StoredWorkloadKey, error) {
	predicates := []query.Predicate{query.Equal("tenant_id", scope.TenantID)}
	if scope.SubjectID != "" {
		predicates = append(predicates, query.Equal("subject_id", scope.SubjectID))
	}
	if !scope.After.Empty() {
		predicates = append(predicates, query.Or(
			query.GreaterThan("application_key", scope.After.ApplicationKey),
			query.And(query.Equal("application_key", scope.After.ApplicationKey), query.GreaterThan("key_id", scope.After.KeyID)),
		))
	}
	statement, arguments, err := query.NewSelectBuilder(binding.renderer, workloadKeyTable).
		Columns("application_key", "key_id", "subject_id", "public_key", "authorization_revision", "permissions_json", "status", "revision", "expires_at_ms", "created_at_ms", "updated_at_ms").
		Where(query.And(predicates...)).
		OrderBy(query.Ascending("application_key"), query.Ascending("key_id")).
		Limit(scope.Limit).
		Build()
	if err != nil {
		return nil, err
	}
	rows, err := binding.database.QueryContext(ctx, statement, arguments...)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	values := make([]domain.StoredWorkloadKey, 0, scope.Limit)
	for rows.Next() {
		var applicationKey, keyID, subjectID, authorizationRevision, permissionsJSON, status string
		var publicKey []byte
		var expiresAt sql.NullInt64
		var resourceRevision, createdAt, updatedAt int64
		if err := rows.Scan(&applicationKey, &keyID, &subjectID, &publicKey, &authorizationRevision, &permissionsJSON, &status, &resourceRevision, &expiresAt, &createdAt, &updatedAt); err != nil {
			return nil, err
		}
		var permissions []domain.Permission
		if json.Unmarshal([]byte(permissionsJSON), &permissions) != nil {
			return nil, errors.New("service workload permissions persistence is invalid")
		}
		key := domain.WorkloadKey{
			TenantID: scope.TenantID, ApplicationKey: applicationKey, SubjectID: subjectID, KeyID: keyID,
			PublicKey: ed25519.PublicKey(publicKey), AuthorizationRevision: authorizationRevision, Permissions: permissions,
		}
		if expiresAt.Valid {
			key.ExpiresAt = time.UnixMilli(expiresAt.Int64).UTC()
		}
		values = append(values, domain.StoredWorkloadKey{
			Key: key, Status: domain.WorkloadKeyStatus(status), Revision: resourceRevision,
			CreatedAt: time.UnixMilli(createdAt).UTC(), UpdatedAt: time.UnixMilli(updatedAt).UTC(),
		})
	}
	if err := rows.Err(); err != nil {
		return nil, err
	}
	return values, nil
}

func (binding *SQLStore) RevokeWorkloadKey(ctx context.Context, input handlers.RevokeWorkloadKeyInput) (domain.StoredWorkloadKey, bool, error) {
	transaction, err := binding.profile.BeginWrite(ctx, binding.database)
	if err != nil {
		return domain.StoredWorkloadKey{}, false, err
	}
	defer transaction.Rollback(ctx)
	requestHash, err := managementRevokeRequestHash(input)
	if err != nil {
		return domain.StoredWorkloadKey{}, false, err
	}
	replay, err := binding.claimManagementOperation(ctx, transaction, managementOperation{
		TenantID: input.TenantID, ActorID: input.ActorID, AuthorizationRevision: input.AuthorizationRevision, IdempotencyKey: input.IdempotencyKey,
		Kind: "workload_key.revoke", RequestHash: requestHash, ApplicationKey: input.ApplicationKey,
		KeyID: input.KeyID, Reason: input.Reason, OccurredAt: input.Now,
	})
	if err != nil {
		return domain.StoredWorkloadKey{}, false, err
	}
	if replay {
		stored, loadErr := binding.loadStoredWorkloadKey(ctx, transaction, input.TenantID, input.ApplicationKey, input.KeyID)
		if loadErr != nil {
			return domain.StoredWorkloadKey{}, false, loadErr
		}
		if stored.Status != domain.WorkloadKeyRevoked || stored.Revision != input.ExpectedRevision+1 {
			return domain.StoredWorkloadKey{}, false, domain.ErrConflict
		}
		if err := transaction.Commit(ctx); err != nil {
			return domain.StoredWorkloadKey{}, false, err
		}
		return stored, true, nil
	}
	statement, arguments, err := query.NewUpdateBuilder(binding.renderer, workloadKeyTable).
		Set("status", string(domain.WorkloadKeyRevoked)).
		Set("revision", input.ExpectedRevision+1).
		Set("updated_at_ms", input.Now.UTC().UnixMilli()).
		Where(query.And(
			query.Equal("tenant_id", input.TenantID), query.Equal("application_key", input.ApplicationKey), query.Equal("key_id", input.KeyID),
			query.Equal("status", string(domain.WorkloadKeyActive)), query.Equal("revision", input.ExpectedRevision),
		)).Build()
	if err != nil {
		return domain.StoredWorkloadKey{}, false, err
	}
	result, err := transaction.ExecContext(ctx, statement, arguments...)
	if err != nil {
		return domain.StoredWorkloadKey{}, false, err
	}
	changed, err := result.RowsAffected()
	if err != nil {
		return domain.StoredWorkloadKey{}, false, err
	}
	if changed == 0 {
		_, loadErr := binding.loadStoredWorkloadKey(ctx, transaction, input.TenantID, input.ApplicationKey, input.KeyID)
		if errors.Is(loadErr, sql.ErrNoRows) {
			return domain.StoredWorkloadKey{}, false, domain.ErrNotFound
		}
		if loadErr != nil {
			return domain.StoredWorkloadKey{}, false, loadErr
		}
		return domain.StoredWorkloadKey{}, false, domain.ErrConflict
	}
	if changed != 1 {
		return domain.StoredWorkloadKey{}, false, domain.ErrConflict
	}
	if err := binding.insertAudit(ctx, transaction, input.TenantID, input.ApplicationKey, input.KeyID, "service.workload_key_revoked", input.ActorID, input.Reason, input.Now); err != nil {
		return domain.StoredWorkloadKey{}, false, err
	}
	stored, err := binding.loadStoredWorkloadKey(ctx, transaction, input.TenantID, input.ApplicationKey, input.KeyID)
	if err != nil {
		return domain.StoredWorkloadKey{}, false, err
	}
	if err := transaction.Commit(ctx); err != nil {
		return domain.StoredWorkloadKey{}, false, err
	}
	return stored, false, nil
}

type managementOperation struct {
	TenantID              string
	ActorID               string
	AuthorizationRevision string
	IdempotencyKey        string
	Kind                  string
	RequestHash           string
	ApplicationKey        string
	KeyID                 string
	Reason                string
	OccurredAt            time.Time
}

func (binding *SQLStore) claimManagementOperation(ctx context.Context, transaction ormdriver.Transaction, operation managementOperation) (bool, error) {
	idempotencyDigest := sha256.Sum256([]byte("praxis-service-identity-management-idempotency-v1\x00" + operation.IdempotencyKey))
	idempotencyHash := hex.EncodeToString(idempotencyDigest[:])
	statement, arguments, err := query.NewInsertBuilder(binding.renderer, managementOperationTable).
		Columns("tenant_id", "actor_id", "authorization_revision", "idempotency_hash", "operation_kind", "request_hash", "application_key", "key_id", "operation_reason", "occurred_at_ms").
		Values(operation.TenantID, operation.ActorID, operation.AuthorizationRevision, idempotencyHash, operation.Kind, operation.RequestHash, operation.ApplicationKey, operation.KeyID, operation.Reason, operation.OccurredAt.UTC().UnixMilli()).
		OnConflictDoNothing("tenant_id", "actor_id", "idempotency_hash").
		Build()
	if err != nil {
		return false, err
	}
	result, err := transaction.ExecContext(ctx, statement, arguments...)
	if err != nil {
		return false, err
	}
	changed, err := result.RowsAffected()
	if err != nil {
		return false, err
	}
	if changed == 1 {
		return false, nil
	}
	if changed != 0 {
		return false, domain.ErrConflict
	}
	statement, arguments, err = query.NewSelectBuilder(binding.renderer, managementOperationTable).
		Columns("authorization_revision", "operation_kind", "request_hash", "application_key", "key_id").
		Where(query.And(
			query.Equal("tenant_id", operation.TenantID), query.Equal("actor_id", operation.ActorID), query.Equal("idempotency_hash", idempotencyHash),
		)).Build()
	if err != nil {
		return false, err
	}
	var authorizationRevision, kind, requestHash, applicationKey, keyID string
	if err := transaction.QueryRowContext(ctx, statement, arguments...).Scan(&authorizationRevision, &kind, &requestHash, &applicationKey, &keyID); err != nil {
		return false, err
	}
	if authorizationRevision != operation.AuthorizationRevision || kind != operation.Kind || requestHash != operation.RequestHash || applicationKey != operation.ApplicationKey || keyID != operation.KeyID {
		return false, domain.ErrConflict
	}
	return true, nil
}

func managementCreateRequestHash(input handlers.CreateManagedWorkloadKeyInput) (string, error) {
	type createDigest struct {
		TenantID              string `json:"tenant_id"`
		AuthorizationRevision string `json:"authorization_revision"`
		ApplicationKey        string `json:"application_key"`
		SourceKeyID           string `json:"source_key_id"`
		KeyID                 string `json:"key_id"`
		PublicKey             []byte `json:"public_key"`
		ExpiresAtMillis       *int64 `json:"expires_at_ms"`
		Reason                string `json:"reason"`
	}
	var expiresAtMillis *int64
	if !input.Key.ExpiresAt.IsZero() {
		value := input.Key.ExpiresAt.UTC().UnixMilli()
		expiresAtMillis = &value
	}
	return managementRequestHash(createDigest{
		TenantID: input.Key.TenantID, AuthorizationRevision: input.AuthorizationRevision, ApplicationKey: input.Key.ApplicationKey, SourceKeyID: input.SourceKeyID,
		KeyID: input.Key.KeyID, PublicKey: []byte(input.Key.PublicKey), ExpiresAtMillis: expiresAtMillis, Reason: input.Reason,
	})
}

func managementRevokeRequestHash(input handlers.RevokeWorkloadKeyInput) (string, error) {
	return managementRequestHash(struct {
		TenantID              string `json:"tenant_id"`
		AuthorizationRevision string `json:"authorization_revision"`
		ApplicationKey        string `json:"application_key"`
		KeyID                 string `json:"key_id"`
		Reason                string `json:"reason"`
		ExpectedRevision      int64  `json:"expected_revision"`
	}{TenantID: input.TenantID, AuthorizationRevision: input.AuthorizationRevision, ApplicationKey: input.ApplicationKey, KeyID: input.KeyID, Reason: input.Reason, ExpectedRevision: input.ExpectedRevision})
}

func managementRequestHash(value any) (string, error) {
	encoded, err := json.Marshal(value)
	if err != nil {
		return "", err
	}
	digest := sha256.Sum256(append([]byte("praxis-service-identity-management-request-v1\x00"), encoded...))
	return hex.EncodeToString(digest[:]), nil
}

func (binding *SQLStore) insertAudit(ctx context.Context, transaction sqlhost.Executor, tenantID, applicationKey, keyID, event, actorID, reason string, occurredAt time.Time) error {
	statement, arguments, err := query.NewInsertBuilder(binding.renderer, auditTable).
		Columns("tenant_id", "application_key", "key_id", "event", "actor_id", "operation_reason", "occurred_at_ms").
		Values(tenantID, applicationKey, keyID, event, actorID, reason, occurredAt.UTC().UnixMilli()).
		Build()
	if err != nil {
		return err
	}
	_, err = transaction.ExecContext(ctx, statement, arguments...)
	return err
}
