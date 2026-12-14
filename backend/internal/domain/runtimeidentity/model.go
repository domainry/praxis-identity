package runtimeidentity

import (
	"crypto/sha256"
	"encoding/base64"
	"errors"
	"regexp"
	"slices"
	"strings"
	"time"
)

var (
	ErrInvalid   = errors.New("invalid request")
	ErrForbidden = errors.New("forbidden")
	ErrConflict  = errors.New("conflict")
	ErrNotFound  = errors.New("not found")
)

var identityPattern = regexp.MustCompile(`^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$`)
var capabilityPattern = regexp.MustCompile(`^[a-z][a-z0-9_.:-]{0,127}$`)
var digestPattern = regexp.MustCompile(`^sha256:[a-f0-9]{64}$`)

const (
	MaxBootstrapTTL          = 5 * time.Minute
	MaxConnectionTicketTTL   = 2 * time.Minute
	PublicKeySize            = 32
	SignatureSize            = 64
	RuntimeControlCapability = "code.runtime.execute"
)

const RuntimeKeyAssurance = "urn:praxis:assurance:runtime-key-possession"

type TokenValue string

func (value TokenValue) HasValidFormat() bool {
	return value != "" && string(value) == strings.TrimSpace(string(value)) && len(value) <= 16<<10
}

func (value TokenValue) Valid() bool {
	return value.HasValidFormat() && !strings.ContainsAny(string(value), " \t\r\n")
}

type BootstrapCredential struct {
	BootstrapID string
	Secret      string
	ExpiresAt   time.Time
}

func (BootstrapCredential) String() string   { return "[redacted runtime bootstrap credential]" }
func (BootstrapCredential) GoString() string { return "[redacted runtime bootstrap credential]" }

type ExchangeBootstrapInput struct {
	BootstrapID string
	Secret      string
	PublicKey   []byte
	Nonce       []byte
	Signature   []byte
	Now         time.Time
	Issuer      string
	TokenTTL    time.Duration
}

func (ExchangeBootstrapInput) String() string   { return "[redacted runtime bootstrap exchange input]" }
func (ExchangeBootstrapInput) GoString() string { return "[redacted runtime bootstrap exchange input]" }

type RuntimePrincipalToken struct {
	AccessToken         string
	TokenType           string
	ExpiresAt           time.Time
	TenantID            string
	UserID              string
	RuntimeID           string
	ExecutionProfile    string
	Audience            string
	FencingRevision     string
	Authorization       AuthorizationSnapshot
	Assurance           string
	PublicKeyThumbprint string
	Replayed            bool
}

func (RuntimePrincipalToken) String() string   { return "[redacted runtime principal token]" }
func (RuntimePrincipalToken) GoString() string { return "[redacted runtime principal token]" }

type IssueConnectionTicketInput struct {
	RuntimeAccessToken string
	RuntimeAudience    string
	TicketAudience     string
	RouteID            string
	Purpose            string
	TenantID           string
	AuthorizedParty    string
	ProofKeyThumbprint string
	Issuer             string
	TTL                time.Duration
	Now                time.Time
}

func (IssueConnectionTicketInput) String() string   { return "[redacted connection ticket input]" }
func (IssueConnectionTicketInput) GoString() string { return "[redacted connection ticket input]" }

func (input IssueConnectionTicketInput) HasValidTarget() bool {
	return ValidIdentity(input.TicketAudience) &&
		ValidIdentity(input.RouteID) &&
		ValidIdentity(input.Purpose)
}

func (input IssueConnectionTicketInput) HasValidRequester() bool {
	return ValidIdentity(input.AuthorizedParty) &&
		ValidPublicKeyThumbprint(input.ProofKeyThumbprint)
}

func (input IssueConnectionTicketInput) HasValidTTL() bool {
	return input.TTL > 0 && input.TTL <= MaxConnectionTicketTTL
}

type ConnectionTicket struct {
	AccessToken string
	TokenType   string
	ExpiresAt   time.Time
	Claims      ConnectionTicketClaims
}

func (ConnectionTicket) String() string   { return "[redacted connection ticket]" }
func (ConnectionTicket) GoString() string { return "[redacted connection ticket]" }

type CapabilityGrant struct {
	Capability string   `json:"capability"`
	DataScopes []string `json:"data_scopes"`
}

