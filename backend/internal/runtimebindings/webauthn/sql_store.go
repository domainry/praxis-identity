package webauthn

import (
	"context"
	"crypto/rand"
	"crypto/sha256"
	"database/sql"
	"encoding/base64"
	"encoding/hex"
	"errors"
	"strings"
	"time"

	ormdialect "github.com/domainry/domainry-orm/dialect"
	ormdriver "github.com/domainry/domainry-orm/driver"
	"github.com/domainry/domainry-orm/query"
	"github.com/domainry/domainry-orm/schema"
	domain "github.com/domainry/praxis-identity/internal/domain/webauthn"
	"github.com/domainry/praxis-identity/internal/runtimebindings/webauthn/ceremony"
)

const (
	challengeTable  = "praxis_webauthn_challenges"
	credentialTable = "praxis_webauthn_credentials"
	auditTable      = "praxis_webauthn_audit_events"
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
		return nil, errors.New("WebAuthn SQL binding configuration is invalid")
	}
	return &SQLStore{database: database, profile: profile, renderer: renderer}, nil
}

func (*SQLStore) VerifyRegistration(rp domain.RelyingPartyConfig, input domain.RegistrationVerificationInput) (domain.VerifiedRegistration, error) {
	return ceremony.VerifyRegistration(rp, input)
}

func (*SQLStore) VerifyAssertion(rp domain.RelyingPartyConfig, credential domain.Credential, input domain.AssertionVerificationInput) (domain.VerifiedAssertion, error) {
	return ceremony.VerifyAssertion(rp, credential, input)
}

func (store *SQLStore) Prepare(ctx context.Context, migrations MigrationRegistrar) error {
	if store == nil || migrations == nil {
		return errors.New("WebAuthn migration registrar is required")
	}
	statements, err := store.baselineStatements()
	if err != nil {
		return err
	}
	digest := sha256.Sum256([]byte(strings.Join(statements, "\x00")))
	return migrations.ApplyOwnedMigration(ctx, "praxis_webauthn", 1, "baseline", hex.EncodeToString(digest[:]), func(ctx context.Context) error {
		for _, statement := range statements {
			if _, err := store.database.ExecContext(ctx, statement); err != nil {
				return err
			}
		}
		return nil
	})
}

