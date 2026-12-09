package serviceidentity

import (
	"context"
	"database/sql"
	"errors"
	"time"

	ormdriver "github.com/domainry/domainry-orm/driver"
	"github.com/domainry/domainry-orm/query"
	"github.com/domainry/domainry-orm/sqlhost"
	domain "github.com/domainry/praxis-identity/internal/domain/serviceidentity"
)

const maximumManagementRateLimitCASAttempts = 8

var errManagementRateLimitCASConflict = errors.New("Service Identity management rate limit compare-and-swap conflict")

func (binding *SQLStore) AllowManagementRequest(
	ctx context.Context,
	request domain.ManagementRateLimitRequest,
) (domain.ManagementRateLimitDecision, error) {
	if binding == nil || ctx == nil || request.Validate() != nil {
		return domain.ManagementRateLimitDecision{}, domain.ErrInvalid
	}
	for range maximumManagementRateLimitCASAttempts {
		decision, err := binding.allowManagementRequestOnce(ctx, request)
		if err == nil {
			return decision, nil
		}
		kind := binding.profile.ClassifyError(err)
		if !errors.Is(err, errManagementRateLimitCASConflict) && kind != ormdriver.ErrorSerialization && kind != ormdriver.ErrorDeadlock {
			return domain.ManagementRateLimitDecision{}, err
		}
	}
	return domain.ManagementRateLimitDecision{}, errors.New("Service Identity management rate limit concurrency exceeded")
}

func (binding *SQLStore) allowManagementRequestOnce(
	ctx context.Context,
	request domain.ManagementRateLimitRequest,
) (domain.ManagementRateLimitDecision, error) {
	transaction, err := binding.profile.BeginWrite(ctx, binding.database)
	if err != nil {
		return domain.ManagementRateLimitDecision{}, err
	}
	defer transaction.Rollback(ctx)
	now, err := binding.managementDatabaseTime(ctx, transaction)
	if err != nil || now.IsZero() {
		return domain.ManagementRateLimitDecision{}, errors.New("Service Identity management database time unavailable")
	}
	window := time.Duration(request.WindowSeconds) * time.Second
	windowMilliseconds := window.Milliseconds()
	windowStartedAt := time.UnixMilli(now.UnixMilli() / windowMilliseconds * windowMilliseconds).UTC()
	if err := binding.ensureManagementRateLimitBucket(ctx, transaction, request, windowStartedAt, now); err != nil {
		return domain.ManagementRateLimitDecision{}, err
	}
	storedWindow, count, revision, err := binding.loadManagementRateLimitBucket(ctx, transaction, request)
	if errors.Is(err, sql.ErrNoRows) {
		return domain.ManagementRateLimitDecision{}, errManagementRateLimitCASConflict
	}
	if err != nil {
		return domain.ManagementRateLimitDecision{}, err
	}
	if revision < 1 || count < 0 || storedWindow.After(windowStartedAt) {
		return domain.ManagementRateLimitDecision{}, errors.New("Service Identity management rate limit state is invalid")
	}
	if storedWindow.Before(windowStartedAt) {
		count = 0
	}
	if count >= request.MaximumRequests {
		decision := domain.ManagementRateLimitDecision{RetryAfter: windowStartedAt.Add(window).Sub(now)}
		if decision.Validate() != nil {
			return domain.ManagementRateLimitDecision{}, errors.New("Service Identity management rate limit decision is invalid")
		}
		return decision, nil
	}
	advanced, err := binding.advanceManagementRateLimitBucket(ctx, transaction, request, revision, windowStartedAt, count+1, now)
	if err != nil {
		return domain.ManagementRateLimitDecision{}, err
	}
	if !advanced {
		return domain.ManagementRateLimitDecision{}, errManagementRateLimitCASConflict
	}
	if err := transaction.Commit(ctx); err != nil {
		return domain.ManagementRateLimitDecision{}, err
	}
	return domain.ManagementRateLimitDecision{Allowed: true}, nil
}

func (binding *SQLStore) ensureManagementRateLimitBucket(
	ctx context.Context,
	database sqlhost.DBTX,
	request domain.ManagementRateLimitRequest,
	windowStartedAt time.Time,
	now time.Time,
) error {
	statement, arguments, err := query.NewInsertBuilder(binding.renderer, managementRateLimitTable).
		Columns("tenant_id", "user_id", "endpoint_policy", "window_started_at_ms", "request_count", "revision", "updated_at_ms").
		Values(request.TenantID, request.UserID, request.EndpointPolicy, windowStartedAt.UnixMilli(), int64(0), int64(1), now.UnixMilli()).
		OnConflictDoNothing("tenant_id", "user_id", "endpoint_policy").
		Build()
	if err != nil {
		return err
	}
	_, err = database.ExecContext(ctx, statement, arguments...)
	return err
}

func (binding *SQLStore) loadManagementRateLimitBucket(
	ctx context.Context,
	database sqlhost.DBTX,
	request domain.ManagementRateLimitRequest,
) (time.Time, int64, int64, error) {
	builder := query.NewSelectBuilder(binding.renderer, managementRateLimitTable).
		Columns("window_started_at_ms", "request_count", "revision").
		Where(query.And(
			query.Equal("tenant_id", request.TenantID),
			query.Equal("user_id", request.UserID),
			query.Equal("endpoint_policy", request.EndpointPolicy),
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

func (binding *SQLStore) advanceManagementRateLimitBucket(
	ctx context.Context,
	database sqlhost.DBTX,
	request domain.ManagementRateLimitRequest,
	revision int64,
	windowStartedAt time.Time,
	count int64,
	now time.Time,
) (bool, error) {
	statement, arguments, err := query.NewUpdateBuilder(binding.renderer, managementRateLimitTable).
		Set("window_started_at_ms", windowStartedAt.UnixMilli()).
		Set("request_count", count).
		Set("revision", revision+1).
		Set("updated_at_ms", now.UnixMilli()).
		Where(query.And(
			query.Equal("tenant_id", request.TenantID),
			query.Equal("user_id", request.UserID),
			query.Equal("endpoint_policy", request.EndpointPolicy),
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

func (binding *SQLStore) managementDatabaseTime(ctx context.Context, database sqlhost.DBTX) (time.Time, error) {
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
		return time.Time{}, errors.New("Service Identity management database time unavailable")
	}
	return time.UnixMilli(milliseconds).UTC(), nil
}
