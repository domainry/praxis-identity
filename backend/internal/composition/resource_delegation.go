package composition

import (
	"context"
	"time"

	domain "github.com/domainry/praxis-identity/internal/domain/resourcedelegation"
	handlers "github.com/domainry/praxis-identity/internal/handlers/resourcedelegation"
	delegationhttp "github.com/domainry/praxis-identity/internal/httpapi/resourcedelegation"
	delegationbindings "github.com/domainry/praxis-identity/internal/runtimebindings/resourcedelegation"
)

type delegationManagementOperationsAdapter struct {
	create *delegationbindings.CreateBindings
	store  *delegationbindings.SQLStore
}

func (adapter delegationManagementOperationsAdapter) ListResourceDelegations(
	ctx context.Context,
	tenantID string,
	userID string,
	after domain.ResourceDelegationCursor,
	limit uint16,
) ([]domain.Delegation, error) {
	return handlers.ListResourceDelegations(ctx, adapter.store, tenantID, userID, after, limit)
}

func (delegationManagementOperationsAdapter) CreateIntent(input delegationhttp.CreateDelegationCommand) (domain.ActionIntent, error) {
	return handlers.CreateIntent(handlers.CreateResourceDelegationInput{
		Assurance: input.Assurance, TenantID: input.TenantID, UserID: input.UserID,
		AuthorizationRevision: input.AuthorizationRevision, ActorApplicationKey: input.ActorApplicationKey,
		WorkspaceID: input.WorkspaceID, Purpose: input.Purpose, ExpiresAt: input.ExpiresAt,
		Reason: input.Reason, IdempotencyKey: input.IdempotencyKey, Now: input.Now,
	})
}

func (adapter delegationManagementOperationsAdapter) CreateResourceDelegation(ctx context.Context, input delegationhttp.CreateDelegationCommand) (domain.Delegation, bool, error) {
	return handlers.CreateResourceDelegation(ctx, adapter.create, handlers.CreateResourceDelegationInput{
		Assurance: input.Assurance, TenantID: input.TenantID, UserID: input.UserID,
		AuthorizationRevision: input.AuthorizationRevision, ActorApplicationKey: input.ActorApplicationKey,
		WorkspaceID: input.WorkspaceID, Purpose: input.Purpose, ExpiresAt: input.ExpiresAt,
		Reason: input.Reason, IdempotencyKey: input.IdempotencyKey, Now: input.Now,
	})
}

func (delegationManagementOperationsAdapter) RevokeIntent(input delegationhttp.RevokeDelegationCommand) (domain.ActionIntent, error) {
	return handlers.RevokeIntent(handlers.RevokeResourceDelegationInput{
		Assurance: input.Assurance, TenantID: input.TenantID, UserID: input.UserID,
		AuthorizationRevision: input.AuthorizationRevision, DelegationID: input.DelegationID,
		ExpectedRevision: input.ExpectedRevision, Reason: input.Reason,
		IdempotencyKey: input.IdempotencyKey, Now: input.Now,
	})
}

func (adapter delegationManagementOperationsAdapter) RevokeResourceDelegation(ctx context.Context, input delegationhttp.RevokeDelegationCommand) (domain.Delegation, bool, error) {
	return handlers.RevokeResourceDelegation(ctx, adapter.store, handlers.RevokeResourceDelegationInput{
		Assurance: input.Assurance, TenantID: input.TenantID, UserID: input.UserID,
		AuthorizationRevision: input.AuthorizationRevision, DelegationID: input.DelegationID,
		ExpectedRevision: input.ExpectedRevision, Reason: input.Reason,
		IdempotencyKey: input.IdempotencyKey, Now: input.Now,
	})
}

type delegationExchangeCapsAdapter struct {
	*delegationbindings.AuthorizeBindings
	delegationbindings.CryptographicIDGenerator
	*delegationbindings.DelegatedAccessSigner
}

type delegationExchangeOperationsAdapter struct {
	caps delegationExchangeCapsAdapter
}

func (adapter delegationExchangeOperationsAdapter) AllowDelegatedAccessExchange(ctx context.Context, request domain.ExchangeRateLimitRequest) (domain.ExchangeRateLimitDecision, error) {
	return adapter.caps.AuthorizeBindings.AllowDelegatedAccessExchange(ctx, request)
}

func (adapter delegationExchangeOperationsAdapter) ExchangeDelegatedAccess(ctx context.Context, input delegationhttp.ExchangeCommand) (domain.ExchangeDelegatedAccessOutput, error) {
	return handlers.ExchangeDelegatedAccess(ctx, adapter.caps, handlers.ExchangeDelegatedAccessInput{
		TenantID: input.TenantID, DelegationID: input.DelegationID,
		ActorApplicationKey: input.ActorApplicationKey, ActorCredentialID: input.ActorCredentialID,
		ActorAuthorizationRevision: input.ActorAuthorizationRevision, Issuer: input.Issuer,
		TTL: input.TTL, Now: input.Now,
	})
}

type delegationIntrospectionValidatorAdapter struct {
	authorize *delegationbindings.AuthorizeBindings
}

func (adapter delegationIntrospectionValidatorAdapter) ValidateCurrentAccess(ctx context.Context, claims domain.AccessClaims, now time.Time) error {
	return handlers.ValidateCurrentAccess(ctx, adapter.authorize, claims, now)
}
