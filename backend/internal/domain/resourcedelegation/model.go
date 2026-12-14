package resourcedelegation

import (
	"crypto/sha256"
	"encoding/hex"
	"errors"
	"math"
	"regexp"
	"strconv"
	"strings"
	"time"
)

var (
	ErrInvalid   = errors.New("invalid resource delegation")
	ErrForbidden = errors.New("resource delegation forbidden")
	ErrConflict  = errors.New("resource delegation conflict")
	ErrNotFound  = errors.New("resource delegation not found")
)

const (
	ControlAudience                       = "praxis-control"
	RuntimeWorkspaceResource              = "runtime_workspace"
	OperateAction                         = "operate"
	MinimumValidity                       = 5 * time.Minute
	MaximumValidity                       = 90 * 24 * time.Hour
	MaximumAccessTokenTTL                 = 90 * time.Second
	MaximumExchangeRateLimitRequests      = 10_000
	MaximumExchangeRateLimitWindowSeconds = 3_600
	DelegatedPrincipalType                = "delegated_service"
	DelegatedAssurance                    = "urn:praxis:assurance:explicit-resource-delegation"
	MaxResourceDelegationPageSize         = 100
)

var (
	identifierPattern            = regexp.MustCompile(`^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$`)
	authorizationRevisionPattern = regexp.MustCompile(`^[A-Za-z0-9][A-Za-z0-9._:-]{0,255}$`)
	sha256HexPattern             = regexp.MustCompile(`^[0-9a-f]{64}$`)
	idempotencyKeyPattern        = regexp.MustCompile(`^[A-Za-z0-9][A-Za-z0-9._:-]{7,127}$`)
)

type ResourceDelegationCursor struct {
	CreatedAt    time.Time
	DelegationID string
}

func (value ResourceDelegationCursor) Normalize() ResourceDelegationCursor {
	value.CreatedAt = value.CreatedAt.UTC()
	value.DelegationID = strings.TrimSpace(value.DelegationID)
	return value
}

func (value ResourceDelegationCursor) Validate() error {
	value = value.Normalize()
	if value.CreatedAt.IsZero() && value.DelegationID == "" {
		return nil
	}
	if value.CreatedAt.IsZero() || !ValidIdentifier(value.DelegationID) {
		return ErrInvalid
	}
	return nil
}

type ExchangeDelegatedAccessOutput struct {
	AccessToken string
	ExpiresAt   time.Time
	WorkspaceID string
	Resource    string
	Action      string
	Purpose     Purpose
}

func (ExchangeDelegatedAccessOutput) String() string   { return "[redacted delegated access exchange]" }
func (ExchangeDelegatedAccessOutput) GoString() string { return "[redacted delegated access exchange]" }

type AccessTokenValue string

func (value AccessTokenValue) HasValidFormat() bool {
	return value != "" && string(value) == strings.TrimSpace(string(value)) && len(value) <= 16<<10
}

func (value AccessTokenValue) Valid() bool {
	return value.HasValidFormat() && !strings.ContainsAny(string(value), " \t\r\n")
}

type OperationReason string

func (value OperationReason) Valid() bool {
	trimmed := strings.TrimSpace(string(value))
	return len(trimmed) >= 3 && len(trimmed) <= 512 && !strings.ContainsAny(trimmed, "\x00\r\n<>&")
}

type IdempotencyKey string

func (value IdempotencyKey) Valid() bool {
	return idempotencyKeyPattern.MatchString(strings.TrimSpace(string(value)))
}

type ExpectedRevision int64

func (value ExpectedRevision) Valid() bool {
	return value >= 1 && value != math.MaxInt64
}

type ValidityWindow struct {
	ExpiresAt time.Time
	Now       time.Time
}

func (window ValidityWindow) Valid() bool {
	return !window.Now.IsZero() &&
		!window.ExpiresAt.Before(window.Now.Add(MinimumValidity)) &&
		!window.ExpiresAt.After(window.Now.Add(MaximumValidity))
}

