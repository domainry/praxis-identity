package webauthn

import "time"

type COSEAlgorithm int64

const (
	COSEAlgorithmES256 COSEAlgorithm = -7
	COSEAlgorithmEdDSA COSEAlgorithm = -8
)

func (algorithm COSEAlgorithm) Valid() bool {
	return algorithm == COSEAlgorithmES256 || algorithm == COSEAlgorithmEdDSA
}

func (algorithm COSEAlgorithm) Name() string {
	switch algorithm {
	case COSEAlgorithmES256:
		return "ES256"
	case COSEAlgorithmEdDSA:
		return "EdDSA"
	default:
		return ""
	}
}

type COSEPublicKey struct {
	Algorithm COSEAlgorithm
	Raw       []byte
}

const (
	FlagUserPresent            byte = 0x01
	FlagUserVerified           byte = 0x04
	FlagBackupEligible         byte = 0x08
	FlagBackupState            byte = 0x10
	FlagAttestedCredentialData byte = 0x40
	FlagExtensionData          byte = 0x80
)

type RegistrationVerificationInput struct {
	ExpectedChallenge       []byte
	RequireUserVerification bool
	RawCredentialID         []byte
	ClientDataJSON          []byte
	AttestationObject       []byte
}

func (RegistrationVerificationInput) String() string   { return "[redacted webauthn registration]" }
func (RegistrationVerificationInput) GoString() string { return "[redacted webauthn registration]" }

type VerifiedRegistration struct {
	CredentialID   []byte
	COSEPublicKey  COSEPublicKey
	AAGUID         string
	SignCount      uint32
	BackupEligible bool
	BackupState    bool
	UserVerified   bool
}

type AssertionVerificationInput struct {
	ExpectedChallenge       []byte
	RequireUserVerification bool
	ClientDataJSON          []byte
	AuthenticatorData       []byte
	Signature               []byte
}

func (AssertionVerificationInput) String() string   { return "[redacted webauthn assertion]" }
func (AssertionVerificationInput) GoString() string { return "[redacted webauthn assertion]" }

type VerifiedAssertion struct {
	NewSignCount   uint32
	BackupEligible bool
	BackupState    bool
	UserVerified   bool
}

type BeginRegistrationOutput struct {
	ChallengeID          string
	Challenge            string
	RPID                 string
	RPName               string
	UserID               string
	UserName             string
	UserDisplayName      string
	ExcludeCredentialIDs []string
	Algorithms           []COSEAlgorithm
	UserVerification     string
	Attestation          string
	ExpiresAt            time.Time
}

func (BeginRegistrationOutput) String() string   { return "[redacted webauthn registration challenge]" }
func (BeginRegistrationOutput) GoString() string { return "[redacted webauthn registration challenge]" }

type BeginAuthenticationOutput struct {
	ChallengeID        string
	Challenge          string
	RPID               string
	AllowCredentialIDs []string
	UserVerification   string
	ExpiresAt          time.Time
}

func (BeginAuthenticationOutput) String() string {
	return "[redacted webauthn authentication challenge]"
}
func (BeginAuthenticationOutput) GoString() string {
	return "[redacted webauthn authentication challenge]"
}

type CompleteAuthenticationOutput struct {
	TenantID         string
	UserID           string
	CredentialID     string
	AccessToken      string
	TokenType        string
	ExpiresAt        time.Time
	AssuranceLevel   string
	AuthMethods      []string
	NewSignCount     uint32
	UserVerified     bool
	CredentialStatus CredentialStatus
}

func (CompleteAuthenticationOutput) String() string   { return "[redacted webauthn session]" }
func (CompleteAuthenticationOutput) GoString() string { return "[redacted webauthn session]" }
