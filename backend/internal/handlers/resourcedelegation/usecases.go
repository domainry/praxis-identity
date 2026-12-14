package resourcedelegation

import (
	"context"
	"crypto/sha256"
	"encoding/hex"
	"strings"
	"time"

	domain "github.com/domainry/praxis-identity/internal/domain/resourcedelegation"
)

const MaxResourceDelegationPageSize = domain.MaxResourceDelegationPageSize

type ResourceDelegationCursor = domain.ResourceDelegationCursor
type ExchangeDelegatedAccessOutput = domain.ExchangeDelegatedAccessOutput

type ValidateServiceActorInput struct {
	TenantID       string
	ApplicationKey string
}

type ValidateWorkspaceOwnershipInput struct {
	TenantID    string
	UserID      string
	WorkspaceID string
}

type ListResourceDelegationsCapabilities interface {
	ListResourceDelegations(context.Context, string, string, ResourceDelegationCursor, uint16) ([]domain.Delegation, error)
}

func ListResourceDelegations(
	ctx context.Context,
	capabilities ListResourceDelegationsCapabilities,
	tenantID string,
	userID string,
	after ResourceDelegationCursor,
	limit uint16,
) ([]domain.Delegation, error) {
	tenantID = strings.TrimSpace(tenantID)
	userID = strings.TrimSpace(userID)
	after = after.Normalize()
	if ctx == nil || capabilities == nil || after.Validate() != nil {
		return nil, domain.ErrInvalid
	}
	if !domain.ValidIdentifier(tenantID) || !domain.ValidIdentifier(userID) {
		return nil, domain.ErrInvalid
	}
	if limit == 0 || limit > MaxResourceDelegationPageSize+1 {
		return nil, domain.ErrInvalid
	}
	values, err := capabilities.ListResourceDelegations(ctx, tenantID, userID, after, limit)
	if err != nil {
		return nil, err
	}
	for index := range values {
		values[index] = values[index].Normalize()
		if values[index].Validate() != nil || values[index].TenantID != tenantID || values[index].SubjectUserID != userID {
			return nil, domain.ErrInvalid
		}
		if index > 0 && !resourceDelegationOrderBefore(values[index-1], values[index]) {
			return nil, domain.ErrInvalid
		}
	}
	return values, nil
}

func resourceDelegationOrderBefore(left, right domain.Delegation) bool {
	if left.CreatedAt.Equal(right.CreatedAt) {
		return left.ID < right.ID
	}
	return left.CreatedAt.After(right.CreatedAt)
}

type CreateResourceDelegationCapabilities interface {
	ValidateServiceActor(context.Context, ValidateServiceActorInput) error
	ValidateWorkspaceOwnership(context.Context, ValidateWorkspaceOwnershipInput) error
	NewResourceDelegationID() (string, error)
	CreateResourceDelegation(context.Context, CreateResourceDelegationMutation) (domain.Delegation, bool, error)
}

type CreateResourceDelegationInput struct {
	Assurance             domain.ActionProof
	TenantID              string
	UserID                string
	AuthorizationRevision string
	ActorApplicationKey   string
	WorkspaceID           string
	Purpose               domain.Purpose
	ExpiresAt             time.Time
	Reason                string
	IdempotencyKey        string
	Now                   time.Time
}

type CreateResourceDelegationMutation struct {
	Assurance      domain.ActionProof
	Delegation     domain.Delegation
	Reason         string
	IdempotencyKey string
}

func CreateResourceDelegation(
	ctx context.Context,
	capabilities CreateResourceDelegationCapabilities,
	input CreateResourceDelegationInput,
) (domain.Delegation, bool, error) {
	input = normalizeCreateInput(input)
	if capabilities == nil || ctx == nil {
		return domain.Delegation{}, false, domain.ErrInvalid
	}
	intent, err := CreateIntent(input)
	if err != nil {
		return domain.Delegation{}, false, err
	}
	if input.Assurance.Validate(input.Now) != nil || input.Assurance.IntentDigest != intent.Digest() {
		return domain.Delegation{}, false, domain.ErrAssuranceRequired
	}
	if err := capabilities.ValidateServiceActor(ctx, ValidateServiceActorInput{
		TenantID: input.TenantID, ApplicationKey: input.ActorApplicationKey,
	}); err != nil {
		return domain.Delegation{}, false, err
	}
	if err := capabilities.ValidateWorkspaceOwnership(ctx, ValidateWorkspaceOwnershipInput{
		TenantID: input.TenantID, UserID: input.UserID, WorkspaceID: input.WorkspaceID,
	}); err != nil {
		return domain.Delegation{}, false, err
	}
	delegationID, err := capabilities.NewResourceDelegationID()
	if err != nil {
		return domain.Delegation{}, false, err
	}
	delegation, err := domain.New(domain.CreateInput{
		ID: delegationID, TenantID: input.TenantID, SubjectUserID: input.UserID,
		ActorApplicationKey: input.ActorApplicationKey, WorkspaceID: input.WorkspaceID,
		Purpose: input.Purpose, SubjectAuthorizationRevision: input.AuthorizationRevision,
		ExpiresAt: input.ExpiresAt, CreatedBy: input.UserID, Now: input.Now,
	})
	if err != nil {
		return domain.Delegation{}, false, err
	}
	stored, replayed, err := capabilities.CreateResourceDelegation(ctx, CreateResourceDelegationMutation{
		Delegation: delegation, Reason: input.Reason, IdempotencyKey: input.IdempotencyKey, Assurance: input.Assurance,
	})
	if err != nil {
		return domain.Delegation{}, false, err
	}
	stored = stored.Normalize()
	if stored.Validate() != nil || !stored.MatchesCreateRequest(delegation) || !replayed && stored.ID != delegation.ID {
		return domain.Delegation{}, false, domain.ErrInvalid
	}
	return stored, replayed, nil
}

