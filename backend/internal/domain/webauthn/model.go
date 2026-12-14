package webauthn

import (
	"crypto/sha256"
	"encoding/hex"
	"errors"
	"net/url"
	"regexp"
	"strings"
	"time"
)

const (
	MaxChallengeTTL     = 5 * time.Minute
	DefaultChallengeTTL = 5 * time.Minute
	MinChallengeBytes   = 32
	MaxSessionTTL       = 15 * time.Minute

	AssuranceLevelPhishingResistant = "identity.phishing_resistant"
	SessionAudience                 = "praxis-identity:webauthn"
	SessionTokenType                = "praxis-webauthn-session+jwt"
)

var (
	ErrInvalid                  = errors.New("webauthn input is invalid")
	ErrUnauthorized             = errors.New("webauthn authentication failed")
	ErrForbidden                = errors.New("webauthn operation is forbidden")
	ErrNotFound                 = errors.New("webauthn credential does not exist")
	ErrConflict                 = errors.New("webauthn credential already exists")
	ErrChallengeExpired         = errors.New("webauthn challenge has expired")
	ErrChallengeReplayed        = errors.New("webauthn challenge has already been consumed")
	ErrOriginMismatch           = errors.New("webauthn clientData origin is not allowed")
	ErrRPIDMismatch             = errors.New("webauthn authenticator rpIdHash does not match")
	ErrUserVerificationRequired = errors.New("webauthn user verification is required")
	ErrInvalidSignature         = errors.New("webauthn assertion signature is invalid")
	ErrCloneDetected            = errors.New("webauthn authenticator signCount anomaly detected")
	ErrUnavailable              = errors.New("webauthn persistence is unavailable")

	identifierPattern = regexp.MustCompile(`^[A-Za-z0-9][A-Za-z0-9._:-]{0,190}$`)
	digestPattern     = regexp.MustCompile(`^[a-f0-9]{64}$`)
	hostnamePattern   = regexp.MustCompile(`^[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?(\.[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?)*$`)
)

type CeremonyKind string

const (
	CeremonyRegistration   CeremonyKind = "registration"
	CeremonyAuthentication CeremonyKind = "authentication"
)

func (kind CeremonyKind) Valid() bool {
	return kind == CeremonyRegistration || kind == CeremonyAuthentication
}

type CredentialPurpose string

const (
	PurposePasskey    CredentialPurpose = "passkey"
	PurposeBreakGlass CredentialPurpose = "break_glass"
)

func (purpose CredentialPurpose) Valid() bool {
	return purpose == PurposePasskey || purpose == PurposeBreakGlass
}

type CredentialStatus string

const (
	StatusActive      CredentialStatus = "active"
	StatusRevoked     CredentialStatus = "revoked"
	StatusCompromised CredentialStatus = "compromised"
)

func (status CredentialStatus) Valid() bool {
	return status == StatusActive || status == StatusRevoked || status == StatusCompromised
}

type RelyingPartyConfig struct {
	RPID           string
	RPName         string
	AllowedOrigins []string
	ChallengeTTL   time.Duration
	Production     bool
}

func (config RelyingPartyConfig) Normalize() RelyingPartyConfig {
	config.RPID = strings.ToLower(strings.TrimSuffix(strings.TrimSpace(config.RPID), "."))
	config.RPName = strings.TrimSpace(config.RPName)
	if config.RPName == "" {
		config.RPName = "Praxis Identity"
	}
	if config.ChallengeTTL == 0 {
		config.ChallengeTTL = DefaultChallengeTTL
	}
	normalizedOrigins := make([]string, 0, len(config.AllowedOrigins))
	seen := make(map[string]struct{}, len(config.AllowedOrigins))
	for _, raw := range config.AllowedOrigins {
		origin, ok := normalizeOrigin(raw)
		if !ok {
			normalizedOrigins = append(normalizedOrigins, strings.TrimSpace(raw))
			continue
		}
		if _, exists := seen[origin]; !exists {
			seen[origin] = struct{}{}
			normalizedOrigins = append(normalizedOrigins, origin)
		}
	}
	config.AllowedOrigins = normalizedOrigins
	return config
}

