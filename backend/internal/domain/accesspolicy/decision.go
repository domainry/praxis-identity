package accesspolicy

import (
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"errors"
	"regexp"
	"strings"
	"time"
)

const (
	DecidePermission = "identity.access_review_items.decide"
	Keep             = "keep"
	Revoke           = "revoke"
	ReduceScope      = "reduce_scope"
	SetExpiry        = "set_expiry"

	MaximumChallengeTTL = 10 * time.Minute
)

var (
	ErrInvalid        = errors.New("access review decision intent is invalid")
	ErrForbidden      = errors.New("access review assurance was denied")
	ErrFactorRequired = errors.New("access review assurance requires an enrolled factor")
	ErrUnavailable    = errors.New("access review assurance is unavailable")

	identifier = regexp.MustCompile(`^[A-Za-z0-9][A-Za-z0-9._:-]{0,190}$`)
	otpCode    = regexp.MustCompile(`^[0-9]{6}$`)
)

type Actor struct {
	TenantID              string
	UserID                string
	AuthorizationRevision string
}

func (actor Actor) Valid() bool {
	return identifier.MatchString(actor.TenantID) && identifier.MatchString(actor.UserID) &&
		identifier.MatchString(actor.AuthorizationRevision)
}

type DecisionIntent struct {
	ItemID            string
	Decision          string
	Reason            string
	ExpectedVersion   int64
	ReplacementRoleID string
	ExpiresAtMillis   int64
	IdempotencyKey    string
}

func (intent DecisionIntent) HasRequiredReferences() bool {
	return identifier.MatchString(intent.ItemID) &&
		identifier.MatchString(intent.IdempotencyKey) &&
		intent.ExpectedVersion >= 1
}

func (intent DecisionIntent) HasBoundedReason() bool {
	return len(intent.Reason) >= 3 && len(intent.Reason) <= 2000
}

func (intent DecisionIntent) HasSafeReasonText() bool {
	return strings.TrimSpace(intent.Reason) == intent.Reason &&
		!strings.ContainsAny(intent.Reason, "\x00\r\n<>")
}

func (intent DecisionIntent) HasValidReason() bool {
	return intent.HasBoundedReason() && intent.HasSafeReasonText()
}

// Digest uses the same normalized decision for challenge creation and use.
func (intent DecisionIntent) Digest(actor Actor, now time.Time) (string, error) {
	if !actor.Valid() || !intent.HasRequiredReferences() || !intent.HasValidReason() {
		return "", ErrInvalid
	}
	switch intent.Decision {
	case Revoke:
		if intent.ReplacementRoleID != "" || intent.ExpiresAtMillis != 0 {
			return "", ErrInvalid
		}
	case ReduceScope:
		if !identifier.MatchString(intent.ReplacementRoleID) || intent.ExpiresAtMillis != 0 {
			return "", ErrInvalid
		}
	case SetExpiry:
		if intent.ReplacementRoleID != "" || intent.ExpiresAtMillis <= now.UnixMilli() {
			return "", ErrInvalid
		}
	default:
		return "", ErrInvalid
	}
	payload, err := json.Marshal(struct {
		Actor  Actor
		Intent DecisionIntent
	}{actor, intent})
	if err != nil {
		return "", ErrUnavailable
	}
	return digest("praxis.identity.access-review-decision.v1", payload), nil
}

type Challenge struct {
	Provider          string
	State             string
	MaskedDestination string
	ExpiresAtMillis   int64
}

func (challenge Challenge) HasValidState() bool {
	return ValidChallengeState(challenge.State)
}

func (challenge Challenge) HasSafeMaskedDestination() bool {
	return len(challenge.MaskedDestination) <= 256 &&
		!strings.ContainsAny(challenge.MaskedDestination, "\x00\r\n<>")
}

func (challenge Challenge) IsWithinWindow(now time.Time) bool {
	return challenge.ExpiresAtMillis > now.UnixMilli() &&
		challenge.ExpiresAtMillis <= now.Add(MaximumChallengeTTL).UnixMilli()
}

func (challenge Challenge) Valid(now time.Time) bool {
	return identifier.MatchString(challenge.Provider) &&
		challenge.HasValidState() &&
		challenge.HasSafeMaskedDestination() &&
		challenge.IsWithinWindow(now)
}

type VerificationAttempt struct {
	State string
	Code  string
}

func (attempt VerificationAttempt) HasValidState() bool {
	return ValidChallengeState(attempt.State)
}

func (attempt VerificationAttempt) Valid() bool {
	return attempt.HasValidState() && ValidVerificationCode(attempt.Code)
}

type ChallengeBinding struct {
	StateDigest     string
	IntentDigest    string
	Provider        string
	ExpiresAtMillis int64
}

func ValidChallengeState(state string) bool {
	return len(state) >= 16 && len(state) <= 2048 && !strings.ContainsAny(state, "\x00\r\n\t <>")
}

func ValidVerificationCode(code string) bool {
	return otpCode.MatchString(code)
}

func ChallengeStateDigest(state string) string {
	return digest("praxis.identity.access-review-challenge.v1", []byte(state))
}

func digest(purpose string, value []byte) string {
	hash := sha256.Sum256(append(append([]byte(purpose), 0), value...))
	return hex.EncodeToString(hash[:])
}
