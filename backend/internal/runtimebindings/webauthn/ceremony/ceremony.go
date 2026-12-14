package ceremony

import (
	"crypto/ecdsa"
	"crypto/ed25519"
	"crypto/sha256"
	"crypto/subtle"
	"encoding/asn1"
	"encoding/base64"
	"encoding/binary"
	"encoding/json"
	"math/big"

	domain "github.com/domainry/praxis-identity/internal/domain/webauthn"
)

const (
	minAuthenticatorDataLength = 37
	maxCredentialIDLength      = 1023
)

type AuthenticatorData struct {
	RPIDHash              [32]byte
	Flags                 byte
	SignCount             uint32
	AAGUID                [16]byte
	CredentialID          []byte
	COSEPublicKey         *ParsedCOSEPublicKey
	HasAttestedCredential bool
	HasExtensions         bool
}

func (data AuthenticatorData) UserPresent() bool    { return data.Flags&domain.FlagUserPresent != 0 }
func (data AuthenticatorData) UserVerified() bool   { return data.Flags&domain.FlagUserVerified != 0 }
func (data AuthenticatorData) BackupEligible() bool { return data.Flags&domain.FlagBackupEligible != 0 }
func (data AuthenticatorData) BackupState() bool    { return data.Flags&domain.FlagBackupState != 0 }

func ParseAuthenticatorData(raw []byte, requireAttestedCredential bool) (AuthenticatorData, error) {
	if len(raw) < minAuthenticatorDataLength || len(raw) > maxCBORBytes {
		return AuthenticatorData{}, domain.ErrInvalid
	}
	var parsed AuthenticatorData
	copy(parsed.RPIDHash[:], raw[0:32])
	parsed.Flags = raw[32]
	parsed.SignCount = binary.BigEndian.Uint32(raw[33:37])
	parsed.HasAttestedCredential = parsed.Flags&domain.FlagAttestedCredentialData != 0
	parsed.HasExtensions = parsed.Flags&domain.FlagExtensionData != 0

	// Per W3C WebAuthn Level 3, BS (backup state) cannot be set when BE (backup eligible) is clear.
	if parsed.BackupState() && !parsed.BackupEligible() {
		return AuthenticatorData{}, domain.ErrInvalid
	}

	offset := minAuthenticatorDataLength
	if requireAttestedCredential && !parsed.HasAttestedCredential {
		return AuthenticatorData{}, domain.ErrInvalid
	}
	if parsed.HasAttestedCredential {
		if len(raw) < offset+18 {
			return AuthenticatorData{}, domain.ErrInvalid
		}
		copy(parsed.AAGUID[:], raw[offset:offset+16])
		offset += 16
		credentialIDLength := int(binary.BigEndian.Uint16(raw[offset : offset+2]))
		offset += 2
		if credentialIDLength == 0 || credentialIDLength > maxCredentialIDLength || len(raw) < offset+credentialIDLength {
			return AuthenticatorData{}, domain.ErrInvalid
		}
		parsed.CredentialID = append([]byte(nil), raw[offset:offset+credentialIDLength]...)
		offset += credentialIDLength

		coseKey, consumed, err := parseCOSEPublicKeyPrefix(raw[offset:])
		if err != nil {
			return AuthenticatorData{}, domain.ErrInvalid
		}
		parsed.COSEPublicKey = &coseKey
		offset += consumed
	}

	if parsed.HasExtensions {
		if offset >= len(raw) {
			return AuthenticatorData{}, domain.ErrInvalid
		}
		extValue, consumed, err := decodeCBORPrefix(raw[offset:], 0)
		if err != nil {
			return AuthenticatorData{}, domain.ErrInvalid
		}
		if _, ok := extValue.(map[any]any); !ok {
			return AuthenticatorData{}, domain.ErrInvalid
		}
		offset += consumed
	}

	if offset != len(raw) {
		return AuthenticatorData{}, domain.ErrInvalid
	}
	return parsed, nil
}

type AttestationObject struct {
	Format               string
	RawAuthenticatorData []byte
	AuthenticatorData    AuthenticatorData
	Statement            map[any]any
}

func ParseAttestationObject(raw []byte) (AttestationObject, error) {
	decoded, err := decodeCBOR(raw)
	if err != nil {
		return AttestationObject{}, domain.ErrInvalid
	}
	objMap, ok := decoded.(map[any]any)
	if !ok {
		return AttestationObject{}, domain.ErrInvalid
	}
	format, okFmt := objMap["fmt"].(string)
	authDataRaw, okAuth := objMap["authData"].([]byte)
	attStmt, okStmt := objMap["attStmt"].(map[any]any)
	if !okFmt || !okAuth || !okStmt || len(objMap) != 3 {
		return AttestationObject{}, domain.ErrInvalid
	}
	authData, err := ParseAuthenticatorData(authDataRaw, true)
	if err != nil {
		return AttestationObject{}, domain.ErrInvalid
	}
	return AttestationObject{
		Format:               format,
		RawAuthenticatorData: append([]byte(nil), authDataRaw...),
		AuthenticatorData:    authData,
		Statement:            attStmt,
	}, nil
}

