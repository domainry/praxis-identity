package ceremony

import (
	"crypto"
	"crypto/ecdsa"
	"crypto/ed25519"
	"crypto/elliptic"
	"crypto/rand"
	"crypto/sha256"
	"encoding/base64"
	"encoding/binary"
	"encoding/json"
	"errors"
	"testing"
	"time"

	domain "github.com/domainry/praxis-identity/internal/domain/webauthn"
)

func testRPConfig(production bool) domain.RelyingPartyConfig {
	return domain.RelyingPartyConfig{
		RPID:           "identity.example.com",
		RPName:         "Praxis Identity",
		AllowedOrigins: []string{"https://identity.example.com", "https://console.identity.example.com"},
		ChallengeTTL:   5 * time.Minute,
		Production:     production,
	}
}

func buildRegistrationAuthData(t *testing.T, rpID string, flags byte, signCount uint32, credID []byte, pub crypto.PublicKey) []byte {
	t.Helper()
	rpHash := sha256.Sum256([]byte(rpID))
	coseKey, _, err := EncodeCOSEPublicKey(pub)
	if err != nil {
		t.Fatal(err)
	}
	var authData []byte
	authData = append(authData, rpHash[:]...)
	authData = append(authData, flags)
	var sc [4]byte
	binary.BigEndian.PutUint32(sc[:], signCount)
	authData = append(authData, sc[:]...)
	var aaguid [16]byte
	aaguid[0] = 0xaa
	aaguid[15] = 0xbb
	authData = append(authData, aaguid[:]...)
	var idLen [2]byte
	binary.BigEndian.PutUint16(idLen[:], uint16(len(credID)))
	authData = append(authData, idLen[:]...)
	authData = append(authData, credID...)
	authData = append(authData, coseKey...)
	return authData
}

func buildAssertionAuthData(rpID string, flags byte, signCount uint32) []byte {
	rpHash := sha256.Sum256([]byte(rpID))
	var authData []byte
	authData = append(authData, rpHash[:]...)
	authData = append(authData, flags)
	var sc [4]byte
	binary.BigEndian.PutUint32(sc[:], signCount)
	authData = append(authData, sc[:]...)
	return authData
}

func buildClientData(t *testing.T, typ string, challenge []byte, origin string, crossOrigin bool) []byte {
	t.Helper()
	payload := map[string]any{
		"type":      typ,
		"challenge": base64.RawURLEncoding.EncodeToString(challenge),
		"origin":    origin,
	}
	if crossOrigin {
		payload["crossOrigin"] = true
	}
	raw, err := json.Marshal(payload)
	if err != nil {
		t.Fatal(err)
	}
	return raw
}