func (store *SQLStore) baselineStatements() ([]string, error) {
	builders := []*schema.TableBuilder{
		schema.NewTable(store.renderer, challengeTable).IfNotExists().Columns(
			schema.Column("challenge_id", schema.TextKey(191)).NotNull(),
			schema.Column("challenge_digest", schema.TextKey(64)).NotNull(),
			schema.Column("tenant_id", schema.TextKey(191)).NotNull(),
			schema.Column("user_id", schema.TextKey(191)).NotNull(),
			schema.Column("ceremony", schema.TextKey(32)).NotNull(),
			schema.Column("purpose", schema.TextKey(32)).NotNull(),
			schema.Column("require_uv", schema.Boolean()).NotNull(),
			schema.Column("created_at_ms", schema.BigInt()).NotNull(),
			schema.Column("expires_at_ms", schema.BigInt()).NotNull(),
			schema.Column("consumed_at_ms", schema.BigInt()),
		).PrimaryKey("challenge_id").Unique("challenge_digest"),
		schema.NewTable(store.renderer, credentialTable).IfNotExists().Columns(
			schema.Column("credential_id_hash", schema.TextKey(64)).NotNull(),
			schema.Column("credential_id", schema.Binary()).NotNull(),
			schema.Column("tenant_id", schema.TextKey(191)).NotNull(),
			schema.Column("user_id", schema.TextKey(191)).NotNull(),
			schema.Column("purpose", schema.TextKey(32)).NotNull(),
			schema.Column("label", schema.TextKey(191)).NotNull(),
			schema.Column("cose_algorithm", schema.BigInt()).NotNull(),
			schema.Column("cose_public_key", schema.Binary()).NotNull(),
			schema.Column("aaguid", schema.TextKey(64)).NotNull(),
			schema.Column("sign_count", schema.BigInt()).NotNull(),
			schema.Column("backup_eligible", schema.Boolean()).NotNull(),
			schema.Column("backup_state", schema.Boolean()).NotNull(),
			schema.Column("status", schema.TextKey(32)).NotNull(),
			schema.Column("created_at_ms", schema.BigInt()).NotNull(),
			schema.Column("last_used_at_ms", schema.BigInt()),
			schema.Column("revoked_at_ms", schema.BigInt()),
		).PrimaryKey("credential_id_hash"),
		schema.NewTable(store.renderer, auditTable).IfNotExists().Columns(
			schema.Column("event_id", schema.BigInt()).NotNull().AutoIncrement(),
			schema.Column("tenant_id", schema.TextKey(191)).NotNull(),
			schema.Column("user_id", schema.TextKey(191)).NotNull(),
			schema.Column("credential_id_hash", schema.TextKey(64)).NotNull(),
			schema.Column("event_type", schema.TextKey(96)).NotNull(),
			schema.Column("outcome", schema.TextKey(32)).NotNull(),
			schema.Column("reason", schema.TextKey(128)).NotNull(),
			schema.Column("occurred_at_ms", schema.BigInt()).NotNull(),
		).PrimaryKey("event_id"),
	}
	statements := make([]string, 0, len(builders)+3)
	for _, builder := range builders {
		stmt, _, err := builder.Build()
		if err != nil {
			return nil, err
		}
		statements = append(statements, stmt)
	}
	indexes := []*schema.IndexBuilder{
		store.profile.ApplyCreateIndex(schema.NewIndex(store.renderer, "idx_praxis_webauthn_challenges_expiry", challengeTable).
			Columns("tenant_id", "expires_at_ms")),
		store.profile.ApplyCreateIndex(schema.NewIndex(store.renderer, "idx_praxis_webauthn_creds_owner", credentialTable).
			Columns("tenant_id", "user_id", "purpose", "status")),
		store.profile.ApplyCreateIndex(schema.NewIndex(store.renderer, "idx_praxis_webauthn_audit_tenant", auditTable).
			Columns("tenant_id", "occurred_at_ms")),
	}
	for _, idx := range indexes {
		stmt, _, err := idx.Build()
		if err != nil {
			return nil, err
		}
		statements = append(statements, stmt)
	}
	return statements, nil
}

func (store *SQLStore) NewChallengeID() (string, error) {
	return randomPrefixedID("wac_")
}

func (store *SQLStore) NewTokenID() (string, error) {
	return randomPrefixedID("wat_")
}

func (store *SQLStore) NewChallengeBytes() ([]byte, error) {
	buf := make([]byte, domain.MinChallengeBytes)
	if _, err := rand.Read(buf); err != nil {
		return nil, domain.ErrUnavailable
	}
	return buf, nil
}

func randomPrefixedID(prefix string) (string, error) {
	buf := make([]byte, 18)
	if _, err := rand.Read(buf); err != nil {
		return "", domain.ErrUnavailable
	}
	return prefix + base64.RawURLEncoding.EncodeToString(buf), nil
}

func (store *SQLStore) SaveChallenge(ctx context.Context, record domain.ChallengeRecord, now time.Time) error {
	if err := record.Validate(now); err != nil {
		return err
	}
	delStmt, delArgs, err := query.NewDeleteBuilder(store.renderer, challengeTable).
		Where(query.And(query.Equal("tenant_id", record.TenantID), query.LessThanOrEqual("expires_at_ms", now.UTC().UnixMilli()))).
		Build()
	if err != nil {
		return domain.ErrUnavailable
	}
	_, _ = store.database.ExecContext(ctx, delStmt, delArgs...)

	insStmt, insArgs, err := query.NewInsertBuilder(store.renderer, challengeTable).
		Columns("challenge_id", "challenge_digest", "tenant_id", "user_id", "ceremony", "purpose", "require_uv", "created_at_ms", "expires_at_ms").
		Values(record.ChallengeID, record.ChallengeDigest, record.TenantID, record.UserID, string(record.Ceremony), string(record.Purpose),
			record.RequireUserVerification, record.CreatedAt.UTC().UnixMilli(), record.ExpiresAt.UTC().UnixMilli()).
		Build()
	if err != nil {
		return domain.ErrUnavailable
	}
	if _, err := store.database.ExecContext(ctx, insStmt, insArgs...); err != nil {
		return domain.ErrUnavailable
	}
	return nil
}

