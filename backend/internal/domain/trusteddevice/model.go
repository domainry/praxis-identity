package trusteddevice

import (
	"crypto/sha256"
	"encoding/base64"
	"encoding/hex"
	"encoding/json"
	"errors"
	"regexp"
	"strings"
	"time"
)

const (
	TrustedApprovalContext = "praxis-trusted-approval-v2"
	MaximumApprovalTTL     = 2 * time.Minute
	MaximumClockSkew       = 30 * time.Second
	MaximumAssuranceTTL    = 10 * time.Minute
	PublicKeySize          = 32
	SignatureSize          = 64
)

var (
	ErrInvalid   = errors.New("trusted device input is invalid")
	ErrForbidden = errors.New("trusted device operation is forbidden")
	ErrConflict  = errors.New("trusted device operation conflicts with existing state")
	ErrNotFound  = errors.New("trusted device does not exist")

	identifierPattern = regexp.MustCompile(`^[A-Za-z0-9][A-Za-z0-9._:-]{0,190}$`)
	digestPattern     = regexp.MustCompile(`^[a-f0-9]{64}$`)
)

type Trust string

const (
	TrustTrusted Trust = "trusted"
	TrustRevoked Trust = "revoked"
)

type Principal struct {
	TenantID              string
	UserID                string
	AuthorizationRevision string
}

type ActionAssuranceProof struct {
	ReceiptDigest string
	ExpiresAt     time.Time
}

func (value ActionAssuranceProof) IsActiveAt(now time.Time) bool {
	return !value.ExpiresAt.IsZero() &&
		value.ExpiresAt.After(now) &&
		!value.ExpiresAt.After(now.Add(MaximumAssuranceTTL))
}

func (value ActionAssuranceProof) Validate(now time.Time) error {
	now = now.UTC()
	if !digestPattern.MatchString(value.ReceiptDigest) || !value.IsActiveAt(now) {
		return ErrInvalid
	}
	return nil
}

type RegistrationCredentials struct {
	AccessToken      string
	AssuranceReceipt string
	PublicKey        []byte
}

func (value RegistrationCredentials) Valid() bool {
	return strings.TrimSpace(value.AccessToken) != "" &&
		strings.TrimSpace(value.AssuranceReceipt) != "" &&
		len(value.PublicKey) == PublicKeySize
}

type RevocationCredentials struct {
	AccessToken      string
	AssuranceReceipt string
	DeviceID         string
	ExpectedVersion  uint64
}

func (value RevocationCredentials) HasAssuranceTokens() bool {
	return strings.TrimSpace(value.AccessToken) != "" &&
		strings.TrimSpace(value.AssuranceReceipt) != ""
}

func (value RevocationCredentials) HasRevocationTarget() bool {
	return strings.TrimSpace(value.DeviceID) != "" && value.ExpectedVersion != 0
}

func (value RevocationCredentials) Valid() bool {
	return value.HasAssuranceTokens() && value.HasRevocationTarget()
}

type PlatformName string

func (value PlatformName) HasValidLength() bool {
	return len(value) >= 2 && len(value) <= 64
}

func (value PlatformName) HasSafeCharacters() bool {
	return string(value) == strings.TrimSpace(string(value)) &&
		!strings.ContainsAny(string(value), "\x00\r\n<>")
}

func (value PlatformName) Valid() bool {
	return value.HasValidLength() && value.HasSafeCharacters()
}

type KeyFingerprint string

func (value KeyFingerprint) Valid() bool {
	decoded, err := base64.RawURLEncoding.DecodeString(string(value))
	return err == nil && len(decoded) == sha256.Size && base64.RawURLEncoding.EncodeToString(decoded) == string(value)
}

type actionDigestTarget struct {
	Operation       string
	Target          string
	Fingerprint     string
	ExpectedVersion uint64
}

func (value actionDigestTarget) IsRegistration() bool {
	return value.Operation == "register" &&
		PlatformName(value.Target).Valid() &&
		KeyFingerprint(value.Fingerprint).Valid() &&
		value.ExpectedVersion == 0
}

func (value actionDigestTarget) HasRevocationTarget() bool {
	return validIdentifier(value.Target) &&
		value.Fingerprint == "" &&
		value.ExpectedVersion > 0
}

func (value actionDigestTarget) IsRevocation() bool {
	return value.Operation == "revoke" && value.HasRevocationTarget()
}

