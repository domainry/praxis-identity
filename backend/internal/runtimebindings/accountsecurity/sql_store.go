package accountsecurity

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
	domain "github.com/domainry/praxis-identity/internal/domain/accountsecurity"
)

const challengeTable = "praxis_identity_member_factor_revocation_challenges"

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
		return nil, errors.New("Account Security SQL binding configuration is invalid")
	}
	return &SQLStore{database: database, profile: profile, renderer: renderer}, nil
}

func (store *SQLStore) Prepare(ctx context.Context, migrations MigrationRegistrar) error {
	table, _, err := schema.NewTable(store.renderer, challengeTable).IfNotExists().Columns(
		schema.Column("state_digest", schema.TextKey(64)).NotNull(), schema.Column("intent_digest", schema.TextKey(64)).NotNull(),
		schema.Column("tenant_id", schema.TextKey(191)).NotNull(), schema.Column("actor_user_id", schema.TextKey(191)).NotNull(),
		schema.Column("provider", schema.TextKey(191)).NotNull(), schema.Column("expires_at_ms", schema.BigInt()).NotNull(),
		schema.Column("consumed_at_ms", schema.BigInt()),
	).PrimaryKey("state_digest").Build()
	if err != nil {
		return err
	}
	index, _, err := store.profile.ApplyCreateIndex(schema.NewIndex(store.renderer, "idx_praxis_factor_challenge_owner_expiry", challengeTable).
		Columns("tenant_id", "actor_user_id", "expires_at_ms")).Build()
	if err != nil {
		return err
	}
	digest := sha256.Sum256([]byte(strings.Join([]string{table, index}, "\x00")))
	return migrations.ApplyOwnedMigration(ctx, "praxis_member_factor_revocation", 1, "challenges", hex.EncodeToString(digest[:]), func(ctx context.Context) error {
		if _, err := store.database.ExecContext(ctx, table); err != nil {
			return err
		}
		_, err := store.database.ExecContext(ctx, index)
		return err
	})
}

func (store *SQLStore) SaveChallenge(ctx context.Context, intent domain.FactorRevocation, binding domain.ChallengeBinding, now time.Time) error {
	principal := intent.Principal
	digest, err := intent.Digest()
	if err != nil || binding.IntentDigest != digest || binding.Validate(now) != nil {
		return domain.ErrInvalid
	}
	statement, args, err := query.NewDeleteBuilder(store.renderer, challengeTable).Where(query.And(
		query.Equal("tenant_id", principal.TenantID), query.Equal("actor_user_id", principal.UserID),
		query.LessThanOrEqual("expires_at_ms", now.UnixMilli()),
	)).Build()
	if err != nil {
		return domain.ErrUnavailable
	}
	if _, err := store.database.ExecContext(ctx, statement, args...); err != nil {
		return domain.ErrUnavailable
	}
	statement, args, err = query.NewInsertBuilder(store.renderer, challengeTable).
		Columns("state_digest", "intent_digest", "tenant_id", "actor_user_id", "provider", "expires_at_ms").
		Values(binding.StateDigest, binding.IntentDigest, principal.TenantID, principal.UserID, binding.Provider, binding.ExpiresAt.UnixMilli()).Build()
	if err != nil {
		return domain.ErrUnavailable
	}
	if _, err := store.database.ExecContext(ctx, statement, args...); err != nil {
		return domain.ErrUnavailable
	}
	return nil
}

func (store *SQLStore) PendingChallenge(ctx context.Context, intent domain.FactorRevocation, stateDigest, digest string, now time.Time) (domain.ChallengeBinding, error) {
	statement, args, err := query.NewSelectBuilder(store.renderer, challengeTable).Columns("provider", "expires_at_ms").
		Where(pendingChallenge(intent.Principal, stateDigest, digest, now)).Build()
	if err != nil {
		return domain.ChallengeBinding{}, domain.ErrUnavailable
	}
	var provider string
	var expiresAt int64
	err = store.database.QueryRowContext(ctx, statement, args...).Scan(&provider, &expiresAt)
	if errors.Is(err, sql.ErrNoRows) {
		return domain.ChallengeBinding{}, domain.ErrAssuranceRequired
	}
	if err != nil {
		return domain.ChallengeBinding{}, domain.ErrUnavailable
	}
	return domain.ChallengeBinding{StateDigest: stateDigest, IntentDigest: digest, Provider: provider, ExpiresAt: time.UnixMilli(expiresAt).UTC()}, nil
}

func (store *SQLStore) ConsumeChallenge(ctx context.Context, intent domain.FactorRevocation, binding domain.ChallengeBinding, now time.Time) error {
	digest, err := intent.Digest()
	if err != nil || binding.IntentDigest != digest || binding.Validate(now) != nil {
		return domain.ErrAssuranceRequired
	}
	statement, args, err := query.NewUpdateBuilder(store.renderer, challengeTable).Set("consumed_at_ms", now.UnixMilli()).
		Where(pendingChallenge(intent.Principal, binding.StateDigest, binding.IntentDigest, now)).Build()
	if err != nil {
		return domain.ErrUnavailable
	}
	result, err := store.database.ExecContext(ctx, statement, args...)
	if err != nil {
		return domain.ErrUnavailable
	}
	count, err := result.RowsAffected()
	if err != nil {
		return domain.ErrUnavailable
	}
	if count != 1 {
		return domain.ErrAssuranceRequired
	}
	return nil
}

func pendingChallenge(principal domain.Principal, stateDigest, intentDigest string, now time.Time) query.Predicate {
	return query.And(query.Equal("tenant_id", principal.TenantID), query.Equal("actor_user_id", principal.UserID),
		query.Equal("state_digest", stateDigest), query.Equal("intent_digest", intentDigest),
		query.IsNull("consumed_at_ms"), query.GreaterThan("expires_at_ms", now.UnixMilli()))
}
