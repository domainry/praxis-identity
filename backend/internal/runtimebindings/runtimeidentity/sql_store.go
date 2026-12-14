package runtimeidentity

import (
	"context"
	"crypto/ed25519"
	"crypto/rand"
	"crypto/sha256"
	"crypto/subtle"
	"database/sql"
	"encoding/hex"
	"encoding/json"
	"errors"
	"reflect"
	"strings"
	"time"

	ormdialect "github.com/domainry/domainry-orm/dialect"
	ormdriver "github.com/domainry/domainry-orm/driver"
	"github.com/domainry/domainry-orm/query"
	"github.com/domainry/domainry-orm/schema"
	"github.com/domainry/domainry-orm/sqlhost"
	runtimeprincipal "github.com/domainry/praxis-identity-sdk/runtimeidentity"
	domain "github.com/domainry/praxis-identity/internal/domain/runtimeidentity"
)

const (
	bootstrapTable = "praxis_runtime_identity_bootstraps"
	principalTable = "praxis_runtime_identity_principals"
	auditTable     = "praxis_runtime_identity_audit_events"
	replayTable    = "praxis_runtime_identity_dpop_replays"
	sha256Size     = 32
)

type MigrationRegistrar interface {
	ApplyOwnedMigration(context.Context, string, uint, string, string, func(context.Context) error) error
}

type SQLStore struct {
	database *sql.DB
	profile  ormdriver.Profile
	renderer ormdialect.Renderer
}

func (*SQLStore) NewRandomBytes(size int) ([]byte, error) {
	if size <= 0 {
		return nil, domain.ErrInvalid
	}
	value := make([]byte, size)
	if _, err := rand.Read(value); err != nil {
		return nil, err
	}
	return value, nil
}

func (*SQLStore) VerifyEd25519Signature(publicKey, payload, signature []byte) bool {
	if len(publicKey) != ed25519.PublicKeySize || len(signature) != ed25519.SignatureSize {
		return false
	}
	return ed25519.Verify(ed25519.PublicKey(publicKey), payload, signature)
}

func NewSQLStore(database *sql.DB, profile ormdriver.Profile, renderer ormdialect.Renderer) (*SQLStore, error) {
	if database == nil || profile == nil || renderer.Name() != profile.Name() {
		return nil, errors.New("Runtime Identity SQL binding configuration is invalid")
	}
	return &SQLStore{database: database, profile: profile, renderer: renderer}, nil
}

func (binding *SQLStore) Prepare(ctx context.Context, migrations MigrationRegistrar) error {
	if binding == nil || migrations == nil {
		return errors.New("Runtime Identity migration registrar is required")
	}
	statements, err := binding.baselineStatements()
	if err != nil {
		return err
	}
	digest := sha256.Sum256([]byte(strings.Join(statements, "\x00")))
	return migrations.ApplyOwnedMigration(ctx, "praxis_runtime_identity", 1, "baseline", hex.EncodeToString(digest[:]), func(ctx context.Context) error {
		for _, statement := range statements {
			if _, err := binding.database.ExecContext(ctx, statement); err != nil {
				return err
			}
		}
		return nil
	})
}

func (binding *SQLStore) Ping(ctx context.Context) error {
	return binding.database.PingContext(ctx)
}