type Purpose string

const (
	PurposeAgentExecution       Purpose = "agent_execution"
	PurposeAutomationExecution  Purpose = "automation_execution"
	PurposeIntegrationExecution Purpose = "integration_execution"
)

func (value Purpose) Validate() error {
	switch Purpose(strings.TrimSpace(string(value))) {
	case PurposeAgentExecution, PurposeAutomationExecution, PurposeIntegrationExecution:
		return nil
	default:
		return ErrInvalid
	}
}

type Status string

const (
	StatusActive  Status = "active"
	StatusRevoked Status = "revoked"
)

type Delegation struct {
	ID                           string
	TenantID                     string
	SubjectUserID                string
	ActorApplicationKey          string
	WorkspaceID                  string
	Audience                     string
	Resource                     string
	Action                       string
	Purpose                      Purpose
	SubjectAuthorizationRevision string
	Status                       Status
	Revision                     int64
	ExpiresAt                    time.Time
	CreatedBy                    string
	CreatedAt                    time.Time
	UpdatedAt                    time.Time
}

type CreateInput struct {
	ID                           string
	TenantID                     string
	SubjectUserID                string
	ActorApplicationKey          string
	WorkspaceID                  string
	Purpose                      Purpose
	SubjectAuthorizationRevision string
	ExpiresAt                    time.Time
	CreatedBy                    string
	Now                          time.Time
}

type AccessActor struct {
	ApplicationKey        string
	CredentialID          string
	AuthorizationRevision string
}

type AccessClaims struct {
	Issuer                          string
	TokenID                         string
	DelegationID                    string
	DelegationAuthorizationRevision string
	TenantID                        string
	UserID                          string
	WorkspaceID                     string
	Audience                        string
	Resource                        string
	Action                          string
	Purpose                         Purpose
	SubjectAuthorizationRevision    string
	Actor                           AccessActor
	IssuedAt                        time.Time
	ExpiresAt                       time.Time
}

type ExchangeRateLimitRequest struct {
	TenantID            string
	ActorApplicationKey string
	MaximumRequests     int64
	WindowSeconds       int64
}

func (value ExchangeRateLimitRequest) Normalize() ExchangeRateLimitRequest {
	value.TenantID = strings.TrimSpace(value.TenantID)
	value.ActorApplicationKey = strings.TrimSpace(value.ActorApplicationKey)
	return value
}

func (value ExchangeRateLimitRequest) HasValidTarget() bool {
	return ValidIdentifier(value.TenantID) && ValidIdentifier(value.ActorApplicationKey)
}

func (value ExchangeRateLimitRequest) HasValidQuota() bool {
	return value.MaximumRequests >= 1 && value.MaximumRequests <= MaximumExchangeRateLimitRequests
}

func (value ExchangeRateLimitRequest) HasValidWindow() bool {
	return value.WindowSeconds >= 1 && value.WindowSeconds <= MaximumExchangeRateLimitWindowSeconds
}

func (value ExchangeRateLimitRequest) Validate() error {
	value = value.Normalize()
	if !value.HasValidTarget() || !value.HasValidQuota() || !value.HasValidWindow() {
		return ErrInvalid
	}
	return nil
}

type ExchangeRateLimitDecision struct {
	Allowed    bool
	RetryAfter time.Duration
}

func (value ExchangeRateLimitDecision) Validate() error {
	if value.Allowed {
		if value.RetryAfter != 0 {
			return ErrInvalid
		}
		return nil
	}
	if value.RetryAfter <= 0 || value.RetryAfter > time.Hour {
		return ErrInvalid
	}
	return nil
}

type AccessExchangeEvent struct {
	TenantID                   string
	DelegationID               string
	DelegationRevision         string
	SubjectUserID              string
	ActorApplicationKey        string
	ActorCredentialID          string
	ActorAuthorizationRevision string
	WorkspaceID                string
	TokenIDHash                string
	IssuedAt                   time.Time
	ExpiresAt                  time.Time
}

