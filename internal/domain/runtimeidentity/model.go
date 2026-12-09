package runtimeidentity

import (
	"crypto/ed25519"
	"crypto/sha256"
	"crypto/subtle"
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
	MaxBootstrapTTL        = 5 * time.Minute
	MaxConnectionTicketTTL = 2 * time.Minute
)

const RuntimeKeyAssurance = "urn:praxis:assurance:runtime-key-possession"

type CapabilityGrant struct {
	Capability string   `json:"capability"`
	DataScopes []string `json:"data_scopes"`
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
		if !ValidCapability(grant.Capability) || grant.Capability == previous || len(grant.DataScopes) == 0 || len(grant.DataScopes) > 5 {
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

func (value BootstrapSpec) Validate(now time.Time) error {
	now = now.UTC()
	if !ValidIdentity(value.TenantID) || !ValidIdentity(value.UserID) || !ValidIdentity(value.RuntimeID) || !ValidIdentity(value.ExecutionProfile) ||
		!ValidOptionalNodeID(value.NodeID) || !ValidIdentity(value.Audience) || !digestPattern.MatchString(value.ImageDigest) ||
		!ValidFencingToken(value.FencingToken) || value.Authorization.Validate() != nil ||
		value.ExpiresAt.IsZero() || !value.ExpiresAt.After(now) || value.ExpiresAt.After(now.Add(MaxBootstrapTTL)) {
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
	RuntimePublicKey    ed25519.PublicKey
	PublicKeyThumbprint string
}

func (value Bootstrap) Consumed() bool {
	return !value.ConsumedAt.IsZero()
}

func (value Bootstrap) SecretMatches(hash [32]byte) bool {
	return subtle.ConstantTimeCompare(value.SecretHash[:], hash[:]) == 1
}

type BootstrapExchange struct {
	BootstrapID string
	SecretHash  [32]byte
	PublicKey   ed25519.PublicKey
	Nonce       []byte
	Signature   []byte
	Now         time.Time
}

func (value BootstrapExchange) Normalize() BootstrapExchange {
	value.BootstrapID = strings.TrimSpace(value.BootstrapID)
	value.PublicKey = append(ed25519.PublicKey(nil), value.PublicKey...)
	value.Nonce = append([]byte(nil), value.Nonce...)
	value.Signature = append([]byte(nil), value.Signature...)
	value.Now = value.Now.UTC()
	return value
}

func (value BootstrapExchange) ValidateProof() error {
	if !ValidIdentity(value.BootstrapID) || len(value.PublicKey) != ed25519.PublicKeySize ||
		len(value.Nonce) < 16 || len(value.Nonce) > 64 || len(value.Signature) != ed25519.SignatureSize || value.Now.IsZero() {
		return ErrInvalid
	}
	if !ed25519.Verify(value.PublicKey, BootstrapProof(value.BootstrapID, value.PublicKey, value.Nonce), value.Signature) {
		return ErrForbidden
	}
	return nil
}

func BootstrapProof(bootstrapID string, publicKey ed25519.PublicKey, nonce []byte) []byte {
	return []byte("praxis-runtime-bootstrap-proof-v1\n" + strings.TrimSpace(bootstrapID) + "\n" +
		base64.RawURLEncoding.EncodeToString(publicKey) + "\n" + base64.RawURLEncoding.EncodeToString(nonce))
}

func PublicKeyThumbprint(publicKey ed25519.PublicKey) (string, error) {
	if len(publicKey) != ed25519.PublicKeySize {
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

func (value ConnectionTicketClaims) Validate(now time.Time) error {
	now = now.UTC()
	issuer := strings.TrimRight(strings.TrimSpace(value.Issuer), "/")
	if issuer == "" || value.Subject != "runtime:"+strings.TrimSpace(value.RuntimeID) ||
		!ValidIdentity(value.Audience) || !ValidIdentity(value.AuthorizedParty) || !ValidIdentity(value.TokenID) ||
		!ValidIdentity(value.TenantID) || !ValidIdentity(value.UserID) || !ValidIdentity(value.RuntimeID) || !ValidIdentity(value.ExecutionProfile) ||
		!ValidIdentity(value.NodeID) || !ValidIdentity(value.RouteID) || !ValidIdentity(value.Purpose) || !ValidAuthorizationRevision(value.AuthorizationRevision) || !ValidPublicKeyThumbprint(value.ProofKeyThumbprint) ||
		value.IssuedAt.IsZero() || !value.ExpiresAt.After(value.IssuedAt) || value.ExpiresAt.Sub(value.IssuedAt) > MaxConnectionTicketTTL ||
		now.Before(value.IssuedAt.Add(-30*time.Second)) || !now.Before(value.ExpiresAt) {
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
	if issuer == "" || value.BootstrapID == "" || value.ConsumedAt.IsZero() || value.PublicKeyThumbprint == "" || ttl <= 0 {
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
		IssuedAt:            value.ConsumedAt.UTC(), ExpiresAt: value.ConsumedAt.UTC().Add(ttl),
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