func (binding *SQLStore) baselineStatements() ([]string, error) {
	builders := []*schema.TableBuilder{
		schema.NewTable(binding.renderer, bootstrapTable).IfNotExists().Columns(
			schema.Column("sequence", schema.BigInt()).NotNull().AutoIncrement(),
			schema.Column("bootstrap_id", schema.TextKey(191)).NotNull(),
			schema.Column("secret_hash", schema.Binary()).NotNull(),
			schema.Column("tenant_id", schema.TextKey(191)).NotNull(),
			schema.Column("user_id", schema.TextKey(191)).NotNull(),
			schema.Column("runtime_id", schema.TextKey(191)).NotNull(),
			schema.Column("execution_profile", schema.TextKey(191)).NotNull(),
			schema.Column("node_id", schema.TextKey(191)).NotNull(),
			schema.Column("image_digest", schema.TextKey(191)).NotNull(),
			schema.Column("fencing_token", schema.TextKey(191)).NotNull(),
			schema.Column("audience", schema.TextKey(191)).NotNull(),
			schema.Column("authorization_json", schema.JSONText()).NotNull(),
			schema.Column("created_by", schema.TextKey(191)).NotNull(),
			schema.Column("created_at_ms", schema.BigInt()).NotNull(),
			schema.Column("expires_at_ms", schema.BigInt()).NotNull(),
			schema.Column("consumed_at_ms", schema.BigInt()),
			schema.Column("runtime_public_key", schema.Binary()),
			schema.Column("public_key_thumbprint", schema.TextKey(191)),
		).PrimaryKey("sequence").Unique("bootstrap_id"),
		schema.NewTable(binding.renderer, principalTable).IfNotExists().Columns(
			schema.Column("tenant_id", schema.TextKey(191)).NotNull(),
			schema.Column("runtime_id", schema.TextKey(191)).NotNull(),
			schema.Column("execution_profile", schema.TextKey(191)).NotNull(),
			schema.Column("user_id", schema.TextKey(191)).NotNull(),
			schema.Column("node_id", schema.TextKey(191)).NotNull(),
			schema.Column("image_digest", schema.TextKey(191)).NotNull(),
			schema.Column("fencing_token", schema.TextKey(191)).NotNull(),
			schema.Column("audience", schema.TextKey(191)).NotNull(),
			schema.Column("authorization_json", schema.JSONText()).NotNull(),
			schema.Column("runtime_public_key", schema.Binary()).NotNull(),
			schema.Column("public_key_thumbprint", schema.TextKey(191)).NotNull(),
			schema.Column("latest_bootstrap_sequence", schema.BigInt()).NotNull(),
			schema.Column("activated_at_ms", schema.BigInt()).NotNull(),
			schema.Column("revoked_at_ms", schema.BigInt()),
		).PrimaryKey("tenant_id", "runtime_id"),
		schema.NewTable(binding.renderer, auditTable).IfNotExists().Columns(
			schema.Column("event_id", schema.BigInt()).NotNull().AutoIncrement(),
			schema.Column("tenant_id", schema.TextKey(191)).NotNull(),
			schema.Column("runtime_id", schema.TextKey(191)).NotNull(),
			schema.Column("event", schema.TextKey(191)).NotNull(),
			schema.Column("outcome", schema.TextKey(32)).NotNull(),
			schema.Column("actor_id", schema.TextKey(191)).NotNull(),
			schema.Column("resource_kind", schema.TextKey(64)).NotNull(),
			schema.Column("resource_digest", schema.TextKey(64)).NotNull(),
			schema.Column("audience", schema.TextKey(191)).NotNull(),
			schema.Column("capability", schema.TextKey(191)).NotNull(),
			schema.Column("purpose", schema.TextKey(191)).NotNull(),
			schema.Column("reason", schema.TextKey(191)).NotNull(),
			schema.Column("occurred_at_ms", schema.BigInt()).NotNull(),
		).PrimaryKey("event_id"),
		schema.NewTable(binding.renderer, replayTable).IfNotExists().Columns(
			schema.Column("replay_key", schema.TextKey(191)).NotNull(),
			schema.Column("expires_at_ms", schema.BigInt()).NotNull(),
		).PrimaryKey("replay_key"),
	}
	statements := make([]string, 0, len(builders)+2)
	for _, builder := range builders {
		statement, arguments, err := builder.Build()
		if err != nil {
			return nil, err
		}
		if len(arguments) != 0 {
			return nil, errors.New("Runtime Identity schema unexpectedly contains bind arguments")
		}
		statements = append(statements, statement)
	}
	for _, builder := range []*schema.IndexBuilder{
		schema.NewIndex(binding.renderer, "idx_praxis_runtime_bootstraps_owner", bootstrapTable).Columns("tenant_id", "runtime_id", "sequence"),
		schema.NewIndex(binding.renderer, "idx_praxis_runtime_audit_owner", auditTable).Columns("tenant_id", "runtime_id", "event_id"),
	} {
		statement, arguments, err := binding.profile.ApplyCreateIndex(builder).Build()
		if err != nil {
			return nil, err
		}
		if len(arguments) != 0 {
			return nil, errors.New("Runtime Identity index unexpectedly contains bind arguments")
		}
		statements = append(statements, statement)
	}
	return statements, nil
}