func (value AccessExchangeEvent) Normalize() AccessExchangeEvent {
	value.TenantID = strings.TrimSpace(value.TenantID)
	value.DelegationID = strings.TrimSpace(value.DelegationID)
	value.DelegationRevision = strings.TrimSpace(value.DelegationRevision)
	value.SubjectUserID = strings.TrimSpace(value.SubjectUserID)
	value.ActorApplicationKey = strings.TrimSpace(value.ActorApplicationKey)
	value.ActorCredentialID = strings.TrimSpace(value.ActorCredentialID)
	value.ActorAuthorizationRevision = strings.TrimSpace(value.ActorAuthorizationRevision)
	value.WorkspaceID = strings.TrimSpace(value.WorkspaceID)
	value.TokenIDHash = strings.TrimSpace(value.TokenIDHash)
	value.IssuedAt = value.IssuedAt.UTC()
	value.ExpiresAt = value.ExpiresAt.UTC()
	return value
}

func (value AccessExchangeEvent) HasValidRevisionsAndDigest() bool {
	return authorizationRevisionPattern.MatchString(value.DelegationRevision) &&
		authorizationRevisionPattern.MatchString(value.ActorAuthorizationRevision) &&
		sha256HexPattern.MatchString(value.TokenIDHash)
}

func (value AccessExchangeEvent) HasValidLifetime() bool {
	return !value.IssuedAt.IsZero() &&
		value.ExpiresAt.After(value.IssuedAt) &&
		value.ExpiresAt.Sub(value.IssuedAt) <= MaximumAccessTokenTTL
}

func (value AccessExchangeEvent) Validate() error {
	value = value.Normalize()
	if !validIdentifiers(value.TenantID, value.DelegationID, value.SubjectUserID, value.ActorApplicationKey,
		value.ActorCredentialID, value.WorkspaceID) ||
		!value.HasValidRevisionsAndDigest() || !value.HasValidLifetime() {
		return ErrInvalid
	}
	return nil
}

func (AccessExchangeEvent) String() string   { return "[redacted delegated access exchange event]" }
func (AccessExchangeEvent) GoString() string { return "[redacted delegated access exchange event]" }

func (value AccessClaims) Normalize() AccessClaims {
	value.Issuer = strings.TrimRight(strings.TrimSpace(value.Issuer), "/")
	value.TokenID = strings.TrimSpace(value.TokenID)
	value.DelegationID = strings.TrimSpace(value.DelegationID)
	value.DelegationAuthorizationRevision = strings.TrimSpace(value.DelegationAuthorizationRevision)
	value.TenantID = strings.TrimSpace(value.TenantID)
	value.UserID = strings.TrimSpace(value.UserID)
	value.WorkspaceID = strings.TrimSpace(value.WorkspaceID)
	value.Audience = strings.TrimSpace(value.Audience)
	value.Resource = strings.TrimSpace(value.Resource)
	value.Action = strings.TrimSpace(value.Action)
	value.Purpose = Purpose(strings.TrimSpace(string(value.Purpose)))
	value.SubjectAuthorizationRevision = strings.TrimSpace(value.SubjectAuthorizationRevision)
	value.Actor.ApplicationKey = strings.TrimSpace(value.Actor.ApplicationKey)
	value.Actor.CredentialID = strings.TrimSpace(value.Actor.CredentialID)
	value.Actor.AuthorizationRevision = strings.TrimSpace(value.Actor.AuthorizationRevision)
	value.IssuedAt = value.IssuedAt.UTC()
	value.ExpiresAt = value.ExpiresAt.UTC()
	return value
}