func (value actionDigestTarget) Valid() bool {
	return value.IsRegistration() || value.IsRevocation()
}

func RegistrationActionDigest(principal Principal, platform, keyFingerprint string) (string, error) {
	return actionDigest("register", principal, platform, keyFingerprint, 0)
}

func RevocationActionDigest(principal Principal, deviceID string, expectedVersion uint64) (string, error) {
	return actionDigest("revoke", principal, deviceID, "", expectedVersion)
}

func actionDigest(operation string, principal Principal, target, fingerprint string, expectedVersion uint64) (string, error) {
	candidate := actionDigestTarget{
		Operation: operation, Target: target, Fingerprint: fingerprint, ExpectedVersion: expectedVersion,
	}
	if principal.Validate() != nil || !candidate.Valid() {
		return "", ErrInvalid
	}
	payload, err := json.Marshal(struct {
		Context         string `json:"context"`
		Operation       string `json:"operation"`
		TenantID        string `json:"tenantId"`
		UserID          string `json:"userId"`
		Target          string `json:"target"`
		Fingerprint     string `json:"fingerprint"`
		ExpectedVersion uint64 `json:"expectedVersion"`
	}{
		Context: "praxis-trusted-device-management-v1", Operation: operation,
		TenantID: principal.TenantID, UserID: principal.UserID, Target: target,
		Fingerprint: fingerprint, ExpectedVersion: expectedVersion,
	})
	if err != nil {
		return "", err
	}
	digest := sha256.Sum256(payload)
	return hex.EncodeToString(digest[:]), nil
}

func (value Principal) Validate() error {
	if !validIdentifier(value.TenantID) || !validIdentifier(value.UserID) || !validIdentifier(value.AuthorizationRevision) {
		return ErrInvalid
	}
	return nil
}

type Device struct {
	DeviceID              string
	TenantID              string
	UserID                string
	Platform              string
	PublicKey             []byte
	KeyFingerprint        string
	Trust                 Trust
	AuthorizationRevision string
	CreatedAt             time.Time
	TrustedAt             time.Time
	RevokedAt             time.Time
	Version               uint64
}

func NewDevice(deviceID string, principal Principal, platform string, publicKey []byte, now time.Time) (Device, error) {
	platform = strings.TrimSpace(platform)
	now = now.UTC()
	if !validIdentifier(deviceID) || principal.Validate() != nil || !PlatformName(platform).Valid() {
		return Device{}, ErrInvalid
	}
	if len(publicKey) != PublicKeySize || now.IsZero() {
		return Device{}, ErrInvalid
	}
	key := append([]byte(nil), publicKey...)
	device := Device{
		DeviceID: deviceID, TenantID: principal.TenantID, UserID: principal.UserID, Platform: platform,
		PublicKey: key, KeyFingerprint: PublicKeyFingerprint(key), Trust: TrustTrusted,
		AuthorizationRevision: principal.AuthorizationRevision, CreatedAt: now, TrustedAt: now, Version: 1,
	}
	if device.Validate() != nil {
		return Device{}, ErrInvalid
	}
	return device, nil
}

func (value Device) HasValidOwnership() bool {
	return validIdentifier(value.DeviceID) &&
		validIdentifier(value.TenantID) &&
		validIdentifier(value.UserID)
}

func (value Device) HasValidKeyMaterial() bool {
	return validIdentifier(value.AuthorizationRevision) &&
		len(value.PublicKey) == PublicKeySize &&
		value.KeyFingerprint == PublicKeyFingerprint(value.PublicKey)
}

func (value Device) HasValidTimestamps() bool {
	return !value.CreatedAt.IsZero() &&
		!value.TrustedAt.IsZero() &&
		!value.TrustedAt.Before(value.CreatedAt)
}

func (value Device) IsTrustedStateValid() bool {
	return value.Trust == TrustTrusted && value.RevokedAt.IsZero()
}

func (value Device) IsRevokedStateValid() bool {
	return value.Trust == TrustRevoked &&
		!value.RevokedAt.IsZero() &&
		!value.RevokedAt.Before(value.TrustedAt)
}

func (value Device) HasConsistentTrustState() bool {
	return value.IsTrustedStateValid() || value.IsRevokedStateValid()
}