type OriginURL string

func (raw OriginURL) HasValidStructure() (*url.URL, bool) {
	parsed, err := url.Parse(string(raw))
	if err != nil || parsed.Scheme == "" || parsed.Host == "" {
		return nil, false
	}
	if parsed.User != nil || parsed.Path != "" || parsed.RawPath != "" {
		return nil, false
	}
	if parsed.RawQuery != "" || parsed.Fragment != "" {
		return nil, false
	}
	return parsed, true
}

func (raw OriginURL) HasHTTPScheme(parsed *url.URL) bool {
	return parsed != nil && (parsed.Scheme == "https" || parsed.Scheme == "http")
}

func (config RelyingPartyConfig) Validate() error {
	config = config.Normalize()
	if config.RPID == "" || len(config.RPID) > 253 || !hostnamePattern.MatchString(config.RPID) {
		return ErrInvalid
	}
	if !boundedText(config.RPName, 1, 128) {
		return ErrInvalid
	}
	if config.ChallengeTTL <= 0 || config.ChallengeTTL > MaxChallengeTTL {
		return ErrInvalid
	}
	if len(config.AllowedOrigins) == 0 {
		return ErrInvalid
	}
	for _, raw := range config.AllowedOrigins {
		parsed, ok := OriginURL(raw).HasValidStructure()
		if !ok {
			return ErrInvalid
		}
		switch parsed.Scheme {
		case "https":
		case "http":
			if config.Production {
				return ErrOriginMismatch
			}
		default:
			return ErrInvalid
		}
		originHost := strings.ToLower(parsed.Hostname())
		if originHost != config.RPID && !strings.HasSuffix(originHost, "."+config.RPID) {
			return ErrRPIDMismatch
		}
	}
	return nil
}

func (config RelyingPartyConfig) RPIDHash() [32]byte {
	return sha256.Sum256([]byte(strings.ToLower(strings.TrimSuffix(strings.TrimSpace(config.RPID), "."))))
}

func (config RelyingPartyConfig) OriginAllowed(origin string) bool {
	normalized, ok := normalizeOrigin(origin)
	if !ok {
		return false
	}
	for _, allowed := range config.Normalize().AllowedOrigins {
		if allowed == normalized {
			return true
		}
	}
	return false
}

func normalizeOrigin(raw string) (string, bool) {
	raw = strings.TrimSpace(raw)
	if raw == "" || strings.HasSuffix(raw, "/") {
		return "", false
	}
	parsed, ok := OriginURL(raw).HasValidStructure()
	if !ok || !OriginURL(raw).HasHTTPScheme(parsed) {
		return "", false
	}
	return parsed.Scheme + "://" + strings.ToLower(parsed.Host), true
}

func ValidIdentifier(value string) bool {
	return identifierPattern.MatchString(strings.TrimSpace(value))
}

func ValidDigest(value string) bool {
	return digestPattern.MatchString(strings.TrimSpace(value))
}

func ValidLabel(value string) bool {
	return boundedText(strings.TrimSpace(value), 1, 128)
}

func ChallengeDigest(rawChallenge []byte) string {
	digest := sha256.Sum256(append([]byte("praxis-webauthn-challenge-v1\x00"), rawChallenge...))
	return hex.EncodeToString(digest[:])
}

func CredentialIDHash(credentialID []byte) string {
	digest := sha256.Sum256(append([]byte("praxis-webauthn-credential-id-v1\x00"), credentialID...))
	return hex.EncodeToString(digest[:])
}

type ChallengeRecord struct {
	ChallengeID             string
	ChallengeDigest         string
	TenantID                string
	UserID                  string
	Ceremony                CeremonyKind
	Purpose                 CredentialPurpose
	RequireUserVerification bool
	CreatedAt               time.Time
	ExpiresAt               time.Time
	ConsumedAt              time.Time
}

func (record ChallengeRecord) HasValidIdentity() bool {
	return ValidIdentifier(record.ChallengeID) &&
		ValidDigest(record.ChallengeDigest) &&
		ValidIdentifier(record.TenantID)
}

