package resourcedelegation

import (
	"context"
	"database/sql"
	"errors"
	"slices"
	"time"

	identitysdk "github.com/domainry/domainry-identity-sdk"
	"github.com/domainry/domainry-orm/query"
	"github.com/domainry/domainry-orm/schema"
	"github.com/domainry/domainry-orm/sqlhost"
	domain "github.com/domainry/praxis-identity/internal/domain/resourcedelegation"
)

const actionChallengeTable = "praxis_identity_resource_delegation_action_challenges"

type ActionAssurance struct {
	identity  identitysdk.ActionAssurance
	store     *SQLStore
	directory *IdentityDirectory
}

func NewActionAssurance(binding identitysdk.ActionAssuranceBinding, store *SQLStore, directory *IdentityDirectory) (*ActionAssurance, error) {
	if binding == nil || binding.ActionAssurance() == nil || store == nil || directory == nil {
		return nil, errors.New("resource delegation action assurance is unavailable")
	}
	return &ActionAssurance{identity: binding.ActionAssurance(), store: store, directory: directory}, nil
}

func (adapter *ActionAssurance) Begin(ctx context.Context, intent domain.ActionIntent, accessToken string) (domain.ActionChallenge, error) {
	user, found, err := adapter.directory.projection.FindUser(adapter.directory.scope(ctx, intent.TenantID), identitysdk.UserLookup{UserID: identitysdk.SubjectID(intent.UserID)})
	if err != nil {
		return domain.ActionChallenge{}, actionAssuranceError(err)
	}
	if accessToken == "" || !found || user.UserID != intent.UserID || user.Status != identitysdk.UserStatusActive || user.AccountType != "human" {
		return domain.ActionChallenge{}, domain.ErrForbidden
	}
	challenge, err := adapter.identity.BeginActionAssurance(ctx, identitysdk.BeginActionAssuranceRequest{
		TenantID: identitysdk.TenantID(intent.TenantID), AccessToken: accessToken,
	})
	if err != nil {
		return domain.ActionChallenge{}, actionAssuranceError(err)
	}
	now := time.Now().UTC()
	expires, err := time.Parse(time.RFC3339Nano, challenge.ExpiresAt)
	if err != nil || !expires.After(now) || expires.After(now.Add(domain.MaximumChallengeTTL)) ||
		challenge.Purpose != "action_assurance" || challenge.Status != identitysdk.ChallengeStatusActive || challenge.Code != "" ||
		challenge.AuthURL != "" || !domain.ValidIdentifier(challenge.Provider) || !domain.ValidChallengeState(challenge.State) {
		return domain.ActionChallenge{}, errors.New("invalid Identity action challenge")
	}
	digest := domain.ChallengeStateDigest(challenge.State)
	if err := adapter.store.saveActionChallenge(ctx, intent, digest, challenge.Provider, expires, now); err != nil {
		return domain.ActionChallenge{}, err
	}
	return domain.ActionChallenge{State: challenge.State, ExpiresAt: expires}, nil
}

func (adapter *ActionAssurance) Verify(ctx context.Context, intent domain.ActionIntent, accessToken, state, code string) (domain.ActionProof, error) {
	if accessToken == "" || !domain.ValidChallengeState(state) || !domain.ValidVerificationCode(code) {
		return domain.ActionProof{}, domain.ErrAssuranceRequired
	}
	stateDigest := domain.ChallengeStateDigest(state)
	intentDigest := intent.Digest()
	provider, err := adapter.store.pendingActionChallenge(ctx, intent, stateDigest, time.Now().UTC())
	if err != nil {
		return domain.ActionProof{}, err
	}
	receipt, err := adapter.identity.VerifyActionAssurance(ctx, identitysdk.VerifyActionAssuranceRequest{
		TenantID: identitysdk.TenantID(intent.TenantID), AccessToken: accessToken, Provider: provider, State: state, Code: code,
	})
	if err != nil {
		return domain.ActionProof{}, actionAssuranceError(err)
	}
	expires, err := time.Parse(time.RFC3339Nano, receipt.ExpiresAt)
	proof := domain.ActionProof{StateDigest: stateDigest, IntentDigest: intentDigest, ExpiresAt: expires}
	if err != nil || receipt.Token == "" || string(receipt.TenantID) != intent.TenantID || string(receipt.SubjectID) != intent.UserID ||
		!slices.Equal(receipt.Methods, []string{"otp"}) || proof.Validate(time.Now().UTC()) != nil {
		return domain.ActionProof{}, domain.ErrAssuranceRequired
	}
	return proof, nil
}