func (value Device) Validate() error {
	if !value.HasValidOwnership() || !PlatformName(value.Platform).Valid() || !value.HasValidKeyMaterial() {
		return ErrInvalid
	}
	if value.Version == 0 || !value.HasValidTimestamps() || !value.HasConsistentTrustState() {
		return ErrInvalid
	}
	return nil
}

func (value Device) IsOwnedBy(principal Principal) bool {
	return value.Trust == TrustTrusted &&
		value.TenantID == principal.TenantID &&
		value.UserID == principal.UserID
}

func (value Device) MatchesSignedApproval(principal Principal, signed SignedApproval) bool {
	return value.IsOwnedBy(principal) &&
		value.DeviceID == signed.DeviceID &&
		value.KeyFingerprint == signed.KeyFingerprint
}

type ApprovalDecision string

const (
	DecisionApprove ApprovalDecision = "approve"
	DecisionDeny    ApprovalDecision = "deny"
)

type ApprovalChallenge struct {
	ChallengeID       string           `json:"challengeId"`
	ApprovalID        string           `json:"approvalId"`
	ExpectedVersion   uint64           `json:"expectedVersion"`
	WorkspaceID       string           `json:"workspaceId"`
	RunID             string           `json:"runId"`
	ToolRequestDigest string           `json:"toolRequestDigest"`
	PolicyRevision    string           `json:"policyRevision"`
	Decision          ApprovalDecision `json:"decision"`
	IssuedAt          time.Time        `json:"-"`
	ExpiresAt         time.Time        `json:"-"`
}

type approvalChallengeWire struct {
	ChallengeID       string           `json:"challengeId"`
	ApprovalID        string           `json:"approvalId"`
	ExpectedVersion   uint64           `json:"expectedVersion"`
	WorkspaceID       string           `json:"workspaceId"`
	RunID             string           `json:"runId"`
	ToolRequestDigest string           `json:"toolRequestDigest"`
	PolicyRevision    string           `json:"policyRevision"`
	Decision          ApprovalDecision `json:"decision"`
	IssuedAt          int64            `json:"issuedAt"`
	ExpiresAt         int64            `json:"expiresAt"`
}

func (value ApprovalChallenge) HasValidIdentifiers() bool {
	return validIdentifier(value.ChallengeID) &&
		validIdentifier(value.ApprovalID) &&
		validIdentifier(value.WorkspaceID)
}

func (value ApprovalChallenge) HasValidExecutionScope() bool {
	return validIdentifier(value.RunID) &&
		validIdentifier(value.PolicyRevision) &&
		digestPattern.MatchString(value.ToolRequestDigest)
}

func (value ApprovalChallenge) HasValidDecision() bool {
	return value.Decision == DecisionApprove || value.Decision == DecisionDeny
}

func (value ApprovalChallenge) HasValidLifespan() bool {
	return !value.IssuedAt.IsZero() &&
		!value.ExpiresAt.IsZero() &&
		value.ExpiresAt.After(value.IssuedAt)
}

func (value ApprovalChallenge) IsActiveAt(now time.Time) bool {
	return value.ExpiresAt.Sub(value.IssuedAt) <= MaximumApprovalTTL &&
		!value.IssuedAt.After(now.Add(MaximumClockSkew)) &&
		value.ExpiresAt.After(now)
}

func (value ApprovalChallenge) Validate(now time.Time) error {
	now = now.UTC()
	if !value.HasValidIdentifiers() || !value.HasValidExecutionScope() || !value.HasValidDecision() ||
		!value.HasValidLifespan() || !value.IsActiveAt(now) {
		return ErrInvalid
	}
	return nil
}

func (value ApprovalChallenge) SigningPayload() ([]byte, error) {
	if value.IssuedAt.IsZero() || value.ExpiresAt.IsZero() {
		return nil, ErrInvalid
	}
	payload, err := json.Marshal(approvalChallengeWire{
		ChallengeID: value.ChallengeID, ApprovalID: value.ApprovalID, ExpectedVersion: value.ExpectedVersion,
		WorkspaceID: value.WorkspaceID, RunID: value.RunID, ToolRequestDigest: value.ToolRequestDigest,
		PolicyRevision: value.PolicyRevision, Decision: value.Decision,
		IssuedAt: value.IssuedAt.UTC().UnixMilli(), ExpiresAt: value.ExpiresAt.UTC().UnixMilli(),
	})
	if err != nil {
		return nil, err
	}
	payload = append(payload, '\n')
	payload = append(payload, TrustedApprovalContext...)
	return payload, nil
}