type collectedClientData struct {
	Type        string `json:"type"`
	Challenge   string `json:"challenge"`
	Origin      string `json:"origin"`
	CrossOrigin bool   `json:"crossOrigin,omitempty"`
}

func verifyClientData(rp domain.RelyingPartyConfig, expectedType string, expectedChallenge []byte, clientDataJSON []byte) ([32]byte, error) {
	if len(clientDataJSON) == 0 || len(clientDataJSON) > 16<<10 || len(expectedChallenge) < domain.MinChallengeBytes {
		return [32]byte{}, domain.ErrInvalid
	}
	var clientData collectedClientData
	if err := json.Unmarshal(clientDataJSON, &clientData); err != nil {
		return [32]byte{}, domain.ErrInvalid
	}
	if clientData.Type != expectedType {
		return [32]byte{}, domain.ErrInvalid
	}
	if clientData.CrossOrigin {
		return [32]byte{}, domain.ErrOriginMismatch
	}
	if !rp.OriginAllowed(clientData.Origin) {
		return [32]byte{}, domain.ErrOriginMismatch
	}
	expectedEncoded := base64.RawURLEncoding.EncodeToString(expectedChallenge)
	if subtle.ConstantTimeCompare([]byte(clientData.Challenge), []byte(expectedEncoded)) != 1 {
		return [32]byte{}, domain.ErrUnauthorized
	}
	return sha256.Sum256(clientDataJSON), nil
}

func VerifyRegistration(rp domain.RelyingPartyConfig, input domain.RegistrationVerificationInput) (domain.VerifiedRegistration, error) {
	if err := rp.Validate(); err != nil {
		return domain.VerifiedRegistration{}, err
	}
	clientDataHash, err := verifyClientData(rp, "webauthn.create", input.ExpectedChallenge, input.ClientDataJSON)
	if err != nil {
		return domain.VerifiedRegistration{}, err
	}
	attestation, err := ParseAttestationObject(input.AttestationObject)
	if err != nil {
		return domain.VerifiedRegistration{}, err
	}
	expectedRPIDHash := rp.RPIDHash()
	if subtle.ConstantTimeCompare(attestation.AuthenticatorData.RPIDHash[:], expectedRPIDHash[:]) != 1 {
		return domain.VerifiedRegistration{}, domain.ErrRPIDMismatch
	}
	if !attestation.AuthenticatorData.UserPresent() {
		return domain.VerifiedRegistration{}, domain.ErrUnauthorized
	}
	if input.RequireUserVerification && !attestation.AuthenticatorData.UserVerified() {
		return domain.VerifiedRegistration{}, domain.ErrUserVerificationRequired
	}
	if attestation.AuthenticatorData.COSEPublicKey == nil {
		return domain.VerifiedRegistration{}, domain.ErrInvalid
	}
	if len(input.RawCredentialID) > 0 && subtle.ConstantTimeCompare(input.RawCredentialID, attestation.AuthenticatorData.CredentialID) != 1 {
		return domain.VerifiedRegistration{}, domain.ErrInvalid
	}
	if err := verifyAttestationStatement(attestation, clientDataHash); err != nil {
		return domain.VerifiedRegistration{}, err
	}
	return domain.VerifiedRegistration{
		CredentialID: append([]byte(nil), attestation.AuthenticatorData.CredentialID...),
		COSEPublicKey: domain.COSEPublicKey{
			Algorithm: attestation.AuthenticatorData.COSEPublicKey.Algorithm,
			Raw:       append([]byte(nil), attestation.AuthenticatorData.COSEPublicKey.Raw...),
		},
		AAGUID:         domain.FormatAAGUID(attestation.AuthenticatorData.AAGUID),
		SignCount:      attestation.AuthenticatorData.SignCount,
		BackupEligible: attestation.AuthenticatorData.BackupEligible(),
		BackupState:    attestation.AuthenticatorData.BackupState(),
		UserVerified:   attestation.AuthenticatorData.UserVerified(),
	}, nil
}

func verifyAttestationStatement(attestation AttestationObject, clientDataHash [32]byte) error {
	switch attestation.Format {
	case "none":
		if len(attestation.Statement) != 0 {
			return domain.ErrInvalid
		}
		return nil
	case "packed":
		// Only self-attestation (no untrusted x5c chain) is permitted without an operator-configured trust store.
		if _, hasX5C := attestation.Statement["x5c"]; hasX5C {
			return domain.ErrForbidden
		}
		algVal, okAlg := cborInt64(attestation.Statement["alg"])
		sig, okSig := attestation.Statement["sig"].([]byte)
		if !okAlg || !okSig || len(attestation.Statement) != 2 {
			return domain.ErrInvalid
		}
		if domain.COSEAlgorithm(algVal) != attestation.AuthenticatorData.COSEPublicKey.Algorithm {
			return domain.ErrInvalid
		}
		signedData := make([]byte, len(attestation.RawAuthenticatorData)+len(clientDataHash))
		copy(signedData, attestation.RawAuthenticatorData)
		copy(signedData[len(attestation.RawAuthenticatorData):], clientDataHash[:])
		return verifyCOSESignature(*attestation.AuthenticatorData.COSEPublicKey, signedData, sig)
	default:
		return domain.ErrForbidden
	}
}