func (store *SQLStore) LoadPendingChallenge(ctx context.Context, tenantID, challengeID string, ceremony domain.CeremonyKind, now time.Time) (domain.ChallengeRecord, error) {
	stmt, args, err := query.NewSelectBuilder(store.renderer, challengeTable).
		Columns("challenge_id", "challenge_digest", "tenant_id", "user_id", "ceremony", "purpose", "require_uv", "created_at_ms", "expires_at_ms", "consumed_at_ms").
		Where(query.And(
			query.Equal("tenant_id", tenantID),
			query.Equal("challenge_id", challengeID),
			query.Equal("ceremony", string(ceremony)),
		)).
		Build()
	if err != nil {
		return domain.ChallengeRecord{}, domain.ErrUnavailable
	}
	var record domain.ChallengeRecord
	var ceremonyStr, purposeStr string
	var createdMs, expiresMs int64
	var consumedMs sql.NullInt64
	err = store.database.QueryRowContext(ctx, stmt, args...).Scan(
		&record.ChallengeID, &record.ChallengeDigest, &record.TenantID, &record.UserID,
		&ceremonyStr, &purposeStr, &record.RequireUserVerification, &createdMs, &expiresMs, &consumedMs,
	)
	if errors.Is(err, sql.ErrNoRows) {
		return domain.ChallengeRecord{}, domain.ErrUnauthorized
	}
	if err != nil {
		return domain.ChallengeRecord{}, domain.ErrUnavailable
	}
	record.Ceremony = domain.CeremonyKind(ceremonyStr)
	record.Purpose = domain.CredentialPurpose(purposeStr)
	record.CreatedAt = time.UnixMilli(createdMs).UTC()
	record.ExpiresAt = time.UnixMilli(expiresMs).UTC()
	if consumedMs.Valid {
		record.ConsumedAt = time.UnixMilli(consumedMs.Int64).UTC()
	}
	if err := record.Validate(now); err != nil {
		return domain.ChallengeRecord{}, err
	}
	return record, nil
}

func (store *SQLStore) CompleteRegistration(ctx context.Context, challengeID string, credential domain.Credential, event domain.AuditEvent, now time.Time) error {
	if err := credential.Validate(); err != nil {
		return err
	}
	if err := event.Validate(); err != nil {
		return err
	}
	tx, err := store.profile.BeginWrite(ctx, store.database)
	if err != nil {
		return domain.ErrUnavailable
	}
	defer func() { _ = tx.Rollback(context.WithoutCancel(ctx)) }()

	consumeStmt, consumeArgs, err := query.NewUpdateBuilder(store.renderer, challengeTable).
		Set("consumed_at_ms", now.UTC().UnixMilli()).
		Where(query.And(
			query.Equal("challenge_id", challengeID),
			query.Equal("tenant_id", credential.TenantID),
			query.Equal("user_id", credential.UserID),
			query.Equal("ceremony", string(domain.CeremonyRegistration)),
			query.IsNull("consumed_at_ms"),
			query.GreaterThan("expires_at_ms", now.UTC().UnixMilli()),
		)).
		Build()
	if err != nil {
		return domain.ErrUnavailable
	}
	res, err := tx.ExecContext(ctx, consumeStmt, consumeArgs...)
	if err != nil {
		return domain.ErrUnavailable
	}
	affected, err := res.RowsAffected()
	if err != nil {
		return domain.ErrUnavailable
	}
	if affected != 1 {
		return domain.ErrChallengeReplayed
	}

	insStmt, insArgs, err := query.NewInsertBuilder(store.renderer, credentialTable).
		Columns("credential_id_hash", "credential_id", "tenant_id", "user_id", "purpose", "label",
			"cose_algorithm", "cose_public_key", "aaguid", "sign_count", "backup_eligible", "backup_state",
			"status", "created_at_ms").
		Values(credential.CredentialIDHash, credential.CredentialID, credential.TenantID, credential.UserID,
			string(credential.Purpose), credential.Label, int64(credential.Algorithm), credential.COSEPublicKey,
			credential.AAGUID, int64(credential.SignCount), credential.BackupEligible, credential.BackupState,
			string(credential.Status), credential.CreatedAt.UTC().UnixMilli()).
		Build()
	if err != nil {
		return domain.ErrUnavailable
	}
	if _, err := tx.ExecContext(ctx, insStmt, insArgs...); err != nil {
		if store.profile.ClassifyError(err) == ormdriver.ErrorConflict {
			return domain.ErrConflict
		}
		return domain.ErrUnavailable
	}

	if err := store.insertAuditTx(ctx, tx, event); err != nil {
		return domain.ErrUnavailable
	}
	if err := tx.Commit(ctx); err != nil {
		return domain.ErrUnavailable
	}
	return nil
}

