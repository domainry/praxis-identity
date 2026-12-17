package serviceidentity

import (
	"crypto/sha256"
	"encoding/base64"
	"encoding/hex"
	"errors"
	"math"
	"regexp"
	"slices"
	"strconv"
	"strings"
	"time"
)

var (
	ErrInvalid   = errors.New("invalid request")
	ErrForbidden = errors.New("forbidden")
	ErrConflict  = errors.New("conflict")
	ErrNotFound  = errors.New("not found")
)

const (
	ExchangeContractVersion = "praxis-service-principal-exchange-v1"
	MaxExchangeClockSkew    = 30 * time.Second
	MaxServiceTokenTTL      = 5 * time.Minute
	WorkloadKeyAssurance    = "urn:praxis:assurance:workload-key-possession"
	PublicKeySize           = 32
	SignatureSize           = 64
	MaxWorkloadKeyPageSize  = 100
)

var identifierPattern = regexp.MustCompile(`^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$`)
var authorizationRevisionPattern = regexp.MustCompile(`^[A-Za-z0-9][A-Za-z0-9._:-]{0,255}$`)
var capabilitySegmentPattern = regexp.MustCompile(`^[a-z][a-z0-9_.:-]{0,127}$`)
var managementIdempotencyKeyPattern = regexp.MustCompile(`^[A-Za-z0-9][A-Za-z0-9._:-]{7,127}$`)

func ValidIdentity(value string) bool {
	return validIdentifier(strings.TrimSpace(value))
}

type ManagementReason string

func (value ManagementReason) ValidForManagement() bool {
	trimmed := strings.TrimSpace(string(value))
	return len(trimmed) >= 3 && len(trimmed) <= 512 && !strings.ContainsAny(trimmed, "\x00\r\n<>&")
}

func (value ManagementReason) ValidForRegistration() bool {
	trimmed := strings.TrimSpace(string(value))
	return len(trimmed) >= 3 && len(trimmed) <= 512 && !strings.ContainsAny(trimmed, "\x00\r\n")
}

type ManagementIdempotencyKey string

func (value ManagementIdempotencyKey) Valid() bool {
	return managementIdempotencyKeyPattern.MatchString(strings.TrimSpace(string(value)))
}

type WorkloadKeyCursor struct {
	ApplicationKey string
	KeyID          string
}

func (value WorkloadKeyCursor) Normalize() WorkloadKeyCursor {
	value.ApplicationKey = strings.TrimSpace(value.ApplicationKey)
	value.KeyID = strings.TrimSpace(value.KeyID)
	return value
}

func (value WorkloadKeyCursor) Empty() bool {
	return value.ApplicationKey == "" && value.KeyID == ""
}

func (value WorkloadKeyCursor) Validate() error {
	value = value.Normalize()
	if value.Empty() {
		return nil
	}
	if value.ApplicationKey == "" || value.KeyID == "" {
		return ErrInvalid
	}
	if !ValidIdentity(value.ApplicationKey) || !ValidIdentity(value.KeyID) {
		return ErrInvalid
	}
	return nil
}

type WorkloadKeyRevision int64

func (value WorkloadKeyRevision) ValidExpected() bool {
	return value >= 1 && value != math.MaxInt64
}

type Grant struct {
	Resource string `json:"resource"`
	Action   string `json:"action"`
}

func (value Grant) Normalize() Grant {
	value.Resource = strings.TrimSpace(value.Resource)
	value.Action = strings.TrimSpace(value.Action)
	return value
}

func (value Grant) Validate() error {
	value = value.Normalize()
	if !capabilitySegmentPattern.MatchString(value.Resource) || !capabilitySegmentPattern.MatchString(value.Action) {
		return ErrInvalid
	}
	return nil
}

type Permission struct {
	Audience string `json:"audience"`
	Grant    Grant  `json:"grant"`
}

func (value Permission) Normalize() Permission {
	value.Audience = strings.TrimSpace(value.Audience)
	value.Grant = value.Grant.Normalize()
	return value
}

func (value Permission) Validate() error {
	value = value.Normalize()
	if !validIdentifier(value.Audience) || value.Grant.Validate() != nil {
		return ErrInvalid
	}
	return nil
}

type WorkloadKey struct {
	TenantID              string
	ApplicationKey        string
	SubjectID             string
	KeyID                 string
	PublicKey             []byte
	AuthorizationRevision string
	Permissions           []Permission
	ExpiresAt             time.Time
}

