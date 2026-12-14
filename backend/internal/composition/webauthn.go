package composition

import (
	"context"

	domain "github.com/domainry/praxis-identity/internal/domain/webauthn"
	handlers "github.com/domainry/praxis-identity/internal/handlers/webauthn"
	webauthnhttp "github.com/domainry/praxis-identity/internal/httpapi/webauthn"
)

type webAuthnOperationsAdapter struct {
	caps composedWebAuthnCapabilities
}

func (adapter webAuthnOperationsAdapter) BeginRegistration(ctx context.Context, input webauthnhttp.BeginRegistrationCommand) (domain.BeginRegistrationOutput, error) {
	return handlers.BeginRegistration(ctx, adapter.caps, handlers.BeginRegistrationInput{
		RP: input.RP, TenantID: input.TenantID, UserID: input.UserID,
		UserName: input.UserName, UserDisplayName: input.UserDisplayName,
		Purpose: input.Purpose, RequireUserVerification: input.RequireUserVerification, Now: input.Now,
	})
}

func (adapter webAuthnOperationsAdapter) CompleteRegistration(ctx context.Context, input webauthnhttp.CompleteRegistrationCommand) (domain.CredentialSummary, error) {
	return handlers.CompleteRegistration(ctx, adapter.caps, handlers.CompleteRegistrationInput{
		RP: input.RP, TenantID: input.TenantID, UserID: input.UserID, Purpose: input.Purpose,
		ChallengeID: input.ChallengeID, Challenge: input.Challenge, Label: input.Label,
		RawCredentialID: input.RawCredentialID, ClientDataJSON: input.ClientDataJSON,
		AttestationObject: input.AttestationObject, Now: input.Now,
	})
}

func (adapter webAuthnOperationsAdapter) BeginAuthentication(ctx context.Context, input webauthnhttp.BeginAuthenticationCommand) (domain.BeginAuthenticationOutput, error) {
	return handlers.BeginAuthentication(ctx, adapter.caps, handlers.BeginAuthenticationInput{
		RP: input.RP, TenantID: input.TenantID, UserID: input.UserID,
		Purpose: input.Purpose, RequireUserVerification: input.RequireUserVerification, Now: input.Now,
	})
}

func (adapter webAuthnOperationsAdapter) CompleteAuthentication(ctx context.Context, input webauthnhttp.CompleteAuthenticationCommand) (domain.CompleteAuthenticationOutput, error) {
	return handlers.CompleteAuthentication(ctx, adapter.caps, handlers.CompleteAuthenticationInput{
		RP: input.RP, Issuer: input.Issuer, SessionTTL: input.SessionTTL,
		TenantID: input.TenantID, Purpose: input.Purpose, ChallengeID: input.ChallengeID,
		Challenge: input.Challenge, CredentialID: input.CredentialID,
		ClientDataJSON: input.ClientDataJSON, AuthenticatorData: input.AuthenticatorData,
		Signature: input.Signature, Now: input.Now,
	})
}

func (adapter webAuthnOperationsAdapter) ListCredentials(ctx context.Context, query webauthnhttp.ListCredentialsQuery) ([]domain.CredentialSummary, error) {
	return handlers.ListCredentials(ctx, adapter.caps, handlers.ListCredentialsInput{
		TenantID: query.TenantID, UserID: query.UserID, Purpose: query.Purpose,
	})
}

func (adapter webAuthnOperationsAdapter) RevokeCredential(ctx context.Context, input webauthnhttp.RevokeCredentialCommand) error {
	return handlers.RevokeCredential(ctx, adapter.caps, handlers.RevokeCredentialInput{
		TenantID: input.TenantID, UserID: input.UserID, CredentialID: input.CredentialID, Now: input.Now,
	})
}