func TestVerifyRegistrationAndAssertionES256AndEd25519(t *testing.T) {
	rp := testRPConfig(true)
	now := time.Date(2026, 12, 13, 18, 0, 0, 0, time.UTC)

	ecdsaKey, err := ecdsa.GenerateKey(elliptic.P256(), rand.Reader)
	if err != nil {
		t.Fatal(err)
	}
	edPub, edPriv, err := ed25519.GenerateKey(rand.Reader)
	if err != nil {
		t.Fatal(err)
	}

	cases := []struct {
		name      string
		alg       domain.COSEAlgorithm
		pub       crypto.PublicKey
		sign      func(signedData []byte) []byte
		credID    []byte
		initCount uint32
		nextCount uint32
	}{
		{
			name:      "P-256 ES256",
			alg:       domain.COSEAlgorithmES256,
			pub:       &ecdsaKey.PublicKey,
			credID:    []byte("cred-es256-0123456789abcdef"),
			initCount: 1,
			nextCount: 2,
			sign: func(signedData []byte) []byte {
				digest := sha256.Sum256(signedData)
				sig, err := ecdsa.SignASN1(rand.Reader, ecdsaKey, digest[:])
				if err != nil {
					t.Fatal(err)
				}
				return sig
			},
		},
		{
			name:      "Ed25519 EdDSA",
			alg:       domain.COSEAlgorithmEdDSA,
			pub:       edPub,
			credID:    []byte("cred-ed25519-0123456789abcdef"),
			initCount: 0,
			nextCount: 0,
			sign: func(signedData []byte) []byte {
				return ed25519.Sign(edPriv, signedData)
			},
		},
	}

	for _, tc := range cases {
		t.Run(tc.name, func(t *testing.T) {
			regChallenge := make([]byte, 32)
			_, _ = rand.Read(regChallenge)
			flags := domain.FlagUserPresent | domain.FlagUserVerified | domain.FlagBackupEligible | domain.FlagAttestedCredentialData
			authData := buildRegistrationAuthData(t, rp.RPID, flags, tc.initCount, tc.credID, tc.pub)
			attObj := EncodeNoneAttestationObject(authData)
			clientData := buildClientData(t, "webauthn.create", regChallenge, "https://identity.example.com", false)

			reg, err := VerifyRegistration(rp, domain.RegistrationVerificationInput{
				ExpectedChallenge:       regChallenge,
				RequireUserVerification: true,
				RawCredentialID:         tc.credID,
				ClientDataJSON:          clientData,
				AttestationObject:       attObj,
			})
			if err != nil {
				t.Fatalf("VerifyRegistration failed: %v", err)
			}
			if reg.COSEPublicKey.Algorithm != tc.alg || reg.SignCount != tc.initCount || !reg.UserVerified || !reg.BackupEligible {
				t.Fatalf("unexpected verified registration: %+v", reg)
			}

			cred := domain.Credential{
				CredentialIDHash: domain.CredentialIDHash(reg.CredentialID),
				CredentialID:     reg.CredentialID,
				TenantID:         "tenant-1",
				UserID:           "user-1",
				Purpose:          domain.PurposePasskey,
				Label:            "YubiKey 5",
				Algorithm:        reg.COSEPublicKey.Algorithm,
				COSEPublicKey:    reg.COSEPublicKey.Raw,
				AAGUID:           reg.AAGUID,
				SignCount:        reg.SignCount,
				BackupEligible:   reg.BackupEligible,
				BackupState:      reg.BackupState,
				Status:           domain.StatusActive,
				CreatedAt:        now,
			}

			authChallenge := make([]byte, 32)
			_, _ = rand.Read(authChallenge)
			assertAuthData := buildAssertionAuthData(rp.RPID, domain.FlagUserPresent|domain.FlagUserVerified|domain.FlagBackupEligible, tc.nextCount)
			assertClientData := buildClientData(t, "webauthn.get", authChallenge, "https://console.identity.example.com", false)
			clientHash := sha256.Sum256(assertClientData)
			signedData := append(append([]byte(nil), assertAuthData...), clientHash[:]...)
			sig := tc.sign(signedData)

			verified, err := VerifyAssertion(rp, cred, domain.AssertionVerificationInput{
				ExpectedChallenge:       authChallenge,
				RequireUserVerification: true,
				ClientDataJSON:          assertClientData,
				AuthenticatorData:       assertAuthData,
				Signature:               sig,
			})
			if err != nil {
				t.Fatalf("VerifyAssertion failed: %v", err)
			}
			if verified.NewSignCount != tc.nextCount || !verified.UserVerified {
				t.Fatalf("unexpected verified assertion: %+v", verified)
			}
		})
	}
}

