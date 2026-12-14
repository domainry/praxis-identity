package accountsecurity

import (
	"context"
	"time"

	domain "github.com/domainry/praxis-identity/internal/domain/accountsecurity"
)

type ReadCapabilities interface {
	MemberSecurity(context.Context, string, string) (domain.Profile, error)
}

type BeginFactorRevocationCapabilities interface {
	MemberSecurity(context.Context, string, string) (domain.Profile, error)
	BeginChallenge(context.Context, domain.Principal, string) (domain.Challenge, string, error)
	SaveChallenge(context.Context, domain.FactorRevocation, domain.ChallengeBinding, time.Time) error
	Now() time.Time
}

type RevokeFactorCapabilities interface {
	MemberSecurity(context.Context, string, string) (domain.Profile, error)
	RevokeFactor(context.Context, string, string, string) error
	VerifyChallenge(context.Context, domain.Principal, string, string, string, string) error
	PendingChallenge(context.Context, domain.FactorRevocation, string, string, time.Time) (domain.ChallengeBinding, error)
	ConsumeChallenge(context.Context, domain.FactorRevocation, domain.ChallengeBinding, time.Time) error
	Now() time.Time
}

func Read(ctx context.Context, capabilities ReadCapabilities, accessToken, targetUserID string) (domain.Profile, error) {
	request := domain.ReadRequest{AccessToken: accessToken, TargetUserID: targetUserID}
	if ctx == nil || capabilities == nil || !request.Valid() {
		return domain.Profile{}, domain.ErrInvalid
	}
	profile, err := capabilities.MemberSecurity(ctx, accessToken, targetUserID)
	if err != nil {
		return domain.Profile{}, err
	}
	if profile.UserID != targetUserID || profile.Validate() != nil {
		return domain.Profile{}, domain.ErrUnavailable
	}
	return profile, nil
}

func BeginFactorRevocation(ctx context.Context, capabilities BeginFactorRevocationCapabilities,
	intent domain.FactorRevocation, accessToken string) (domain.Challenge, error) {
	if ctx == nil || capabilities == nil {
		return domain.Challenge{}, domain.ErrInvalid
	}
	intent, digest, err := currentRevocation(ctx, capabilities, intent, accessToken)
	if err != nil {
		return domain.Challenge{}, err
	}
	challenge, provider, err := capabilities.BeginChallenge(ctx, intent.Principal, accessToken)
	if err != nil {
		return domain.Challenge{}, err
	}
	now := capabilities.Now().UTC()
	binding := domain.ChallengeBinding{StateDigest: domain.ChallengeStateDigest(challenge.State), IntentDigest: digest,
		Provider: provider, ExpiresAt: challenge.ExpiresAt}
	if !challenge.HasValidState() || binding.Validate(now) != nil {
		return domain.Challenge{}, domain.ErrUnavailable
	}
	if err := capabilities.SaveChallenge(ctx, intent, binding, now); err != nil {
		return domain.Challenge{}, err
	}
	return challenge, nil
}

func RevokeFactor(ctx context.Context, capabilities RevokeFactorCapabilities,
	intent domain.FactorRevocation, accessToken, state, code string) error {
	if ctx == nil || capabilities == nil {
		return domain.ErrInvalid
	}
	attempt := domain.VerificationAttempt{State: state, Code: code}
	if !attempt.Valid() {
		return domain.ErrAssuranceRequired
	}
	intent, digest, err := currentRevocation(ctx, capabilities, intent, accessToken)
	if err != nil {
		return err
	}
	binding, err := capabilities.PendingChallenge(ctx, intent, domain.ChallengeStateDigest(state), digest, capabilities.Now().UTC())
	if err != nil {
		return err
	}
	if err := capabilities.VerifyChallenge(ctx, intent.Principal, accessToken, binding.Provider, state, code); err != nil {
		return err
	}
	if err := capabilities.ConsumeChallenge(ctx, intent, binding, capabilities.Now().UTC()); err != nil {
		return err
	}
	_, currentDigest, err := currentRevocation(ctx, capabilities, intent, accessToken)
	if err != nil {
		return err
	}
	if currentDigest != digest {
		return domain.ErrConflict
	}
	return capabilities.RevokeFactor(ctx, accessToken, intent.TargetUserID, intent.FactorID)
}

func currentRevocation(ctx context.Context, capabilities ReadCapabilities, intent domain.FactorRevocation, accessToken string) (domain.FactorRevocation, string, error) {
	if _, err := intent.Digest(); err != nil {
		return domain.FactorRevocation{}, "", err
	}
	profile, err := Read(ctx, capabilities, accessToken, intent.TargetUserID)
	if err != nil {
		return domain.FactorRevocation{}, "", err
	}
	for _, factor := range profile.Factors {
		if factor.ID == intent.FactorID && factor.Status == "active" {
			intent.VerifiedAt = factor.VerifiedAt
			digest, err := intent.Digest()
			return intent, digest, err
		}
	}
	return domain.FactorRevocation{}, "", domain.ErrConflict
}
