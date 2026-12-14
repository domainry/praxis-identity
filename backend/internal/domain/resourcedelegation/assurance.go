package resourcedelegation

import (
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"errors"
	"regexp"
	"time"
)

var (
	ErrAssuranceRequired       = errors.New("resource delegation requires action verification")
	ErrAssuranceFactorRequired = errors.New("resource delegation requires an enrolled factor")
	challengeStatePattern      = regexp.MustCompile(`^[A-Za-z0-9._:-]+$`)
	verificationCodePattern    = regexp.MustCompile(`^[0-9]{6}$`)
)

const MaximumChallengeTTL = 10 * time.Minute

type ActionIntent struct {
	TenantID, UserID, AuthorizationRevision, IdempotencyKey           string
	Operation, ActorApplicationKey, WorkspaceID, DelegationID, Reason string
	Purpose                                                           Purpose
	ExpiresAtMillis, ExpectedRevision                                 int64
}

func (intent ActionIntent) Digest() string {
	encoded, _ := json.Marshal(intent)
	return assuranceDigest("praxis.resource-delegation.intent.v1", encoded)
}

type ActionChallenge struct {
	State     string
	ExpiresAt time.Time
}

type ActionProof struct {
	StateDigest  string
	IntentDigest string
	ExpiresAt    time.Time
}

func (proof ActionProof) HasValidDigests() bool {
	return sha256HexPattern.MatchString(proof.StateDigest) &&
		sha256HexPattern.MatchString(proof.IntentDigest)
}

func (proof ActionProof) IsActiveAt(now time.Time) bool {
	return now.Before(proof.ExpiresAt) && !proof.ExpiresAt.After(now.Add(2*time.Minute))
}

func (proof ActionProof) Validate(now time.Time) error {
	if !proof.HasValidDigests() || !proof.IsActiveAt(now) {
		return ErrAssuranceRequired
	}
	return nil
}

func ValidChallengeState(state string) bool {
	return len(state) >= 16 && len(state) <= 2048 && challengeStatePattern.MatchString(state)
}
func ValidVerificationCode(code string) bool { return verificationCodePattern.MatchString(code) }

func ChallengeStateDigest(state string) string {
	return assuranceDigest("praxis.resource-delegation.challenge.v1", []byte(state))
}

func assuranceDigest(prefix string, content []byte) string {
	digest := sha256.New()
	digest.Write([]byte(prefix))
	digest.Write([]byte{0})
	digest.Write(content)
	return hex.EncodeToString(digest.Sum(nil))
}
