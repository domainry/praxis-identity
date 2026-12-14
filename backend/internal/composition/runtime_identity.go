package composition

import (
	"context"
	"crypto/ed25519"
	"time"

	domain "github.com/domainry/praxis-identity/internal/domain/runtimeidentity"
	handlers "github.com/domainry/praxis-identity/internal/handlers/runtimeidentity"
	runtimehttp "github.com/domainry/praxis-identity/internal/httpapi/runtimeidentity"
	runtimebindings "github.com/domainry/praxis-identity/internal/runtimebindings/runtimeidentity"
)

type runtimeIdentityCapabilitiesAdapter struct {
	*runtimebindings.SQLStore
	*runtimebindings.PrincipalAuthorizationResolver
	*runtimebindings.Ed25519Signer
}

type runtimeIdentityOperationsAdapter struct {
	caps runtimeIdentityCapabilitiesAdapter
}

func (adapter runtimeIdentityOperationsAdapter) Consume(ctx context.Context, key string, now, expiresAt time.Time) (bool, error) {
	return adapter.caps.SQLStore.Consume(ctx, key, now, expiresAt)
}

func (adapter runtimeIdentityOperationsAdapter) VerificationKeys() map[string]ed25519.PublicKey {
	return adapter.caps.Ed25519Signer.VerificationKeys()
}

func (adapter runtimeIdentityOperationsAdapter) JSONWebKeySet() any {
	return adapter.caps.Ed25519Signer.JSONWebKeySet()
}

func (adapter runtimeIdentityOperationsAdapter) IssueBootstrap(ctx context.Context, input runtimehttp.IssueBootstrapCommand) (domain.BootstrapCredential, error) {
	return handlers.IssueBootstrap(ctx, adapter.caps, handlers.IssueBootstrapInput{
		Spec:                  input.Spec,
		RequestedCapabilities: input.RequestedCapabilities,
		CreatedBy:             input.CreatedBy,
		Now:                   input.Now,
	})
}

func (adapter runtimeIdentityOperationsAdapter) ExchangeBootstrap(ctx context.Context, input domain.ExchangeBootstrapInput) (domain.RuntimePrincipalToken, error) {
	return handlers.ExchangeBootstrap(ctx, adapter.caps, input)
}

func (adapter runtimeIdentityOperationsAdapter) ExchangeAudience(ctx context.Context, input runtimehttp.ExchangeAudienceCommand) (domain.RuntimePrincipalToken, error) {
	return handlers.ExchangeAudience(ctx, adapter.caps, handlers.ExchangeAudienceInput{
		BaseClaims:       input.BaseClaims,
		TargetAudience:   input.TargetAudience,
		TargetCapability: input.TargetCapability,
		Issuer:           input.Issuer,
		TTL:              input.TTL,
		Now:              input.Now,
	})
}

func (adapter runtimeIdentityOperationsAdapter) IntrospectPrincipal(ctx context.Context, input runtimehttp.IntrospectPrincipalQuery) (runtimehttp.PrincipalIntrospectionResult, error) {
	result, err := handlers.IntrospectPrincipal(ctx, adapter.caps, handlers.IntrospectPrincipalInput{
		AccessToken: input.AccessToken,
		Issuer:      input.Issuer,
		Audience:    input.Audience,
		TenantID:    input.TenantID,
		Now:         input.Now,
	})
	if err != nil {
		return runtimehttp.PrincipalIntrospectionResult{}, err
	}
	return runtimehttp.PrincipalIntrospectionResult{Active: result.Active, Claims: result.Claims}, nil
}

func (adapter runtimeIdentityOperationsAdapter) RevokePrincipal(ctx context.Context, input runtimehttp.RevokePrincipalCommand) error {
	return handlers.RevokePrincipal(ctx, adapter.caps, handlers.RevokePrincipalInput{
		TenantID:     input.TenantID,
		RuntimeID:    input.RuntimeID,
		FencingToken: input.FencingToken,
		ActorID:      input.ActorID,
		Now:          input.Now,
	})
}

func (adapter runtimeIdentityOperationsAdapter) IssueConnectionTicket(ctx context.Context, input domain.IssueConnectionTicketInput) (domain.ConnectionTicket, error) {
	return handlers.IssueConnectionTicket(ctx, adapter.caps, input)
}

func (adapter runtimeIdentityOperationsAdapter) RecordRuntimeSecurityEvent(ctx context.Context, event domain.SecurityEvent) error {
	return adapter.caps.SQLStore.RecordRuntimeSecurityEvent(ctx, event)
}
