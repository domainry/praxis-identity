package resourcedelegation

import (
	"context"
	"time"

	domain "github.com/domainry/praxis-identity/internal/domain/resourcedelegation"
)

// ValidateCurrentAccess checks the source-owned grants after signature verification.
func ValidateCurrentAccess(ctx context.Context, capabilities AuthorizeDelegatedAccessCapabilities, claims domain.AccessClaims, now time.Time) error {
	if claims.Validate(now) != nil {
		return domain.ErrForbidden
	}
	authorized, err := AuthorizeDelegatedAccess(ctx, capabilities, AuthorizeDelegatedAccessInput{
		TenantID: claims.TenantID, DelegationID: claims.DelegationID, ActorApplicationKey: claims.Actor.ApplicationKey,
		ActorCredentialID: claims.Actor.CredentialID, ActorAuthorizationRevision: claims.Actor.AuthorizationRevision, Now: now,
	})
	if err != nil {
		return err
	}
	if !authorized.Delegation.MatchesAccessClaims(authorized.DelegationRevision, claims) {
		return domain.ErrForbidden
	}
	return nil
}
