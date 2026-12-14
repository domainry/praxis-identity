package breakglass

import (
	"crypto/sha256"
	"encoding/base64"
	"encoding/hex"
	"encoding/json"
	"errors"
	"regexp"
	"slices"
	"strings"
	"time"
)

const (
	Ed25519PublicKeySize = 32
	Ed25519SignatureSize = 64

	MaxSessionTTL       = 15 * time.Minute
	DefaultSessionTTL   = 10 * time.Minute
	MaxChallengeTTL     = 5 * time.Minute
	DefaultChallengeTTL = 5 * time.Minute
	MinChallengeBytes   = 32
	MinReasonLength     = 12
	MaxReasonLength     = 512

	SessionAssuranceLevel = "identity.break_glass"
	SessionAudience       = "praxis-identity:break-glass"
	SessionTokenType      = "praxis-break-glass+jwt"

	CapabilitySSORepair       = "identity.break_glass.sso_repair"
	CapabilityAdminRestore    = "identity.break_glass.admin_restore"
	CapabilitySessionRevoke   = "identity.break_glass.session_revoke"
	CapabilityFactorRevoke    = "identity.break_glass.factor_revoke"
	CapabilitySecurityInspect = "identity.break_glass.security_inspect"
)

var GenesisAuditHash = strings.Repeat("0", 64)

var (
	ErrInvalid                    = errors.New("break-glass input is invalid")
	ErrUnauthorized               = errors.New("break-glass authentication failed")
	ErrForbidden                  = errors.New("break-glass operation is forbidden")
	ErrNotFound                   = errors.New("break-glass resource does not exist")
	ErrConflict                   = errors.New("break-glass resource conflicts with existing state")
	ErrChallengeExpired           = errors.New("break-glass challenge has expired")
	ErrChallengeReplayed          = errors.New("break-glass challenge has already been consumed")
	ErrSessionExpired             = errors.New("break-glass session has expired")
	ErrSessionRevoked             = errors.New("break-glass session has been revoked")
	ErrNotRefreshable             = errors.New("break-glass sessions cannot be refreshed")
	ErrReasonRequired             = errors.New("break-glass operation requires an explicit incident reason")
	ErrStrongAuthRequired         = errors.New("break-glass login requires independent strong authentication")
	ErrProductionPolicyViolation  = errors.New("production startup rejected default account, default password, or forbidden break-glass setting")
	ErrAuditChainTampered         = errors.New("break-glass tamper-evident audit chain verification failed")
	ErrMandatoryObservabilityFail = errors.New("break-glass mandatory audit or security alert delivery failed")
	ErrUnavailable                = errors.New("break-glass persistence is unavailable")

	identifierPattern = regexp.MustCompile(`^[A-Za-z0-9][A-Za-z0-9._:-]{0,190}$`)
	digestPattern     = regexp.MustCompile(`^[a-f0-9]{64}$`)
	emailPattern      = regexp.MustCompile(`^[^@\s<>]{1,64}@[^@\s<>]{1,190}\.[^@\s<>]{2,63}$`)
)

func EmergencyCapabilities() []string {
	return []string{
		CapabilityAdminRestore,
		CapabilityFactorRevoke,
		CapabilitySSORepair,
		CapabilitySecurityInspect,
		CapabilitySessionRevoke,
	}
}

func ValidEmergencyCapability(capability string) bool {
	return slices.Contains(EmergencyCapabilities(), strings.TrimSpace(capability))
}

type AuthMethod string

const (
	AuthMethodWebAuthn         AuthMethod = "webauthn"
	AuthMethodTOTP             AuthMethod = "totp"
	AuthMethodSignedCredential AuthMethod = "signed_break_glass_credential"
)

func (method AuthMethod) Valid() bool {
	return method == AuthMethodWebAuthn || method == AuthMethodTOTP || method == AuthMethodSignedCredential
}

type AccountStatus string

const (
	AccountActive  AccountStatus = "active"
	AccountRevoked AccountStatus = "revoked"
)

func (status AccountStatus) Valid() bool {
	return status == AccountActive || status == AccountRevoked
}

type AuditEventType string

