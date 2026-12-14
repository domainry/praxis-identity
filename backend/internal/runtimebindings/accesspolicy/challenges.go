package accesspolicy

import (
	"context"
	"crypto/sha256"
	"database/sql"
	"encoding/hex"
	"errors"
	"strings"
	"time"

	ormdialect "github.com/domainry/domainry-orm/dialect"
	ormdriver "github.com/domainry/domainry-orm/driver"
	"github.com/domainry/domainry-orm/query"
	"github.com/domainry/domainry-orm/schema"
	domain "github.com/domainry/praxis-identity/internal/domain/accesspolicy"
)

const challengeTable = "praxis_identity_access_policy_challenges"

type MigrationRegistrar interface {
	ApplyOwnedMigration(context.Context, string, uint, string, string, func(context.Context) error) error
}

type ChallengeStore struct {
	database *sql.DB
	profile  ormdriver.Profile
	renderer ormdialect.Renderer
}

func NewChallengeStore(database *sql.DB, profile ormdriver.Profile, renderer ormdialect.Renderer) *ChallengeStore {
	return &ChallengeStore{database: database, profile: profile, renderer: renderer}
}

func (store *ChallengeStore) Prepare(ctx context.Context, registrar MigrationRegistrar) error {
	table, _, err := schema.NewTable(store.renderer, challengeTable).IfNotExists().Columns(
		schema.Column("state_digest", schema.TextKey(64)).NotNull(),
		schema.Column("intent_digest", schema.TextKey(64)).NotNull(),
		schema.Column("tenant_id", schema.TextKey(191)).NotNull(),
		schema.Column("actor_user_id", schema.TextKey(191)).NotNull(),
		schema.Column("provider", schema.TextKey(191)).NotNull(),
		schema.Column("expires_at_ms", schema.BigInt()).NotNull(),
		schema.Column("consumed_at_ms", schema.BigInt()),
	).PrimaryKey("state_digest").Build()
	if err != nil {
		return err
	}
	expiry, _, err := store.profile.ApplyCreateIndex(schema.NewIndex(store.renderer, "idx_praxis_identity_access_policy_expiry", challengeTable).
		Columns("expires_at_ms")).Build()
	if err != nil {
		return err
	}
	statements := []string{table, expiry}
	digest := sha256.Sum256([]byte(strings.Join(statements, "\x00")))
	return registrar.ApplyOwnedMigration(ctx, "praxis_access_policy", 1, "challenge_bindings", hex.EncodeToString(digest[:]), func(ctx context.Context) error {
		for _, statement := range statements {
			if _, err := store.database.ExecContext(ctx, statement); err != nil {
				return err
			}
		}
		return nil
	})
}

func (store *ChallengeStore) SaveChallenge(ctx context.Context, actor domain.Actor, binding domain.ChallengeBinding, now time.Time) error {
	// Purge only the current actor's expired bindings on challenge creation.
	purge, args, err := query.NewDeleteBuilder(store.renderer, challengeTable).Where(query.And(
		query.Equal("tenant_id", actor.TenantID), query.Equal("actor_user_id", actor.UserID),
		query.LessThanOrEqual("expires_at_ms", now.UnixMilli()),
	)).Build()
	if err != nil {
		return domain.ErrUnavailable
	}
	if _, err := store.database.ExecContext(ctx, purge, args...); err != nil {
		return domain.ErrUnavailable
	}
	statement, args, err := query.NewInsertBuilder(store.renderer, challengeTable).
		Columns("state_digest", "intent_digest", "tenant_id", "actor_user_id", "provider", "expires_at_ms").
		Values(binding.StateDigest, binding.IntentDigest, actor.TenantID, actor.UserID, binding.Provider, binding.ExpiresAtMillis).
		Build()
	if err != nil {
		return domain.ErrUnavailable
	}
	if _, err := store.database.ExecContext(ctx, statement, args...); err != nil {
		return domain.ErrUnavailable
	}
	return nil
}

func (store *ChallengeStore) FindPendingChallenge(ctx context.Context, actor domain.Actor, stateDigest, intentDigest string, now time.Time) (domain.ChallengeBinding, error) {
	statement, args, err := query.NewSelectBuilder(store.renderer, challengeTable).Columns("provider", "expires_at_ms").
		Where(pendingChallenge(actor, stateDigest, intentDigest, now)).Build()
	if err != nil {
		return domain.ChallengeBinding{}, domain.ErrUnavailable
	}
	binding := domain.ChallengeBinding{StateDigest: stateDigest, IntentDigest: intentDigest}
	err = store.database.QueryRowContext(ctx, statement, args...).Scan(&binding.Provider, &binding.ExpiresAtMillis)
	if errors.Is(err, sql.ErrNoRows) {
		return domain.ChallengeBinding{}, domain.ErrForbidden
	}
	if err != nil {
		return domain.ChallengeBinding{}, domain.ErrUnavailable
	}
	return binding, nil
}

func (store *ChallengeStore) ConsumeChallenge(ctx context.Context, actor domain.Actor, binding domain.ChallengeBinding, now time.Time) error {
	statement, args, err := query.NewUpdateBuilder(store.renderer, challengeTable).Set("consumed_at_ms", now.UnixMilli()).
		Where(pendingChallenge(actor, binding.StateDigest, binding.IntentDigest, now)).Build()
	if err != nil {
		return domain.ErrUnavailable
	}
	result, err := store.database.ExecContext(ctx, statement, args...)
	if err != nil {
		return domain.ErrUnavailable
	}
	affected, err := result.RowsAffected()
	if err != nil {
		return domain.ErrUnavailable
	}
	if affected != 1 {
		return domain.ErrForbidden
	}
	return nil
}

func pendingChallenge(actor domain.Actor, stateDigest, intentDigest string, now time.Time) query.Predicate {
	return query.And(
		query.Equal("tenant_id", actor.TenantID),
		query.Equal("actor_user_id", actor.UserID),
		query.Equal("state_digest", stateDigest),
		query.Equal("intent_digest", intentDigest),
		query.IsNull("consumed_at_ms"),
		query.GreaterThan("expires_at_ms", now.UnixMilli()),
	)
}
