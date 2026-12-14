package resourcedelegation

import (
	"context"
	"crypto/sha256"
	"database/sql"
	"encoding/hex"
	"errors"
	"fmt"
	"strings"
	"time"

	ormdialect "github.com/domainry/domainry-orm/dialect"
	ormdriver "github.com/domainry/domainry-orm/driver"
	"github.com/domainry/domainry-orm/query"
	"github.com/domainry/domainry-orm/schema"
	domain "github.com/domainry/praxis-identity/internal/domain/resourcedelegation"
	handlers "github.com/domainry/praxis-identity/internal/handlers/resourcedelegation"
)

const (
	delegationTable        = "praxis_identity_resource_delegations"
	operationTable         = "praxis_identity_resource_delegation_operations"
	auditTable             = "praxis_identity_resource_delegation_audit_events"
	exchangeRateLimitTable = "praxis_identity_resource_delegation_exchange_rate_limits"
	exchangeAuditTable     = "praxis_identity_resource_delegation_exchange_events"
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
		return nil, errors.New("Resource Delegation SQL binding configuration is invalid")
	}
	return &SQLStore{database: database, profile: profile, renderer: renderer}, nil
}

func (binding *SQLStore) Prepare(ctx context.Context, migrations MigrationRegistrar) error {
	if binding == nil || migrations == nil {
		return errors.New("Resource Delegation migration registrar is required")
	}
	statements, err := binding.baselineStatements()
	if err != nil {
		return err
	}
	digest := sha256.Sum256([]byte(strings.Join(statements, "\x00")))
	if err := migrations.ApplyOwnedMigration(ctx, "praxis_identity_resource_delegation", 1, "baseline", hex.EncodeToString(digest[:]), func(ctx context.Context) error {
		for _, statement := range statements {
			if _, err := binding.database.ExecContext(ctx, statement); err != nil {
				return err
			}
		}
		return nil
	}); err != nil {
		return err
	}
	return binding.prepareActionChallenges(ctx, migrations)
}

