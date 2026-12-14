package breakglass

import (
	"crypto/ed25519"
	"crypto/rand"
	"encoding/base32"
	"errors"
	"testing"
	"time"

	domain "github.com/domainry/praxis-identity/internal/domain/breakglass"
)

func TestTOTPAndSignedBreakGlassCredentialVerification(t *testing.T) {
	now := time.Date(2026, 12, 13, 19, 5, 0, 0, time.UTC)
	rawSecret := make([]byte, 20)
	_, _ = rand.Read(rawSecret)
	encodedSecret := base32.StdEncoding.WithPadding(base32.NoPadding).EncodeToString(rawSecret)
	step := now.UTC().Unix() / 30
	code := GenerateTOTP(rawSecret, step)

	matchedStep, err := VerifyTOTP(encodedSecret, code, now, 0)
	if err != nil || matchedStep != step {
		t.Fatalf("VerifyTOTP failed: step=%d err=%v", matchedStep, err)
	}
	if _, err := VerifyTOTP(encodedSecret, code, now, matchedStep); !errors.Is(err, domain.ErrUnauthorized) {
		t.Fatalf("TOTP replay was accepted: %v", err)
	}

	pub, priv, err := ed25519.GenerateKey(rand.Reader)
	if err != nil {
		t.Fatal(err)
	}
	challenge := make([]byte, 32)
	_, _ = rand.Read(challenge)
	reason := "INC-9988 emergency identity restore"
	sig := ed25519.Sign(priv, domain.SignedBreakGlassPayload("tenant-1", "bg-1", challenge, reason))
	if err := VerifySignedBreakGlassCredential(pub, "tenant-1", "bg-1", challenge, reason, sig); err != nil {
		t.Fatalf("valid signed break-glass credential rejected: %v", err)
	}
	if err := VerifySignedBreakGlassCredential(pub, "tenant-1", "bg-1", challenge, "different reason text here", sig); !errors.Is(err, domain.ErrUnauthorized) {
		t.Fatalf("signed credential bound to different reason was accepted: %v", err)
	}
}