type WorkloadKeyStatus string

const (
	WorkloadKeyActive  WorkloadKeyStatus = "active"
	WorkloadKeyRevoked WorkloadKeyStatus = "revoked"
)

type StoredWorkloadKey struct {
	Key       WorkloadKey
	Status    WorkloadKeyStatus
	Revision  int64
	CreatedAt time.Time
	UpdatedAt time.Time
}

func (value StoredWorkloadKey) Normalize() StoredWorkloadKey {
	value.Key = value.Key.Normalize()
	value.Status = WorkloadKeyStatus(strings.TrimSpace(string(value.Status)))
	value.CreatedAt = value.CreatedAt.UTC()
	value.UpdatedAt = value.UpdatedAt.UTC()
	return value
}

func (value StoredWorkloadKey) HasValidRevisionAndTimestamps() bool {
	return value.Revision >= 1 &&
		!value.CreatedAt.IsZero() &&
		!value.UpdatedAt.Before(value.CreatedAt)
}

func (value StoredWorkloadKey) Validate() error {
	value = value.Normalize()
	if value.Key.ValidateStructure() != nil || !value.HasValidRevisionAndTimestamps() {
		return ErrInvalid
	}
	switch value.Status {
	case WorkloadKeyActive, WorkloadKeyRevoked:
		return nil
	default:
		return ErrInvalid
	}
}

func (value StoredWorkloadKey) MatchesListScope(tenantID, subjectID string) bool {
	return value.Key.TenantID == tenantID && (subjectID == "" || value.Key.SubjectID == subjectID)
}

func (value StoredWorkloadKey) MatchesKeyIdentity(tenantID, applicationKey, keyID string) bool {
	return value.Key.TenantID == tenantID &&
		value.Key.ApplicationKey == applicationKey &&
		value.Key.KeyID == keyID
}

func (value StoredWorkloadKey) MatchesCreated(requested WorkloadKey) bool {
	return value.Status == WorkloadKeyActive &&
		value.MatchesKeyIdentity(requested.TenantID, requested.ApplicationKey, requested.KeyID) &&
		slices.Equal(value.Key.PublicKey, requested.PublicKey) &&
		value.Key.ExpiresAt.Equal(requested.ExpiresAt)
}

func (value StoredWorkloadKey) MatchesRevoked(tenantID, applicationKey, keyID string, expectedRevision int64) bool {
	return value.MatchesKeyIdentity(tenantID, applicationKey, keyID) &&
		value.Status == WorkloadKeyRevoked &&
		value.Revision == expectedRevision+1
}

func (value WorkloadKey) Normalize() WorkloadKey {
	value.TenantID = strings.TrimSpace(value.TenantID)
	value.ApplicationKey = strings.TrimSpace(value.ApplicationKey)
	value.SubjectID = strings.TrimSpace(value.SubjectID)
	value.KeyID = strings.TrimSpace(value.KeyID)
	value.PublicKey = append([]byte(nil), value.PublicKey...)
	value.AuthorizationRevision = strings.TrimSpace(value.AuthorizationRevision)
	value.Permissions = normalizePermissions(value.Permissions)
	value.ExpiresAt = value.ExpiresAt.UTC()
	return value
}

func (value WorkloadKey) HasValidOwnerIdentity() bool {
	return validIdentifier(value.TenantID) &&
		validIdentifier(value.ApplicationKey) &&
		validIdentifier(value.SubjectID)
}

func (value WorkloadKey) HasValidKeyBinding() bool {
	return validIdentifier(value.KeyID) &&
		len(value.PublicKey) == PublicKeySize &&
		authorizationRevisionPattern.MatchString(value.AuthorizationRevision)
}

func (value WorkloadKey) HasValidPermissionBounds() bool {
	return len(value.Permissions) > 0 && len(value.Permissions) <= 64
}

func (value WorkloadKey) HasValidPublicKeyAndPermissions() bool {
	return validIdentifier(value.KeyID) &&
		len(value.PublicKey) == PublicKeySize &&
		len(value.Permissions) > 0
}

func (value WorkloadKey) HasManagedCreationDefaults() bool {
	return value.SubjectID == "" &&
		value.AuthorizationRevision == "" &&
		len(value.Permissions) == 0
}