func (binding *SQLStore) baselineStatements() ([]string, error) {
	builders := []*schema.TableBuilder{
		schema.NewTable(binding.renderer, delegationTable).IfNotExists().Columns(
			schema.Column("tenant_id", schema.TextKey(191)).NotNull(),
			schema.Column("delegation_id", schema.TextKey(191)).NotNull(),
			schema.Column("subject_user_id", schema.TextKey(191)).NotNull(),
			schema.Column("actor_application_key", schema.TextKey(191)).NotNull(),
			schema.Column("workspace_id", schema.TextKey(191)).NotNull(),
			schema.Column("audience", schema.TextKey(191)).NotNull(),
			schema.Column("resource", schema.TextKey(191)).NotNull(),
			schema.Column("action", schema.TextKey(191)).NotNull(),
			schema.Column("purpose", schema.TextKey(191)).NotNull(),
			schema.Column("subject_authorization_revision", schema.TextKey(255)).NotNull(),
			schema.Column("status", schema.TextKey(32)).NotNull(),
			schema.Column("revision", schema.BigInt()).NotNull(),
			schema.Column("expires_at_ms", schema.BigInt()).NotNull(),
			schema.Column("created_by", schema.TextKey(191)).NotNull(),
			schema.Column("created_at_ms", schema.BigInt()).NotNull(),
			schema.Column("updated_at_ms", schema.BigInt()).NotNull(),
		).PrimaryKey("tenant_id", "delegation_id"),
		schema.NewTable(binding.renderer, operationTable).IfNotExists().Columns(
			schema.Column("tenant_id", schema.TextKey(191)).NotNull(),
			schema.Column("actor_user_id", schema.TextKey(191)).NotNull(),
			schema.Column("authorization_revision", schema.TextKey(255)).NotNull(),
			schema.Column("idempotency_hash", schema.TextKey(64)).NotNull(),
			schema.Column("operation_kind", schema.TextKey(64)).NotNull(),
			schema.Column("request_hash", schema.TextKey(64)).NotNull(),
			schema.Column("delegation_id", schema.TextKey(191)).NotNull(),
			schema.Column("operation_reason", schema.Text()).NotNull(),
			schema.Column("occurred_at_ms", schema.BigInt()).NotNull(),
		).PrimaryKey("tenant_id", "actor_user_id", "idempotency_hash"),
		schema.NewTable(binding.renderer, auditTable).IfNotExists().Columns(
			schema.Column("event_id", schema.BigInt()).NotNull().AutoIncrement(),
			schema.Column("tenant_id", schema.TextKey(191)).NotNull(),
			schema.Column("delegation_id", schema.TextKey(191)).NotNull(),
			schema.Column("subject_user_id", schema.TextKey(191)).NotNull(),
			schema.Column("actor_application_key", schema.TextKey(191)).NotNull(),
			schema.Column("workspace_id", schema.TextKey(191)).NotNull(),
			schema.Column("event", schema.TextKey(191)).NotNull(),
			schema.Column("actor_user_id", schema.TextKey(191)).NotNull(),
			schema.Column("operation_reason", schema.Text()).NotNull(),
			schema.Column("occurred_at_ms", schema.BigInt()).NotNull(),
		).PrimaryKey("event_id"),
		schema.NewTable(binding.renderer, exchangeRateLimitTable).IfNotExists().Columns(
			schema.Column("tenant_id", schema.TextKey(191)).NotNull(),
			schema.Column("actor_application_key", schema.TextKey(191)).NotNull(),
			schema.Column("window_started_at_ms", schema.BigInt()).NotNull(),
			schema.Column("request_count", schema.BigInt()).NotNull(),
			schema.Column("revision", schema.BigInt()).NotNull(),
			schema.Column("updated_at_ms", schema.BigInt()).NotNull(),
		).PrimaryKey("tenant_id", "actor_application_key"),
		schema.NewTable(binding.renderer, exchangeAuditTable).IfNotExists().Columns(
			schema.Column("event_id", schema.BigInt()).NotNull().AutoIncrement(),
			schema.Column("tenant_id", schema.TextKey(191)).NotNull(),
			schema.Column("delegation_id", schema.TextKey(191)).NotNull(),
			schema.Column("delegation_revision", schema.TextKey(255)).NotNull(),
			schema.Column("subject_user_id", schema.TextKey(191)).NotNull(),
			schema.Column("actor_application_key", schema.TextKey(191)).NotNull(),
			schema.Column("actor_credential_id", schema.TextKey(191)).NotNull(),
			schema.Column("actor_authorization_revision", schema.TextKey(255)).NotNull(),
			schema.Column("workspace_id", schema.TextKey(191)).NotNull(),
			schema.Column("token_id_hash", schema.TextKey(64)).NotNull(),
			schema.Column("issued_at_ms", schema.BigInt()).NotNull(),
			schema.Column("expires_at_ms", schema.BigInt()).NotNull(),
		).PrimaryKey("event_id"),
	}
	statements := make([]string, 0, len(builders)+6)
	for _, builder := range builders {
		statement, arguments, err := builder.Build()
		if err != nil {
			return nil, err
		}
		if len(arguments) != 0 {
			return nil, errors.New("Resource Delegation schema unexpectedly contains bind arguments")
		}
		statements = append(statements, statement)
	}
	for _, builder := range []*schema.IndexBuilder{
		schema.NewIndex(binding.renderer, "idx_praxis_delegation_subject", delegationTable).Columns("tenant_id", "subject_user_id", "created_at_ms", "delegation_id"),
		schema.NewIndex(binding.renderer, "idx_praxis_delegation_actor", delegationTable).Columns("tenant_id", "actor_application_key", "status", "expires_at_ms"),
		schema.NewIndex(binding.renderer, "idx_praxis_delegation_expiry", delegationTable).Columns("status", "expires_at_ms"),
		schema.NewIndex(binding.renderer, "idx_praxis_delegation_audit_owner", auditTable).Columns("tenant_id", "subject_user_id", "event_id"),
		schema.NewIndex(binding.renderer, "idx_praxis_delegation_exchange_subject", exchangeAuditTable).Columns("tenant_id", "subject_user_id", "event_id"),
		schema.NewIndex(binding.renderer, "idx_praxis_delegation_exchange_actor", exchangeAuditTable).Columns("tenant_id", "actor_application_key", "event_id"),
	} {
		statement, arguments, err := binding.profile.ApplyCreateIndex(builder).Build()
		if err != nil {
			return nil, err
		}
		if len(arguments) != 0 {
			return nil, errors.New("Resource Delegation index unexpectedly contains bind arguments")
		}
		statements = append(statements, statement)
	}
	return statements, nil
}

