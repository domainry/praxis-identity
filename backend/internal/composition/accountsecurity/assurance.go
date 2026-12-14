package accountsecurity

import (
	"context"
	"errors"
	"slices"
	"time"

	"github.com/domainry/domainry-foundation/requestcontext"
	identitysdk "github.com/domainry/domainry-identity-sdk"
	identityscope "github.com/domainry/domainry-identity-sdk/application"
	domain "github.com/domainry/praxis-identity/internal/domain/accountsecurity"
	handlers "github.com/domainry/praxis-identity/internal/handlers/accountsecurity"
)

type ActionAssuranceAdapter struct {
	assurance   identitysdk.ActionAssurance
	users       identitysdk.Projection
	application identitysdk.ApplicationKey
}

func NewActionAssuranceAdapter(binding identitysdk.ActionAssuranceBinding, users identitysdk.Projection, application identitysdk.ApplicationKey) (*ActionAssuranceAdapter, error) {
	if binding == nil || binding.ActionAssurance() == nil || users == nil || !application.Valid() {
		return nil, errors.New("Identity Action Assurance is unavailable")
	}
	return &ActionAssuranceAdapter{assurance: binding.ActionAssurance(), users: users, application: application}, nil
}

func (adapter *ActionAssuranceAdapter) BeginChallenge(ctx context.Context, principal domain.Principal, accessToken string) (domain.Challenge, string, error) {
	tenant := identitysdk.TenantID(principal.TenantID)
	scoped := identityscope.WithScope(requestcontext.WithTenantID(ctx, principal.TenantID), identitysdk.ApplicationScope{TenantID: tenant, ApplicationKey: adapter.application})
	user, found, err := adapter.users.FindUser(scoped, identitysdk.UserLookup{UserID: identitysdk.SubjectID(principal.UserID)})
	if err != nil {
		return domain.Challenge{}, "", assuranceError(err)
	}
	if !found || user.UserID != principal.UserID || user.Status != identitysdk.UserStatusActive || user.AccountType != "human" {
		return domain.Challenge{}, "", domain.ErrForbidden
	}
	challenge, err := adapter.assurance.BeginActionAssurance(ctx, identitysdk.BeginActionAssuranceRequest{TenantID: tenant, AccessToken: accessToken})
	if err != nil {
		return domain.Challenge{}, "", assuranceError(err)
	}
	expiresAt, err := time.Parse(time.RFC3339Nano, challenge.ExpiresAt)
	if err != nil || challenge.Purpose != "action_assurance" || challenge.Status != identitysdk.ChallengeStatusActive ||
		challenge.Code != "" || challenge.AuthURL != "" {
		return domain.Challenge{}, "", domain.ErrUnavailable
	}
	return domain.Challenge{State: challenge.State, ExpiresAt: expiresAt.UTC()}, challenge.Provider, nil
}

func (adapter *ActionAssuranceAdapter) VerifyChallenge(ctx context.Context, principal domain.Principal, accessToken, provider, state, code string) error {
	receipt, err := adapter.assurance.VerifyActionAssurance(ctx, identitysdk.VerifyActionAssuranceRequest{
		TenantID: identitysdk.TenantID(principal.TenantID), AccessToken: accessToken, Provider: provider, State: state, Code: code,
	})
	if err != nil {
		return assuranceError(err)
	}
	expiry, err := time.Parse(time.RFC3339Nano, receipt.ExpiresAt)
	now := time.Now().UTC()
	if err != nil || receipt.Token == "" || string(receipt.TenantID) != principal.TenantID || string(receipt.SubjectID) != principal.UserID ||
		!slices.Equal(receipt.Methods, []string{"otp"}) || !expiry.After(now) || expiry.After(now.Add(2*time.Minute)) {
		return domain.ErrAssuranceRequired
	}
	return nil
}

func assuranceError(err error) error {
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
	return domain.ErrUnavailable
}

type Clock struct{}

func (Clock) Now() time.Time { return time.Now().UTC() }

type Owner interface {
	MemberSecurity(context.Context, string, string) (domain.Profile, error)
	RevokeFactor(context.Context, string, string, string) error
}

type ChallengeStore interface {
	SaveChallenge(context.Context, domain.FactorRevocation, domain.ChallengeBinding, time.Time) error
	PendingChallenge(context.Context, domain.FactorRevocation, string, string, time.Time) (domain.ChallengeBinding, error)
	ConsumeChallenge(context.Context, domain.FactorRevocation, domain.ChallengeBinding, time.Time) error
}

type capabilitiesAdapter struct {
	Owner
	*ActionAssuranceAdapter
	ChallengeStore
	Clock
}

type OperationsAdapter struct {
	Owner          Owner
	Assurance      *ActionAssuranceAdapter
	ChallengeStore ChallengeStore
	Clock          Clock
}

func (adapter OperationsAdapter) capabilities() capabilitiesAdapter {
	return capabilitiesAdapter{
		Owner:                  adapter.Owner,
		ActionAssuranceAdapter: adapter.Assurance,
		ChallengeStore:         adapter.ChallengeStore,
		Clock:                  adapter.Clock,
	}
}

func (adapter OperationsAdapter) Read(ctx context.Context, accessToken, targetUserID string) (domain.Profile, error) {
	return handlers.Read(ctx, adapter.capabilities(), accessToken, targetUserID)
}

func (adapter OperationsAdapter) BeginFactorRevocation(ctx context.Context, intent domain.FactorRevocation, accessToken string) (domain.Challenge, error) {
	return handlers.BeginFactorRevocation(ctx, adapter.capabilities(), intent, accessToken)
}

func (adapter OperationsAdapter) RevokeFactor(ctx context.Context, intent domain.FactorRevocation, accessToken, state, code string) error {
	return handlers.RevokeFactor(ctx, adapter.capabilities(), intent, accessToken, state, code)
}

func (adapter OperationsAdapter) Now() time.Time {
	return adapter.Clock.Now()
}