type RevokeResourceDelegationCapabilities interface {
	RevokeResourceDelegation(context.Context, RevokeResourceDelegationMutation) (domain.Delegation, bool, error)
}

type RevokeResourceDelegationInput struct {
	Assurance             domain.ActionProof
	TenantID              string
	UserID                string
	AuthorizationRevision string
	DelegationID          string
	ExpectedRevision      int64
	Reason                string
	IdempotencyKey        string
	Now                   time.Time
}

type RevokeResourceDelegationMutation struct {
	Assurance             domain.ActionProof
	TenantID              string
	UserID                string
	AuthorizationRevision string
	DelegationID          string
	ExpectedRevision      int64
	Reason                string
	IdempotencyKey        string
	Now                   time.Time
}

func RevokeResourceDelegation(
	ctx context.Context,
	capabilities RevokeResourceDelegationCapabilities,
	input RevokeResourceDelegationInput,
) (domain.Delegation, bool, error) {
	input.TenantID = strings.TrimSpace(input.TenantID)
	input.UserID = strings.TrimSpace(input.UserID)
	input.AuthorizationRevision = strings.TrimSpace(input.AuthorizationRevision)
	input.DelegationID = strings.TrimSpace(input.DelegationID)
	input.Reason = strings.TrimSpace(input.Reason)
	input.IdempotencyKey = strings.TrimSpace(input.IdempotencyKey)
	input.Now = input.Now.UTC()
	if capabilities == nil || ctx == nil {
		return domain.Delegation{}, false, domain.ErrInvalid
	}
	intent, err := RevokeIntent(input)
	if err != nil {
		return domain.Delegation{}, false, err
	}
	if input.Assurance.Validate(input.Now) != nil || input.Assurance.IntentDigest != intent.Digest() {
		return domain.Delegation{}, false, domain.ErrAssuranceRequired
	}
	stored, replayed, err := capabilities.RevokeResourceDelegation(ctx, RevokeResourceDelegationMutation{
		TenantID: input.TenantID, UserID: input.UserID, AuthorizationRevision: input.AuthorizationRevision,
		DelegationID: input.DelegationID, ExpectedRevision: input.ExpectedRevision,
		Reason: input.Reason, IdempotencyKey: input.IdempotencyKey, Now: input.Now, Assurance: input.Assurance,
	})
	if err != nil {
		return domain.Delegation{}, false, err
	}
	stored = stored.Normalize()
	if stored.Validate() != nil || !stored.MatchesRevoked(input.TenantID, input.UserID, input.DelegationID, input.ExpectedRevision) {
		return domain.Delegation{}, false, domain.ErrInvalid
	}
	return stored, replayed, nil
}

type AuthorizeDelegatedAccessCapabilities interface {
	LoadResourceDelegation(context.Context, string, string) (domain.Delegation, error)
	ResolveSubjectAuthorization(context.Context, string, string) (string, error)
	ValidateServiceActor(context.Context, ValidateServiceActorInput) error
}

type ExchangeDelegatedAccessCapabilities interface {
	LoadResourceDelegation(context.Context, string, string) (domain.Delegation, error)
	ResolveSubjectAuthorization(context.Context, string, string) (string, error)
	ValidateServiceActor(context.Context, ValidateServiceActorInput) error
	AllowDelegatedAccessExchange(context.Context, domain.ExchangeRateLimitRequest) (domain.ExchangeRateLimitDecision, error)
	RecordDelegatedAccessExchange(context.Context, domain.AccessExchangeEvent) error
	NewDelegatedAccessTokenID() (string, error)
	IssueDelegatedAccess(domain.AccessClaims) (string, error)
}