func (binding *SQLStore) CreateResourceDelegation(
	ctx context.Context,
	input handlers.CreateResourceDelegationMutation,
) (domain.Delegation, bool, error) {
	return binding.retryAssuredMutation(ctx, func() (domain.Delegation, bool, error) {
		return binding.createResourceDelegation(ctx, input)
	})
}

func (binding *SQLStore) createResourceDelegation(ctx context.Context, input handlers.CreateResourceDelegationMutation) (domain.Delegation, bool, error) {
	input.Delegation = input.Delegation.Normalize()
	if binding == nil || input.Delegation.Validate() != nil {
		return domain.Delegation{}, false, domain.ErrInvalid
	}
	value := input.Delegation
	intent := domain.ActionIntent{Operation: "create", TenantID: value.TenantID, UserID: value.SubjectUserID,
		AuthorizationRevision: value.SubjectAuthorizationRevision, IdempotencyKey: input.IdempotencyKey,
		ActorApplicationKey: value.ActorApplicationKey, WorkspaceID: value.WorkspaceID, Purpose: value.Purpose,
		ExpiresAtMillis: value.ExpiresAt.UnixMilli(), Reason: input.Reason}
	transaction, err := binding.profile.BeginWrite(ctx, binding.database)
	if err != nil {
		return domain.Delegation{}, false, err
	}
	defer transaction.Rollback(ctx)
	if err := binding.consumeActionChallenge(ctx, transaction, intent, input.Assurance, time.Now().UTC()); err != nil {
		return domain.Delegation{}, false, err
	}
	requestHash := createRequestHash(input)
	replay, operation, err := binding.claimOperation(ctx, transaction, managementOperation{
		TenantID: input.Delegation.TenantID, ActorUserID: input.Delegation.CreatedBy,
		AuthorizationRevision: input.Delegation.SubjectAuthorizationRevision,
		IdempotencyKey:        input.IdempotencyKey, Kind: "resource_delegation.create", RequestHash: requestHash,
		DelegationID: input.Delegation.ID, Reason: input.Reason, OccurredAt: input.Delegation.CreatedAt,
	})
	if err != nil {
		return domain.Delegation{}, false, err
	}
	var stored domain.Delegation
	if replay {
		stored, err = binding.load(ctx, transaction, input.Delegation.TenantID, operation.DelegationID, false)
	} else {
		err = binding.insert(ctx, transaction, input.Delegation)
		if err == nil {
			stored = input.Delegation
			err = binding.insertAudit(ctx, transaction, stored, "identity.resource_delegation.created", stored.CreatedBy, input.Reason, stored.CreatedAt)
		}
	}
	if err != nil {
		return domain.Delegation{}, false, err
	}
	if err := transaction.Commit(ctx); err != nil {
		return domain.Delegation{}, false, err
	}
	return stored, replay, nil
}

func (binding *SQLStore) RevokeResourceDelegation(
	ctx context.Context,
	input handlers.RevokeResourceDelegationMutation,
) (domain.Delegation, bool, error) {
	return binding.retryAssuredMutation(ctx, func() (domain.Delegation, bool, error) {
		return binding.revokeResourceDelegation(ctx, input)
	})
}

