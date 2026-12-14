package resourcedelegation

import (
	"context"
	"errors"

	domain "github.com/domainry/praxis-identity/internal/domain/resourcedelegation"
	handlers "github.com/domainry/praxis-identity/internal/handlers/resourcedelegation"
)

type WorkspaceOwnershipVerifier interface {
	ValidateWorkspaceOwnership(context.Context, handlers.ValidateWorkspaceOwnershipInput) error
}

type ResourceDelegationIDGenerator interface {
	NewResourceDelegationID() (string, error)
}

type CreateBindings struct {
	directory *IdentityDirectory
	workspace WorkspaceOwnershipVerifier
	ids       ResourceDelegationIDGenerator
	store     *SQLStore
}

func NewCreateBindings(
	directory *IdentityDirectory,
	workspace WorkspaceOwnershipVerifier,
	ids ResourceDelegationIDGenerator,
	store *SQLStore,
) (*CreateBindings, error) {
	if directory == nil || workspace == nil || ids == nil || store == nil {
		return nil, errors.New("Resource Delegation create bindings are incomplete")
	}
	return &CreateBindings{directory: directory, workspace: workspace, ids: ids, store: store}, nil
}

func (binding *CreateBindings) ValidateServiceActor(ctx context.Context, input handlers.ValidateServiceActorInput) error {
	if binding == nil || binding.directory == nil {
		return domain.ErrInvalid
	}
	return binding.directory.ValidateServiceActor(ctx, input)
}

func (binding *CreateBindings) ValidateWorkspaceOwnership(ctx context.Context, input handlers.ValidateWorkspaceOwnershipInput) error {
	if binding == nil || binding.workspace == nil {
		return domain.ErrInvalid
	}
	return binding.workspace.ValidateWorkspaceOwnership(ctx, input)
}

func (binding *CreateBindings) NewResourceDelegationID() (string, error) {
	if binding == nil || binding.ids == nil {
		return "", domain.ErrInvalid
	}
	return binding.ids.NewResourceDelegationID()
}

func (binding *CreateBindings) CreateResourceDelegation(
	ctx context.Context,
	input handlers.CreateResourceDelegationMutation,
) (domain.Delegation, bool, error) {
	if binding == nil || binding.store == nil {
		return domain.Delegation{}, false, domain.ErrInvalid
	}
	return binding.store.CreateResourceDelegation(ctx, input)
}

type AuthorizeBindings struct {
	directory *IdentityDirectory
	store     *SQLStore
}

func NewAuthorizeBindings(directory *IdentityDirectory, store *SQLStore) (*AuthorizeBindings, error) {
	if directory == nil || store == nil {
		return nil, errors.New("Resource Delegation authorize bindings are incomplete")
	}
	return &AuthorizeBindings{directory: directory, store: store}, nil
}

func (binding *AuthorizeBindings) LoadResourceDelegation(ctx context.Context, tenantID, delegationID string) (domain.Delegation, error) {
	if binding == nil || binding.store == nil {
		return domain.Delegation{}, domain.ErrInvalid
	}
	return binding.store.LoadResourceDelegation(ctx, tenantID, delegationID)
}

func (binding *AuthorizeBindings) ResolveSubjectAuthorization(ctx context.Context, tenantID, userID string) (string, error) {
	if binding == nil || binding.directory == nil {
		return "", domain.ErrInvalid
	}
	return binding.directory.ResolveSubjectAuthorization(ctx, tenantID, userID)
}

func (binding *AuthorizeBindings) ValidateServiceActor(ctx context.Context, input handlers.ValidateServiceActorInput) error {
	return binding.directory.ValidateServiceActor(ctx, input)
}

func (binding *AuthorizeBindings) AllowDelegatedAccessExchange(
	ctx context.Context,
	request domain.ExchangeRateLimitRequest,
) (domain.ExchangeRateLimitDecision, error) {
	if binding == nil || binding.store == nil {
		return domain.ExchangeRateLimitDecision{}, domain.ErrInvalid
	}
	return binding.store.AllowDelegatedAccessExchange(ctx, request)
}

func (binding *AuthorizeBindings) RecordDelegatedAccessExchange(ctx context.Context, event domain.AccessExchangeEvent) error {
	if binding == nil || binding.store == nil {
		return domain.ErrInvalid
	}
	return binding.store.RecordDelegatedAccessExchange(ctx, event)
}

var _ handlers.AuthorizeDelegatedAccessCapabilities = (*AuthorizeBindings)(nil)