func (value AccessClaims) HasValidRevisions() bool {
	return authorizationRevisionPattern.MatchString(value.DelegationAuthorizationRevision) &&
		authorizationRevisionPattern.MatchString(value.SubjectAuthorizationRevision) &&
		authorizationRevisionPattern.MatchString(value.Actor.AuthorizationRevision)
}

func (value AccessClaims) HasFixedGrantScope() bool {
	return value.Audience == ControlAudience &&
		value.Resource == RuntimeWorkspaceResource &&
		value.Action == OperateAction
}

func (value AccessClaims) HasValidLifetime() bool {
	return !value.IssuedAt.IsZero() &&
		value.ExpiresAt.After(value.IssuedAt) &&
		value.ExpiresAt.Sub(value.IssuedAt) <= MaximumAccessTokenTTL
}

func (value AccessClaims) IsActiveAt(now time.Time) bool {
	return !now.Before(value.IssuedAt.Add(-30*time.Second)) &&
		now.Before(value.ExpiresAt)
}

func (value AccessClaims) Validate(now time.Time) error {
	value = value.Normalize()
	now = now.UTC()
	if value.Issuer == "" || !validIdentifiers(
		value.TokenID, value.DelegationID, value.TenantID, value.UserID, value.WorkspaceID,
		value.Actor.ApplicationKey, value.Actor.CredentialID,
	) || !value.HasValidRevisions() || !value.HasFixedGrantScope() {
		return ErrInvalid
	}
	if value.Purpose.Validate() != nil || !value.HasValidLifetime() || !value.IsActiveAt(now) {
		return ErrInvalid
	}
	return nil
}

func (AccessClaims) String() string   { return "[redacted delegated access claims]" }
func (AccessClaims) GoString() string { return "[redacted delegated access claims]" }

func New(input CreateInput) (Delegation, error) {
	input.ID = strings.TrimSpace(input.ID)
	input.TenantID = strings.TrimSpace(input.TenantID)
	input.SubjectUserID = strings.TrimSpace(input.SubjectUserID)
	input.ActorApplicationKey = strings.TrimSpace(input.ActorApplicationKey)
	input.WorkspaceID = strings.TrimSpace(input.WorkspaceID)
	input.Purpose = Purpose(strings.TrimSpace(string(input.Purpose)))
	input.SubjectAuthorizationRevision = strings.TrimSpace(input.SubjectAuthorizationRevision)
	input.CreatedBy = strings.TrimSpace(input.CreatedBy)
	input.ExpiresAt = input.ExpiresAt.UTC()
	input.Now = input.Now.UTC()
	if input.Now.IsZero() || input.ExpiresAt.Before(input.Now.Add(MinimumValidity)) ||
		input.ExpiresAt.After(input.Now.Add(MaximumValidity)) {
		return Delegation{}, ErrInvalid
	}
	value := Delegation{
		ID: input.ID, TenantID: input.TenantID, SubjectUserID: input.SubjectUserID,
		ActorApplicationKey: input.ActorApplicationKey, WorkspaceID: input.WorkspaceID,
		Audience: ControlAudience, Resource: RuntimeWorkspaceResource, Action: OperateAction,
		Purpose: input.Purpose, SubjectAuthorizationRevision: input.SubjectAuthorizationRevision,
		Status: StatusActive, Revision: 1, ExpiresAt: input.ExpiresAt,
		CreatedBy: input.CreatedBy, CreatedAt: input.Now, UpdatedAt: input.Now,
	}.Normalize()
	if value.Validate() != nil {
		return Delegation{}, ErrInvalid
	}
	return value, nil
}