func (record ChallengeRecord) HasValidKinds() bool {
	return record.Ceremony.Valid() && record.Purpose.Valid()
}

func (record ChallengeRecord) HasValidTimestamps() bool {
	return !record.CreatedAt.IsZero() && !record.ExpiresAt.IsZero()
}

func (record ChallengeRecord) HasBoundedLifetime() bool {
	return record.ExpiresAt.After(record.CreatedAt) &&
		record.ExpiresAt.Sub(record.CreatedAt) <= MaxChallengeTTL
}

func (record ChallengeRecord) MatchesRegistrationSubject(tenantID, userID string, purpose CredentialPurpose) bool {
	return record.TenantID == tenantID &&
		record.UserID == userID &&
		record.Purpose == purpose
}

func (record ChallengeRecord) MatchesRegistration(tenantID, userID string, purpose CredentialPurpose, challengeDigest string) bool {
	return record.MatchesRegistrationSubject(tenantID, userID, purpose) &&
		record.ChallengeDigest == challengeDigest
}

func (record ChallengeRecord) MatchesAuthentication(tenantID string, purpose CredentialPurpose, challengeDigest string) bool {
	return record.TenantID == tenantID &&
		record.Purpose == purpose &&
		record.ChallengeDigest == challengeDigest
}

func (record ChallengeRecord) Validate(now time.Time) error {
	if !record.HasValidIdentity() || !record.HasValidKinds() ||
		!record.HasValidTimestamps() || !record.HasBoundedLifetime() {
		return ErrInvalid
	}
	if record.Ceremony == CeremonyRegistration && !ValidIdentifier(record.UserID) {
		return ErrInvalid
	}
	if record.UserID != "" && !ValidIdentifier(record.UserID) {
		return ErrInvalid
	}
	if !record.ConsumedAt.IsZero() {
		return ErrChallengeReplayed
	}
	if !now.IsZero() && !record.ExpiresAt.After(now) {
		return ErrChallengeExpired
	}
	return nil
}

func (ChallengeRecord) String() string   { return "[redacted webauthn challenge]" }
func (ChallengeRecord) GoString() string { return "[redacted webauthn challenge]" }

type Credential struct {
	CredentialIDHash string
	CredentialID     []byte
	TenantID         string
	UserID           string
	Purpose          CredentialPurpose
	Label            string
	Algorithm        COSEAlgorithm
	COSEPublicKey    []byte
	AAGUID           string
	SignCount        uint32
	BackupEligible   bool
	BackupState      bool
	Status           CredentialStatus
	CreatedAt        time.Time
	LastUsedAt       time.Time
	RevokedAt        time.Time
}

func (credential Credential) HasValidIDMaterial() bool {
	return ValidDigest(credential.CredentialIDHash) &&
		len(credential.CredentialID) > 0 &&
		len(credential.CredentialID) <= 1023
}

func (credential Credential) HasValidOwner() bool {
	return ValidIdentifier(credential.TenantID) &&
		ValidIdentifier(credential.UserID) &&
		credential.Purpose.Valid()
}

func (credential Credential) HasValidLabel() bool {
	return ValidLabel(credential.Label)
}

func (credential Credential) HasValidKeyMetadata() bool {
	return credential.HasValidLabel() &&
		credential.Algorithm.Valid() &&
		len(credential.COSEPublicKey) > 0
}

func (credential Credential) HasValidLifecycle() bool {
	return credential.Status.Valid() && !credential.CreatedAt.IsZero()
}

func (credential Credential) Validate() error {
	if !credential.HasValidIDMaterial() || !credential.HasValidOwner() ||
		!credential.HasValidKeyMetadata() || !credential.HasValidLifecycle() {
		return ErrInvalid
	}
	if CredentialIDHash(credential.CredentialID) != credential.CredentialIDHash {
		return ErrInvalid
	}
	return nil
}

func (Credential) String() string   { return "[redacted webauthn credential]" }
func (Credential) GoString() string { return "[redacted webauthn credential]" }

type CredentialSummary struct {
	CredentialID   string
	Label          string
	Purpose        CredentialPurpose
	Algorithm      string
	SignCount      uint32
	BackupEligible bool
	BackupState    bool
	Status         CredentialStatus
	CreatedAt      time.Time
	LastUsedAt     time.Time
}