var _ runtimeprincipal.ReplayStore = (*SQLStore)(nil)

func (binding *SQLStore) Consume(ctx context.Context, key string, now, expiresAt time.Time) (bool, error) {
	now = now.UTC()
	expiresAt = expiresAt.UTC()
	if binding == nil || ctx == nil || key == "" || len(key) > 256 || !expiresAt.After(now) {
		return false, errors.New("Runtime DPoP replay input is invalid")
	}
	replayDigest := sha256.Sum256([]byte(key))
	key = hex.EncodeToString(replayDigest[:])
	transaction, err := binding.profile.BeginWrite(ctx, binding.database)
	if err != nil {
		return false, err
	}
	defer transaction.Rollback(ctx)
	cleanup, cleanupArguments, err := query.NewDeleteBuilder(binding.renderer, replayTable).
		Where(query.LessThanOrEqual("expires_at_ms", millis(now))).Build()
	if err != nil {
		return false, err
	}
	if _, err := transaction.ExecContext(ctx, cleanup, cleanupArguments...); err != nil {
		return false, err
	}
	insert, insertArguments, err := query.NewInsertBuilder(binding.renderer, replayTable).
		Columns("replay_key", "expires_at_ms").Values(key, millis(expiresAt)).
		OnConflictDoNothing("replay_key").Build()
	if err != nil {
		return false, err
	}
	result, err := transaction.ExecContext(ctx, insert, insertArguments...)
	if err != nil {
		return false, err
	}
	changed, err := result.RowsAffected()
	if err != nil {
		return false, err
	}
	if changed != 1 {
		return false, nil
	}
	if err := transaction.Commit(ctx); err != nil {
		return false, err
	}
	return true, nil
}

func (binding *SQLStore) CreateBootstrap(ctx context.Context, value domain.Bootstrap) (domain.Bootstrap, error) {
	authorization, err := json.Marshal(value.Spec.Authorization.Normalize())
	if err != nil {
		return domain.Bootstrap{}, err
	}
	transaction, err := binding.profile.BeginWrite(ctx, binding.database)
	if err != nil {
		return domain.Bootstrap{}, err
	}
	defer transaction.Rollback(ctx)
	insert := query.NewInsertBuilder(binding.renderer, bootstrapTable).
		Columns("bootstrap_id", "secret_hash", "tenant_id", "user_id", "runtime_id", "execution_profile", "node_id", "image_digest", "fencing_token", "audience", "authorization_json", "created_by", "created_at_ms", "expires_at_ms").
		Values(value.BootstrapID, value.SecretHash[:], value.Spec.TenantID, value.Spec.UserID, value.Spec.RuntimeID, value.Spec.ExecutionProfile,
			value.Spec.NodeID, value.Spec.ImageDigest, value.Spec.FencingToken, value.Spec.Audience, string(authorization), value.CreatedBy, millis(value.CreatedAt), millis(value.Spec.ExpiresAt))
	if binding.profile.Capabilities().Returning {
		insert, err = binding.profile.ApplyReturning(insert, "sequence")
		if err != nil {
			return domain.Bootstrap{}, err
		}
		statement, arguments, err := insert.Build()
		if err != nil {
			return domain.Bootstrap{}, err
		}
		if err := transaction.QueryRowContext(ctx, statement, arguments...).Scan(&value.Sequence); err != nil {
			return domain.Bootstrap{}, binding.classifyConflict(err)
		}
	} else {
		statement, arguments, err := insert.Build()
		if err != nil {
			return domain.Bootstrap{}, err
		}
		result, err := transaction.ExecContext(ctx, statement, arguments...)
		if err != nil {
			return domain.Bootstrap{}, binding.classifyConflict(err)
		}
		value.Sequence, err = result.LastInsertId()
		if err != nil {
			return domain.Bootstrap{}, err
		}
	}
	if err := binding.insertAudit(ctx, transaction, domain.SecurityEvent{
		TenantID: value.Spec.TenantID, RuntimeID: value.Spec.RuntimeID,
		Event: domain.SecurityEventBootstrapIssued, Outcome: domain.SecurityEventSucceeded,
		ActorID: value.CreatedBy, ResourceKind: domain.SecurityResourceBootstrap,
		ResourceDigest: domain.SecurityResourceDigest(domain.SecurityResourceBootstrap, value.BootstrapID),
		Audience:       value.Spec.Audience, Reason: domain.SecurityReasonCompleted, OccurredAt: value.CreatedAt,
	}); err != nil {
		return domain.Bootstrap{}, err
	}
	if err := transaction.Commit(ctx); err != nil {
		return domain.Bootstrap{}, err
	}
	return value, nil
}