type SignedApproval struct {
	Challenge      ApprovalChallenge
	DeviceID       string
	KeyFingerprint string
	Signature      []byte
}

func (value SignedApproval) HasValidDeviceSignature() bool {
	return validIdentifier(value.DeviceID) &&
		KeyFingerprint(value.KeyFingerprint).Valid() &&
		len(value.Signature) == SignatureSize
}

func (value SignedApproval) Validate(now time.Time) error {
	if value.Challenge.Validate(now) != nil || !value.HasValidDeviceSignature() {
		return ErrInvalid
	}
	return nil
}

type VerifiedApproval struct {
	Challenge             ApprovalChallenge
	TenantID              string
	UserID                string
	DeviceID              string
	AuthorizationRevision string
	KeyFingerprint        string
	VerifiedAt            time.Time
}

func (value VerifiedApproval) HasValidPrincipalBinding() bool {
	return validIdentifier(value.TenantID) &&
		validIdentifier(value.UserID) &&
		validIdentifier(value.AuthorizationRevision)
}

func (value VerifiedApproval) HasValidDeviceBinding() bool {
	return validIdentifier(value.DeviceID) &&
		KeyFingerprint(value.KeyFingerprint).Valid() &&
		!value.VerifiedAt.IsZero()
}

func (value VerifiedApproval) Validate() error {
	if value.Challenge.Validate(value.VerifiedAt) != nil ||
		!value.HasValidPrincipalBinding() ||
		!value.HasValidDeviceBinding() {
		return ErrInvalid
	}
	return nil
}

type ApprovalConsumption struct {
	Verified      VerifiedApproval
	RequestDigest string
	ProofDigest   string
}

func (value ApprovalConsumption) Validate() error {
	if value.Verified.Validate() != nil || !digestPattern.MatchString(value.RequestDigest) || !digestPattern.MatchString(value.ProofDigest) {
		return ErrInvalid
	}
	return nil
}

func VerifySignedApproval(
	principal Principal,
	device Device,
	signed SignedApproval,
	now time.Time,
	verifySignature func(publicKey, payload, signature []byte) bool,
) (ApprovalConsumption, error) {
	now = now.UTC()
	if principal.Validate() != nil || device.Validate() != nil || signed.Validate(now) != nil || !device.MatchesSignedApproval(principal, signed) {
		return ApprovalConsumption{}, ErrForbidden
	}
	payload, err := signed.Challenge.SigningPayload()
	if err != nil || verifySignature == nil || !verifySignature(device.PublicKey, payload, signed.Signature) {
		return ApprovalConsumption{}, ErrForbidden
	}
	proofDigest := sha256.Sum256(signed.Signature)
	verified := VerifiedApproval{
		Challenge: signed.Challenge, TenantID: principal.TenantID, UserID: principal.UserID,
		DeviceID: device.DeviceID, AuthorizationRevision: principal.AuthorizationRevision,
		KeyFingerprint: device.KeyFingerprint, VerifiedAt: now,
	}
	requestDigest, err := verifiedRequestDigest(verified, hex.EncodeToString(proofDigest[:]))
	if err != nil {
		return ApprovalConsumption{}, err
	}
	consumption := ApprovalConsumption{
		Verified: verified, RequestDigest: requestDigest, ProofDigest: hex.EncodeToString(proofDigest[:]),
	}
	if consumption.Validate() != nil {
		return ApprovalConsumption{}, ErrInvalid
	}
	return consumption, nil
}

func verifiedRequestDigest(value VerifiedApproval, proofDigest string) (string, error) {
	payload, err := value.Challenge.SigningPayload()
	if err != nil {
		return "", err
	}
	hash := sha256.New()
	_, _ = hash.Write(payload)
	for _, field := range []string{value.TenantID, value.UserID, value.DeviceID, value.AuthorizationRevision, value.KeyFingerprint, proofDigest} {
		_, _ = hash.Write([]byte{0})
		_, _ = hash.Write([]byte(field))
	}
	return hex.EncodeToString(hash.Sum(nil)), nil
}

func PublicKeyFingerprint(publicKey []byte) string {
	digest := sha256.Sum256(publicKey)
	return base64.RawURLEncoding.EncodeToString(digest[:])
}

func validIdentifier(value string) bool {
	return identifierPattern.MatchString(strings.TrimSpace(value))
}