func (value WorkloadKey) HasValidManagedExpiry(now time.Time) bool {
	return !now.IsZero() && (value.ExpiresAt.IsZero() || now.Before(value.ExpiresAt))
}

func (value WorkloadKey) CanRotateTo(keyID string, publicKey []byte) bool {
	return keyID != value.KeyID && !slices.Equal(value.PublicKey, publicKey)
}

func (value WorkloadKey) Validate(now time.Time) error {
	value = value.Normalize()
	if err := value.ValidateStructure(); err != nil {
		return err
	}
	if !value.ExpiresAt.IsZero() && !now.UTC().Before(value.ExpiresAt) {
		return ErrForbidden
	}
	return nil
}

func (value WorkloadKey) ValidateStructure() error {
	value = value.Normalize()
	if !value.HasValidOwnerIdentity() || !value.HasValidKeyBinding() || !value.HasValidPermissionBounds() {
		return ErrInvalid
	}
	previous := ""
	for _, permission := range value.Permissions {
		if permission.Validate() != nil {
			return ErrInvalid
		}
		key := permissionKey(permission)
		if key == previous {
			return ErrInvalid
		}
		previous = key
	}
	return nil
}

func PublicKeyThumbprint(publicKey []byte) (string, error) {
	if len(publicKey) != PublicKeySize {
		return "", ErrInvalid
	}
	canonical := `{"crv":"Ed25519","kty":"OKP","x":"` + base64.RawURLEncoding.EncodeToString(publicKey) + `"}`
	digest := sha256.Sum256([]byte(canonical))
	return base64.RawURLEncoding.EncodeToString(digest[:]), nil
}

func RotateWorkloadKey(source WorkloadKey, keyID string, publicKey []byte, expiresAt, now time.Time) (WorkloadKey, error) {
	source = source.Normalize()
	keyID = strings.TrimSpace(keyID)
	expiresAt = expiresAt.UTC()
	now = now.UTC()
	if source.ValidateStructure() != nil || !source.CanRotateTo(keyID, publicKey) || now.IsZero() {
		return WorkloadKey{}, ErrInvalid
	}
	rotated := WorkloadKey{
		TenantID: source.TenantID, ApplicationKey: source.ApplicationKey, SubjectID: source.SubjectID, KeyID: keyID,
		PublicKey: append([]byte(nil), publicKey...), Permissions: append([]Permission(nil), source.Permissions...), ExpiresAt: expiresAt,
	}.Normalize()
	revision, err := AuthorizationRevision(rotated)
	if err != nil {
		return WorkloadKey{}, err
	}
	rotated.AuthorizationRevision = revision
	if err := rotated.Validate(now); err != nil {
		return WorkloadKey{}, err
	}
	return rotated, nil
}

func (value WorkloadKey) Authorizes(audience string, grants []Grant) bool {
	value = value.Normalize()
	audience = strings.TrimSpace(audience)
	grants = normalizeGrants(grants)
	if !validIdentifier(audience) || len(grants) == 0 || len(grants) > 16 {
		return false
	}
	allowed := make(map[string]struct{}, len(value.Permissions))
	for _, permission := range value.Permissions {
		allowed[permissionKey(permission)] = struct{}{}
	}
	previous := ""
	for _, grant := range grants {
		if grant.Validate() != nil {
			return false
		}
		key := grantKey(grant)
		if key == previous {
			return false
		}
		previous = key
		if _, exists := allowed[audience+"\x00"+key]; !exists {
			return false
		}
	}
	return true
}

func AuthorizationRevision(value WorkloadKey) (string, error) {
	value = value.Normalize()
	if !value.HasValidOwnerIdentity() || !value.HasValidPublicKeyAndPermissions() {
		return "", ErrInvalid
	}
	hash := sha256.New()
	for _, part := range []string{value.TenantID, value.ApplicationKey, value.SubjectID, value.KeyID, base64.RawURLEncoding.EncodeToString(value.PublicKey)} {
		_, _ = hash.Write([]byte(part))
		_, _ = hash.Write([]byte{0})
	}
	for _, permission := range value.Permissions {
		if permission.Validate() != nil {
			return "", ErrInvalid
		}
		_, _ = hash.Write([]byte(permissionKey(permission)))
		_, _ = hash.Write([]byte{0})
	}
	return "sar_" + hex.EncodeToString(hash.Sum(nil)), nil
}

