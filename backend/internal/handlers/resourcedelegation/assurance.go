package resourcedelegation

import (
	"strings"

	domain "github.com/domainry/praxis-identity/internal/domain/resourcedelegation"
)

func CreateIntent(input CreateResourceDelegationInput) (domain.ActionIntent, error) {
	input = normalizeCreateInput(input)
	if !domain.ValidIdentifier(input.TenantID) || !domain.ValidIdentifier(input.UserID) || !domain.ValidAuthorizationRevision(input.AuthorizationRevision) {
		return domain.ActionIntent{}, domain.ErrInvalid
	}
	if !domain.ValidIdentifier(input.ActorApplicationKey) || !domain.ValidIdentifier(input.WorkspaceID) || input.Purpose.Validate() != nil {
		return domain.ActionIntent{}, domain.ErrInvalid
	}
	if !domain.OperationReason(input.Reason).Valid() || !domain.IdempotencyKey(input.IdempotencyKey).Valid() || !(domain.ValidityWindow{ExpiresAt: input.ExpiresAt, Now: input.Now}).Valid() {
		return domain.ActionIntent{}, domain.ErrInvalid
	}
	return domain.ActionIntent{Operation: "create", TenantID: input.TenantID, UserID: input.UserID, AuthorizationRevision: input.AuthorizationRevision,
		ActorApplicationKey: input.ActorApplicationKey, WorkspaceID: input.WorkspaceID, Purpose: input.Purpose,
		ExpiresAtMillis: input.ExpiresAt.UnixMilli(), Reason: input.Reason, IdempotencyKey: input.IdempotencyKey}, nil
}

func RevokeIntent(input RevokeResourceDelegationInput) (domain.ActionIntent, error) {
	intent := domain.ActionIntent{Operation: "revoke", TenantID: strings.TrimSpace(input.TenantID), UserID: strings.TrimSpace(input.UserID),
		AuthorizationRevision: strings.TrimSpace(input.AuthorizationRevision), DelegationID: strings.TrimSpace(input.DelegationID),
		ExpectedRevision: input.ExpectedRevision, Reason: strings.TrimSpace(input.Reason), IdempotencyKey: strings.TrimSpace(input.IdempotencyKey)}
	if !domain.ValidIdentifier(intent.TenantID) || !domain.ValidIdentifier(intent.UserID) || !domain.ValidAuthorizationRevision(intent.AuthorizationRevision) {
		return domain.ActionIntent{}, domain.ErrInvalid
	}
	if !domain.ValidIdentifier(intent.DelegationID) || !domain.ExpectedRevision(intent.ExpectedRevision).Valid() || input.Now.IsZero() {
		return domain.ActionIntent{}, domain.ErrInvalid
	}
	if !domain.OperationReason(intent.Reason).Valid() || !domain.IdempotencyKey(intent.IdempotencyKey).Valid() {
		return domain.ActionIntent{}, domain.ErrInvalid
	}
	return intent, nil
}