func (grant CapabilityGrant) HasValidScopeCount() bool {
	return len(grant.DataScopes) > 0 && len(grant.DataScopes) <= 5
}

func (grant CapabilityGrant) IsOwnerOnly() bool {
	return len(grant.DataScopes) == 1 && grant.DataScopes[0] == "owner"
}

type AuthorizationSnapshot struct {
	AuthorizationRevision string            `json:"authorization_revision"`
	OrgID                 string            `json:"org_id,omitempty"`
	OrgScopeIDs           []string          `json:"org_scope_ids,omitempty"`
	SupportOrgID          string            `json:"support_org_id,omitempty"`
	SupportOrgScopeIDs    []string          `json:"support_org_scope_ids,omitempty"`
	ReportingScopeUserIDs []string          `json:"reporting_scope_user_ids,omitempty"`
	Grants                []CapabilityGrant `json:"grants"`
}

func (value AuthorizationSnapshot) Normalize() AuthorizationSnapshot {
	value.AuthorizationRevision = strings.TrimSpace(value.AuthorizationRevision)
	value.OrgID = strings.TrimSpace(value.OrgID)
	value.OrgScopeIDs = normalizeIdentities(value.OrgScopeIDs)
	value.SupportOrgID = strings.TrimSpace(value.SupportOrgID)
	value.SupportOrgScopeIDs = normalizeIdentities(value.SupportOrgScopeIDs)
	value.ReportingScopeUserIDs = normalizeIdentities(value.ReportingScopeUserIDs)
	grants := make([]CapabilityGrant, 0, len(value.Grants))
	for _, grant := range value.Grants {
		grant.Capability = strings.TrimSpace(grant.Capability)
		scopes := make([]string, 0, len(grant.DataScopes))
		for _, scope := range grant.DataScopes {
			scopes = append(scopes, strings.TrimSpace(scope))
		}
		slices.Sort(scopes)
		grant.DataScopes = slices.Compact(scopes)
		grants = append(grants, grant)
	}
	slices.SortFunc(grants, func(left, right CapabilityGrant) int {
		return strings.Compare(left.Capability, right.Capability)
	})
	value.Grants = grants
	return value
}

func (value AuthorizationSnapshot) Equal(other AuthorizationSnapshot) bool {
	left := value.Normalize()
	right := other.Normalize()
	if !left.hasEqualMetadata(right) || !left.hasEqualOrgScopes(right) || len(left.Grants) != len(right.Grants) {
		return false
	}
	for index := range left.Grants {
		if left.Grants[index].Capability != right.Grants[index].Capability ||
			!slices.Equal(left.Grants[index].DataScopes, right.Grants[index].DataScopes) {
			return false
		}
	}
	return true
}

func (value AuthorizationSnapshot) hasEqualMetadata(other AuthorizationSnapshot) bool {
	return value.AuthorizationRevision == other.AuthorizationRevision &&
		value.OrgID == other.OrgID &&
		value.SupportOrgID == other.SupportOrgID
}

func (value AuthorizationSnapshot) hasEqualOrgScopes(other AuthorizationSnapshot) bool {
	return slices.Equal(value.OrgScopeIDs, other.OrgScopeIDs) &&
		slices.Equal(value.SupportOrgScopeIDs, other.SupportOrgScopeIDs) &&
		slices.Equal(value.ReportingScopeUserIDs, other.ReportingScopeUserIDs)
}

func (value AuthorizationSnapshot) Validate() error {
	if !ValidAuthorizationRevision(value.AuthorizationRevision) || len(value.Grants) == 0 || len(value.Grants) > 32 {
		return ErrInvalid
	}
	if value.OrgID != "" && !ValidIdentity(value.OrgID) {
		return ErrInvalid
	}
	if value.SupportOrgID != "" && !ValidIdentity(value.SupportOrgID) {
		return ErrInvalid
	}
	identities := append(append([]string(nil), value.OrgScopeIDs...), value.SupportOrgScopeIDs...)
	identities = append(identities, value.ReportingScopeUserIDs...)
	for _, identity := range identities {
		if !ValidIdentity(identity) {
			return ErrInvalid
		}
	}
	previous := ""
	for _, grant := range value.Grants {
		if !ValidCapability(grant.Capability) || grant.Capability == previous || !grant.HasValidScopeCount() {
			return ErrInvalid
		}
		previous = grant.Capability
		for _, scope := range grant.DataScopes {
			if !ValidDataScope(scope) {
				return ErrInvalid
			}
		}
	}
	return nil
}

