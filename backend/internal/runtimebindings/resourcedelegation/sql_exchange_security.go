package resourcedelegation

import (
	"context"
	"database/sql"
	"errors"
	"time"

	ormdriver "github.com/domainry/domainry-orm/driver"
	"github.com/domainry/domainry-orm/query"
	"github.com/domainry/domainry-orm/sqlhost"
	domain "github.com/domainry/praxis-identity/internal/domain/resourcedelegation"
)

const maximumExchangeRateLimitCASAttempts = 8

var errExchangeRateLimitCASConflict = errors.New("Resource Delegation exchange rate limit compare-and-swap conflict")

func (binding *SQLStore) AllowDelegatedAccessExchange(
	ctx context.Context,
	request domain.ExchangeRateLimitRequest,
) (domain.ExchangeRateLimitDecision, error) {
	request = request.Normalize()
	if binding == nil || ctx == nil || request.Validate() != nil {
		return domain.ExchangeRateLimitDecision{}, domain.ErrInvalid
	}
	for range maximumExchangeRateLimitCASAttempts {
		decision, err := binding.allowDelegatedAccessExchangeOnce(ctx, request)
		if err == nil {
			return decision, nil
		}
		kind := binding.profile.ClassifyError(err)
		if !errors.Is(err, errExchangeRateLimitCASConflict) && kind != ormdriver.ErrorSerialization && kind != ormdriver.ErrorDeadlock {
			return domain.ExchangeRateLimitDecision{}, err
		}
	}
	return domain.ExchangeRateLimitDecision{}, errors.New("Resource Delegation exchange rate limit concurrency exceeded")
}

func (binding *SQLStore) allowDelegatedAccessExchangeOnce(
	ctx context.Context,
	request domain.ExchangeRateLimitRequest,
) (domain.ExchangeRateLimitDecision, error) {
	transaction, err := binding.profile.BeginWrite(ctx, binding.database)
	if err != nil {
		return domain.ExchangeRateLimitDecision{}, err
	}
	defer transaction.Rollback(ctx)
	now, err := binding.exchangeDatabaseTime(ctx, transaction)
	if err != nil || now.IsZero() {
		return domain.ExchangeRateLimitDecision{}, errors.New("Resource Delegation exchange database time unavailable")
	}
	window := time.Duration(request.WindowSeconds) * time.Second
	windowMilliseconds := window.Milliseconds()
	windowStartedAt := time.UnixMilli(now.UnixMilli() / windowMilliseconds * windowMilliseconds).UTC()
	if err := binding.ensureExchangeRateLimitBucket(ctx, transaction, request, windowStartedAt, now); err != nil {
		return domain.ExchangeRateLimitDecision{}, err
	}
	storedWindow, count, revision, err := binding.loadExchangeRateLimitBucket(ctx, transaction, request)
	if errors.Is(err, sql.ErrNoRows) {
		return domain.ExchangeRateLimitDecision{}, errExchangeRateLimitCASConflict
	}
	if err != nil {
		return domain.ExchangeRateLimitDecision{}, err
	}
	if revision < 1 || count < 0 || storedWindow.After(windowStartedAt) {
		return domain.ExchangeRateLimitDecision{}, errors.New("Resource Delegation exchange rate limit state is invalid")
	}
	if storedWindow.Before(windowStartedAt) {
		count = 0
	}
	if count >= request.MaximumRequests {
		decision := domain.ExchangeRateLimitDecision{RetryAfter: windowStartedAt.Add(window).Sub(now)}
		if decision.Validate() != nil {
			return domain.ExchangeRateLimitDecision{}, errors.New("Resource Delegation exchange rate limit decision is invalid")
		}
		return decision, nil
	}
	advanced, err := binding.advanceExchangeRateLimitBucket(ctx, transaction, request, revision, windowStartedAt, count+1, now)
	if err != nil {
		return domain.ExchangeRateLimitDecision{}, err
	}
	if !advanced {
		return domain.ExchangeRateLimitDecision{}, errExchangeRateLimitCASConflict
	}
	if err := transaction.Commit(ctx); err != nil {
		return domain.ExchangeRateLimitDecision{}, err
	}
	return domain.ExchangeRateLimitDecision{Allowed: true}, nil
}

func (binding *SQLStore) ensureExchangeRateLimitBucket(
	ctx context.Context,
	database sqlhost.DBTX,
	request domain.ExchangeRateLimitRequest,
	windowStartedAt time.Time,
	now time.Time,
) error {
	statement, arguments, err := query.NewInsertBuilder(binding.renderer, exchangeRateLimitTable).
		Columns("tenant_id", "actor_application_key", "window_started_at_ms", "request_count", "revision", "updated_at_ms").
		Values(request.TenantID, request.ActorApplicationKey, windowStartedAt.UnixMilli(), int64(0), int64(1), now.UnixMilli()).
		OnConflictDoNothing("tenant_id", "actor_application_key").
		Build()
	if err != nil {
		return err
	}
	_, err = database.ExecContext(ctx, statement, arguments...)
	return err
}

