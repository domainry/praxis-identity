package accesspolicy

import (
	"context"
	"errors"
	"slices"
	"time"

	"github.com/domainry/domainry-foundation/requestcontext"
	identitysdk "github.com/domainry/domainry-identity-sdk"
	domain "github.com/domainry/praxis-identity/internal/domain/accesspolicy"
	handlers "github.com/domainry/praxis-identity/internal/handlers/accesspolicy"
)

type DecisionAssurance struct {
	*ChallengeStore
	identity identitysdk.ActionAssurance
	users    DecisionActorLookup
}

type DecisionActorLookup interface {
	FindUser(context.Context, identitysdk.UserLookup) (identitysdk.User, bool, error)
}

func NewDecisionAssurance(store *ChallengeStore, binding identitysdk.ActionAssuranceBinding, users DecisionActorLookup) (*DecisionAssurance, error) {
	if store == nil || binding == nil || binding.ActionAssurance() == nil || users == nil {
		return nil, domain.ErrUnavailable
	}
	return &DecisionAssurance{ChallengeStore: store, identity: binding.ActionAssurance(), users: users}, nil
}

func (assurance *DecisionAssurance) Begin(ctx context.Context, actor domain.Actor, intent domain.DecisionIntent) (domain.Challenge, error) {
	return handlers.BeginDecisionAssurance(ctx, assurance, actor, intent, assurance.Now())
}

func (assurance *DecisionAssurance) Verify(ctx context.Context, actor domain.Actor, intent domain.DecisionIntent, state, code string) error {
	return handlers.VerifyDecisionAssurance(ctx, assurance, actor, intent, state, code)
}

func (*DecisionAssurance) Now() time.Time { return time.Now().UTC() }

func (assurance *DecisionAssurance) BeginChallenge(ctx context.Context, actor domain.Actor) (domain.Challenge, error) {
	token, err := assurance.humanCredential(ctx, actor)
	if err != nil {
		return domain.Challenge{}, err
	}
	value, err := assurance.identity.BeginActionAssurance(ctx, identitysdk.BeginActionAssuranceRequest{
		TenantID: identitysdk.TenantID(actor.TenantID), AccessToken: token,
	})
	if err != nil {
		var identityError *identitysdk.Error
		if errors.As(err, &identityError) && identityError.Code == "auth.mfa_factor_unavailable" {
			return domain.Challenge{}, domain.ErrFactorRequired
		}
		return domain.Challenge{}, assuranceError(err)
	}
	expiry, err := time.Parse(time.RFC3339Nano, value.ExpiresAt)
	if err != nil || value.Purpose != "action_assurance" || value.Status != identitysdk.ChallengeStatusActive ||
		value.Code != "" || value.AuthURL != "" {
		return domain.Challenge{}, domain.ErrUnavailable
	}
	return domain.Challenge{Provider: value.Provider, State: value.State, MaskedDestination: value.MaskedDestination, ExpiresAtMillis: expiry.UnixMilli()}, nil
}

func (assurance *DecisionAssurance) VerifyChallenge(ctx context.Context, actor domain.Actor, provider, state, code string) error {
	token, err := assurance.humanCredential(ctx, actor)
	if err != nil {
		return err
	}
	value, err := assurance.identity.VerifyActionAssurance(ctx, identitysdk.VerifyActionAssuranceRequest{
		TenantID: identitysdk.TenantID(actor.TenantID), AccessToken: token, Provider: provider, State: state, Code: code,
	})
	if err != nil {
		return assuranceError(err)
	}
	expiresAt, err := time.Parse(time.RFC3339Nano, value.ExpiresAt)
	now := assurance.Now()
	if err != nil || string(value.TenantID) != actor.TenantID || string(value.SubjectID) != actor.UserID ||
		value.Token == "" || !slices.Equal(value.Methods, []string{"otp"}) || !expiresAt.After(now) || expiresAt.After(now.Add(2*time.Minute)) {
		return domain.ErrForbidden
	}
	return nil
}

func (assurance *DecisionAssurance) humanCredential(ctx context.Context, actor domain.Actor) (string, error) {
	identity, ok := identitysdk.RequestIdentityFromContext(ctx)
	principal := identity.Principal
	if !ok || !principal.Known || principal.Workload != nil || principal.MustChangePassword ||
		principal.TenantID != actor.TenantID || principal.UserID != actor.UserID ||
		principal.AuthorizationRevision != actor.AuthorizationRevision || identity.AccessToken == "" || !principal.HasPermission(domain.DecidePermission) {
		return "", domain.ErrForbidden
	}
	// The authenticated session projection omits account type. Read the actor from the Identity owner.
	owner, found, err := assurance.users.FindUser(requestcontext.WithTenantID(ctx, actor.TenantID), identitysdk.UserLookup{
		UserID: identitysdk.SubjectID(actor.UserID),
	})
	if err != nil {
		return "", assuranceError(err)
	}
	if !found || owner.AccountType != "human" || owner.UserID != actor.UserID || owner.Status != identitysdk.UserStatusActive {
		return "", domain.ErrForbidden
	}
	return identity.AccessToken, nil
}

func assuranceError(err error) error {
	var identityError *identitysdk.Error
	if errors.As(err, &identityError) && (identityError.Class == identitysdk.ErrorClassBadRequest ||
		identityError.Class == identitysdk.ErrorClassForbidden) {
		return domain.ErrForbidden
	}
	return domain.ErrUnavailable
}