func (value AuthorizationSnapshot) Capabilities() []string {
	capabilities := make([]string, 0, len(value.Grants))
	for _, grant := range value.Grants {
		capabilities = append(capabilities, grant.Capability)
	}
	return capabilities
}

type BootstrapSpec struct {
	TenantID         string
	UserID           string
	RuntimeID        string
	ExecutionProfile string
	NodeID           string
	ImageDigest      string
	FencingToken     string
	Audience         string
	Authorization    AuthorizationSnapshot
	ExpiresAt        time.Time
}

func (value BootstrapSpec) Normalize() BootstrapSpec {
	value.TenantID = strings.TrimSpace(value.TenantID)
	value.UserID = strings.TrimSpace(value.UserID)
	value.RuntimeID = strings.TrimSpace(value.RuntimeID)
	value.ExecutionProfile = strings.TrimSpace(value.ExecutionProfile)
	value.NodeID = strings.TrimSpace(value.NodeID)
	value.ImageDigest = strings.ToLower(strings.TrimSpace(value.ImageDigest))
	value.FencingToken = strings.TrimSpace(value.FencingToken)
	value.Audience = strings.TrimSpace(value.Audience)
	value.Authorization = value.Authorization.Normalize()
	value.ExpiresAt = value.ExpiresAt.UTC()
	return value
}

func (value BootstrapSpec) HasValidPrincipalIdentity() bool {
	return ValidIdentity(value.TenantID) &&
		ValidIdentity(value.UserID) &&
		ValidIdentity(value.RuntimeID)
}

func (value BootstrapSpec) HasValidExecutionContext() bool {
	return ValidIdentity(value.ExecutionProfile) &&
		ValidOptionalNodeID(value.NodeID) &&
		ValidIdentity(value.Audience)
}

func (value BootstrapSpec) HasValidRuntimeBinding() bool {
	return digestPattern.MatchString(value.ImageDigest) &&
		ValidFencingToken(value.FencingToken)
}

func (value BootstrapSpec) IsActiveWindow(now time.Time) bool {
	return !value.ExpiresAt.IsZero() &&
		value.ExpiresAt.After(now) &&
		!value.ExpiresAt.After(now.Add(MaxBootstrapTTL))
}

func (value BootstrapSpec) Validate(now time.Time) error {
	now = now.UTC()
	if !value.HasValidPrincipalIdentity() || !value.HasValidExecutionContext() || !value.HasValidRuntimeBinding() ||
		value.Authorization.Validate() != nil || !value.IsActiveWindow(now) {
		return ErrInvalid
	}
	return nil
}

type Bootstrap struct {
	BootstrapID         string
	Sequence            int64
	Spec                BootstrapSpec
	SecretHash          [32]byte
	CreatedBy           string
	CreatedAt           time.Time
	ConsumedAt          time.Time
	RuntimePublicKey    []byte
	PublicKeyThumbprint string
}

func (value Bootstrap) Consumed() bool {
	return !value.ConsumedAt.IsZero()
}

func (value Bootstrap) SecretMatches(hash [32]byte) bool {
	var diff byte
	for index := range value.SecretHash {
		diff |= value.SecretHash[index] ^ hash[index]
	}
	return diff == 0
}

func (value Bootstrap) IsReadyForClaims() bool {
	return value.BootstrapID != "" &&
		!value.ConsumedAt.IsZero() &&
		value.PublicKeyThumbprint != ""
}

type BootstrapExchange struct {
	BootstrapID string
	SecretHash  [32]byte
	PublicKey   []byte
	Nonce       []byte
	Signature   []byte
	Now         time.Time
}

func (value BootstrapExchange) Normalize() BootstrapExchange {
	value.BootstrapID = strings.TrimSpace(value.BootstrapID)
	value.PublicKey = append([]byte(nil), value.PublicKey...)
	value.Nonce = append([]byte(nil), value.Nonce...)
	value.Signature = append([]byte(nil), value.Signature...)
	value.Now = value.Now.UTC()
	return value
}

func (value BootstrapExchange) HasValidNonceLength() bool {
	return len(value.Nonce) >= 16 && len(value.Nonce) <= 64
}

