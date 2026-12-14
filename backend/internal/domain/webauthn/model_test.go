package webauthn

import (
	"errors"
	"fmt"
	"strings"
	"testing"
	"time"
)

func TestRelyingPartyConfigRejectsProductionHTTPOriginAndBadRPID(t *testing.T) {
	cfg := RelyingPartyConfig{
		RPID:           "identity.example.com",
		RPName:         "Praxis",
		AllowedOrigins: []string{"http://identity.example.com"},
		ChallengeTTL:   time.Minute,
		Production:     true,
	}
	if err := cfg.Validate(); !errors.Is(err, ErrOriginMismatch) {
		t.Fatalf("expected ErrOriginMismatch for production HTTP origin, got %v", err)
	}
	cfg.Production = false
	if err := cfg.Validate(); err != nil {
		t.Fatalf("development HTTP origin should be allowed: %v", err)
	}
	cfg.AllowedOrigins = []string{"https://other-domain.test"}
	if err := cfg.Validate(); !errors.Is(err, ErrRPIDMismatch) {
		t.Fatalf("expected ErrRPIDMismatch for mismatched origin host, got %v", err)
	}
}

func TestSensitiveTypesAreRedactedInFormatting(t *testing.T) {
	ch := ChallengeRecord{ChallengeID: "ch-1", ChallengeDigest: strings.Repeat("a", 64)}
	if strings.Contains(fmt.Sprint(ch), "ch-1") || strings.Contains(fmt.Sprintf("%#v", ch), "aaaa") {
		t.Fatalf("ChallengeRecord leaked sensitive data")
	}
	cred := Credential{CredentialID: []byte("secret-id"), COSEPublicKey: []byte("raw-key")}
	if strings.Contains(fmt.Sprint(cred), "secret-id") || strings.Contains(fmt.Sprintf("%#v", cred), "raw-key") {
		t.Fatalf("Credential leaked sensitive data")
	}
}