const (
	EventAccountRegistered        AuditEventType = "break_glass.account_registered"
	EventAccountRevoked           AuditEventType = "break_glass.account_revoked"
	EventLoginChallengeStarted    AuditEventType = "break_glass.login_challenge_started"
	EventLoginSucceeded           AuditEventType = "break_glass.login_succeeded"
	EventLoginRejected            AuditEventType = "break_glass.login_rejected"
	EventSessionUsed              AuditEventType = "break_glass.session_used"
	EventSessionRefreshRejected   AuditEventType = "break_glass.session_refresh_rejected"
	EventSessionRevoked           AuditEventType = "break_glass.session_revoked"
	EventSessionExpiredRejected   AuditEventType = "break_glass.session_expired_rejected"
	EventProductionPolicyRejected AuditEventType = "break_glass.production_policy_violation"
)

func (eventType AuditEventType) Valid() bool {
	switch eventType {
	case EventAccountRegistered,
		EventAccountRevoked,
		EventLoginChallengeStarted,
		EventLoginSucceeded,
		EventLoginRejected,
		EventSessionUsed,
		EventSessionRefreshRejected,
		EventSessionRevoked,
		EventSessionExpiredRejected,
		EventProductionPolicyRejected:
		return true
	default:
		return false
	}
}

type Account struct {
	ID               string
	TenantID         string
	CustodianName    string
	CustodianEmail   string
	Status           AccountStatus
	Ed25519PublicKey []byte
	TOTPSecret       string
	TOTPLastStep     int64
	WebAuthnEnabled  bool
	CreatedAt        time.Time
	LastUsedAt       time.Time
	RevokedAt        time.Time
}

func (account Account) HasValidIdentity() bool {
	return ValidIdentifier(account.ID) && ValidIdentifier(account.TenantID)
}

func (account Account) HasValidCustodianName() bool {
	return boundedText(account.CustodianName, 2, 128)
}

func (account Account) HasValidCustodian() bool {
	return account.HasValidCustodianName() && ValidCustodianEmail(account.CustodianEmail)
}

func (account Account) HasValidLifecycle() bool {
	return account.Status.Valid() && !account.CreatedAt.IsZero()
}

func (account Account) HasValidMetadata() bool {
	return account.HasValidIdentity() && account.HasValidCustodian() && account.HasValidLifecycle()
}

func (account Account) UsesDefaultIdentifier() bool {
	return IsDefaultAccountIdentifier(account.ID) || IsDefaultAccountIdentifier(account.CustodianEmail)
}

func (account Account) HasEd25519Key() bool {
	return len(account.Ed25519PublicKey) == Ed25519PublicKeySize
}

func (account Account) HasValidEd25519Key() bool {
	return len(account.Ed25519PublicKey) == 0 || account.HasEd25519Key()
}

func (account Account) HasTOTP() bool {
	return strings.TrimSpace(account.TOTPSecret) != ""
}

func (account Account) HasStrongAuthFactor() bool {
	return account.WebAuthnEnabled || account.HasEd25519Key() || account.HasTOTP()
}

func (account Account) IsActive() bool {
	return account.Status == AccountActive
}

func (account Account) Validate() error {
	if !account.HasValidMetadata() {
		return ErrInvalid
	}
	if account.UsesDefaultIdentifier() {
		return ErrProductionPolicyViolation
	}
	if !account.HasValidEd25519Key() {
		return ErrInvalid
	}
	if !account.HasStrongAuthFactor() {
		return ErrStrongAuthRequired
	}
	return nil
}

func (Account) String() string   { return "[redacted break-glass account]" }
func (Account) GoString() string { return "[redacted break-glass account]" }

type ChallengeRecord struct {
	ChallengeID     string
	ChallengeDigest string
	TenantID        string
	AccountID       string
	AuthMethod      AuthMethod
	CreatedAt       time.Time
	ExpiresAt       time.Time
	ConsumedAt      time.Time
}

func (record ChallengeRecord) HasValidIdentity() bool {
	return ValidIdentifier(record.ChallengeID) && ValidDigest(record.ChallengeDigest)
}

func (record ChallengeRecord) HasValidSubject() bool {
	return ValidIdentifier(record.TenantID) && ValidIdentifier(record.AccountID) && record.AuthMethod.Valid()
}

func (record ChallengeRecord) HasTimestamps() bool {
	return !record.CreatedAt.IsZero() && !record.ExpiresAt.IsZero()
}