func actionAssuranceError(err error) error {
	var identityError *identitysdk.Error
	if errors.As(err, &identityError) {
		if identityError.Code == "auth.mfa_factor_unavailable" {
			return domain.ErrAssuranceFactorRequired
		}
		switch identityError.Class {
		case identitysdk.ErrorClassForbidden, identitysdk.ErrorClassBadRequest, identitysdk.ErrorClassNotFound, identitysdk.ErrorClassConflict:
			return domain.ErrAssuranceRequired
		}
	}
	return err
}

func (binding *SQLStore) prepareActionChallenges(ctx context.Context, migrations MigrationRegistrar) error {
	table, _, err := schema.NewTable(binding.renderer, actionChallengeTable).IfNotExists().Columns(
		schema.Column("state_digest", schema.TextKey(64)).NotNull(), schema.Column("intent_digest", schema.TextKey(64)).NotNull(),
		schema.Column("tenant_id", schema.TextKey(191)).NotNull(), schema.Column("user_id", schema.TextKey(191)).NotNull(),
		schema.Column("provider", schema.TextKey(191)).NotNull(), schema.Column("expires_at_ms", schema.BigInt()).NotNull(),
		schema.Column("consumed_at_ms", schema.BigInt()),
	).PrimaryKey("state_digest").Build()
	if err != nil {
		return err
	}
	index, _, err := binding.profile.ApplyCreateIndex(schema.NewIndex(binding.renderer, "idx_praxis_delegation_assurance_expiry", actionChallengeTable).
		Columns("tenant_id", "user_id", "expires_at_ms")).Build()
	if err != nil {
		return err
	}
	return migrations.ApplyOwnedMigration(ctx, "praxis_identity_resource_delegation_action", 1, "baseline", hashParts(table, index), func(ctx context.Context) error {
		if _, err := binding.database.ExecContext(ctx, table); err != nil {
			return err
		}
		_, err := binding.database.ExecContext(ctx, index)
		return err
	})
}

func (binding *SQLStore) saveActionChallenge(ctx context.Context, intent domain.ActionIntent, stateDigest, provider string, expires, now time.Time) error {
	statement, args, err := query.NewDeleteBuilder(binding.renderer, actionChallengeTable).Where(query.And(query.Equal("tenant_id", intent.TenantID),
		query.Equal("user_id", intent.UserID), query.LessThanOrEqual("expires_at_ms", now.UnixMilli()))).Build()
	if err != nil {
		return err
	}
	if _, err := binding.database.ExecContext(ctx, statement, args...); err != nil {
		return err
	}
	statement, args, err = query.NewInsertBuilder(binding.renderer, actionChallengeTable).
		Columns("state_digest", "intent_digest", "tenant_id", "user_id", "provider", "expires_at_ms").
		Values(stateDigest, intent.Digest(), intent.TenantID, intent.UserID, provider, expires.UnixMilli()).Build()
	if err != nil {
		return err
	}
	_, err = binding.database.ExecContext(ctx, statement, args...)
	return err
}

func (binding *SQLStore) pendingActionChallenge(ctx context.Context, intent domain.ActionIntent, stateDigest string, now time.Time) (string, error) {
	statement, args, err := query.NewSelectBuilder(binding.renderer, actionChallengeTable).Columns("provider").
		Where(actionChallengeFilter(intent, stateDigest, now)).Build()
	if err != nil {
		return "", err
	}
	var provider string
	err = binding.database.QueryRowContext(ctx, statement, args...).Scan(&provider)
	if errors.Is(err, sql.ErrNoRows) {
		return "", domain.ErrAssuranceRequired
	}
	return provider, err
}

func (binding *SQLStore) consumeActionChallenge(ctx context.Context, tx sqlhost.DBTX, intent domain.ActionIntent, proof domain.ActionProof, now time.Time) error {
	if proof.Validate(now) != nil || proof.IntentDigest != intent.Digest() {
		return domain.ErrAssuranceRequired
	}
	statement, args, err := query.NewUpdateBuilder(binding.renderer, actionChallengeTable).Set("consumed_at_ms", now.UnixMilli()).
		Where(actionChallengeFilter(intent, proof.StateDigest, now)).Build()
	if err != nil {
		return err
	}
	result, err := tx.ExecContext(ctx, statement, args...)
	if err != nil {
		return err
	}
	count, err := result.RowsAffected()
	if err != nil {
		return err
	}
	if count != 1 {
		return domain.ErrAssuranceRequired
	}
	return nil
}

func actionChallengeFilter(intent domain.ActionIntent, stateDigest string, now time.Time) query.Predicate {
	return query.And(query.Equal("tenant_id", intent.TenantID), query.Equal("user_id", intent.UserID), query.Equal("state_digest", stateDigest),
		query.Equal("intent_digest", intent.Digest()), query.IsNull("consumed_at_ms"), query.GreaterThan("expires_at_ms", now.UnixMilli()))
}