func (value Delegation) Normalize() Delegation {
	value.ID = strings.TrimSpace(value.ID)
	value.TenantID = strings.TrimSpace(value.TenantID)
	value.SubjectUserID = strings.TrimSpace(value.SubjectUserID)
	value.ActorApplicationKey = strings.TrimSpace(value.ActorApplicationKey)
	value.WorkspaceID = strings.TrimSpace(value.WorkspaceID)
	value.Audience = strings.TrimSpace(value.Audience)
	value.Resource = strings.TrimSpace(value.Resource)
	value.Action = strings.TrimSpace(value.Action)
	value.Purpose = Purpose(strings.TrimSpace(string(value.Purpose)))
	value.SubjectAuthorizationRevision = strings.TrimSpace(value.SubjectAuthorizationRevision)
	value.Status = Status(strings.TrimSpace(string(value.Status)))
	value.CreatedBy = strings.TrimSpace(value.CreatedBy)
	value.ExpiresAt = value.ExpiresAt.UTC()
	value.CreatedAt = value.CreatedAt.UTC()
	value.UpdatedAt = value.UpdatedAt.UTC()
	return value
}

func (value Delegation) HasFixedGrantScope() bool {
	return value.Audience == ControlAudience &&
		value.Resource == RuntimeWorkspaceResource &&
		value.Action == OperateAction
}

func (value Delegation) HasValidAuthorizationMetadata() bool {
	return value.SubjectUserID == value.CreatedBy &&
		authorizationRevisionPattern.MatchString(value.SubjectAuthorizationRevision) &&
		value.Revision >= 1
}

func (value Delegation) HasValidTimestamps() bool {
	return !value.CreatedAt.IsZero() &&
		!value.UpdatedAt.Before(value.CreatedAt) &&
		ValidityWindow{ExpiresAt: value.ExpiresAt, Now: value.CreatedAt}.Valid()
}

func (value Delegation) Validate() error {
	value = value.Normalize()
	if !validIdentifiers(value.ID, value.TenantID, value.SubjectUserID, value.ActorApplicationKey, value.WorkspaceID, value.CreatedBy) ||
		!value.HasValidAuthorizationMetadata() || !value.HasFixedGrantScope() ||
		value.Purpose.Validate() != nil || !value.HasValidTimestamps() {
		return ErrInvalid
	}
	switch value.Status {
	case StatusActive, StatusRevoked:
		return nil
	default:
		return ErrInvalid
	}
}

func (value Delegation) IsActiveAt(now time.Time) bool {
	return value.Status == StatusActive && now.Before(value.ExpiresAt)
}

func (value Delegation) MatchesAuthorizationContext(actorApplicationKey, subjectAuthorizationRevision string) bool {
	return value.ActorApplicationKey == actorApplicationKey &&
		value.SubjectAuthorizationRevision == subjectAuthorizationRevision
}

func (value Delegation) Authorize(actorApplicationKey, subjectAuthorizationRevision string, now time.Time) error {
	value = value.Normalize()
	actorApplicationKey = strings.TrimSpace(actorApplicationKey)
	subjectAuthorizationRevision = strings.TrimSpace(subjectAuthorizationRevision)
	now = now.UTC()
	if value.Validate() != nil || now.IsZero() {
		return ErrInvalid
	}
	if !value.IsActiveAt(now) || !value.MatchesAuthorizationContext(actorApplicationKey, subjectAuthorizationRevision) {
		return ErrForbidden
	}
	return nil
}

func (value Delegation) MatchesCreatePrincipal(other Delegation) bool {
	return value.TenantID == other.TenantID &&
		value.SubjectUserID == other.SubjectUserID &&
		value.CreatedBy == other.CreatedBy
}

func (value Delegation) MatchesCreateTarget(other Delegation) bool {
	return value.ActorApplicationKey == other.ActorApplicationKey &&
		value.WorkspaceID == other.WorkspaceID &&
		value.Purpose == other.Purpose
}

func (value Delegation) MatchesCreateScope(other Delegation) bool {
	return value.Audience == other.Audience &&
		value.Resource == other.Resource &&
		value.Action == other.Action
}

func (value Delegation) MatchesCreateAuthorization(other Delegation) bool {
	return value.SubjectAuthorizationRevision == other.SubjectAuthorizationRevision &&
		value.ExpiresAt.Equal(other.ExpiresAt)
}