type AuditEvent struct {
	TenantID         string
	UserID           string
	CredentialIDHash string
	EventType        string
	Outcome          string
	Reason           string
	OccurredAt       time.Time
}

func (event AuditEvent) HasValidOptionalUser() bool {
	return event.UserID == "" || ValidIdentifier(event.UserID)
}

func (event AuditEvent) HasValidOptionalCredentialHash() bool {
	return event.CredentialIDHash == "" || ValidDigest(event.CredentialIDHash)
}

func (event AuditEvent) HasValidTargets() bool {
	return ValidIdentifier(event.TenantID) &&
		event.HasValidOptionalUser() &&
		event.HasValidOptionalCredentialHash()
}

func (event AuditEvent) HasValidType() bool {
	return boundedText(event.EventType, 3, 96)
}

func (event AuditEvent) HasValidReason() bool {
	return boundedText(event.Reason, 1, 128)
}

func (event AuditEvent) HasValidOutcome() bool {
	return (event.Outcome == "succeeded" || event.Outcome == "rejected") && !event.OccurredAt.IsZero()
}

func (event AuditEvent) Validate() error {
	if !event.HasValidTargets() || !event.HasValidType() ||
		!event.HasValidReason() || !event.HasValidOutcome() {
		return ErrInvalid
	}
	return nil
}

func (AuditEvent) String() string   { return "[redacted webauthn audit event]" }
func (AuditEvent) GoString() string { return "[redacted webauthn audit event]" }

type SessionClaims struct {
	Issuer           string
	Subject          string
	Audience         string
	TokenID          string
	TenantID         string
	UserID           string
	CredentialIDHash string
	AssuranceLevel   string
	AuthMethods      []string
	IssuedAt         time.Time
	ExpiresAt        time.Time
}

func (claims SessionClaims) HasValidRouting() bool {
	return strings.TrimSpace(claims.Issuer) != "" &&
		claims.Subject == "user:"+claims.UserID &&
		claims.Audience == SessionAudience
}

func (claims SessionClaims) HasValidIdentity() bool {
	return ValidIdentifier(claims.TokenID) &&
		ValidIdentifier(claims.TenantID) &&
		ValidIdentifier(claims.UserID)
}

func (claims SessionClaims) HasValidCredentialAndAssurance() bool {
	return ValidDigest(claims.CredentialIDHash) &&
		claims.AssuranceLevel == AssuranceLevelPhishingResistant
}

func (claims SessionClaims) HasWebAuthnAuthMethod() bool {
	return len(claims.AuthMethods) == 1 && claims.AuthMethods[0] == "webauthn"
}

func (claims SessionClaims) HasValidLifetime() bool {
	return !claims.IssuedAt.IsZero() &&
		claims.ExpiresAt.After(claims.IssuedAt) &&
		claims.ExpiresAt.Sub(claims.IssuedAt) <= MaxSessionTTL
}

func (claims SessionClaims) Validate(now time.Time) error {
	if !claims.HasValidRouting() || !claims.HasValidIdentity() ||
		!claims.HasValidCredentialAndAssurance() || !claims.HasWebAuthnAuthMethod() ||
		!claims.HasValidLifetime() {
		return ErrInvalid
	}
	if !now.IsZero() && !now.Before(claims.ExpiresAt) {
		return ErrUnauthorized
	}
	return nil
}

func (SessionClaims) String() string   { return "[redacted webauthn session claims]" }
func (SessionClaims) GoString() string { return "[redacted webauthn session claims]" }

func FormatAAGUID(raw [16]byte) string {
	return hex.EncodeToString(raw[0:4]) + "-" +
		hex.EncodeToString(raw[4:6]) + "-" +
		hex.EncodeToString(raw[6:8]) + "-" +
		hex.EncodeToString(raw[8:10]) + "-" +
		hex.EncodeToString(raw[10:16])
}

func boundedText(value string, minimum, maximum int) bool {
	return len(value) >= minimum && len(value) <= maximum && !strings.ContainsAny(value, "\x00\r\n<>")
}
