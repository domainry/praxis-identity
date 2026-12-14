package trusteddevice

import (
	"context"
	"crypto/ed25519"
	"crypto/sha256"
	"crypto/subtle"
	"database/sql"
	"encoding/hex"
	"errors"
	"strings"
	"time"

	ormdialect "github.com/domainry/domainry-orm/dialect"
	ormdriver "github.com/domainry/domainry-orm/driver"
	"github.com/domainry/domainry-orm/query"
	"github.com/domainry/domainry-orm/schema"
	"github.com/domainry/domainry-orm/sqlhost"
	domain "github.com/domainry/praxis-identity/internal/domain/trusteddevice"
)

const (
	deviceTable       = "praxis_identity_trusted_devices"
	assuranceUseTable = "praxis_identity_trusted_device_assurance_uses"
	consumptionTable  = "praxis_identity_trusted_approval_consumptions"
	auditTable        = "praxis_identity_trusted_device_audit_events"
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
		return nil, errors.New("Trusted Device SQL binding configuration is invalid")
	}
	return &SQLStore{database: database, profile: profile, renderer: renderer}, nil
}

func (binding *SQLStore) Prepare(ctx context.Context, migrations MigrationRegistrar) error {
	if binding == nil || migrations == nil {
		return errors.New("Trusted Device migration registrar is required")
	}
	statements, err := binding.baselineStatements()
	if err != nil {
		return err
	}
	digest := sha256.Sum256([]byte(strings.Join(statements, "\x00")))
	return migrations.ApplyOwnedMigration(ctx, "praxis_trusted_device", 1, "baseline", hex.EncodeToString(digest[:]), func(ctx context.Context) error {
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
		schema.NewTable(binding.renderer, deviceTable).IfNotExists().Columns(
			schema.Column("device_id", schema.TextKey(191)).NotNull(),
			schema.Column("tenant_id", schema.TextKey(191)).NotNull(),
			schema.Column("user_id", schema.TextKey(191)).NotNull(),
			schema.Column("platform", schema.TextKey(64)).NotNull(),
			schema.Column("public_key", schema.Binary()).NotNull(),
			schema.Column("key_fingerprint", schema.TextKey(64)).NotNull(),
			schema.Column("trust", schema.TextKey(16)).NotNull(),
			schema.Column("authorization_revision", schema.TextKey(191)).NotNull(),
			schema.Column("created_at_ms", schema.BigInt()).NotNull(),
			schema.Column("trusted_at_ms", schema.BigInt()).NotNull(),
			schema.Column("revoked_at_ms", schema.BigInt()),
			schema.Column("version", schema.BigInt()).NotNull(),
		).PrimaryKey("device_id").Unique("key_fingerprint"),
		schema.NewTable(binding.renderer, assuranceUseTable).IfNotExists().Columns(
			schema.Column("receipt_digest", schema.TextKey(64)).NotNull(),
			schema.Column("action_digest", schema.TextKey(64)).NotNull(),
			schema.Column("tenant_id", schema.TextKey(191)).NotNull(),
			schema.Column("user_id", schema.TextKey(191)).NotNull(),
			schema.Column("operation", schema.TextKey(32)).NotNull(),
			schema.Column("used_at_ms", schema.BigInt()).NotNull(),
			schema.Column("expires_at_ms", schema.BigInt()).NotNull(),
		).PrimaryKey("receipt_digest"),
		schema.NewTable(binding.renderer, consumptionTable).IfNotExists().Columns(
			schema.Column("challenge_id", schema.TextKey(191)).NotNull(),
			schema.Column("request_digest", schema.TextKey(64)).NotNull(),
			schema.Column("proof_digest", schema.TextKey(64)).NotNull(),
			schema.Column("tenant_id", schema.TextKey(191)).NotNull(),
			schema.Column("user_id", schema.TextKey(191)).NotNull(),
			schema.Column("device_id", schema.TextKey(191)).NotNull(),
			schema.Column("authorization_revision", schema.TextKey(191)).NotNull(),
			schema.Column("key_fingerprint", schema.TextKey(64)).NotNull(),
			schema.Column("approval_id", schema.TextKey(191)).NotNull(),
			schema.Column("expected_version", schema.BigInt()).NotNull(),
			schema.Column("workspace_id", schema.TextKey(191)).NotNull(),
			schema.Column("run_id", schema.TextKey(191)).NotNull(),
			schema.Column("tool_request_digest", schema.TextKey(64)).NotNull(),
			schema.Column("policy_revision", schema.TextKey(191)).NotNull(),
			schema.Column("decision", schema.TextKey(16)).NotNull(),
			schema.Column("issued_at_ms", schema.BigInt()).NotNull(),
			schema.Column("expires_at_ms", schema.BigInt()).NotNull(),
			schema.Column("verified_at_ms", schema.BigInt()).NotNull(),
		).PrimaryKey("challenge_id").Unique("tenant_id", "approval_id", "expected_version"),
		schema.NewTable(binding.renderer, auditTable).IfNotExists().Columns(
			schema.Column("event_id", schema.BigInt()).NotNull().AutoIncrement(),
			schema.Column("tenant_id", schema.TextKey(191)).NotNull(),
			schema.Column("user_id", schema.TextKey(191)).NotNull(),
			schema.Column("device_id", schema.TextKey(191)).NotNull(),
			schema.Column("event", schema.TextKey(64)).NotNull(),
			schema.Column("approval_id", schema.TextKey(191)).NotNull(),
			schema.Column("challenge_id", schema.TextKey(191)).NotNull(),
			schema.Column("occurred_at_ms", schema.BigInt()).NotNull(),
		).PrimaryKey("event_id"),
	}
	statements := make([]string, 0, len(builders)+4)
	for _, builder := range builders {
		statement, arguments, err := builder.Build()
		if err != nil {
			return nil, err
		}
		if len(arguments) != 0 {
			return nil, errors.New("Trusted Device schema unexpectedly contains bind arguments")
		}
		statements = append(statements, statement)
	}
	for _, builder := range []*schema.IndexBuilder{
		schema.NewIndex(binding.renderer, "idx_praxis_trusted_devices_owner", deviceTable).Columns("tenant_id", "user_id", "created_at_ms"),
		schema.NewIndex(binding.renderer, "idx_praxis_trusted_assurance_owner", assuranceUseTable).Columns("tenant_id", "user_id", "used_at_ms"),
		schema.NewIndex(binding.renderer, "idx_praxis_trusted_assurance_expiry", assuranceUseTable).Columns("expires_at_ms"),
		schema.NewIndex(binding.renderer, "idx_praxis_trusted_approval_owner", consumptionTable).Columns("tenant_id", "user_id", "verified_at_ms"),
		schema.NewIndex(binding.renderer, "idx_praxis_trusted_approval_expiry", consumptionTable).Columns("expires_at_ms"),
		schema.NewIndex(binding.renderer, "idx_praxis_trusted_device_audit_owner", auditTable).Columns("tenant_id", "user_id", "event_id"),
	} {
		statement, arguments, err := binding.profile.ApplyCreateIndex(builder).Build()
		if err != nil {
			return nil, err
		}
		if len(arguments) != 0 {
			return nil, errors.New("Trusted Device index unexpectedly contains bind arguments")
		}
		statements = append(statements, statement)
	}
	return statements, nil
}

func (binding *SQLStore) RegisterTrustedDevice(
	ctx context.Context,
	device domain.Device,
	proof domain.ActionAssuranceProof,
	actionDigest string,
) (domain.Device, bool, error) {
	if binding == nil || ctx == nil || device.Validate() != nil || device.Trust != domain.TrustTrusted ||
		proof.Validate(device.TrustedAt) != nil || !validDigest(actionDigest) {
		return domain.Device{}, false, domain.ErrInvalid
	}
	transaction, err := binding.profile.BeginWrite(ctx, binding.database)
	if err != nil {
		return domain.Device{}, false, err
	}
	defer transaction.Rollback(ctx)
	assuranceReplayed, err := binding.claimActionAssurance(ctx, transaction, domain.Principal{
		TenantID: device.TenantID, UserID: device.UserID, AuthorizationRevision: device.AuthorizationRevision,
	}, proof, actionDigest, "register", device.TrustedAt)
	if err != nil {
		return domain.Device{}, false, err
	}
	insert, arguments, err := query.NewInsertBuilder(binding.renderer, deviceTable).
		Columns("device_id", "tenant_id", "user_id", "platform", "public_key", "key_fingerprint", "trust", "authorization_revision", "created_at_ms", "trusted_at_ms", "revoked_at_ms", "version").
		Values(device.DeviceID, device.TenantID, device.UserID, device.Platform, []byte(device.PublicKey), device.KeyFingerprint,
			string(device.Trust), device.AuthorizationRevision, device.CreatedAt.UnixMilli(), device.TrustedAt.UnixMilli(), nil, int64(device.Version)).
		OnConflictDoNothing("key_fingerprint").Build()
	if err != nil {
		return domain.Device{}, false, err
	}
	result, err := transaction.ExecContext(ctx, insert, arguments...)
	if err != nil {
		return domain.Device{}, false, err
	}
	changed, err := result.RowsAffected()
	if err != nil {
		return domain.Device{}, false, err
	}
	if changed == 1 {
		if err := binding.appendAudit(ctx, transaction, device.TenantID, device.UserID, device.DeviceID, "trusted_device.registered", "", "", device.TrustedAt); err != nil {
			return domain.Device{}, false, err
		}
		if err := transaction.Commit(ctx); err != nil {
			return domain.Device{}, false, err
		}
		return device, assuranceReplayed, nil
	}
	existing, err := binding.loadDeviceByFingerprint(ctx, transaction, device.KeyFingerprint, true)
	if err != nil {
		return domain.Device{}, false, err
	}
	if existing.TenantID != device.TenantID || existing.UserID != device.UserID || existing.Platform != device.Platform ||
		existing.Trust != domain.TrustTrusted || subtle.ConstantTimeCompare(existing.PublicKey, device.PublicKey) != 1 {
		return domain.Device{}, false, domain.ErrConflict
	}
	if err := transaction.Commit(ctx); err != nil {
		return domain.Device{}, false, err
	}
	return existing, true, nil
}

func (binding *SQLStore) ListUserDevices(ctx context.Context, tenantID, userID string) ([]domain.Device, error) {
	if binding == nil || ctx == nil || strings.TrimSpace(tenantID) == "" || strings.TrimSpace(userID) == "" {
		return nil, domain.ErrInvalid
	}
	statement, arguments, err := query.NewSelectBuilder(binding.renderer, deviceTable).
		Columns(deviceColumns()...).
		Where(query.And(query.Equal("tenant_id", tenantID), query.Equal("user_id", userID))).
		OrderBy(query.Descending("created_at_ms"), query.Ascending("device_id")).Build()
	if err != nil {
		return nil, err
	}
	rows, err := binding.database.QueryContext(ctx, statement, arguments...)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	devices := make([]domain.Device, 0)
	for rows.Next() {
		device, err := scanDevice(rows)
		if err != nil {
			return nil, err
		}
		devices = append(devices, device)
	}
	return devices, rows.Err()
}

func (binding *SQLStore) FindTrustedDevice(ctx context.Context, tenantID, userID, deviceID string) (domain.Device, error) {
	if binding == nil || ctx == nil || strings.TrimSpace(tenantID) == "" || strings.TrimSpace(userID) == "" || strings.TrimSpace(deviceID) == "" {
		return domain.Device{}, domain.ErrInvalid
	}
	statement, arguments, err := query.NewSelectBuilder(binding.renderer, deviceTable).
		Columns(deviceColumns()...).Where(query.And(
		query.Equal("tenant_id", tenantID), query.Equal("user_id", userID), query.Equal("device_id", deviceID), query.Equal("trust", string(domain.TrustTrusted)),
	)).Build()
	if err != nil {
		return domain.Device{}, err
	}
	device, err := scanDevice(binding.database.QueryRowContext(ctx, statement, arguments...))
	if errors.Is(err, sql.ErrNoRows) {
		return domain.Device{}, domain.ErrNotFound
	}
	return device, err
}

func (binding *SQLStore) RevokeTrustedDevice(
	ctx context.Context,
	principal domain.Principal,
	deviceID string,
	expectedVersion uint64,
	proof domain.ActionAssuranceProof,
	actionDigest string,
	now time.Time,
) (domain.Device, bool, error) {
	now = now.UTC()
	if binding == nil || ctx == nil || principal.Validate() != nil || strings.TrimSpace(deviceID) == "" || expectedVersion == 0 ||
		proof.Validate(now) != nil || !validDigest(actionDigest) || now.IsZero() {
		return domain.Device{}, false, domain.ErrInvalid
	}
	transaction, err := binding.profile.BeginWrite(ctx, binding.database)
	if err != nil {
		return domain.Device{}, false, err
	}
	defer transaction.Rollback(ctx)
	assuranceReplayed, err := binding.claimActionAssurance(ctx, transaction, principal, proof, actionDigest, "revoke", now)
	if err != nil {
		return domain.Device{}, false, err
	}
	device, err := binding.loadOwnedDevice(ctx, transaction, principal.TenantID, principal.UserID, deviceID, true)
	if errors.Is(err, sql.ErrNoRows) {
		return domain.Device{}, false, domain.ErrNotFound
	}
	if err != nil {
		return domain.Device{}, false, err
	}
	if device.Version != expectedVersion {
		if device.Trust == domain.TrustRevoked && assuranceReplayed && device.Version == expectedVersion+1 {
			if err := transaction.Commit(ctx); err != nil {
				return domain.Device{}, false, err
			}
			return device, true, nil
		}
		return domain.Device{}, false, domain.ErrConflict
	}
	if device.Trust == domain.TrustRevoked {
		if err := transaction.Commit(ctx); err != nil {
			return domain.Device{}, false, err
		}
		return device, true, nil
	}
	statement, arguments, err := query.NewUpdateBuilder(binding.renderer, deviceTable).
		Set("trust", string(domain.TrustRevoked)).Set("authorization_revision", principal.AuthorizationRevision).
		Set("revoked_at_ms", now.UnixMilli()).Set("version", int64(device.Version+1)).
		Where(query.And(query.Equal("device_id", deviceID), query.Equal("tenant_id", principal.TenantID),
			query.Equal("user_id", principal.UserID), query.Equal("trust", string(domain.TrustTrusted)), query.Equal("version", int64(device.Version)))).Build()
	if err != nil {
		return domain.Device{}, false, err
	}
	result, err := transaction.ExecContext(ctx, statement, arguments...)
	if err != nil {
		return domain.Device{}, false, err
	}
	changed, err := result.RowsAffected()
	if err != nil || changed != 1 {
		return domain.Device{}, false, domain.ErrConflict
	}
	device.Trust = domain.TrustRevoked
	device.AuthorizationRevision = principal.AuthorizationRevision
	device.RevokedAt = now
	device.Version++
	if err := binding.appendAudit(ctx, transaction, device.TenantID, device.UserID, device.DeviceID, "trusted_device.revoked", "", "", now); err != nil {
		return domain.Device{}, false, err
	}
	if err := transaction.Commit(ctx); err != nil {
		return domain.Device{}, false, err
	}
	return device, assuranceReplayed, nil
}

func (binding *SQLStore) ConsumeTrustedApproval(ctx context.Context, consumption domain.ApprovalConsumption) (domain.VerifiedApproval, bool, error) {
	if binding == nil || ctx == nil || consumption.Validate() != nil {
		return domain.VerifiedApproval{}, false, domain.ErrInvalid
	}
	transaction, err := binding.profile.BeginWrite(ctx, binding.database)
	if err != nil {
		return domain.VerifiedApproval{}, false, err
	}
	defer transaction.Rollback(ctx)
	verified := consumption.Verified
	challenge := verified.Challenge
	device, err := binding.loadOwnedDevice(ctx, transaction, verified.TenantID, verified.UserID, verified.DeviceID, true)
	if errors.Is(err, sql.ErrNoRows) {
		return domain.VerifiedApproval{}, false, domain.ErrForbidden
	}
	if err != nil {
		return domain.VerifiedApproval{}, false, err
	}
	if device.Trust != domain.TrustTrusted || device.KeyFingerprint != verified.KeyFingerprint {
		return domain.VerifiedApproval{}, false, domain.ErrForbidden
	}
	statement, arguments, err := query.NewInsertBuilder(binding.renderer, consumptionTable).
		Columns("challenge_id", "request_digest", "proof_digest", "tenant_id", "user_id", "device_id", "authorization_revision", "key_fingerprint",
			"approval_id", "expected_version", "workspace_id", "run_id", "tool_request_digest", "policy_revision", "decision", "issued_at_ms", "expires_at_ms", "verified_at_ms").
		Values(challenge.ChallengeID, consumption.RequestDigest, consumption.ProofDigest, verified.TenantID, verified.UserID, verified.DeviceID,
			verified.AuthorizationRevision, verified.KeyFingerprint, challenge.ApprovalID, int64(challenge.ExpectedVersion), challenge.WorkspaceID, challenge.RunID,
			challenge.ToolRequestDigest, challenge.PolicyRevision, string(challenge.Decision), challenge.IssuedAt.UnixMilli(), challenge.ExpiresAt.UnixMilli(), verified.VerifiedAt.UnixMilli()).
		OnConflictDoNothing("tenant_id", "approval_id", "expected_version").Build()
	if err != nil {
		return domain.VerifiedApproval{}, false, err
	}
	result, err := transaction.ExecContext(ctx, statement, arguments...)
	if err != nil {
		if binding.profile.ClassifyError(err) == ormdriver.ErrorConstraintViolation {
			return domain.VerifiedApproval{}, false, domain.ErrConflict
		}
		return domain.VerifiedApproval{}, false, err
	}
	changed, err := result.RowsAffected()
	if err != nil {
		return domain.VerifiedApproval{}, false, err
	}
	if changed == 1 {
		if err := binding.appendAudit(ctx, transaction, verified.TenantID, verified.UserID, verified.DeviceID,
			"trusted_device.approval_verified", challenge.ApprovalID, challenge.ChallengeID, verified.VerifiedAt); err != nil {
			return domain.VerifiedApproval{}, false, err
		}
		if err := transaction.Commit(ctx); err != nil {
			return domain.VerifiedApproval{}, false, err
		}
		return verified, false, nil
	}
	stored, requestDigest, err := binding.loadApprovalConsumption(
		ctx,
		transaction,
		verified.TenantID,
		challenge.ApprovalID,
		challenge.ExpectedVersion,
	)
	if err != nil {
		return domain.VerifiedApproval{}, false, err
	}
	if subtle.ConstantTimeCompare([]byte(requestDigest), []byte(consumption.RequestDigest)) != 1 {
		return domain.VerifiedApproval{}, false, domain.ErrConflict
	}
	if err := transaction.Commit(ctx); err != nil {
		return domain.VerifiedApproval{}, false, err
	}
	return stored, true, nil
}

func (binding *SQLStore) claimActionAssurance(
	ctx context.Context,
	database sqlhost.DBTX,
	principal domain.Principal,
	proof domain.ActionAssuranceProof,
	actionDigest string,
	operation string,
	now time.Time,
) (bool, error) {
	if principal.Validate() != nil || proof.Validate(now) != nil || !validDigest(actionDigest) ||
		(operation != "register" && operation != "revoke") {
		return false, domain.ErrInvalid
	}
	statement, arguments, err := query.NewInsertBuilder(binding.renderer, assuranceUseTable).
		Columns("receipt_digest", "action_digest", "tenant_id", "user_id", "operation", "used_at_ms", "expires_at_ms").
		Values(proof.ReceiptDigest, actionDigest, principal.TenantID, principal.UserID, operation, now.UTC().UnixMilli(), proof.ExpiresAt.UTC().UnixMilli()).
		OnConflictDoNothing("receipt_digest").Build()
	if err != nil {
		return false, err
	}
	result, err := database.ExecContext(ctx, statement, arguments...)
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
	statement, arguments, err = query.NewSelectBuilder(binding.renderer, assuranceUseTable).
		Columns("action_digest", "tenant_id", "user_id", "operation", "expires_at_ms").
		Where(query.Equal("receipt_digest", proof.ReceiptDigest)).Build()
	if err != nil {
		return false, err
	}
	var storedActionDigest, tenantID, userID, storedOperation string
	var expiresAt int64
	if err := database.QueryRowContext(ctx, statement, arguments...).Scan(
		&storedActionDigest, &tenantID, &userID, &storedOperation, &expiresAt,
	); err != nil {
		return false, err
	}
	if subtle.ConstantTimeCompare([]byte(storedActionDigest), []byte(actionDigest)) != 1 ||
		tenantID != principal.TenantID || userID != principal.UserID || storedOperation != operation ||
		expiresAt != proof.ExpiresAt.UTC().UnixMilli() {
		return false, domain.ErrConflict
	}
	return true, nil
}

func validDigest(value string) bool {
	decoded, err := hex.DecodeString(value)
	return err == nil && len(decoded) == sha256.Size && value == hex.EncodeToString(decoded)
}

func (binding *SQLStore) loadDeviceByFingerprint(ctx context.Context, database sqlhost.DBTX, fingerprint string, lock bool) (domain.Device, error) {
	builder := query.NewSelectBuilder(binding.renderer, deviceTable).Columns(deviceColumns()...).Where(query.Equal("key_fingerprint", fingerprint))
	if lock {
		var err error
		builder, err = binding.profile.ApplyClaimLock(builder, false)
		if err != nil {
			return domain.Device{}, err
		}
	}
	statement, arguments, err := builder.Build()
	if err != nil {
		return domain.Device{}, err
	}
	return scanDevice(database.QueryRowContext(ctx, statement, arguments...))
}

func (binding *SQLStore) loadOwnedDevice(ctx context.Context, database sqlhost.DBTX, tenantID, userID, deviceID string, lock bool) (domain.Device, error) {
	builder := query.NewSelectBuilder(binding.renderer, deviceTable).Columns(deviceColumns()...).Where(query.And(
		query.Equal("tenant_id", tenantID), query.Equal("user_id", userID), query.Equal("device_id", deviceID),
	))
	if lock {
		var err error
		builder, err = binding.profile.ApplyClaimLock(builder, false)
		if err != nil {
			return domain.Device{}, err
		}
	}
	statement, arguments, err := builder.Build()
	if err != nil {
		return domain.Device{}, err
	}
	return scanDevice(database.QueryRowContext(ctx, statement, arguments...))
}

func (binding *SQLStore) loadConsumption(ctx context.Context, database sqlhost.DBTX, challengeID string) (domain.VerifiedApproval, string, error) {
	statement, arguments, err := query.NewSelectBuilder(binding.renderer, consumptionTable).Columns(
		"request_digest", "challenge_id", "tenant_id", "user_id", "device_id", "authorization_revision", "key_fingerprint", "approval_id", "expected_version",
		"workspace_id", "run_id", "tool_request_digest", "policy_revision", "decision", "issued_at_ms", "expires_at_ms", "verified_at_ms",
	).Where(query.Equal("challenge_id", challengeID)).Build()
	if err != nil {
		return domain.VerifiedApproval{}, "", err
	}
	return scanConsumption(database.QueryRowContext(ctx, statement, arguments...))
}

func (binding *SQLStore) loadApprovalConsumption(
	ctx context.Context,
	database sqlhost.DBTX,
	tenantID string,
	approvalID string,
	expectedVersion uint64,
) (domain.VerifiedApproval, string, error) {
	statement, arguments, err := query.NewSelectBuilder(binding.renderer, consumptionTable).Columns(
		"request_digest", "challenge_id", "tenant_id", "user_id", "device_id", "authorization_revision", "key_fingerprint", "approval_id", "expected_version",
		"workspace_id", "run_id", "tool_request_digest", "policy_revision", "decision", "issued_at_ms", "expires_at_ms", "verified_at_ms",
	).Where(query.And(
		query.Equal("tenant_id", tenantID),
		query.Equal("approval_id", approvalID),
		query.Equal("expected_version", int64(expectedVersion)),
	)).Build()
	if err != nil {
		return domain.VerifiedApproval{}, "", err
	}
	return scanConsumption(database.QueryRowContext(ctx, statement, arguments...))
}

type consumptionScanner interface {
	Scan(...any) error
}

func scanConsumption(row consumptionScanner) (domain.VerifiedApproval, string, error) {
	var requestDigest, challengeID, tenantID, userID, deviceID, authorizationRevision, keyFingerprint, approvalID string
	var workspaceID, runID, toolDigest, policyRevision, decision string
	var expectedVersion uint64
	var issuedAt, expiresAt, verifiedAt int64
	err := row.Scan(
		&requestDigest, &challengeID, &tenantID, &userID, &deviceID, &authorizationRevision, &keyFingerprint, &approvalID, &expectedVersion,
		&workspaceID, &runID, &toolDigest, &policyRevision, &decision, &issuedAt, &expiresAt, &verifiedAt,
	)
	if err != nil {
		return domain.VerifiedApproval{}, "", err
	}
	verified := domain.VerifiedApproval{
		Challenge: domain.ApprovalChallenge{
			ChallengeID: challengeID, ApprovalID: approvalID, ExpectedVersion: expectedVersion,
			WorkspaceID: workspaceID, RunID: runID, ToolRequestDigest: toolDigest, PolicyRevision: policyRevision,
			Decision: domain.ApprovalDecision(decision), IssuedAt: time.UnixMilli(issuedAt).UTC(), ExpiresAt: time.UnixMilli(expiresAt).UTC(),
		},
		TenantID: tenantID, UserID: userID, DeviceID: deviceID, AuthorizationRevision: authorizationRevision,
		KeyFingerprint: keyFingerprint, VerifiedAt: time.UnixMilli(verifiedAt).UTC(),
	}
	if verified.Validate() != nil {
		return domain.VerifiedApproval{}, "", errors.New("stored Trusted Approval is invalid")
	}
	return verified, requestDigest, nil
}

func (binding *SQLStore) appendAudit(ctx context.Context, database sqlhost.DBTX, tenantID, userID, deviceID, event, approvalID, challengeID string, now time.Time) error {
	statement, arguments, err := query.NewInsertBuilder(binding.renderer, auditTable).
		Columns("tenant_id", "user_id", "device_id", "event", "approval_id", "challenge_id", "occurred_at_ms").
		Values(tenantID, userID, deviceID, event, approvalID, challengeID, now.UTC().UnixMilli()).Build()
	if err != nil {
		return err
	}
	_, err = database.ExecContext(ctx, statement, arguments...)
	return err
}

func deviceColumns() []string {
	return []string{"device_id", "tenant_id", "user_id", "platform", "public_key", "key_fingerprint", "trust", "authorization_revision", "created_at_ms", "trusted_at_ms", "revoked_at_ms", "version"}
}

type scanner interface {
	Scan(...any) error
}

func scanDevice(row scanner) (domain.Device, error) {
	var device domain.Device
	var publicKey []byte
	var trust string
	var createdAt, trustedAt int64
	var revokedAt sql.NullInt64
	if err := row.Scan(&device.DeviceID, &device.TenantID, &device.UserID, &device.Platform, &publicKey, &device.KeyFingerprint,
		&trust, &device.AuthorizationRevision, &createdAt, &trustedAt, &revokedAt, &device.Version); err != nil {
		return domain.Device{}, err
	}
	device.PublicKey = append(ed25519.PublicKey(nil), publicKey...)
	device.Trust = domain.Trust(trust)
	device.CreatedAt = time.UnixMilli(createdAt).UTC()
	device.TrustedAt = time.UnixMilli(trustedAt).UTC()
	if revokedAt.Valid {
		device.RevokedAt = time.UnixMilli(revokedAt.Int64).UTC()
	}
	if device.Validate() != nil {
		return domain.Device{}, errors.New("stored Trusted Device is invalid")
	}
	return device, nil
}
