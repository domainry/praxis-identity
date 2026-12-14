package breakglass

import (
	"context"
	"crypto/aes"
	"crypto/cipher"
	"crypto/rand"
	"crypto/sha256"
	"database/sql"
	"encoding/base64"
	"encoding/hex"
	"encoding/json"
	"errors"
	"io"
	"os"
	"strings"
	"sync"
	"time"

	ormdialect "github.com/domainry/domainry-orm/dialect"
	ormdriver "github.com/domainry/domainry-orm/driver"
	"github.com/domainry/domainry-orm/query"
	"github.com/domainry/domainry-orm/schema"
	domain "github.com/domainry/praxis-identity/internal/domain/breakglass"
	webauthndomain "github.com/domainry/praxis-identity/internal/domain/webauthn"
	handlers "github.com/domainry/praxis-identity/internal/handlers/breakglass"
)

type WebAuthnCredentialStore interface {
	ListActiveCredentials(ctx context.Context, tenantID, userID string, purpose webauthndomain.CredentialPurpose) ([]webauthndomain.Credential, error)
	LoadCredentialByHash(ctx context.Context, tenantID, credentialIDHash string) (webauthndomain.Credential, error)
	UpdateCredentialSignCount(ctx context.Context, tenantID, credentialIDHash string, previousSignCount, newSignCount uint32, backupState bool, now time.Time) error
	MarkCredentialCompromised(ctx context.Context, tenantID, credentialIDHash string, event webauthndomain.AuditEvent, now time.Time) error
}

const (
	accountsTable   = "praxis_break_glass_accounts"
	challengesTable = "praxis_break_glass_challenges"
	sessionsTable   = "praxis_break_glass_sessions"
	auditTable      = "praxis_break_glass_audit_events"
	alertsTable     = "praxis_break_glass_security_alerts"
)

type MigrationRegistrar interface {
	ApplyOwnedMigration(context.Context, string, uint, string, string, func(context.Context) error) error
}

type SQLStore struct {
	database      *sql.DB
	profile       ormdriver.Profile
	renderer      ormdialect.Renderer
	webauthnStore WebAuthnCredentialStore
	signer        *Ed25519SessionSigner
	alertSinkMu   sync.Mutex
	alertSink     io.Writer
	sealKey       [32]byte
}

func NewSQLStore(
	database *sql.DB,
	profile ormdriver.Profile,
	renderer ormdialect.Renderer,
	webauthnStore WebAuthnCredentialStore,
	signer *Ed25519SessionSigner,
	alertSink io.Writer,
) (*SQLStore, error) {
	if database == nil || profile == nil || renderer.Name() != profile.Name() || webauthnStore == nil || signer == nil {
		return nil, errors.New("Break-glass SQL binding configuration is invalid")
	}
	if alertSink == nil {
		alertSink = os.Stderr
	}
	return &SQLStore{
		database:      database,
		profile:       profile,
		renderer:      renderer,
		webauthnStore: webauthnStore,
		signer:        signer,
		alertSink:     alertSink,
		sealKey:       signer.SecretSealKey(),
	}, nil
}