func (binding *SQLStore) ExchangeBootstrap(ctx context.Context, exchange domain.BootstrapExchange, thumbprint string) (domain.Bootstrap, bool, error) {
	exchange.Now = fromMillis(millis(exchange.Now))
	transaction, err := binding.profile.BeginWrite(ctx, binding.database)
	if err != nil {
		return domain.Bootstrap{}, false, err
	}
	defer transaction.Rollback(ctx)
	value, err := binding.loadBootstrap(ctx, transaction, exchange.BootstrapID, true)
	if err != nil {
		return domain.Bootstrap{}, false, err
	}
	if subtle.ConstantTimeCompare(value.SecretHash[:], exchange.SecretHash[:]) != 1 {
		return domain.Bootstrap{}, false, domain.ErrForbidden
	}
	if value.Consumed() {
		if subtle.ConstantTimeCompare(value.RuntimePublicKey, exchange.PublicKey) != 1 || value.PublicKeyThumbprint != thumbprint {
			return domain.Bootstrap{}, false, domain.ErrConflict
		}
		return value, true, nil
	}
	if !exchange.Now.Before(value.Spec.ExpiresAt) {
		return domain.Bootstrap{}, false, domain.ErrForbidden
	}
	latestSequence, principalUserID, principalExecutionProfile, principalExists, err := binding.currentPrincipalIdentity(ctx, transaction, value.Spec.TenantID, value.Spec.RuntimeID)
	if err != nil {
		return domain.Bootstrap{}, false, err
	}
	if latestSequence > value.Sequence || principalExists && (principalUserID != value.Spec.UserID || principalExecutionProfile != value.Spec.ExecutionProfile) {
		return domain.Bootstrap{}, false, domain.ErrConflict
	}
	update := query.NewUpdateBuilder(binding.renderer, bootstrapTable).
		Set("consumed_at_ms", millis(exchange.Now)).
		Set("runtime_public_key", []byte(exchange.PublicKey)).
		Set("public_key_thumbprint", thumbprint).
		Where(query.And(query.Equal("bootstrap_id", value.BootstrapID), query.IsNull("consumed_at_ms")))
	statement, arguments, err := update.Build()
	if err != nil {
		return domain.Bootstrap{}, false, err
	}
	changed, err := transaction.ExecContext(ctx, statement, arguments...)
	if err != nil {
		return domain.Bootstrap{}, false, err
	}
	rows, err := changed.RowsAffected()
	if err != nil || rows != 1 {
		return domain.Bootstrap{}, false, domain.ErrConflict
	}
	authorization, err := json.Marshal(value.Spec.Authorization.Normalize())
	if err != nil {
		return domain.Bootstrap{}, false, err
	}
	if principalExists {
		update := query.NewUpdateBuilder(binding.renderer, principalTable).
			Set("node_id", value.Spec.NodeID).
			Set("image_digest", value.Spec.ImageDigest).
			Set("fencing_token", value.Spec.FencingToken).
			Set("audience", value.Spec.Audience).
			Set("authorization_json", string(authorization)).
			Set("runtime_public_key", []byte(exchange.PublicKey)).
			Set("public_key_thumbprint", thumbprint).
			Set("latest_bootstrap_sequence", value.Sequence).
			Set("activated_at_ms", millis(exchange.Now)).
			Set("revoked_at_ms", nil).
			Where(query.And(query.Equal("tenant_id", value.Spec.TenantID), query.Equal("runtime_id", value.Spec.RuntimeID), query.LessThanOrEqual("latest_bootstrap_sequence", value.Sequence)))
		statement, arguments, err = update.Build()
	} else {
		statement, arguments, err = query.NewInsertBuilder(binding.renderer, principalTable).
			Columns("tenant_id", "runtime_id", "execution_profile", "user_id", "node_id", "image_digest", "fencing_token", "audience", "authorization_json", "runtime_public_key", "public_key_thumbprint", "latest_bootstrap_sequence", "activated_at_ms", "revoked_at_ms").
			Values(value.Spec.TenantID, value.Spec.RuntimeID, value.Spec.ExecutionProfile, value.Spec.UserID, value.Spec.NodeID, value.Spec.ImageDigest, value.Spec.FencingToken,
				value.Spec.Audience, string(authorization), []byte(exchange.PublicKey), thumbprint, value.Sequence, millis(exchange.Now), nil).
			Build()
	}
	if err != nil {
		return domain.Bootstrap{}, false, err
	}
	result, err := transaction.ExecContext(ctx, statement, arguments...)
	if err != nil {
		return domain.Bootstrap{}, false, binding.classifyConflict(err)
	}
	rows, err = result.RowsAffected()
	if err != nil || rows != 1 {
		return domain.Bootstrap{}, false, domain.ErrConflict
	}
	if err := binding.insertAudit(ctx, transaction, domain.SecurityEvent{
		TenantID: value.Spec.TenantID, RuntimeID: value.Spec.RuntimeID,
		Event: domain.SecurityEventBootstrapExchanged, Outcome: domain.SecurityEventSucceeded,
		ActorID: "runtime:" + value.Spec.RuntimeID, ResourceKind: domain.SecurityResourceBootstrap,
		ResourceDigest: domain.SecurityResourceDigest(domain.SecurityResourceBootstrap, value.BootstrapID),
		Audience:       value.Spec.Audience, Reason: domain.SecurityReasonCompleted, OccurredAt: exchange.Now,
	}); err != nil {
		return domain.Bootstrap{}, false, err
	}
	if err := transaction.Commit(ctx); err != nil {
		return domain.Bootstrap{}, false, err
	}
	value.ConsumedAt = exchange.Now
	value.RuntimePublicKey = append(ed25519.PublicKey(nil), exchange.PublicKey...)
	value.PublicKeyThumbprint = thumbprint
	return value, false, nil
}