func ValidAuthorizationRevision(value string) bool {
	return authorizationRevisionPattern.MatchString(strings.TrimSpace(value))
}

type ExchangeAttempt struct {
	TenantID       string
	ApplicationKey string
	KeyID          string
	Audience       string
	Grants         []Grant
	Nonce          []byte
	IssuedAt       time.Time
	Signature      []byte
}

func (value ExchangeAttempt) Normalize() ExchangeAttempt {
	value.TenantID = strings.TrimSpace(value.TenantID)
	value.ApplicationKey = strings.TrimSpace(value.ApplicationKey)
	value.KeyID = strings.TrimSpace(value.KeyID)
	value.Audience = strings.TrimSpace(value.Audience)
	value.Grants = normalizeGrants(value.Grants)
	value.Nonce = append([]byte(nil), value.Nonce...)
	value.IssuedAt = value.IssuedAt.UTC()
	value.Signature = append([]byte(nil), value.Signature...)
	return value
}

func (value ExchangeAttempt) HasValidTargetIdentity() bool {
	return validIdentifier(value.TenantID) &&
		validIdentifier(value.ApplicationKey) &&
		validIdentifier(value.KeyID)
}

func (value ExchangeAttempt) HasValidRequestedScope() bool {
	return validIdentifier(value.Audience) &&
		len(value.Grants) > 0 &&
		len(value.Grants) <= 16
}

func (value ExchangeAttempt) HasValidNonceLength() bool {
	return len(value.Nonce) >= 16 && len(value.Nonce) <= 64
}

func (value ExchangeAttempt) HasValidSignatureEnvelope() bool {
	return value.HasValidNonceLength() &&
		len(value.Signature) == SignatureSize &&
		!value.IssuedAt.IsZero()
}

func (value ExchangeAttempt) MatchesWorkloadKey(key WorkloadKey) bool {
	return value.TenantID == key.TenantID &&
		value.ApplicationKey == key.ApplicationKey &&
		value.KeyID == key.KeyID
}

func (value ExchangeAttempt) Validate(now time.Time) error {
	value = value.Normalize()
	if !value.HasValidTargetIdentity() || !value.HasValidRequestedScope() || !value.HasValidSignatureEnvelope() {
		return ErrInvalid
	}
	for index, grant := range value.Grants {
		if grant.Validate() != nil || index > 0 && grantKey(value.Grants[index-1]) == grantKey(grant) {
			return ErrInvalid
		}
	}
	now = now.UTC()
	if value.IssuedAt.Before(now.Add(-MaxExchangeClockSkew)) || value.IssuedAt.After(now.Add(MaxExchangeClockSkew)) {
		return ErrForbidden
	}
	return nil
}

func (value ExchangeAttempt) Verify(key WorkloadKey, now time.Time, verifySignature func(publicKey, payload, signature []byte) bool) error {
	value = value.Normalize()
	key = key.Normalize()
	if value.Validate(now) != nil || key.Validate(now) != nil || !value.MatchesWorkloadKey(key) {
		return ErrForbidden
	}
	if !key.Authorizes(value.Audience, value.Grants) || verifySignature == nil || !verifySignature(key.PublicKey, value.SigningPayload(), value.Signature) {
		return ErrForbidden
	}
	return nil
}

func (value ExchangeAttempt) SigningPayload() []byte {
	value = value.Normalize()
	parts := []string{
		ExchangeContractVersion,
		value.TenantID,
		value.ApplicationKey,
		value.KeyID,
		value.Audience,
		strconv.FormatInt(value.IssuedAt.UnixMilli(), 10),
		base64.RawURLEncoding.EncodeToString(value.Nonce),
	}
	for _, grant := range value.Grants {
		parts = append(parts, "grant:"+base64.RawURLEncoding.EncodeToString([]byte(grant.Resource))+":"+base64.RawURLEncoding.EncodeToString([]byte(grant.Action)))
	}
	return []byte(strings.Join(parts, "\n"))
}

func (value ExchangeAttempt) NonceHash() [32]byte {
	return sha256.Sum256(value.Normalize().Nonce)
}

type PrincipalClaims struct {
	Issuer                string
	Subject               string
	Audience              string
	TokenID               string
	TenantID              string
	ApplicationKey        string
	KeyID                 string
	AuthorizationRevision string
	Grants                []Grant
	Assurance             string
	IssuedAt              time.Time
	ExpiresAt             time.Time
}