func (value Delegation) MatchesCreateRequest(other Delegation) bool {
	return value.MatchesCreatePrincipal(other) &&
		value.MatchesCreateTarget(other) &&
		value.MatchesCreateScope(other) &&
		value.MatchesCreateAuthorization(other)
}

func (value Delegation) MatchesOwnership(tenantID, userID, delegationID string) bool {
	return value.TenantID == tenantID &&
		value.SubjectUserID == userID &&
		value.ID == delegationID
}

func (value Delegation) MatchesRevoked(tenantID, userID, delegationID string, expectedRevision int64) bool {
	return value.MatchesOwnership(tenantID, userID, delegationID) &&
		value.Status == StatusRevoked &&
		value.Revision == expectedRevision+1
}

func (value Delegation) MatchesClaimIdentity(delegationRevision string, claims AccessClaims) bool {
	return delegationRevision == claims.DelegationAuthorizationRevision &&
		value.SubjectUserID == claims.UserID &&
		value.SubjectAuthorizationRevision == claims.SubjectAuthorizationRevision
}

func (value Delegation) MatchesClaimResource(claims AccessClaims) bool {
	return value.WorkspaceID == claims.WorkspaceID &&
		value.Audience == claims.Audience &&
		value.Resource == claims.Resource
}

func (value Delegation) MatchesClaimOperation(claims AccessClaims) bool {
	return value.Action == claims.Action &&
		value.Purpose == claims.Purpose &&
		!claims.ExpiresAt.After(value.ExpiresAt)
}

func (value Delegation) MatchesAccessClaims(delegationRevision string, claims AccessClaims) bool {
	return value.MatchesClaimIdentity(delegationRevision, claims) &&
		value.MatchesClaimResource(claims) &&
		value.MatchesClaimOperation(claims)
}

func (value Delegation) Revoke(expectedRevision int64, now time.Time) (Delegation, error) {
	value = value.Normalize()
	now = now.UTC()
	if value.Validate() != nil || now.IsZero() || !ExpectedRevision(expectedRevision).Valid() || value.Revision == math.MaxInt64 {
		return Delegation{}, ErrInvalid
	}
	if value.Revision != expectedRevision {
		return Delegation{}, ErrConflict
	}
	if value.Status != StatusActive {
		return Delegation{}, ErrForbidden
	}
	value.Status = StatusRevoked
	value.Revision++
	value.UpdatedAt = now
	if value.Validate() != nil {
		return Delegation{}, ErrInvalid
	}
	return value, nil
}

func (value Delegation) AuthorizationRevision() (string, error) {
	value = value.Normalize()
	if value.Validate() != nil {
		return "", ErrInvalid
	}
	hash := sha256.New()
	for _, part := range []string{
		value.ID, value.TenantID, value.SubjectUserID, value.ActorApplicationKey, value.WorkspaceID,
		value.Audience, value.Resource, value.Action, string(value.Purpose), value.SubjectAuthorizationRevision,
		string(value.Status), strconv.FormatInt(value.Revision, 10), strconv.FormatInt(value.ExpiresAt.UnixMilli(), 10),
	} {
		_, _ = hash.Write([]byte(part))
		_, _ = hash.Write([]byte{0})
	}
	return "dlg_" + hex.EncodeToString(hash.Sum(nil)), nil
}

func (Delegation) String() string { return "[redacted resource delegation]" }

func (Delegation) GoString() string { return "[redacted resource delegation]" }

func ValidIdentifier(value string) bool {
	return identifierPattern.MatchString(strings.TrimSpace(value))
}

func ValidAuthorizationRevision(value string) bool {
	return authorizationRevisionPattern.MatchString(strings.TrimSpace(value))
}

func validIdentifiers(values ...string) bool {
	for _, value := range values {
		if !ValidIdentifier(value) {
			return false
		}
	}
	return true
}