func VerifyAssertion(rp domain.RelyingPartyConfig, credential domain.Credential, input domain.AssertionVerificationInput) (domain.VerifiedAssertion, error) {
	if err := rp.Validate(); err != nil {
		return domain.VerifiedAssertion{}, err
	}
	if err := credential.Validate(); err != nil {
		return domain.VerifiedAssertion{}, err
	}
	if credential.Status != domain.StatusActive {
		return domain.VerifiedAssertion{}, domain.ErrForbidden
	}
	clientDataHash, err := verifyClientData(rp, "webauthn.get", input.ExpectedChallenge, input.ClientDataJSON)
	if err != nil {
		return domain.VerifiedAssertion{}, err
	}
	authData, err := ParseAuthenticatorData(input.AuthenticatorData, false)
	if err != nil {
		return domain.VerifiedAssertion{}, err
	}
	expectedRPIDHash := rp.RPIDHash()
	if subtle.ConstantTimeCompare(authData.RPIDHash[:], expectedRPIDHash[:]) != 1 {
		return domain.VerifiedAssertion{}, domain.ErrRPIDMismatch
	}
	if !authData.UserPresent() {
		return domain.VerifiedAssertion{}, domain.ErrUnauthorized
	}
	if input.RequireUserVerification && !authData.UserVerified() {
		return domain.VerifiedAssertion{}, domain.ErrUserVerificationRequired
	}
	coseKey, err := ParseCOSEPublicKey(credential.COSEPublicKey)
	if err != nil || coseKey.Algorithm != credential.Algorithm {
		return domain.VerifiedAssertion{}, domain.ErrInvalid
	}
	signedData := make([]byte, len(input.AuthenticatorData)+len(clientDataHash))
	copy(signedData, input.AuthenticatorData)
	copy(signedData[len(input.AuthenticatorData):], clientDataHash[:])
	if err := verifyCOSESignature(coseKey, signedData, input.Signature); err != nil {
		return domain.VerifiedAssertion{}, err
	}

	// W3C WebAuthn Section 7.2 Step 21: signCount monotonicity anti-clone check.
	if credential.SignCount > 0 || authData.SignCount > 0 {
		if authData.SignCount <= credential.SignCount {
			return domain.VerifiedAssertion{}, domain.ErrCloneDetected
		}
	}

	return domain.VerifiedAssertion{
		NewSignCount:   authData.SignCount,
		BackupEligible: authData.BackupEligible(),
		BackupState:    authData.BackupState(),
		UserVerified:   authData.UserVerified(),
	}, nil
}

func verifyCOSESignature(key ParsedCOSEPublicKey, signedData []byte, signature []byte) error {
	if len(signature) == 0 || len(signature) > 512 {
		return domain.ErrInvalidSignature
	}
	switch key.Algorithm {
	case domain.COSEAlgorithmES256:
		if key.ECDSA == nil {
			return domain.ErrInvalid
		}
		var ecdsaSig struct {
			R, S *big.Int
		}
		rest, err := asn1.Unmarshal(signature, &ecdsaSig)
		if err != nil || len(rest) != 0 || ecdsaSig.R == nil || ecdsaSig.S == nil ||
			ecdsaSig.R.Sign() <= 0 || ecdsaSig.S.Sign() <= 0 {
			return domain.ErrInvalidSignature
		}
		digest := sha256.Sum256(signedData)
		if !ecdsa.Verify(key.ECDSA, digest[:], ecdsaSig.R, ecdsaSig.S) {
			return domain.ErrInvalidSignature
		}
		return nil

	case domain.COSEAlgorithmEdDSA:
		if len(key.Ed25519) != ed25519.PublicKeySize || len(signature) != ed25519.SignatureSize {
			return domain.ErrInvalidSignature
		}
		if !ed25519.Verify(key.Ed25519, signedData, signature) {
			return domain.ErrInvalidSignature
		}
		return nil

	default:
		return domain.ErrInvalidSignature
	}
}

// EncodeNoneAttestationObject builds a valid CBOR attestationObject with fmt="none".
func EncodeNoneAttestationObject(authData []byte) []byte {
	var encoded []byte
	encoded = appendCBORHeader(encoded, 5, 3)
	encoded = appendCBORText(encoded, "fmt")
	encoded = appendCBORText(encoded, "none")
	encoded = appendCBORText(encoded, "attStmt")
	encoded = appendCBORHeader(encoded, 5, 0)
	encoded = appendCBORText(encoded, "authData")
	encoded = appendCBORBytes(encoded, authData)
	return encoded
}