func (binding *SQLStore) retryAssuredMutation(ctx context.Context, mutate func() (domain.Delegation, bool, error)) (domain.Delegation, bool, error) {
	if binding == nil || ctx == nil {
		return domain.Delegation{}, false, domain.ErrInvalid
	}
	for attempt := 1; ; attempt++ {
		delegation, replayed, err := mutate()
		if err == nil || attempt == 3 || ctx.Err() != nil || binding.profile.ClassifyError(err) != ormdriver.ErrorSerialization {
			return delegation, replayed, err
		}
	}
}

func (binding *SQLStore) revokeResourceDelegation(ctx context.Context, input handlers.RevokeResourceDelegationMutation) (domain.Delegation, bool, error) {
	if binding == nil {
		return domain.Delegation{}, false, domain.ErrInvalid
	}
	transaction, err := binding.profile.BeginWrite(ctx, binding.database)
	if err != nil {
		return domain.Delegation{}, false, err
	}
	defer transaction.Rollback(ctx)
	intent := domain.ActionIntent{Operation: "revoke", TenantID: input.TenantID, UserID: input.UserID,
		AuthorizationRevision: input.AuthorizationRevision, IdempotencyKey: input.IdempotencyKey,
		DelegationID: input.DelegationID, ExpectedRevision: input.ExpectedRevision, Reason: input.Reason}
	if err := binding.consumeActionChallenge(ctx, transaction, intent, input.Assurance, time.Now().UTC()); err != nil {
		return domain.Delegation{}, false, err
	}
	requestHash := revokeRequestHash(input)
	replay, operation, err := binding.claimOperation(ctx, transaction, managementOperation{
		TenantID: input.TenantID, ActorUserID: input.UserID, AuthorizationRevision: input.AuthorizationRevision,
		IdempotencyKey: input.IdempotencyKey, Kind: "resource_delegation.revoke", RequestHash: requestHash,
		DelegationID: input.DelegationID, Reason: input.Reason, OccurredAt: input.Now,
	})
	if err != nil {
		return domain.Delegation{}, false, err
	}
	stored, err := binding.load(ctx, transaction, input.TenantID, operation.DelegationID, !replay)
	if errors.Is(err, sql.ErrNoRows) {
		err = domain.ErrNotFound
	}
	if err != nil {
		return domain.Delegation{}, false, err
	}
	if replay {
		if stored.Status != domain.StatusRevoked || stored.Revision != input.ExpectedRevision+1 {
			return domain.Delegation{}, false, domain.ErrConflict
		}
	} else {
		if stored.SubjectUserID != input.UserID {
			return domain.Delegation{}, false, domain.ErrForbidden
		}
		revoked, revokeErr := stored.Revoke(input.ExpectedRevision, input.Now)
		if revokeErr != nil {
			return domain.Delegation{}, false, revokeErr
		}
		if err := binding.updateRevoked(ctx, transaction, stored, revoked); err != nil {
			return domain.Delegation{}, false, err
		}
		stored = revoked
		if err := binding.insertAudit(ctx, transaction, stored, "identity.resource_delegation.revoked", input.UserID, input.Reason, input.Now); err != nil {
			return domain.Delegation{}, false, err
		}
	}
	if err := transaction.Commit(ctx); err != nil {
		return domain.Delegation{}, false, err
	}
	return stored, replay, nil
}

func (binding *SQLStore) LoadResourceDelegation(ctx context.Context, tenantID, delegationID string) (domain.Delegation, error) {
	if binding == nil || !domain.ValidIdentifier(tenantID) || !domain.ValidIdentifier(delegationID) {
		return domain.Delegation{}, domain.ErrInvalid
	}
	value, err := binding.load(ctx, binding.database, strings.TrimSpace(tenantID), strings.TrimSpace(delegationID), false)
	if errors.Is(err, sql.ErrNoRows) {
		return domain.Delegation{}, domain.ErrNotFound
	}
	return value, err
}