func (store *SQLStore) CompleteAssertion(
	ctx context.Context,
	challengeID, tenantID, credentialIDHash string,
	previousSignCount, newSignCount uint32,
	backupState bool,
	event domain.AuditEvent,
	now time.Time,
) error {
	if err := event.Validate(); err != nil {
		return err
	}
	tx, err := store.profile.BeginWrite(ctx, store.database)
	if err != nil {
		return domain.ErrUnavailable
	}
	defer func() { _ = tx.Rollback(context.WithoutCancel(ctx)) }()

	consumeStmt, consumeArgs, err := query.NewUpdateBuilder(store.renderer, challengeTable).
		Set("consumed_at_ms", now.UTC().UnixMilli()).
		Where(query.And(
			query.Equal("challenge_id", challengeID),
			query.Equal("tenant_id", tenantID),
			query.Equal("ceremony", string(domain.CeremonyAuthentication)),
			query.IsNull("consumed_at_ms"),
			query.GreaterThan("expires_at_ms", now.UTC().UnixMilli()),
		)).
		Build()
	if err != nil {
		return domain.ErrUnavailable
	}
	res, err := tx.ExecContext(ctx, consumeStmt, consumeArgs...)
	if err != nil {
		return domain.ErrUnavailable
	}
	affected, err := res.RowsAffected()
	if err != nil {
		return domain.ErrUnavailable
	}
	if affected != 1 {
		return domain.ErrChallengeReplayed
	}

	updStmt, updArgs, err := query.NewUpdateBuilder(store.renderer, credentialTable).
		Set("sign_count", int64(newSignCount)).
		Set("backup_state", backupState).
		Set("last_used_at_ms", now.UTC().UnixMilli()).
		Where(query.And(
			query.Equal("credential_id_hash", credentialIDHash),
			query.Equal("tenant_id", tenantID),
			query.Equal("status", string(domain.StatusActive)),
			query.Equal("sign_count", int64(previousSignCount)),
		)).
		Build()
	if err != nil {
		return domain.ErrUnavailable
	}
	res, err = tx.ExecContext(ctx, updStmt, updArgs...)
	if err != nil {
		return domain.ErrUnavailable
	}
	affected, err = res.RowsAffected()
	if err != nil {
		return domain.ErrUnavailable
	}
	if affected != 1 {
		return domain.ErrConflict
	}

	if err := store.insertAuditTx(ctx, tx, event); err != nil {
		return domain.ErrUnavailable
	}
	if err := tx.Commit(ctx); err != nil {
		return domain.ErrUnavailable
	}
	return nil
}

func (store *SQLStore) UpdateCredentialSignCount(
	ctx context.Context,
	tenantID, credentialIDHash string,
	previousSignCount, newSignCount uint32,
	backupState bool,
	now time.Time,
) error {
	updStmt, updArgs, err := query.NewUpdateBuilder(store.renderer, credentialTable).
		Set("sign_count", int64(newSignCount)).
		Set("backup_state", backupState).
		Set("last_used_at_ms", now.UTC().UnixMilli()).
		Where(query.And(
			query.Equal("credential_id_hash", credentialIDHash),
			query.Equal("tenant_id", tenantID),
			query.Equal("status", string(domain.StatusActive)),
			query.Equal("sign_count", int64(previousSignCount)),
		)).
		Build()
	if err != nil {
		return domain.ErrUnavailable
	}
	res, err := store.database.ExecContext(ctx, updStmt, updArgs...)
	if err != nil {
		return domain.ErrUnavailable
	}
	affected, err := res.RowsAffected()
	if err != nil {
		return domain.ErrUnavailable
	}
	if affected != 1 {
		return domain.ErrConflict
	}
	return nil
}