func (binding *SQLStore) PrincipalActive(ctx context.Context, claims domain.PrincipalClaims) (bool, error) {
	statement, arguments, err := query.NewSelectBuilder(binding.renderer, principalTable).
		Columns("user_id", "execution_profile", "node_id", "image_digest", "fencing_token", "audience", "authorization_json", "runtime_public_key", "public_key_thumbprint", "revoked_at_ms").
		Where(query.And(query.Equal("tenant_id", claims.TenantID), query.Equal("runtime_id", claims.RuntimeID))).
		Build()
	if err != nil {
		return false, err
	}
	var userID, executionProfile, nodeID, imageDigest, fencingToken, audience, authorizationJSON, thumbprint string
	var publicKey []byte
	var revokedAt sql.NullInt64
	err = binding.database.QueryRowContext(ctx, statement, arguments...).Scan(
		&userID, &executionProfile, &nodeID, &imageDigest, &fencingToken, &audience, &authorizationJSON, &publicKey, &thumbprint, &revokedAt)
	if errors.Is(err, sql.ErrNoRows) {
		return false, nil
	}
	if err != nil {
		return false, err
	}
	var authorization domain.AuthorizationSnapshot
	if json.Unmarshal([]byte(authorizationJSON), &authorization) != nil || authorization.Normalize().Validate() != nil {
		return false, errors.New("runtime principal persistence is invalid")
	}
	fencingRevision, fencingRevisionErr := domain.FencingRevision(fencingToken)
	if fencingRevisionErr != nil || revokedAt.Valid || userID != claims.UserID || executionProfile != claims.ExecutionProfile || nodeID != claims.NodeID || imageDigest != claims.ImageDigest ||
		fencingRevision != claims.FencingRevision || audience != claims.Audience || thumbprint != claims.PublicKeyThumbprint ||
		!reflect.DeepEqual(authorization.Normalize(), claims.Authorization.Normalize()) {
		return false, nil
	}
	decodedThumbprint, err := domain.PublicKeyThumbprint(ed25519.PublicKey(publicKey))
	return err == nil && decodedThumbprint == thumbprint, nil
}