func (binding *SQLStore) ListResourceDelegations(
	ctx context.Context,
	tenantID string,
	userID string,
	after handlers.ResourceDelegationCursor,
	limit uint16,
) ([]domain.Delegation, error) {
	tenantID = strings.TrimSpace(tenantID)
	userID = strings.TrimSpace(userID)
	after = after.Normalize()
	if binding == nil || ctx == nil || !domain.ValidIdentifier(tenantID) || !domain.ValidIdentifier(userID) ||
		after.Validate() != nil || limit == 0 || limit > handlers.MaxResourceDelegationPageSize+1 {
		return nil, domain.ErrInvalid
	}
	predicate := query.And(query.Equal("tenant_id", tenantID), query.Equal("subject_user_id", userID))
	if !after.CreatedAt.IsZero() {
		predicate = query.And(predicate, query.Or(
			query.LessThan("created_at_ms", after.CreatedAt.UnixMilli()),
			query.And(query.Equal("created_at_ms", after.CreatedAt.UnixMilli()), query.GreaterThan("delegation_id", after.DelegationID)),
		))
	}
	statement, arguments, err := query.NewSelectBuilder(binding.renderer, delegationTable).
		Columns(
			"delegation_id", "actor_application_key", "workspace_id", "audience", "resource", "action", "purpose",
			"subject_authorization_revision", "status", "revision", "expires_at_ms", "created_by", "created_at_ms", "updated_at_ms",
		).
		Where(predicate).
		OrderBy(query.Descending("created_at_ms"), query.Ascending("delegation_id")).
		Limit(int(limit)).
		Build()
	if err != nil {
		return nil, err
	}
	rows, err := binding.database.QueryContext(ctx, statement, arguments...)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	values := make([]domain.Delegation, 0, limit)
	for rows.Next() {
		value := domain.Delegation{TenantID: tenantID, SubjectUserID: userID}
		var purpose, status string
		var expiresAt, createdAt, updatedAt int64
		if err := rows.Scan(
			&value.ID, &value.ActorApplicationKey, &value.WorkspaceID, &value.Audience, &value.Resource, &value.Action,
			&purpose, &value.SubjectAuthorizationRevision, &status, &value.Revision, &expiresAt, &value.CreatedBy, &createdAt, &updatedAt,
		); err != nil {
			return nil, err
		}
		value.Purpose, value.Status = domain.Purpose(purpose), domain.Status(status)
		value.ExpiresAt, value.CreatedAt, value.UpdatedAt = time.UnixMilli(expiresAt).UTC(), time.UnixMilli(createdAt).UTC(), time.UnixMilli(updatedAt).UTC()
		value = value.Normalize()
		if value.Validate() != nil {
			return nil, errors.New("Resource Delegation persistence contains an invalid record")
		}
		values = append(values, value)
	}
	if err := rows.Err(); err != nil {
		return nil, err
	}
	return values, nil
}

var _ handlers.ListResourceDelegationsCapabilities = (*SQLStore)(nil)

type queryRowContext interface {
	QueryRowContext(context.Context, string, ...any) *sql.Row
}