func (store *SQLStore) MarkCredentialCompromised(ctx context.Context, tenantID, credentialIDHash string, event domain.AuditEvent, now time.Time) error {
	if err := event.Validate(); err != nil {
		return err
	}
	tx, err := store.profile.BeginWrite(ctx, store.database)
	if err != nil {
		return domain.ErrUnavailable
	}
	defer func() { _ = tx.Rollback(context.WithoutCancel(ctx)) }()

	updStmt, updArgs, err := query.NewUpdateBuilder(store.renderer, credentialTable).
		Set("status", string(domain.StatusCompromised)).
		Set("revoked_at_ms", now.UTC().UnixMilli()).
		Where(query.And(
			query.Equal("credential_id_hash", credentialIDHash),
			query.Equal("tenant_id", tenantID),
		)).
		Build()
	if err != nil {
		return domain.ErrUnavailable
	}
	if _, err := tx.ExecContext(ctx, updStmt, updArgs...); err != nil {
		return domain.ErrUnavailable
	}
	if err := store.insertAuditTx(ctx, tx, event); err != nil {
		return domain.ErrUnavailable
	}
	if err := tx.Commit(ctx); err != nil {
		return domain.ErrUnavailable
	}
	return nil
}

func (store *SQLStore) LoadCredentialByHash(ctx context.Context, tenantID, credentialIDHash string) (domain.Credential, error) {
	stmt, args, err := query.NewSelectBuilder(store.renderer, credentialTable).
		Columns("credential_id_hash", "credential_id", "tenant_id", "user_id", "purpose", "label",
			"cose_algorithm", "cose_public_key", "aaguid", "sign_count", "backup_eligible", "backup_state",
			"status", "created_at_ms", "last_used_at_ms", "revoked_at_ms").
		Where(query.And(
			query.Equal("tenant_id", tenantID),
			query.Equal("credential_id_hash", credentialIDHash),
		)).
		Build()
	if err != nil {
		return domain.Credential{}, domain.ErrUnavailable
	}
	row := store.database.QueryRowContext(ctx, stmt, args...)
	cred, err := scanCredential(row)
	if errors.Is(err, sql.ErrNoRows) {
		return domain.Credential{}, domain.ErrNotFound
	}
	if err != nil {
		return domain.Credential{}, domain.ErrUnavailable
	}
	return cred, nil
}

func (store *SQLStore) ListActiveCredentials(ctx context.Context, tenantID, userID string, purpose domain.CredentialPurpose) ([]domain.Credential, error) {
	return store.listCredentials(ctx, tenantID, userID, purpose, true)
}

func (store *SQLStore) ListCredentials(ctx context.Context, tenantID, userID string, purpose domain.CredentialPurpose) ([]domain.Credential, error) {
	return store.listCredentials(ctx, tenantID, userID, purpose, false)
}

func (store *SQLStore) listCredentials(ctx context.Context, tenantID, userID string, purpose domain.CredentialPurpose, activeOnly bool) ([]domain.Credential, error) {
	predicate := query.And(
		query.Equal("tenant_id", tenantID),
		query.Equal("user_id", userID),
		query.Equal("purpose", string(purpose)),
	)
	if activeOnly {
		predicate = query.And(predicate, query.Equal("status", string(domain.StatusActive)))
	}
	stmt, args, err := query.NewSelectBuilder(store.renderer, credentialTable).
		Columns("credential_id_hash", "credential_id", "tenant_id", "user_id", "purpose", "label",
			"cose_algorithm", "cose_public_key", "aaguid", "sign_count", "backup_eligible", "backup_state",
			"status", "created_at_ms", "last_used_at_ms", "revoked_at_ms").
		Where(predicate).
		OrderBy(query.Ascending("created_at_ms")).
		Build()
	if err != nil {
		return nil, domain.ErrUnavailable
	}
	rows, err := store.database.QueryContext(ctx, stmt, args...)
	if err != nil {
		return nil, domain.ErrUnavailable
	}
	defer rows.Close()
	var results []domain.Credential
	for rows.Next() {
		cred, err := scanCredential(rows)
		if err != nil {
			return nil, domain.ErrUnavailable
		}
		results = append(results, cred)
	}
	if err := rows.Err(); err != nil {
		return nil, domain.ErrUnavailable
	}
	return results, nil
}