func (binding *SQLStore) RevokePrincipal(ctx context.Context, tenantID, runtimeID, fencingToken, actorID string, now time.Time) error {
	transaction, err := binding.profile.BeginWrite(ctx, binding.database)
	if err != nil {
		return err
	}
	defer transaction.Rollback(ctx)
	update := query.NewUpdateBuilder(binding.renderer, principalTable).
		Set("revoked_at_ms", millis(now)).
		Where(query.And(query.Equal("tenant_id", tenantID), query.Equal("runtime_id", runtimeID), query.Equal("fencing_token", fencingToken), query.IsNull("revoked_at_ms")))
	statement, arguments, err := update.Build()
	if err != nil {
		return err
	}
	result, err := transaction.ExecContext(ctx, statement, arguments...)
	if err != nil {
		return err
	}
	changed, err := result.RowsAffected()
	if err != nil {
		return err
	}
	if changed != 1 {
		lookup, lookupArguments, buildErr := query.NewSelectBuilder(binding.renderer, principalTable).
			Columns("runtime_id").
			Where(query.And(query.Equal("tenant_id", tenantID), query.Equal("runtime_id", runtimeID))).
			Build()
		if buildErr != nil {
			return buildErr
		}
		var found string
		lookupErr := transaction.QueryRowContext(ctx, lookup, lookupArguments...).Scan(&found)
		if errors.Is(lookupErr, sql.ErrNoRows) {
			return domain.ErrNotFound
		}
		if lookupErr != nil {
			return lookupErr
		}
		return domain.ErrConflict
	}
	if err := binding.insertAudit(ctx, transaction, domain.SecurityEvent{
		TenantID: tenantID, RuntimeID: runtimeID,
		Event: domain.SecurityEventPrincipalRevoked, Outcome: domain.SecurityEventSucceeded,
		ActorID: actorID, ResourceKind: domain.SecurityResourcePrincipal,
		ResourceDigest: domain.SecurityResourceDigest(domain.SecurityResourcePrincipal, runtimeID),
		Reason:         domain.SecurityReasonCompleted, OccurredAt: now,
	}); err != nil {
		return err
	}
	return transaction.Commit(ctx)
}

func (binding *SQLStore) currentPrincipalIdentity(ctx context.Context, transaction ormdriver.Transaction, tenantID, runtimeID string) (int64, string, string, bool, error) {
	selectBuilder := query.NewSelectBuilder(binding.renderer, principalTable).
		Columns("latest_bootstrap_sequence", "user_id", "execution_profile").
		Where(query.And(query.Equal("tenant_id", tenantID), query.Equal("runtime_id", runtimeID)))
	locked, err := binding.profile.ApplyClaimLock(selectBuilder, false)
	if err != nil {
		return 0, "", "", false, err
	}
	statement, arguments, err := locked.Build()
	if err != nil {
		return 0, "", "", false, err
	}
	var sequence int64
	var userID, executionProfile string
	err = transaction.QueryRowContext(ctx, statement, arguments...).Scan(&sequence, &userID, &executionProfile)
	if errors.Is(err, sql.ErrNoRows) {
		return 0, "", "", false, nil
	}
	return sequence, userID, executionProfile, err == nil, err
}