func (binding *SQLStore) load(
	ctx context.Context,
	querier queryRowContext,
	tenantID string,
	delegationID string,
	lock bool,
) (domain.Delegation, error) {
	selectBuilder := query.NewSelectBuilder(binding.renderer, delegationTable).
		Columns(
			"subject_user_id", "actor_application_key", "workspace_id", "audience", "resource", "action", "purpose",
			"subject_authorization_revision", "status", "revision", "expires_at_ms", "created_by", "created_at_ms", "updated_at_ms",
		).
		Where(query.And(query.Equal("tenant_id", tenantID), query.Equal("delegation_id", delegationID)))
	if lock {
		var err error
		selectBuilder, err = binding.profile.ApplyClaimLock(selectBuilder, false)
		if err != nil {
			return domain.Delegation{}, err
		}
	}
	statement, arguments, err := selectBuilder.Build()
	if err != nil {
		return domain.Delegation{}, err
	}
	value := domain.Delegation{ID: delegationID, TenantID: tenantID}
	var purpose, status string
	var expiresAt, createdAt, updatedAt int64
	err = querier.QueryRowContext(ctx, statement, arguments...).Scan(
		&value.SubjectUserID, &value.ActorApplicationKey, &value.WorkspaceID, &value.Audience,
		&value.Resource, &value.Action, &purpose, &value.SubjectAuthorizationRevision,
		&status, &value.Revision, &expiresAt, &value.CreatedBy, &createdAt, &updatedAt,
	)
	if err != nil {
		return domain.Delegation{}, err
	}
	value.Purpose = domain.Purpose(purpose)
	value.Status = domain.Status(status)
	value.ExpiresAt = time.UnixMilli(expiresAt).UTC()
	value.CreatedAt = time.UnixMilli(createdAt).UTC()
	value.UpdatedAt = time.UnixMilli(updatedAt).UTC()
	value = value.Normalize()
	if value.Validate() != nil {
		return domain.Delegation{}, errors.New("Resource Delegation persistence contains an invalid record")
	}
	return value, nil
}

func (binding *SQLStore) insert(ctx context.Context, transaction ormdriver.Transaction, value domain.Delegation) error {
	statement, arguments, err := query.NewInsertBuilder(binding.renderer, delegationTable).
		Columns(
			"tenant_id", "delegation_id", "subject_user_id", "actor_application_key", "workspace_id",
			"audience", "resource", "action", "purpose", "subject_authorization_revision", "status", "revision",
			"expires_at_ms", "created_by", "created_at_ms", "updated_at_ms",
		).
		Values(
			value.TenantID, value.ID, value.SubjectUserID, value.ActorApplicationKey, value.WorkspaceID,
			value.Audience, value.Resource, value.Action, string(value.Purpose), value.SubjectAuthorizationRevision,
			string(value.Status), value.Revision, value.ExpiresAt.UnixMilli(), value.CreatedBy,
			value.CreatedAt.UnixMilli(), value.UpdatedAt.UnixMilli(),
		).
		OnConflictDoNothing("tenant_id", "delegation_id").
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
		return domain.ErrConflict
	}
	return nil
}

func (binding *SQLStore) updateRevoked(ctx context.Context, transaction ormdriver.Transaction, before, after domain.Delegation) error {
	statement, arguments, err := query.NewUpdateBuilder(binding.renderer, delegationTable).
		Set("status", string(after.Status)).
		Set("revision", after.Revision).
		Set("updated_at_ms", after.UpdatedAt.UnixMilli()).
		Where(query.And(
			query.Equal("tenant_id", before.TenantID), query.Equal("delegation_id", before.ID),
			query.Equal("subject_user_id", before.SubjectUserID), query.Equal("status", string(domain.StatusActive)),
			query.Equal("revision", before.Revision),
		)).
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
		return domain.ErrConflict
	}
	return nil
}

type managementOperation struct {
	TenantID              string
	ActorUserID           string
	AuthorizationRevision string
	IdempotencyKey        string
	Kind                  string
	RequestHash           string
	DelegationID          string
	Reason                string
	OccurredAt            time.Time
}