func (record ChallengeRecord) HasBoundedLifetime() bool {
	return record.ExpiresAt.After(record.CreatedAt) && record.ExpiresAt.Sub(record.CreatedAt) <= MaxChallengeTTL
}

func (record ChallengeRecord) HasValidLifetime() bool {
	return record.HasTimestamps() && record.HasBoundedLifetime()
}

func (record ChallengeRecord) MatchesLoginAttempt(accountID string, authMethod AuthMethod, rawChallenge []byte) bool {
	return record.AccountID == accountID && record.AuthMethod == authMethod && record.ChallengeDigest == ChallengeDigest(rawChallenge)
}

func (record ChallengeRecord) Validate(now time.Time) error {
	if !record.HasValidIdentity() || !record.HasValidSubject() || !record.HasValidLifetime() {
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

func (ChallengeRecord) String() string   { return "[redacted break-glass challenge]" }
func (ChallengeRecord) GoString() string { return "[redacted break-glass challenge]" }

type Session struct {
	SessionID     string
	TokenIDHash   string
	TenantID      string
	AccountID     string
	CustodianName string
	AuthMethod    AuthMethod
	CredentialID  string
	Reason        string
	Capabilities  []string
	Refreshable   bool
	IssuedAt      time.Time
	ExpiresAt     time.Time
	RevokedAt     time.Time
	UseCount      int64
	LastUsedAt    time.Time
}

func (session Session) HasValidIdentity() bool {
	return ValidIdentifier(session.SessionID) && ValidDigest(session.TokenIDHash)
}

func (session Session) HasValidSubject() bool {
	return ValidIdentifier(session.TenantID) && ValidIdentifier(session.AccountID)
}

func (session Session) HasValidReason() bool {
	return ValidEmergencyReason(session.Reason)
}

func (session Session) HasValidAuthentication() bool {
	return session.AuthMethod.Valid() && session.HasValidReason()
}

func (session Session) HasTimestamps() bool {
	return !session.IssuedAt.IsZero() && !session.ExpiresAt.IsZero()
}

func (session Session) HasBoundedLifetime() bool {
	return session.ExpiresAt.After(session.IssuedAt) && session.ExpiresAt.Sub(session.IssuedAt) <= MaxSessionTTL
}

func (session Session) HasValidLifetime() bool {
	return session.HasTimestamps() && session.HasBoundedLifetime()
}

func (session Session) HasValidEnvelope() bool {
	return session.HasValidIdentity() && session.HasValidSubject() && session.HasValidAuthentication() && session.HasValidLifetime()
}

func (session Session) Validate(now time.Time) error {
	if !session.HasValidEnvelope() {
		return ErrInvalid
	}
	if session.Refreshable {
		return ErrNotRefreshable
	}
	if len(session.Capabilities) == 0 {
		return ErrInvalid
	}
	for _, capName := range session.Capabilities {
		if !ValidEmergencyCapability(capName) {
			return ErrInvalid
		}
	}
	if !session.RevokedAt.IsZero() {
		return ErrSessionRevoked
	}
	if !now.IsZero() && !now.Before(session.ExpiresAt) {
		return ErrSessionExpired
	}
	return nil
}

func (Session) String() string   { return "[redacted break-glass session]" }
func (Session) GoString() string { return "[redacted break-glass session]" }

type SessionClaims struct {
	Issuer         string
	Subject        string
	Audience       string
	TokenID        string
	SessionID      string
	TenantID       string
	AccountID      string
	AuthMethod     AuthMethod
	AssuranceLevel string
	Capabilities   []string
	Refreshable    bool
	IssuedAt       time.Time
	ExpiresAt      time.Time
}

func (claims SessionClaims) HasValidIssuerAndAudience() bool {
	return strings.TrimSpace(claims.Issuer) != "" && claims.Subject == "break-glass:"+claims.AccountID && claims.Audience == SessionAudience
}

func (claims SessionClaims) HasValidIdentifiers() bool {
	return ValidIdentifier(claims.TokenID) && ValidIdentifier(claims.SessionID) && ValidIdentifier(claims.TenantID)
}

func (claims SessionClaims) HasValidPrincipal() bool {
	return ValidIdentifier(claims.AccountID) && claims.AuthMethod.Valid() && claims.AssuranceLevel == SessionAssuranceLevel
}

func (claims SessionClaims) HasValidLifetime() bool {
	return !claims.IssuedAt.IsZero() && claims.ExpiresAt.After(claims.IssuedAt) && claims.ExpiresAt.Sub(claims.IssuedAt) <= MaxSessionTTL
}

func (claims SessionClaims) HasValidEnvelope() bool {
	return claims.HasValidIssuerAndAudience() && claims.HasValidIdentifiers() && claims.HasValidPrincipal() && claims.HasValidLifetime()
}

func (claims SessionClaims) AllowsCapability(required string) bool {
	return slices.Contains(claims.Capabilities, required)
}

func (claims SessionClaims) Validate(now time.Time) error {
	if !claims.HasValidEnvelope() {
		return ErrInvalid
	}
	if claims.Refreshable {
		return ErrNotRefreshable
	}
	if len(claims.Capabilities) == 0 {
		return ErrInvalid
	}
	for _, capName := range claims.Capabilities {
		if !ValidEmergencyCapability(capName) {
			return ErrInvalid
		}
	}
	if !now.IsZero() && !now.Before(claims.ExpiresAt) {
		return ErrSessionExpired
	}
	return nil
}

func (SessionClaims) String() string   { return "[redacted break-glass session claims]" }
func (SessionClaims) GoString() string { return "[redacted break-glass session claims]" }

type AuditEvent struct {
	Sequence      int64
	EventID       string
	TenantID      string
	AccountID     string
	SessionID     string
	EventType     AuditEventType
	Outcome       string
	Severity      string
	AuthMethod    string
	Action        string
	ReasonDigest  string
	ReasonSummary string
	OccurredAt    time.Time
	PrevHash      string
	EventHash     string
}

func (event AuditEvent) ComputeHash() (string, error) {
	if !ValidDigest(event.PrevHash) {
		return "", ErrInvalid
	}
	payload, err := json.Marshal(struct {
		Version       string `json:"v"`
		EventID       string `json:"event_id"`
		TenantID      string `json:"tenant_id"`
		AccountID     string `json:"account_id"`
		SessionID     string `json:"session_id"`
		EventType     string `json:"event_type"`
		Outcome       string `json:"outcome"`
		Severity      string `json:"severity"`
		AuthMethod    string `json:"auth_method"`
		Action        string `json:"action"`
		ReasonDigest  string `json:"reason_digest"`
		ReasonSummary string `json:"reason_summary"`
		OccurredAtMs  int64  `json:"occurred_at_ms"`
		PrevHash      string `json:"prev_hash"`
	}{
		Version:       "praxis-break-glass-audit-v1",
		EventID:       event.EventID,
		TenantID:      event.TenantID,
		AccountID:     event.AccountID,
		SessionID:     event.SessionID,
		EventType:     string(event.EventType),
		Outcome:       event.Outcome,
		Severity:      event.Severity,
		AuthMethod:    event.AuthMethod,
		Action:        event.Action,
		ReasonDigest:  event.ReasonDigest,
		ReasonSummary: event.ReasonSummary,
		OccurredAtMs:  event.OccurredAt.UTC().UnixMilli(),
		PrevHash:      event.PrevHash,
	})
	if err != nil {
		return "", err
	}
	digest := sha256.Sum256(payload)
	return hex.EncodeToString(digest[:]), nil
}

func (event AuditEvent) HasValidScope() bool {
	return ValidIdentifier(event.EventID) && ValidIdentifier(event.TenantID)
}

func (event AuditEvent) HasValidOptionalAccount() bool {
	return event.AccountID == "" || ValidIdentifier(event.AccountID)
}

func (event AuditEvent) HasValidOptionalSession() bool {
	return event.SessionID == "" || ValidIdentifier(event.SessionID)
}

func (event AuditEvent) HasValidOptionalReferences() bool {
	return event.HasValidOptionalAccount() && event.HasValidOptionalSession()
}

func (event AuditEvent) HasValidOutcome() bool {
	return event.Outcome == "succeeded" || event.Outcome == "rejected" || event.Outcome == "alert"
}

func (event AuditEvent) HasValidSeverity() bool {
	return event.Severity == "critical" || event.Severity == "high"
}

func (event AuditEvent) HasValidClassification() bool {
	return event.EventType.Valid() && event.HasValidOutcome() && event.HasValidSeverity()
}

func (event AuditEvent) HasValidAction() bool {
	return boundedText(event.Action, 1, 128)
}

func (event AuditEvent) HasValidReasonDigest() bool {
	return event.ReasonDigest == "" || ValidDigest(event.ReasonDigest)
}

func (event AuditEvent) HasValidReasonSummary() bool {
	return boundedText(event.ReasonSummary, 0, MaxReasonLength)
}

func (event AuditEvent) HasValidReasonFields() bool {
	return event.HasValidReasonDigest() && event.HasValidReasonSummary()
}

func (event AuditEvent) HasValidChainLinks() bool {
	return !event.OccurredAt.IsZero() && ValidDigest(event.PrevHash) && ValidDigest(event.EventHash)
}

func (event AuditEvent) HasValidMetadata() bool {
	return event.HasValidScope() && event.HasValidOptionalReferences() && event.HasValidClassification()
}

func (event AuditEvent) HasValidPayload() bool {
	return event.HasValidAction() && event.HasValidReasonFields() && event.HasValidChainLinks()
}

func (event AuditEvent) Validate() error {
	if !event.HasValidMetadata() || !event.HasValidPayload() {
		return ErrInvalid
	}
	expected, err := event.ComputeHash()
	if err != nil || expected != event.EventHash {
		return ErrAuditChainTampered
	}
	return nil
}

func VerifyAuditChain(events []AuditEvent) error {
	prev := GenesisAuditHash
	for index, event := range events {
		if index == 0 && event.PrevHash != GenesisAuditHash {
			return ErrAuditChainTampered
		}
		if index > 0 && event.PrevHash != prev {
			return ErrAuditChainTampered
		}
		if err := event.Validate(); err != nil {
			return ErrAuditChainTampered
		}
		prev = event.EventHash
	}
	return nil
}

func (AuditEvent) String() string   { return "[redacted break-glass audit event]" }
func (AuditEvent) GoString() string { return "[redacted break-glass audit event]" }

type SecurityAlert struct {
	AlertID    string
	EventID    string
	EventHash  string
	TenantID   string
	AccountID  string
	SessionID  string
	EventType  AuditEventType
	Severity   string
	Summary    string
	OccurredAt time.Time
}

func (alert SecurityAlert) HasValidIdentifiers() bool {
	return ValidIdentifier(alert.AlertID) && ValidIdentifier(alert.EventID) && ValidDigest(alert.EventHash)
}

func (alert SecurityAlert) HasValidOptionalAccount() bool {
	return alert.AccountID == "" || ValidIdentifier(alert.AccountID)
}

func (alert SecurityAlert) HasValidOptionalSession() bool {
	return alert.SessionID == "" || ValidIdentifier(alert.SessionID)
}

func (alert SecurityAlert) HasValidScope() bool {
	return ValidIdentifier(alert.TenantID) && alert.HasValidOptionalAccount() && alert.HasValidOptionalSession()
}

func (alert SecurityAlert) HasValidEventMetadata() bool {
	return alert.EventType.Valid() && alert.Severity == "critical" && !alert.OccurredAt.IsZero()
}

func (alert SecurityAlert) HasValidSummary() bool {
	return boundedText(alert.Summary, 4, 256)
}

func (alert SecurityAlert) Validate() error {
	if !alert.HasValidIdentifiers() || !alert.HasValidScope() || !alert.HasValidEventMetadata() || !alert.HasValidSummary() {
		return ErrInvalid
	}
	return nil
}

type AccountSummary struct {
	AccountID       string
	TenantID        string
	CustodianName   string
	CustodianEmail  string
	Status          AccountStatus
	HasEd25519Key   bool
	HasTOTP         bool
	WebAuthnEnabled bool
	AuditEventHash  string
	AlertID         string
	CreatedAt       time.Time
}

type BeginChallengeOutput struct {
	ChallengeID        string
	Challenge          string
	AuthMethod         AuthMethod
	RPID               string
	AllowCredentialIDs []string
	ExpiresAt          time.Time
	AuditEventHash     string
	AlertID            string
}

func (BeginChallengeOutput) String() string   { return "[redacted break-glass challenge output]" }
func (BeginChallengeOutput) GoString() string { return "[redacted break-glass challenge output]" }

type WebAuthnProof struct {
	CredentialID      []byte
	ClientDataJSON    []byte
	AuthenticatorData []byte
	Signature         []byte
}

type LoginOutput struct {
	SessionID      string
	TenantID       string
	AccountID      string
	CustodianName  string
	AccessToken    string
	TokenType      string
	Refreshable    bool
	AuthMethod     AuthMethod
	AssuranceLevel string
	Capabilities   []string
	IssuedAt       time.Time
	ExpiresAt      time.Time
	AuditEventHash string
	AlertID        string
}

func (LoginOutput) String() string   { return "[redacted break-glass login output]" }
func (LoginOutput) GoString() string { return "[redacted break-glass login output]" }

type SessionUseOutput struct {
	Session        Session
	AuditEventHash string
	AlertID        string
}

type AuditReport struct {
	ChainValid bool
	Events     []AuditEvent
}

type AccountScope struct {
	TenantID  string
	AccountID string
}

func (scope AccountScope) Valid() bool {
	return ValidIdentifier(scope.TenantID) && ValidIdentifier(scope.AccountID)
}

func SignedBreakGlassPayload(tenantID, accountID string, rawChallenge []byte, reason string) []byte {
	return []byte("praxis-break-glass-auth-v1\x00" +
		strings.TrimSpace(tenantID) + "\x00" +
		strings.TrimSpace(accountID) + "\x00" +
		base64.RawURLEncoding.EncodeToString(rawChallenge) + "\x00" +
		ReasonDigest(reason))
}

func IsBreakGlassToken(token string) bool {
	parts := strings.Split(strings.TrimSpace(token), ".")
	if len(parts) != 3 {
		return false
	}
	headerJSON, err := base64.RawURLEncoding.DecodeString(parts[0])
	if err != nil {
		return false
	}
	var header struct {
		Type string `json:"typ"`
	}
	return json.Unmarshal(headerJSON, &header) == nil && header.Type == SessionTokenType
}

func ExtractUnverifiedTokenHints(token string) (tenantID, accountID, sessionID string) {
	parts := strings.Split(strings.TrimSpace(token), ".")
	if len(parts) != 3 {
		return "", "", ""
	}
	payloadJSON, err := base64.RawURLEncoding.DecodeString(parts[1])
	if err != nil {
		return "", "", ""
	}
	var hints struct {
		TenantID  string `json:"tenant_id"`
		AccountID string `json:"account_id"`
		SessionID string `json:"sid"`
	}
	if json.Unmarshal(payloadJSON, &hints) != nil {
		return "", "", ""
	}
	return strings.TrimSpace(hints.TenantID), strings.TrimSpace(hints.AccountID), strings.TrimSpace(hints.SessionID)
}

func ChallengeDigest(rawChallenge []byte) string {
	digest := sha256.Sum256(append([]byte("praxis-break-glass-challenge-v1\x00"), rawChallenge...))
	return hex.EncodeToString(digest[:])
}

func TokenIDHash(tokenID string) string {
	digest := sha256.Sum256([]byte("praxis-break-glass-token-id-v1\x00" + strings.TrimSpace(tokenID)))
	return hex.EncodeToString(digest[:])
}

func ReasonDigest(reason string) string {
	digest := sha256.Sum256([]byte("praxis-break-glass-reason-v1\x00" + strings.TrimSpace(reason)))
	return hex.EncodeToString(digest[:])
}

func ValidIdentifier(value string) bool {
	return identifierPattern.MatchString(strings.TrimSpace(value))
}

func ValidDigest(value string) bool {
	return digestPattern.MatchString(strings.TrimSpace(value))
}

func ValidCustodianEmail(value string) bool {
	value = strings.ToLower(strings.TrimSpace(value))
	return emailPattern.MatchString(value) && !IsDefaultAccountIdentifier(value)
}

func ValidEmergencyReason(value string) bool {
	value = strings.TrimSpace(value)
	return boundedText(value, MinReasonLength, MaxReasonLength)
}

func boundedText(value string, minimum, maximum int) bool {
	return len(value) >= minimum && len(value) <= maximum && !strings.ContainsAny(value, "\x00\r\n<>")
}
