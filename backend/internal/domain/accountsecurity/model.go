package accountsecurity

import (
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"errors"
	"regexp"
	"strings"
	"time"
)

const MaximumChallengeTTL = 10 * time.Minute

var (
	ErrInvalid                 = errors.New("account security input is invalid")
	ErrForbidden               = errors.New("account security operation is forbidden")
	ErrNotFound                = errors.New("account security subject does not exist")
	ErrConflict                = errors.New("account security operation conflicts with existing state")
	ErrUnavailable             = errors.New("account security owner is unavailable")
	ErrAssuranceRequired       = errors.New("factor revocation requires action verification")
	ErrAssuranceFactorRequired = errors.New("factor revocation requires an enrolled factor")

	identifierPattern       = regexp.MustCompile(`^[A-Za-z0-9][A-Za-z0-9._:-]{0,190}$`)
	digestPattern           = regexp.MustCompile(`^[a-f0-9]{64}$`)
	challengeStatePattern   = regexp.MustCompile(`^[A-Za-z0-9._:-]+$`)
	verificationCodePattern = regexp.MustCompile(`^[0-9]{6}$`)
)

type Principal struct {
	TenantID              string
	UserID                string
	AuthorizationRevision string
}

func (value Principal) Validate() error {
	if !identifierPattern.MatchString(value.TenantID) || !identifierPattern.MatchString(value.UserID) ||
		!identifierPattern.MatchString(value.AuthorizationRevision) {
		return ErrInvalid
	}
	return nil
}

type Challenge struct {
	State     string
	ExpiresAt time.Time
}

func (challenge Challenge) HasValidState() bool {
	return ValidChallengeState(challenge.State)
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

type ReadRequest struct {
	AccessToken  string
	TargetUserID string
}

func (request ReadRequest) Valid() bool {
	return strings.TrimSpace(request.AccessToken) != "" && strings.TrimSpace(request.TargetUserID) != ""
}

type ChallengeBinding struct {
	StateDigest, IntentDigest, Provider string
	ExpiresAt                           time.Time
}

func ValidChallengeState(state string) bool {
	return len(state) >= 16 && len(state) <= 2048 && challengeStatePattern.MatchString(state)
}

func ValidVerificationCode(code string) bool { return verificationCodePattern.MatchString(code) }

func ChallengeStateDigest(state string) string {
	digest := sha256.Sum256([]byte("praxis.member-factor-revocation.challenge.v1\x00" + state))
	return hex.EncodeToString(digest[:])
}

func ValidDigest(digest string) bool { return digestPattern.MatchString(digest) }

func (binding ChallengeBinding) HasValidDigests() bool {
	return ValidDigest(binding.StateDigest) && ValidDigest(binding.IntentDigest)
}

func (binding ChallengeBinding) IsWithinWindow(now time.Time) bool {
	return binding.ExpiresAt.After(now) && !binding.ExpiresAt.After(now.Add(MaximumChallengeTTL))
}

func (binding ChallengeBinding) Validate(now time.Time) error {
	if !binding.HasValidDigests() || !identifierPattern.MatchString(binding.Provider) || !binding.IsWithinWindow(now) {
		return ErrAssuranceRequired
	}
	return nil
}

type CredentialSummary struct {
	PasswordUpdatedAt  time.Time
	LastLoginAt        time.Time
	MustChangePassword bool
}

type Factor struct {
	ID         string
	Type       string
	Label      string
	Provider   string
	Status     string
	VerifiedAt time.Time
	LastUsedAt time.Time
	CreatedAt  time.Time
}

func (value Factor) HasValidType() bool {
	return validEnum(value.Type, "otp", "totp", "webauthn", "recovery", "external")
}

func (value Factor) HasValidStatus() bool {
	return validEnum(value.Status, "active", "revoked")
}

func (value Factor) HasValidLabel() bool {
	return boundedText(value.Label, 0, 128)
}

func (value Factor) HasValidProvider() bool {
	return boundedText(value.Provider, 0, 128)
}

func (value Factor) Validate() error {
	if !identifierPattern.MatchString(value.ID) || !value.HasValidType() ||
		!value.HasValidStatus() || !value.HasValidLabel() || !value.HasValidProvider() {
		return ErrInvalid
	}
	return nil
}

type Profile struct {
	UserID               string
	Credential           *CredentialSummary
	Factors              []Factor
	MFAEnabled           bool
	ActiveSessions       int
	ExternalAccountCount int
	Locked               bool
}

func (value Profile) HasValidSessionCount() bool {
	return value.ActiveSessions >= 0 && value.ActiveSessions <= 10_000
}

func (value Profile) HasValidExternalAccountCount() bool {
	return value.ExternalAccountCount >= 0 && value.ExternalAccountCount <= 10_000
}

func (value Profile) Validate() error {
	if !identifierPattern.MatchString(value.UserID) || !value.HasValidSessionCount() ||
		!value.HasValidExternalAccountCount() || len(value.Factors) > 128 {
		return ErrInvalid
	}
	for _, factor := range value.Factors {
		if factor.Validate() != nil {
			return ErrInvalid
		}
	}
	return nil
}

type FactorRevocation struct {
	Principal                              Principal
	TargetUserID, FactorID, IdempotencyKey string
	VerifiedAt                             time.Time
}

func (intent FactorRevocation) HasValidTargets() bool {
	return identifierPattern.MatchString(intent.TargetUserID) && identifierPattern.MatchString(intent.FactorID)
}

func (intent FactorRevocation) HasValidIdempotencyKey() bool {
	return len(intent.IdempotencyKey) >= 16 && len(intent.IdempotencyKey) <= 128 &&
		identifierPattern.MatchString(intent.IdempotencyKey)
}

func (intent FactorRevocation) Digest() (string, error) {
	if intent.Principal.Validate() != nil || !intent.HasValidTargets() || !intent.HasValidIdempotencyKey() {
		return "", ErrInvalid
	}
	payload, err := json.Marshal(struct {
		Context                                string
		Principal                              Principal
		TargetUserID, FactorID, IdempotencyKey string
		VerifiedAtMillis                       int64
	}{
		Context: "praxis-account-security-factor-revoke-v2", Principal: intent.Principal,
		TargetUserID: intent.TargetUserID, FactorID: intent.FactorID, IdempotencyKey: intent.IdempotencyKey,
		VerifiedAtMillis: intent.VerifiedAt.UnixMilli(),
	})
	if err != nil {
		return "", err
	}
	digest := sha256.Sum256(payload)
	return hex.EncodeToString(digest[:]), nil
}

func validEnum(value string, allowed ...string) bool {
	for _, candidate := range allowed {
		if value == candidate {
			return true
		}
	}
	return false
}

func boundedText(value string, minimum, maximum int) bool {
	return len(value) >= minimum && len(value) <= maximum && !strings.ContainsAny(value, "\x00\r\n<>")
}