func (binding *SQLStore) claimOperation(
	ctx context.Context,
	transaction ormdriver.Transaction,
	operation managementOperation,
) (bool, managementOperation, error) {
	idempotencyDigest := sha256.Sum256([]byte(operation.IdempotencyKey))
	idempotencyHash := hex.EncodeToString(idempotencyDigest[:])
	statement, arguments, err := query.NewInsertBuilder(binding.renderer, operationTable).
		Columns(
			"tenant_id", "actor_user_id", "authorization_revision", "idempotency_hash", "operation_kind",
			"request_hash", "delegation_id", "operation_reason", "occurred_at_ms",
		).
		Values(
			operation.TenantID, operation.ActorUserID, operation.AuthorizationRevision, idempotencyHash,
			operation.Kind, operation.RequestHash, operation.DelegationID, operation.Reason, operation.OccurredAt.UnixMilli(),
		).
		OnConflictDoNothing("tenant_id", "actor_user_id", "idempotency_hash").
		Build()
	if err != nil {
		return false, managementOperation{}, err
	}
	result, err := transaction.ExecContext(ctx, statement, arguments...)
	if err != nil {
		return false, managementOperation{}, err
	}
	rows, err := result.RowsAffected()
	if err != nil {
		return false, managementOperation{}, err
	}
	if rows == 1 {
		return false, operation, nil
	}
	if rows != 0 {
		return false, managementOperation{}, domain.ErrConflict
	}
	statement, arguments, err = query.NewSelectBuilder(binding.renderer, operationTable).
		Columns("authorization_revision", "operation_kind", "request_hash", "delegation_id", "operation_reason", "occurred_at_ms").
		Where(query.And(
			query.Equal("tenant_id", operation.TenantID), query.Equal("actor_user_id", operation.ActorUserID),
			query.Equal("idempotency_hash", idempotencyHash),
		)).
		Build()
	if err != nil {
		return false, managementOperation{}, err
	}
	stored := managementOperation{TenantID: operation.TenantID, ActorUserID: operation.ActorUserID, IdempotencyKey: operation.IdempotencyKey}
	var occurredAt int64
	if err := transaction.QueryRowContext(ctx, statement, arguments...).Scan(
		&stored.AuthorizationRevision, &stored.Kind, &stored.RequestHash, &stored.DelegationID, &stored.Reason, &occurredAt,
	); err != nil {
		return false, managementOperation{}, err
	}
	stored.OccurredAt = time.UnixMilli(occurredAt).UTC()
	if stored.AuthorizationRevision != operation.AuthorizationRevision || stored.Kind != operation.Kind ||
		stored.RequestHash != operation.RequestHash || stored.Reason != operation.Reason {
		return false, managementOperation{}, domain.ErrConflict
	}
	return true, stored, nil
}

func (binding *SQLStore) insertAudit(
	ctx context.Context,
	transaction ormdriver.Transaction,
	value domain.Delegation,
	event string,
	actorUserID string,
	reason string,
	now time.Time,
) error {
	statement, arguments, err := query.NewInsertBuilder(binding.renderer, auditTable).
		Columns(
			"tenant_id", "delegation_id", "subject_user_id", "actor_application_key", "workspace_id",
			"event", "actor_user_id", "operation_reason", "occurred_at_ms",
		).
		Values(
			value.TenantID, value.ID, value.SubjectUserID, value.ActorApplicationKey, value.WorkspaceID,
			event, actorUserID, reason, now.UTC().UnixMilli(),
		).
		Build()
	if err != nil {
		return err
	}
	_, err = transaction.ExecContext(ctx, statement, arguments...)
	return err
}

func createRequestHash(input handlers.CreateResourceDelegationMutation) string {
	value := input.Delegation.Normalize()
	return hashParts(
		"create", value.TenantID, value.SubjectUserID, value.ActorApplicationKey, value.WorkspaceID,
		value.Audience, value.Resource, value.Action, string(value.Purpose), value.SubjectAuthorizationRevision,
		fmt.Sprint(value.ExpiresAt.UnixMilli()), input.Reason,
	)
}

func revokeRequestHash(input handlers.RevokeResourceDelegationMutation) string {
	return hashParts(
		"revoke", strings.TrimSpace(input.TenantID), strings.TrimSpace(input.UserID),
		strings.TrimSpace(input.AuthorizationRevision), strings.TrimSpace(input.DelegationID),
		fmt.Sprint(input.ExpectedRevision), strings.TrimSpace(input.Reason),
	)
}

func hashParts(values ...string) string {
	hash := sha256.New()
	for _, value := range values {
		_, _ = hash.Write([]byte(value))
		_, _ = hash.Write([]byte{0})
	}
	return hex.EncodeToString(hash.Sum(nil))
}