func (binding *SQLStore) loadBootstrap(ctx context.Context, transaction ormdriver.Transaction, bootstrapID string, lock bool) (domain.Bootstrap, error) {
	selectBuilder := query.NewSelectBuilder(binding.renderer, bootstrapTable).
		Columns("sequence", "bootstrap_id", "secret_hash", "tenant_id", "user_id", "runtime_id", "execution_profile", "node_id", "image_digest", "fencing_token", "audience", "authorization_json", "created_by", "created_at_ms", "expires_at_ms", "consumed_at_ms", "runtime_public_key", "public_key_thumbprint").
		Where(query.Equal("bootstrap_id", bootstrapID))
	if lock {
		var err error
		selectBuilder, err = binding.profile.ApplyClaimLock(selectBuilder, false)
		if err != nil {
			return domain.Bootstrap{}, err
		}
	}
	statement, arguments, err := selectBuilder.Build()
	if err != nil {
		return domain.Bootstrap{}, err
	}
	var value domain.Bootstrap
	var secretHash, publicKey []byte
	var authorizationJSON string
	var createdAt, expiresAt int64
	var consumedAt sql.NullInt64
	var thumbprint sql.NullString
	err = transaction.QueryRowContext(ctx, statement, arguments...).Scan(
		&value.Sequence, &value.BootstrapID, &secretHash, &value.Spec.TenantID, &value.Spec.UserID, &value.Spec.RuntimeID,
		&value.Spec.ExecutionProfile, &value.Spec.NodeID, &value.Spec.ImageDigest, &value.Spec.FencingToken, &value.Spec.Audience, &authorizationJSON,
		&value.CreatedBy, &createdAt, &expiresAt, &consumedAt, &publicKey, &thumbprint)
	if errors.Is(err, sql.ErrNoRows) {
		return domain.Bootstrap{}, domain.ErrNotFound
	}
	if err != nil {
		return domain.Bootstrap{}, err
	}
	if len(secretHash) != sha256Size || json.Unmarshal([]byte(authorizationJSON), &value.Spec.Authorization) != nil ||
		value.Spec.Authorization.Normalize().Validate() != nil {
		return domain.Bootstrap{}, errors.New("runtime bootstrap persistence is invalid")
	}
	copy(value.SecretHash[:], secretHash)
	value.CreatedAt, value.Spec.ExpiresAt = fromMillis(createdAt), fromMillis(expiresAt)
	if consumedAt.Valid {
		value.ConsumedAt = fromMillis(consumedAt.Int64)
		value.RuntimePublicKey = append(ed25519.PublicKey(nil), publicKey...)
		value.PublicKeyThumbprint = thumbprint.String
	}
	return value, nil
}

func (binding *SQLStore) RecordRuntimeSecurityEvent(ctx context.Context, event domain.SecurityEvent) error {
	if binding == nil || ctx == nil {
		return domain.ErrInvalid
	}
	return binding.insertAudit(ctx, binding.database, event)
}

func (binding *SQLStore) insertAudit(ctx context.Context, transaction sqlhost.Executor, event domain.SecurityEvent) error {
	event = event.Normalize()
	if event.Validate() != nil {
		return domain.ErrInvalid
	}
	statement, arguments, err := query.NewInsertBuilder(binding.renderer, auditTable).
		Columns(
			"tenant_id", "runtime_id", "event", "outcome", "actor_id", "resource_kind", "resource_digest",
			"audience", "capability", "purpose", "reason", "occurred_at_ms",
		).
		Values(
			event.TenantID, event.RuntimeID, string(event.Event), string(event.Outcome), event.ActorID,
			string(event.ResourceKind), event.ResourceDigest, event.Audience, event.Capability, event.Purpose,
			event.Reason, millis(event.OccurredAt),
		).
		Build()
	if err != nil {
		return err
	}
	result, err := transaction.ExecContext(ctx, statement, arguments...)
	if err != nil {
		return err
	}
	rows, err := result.RowsAffected()
	if err != nil || rows != 1 {
		return errors.New("Runtime Identity security audit was not persisted")
	}
	return nil
}

func (binding *SQLStore) classifyConflict(err error) error {
	if binding.profile.ClassifyError(err) == ormdriver.ErrorConflict || binding.profile.ClassifyError(err) == ormdriver.ErrorConstraintViolation {
		return domain.ErrConflict
	}
	return err
}

func millis(value time.Time) int64 {
	return value.UTC().UnixMilli()
}

func fromMillis(value int64) time.Time {
	return time.UnixMilli(value).UTC()
}
