package breakglass

import (
	"crypto/ed25519"
	"crypto/hmac"
	"crypto/sha1"
	"crypto/subtle"
	"encoding/base32"
	"encoding/binary"
	"fmt"
	"regexp"
	"strings"
	"time"

	domain "github.com/domainry/praxis-identity/internal/domain/breakglass"
	webauthndomain "github.com/domainry/praxis-identity/internal/domain/webauthn"
	"github.com/domainry/praxis-identity/internal/runtimebindings/webauthn/ceremony"
)

const (
	totpPeriodSeconds = 30
	totpSkewSteps     = 1
)

var totpCodePattern = regexp.MustCompile(`^[0-9]{6}$`)

// VerifyTOTP verifies an RFC 6238 6-digit HMAC-SHA1 TOTP code and enforces strictly monotonic
// time-step progression to prevent single-window replay attacks.
func VerifyTOTP(base32Secret, code string, now time.Time, lastUsedStep int64) (int64, error) {
	code = strings.TrimSpace(code)
	if !totpCodePattern.MatchString(code) || now.IsZero() {
		return 0, domain.ErrUnauthorized
	}
	secret, err := decodeBase32Secret(base32Secret)
	if err != nil || len(secret) < 10 {
		return 0, domain.ErrStrongAuthRequired
	}
	currentStep := now.UTC().Unix() / totpPeriodSeconds
	for offset := int64(-totpSkewSteps); offset <= totpSkewSteps; offset++ {
		step := currentStep + offset
		if step <= 0 || step <= lastUsedStep {
			continue
		}
		expected := GenerateTOTP(secret, step)
		if subtle.ConstantTimeCompare([]byte(code), []byte(expected)) == 1 {
			return step, nil
		}
	}
	return 0, domain.ErrUnauthorized
}

func GenerateTOTP(secret []byte, timeStep int64) string {
	var msg [8]byte
	binary.BigEndian.PutUint64(msg[:], uint64(timeStep))
	mac := hmac.New(sha1.New, secret)
	_, _ = mac.Write(msg[:])
	sum := mac.Sum(nil)
	offset := sum[len(sum)-1] & 0x0f
	truncated := (uint32(sum[offset]&0x7f) << 24) |
		(uint32(sum[offset+1]) << 16) |
		(uint32(sum[offset+2]) << 8) |
		uint32(sum[offset+3])
	return fmt.Sprintf("%06d", truncated%1_000_000)
}

func decodeBase32Secret(encoded string) ([]byte, error) {
	normalized := strings.ToUpper(strings.ReplaceAll(strings.TrimSpace(encoded), " ", ""))
	normalized = strings.TrimRight(normalized, "=")
	return base32.StdEncoding.WithPadding(base32.NoPadding).DecodeString(normalized)
}

func VerifySignedBreakGlassCredential(
	publicKey []byte,
	tenantID, accountID string,
	rawChallenge []byte,
	reason string,
	signature []byte,
) error {
	if len(publicKey) != ed25519.PublicKeySize || len(rawChallenge) < domain.MinChallengeBytes ||
		!domain.ValidEmergencyReason(reason) || len(signature) != ed25519.SignatureSize {
		return domain.ErrUnauthorized
	}
	payload := domain.SignedBreakGlassPayload(tenantID, accountID, rawChallenge, reason)
	if !ed25519.Verify(ed25519.PublicKey(publicKey), payload, signature) {
		return domain.ErrUnauthorized
	}
	return nil
}

func (*SQLStore) VerifyWebAuthnAssertion(
	rp webauthndomain.RelyingPartyConfig,
	credential webauthndomain.Credential,
	input webauthndomain.AssertionVerificationInput,
) (webauthndomain.VerifiedAssertion, error) {
	return ceremony.VerifyAssertion(rp, credential, input)
}

func (*SQLStore) VerifySignedBreakGlassCredential(
	publicKey []byte,
	tenantID, accountID string,
	rawChallenge []byte,
	reason string,
	signature []byte,
) error {
	return VerifySignedBreakGlassCredential(publicKey, tenantID, accountID, rawChallenge, reason, signature)
}

func (*SQLStore) VerifyTOTP(base32Secret, code string, now time.Time, lastUsedStep int64) (int64, error) {
	return VerifyTOTP(base32Secret, code, now, lastUsedStep)
}