func (store *SQLStore) Prepare(ctx context.Context, migrations MigrationRegistrar) error {
	if store == nil || migrations == nil {
		return errors.New("Break-glass migration registrar is required")
	}
	statements, err := store.baselineStatements()
	if err != nil {
		return err
	}
	digest := sha256.Sum256([]byte(strings.Join(statements, "\x00")))
	return migrations.ApplyOwnedMigration(ctx, "praxis_break_glass", 1, "baseline", hex.EncodeToString(digest[:]), func(ctx context.Context) error {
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
		schema.NewTable(store.renderer, accountsTable).IfNotExists().Columns(
			schema.Column("account_id", schema.TextKey(191)).NotNull(),
			schema.Column("tenant_id", schema.TextKey(191)).NotNull(),
			schema.Column("custodian_name", schema.TextKey(191)).NotNull(),
			schema.Column("custodian_email", schema.TextKey(191)).NotNull(),
			schema.Column("status", schema.TextKey(32)).NotNull(),
			schema.Column("ed25519_public_key", schema.Binary()),
			schema.Column("totp_secret_sealed", schema.Binary()),
			schema.Column("totp_last_step", schema.BigInt()).NotNull(),
			schema.Column("webauthn_enabled", schema.Boolean()).NotNull(),
			schema.Column("created_at_ms", schema.BigInt()).NotNull(),
			schema.Column("last_used_at_ms", schema.BigInt()),
			schema.Column("revoked_at_ms", schema.BigInt()),
		).PrimaryKey("tenant_id", "account_id").Unique("tenant_id", "custodian_email"),
		schema.NewTable(store.renderer, challengesTable).IfNotExists().Columns(
			schema.Column("challenge_id", schema.TextKey(191)).NotNull(),
			schema.Column("challenge_digest", schema.TextKey(64)).NotNull(),
			schema.Column("tenant_id", schema.TextKey(191)).NotNull(),
			schema.Column("account_id", schema.TextKey(191)).NotNull(),
			schema.Column("auth_method", schema.TextKey(64)).NotNull(),
			schema.Column("created_at_ms", schema.BigInt()).NotNull(),
			schema.Column("expires_at_ms", schema.BigInt()).NotNull(),
			schema.Column("consumed_at_ms", schema.BigInt()),
		).PrimaryKey("challenge_id").Unique("challenge_digest"),
		schema.NewTable(store.renderer, sessionsTable).IfNotExists().Columns(
			schema.Column("session_id", schema.TextKey(191)).NotNull(),
			schema.Column("token_id_hash", schema.TextKey(64)).NotNull(),
			schema.Column("tenant_id", schema.TextKey(191)).NotNull(),
			schema.Column("account_id", schema.TextKey(191)).NotNull(),
			schema.Column("custodian_name", schema.TextKey(191)).NotNull(),
			schema.Column("auth_method", schema.TextKey(64)).NotNull(),
			schema.Column("credential_id", schema.TextKey(255)).NotNull(),
			schema.Column("reason", schema.Text()).NotNull(),
			schema.Column("capabilities_json", schema.JSONText()).NotNull(),
			schema.Column("refreshable", schema.Boolean()).NotNull(),
			schema.Column("issued_at_ms", schema.BigInt()).NotNull(),
			schema.Column("expires_at_ms", schema.BigInt()).NotNull(),
			schema.Column("revoked_at_ms", schema.BigInt()),
			schema.Column("use_count", schema.BigInt()).NotNull(),
			schema.Column("last_used_at_ms", schema.BigInt()),
		).PrimaryKey("session_id").Unique("token_id_hash"),
		schema.NewTable(store.renderer, auditTable).IfNotExists().Columns(
			schema.Column("sequence", schema.BigInt()).NotNull().AutoIncrement(),
			schema.Column("event_id", schema.TextKey(191)).NotNull(),
			schema.Column("tenant_id", schema.TextKey(191)).NotNull(),
			schema.Column("account_id", schema.TextKey(191)).NotNull(),
			schema.Column("session_id", schema.TextKey(191)).NotNull(),
			schema.Column("event_type", schema.TextKey(96)).NotNull(),
			schema.Column("outcome", schema.TextKey(32)).NotNull(),
			schema.Column("severity", schema.TextKey(32)).NotNull(),
			schema.Column("auth_method", schema.TextKey(64)).NotNull(),
			schema.Column("action", schema.TextKey(128)).NotNull(),
			schema.Column("reason_digest", schema.TextKey(64)).NotNull(),
			schema.Column("reason_summary", schema.Text()).NotNull(),
			schema.Column("occurred_at_ms", schema.BigInt()).NotNull(),
			schema.Column("prev_hash", schema.TextKey(64)).NotNull(),
			schema.Column("event_hash", schema.TextKey(64)).NotNull(),
		).PrimaryKey("sequence").Unique("event_id"),
		schema.NewTable(store.renderer, alertsTable).IfNotExists().Columns(
			schema.Column("alert_id", schema.TextKey(191)).NotNull(),
			schema.Column("event_id", schema.TextKey(191)).NotNull(),
			schema.Column("event_hash", schema.TextKey(64)).NotNull(),
			schema.Column("tenant_id", schema.TextKey(191)).NotNull(),
			schema.Column("account_id", schema.TextKey(191)).NotNull(),
			schema.Column("session_id", schema.TextKey(191)).NotNull(),
			schema.Column("event_type", schema.TextKey(96)).NotNull(),
			schema.Column("severity", schema.TextKey(32)).NotNull(),
			schema.Column("summary", schema.Text()).NotNull(),
			schema.Column("occurred_at_ms", schema.BigInt()).NotNull(),
			schema.Column("delivered_at_ms", schema.BigInt()).NotNull(),
		).PrimaryKey("alert_id"),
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
		store.profile.ApplyCreateIndex(schema.NewIndex(store.renderer, "idx_praxis_bg_audit_tenant_seq", auditTable).
			Columns("tenant_id", "sequence")),
		store.profile.ApplyCreateIndex(schema.NewIndex(store.renderer, "idx_praxis_bg_alerts_tenant_time", alertsTable).
			Columns("tenant_id", "occurred_at_ms")),
		store.profile.ApplyCreateIndex(schema.NewIndex(store.renderer, "idx_praxis_bg_sessions_tenant_exp", sessionsTable).
			Columns("tenant_id", "expires_at_ms")),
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

func (store *SQLStore) NewChallengeID() (string, error) { return randomID("bgc_") }
func (store *SQLStore) NewSessionID() (string, error)   { return randomID("bgs_") }
func (store *SQLStore) NewTokenID() (string, error)     { return randomID("bgt_") }
func (store *SQLStore) NewEventID() (string, error)     { return randomID("bge_") }
func (store *SQLStore) NewAlertID() (string, error)     { return randomID("bga_") }

func (store *SQLStore) NewChallengeBytes() ([]byte, error) {
	buf := make([]byte, domain.MinChallengeBytes)
	if _, err := rand.Read(buf); err != nil {
		return nil, domain.ErrUnavailable
	}
	return buf, nil
}

func randomID(prefix string) (string, error) {
	buf := make([]byte, 18)
	if _, err := rand.Read(buf); err != nil {
		return "", domain.ErrUnavailable
	}
	return prefix + base64.RawURLEncoding.EncodeToString(buf), nil
}

func (store *SQLStore) IssueSessionToken(claims domain.SessionClaims) (string, error) {
	return store.signer.IssueSessionToken(claims)
}

func (store *SQLStore) VerifySessionToken(token, expectedIssuer string, now time.Time) (domain.SessionClaims, error) {
	return store.signer.VerifySessionToken(token, expectedIssuer, now)
}

func (store *SQLStore) ListActiveWebAuthnCredentials(ctx context.Context, tenantID, userID string, purpose webauthndomain.CredentialPurpose) ([]webauthndomain.Credential, error) {
	return store.webauthnStore.ListActiveCredentials(ctx, tenantID, userID, purpose)
}

func (store *SQLStore) LoadWebAuthnCredentialByHash(ctx context.Context, tenantID, credentialIDHash string) (webauthndomain.Credential, error) {
	return store.webauthnStore.LoadCredentialByHash(ctx, tenantID, credentialIDHash)
}

func (store *SQLStore) UpdateWebAuthnCredentialSignCount(ctx context.Context, tenantID, credentialIDHash string, previousSignCount, newSignCount uint32, backupState bool, now time.Time) error {
	return store.webauthnStore.UpdateCredentialSignCount(ctx, tenantID, credentialIDHash, previousSignCount, newSignCount, backupState, now)
}

func (store *SQLStore) MarkWebAuthnCredentialCompromised(ctx context.Context, tenantID, credentialIDHash string, event webauthndomain.AuditEvent, now time.Time) error {
	return store.webauthnStore.MarkCredentialCompromised(ctx, tenantID, credentialIDHash, event, now)
}

func (store *SQLStore) CreateAccount(ctx context.Context, account domain.Account, auditInput handlers.AuditAppendInput, now time.Time) (domain.AuditEvent, error) {
	if err := account.Validate(); err != nil {
		return domain.AuditEvent{}, err
	}
	var sealedTOTP []byte
	if account.TOTPSecret != "" {
		var err error
		sealedTOTP, err = store.sealSecret(account.TOTPSecret)
		if err != nil {
			return domain.AuditEvent{}, domain.ErrUnavailable
		}
	}
	tx, err := store.profile.BeginWrite(ctx, store.database)
	if err != nil {
		return domain.AuditEvent{}, domain.ErrUnavailable
	}
	defer func() { _ = tx.Rollback(context.WithoutCancel(ctx)) }()

	stmt, args, err := query.NewInsertBuilder(store.renderer, accountsTable).
		Columns("account_id", "tenant_id", "custodian_name", "custodian_email", "status",
			"ed25519_public_key", "totp_secret_sealed", "totp_last_step", "webauthn_enabled", "created_at_ms").
		Values(account.ID, account.TenantID, account.CustodianName, account.CustodianEmail, string(account.Status),
			[]byte(account.Ed25519PublicKey), sealedTOTP, account.TOTPLastStep, account.WebAuthnEnabled, account.CreatedAt.UTC().UnixMilli()).
		Build()
	if err != nil {
		return domain.AuditEvent{}, domain.ErrUnavailable
	}
	if _, err := tx.ExecContext(ctx, stmt, args...); err != nil {
		if store.profile.ClassifyError(err) == ormdriver.ErrorConflict {
			return domain.AuditEvent{}, domain.ErrConflict
		}
		return domain.AuditEvent{}, domain.ErrUnavailable
	}
	auditEvent, err := store.appendAuditTx(ctx, tx, auditInput)
	if err != nil {
		return domain.AuditEvent{}, domain.ErrMandatoryObservabilityFail
	}
	if err := tx.Commit(ctx); err != nil {
		return domain.AuditEvent{}, domain.ErrUnavailable
	}
	return auditEvent, nil
}

func (store *SQLStore) LoadAccount(ctx context.Context, tenantID, accountID string) (domain.Account, error) {
	stmt, args, err := query.NewSelectBuilder(store.renderer, accountsTable).
		Columns("account_id", "tenant_id", "custodian_name", "custodian_email", "status",
			"ed25519_public_key", "totp_secret_sealed", "totp_last_step", "webauthn_enabled",
			"created_at_ms", "last_used_at_ms", "revoked_at_ms").
		Where(query.And(query.Equal("tenant_id", tenantID), query.Equal("account_id", accountID))).
		Build()
	if err != nil {
		return domain.Account{}, domain.ErrUnavailable
	}
	var account domain.Account
	var statusStr string
	var pubKey, sealedTOTP []byte
	var createdMs int64
	var lastUsedMs, revokedMs sql.NullInt64
	err = store.database.QueryRowContext(ctx, stmt, args...).Scan(
		&account.ID, &account.TenantID, &account.CustodianName, &account.CustodianEmail, &statusStr,
		&pubKey, &sealedTOTP, &account.TOTPLastStep, &account.WebAuthnEnabled,
		&createdMs, &lastUsedMs, &revokedMs,
	)
	if errors.Is(err, sql.ErrNoRows) {
		return domain.Account{}, domain.ErrNotFound
	}
	if err != nil {
		return domain.Account{}, domain.ErrUnavailable
	}
	account.Status = domain.AccountStatus(statusStr)
	if len(pubKey) > 0 {
		account.Ed25519PublicKey = append([]byte(nil), pubKey...)
	}
	if len(sealedTOTP) > 0 {
		plain, err := store.openSecret(sealedTOTP)
		if err != nil {
			return domain.Account{}, domain.ErrUnavailable
		}
		account.TOTPSecret = plain
	}
	account.CreatedAt = time.UnixMilli(createdMs).UTC()
	if lastUsedMs.Valid {
		account.LastUsedAt = time.UnixMilli(lastUsedMs.Int64).UTC()
	}
	if revokedMs.Valid {
		account.RevokedAt = time.UnixMilli(revokedMs.Int64).UTC()
	}
	return account, nil
}

func (store *SQLStore) SaveChallengeWithAudit(ctx context.Context, record domain.ChallengeRecord, auditInput handlers.AuditAppendInput, now time.Time) (domain.AuditEvent, error) {
	if err := record.Validate(now); err != nil {
		return domain.AuditEvent{}, err
	}
	tx, err := store.profile.BeginWrite(ctx, store.database)
	if err != nil {
		return domain.AuditEvent{}, domain.ErrUnavailable
	}
	defer func() { _ = tx.Rollback(context.WithoutCancel(ctx)) }()

	insStmt, insArgs, err := query.NewInsertBuilder(store.renderer, challengesTable).
		Columns("challenge_id", "challenge_digest", "tenant_id", "account_id", "auth_method", "created_at_ms", "expires_at_ms").
		Values(record.ChallengeID, record.ChallengeDigest, record.TenantID, record.AccountID, string(record.AuthMethod),
			record.CreatedAt.UTC().UnixMilli(), record.ExpiresAt.UTC().UnixMilli()).
		Build()
	if err != nil {
		return domain.AuditEvent{}, domain.ErrUnavailable
	}
	if _, err := tx.ExecContext(ctx, insStmt, insArgs...); err != nil {
		return domain.AuditEvent{}, domain.ErrUnavailable
	}
	auditEvent, err := store.appendAuditTx(ctx, tx, auditInput)
	if err != nil {
		return domain.AuditEvent{}, domain.ErrMandatoryObservabilityFail
	}
	if err := tx.Commit(ctx); err != nil {
		return domain.AuditEvent{}, domain.ErrUnavailable
	}
	return auditEvent, nil
}

func (store *SQLStore) LoadPendingChallenge(ctx context.Context, tenantID, challengeID string, now time.Time) (domain.ChallengeRecord, error) {
	stmt, args, err := query.NewSelectBuilder(store.renderer, challengesTable).
		Columns("challenge_id", "challenge_digest", "tenant_id", "account_id", "auth_method", "created_at_ms", "expires_at_ms", "consumed_at_ms").
		Where(query.And(query.Equal("tenant_id", tenantID), query.Equal("challenge_id", challengeID))).
		Build()
	if err != nil {
		return domain.ChallengeRecord{}, domain.ErrUnavailable
	}
	var record domain.ChallengeRecord
	var methodStr string
	var createdMs, expiresMs int64
	var consumedMs sql.NullInt64
	err = store.database.QueryRowContext(ctx, stmt, args...).Scan(
		&record.ChallengeID, &record.ChallengeDigest, &record.TenantID, &record.AccountID,
		&methodStr, &createdMs, &expiresMs, &consumedMs,
	)
	if errors.Is(err, sql.ErrNoRows) {
		return domain.ChallengeRecord{}, domain.ErrUnauthorized
	}
	if err != nil {
		return domain.ChallengeRecord{}, domain.ErrUnavailable
	}
	record.AuthMethod = domain.AuthMethod(methodStr)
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

func (store *SQLStore) CompleteLogin(
	ctx context.Context,
	challengeID string,
	session domain.Session,
	newTOTPStep int64,
	auditInput handlers.AuditAppendInput,
	now time.Time,
) (domain.AuditEvent, error) {
	if err := session.Validate(now); err != nil {
		return domain.AuditEvent{}, err
	}
	capsJSON, err := json.Marshal(session.Capabilities)
	if err != nil {
		return domain.AuditEvent{}, domain.ErrInvalid
	}
	tx, err := store.profile.BeginWrite(ctx, store.database)
	if err != nil {
		return domain.AuditEvent{}, domain.ErrUnavailable
	}
	defer func() { _ = tx.Rollback(context.WithoutCancel(ctx)) }()

	consumeStmt, consumeArgs, err := query.NewUpdateBuilder(store.renderer, challengesTable).
		Set("consumed_at_ms", now.UTC().UnixMilli()).
		Where(query.And(
			query.Equal("challenge_id", challengeID),
			query.Equal("tenant_id", session.TenantID),
			query.Equal("account_id", session.AccountID),
			query.IsNull("consumed_at_ms"),
			query.GreaterThan("expires_at_ms", now.UTC().UnixMilli()),
		)).
		Build()
	if err != nil {
		return domain.AuditEvent{}, domain.ErrUnavailable
	}
	res, err := tx.ExecContext(ctx, consumeStmt, consumeArgs...)
	if err != nil {
		return domain.AuditEvent{}, domain.ErrUnavailable
	}
	affected, err := res.RowsAffected()
	if err != nil || affected != 1 {
		return domain.AuditEvent{}, domain.ErrChallengeReplayed
	}

	if newTOTPStep > 0 {
		updAccStmt, updAccArgs, err := query.NewUpdateBuilder(store.renderer, accountsTable).
			Set("totp_last_step", newTOTPStep).
			Set("last_used_at_ms", now.UTC().UnixMilli()).
			Where(query.And(
				query.Equal("tenant_id", session.TenantID),
				query.Equal("account_id", session.AccountID),
				query.LessThan("totp_last_step", newTOTPStep),
			)).
			Build()
		if err != nil {
			return domain.AuditEvent{}, domain.ErrUnavailable
		}
		res, err = tx.ExecContext(ctx, updAccStmt, updAccArgs...)
		if err != nil {
			return domain.AuditEvent{}, domain.ErrUnavailable
		}
		if rows, err := res.RowsAffected(); err != nil || rows != 1 {
			return domain.AuditEvent{}, domain.ErrUnauthorized
		}
	} else {
		updAccStmt, updAccArgs, err := query.NewUpdateBuilder(store.renderer, accountsTable).
			Set("last_used_at_ms", now.UTC().UnixMilli()).
			Where(query.And(query.Equal("tenant_id", session.TenantID), query.Equal("account_id", session.AccountID))).
			Build()
		if err != nil {
			return domain.AuditEvent{}, domain.ErrUnavailable
		}
		if _, err := tx.ExecContext(ctx, updAccStmt, updAccArgs...); err != nil {
			return domain.AuditEvent{}, domain.ErrUnavailable
		}
	}

	insSessStmt, insSessArgs, err := query.NewInsertBuilder(store.renderer, sessionsTable).
		Columns("session_id", "token_id_hash", "tenant_id", "account_id", "custodian_name",
			"auth_method", "credential_id", "reason", "capabilities_json", "refreshable",
			"issued_at_ms", "expires_at_ms", "use_count").
		Values(session.SessionID, session.TokenIDHash, session.TenantID, session.AccountID, session.CustodianName,
			string(session.AuthMethod), session.CredentialID, session.Reason, string(capsJSON), false,
			session.IssuedAt.UTC().UnixMilli(), session.ExpiresAt.UTC().UnixMilli(), int64(0)).
		Build()
	if err != nil {
		return domain.AuditEvent{}, domain.ErrUnavailable
	}
	if _, err := tx.ExecContext(ctx, insSessStmt, insSessArgs...); err != nil {
		return domain.AuditEvent{}, domain.ErrUnavailable
	}

	auditEvent, err := store.appendAuditTx(ctx, tx, auditInput)
	if err != nil {
		return domain.AuditEvent{}, domain.ErrMandatoryObservabilityFail
	}
	if err := tx.Commit(ctx); err != nil {
		return domain.AuditEvent{}, domain.ErrUnavailable
	}
	return auditEvent, nil
}

func (store *SQLStore) RecordSessionUse(
	ctx context.Context,
	tenantID, sessionID, tokenIDHash string,
	auditInput handlers.AuditAppendInput,
	now time.Time,
) (domain.Session, domain.AuditEvent, error) {
	tx, err := store.profile.BeginWrite(ctx, store.database)
	if err != nil {
		return domain.Session{}, domain.AuditEvent{}, domain.ErrUnavailable
	}
	defer func() { _ = tx.Rollback(context.WithoutCancel(ctx)) }()

	selStmt, selArgs, err := query.NewSelectBuilder(store.renderer, sessionsTable).
		Columns("session_id", "token_id_hash", "tenant_id", "account_id", "custodian_name",
			"auth_method", "credential_id", "reason", "capabilities_json", "refreshable",
			"issued_at_ms", "expires_at_ms", "revoked_at_ms", "use_count", "last_used_at_ms").
		Where(query.And(
			query.Equal("tenant_id", tenantID),
			query.Equal("session_id", sessionID),
			query.Equal("token_id_hash", tokenIDHash),
		)).
		Build()
	if err != nil {
		return domain.Session{}, domain.AuditEvent{}, domain.ErrUnavailable
	}
	var session domain.Session
	var methodStr, capsStr string
	var issuedMs, expiresMs int64
	var revokedMs, lastUsedMs sql.NullInt64
	err = tx.QueryRowContext(ctx, selStmt, selArgs...).Scan(
		&session.SessionID, &session.TokenIDHash, &session.TenantID, &session.AccountID, &session.CustodianName,
		&methodStr, &session.CredentialID, &session.Reason, &capsStr, &session.Refreshable,
		&issuedMs, &expiresMs, &revokedMs, &session.UseCount, &lastUsedMs,
	)
	if errors.Is(err, sql.ErrNoRows) {
		return domain.Session{}, domain.AuditEvent{}, domain.ErrUnauthorized
	}
	if err != nil {
		return domain.Session{}, domain.AuditEvent{}, domain.ErrUnavailable
	}
	session.AuthMethod = domain.AuthMethod(methodStr)
	session.IssuedAt = time.UnixMilli(issuedMs).UTC()
	session.ExpiresAt = time.UnixMilli(expiresMs).UTC()
	if revokedMs.Valid {
		session.RevokedAt = time.UnixMilli(revokedMs.Int64).UTC()
	}
	if lastUsedMs.Valid {
		session.LastUsedAt = time.UnixMilli(lastUsedMs.Int64).UTC()
	}
	if err := json.Unmarshal([]byte(capsStr), &session.Capabilities); err != nil {
		return domain.Session{}, domain.AuditEvent{}, domain.ErrUnavailable
	}
	if err := session.Validate(now); err != nil {
		return domain.Session{}, domain.AuditEvent{}, err
	}

	nextCount := session.UseCount + 1
	updStmt, updArgs, err := query.NewUpdateBuilder(store.renderer, sessionsTable).
		Set("use_count", nextCount).
		Set("last_used_at_ms", now.UTC().UnixMilli()).
		Where(query.And(
			query.Equal("session_id", session.SessionID),
			query.Equal("tenant_id", session.TenantID),
			query.IsNull("revoked_at_ms"),
			query.GreaterThan("expires_at_ms", now.UTC().UnixMilli()),
		)).
		Build()
	if err != nil {
		return domain.Session{}, domain.AuditEvent{}, domain.ErrUnavailable
	}
	res, err := tx.ExecContext(ctx, updStmt, updArgs...)
	if err != nil {
		return domain.Session{}, domain.AuditEvent{}, domain.ErrUnavailable
	}
	if rows, err := res.RowsAffected(); err != nil || rows != 1 {
		return domain.Session{}, domain.AuditEvent{}, domain.ErrSessionExpired
	}
	session.UseCount = nextCount
	session.LastUsedAt = now.UTC()

	auditEvent, err := store.appendAuditTx(ctx, tx, auditInput)
	if err != nil {
		return domain.Session{}, domain.AuditEvent{}, domain.ErrMandatoryObservabilityFail
	}
	if err := tx.Commit(ctx); err != nil {
		return domain.Session{}, domain.AuditEvent{}, domain.ErrUnavailable
	}
	return session, auditEvent, nil
}

func (store *SQLStore) RevokeSession(ctx context.Context, tenantID, sessionID string, auditInput handlers.AuditAppendInput, now time.Time) (domain.AuditEvent, error) {
	tx, err := store.profile.BeginWrite(ctx, store.database)
	if err != nil {
		return domain.AuditEvent{}, domain.ErrUnavailable
	}
	defer func() { _ = tx.Rollback(context.WithoutCancel(ctx)) }()

	updStmt, updArgs, err := query.NewUpdateBuilder(store.renderer, sessionsTable).
		Set("revoked_at_ms", now.UTC().UnixMilli()).
		Where(query.And(
			query.Equal("tenant_id", tenantID),
			query.Equal("session_id", sessionID),
			query.IsNull("revoked_at_ms"),
		)).
		Build()
	if err != nil {
		return domain.AuditEvent{}, domain.ErrUnavailable
	}
	res, err := tx.ExecContext(ctx, updStmt, updArgs...)
	if err != nil {
		return domain.AuditEvent{}, domain.ErrUnavailable
	}
	if rows, err := res.RowsAffected(); err != nil || rows != 1 {
		return domain.AuditEvent{}, domain.ErrNotFound
	}
	auditEvent, err := store.appendAuditTx(ctx, tx, auditInput)
	if err != nil {
		return domain.AuditEvent{}, domain.ErrMandatoryObservabilityFail
	}
	if err := tx.Commit(ctx); err != nil {
		return domain.AuditEvent{}, domain.ErrUnavailable
	}
	return auditEvent, nil
}

func (store *SQLStore) RevokeSessionOnAlertFailure(ctx context.Context, tenantID, sessionID string, now time.Time) error {
	updStmt, updArgs, err := query.NewUpdateBuilder(store.renderer, sessionsTable).
		Set("revoked_at_ms", now.UTC().UnixMilli()).
		Where(query.And(query.Equal("tenant_id", tenantID), query.Equal("session_id", sessionID))).
		Build()
	if err != nil {
		return err
	}
	_, err = store.database.ExecContext(ctx, updStmt, updArgs...)
	return err
}

func (store *SQLStore) AppendAuditEvent(ctx context.Context, auditInput handlers.AuditAppendInput) (domain.AuditEvent, error) {
	tx, err := store.profile.BeginWrite(ctx, store.database)
	if err != nil {
		return domain.AuditEvent{}, domain.ErrMandatoryObservabilityFail
	}
	defer func() { _ = tx.Rollback(context.WithoutCancel(ctx)) }()
	ev, err := store.appendAuditTx(ctx, tx, auditInput)
	if err != nil {
		return domain.AuditEvent{}, domain.ErrMandatoryObservabilityFail
	}
	if err := tx.Commit(ctx); err != nil {
		return domain.AuditEvent{}, domain.ErrMandatoryObservabilityFail
	}
	return ev, nil
}

type sqlTxExecutor interface {
	ExecContext(ctx context.Context, query string, args ...any) (sql.Result, error)
	QueryRowContext(ctx context.Context, query string, args ...any) *sql.Row
}

func (store *SQLStore) appendAuditTx(ctx context.Context, tx sqlTxExecutor, input handlers.AuditAppendInput) (domain.AuditEvent, error) {
	prevHash := domain.GenesisAuditHash
	selStmt, selArgs, err := query.NewSelectBuilder(store.renderer, auditTable).
		Columns("event_hash").
		Where(query.Equal("tenant_id", input.TenantID)).
		OrderBy(query.Descending("sequence")).
		Limit(1).
		Build()
	if err != nil {
		return domain.AuditEvent{}, err
	}
	var lastHash string
	err = tx.QueryRowContext(ctx, selStmt, selArgs...).Scan(&lastHash)
	if err != nil && !errors.Is(err, sql.ErrNoRows) {
		return domain.AuditEvent{}, err
	}
	if err == nil && lastHash != "" {
		prevHash = lastHash
	}

	event := domain.AuditEvent{
		EventID:       input.EventID,
		TenantID:      input.TenantID,
		AccountID:     input.AccountID,
		SessionID:     input.SessionID,
		EventType:     input.EventType,
		Outcome:       input.Outcome,
		Severity:      input.Severity,
		AuthMethod:    input.AuthMethod,
		Action:        input.Action,
		ReasonDigest:  input.ReasonDigest,
		ReasonSummary: input.ReasonSummary,
		OccurredAt:    input.OccurredAt.UTC(),
		PrevHash:      prevHash,
	}
	hash, err := event.ComputeHash()
	if err != nil {
		return domain.AuditEvent{}, err
	}
	event.EventHash = hash
	if err := event.Validate(); err != nil {
		return domain.AuditEvent{}, err
	}

	insStmt, insArgs, err := query.NewInsertBuilder(store.renderer, auditTable).
		Columns("event_id", "tenant_id", "account_id", "session_id", "event_type", "outcome", "severity",
			"auth_method", "action", "reason_digest", "reason_summary", "occurred_at_ms", "prev_hash", "event_hash").
		Values(event.EventID, event.TenantID, event.AccountID, event.SessionID, string(event.EventType), event.Outcome, event.Severity,
			event.AuthMethod, event.Action, event.ReasonDigest, event.ReasonSummary, event.OccurredAt.UTC().UnixMilli(), event.PrevHash, event.EventHash).
		Build()
	if err != nil {
		return domain.AuditEvent{}, err
	}
	if _, err := tx.ExecContext(ctx, insStmt, insArgs...); err != nil {
		return domain.AuditEvent{}, err
	}
	return event, nil
}

// EmitSecurityAlert persists the critical security alert and dispatches a structured non-disableable
// alert record to the alert sink. There is intentionally no flag to disable or silence alerts.
func (store *SQLStore) EmitSecurityAlert(ctx context.Context, alert domain.SecurityAlert) error {
	if err := alert.Validate(); err != nil {
		return domain.ErrMandatoryObservabilityFail
	}
	deliveredAt := time.Now().UTC()
	insStmt, insArgs, err := query.NewInsertBuilder(store.renderer, alertsTable).
		Columns("alert_id", "event_id", "event_hash", "tenant_id", "account_id", "session_id",
			"event_type", "severity", "summary", "occurred_at_ms", "delivered_at_ms").
		Values(alert.AlertID, alert.EventID, alert.EventHash, alert.TenantID, alert.AccountID, alert.SessionID,
			string(alert.EventType), alert.Severity, alert.Summary, alert.OccurredAt.UTC().UnixMilli(), deliveredAt.UnixMilli()).
		Build()
	if err != nil {
		return domain.ErrMandatoryObservabilityFail
	}
	if _, err := store.database.ExecContext(ctx, insStmt, insArgs...); err != nil {
		return domain.ErrMandatoryObservabilityFail
	}

	// Structured JSON alert line with zero secrets, tokens, challenges, or signatures.
	wire, err := json.Marshal(struct {
		Channel    string `json:"channel"`
		Severity   string `json:"severity"`
		AlertID    string `json:"alert_id"`
		EventID    string `json:"event_id"`
		EventHash  string `json:"event_hash"`
		TenantID   string `json:"tenant_id"`
		AccountID  string `json:"account_id,omitempty"`
		SessionID  string `json:"session_id,omitempty"`
		EventType  string `json:"event_type"`
		Summary    string `json:"summary"`
		OccurredAt string `json:"occurred_at"`
	}{
		Channel:    "security_alert.break_glass",
		Severity:   alert.Severity,
		AlertID:    alert.AlertID,
		EventID:    alert.EventID,
		EventHash:  alert.EventHash,
		TenantID:   alert.TenantID,
		AccountID:  alert.AccountID,
		SessionID:  alert.SessionID,
		EventType:  string(alert.EventType),
		Summary:    alert.Summary,
		OccurredAt: alert.OccurredAt.UTC().Format(time.RFC3339Nano),
	})
	if err != nil {
		return domain.ErrMandatoryObservabilityFail
	}
	store.alertSinkMu.Lock()
	defer store.alertSinkMu.Unlock()
	if store.alertSink == nil {
		return domain.ErrMandatoryObservabilityFail
	}
	if _, err := store.alertSink.Write(append(wire, '\n')); err != nil {
		return domain.ErrMandatoryObservabilityFail
	}
	return nil
}

func (store *SQLStore) ListAuditEvents(ctx context.Context, tenantID string, limit int) ([]domain.AuditEvent, error) {
	stmt, args, err := query.NewSelectBuilder(store.renderer, auditTable).
		Columns("sequence", "event_id", "tenant_id", "account_id", "session_id", "event_type",
			"outcome", "severity", "auth_method", "action", "reason_digest", "reason_summary",
			"occurred_at_ms", "prev_hash", "event_hash").
		Where(query.Equal("tenant_id", tenantID)).
		OrderBy(query.Ascending("sequence")).
		Limit(limit).
		Build()
	if err != nil {
		return nil, domain.ErrUnavailable
	}
	rows, err := store.database.QueryContext(ctx, stmt, args...)
	if err != nil {
		return nil, domain.ErrUnavailable
	}
	defer rows.Close()
	var events []domain.AuditEvent
	for rows.Next() {
		var ev domain.AuditEvent
		var eventTypeStr string
		var occurredMs int64
		if err := rows.Scan(
			&ev.Sequence, &ev.EventID, &ev.TenantID, &ev.AccountID, &ev.SessionID, &eventTypeStr,
			&ev.Outcome, &ev.Severity, &ev.AuthMethod, &ev.Action, &ev.ReasonDigest, &ev.ReasonSummary,
			&occurredMs, &ev.PrevHash, &ev.EventHash,
		); err != nil {
			return nil, domain.ErrUnavailable
		}
		ev.EventType = domain.AuditEventType(eventTypeStr)
		ev.OccurredAt = time.UnixMilli(occurredMs).UTC()
		events = append(events, ev)
	}
	if err := rows.Err(); err != nil {
		return nil, domain.ErrUnavailable
	}
	return events, nil
}

func (store *SQLStore) ListSecurityAlerts(ctx context.Context, tenantID string, limit int) ([]domain.SecurityAlert, error) {
	stmt, args, err := query.NewSelectBuilder(store.renderer, alertsTable).
		Columns("alert_id", "event_id", "event_hash", "tenant_id", "account_id", "session_id",
			"event_type", "severity", "summary", "occurred_at_ms").
		Where(query.Equal("tenant_id", tenantID)).
		OrderBy(query.Descending("occurred_at_ms")).
		Limit(limit).
		Build()
	if err != nil {
		return nil, domain.ErrUnavailable
	}
	rows, err := store.database.QueryContext(ctx, stmt, args...)
	if err != nil {
		return nil, domain.ErrUnavailable
	}
	defer rows.Close()
	var alerts []domain.SecurityAlert
	for rows.Next() {
		var al domain.SecurityAlert
		var eventTypeStr string
		var occurredMs int64
		if err := rows.Scan(
			&al.AlertID, &al.EventID, &al.EventHash, &al.TenantID, &al.AccountID, &al.SessionID,
			&eventTypeStr, &al.Severity, &al.Summary, &occurredMs,
		); err != nil {
			return nil, domain.ErrUnavailable
		}
		al.EventType = domain.AuditEventType(eventTypeStr)
		al.OccurredAt = time.UnixMilli(occurredMs).UTC()
		alerts = append(alerts, al)
	}
	if err := rows.Err(); err != nil {
		return nil, domain.ErrUnavailable
	}
	return alerts, nil
}

func (store *SQLStore) sealSecret(plain string) ([]byte, error) {
	block, err := aes.NewCipher(store.sealKey[:])
	if err != nil {
		return nil, err
	}
	gcm, err := cipher.NewGCM(block)
	if err != nil {
		return nil, err
	}
	nonce := make([]byte, gcm.NonceSize())
	if _, err := rand.Read(nonce); err != nil {
		return nil, err
	}
	return gcm.Seal(nonce, nonce, []byte(plain), []byte("praxis-break-glass-totp-v1")), nil
}

func (store *SQLStore) openSecret(sealed []byte) (string, error) {
	block, err := aes.NewCipher(store.sealKey[:])
	if err != nil {
		return "", err
	}
	gcm, err := cipher.NewGCM(block)
	if err != nil {
		return "", err
	}
	if len(sealed) < gcm.NonceSize() {
		return "", errors.New("corrupted sealed secret")
	}
	plain, err := gcm.Open(nil, sealed[:gcm.NonceSize()], sealed[gcm.NonceSize():], []byte("praxis-break-glass-totp-v1"))
	if err != nil {
		return "", err
	}
	return string(plain), nil
}