func (value PrincipalClaims) Normalize() PrincipalClaims {
	value.Issuer = strings.TrimRight(strings.TrimSpace(value.Issuer), "/")
	value.Subject = strings.TrimSpace(value.Subject)
	value.Audience = strings.TrimSpace(value.Audience)
	value.TokenID = strings.TrimSpace(value.TokenID)
	value.TenantID = strings.TrimSpace(value.TenantID)
	value.ApplicationKey = strings.TrimSpace(value.ApplicationKey)
	value.KeyID = strings.TrimSpace(value.KeyID)
	value.AuthorizationRevision = strings.TrimSpace(value.AuthorizationRevision)
	value.Grants = normalizeGrants(value.Grants)
	value.Assurance = strings.TrimSpace(value.Assurance)
	value.IssuedAt = value.IssuedAt.UTC()
	value.ExpiresAt = value.ExpiresAt.UTC()
	return value
}

func (value PrincipalClaims) HasValidRoutingClaims() bool {
	return value.Issuer != "" && value.Subject != "" && validIdentifier(value.Audience)
}

func (value PrincipalClaims) HasValidWorkloadIdentity() bool {
	return validIdentifier(value.TokenID) &&
		validIdentifier(value.TenantID) &&
		validIdentifier(value.ApplicationKey)
}

func (value PrincipalClaims) HasValidKeyAndRevision() bool {
	return validIdentifier(value.KeyID) &&
		authorizationRevisionPattern.MatchString(value.AuthorizationRevision) &&
		value.Assurance == WorkloadKeyAssurance
}

func (value PrincipalClaims) HasValidGrantBounds() bool {
	return len(value.Grants) > 0 && len(value.Grants) <= 16
}

func (value PrincipalClaims) HasValidLifetime() bool {
	return !value.IssuedAt.IsZero() &&
		value.ExpiresAt.After(value.IssuedAt) &&
		value.ExpiresAt.Sub(value.IssuedAt) <= MaxServiceTokenTTL
}

func (value PrincipalClaims) IsActiveAt(now time.Time) bool {
	utcNow := now.UTC()
	return !utcNow.Before(value.IssuedAt.Add(-MaxExchangeClockSkew)) &&
		utcNow.Before(value.ExpiresAt)
}

func (value PrincipalClaims) Validate(now time.Time) error {
	value = value.Normalize()
	if !value.HasValidRoutingClaims() || !value.HasValidWorkloadIdentity() || !value.HasValidKeyAndRevision() ||
		!value.HasValidGrantBounds() || !value.HasValidLifetime() || !value.IsActiveAt(now) {
		return ErrInvalid
	}
	if value.Subject != "service:"+value.ApplicationKey {
		return ErrInvalid
	}
	for index, grant := range value.Grants {
		if grant.Validate() != nil || index > 0 && grantKey(value.Grants[index-1]) == grantKey(grant) {
			return ErrInvalid
		}
	}
	return nil
}

func (value PrincipalClaims) Allows(grant Grant) bool {
	grant = grant.Normalize()
	if grant.Validate() != nil {
		return false
	}
	return slices.ContainsFunc(value.Normalize().Grants, func(candidate Grant) bool {
		return candidate == grant
	})
}

func normalizeGrants(values []Grant) []Grant {
	result := make([]Grant, 0, len(values))
	for _, value := range values {
		result = append(result, value.Normalize())
	}
	slices.SortFunc(result, func(left, right Grant) int {
		return strings.Compare(grantKey(left), grantKey(right))
	})
	return result
}

func normalizePermissions(values []Permission) []Permission {
	result := make([]Permission, 0, len(values))
	for _, value := range values {
		result = append(result, value.Normalize())
	}
	slices.SortFunc(result, func(left, right Permission) int {
		return strings.Compare(permissionKey(left), permissionKey(right))
	})
	return result
}

func permissionKey(value Permission) string {
	value = value.Normalize()
	return value.Audience + "\x00" + grantKey(value.Grant)
}

func grantKey(value Grant) string {
	value = value.Normalize()
	return value.Resource + "\x00" + value.Action
}

func validIdentifier(value string) bool {
	return identifierPattern.MatchString(strings.TrimSpace(value))
}