type AuthorizeDelegatedAccessInput struct {
	TenantID                   string
	DelegationID               string
	ActorApplicationKey        string
	ActorCredentialID          string
	ActorAuthorizationRevision string
	Now                        time.Time
}

type DelegatedAccessAuthorization struct {
	Delegation                 domain.Delegation
	DelegationRevision         string
	ActorCredentialID          string
	ActorAuthorizationRevision string
}

type ExchangeDelegatedAccessInput struct {
	TenantID                   string
	DelegationID               string
	ActorApplicationKey        string
	ActorCredentialID          string
	ActorAuthorizationRevision string
	Issuer                     string
	TTL                        time.Duration
	Now                        time.Time
}

func ExchangeDelegatedAccess(
	ctx context.Context,
	capabilities ExchangeDelegatedAccessCapabilities,
	input ExchangeDelegatedAccessInput,
) (ExchangeDelegatedAccessOutput, error) {
	input.TenantID = strings.TrimSpace(input.TenantID)
	input.DelegationID = strings.TrimSpace(input.DelegationID)
	input.ActorApplicationKey = strings.TrimSpace(input.ActorApplicationKey)
	input.ActorCredentialID = strings.TrimSpace(input.ActorCredentialID)
	input.ActorAuthorizationRevision = strings.TrimSpace(input.ActorAuthorizationRevision)
	input.Issuer = strings.TrimRight(strings.TrimSpace(input.Issuer), "/")
	input.Now = input.Now.UTC()
	if ctx == nil || capabilities == nil || input.Issuer == "" {
		return ExchangeDelegatedAccessOutput{}, domain.ErrInvalid
	}
	if input.TTL <= 0 || input.TTL > domain.MaximumAccessTokenTTL || input.Now.IsZero() {
		return ExchangeDelegatedAccessOutput{}, domain.ErrInvalid
	}
	authorized, err := AuthorizeDelegatedAccess(ctx, capabilities, AuthorizeDelegatedAccessInput{
		TenantID: input.TenantID, DelegationID: input.DelegationID,
		ActorApplicationKey: input.ActorApplicationKey, ActorCredentialID: input.ActorCredentialID,
		ActorAuthorizationRevision: input.ActorAuthorizationRevision, Now: input.Now,
	})
	if err != nil {
		return ExchangeDelegatedAccessOutput{}, err
	}
	tokenID, err := capabilities.NewDelegatedAccessTokenID()
	if err != nil {
		return ExchangeDelegatedAccessOutput{}, err
	}
	claims := domain.AccessClaims{
		Issuer: input.Issuer, TokenID: tokenID,
		DelegationID: authorized.Delegation.ID, DelegationAuthorizationRevision: authorized.DelegationRevision,
		TenantID: authorized.Delegation.TenantID, UserID: authorized.Delegation.SubjectUserID,
		WorkspaceID: authorized.Delegation.WorkspaceID, Audience: authorized.Delegation.Audience,
		Resource: authorized.Delegation.Resource, Action: authorized.Delegation.Action, Purpose: authorized.Delegation.Purpose,
		SubjectAuthorizationRevision: authorized.Delegation.SubjectAuthorizationRevision,
		Actor: domain.AccessActor{
			ApplicationKey: authorized.Delegation.ActorApplicationKey, CredentialID: authorized.ActorCredentialID,
			AuthorizationRevision: authorized.ActorAuthorizationRevision,
		},
		IssuedAt: input.Now, ExpiresAt: input.Now.Add(input.TTL).Truncate(time.Second),
	}.Normalize()
	if expiration := authorized.Delegation.ExpiresAt.Truncate(time.Second); expiration.Before(claims.ExpiresAt) {
		claims.ExpiresAt = expiration
	}
	if !claims.ExpiresAt.After(input.Now) {
		return ExchangeDelegatedAccessOutput{}, domain.ErrForbidden
	}
	if claims.Validate(input.Now) != nil {
		return ExchangeDelegatedAccessOutput{}, domain.ErrInvalid
	}
	accessToken, err := capabilities.IssueDelegatedAccess(claims)
	if err != nil {
		return ExchangeDelegatedAccessOutput{}, err
	}
	if !domain.AccessTokenValue(accessToken).Valid() {
		return ExchangeDelegatedAccessOutput{}, domain.ErrInvalid
	}
	tokenIDHash := sha256.Sum256([]byte(claims.TokenID))
	if err := capabilities.RecordDelegatedAccessExchange(ctx, domain.AccessExchangeEvent{
		TenantID: claims.TenantID, DelegationID: claims.DelegationID,
		DelegationRevision: claims.DelegationAuthorizationRevision, SubjectUserID: claims.UserID,
		ActorApplicationKey: claims.Actor.ApplicationKey, ActorCredentialID: claims.Actor.CredentialID,
		ActorAuthorizationRevision: claims.Actor.AuthorizationRevision, WorkspaceID: claims.WorkspaceID,
		TokenIDHash: hex.EncodeToString(tokenIDHash[:]), IssuedAt: claims.IssuedAt, ExpiresAt: claims.ExpiresAt,
	}); err != nil {
		accessToken = ""
		return ExchangeDelegatedAccessOutput{}, err
	}
	return ExchangeDelegatedAccessOutput{
		AccessToken: accessToken, ExpiresAt: claims.ExpiresAt, WorkspaceID: claims.WorkspaceID,
		Resource: claims.Resource, Action: claims.Action, Purpose: claims.Purpose,
	}, nil
}