func (store *SQLStore) RevokeCredential(ctx context.Context, tenantID, userID, credentialIDHash string, event domain.AuditEvent, now time.Time) error {
	if err := event.Validate(); err != nil {
		return err
	}
	tx, err := store.profile.BeginWrite(ctx, store.database)
	if err != nil {
		return domain.ErrUnavailable
	}
	defer func() { _ = tx.Rollback(context.WithoutCancel(ctx)) }()

	updStmt, updArgs, err := query.NewUpdateBuilder(store.renderer, credentialTable).
		Set("status", string(domain.StatusRevoked)).
		Set("revoked_at_ms", now.UTC().UnixMilli()).
		Where(query.And(
			query.Equal("credential_id_hash", credentialIDHash),
			query.Equal("tenant_id", tenantID),
			query.Equal("user_id", userID),
			query.Equal("status", string(domain.StatusActive)),
		)).
		Build()
	if err != nil {
		return domain.ErrUnavailable
	}
	res, err := tx.ExecContext(ctx, updStmt, updArgs...)
	if err != nil {
		return domain.ErrUnavailable
	}
	affected, err := res.RowsAffected()
	if err != nil {
		return domain.ErrUnavailable
	}
	if affected != 1 {
		return domain.ErrNotFound
	}
	if err := store.insertAuditTx(ctx, tx, event); err != nil {
		return domain.ErrUnavailable
	}
	if err := tx.Commit(ctx); err != nil {
		return domain.ErrUnavailable
	}
	return nil
}

func (store *SQLStore) RecordAuditEvent(ctx context.Context, event domain.AuditEvent) error {
	if err := event.Validate(); err != nil {
		return err
	}
	stmt, args, err := query.NewInsertBuilder(store.renderer, auditTable).
		Columns("tenant_id", "user_id", "credential_id_hash", "event_type", "outcome", "reason", "occurred_at_ms").
		Values(event.TenantID, event.UserID, event.CredentialIDHash, event.EventType, event.Outcome, event.Reason, event.OccurredAt.UTC().UnixMilli()).
		Build()
	if err != nil {
		return domain.ErrUnavailable
	}
	if _, err := store.database.ExecContext(ctx, stmt, args...); err != nil {
		return domain.ErrUnavailable
	}
	return nil
}

type sqlExecer interface {
	ExecContext(ctx context.Context, query string, args ...any) (sql.Result, error)
}

func (store *SQLStore) insertAuditTx(ctx context.Context, exec sqlExecer, event domain.AuditEvent) error {
	stmt, args, err := query.NewInsertBuilder(store.renderer, auditTable).
		Columns("tenant_id", "user_id", "credential_id_hash", "event_type", "outcome", "reason", "occurred_at_ms").
		Values(event.TenantID, event.UserID, event.CredentialIDHash, event.EventType, event.Outcome, event.Reason, event.OccurredAt.UTC().UnixMilli()).
		Build()
	if err != nil {
		return err
	}
	_, err = exec.ExecContext(ctx, stmt, args...)
	return err
}

type rowScanner interface {
	Scan(dest ...any) error
}

func scanCredential(scanner rowScanner) (domain.Credential, error) {
	var cred domain.Credential
	var purposeStr, statusStr string
	var algVal, signCount, createdMs int64
	var lastUsedMs, revokedMs sql.NullInt64
	err := scanner.Scan(
		&cred.CredentialIDHash, &cred.CredentialID, &cred.TenantID, &cred.UserID,
		&purposeStr, &cred.Label, &algVal, &cred.COSEPublicKey, &cred.AAGUID,
		&signCount, &cred.BackupEligible, &cred.BackupState, &statusStr,
		&createdMs, &lastUsedMs, &revokedMs,
	)
	if err != nil {
		return domain.Credential{}, err
	}
	cred.Purpose = domain.CredentialPurpose(purposeStr)
	cred.Algorithm = domain.COSEAlgorithm(algVal)
	cred.SignCount = uint32(signCount)
	cred.Status = domain.CredentialStatus(statusStr)
	cred.CreatedAt = time.UnixMilli(createdMs).UTC()
	if lastUsedMs.Valid {
		cred.LastUsedAt = time.UnixMilli(lastUsedMs.Int64).UTC()
	}
	if revokedMs.Valid {
		cred.RevokedAt = time.UnixMilli(revokedMs.Int64).UTC()
	}
	return cred, nil
}
