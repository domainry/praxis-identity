package accesspolicy

import (
	"context"
	"time"

	domain "github.com/domainry/praxis-identity/internal/domain/accesspolicy"
)

type BeginDecisionAssuranceCapabilities interface {
	BeginChallenge(context.Context, domain.Actor) (domain.Challenge, error)
	SaveChallenge(context.Context, domain.Actor, domain.ChallengeBinding, time.Time) error
}

func BeginDecisionAssurance(ctx context.Context, capabilities BeginDecisionAssuranceCapabilities, actor domain.Actor, intent domain.DecisionIntent, now time.Time) (domain.Challenge, error) {
	intentDigest, err := intent.Digest(actor, now)
	if err != nil {
		return domain.Challenge{}, err
	}
	challenge, err := capabilities.BeginChallenge(ctx, actor)
	if err != nil {
		return domain.Challenge{}, err
	}
	if !challenge.Valid(now) {
		return domain.Challenge{}, domain.ErrUnavailable
	}
	binding := domain.ChallengeBinding{
		StateDigest: domain.ChallengeStateDigest(challenge.State), IntentDigest: intentDigest,
		Provider: challenge.Provider, ExpiresAtMillis: challenge.ExpiresAtMillis,
	}
	if err := capabilities.SaveChallenge(ctx, actor, binding, now); err != nil {
		return domain.Challenge{}, err
	}
	return challenge, nil
}

type VerifyDecisionAssuranceCapabilities interface {
	FindPendingChallenge(context.Context, domain.Actor, string, string, time.Time) (domain.ChallengeBinding, error)
	VerifyChallenge(context.Context, domain.Actor, string, string, string) error
	ConsumeChallenge(context.Context, domain.Actor, domain.ChallengeBinding, time.Time) error
	Now() time.Time
}

func VerifyDecisionAssurance(ctx context.Context, capabilities VerifyDecisionAssuranceCapabilities, actor domain.Actor, intent domain.DecisionIntent, state, code string) error {
	now := capabilities.Now()
	intentDigest, err := intent.Digest(actor, now)
	if err != nil {
		return err
	}
	if !(domain.VerificationAttempt{State: state, Code: code}).Valid() {
		return domain.ErrForbidden
	}
	challenge, err := capabilities.FindPendingChallenge(ctx, actor, domain.ChallengeStateDigest(state), intentDigest, now)
	if err != nil {
		return err
	}
	if err := capabilities.VerifyChallenge(ctx, actor, challenge.Provider, state, code); err != nil {
		return err
	}
	return capabilities.ConsumeChallenge(ctx, actor, challenge, capabilities.Now())
}