func AuthorizeDelegatedAccess(
	ctx context.Context,
	capabilities AuthorizeDelegatedAccessCapabilities,
	input AuthorizeDelegatedAccessInput,
) (DelegatedAccessAuthorization, error) {
	input.TenantID = strings.TrimSpace(input.TenantID)
	input.DelegationID = strings.TrimSpace(input.DelegationID)
	input.ActorApplicationKey = strings.TrimSpace(input.ActorApplicationKey)
	input.ActorCredentialID = strings.TrimSpace(input.ActorCredentialID)
	input.ActorAuthorizationRevision = strings.TrimSpace(input.ActorAuthorizationRevision)
	input.Now = input.Now.UTC()
	if capabilities == nil || ctx == nil || input.Now.IsZero() {
		return DelegatedAccessAuthorization{}, domain.ErrInvalid
	}
	if !domain.ValidIdentifier(input.TenantID) || !domain.ValidIdentifier(input.DelegationID) || !domain.ValidIdentifier(input.ActorApplicationKey) {
		return DelegatedAccessAuthorization{}, domain.ErrInvalid
	}
	if !domain.ValidIdentifier(input.ActorCredentialID) || !domain.ValidAuthorizationRevision(input.ActorAuthorizationRevision) {
		return DelegatedAccessAuthorization{}, domain.ErrInvalid
	}
	delegation, err := capabilities.LoadResourceDelegation(ctx, input.TenantID, input.DelegationID)
	if err != nil {
		return DelegatedAccessAuthorization{}, err
	}
	delegation = delegation.Normalize()
	if delegation.Validate() != nil || delegation.TenantID != input.TenantID {
		return DelegatedAccessAuthorization{}, domain.ErrForbidden
	}
	currentRevision, err := capabilities.ResolveSubjectAuthorization(ctx, delegation.TenantID, delegation.SubjectUserID)
	if err != nil {
		return DelegatedAccessAuthorization{}, err
	}
	currentRevision = strings.TrimSpace(currentRevision)
	if err := delegation.Authorize(input.ActorApplicationKey, currentRevision, input.Now); err != nil {
		return DelegatedAccessAuthorization{}, err
	}
	if err := capabilities.ValidateServiceActor(ctx, ValidateServiceActorInput{
		TenantID: delegation.TenantID, ApplicationKey: delegation.ActorApplicationKey,
	}); err != nil {
		return DelegatedAccessAuthorization{}, err
	}
	delegationRevision, err := delegation.AuthorizationRevision()
	if err != nil {
		return DelegatedAccessAuthorization{}, err
	}
	return DelegatedAccessAuthorization{
		Delegation: delegation, DelegationRevision: delegationRevision,
		ActorCredentialID:          input.ActorCredentialID,
		ActorAuthorizationRevision: input.ActorAuthorizationRevision,
	}, nil
}

func normalizeCreateInput(input CreateResourceDelegationInput) CreateResourceDelegationInput {
	input.TenantID = strings.TrimSpace(input.TenantID)
	input.UserID = strings.TrimSpace(input.UserID)
	input.AuthorizationRevision = strings.TrimSpace(input.AuthorizationRevision)
	input.ActorApplicationKey = strings.TrimSpace(input.ActorApplicationKey)
	input.WorkspaceID = strings.TrimSpace(input.WorkspaceID)
	input.Purpose = domain.Purpose(strings.TrimSpace(string(input.Purpose)))
	input.Reason = strings.TrimSpace(input.Reason)
	input.IdempotencyKey = strings.TrimSpace(input.IdempotencyKey)
	input.ExpiresAt = input.ExpiresAt.UTC()
	input.Now = input.Now.UTC()
	return input
}