func (binding *SQLStore) loadExchangeRateLimitBucket(
	ctx context.Context,
	database sqlhost.DBTX,
	request domain.ExchangeRateLimitRequest,
) (time.Time, int64, int64, error) {
	builder := query.NewSelectBuilder(binding.renderer, exchangeRateLimitTable).
		Columns("window_started_at_ms", "request_count", "revision").
		Where(query.And(
			query.Equal("tenant_id", request.TenantID),
			query.Equal("actor_application_key", request.ActorApplicationKey),
		))
	builder, err := binding.profile.ApplyClaimLock(builder, false)
	if err != nil {
		return time.Time{}, 0, 0, err
	}
	statement, arguments, err := builder.Build()
	if err != nil {
		return time.Time{}, 0, 0, err
	}
	var windowStartedAt, count, revision int64
	if err := database.QueryRowContext(ctx, statement, arguments...).Scan(&windowStartedAt, &count, &revision); err != nil {
		return time.Time{}, 0, 0, err
	}
	return time.UnixMilli(windowStartedAt).UTC(), count, revision, nil
}

func (binding *SQLStore) advanceExchangeRateLimitBucket(
	ctx context.Context,
	database sqlhost.DBTX,
	request domain.ExchangeRateLimitRequest,
	revision int64,
	windowStartedAt time.Time,
	count int64,
	now time.Time,
) (bool, error) {
	statement, arguments, err := query.NewUpdateBuilder(binding.renderer, exchangeRateLimitTable).
		Set("window_started_at_ms", windowStartedAt.UnixMilli()).
		Set("request_count", count).
		Set("revision", revision+1).
		Set("updated_at_ms", now.UnixMilli()).
		Where(query.And(
			query.Equal("tenant_id", request.TenantID),
			query.Equal("actor_application_key", request.ActorApplicationKey),
			query.Equal("revision", revision),
		)).
		Build()
	if err != nil {
		return false, err
	}
	result, err := database.ExecContext(ctx, statement, arguments...)
	if err != nil {
		return false, err
	}
	changed, err := result.RowsAffected()
	return changed == 1, err
}

func (binding *SQLStore) exchangeDatabaseTime(ctx context.Context, database sqlhost.DBTX) (time.Time, error) {
	statement := ""
	switch string(binding.renderer.Name()) {
	case "sqlite":
		statement = "SELECT CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)"
	case "postgres":
		statement = "SELECT CAST(EXTRACT(EPOCH FROM clock_timestamp()) * 1000 AS BIGINT)"
	case "mysql":
		statement = "SELECT CAST(UNIX_TIMESTAMP(CURRENT_TIMESTAMP(3)) * 1000 AS SIGNED)"
	default:
		return time.Time{}, domain.ErrInvalid
	}
	var milliseconds int64
	if err := database.QueryRowContext(ctx, statement).Scan(&milliseconds); err != nil || milliseconds <= 0 {
		return time.Time{}, errors.New("Resource Delegation exchange database time unavailable")
	}
	return time.UnixMilli(milliseconds).UTC(), nil
}

func (binding *SQLStore) RecordDelegatedAccessExchange(ctx context.Context, event domain.AccessExchangeEvent) error {
	event = event.Normalize()
	if binding == nil || ctx == nil || event.Validate() != nil {
		return domain.ErrInvalid
	}
	transaction, err := binding.profile.BeginWrite(ctx, binding.database)
	if err != nil {
		return err
	}
	defer transaction.Rollback(ctx)
	delegation, err := binding.load(ctx, transaction, event.TenantID, event.DelegationID, true)
	if errors.Is(err, sql.ErrNoRows) {
		return domain.ErrForbidden
	}
	if err != nil {
		return err
	}
	revision, err := delegation.AuthorizationRevision()
	if err != nil || delegation.Status != domain.StatusActive || revision != event.DelegationRevision ||
		delegation.SubjectUserID != event.SubjectUserID || delegation.ActorApplicationKey != event.ActorApplicationKey ||
		delegation.WorkspaceID != event.WorkspaceID || !event.IssuedAt.Before(delegation.ExpiresAt) || event.ExpiresAt.After(delegation.ExpiresAt) {
		return domain.ErrForbidden
	}
	statement, arguments, err := query.NewInsertBuilder(binding.renderer, exchangeAuditTable).
		Columns(
			"tenant_id", "delegation_id", "delegation_revision", "subject_user_id", "actor_application_key",
			"actor_credential_id", "actor_authorization_revision", "workspace_id", "token_id_hash", "issued_at_ms", "expires_at_ms",
		).
		Values(
			event.TenantID, event.DelegationID, event.DelegationRevision, event.SubjectUserID, event.ActorApplicationKey,
			event.ActorCredentialID, event.ActorAuthorizationRevision, event.WorkspaceID, event.TokenIDHash,
			event.IssuedAt.UnixMilli(), event.ExpiresAt.UnixMilli(),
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
		return errors.New("Resource Delegation exchange audit was not persisted")
	}
	return transaction.Commit(ctx)
}