func (value BootstrapExchange) HasValidProofEnvelope() bool {
	return ValidIdentity(value.BootstrapID) &&
		len(value.PublicKey) == PublicKeySize &&
		len(value.Signature) == SignatureSize
}

func (value BootstrapExchange) ValidateProof(verifySignature func(publicKey, payload, signature []byte) bool) error {
	if !value.HasValidProofEnvelope() || !value.HasValidNonceLength() || value.Now.IsZero() {
		return ErrInvalid
	}
	if verifySignature == nil || !verifySignature(value.PublicKey, BootstrapProof(value.BootstrapID, value.PublicKey, value.Nonce), value.Signature) {
		return ErrForbidden
	}
	return nil
}

func BootstrapProof(bootstrapID string, publicKey []byte, nonce []byte) []byte {
	return []byte("praxis-runtime-bootstrap-proof-v1\n" + strings.TrimSpace(bootstrapID) + "\n" +
		base64.RawURLEncoding.EncodeToString(publicKey) + "\n" + base64.RawURLEncoding.EncodeToString(nonce))
}

func PublicKeyThumbprint(publicKey []byte) (string, error) {
	if len(publicKey) != PublicKeySize {
		return "", ErrInvalid
	}
	canonical := `{"crv":"Ed25519","kty":"OKP","x":"` + base64.RawURLEncoding.EncodeToString(publicKey) + `"}`
	digest := sha256.Sum256([]byte(canonical))
	return base64.RawURLEncoding.EncodeToString(digest[:]), nil
}

type PrincipalClaims struct {
	Issuer              string
	Subject             string
	Audience            string
	TokenID             string
	TenantID            string
	UserID              string
	RuntimeID           string
	ExecutionProfile    string
	NodeID              string
	ImageDigest         string
	FencingRevision     string
	Authorization       AuthorizationSnapshot
	Assurance           string
	PublicKeyThumbprint string
	IssuedAt            time.Time
	ExpiresAt           time.Time
}

func (claims PrincipalClaims) CanExchangeAudience(now time.Time) bool {
	return claims.Audience == "praxis-runtime" &&
		claims.Assurance == RuntimeKeyAssurance &&
		claims.ExpiresAt.After(now)
}

type ConnectionTicketClaims struct {
	Issuer                string
	Subject               string
	Audience              string
	AuthorizedParty       string
	TokenID               string
	TenantID              string
	UserID                string
	RuntimeID             string
	ExecutionProfile      string
	NodeID                string
	RouteID               string
	Purpose               string
	AuthorizationRevision string
	ProofKeyThumbprint    string
	IssuedAt              time.Time
	ExpiresAt             time.Time
}

func (value ConnectionTicketClaims) HasValidRouting() bool {
	issuer := strings.TrimRight(strings.TrimSpace(value.Issuer), "/")
	return issuer != "" &&
		value.Subject == "runtime:"+strings.TrimSpace(value.RuntimeID) &&
		ValidIdentity(value.Audience)
}

func (value ConnectionTicketClaims) HasValidCallerAndToken() bool {
	return ValidIdentity(value.AuthorizedParty) &&
		ValidIdentity(value.TokenID) &&
		ValidIdentity(value.TenantID)
}

func (value ConnectionTicketClaims) HasValidRuntimeIdentity() bool {
	return ValidIdentity(value.UserID) &&
		ValidIdentity(value.RuntimeID) &&
		ValidIdentity(value.ExecutionProfile)
}

func (value ConnectionTicketClaims) HasValidRouteScope() bool {
	return ValidIdentity(value.NodeID) &&
		ValidIdentity(value.RouteID) &&
		ValidIdentity(value.Purpose)
}

func (value ConnectionTicketClaims) HasValidAuthorizationProof() bool {
	return ValidAuthorizationRevision(value.AuthorizationRevision) &&
		ValidPublicKeyThumbprint(value.ProofKeyThumbprint)
}

func (value ConnectionTicketClaims) HasValidLifetime() bool {
	return !value.IssuedAt.IsZero() &&
		value.ExpiresAt.After(value.IssuedAt) &&
		value.ExpiresAt.Sub(value.IssuedAt) <= MaxConnectionTicketTTL
}

func (value ConnectionTicketClaims) IsActiveAt(now time.Time) bool {
	return !now.Before(value.IssuedAt.Add(-30*time.Second)) &&
		now.Before(value.ExpiresAt)
}