func TestVerifyAssertionRejectsSecurityViolationsAndClones(t *testing.T) {
	rp := testRPConfig(true)
	now := time.Date(2026, 12, 13, 18, 0, 0, 0, time.UTC)
	edPub, edPriv, err := ed25519.GenerateKey(rand.Reader)
	if err != nil {
		t.Fatal(err)
	}
	coseKey, alg, err := EncodeCOSEPublicKey(edPub)
	if err != nil {
		t.Fatal(err)
	}
	credID := []byte("cred-security-check")
	cred := domain.Credential{
		CredentialIDHash: domain.CredentialIDHash(credID),
		CredentialID:     credID,
		TenantID:         "tenant-1",
		UserID:           "user-1",
		Purpose:          domain.PurposePasskey,
		Label:            "Hardware Key",
		Algorithm:        alg,
		COSEPublicKey:    coseKey,
		SignCount:        10,
		Status:           domain.StatusActive,
		CreatedAt:        now,
	}

	makeSigned := func(rpID string, flags byte, signCount uint32, origin string, crossOrigin bool, challenge []byte, tamperSig bool) domain.AssertionVerificationInput {
		authData := buildAssertionAuthData(rpID, flags, signCount)
		clientData := buildClientData(t, "webauthn.get", challenge, origin, crossOrigin)
		clientHash := sha256.Sum256(clientData)
		signedData := append(append([]byte(nil), authData...), clientHash[:]...)
		sig := ed25519.Sign(edPriv, signedData)
		if tamperSig {
			sig[0] ^= 0xff
		}
		return domain.AssertionVerificationInput{
			ExpectedChallenge:       challenge,
			RequireUserVerification: true,
			ClientDataJSON:          clientData,
			AuthenticatorData:       authData,
			Signature:               sig,
		}
	}

	challenge := make([]byte, 32)
	_, _ = rand.Read(challenge)

	tests := []struct {
		name    string
		input   domain.AssertionVerificationInput
		wantErr error
	}{
		{
			name:    "RP ID hash mismatch",
			input:   makeSigned("evil.example.com", domain.FlagUserPresent|domain.FlagUserVerified, 11, "https://identity.example.com", false, challenge, false),
			wantErr: domain.ErrRPIDMismatch,
		},
		{
			name:    "Origin mismatch",
			input:   makeSigned(rp.RPID, domain.FlagUserPresent|domain.FlagUserVerified, 11, "https://evil.example.com", false, challenge, false),
			wantErr: domain.ErrOriginMismatch,
		},
		{
			name:    "Cross-origin rejected",
			input:   makeSigned(rp.RPID, domain.FlagUserPresent|domain.FlagUserVerified, 11, "https://identity.example.com", true, challenge, false),
			wantErr: domain.ErrOriginMismatch,
		},
		{
			name:    "Missing User Present flag",
			input:   makeSigned(rp.RPID, domain.FlagUserVerified, 11, "https://identity.example.com", false, challenge, false),
			wantErr: domain.ErrUnauthorized,
		},
		{
			name:    "Missing User Verified flag",
			input:   makeSigned(rp.RPID, domain.FlagUserPresent, 11, "https://identity.example.com", false, challenge, false),
			wantErr: domain.ErrUserVerificationRequired,
		},
		{
			name:    "Tampered signature",
			input:   makeSigned(rp.RPID, domain.FlagUserPresent|domain.FlagUserVerified, 11, "https://identity.example.com", false, challenge, true),
			wantErr: domain.ErrInvalidSignature,
		},
		{
			name:    "Clone detected: equal signCount",
			input:   makeSigned(rp.RPID, domain.FlagUserPresent|domain.FlagUserVerified, 10, "https://identity.example.com", false, challenge, false),
			wantErr: domain.ErrCloneDetected,
		},
		{
			name:    "Clone detected: regressed signCount",
			input:   makeSigned(rp.RPID, domain.FlagUserPresent|domain.FlagUserVerified, 5, "https://identity.example.com", false, challenge, false),
			wantErr: domain.ErrCloneDetected,
		},
		{
			name:    "Clone detected: zeroed signCount after non-zero",
			input:   makeSigned(rp.RPID, domain.FlagUserPresent|domain.FlagUserVerified, 0, "https://identity.example.com", false, challenge, false),
			wantErr: domain.ErrCloneDetected,
		},
	}

	for _, tc := range tests {
		t.Run(tc.name, func(t *testing.T) {
			if _, err := VerifyAssertion(rp, cred, tc.input); !errors.Is(err, tc.wantErr) {
				t.Fatalf("got err=%v, want %v", err, tc.wantErr)
			}
		})
	}
}