func (value ConnectionTicketClaims) Validate(now time.Time) error {
	now = now.UTC()
	if !value.HasValidRouting() || !value.HasValidCallerAndToken() || !value.HasValidRuntimeIdentity() ||
		!value.HasValidRouteScope() || !value.HasValidAuthorizationProof() ||
		!value.HasValidLifetime() || !value.IsActiveAt(now) {
		return ErrInvalid
	}
	return nil
}

func ValidPublicKeyThumbprint(value string) bool {
	decoded, err := base64.RawURLEncoding.DecodeString(strings.TrimSpace(value))
	return err == nil && len(decoded) == sha256.Size && base64.RawURLEncoding.EncodeToString(decoded) == value
}

func ClaimsFromBootstrap(value Bootstrap, issuer string, ttl time.Duration) (PrincipalClaims, error) {
	issuer = strings.TrimRight(strings.TrimSpace(issuer), "/")
	if issuer == "" || !value.IsReadyForClaims() || ttl <= 0 {
		return PrincipalClaims{}, ErrInvalid
	}
	issuedAt := value.ConsumedAt.UTC().Truncate(time.Second)
	expiresAt := issuedAt.Add(ttl).Truncate(time.Second)
	if !expiresAt.After(issuedAt) {
		return PrincipalClaims{}, ErrInvalid
	}
	tokenDigest := sha256.Sum256([]byte("praxis-runtime-principal-v1\x00" + value.BootstrapID + "\x00" + value.PublicKeyThumbprint))
	return PrincipalClaims{
		Issuer: issuer, Subject: "runtime:" + value.Spec.RuntimeID, Audience: value.Spec.Audience,
		TokenID: base64.RawURLEncoding.EncodeToString(tokenDigest[:16]), TenantID: value.Spec.TenantID,
		UserID: value.Spec.UserID, RuntimeID: value.Spec.RuntimeID, ExecutionProfile: value.Spec.ExecutionProfile, NodeID: value.Spec.NodeID,
		ImageDigest: value.Spec.ImageDigest, FencingRevision: fencingRevision(value.Spec.FencingToken),
		Authorization: value.Spec.Authorization.Normalize(), Assurance: RuntimeKeyAssurance,
		PublicKeyThumbprint: value.PublicKeyThumbprint,
		IssuedAt:            issuedAt, ExpiresAt: expiresAt,
	}, nil
}

func ValidIdentity(value string) bool {
	return identityPattern.MatchString(strings.TrimSpace(value))
}

func ValidOptionalNodeID(value string) bool {
	value = strings.TrimSpace(value)
	return value == "" || ValidIdentity(value)
}

func ValidCapability(value string) bool {
	return capabilityPattern.MatchString(strings.TrimSpace(value))
}

func ValidImageDigest(value string) bool {
	return digestPattern.MatchString(strings.TrimSpace(value))
}

func ValidFencingToken(value string) bool {
	value = strings.TrimSpace(value)
	return len(value) >= 16 && len(value) <= 256 && !strings.ContainsAny(value, "\x00\r\n")
}

func ValidFencingRevision(value string) bool {
	decoded, err := base64.RawURLEncoding.DecodeString(strings.TrimSpace(value))
	return err == nil && len(decoded) == sha256.Size && value == strings.TrimSpace(value)
}

func FencingRevision(value string) (string, error) {
	value = strings.TrimSpace(value)
	if !ValidFencingToken(value) {
		return "", ErrInvalid
	}
	return fencingRevision(value), nil
}

func fencingRevision(value string) string {
	digest := sha256.Sum256([]byte("praxis-runtime-fencing-revision-v1\x00" + value))
	return base64.RawURLEncoding.EncodeToString(digest[:])
}

func ValidAuthorizationRevision(value string) bool {
	value = strings.TrimSpace(value)
	return value != "" && len(value) <= 256 && !strings.ContainsAny(value, "\x00\r\n")
}

func ValidDataScope(value string) bool {
	switch strings.TrimSpace(value) {
	case "all", "owner", "org", "org_child", "target_org":
		return true
	default:
		return false
	}
}

func normalizeIdentities(values []string) []string {
	normalized := make([]string, 0, len(values))
	for _, value := range values {
		normalized = append(normalized, strings.TrimSpace(value))
	}
	slices.Sort(normalized)
	return slices.Compact(normalized)
}
