package composition

import (
	"context"

	domain "github.com/domainry/praxis-identity/internal/domain/breakglass"
	webauthndomain "github.com/domainry/praxis-identity/internal/domain/webauthn"
	handlers "github.com/domainry/praxis-identity/internal/handlers/breakglass"
	webauthnhandlers "github.com/domainry/praxis-identity/internal/handlers/webauthn"
	breakglasshttp "github.com/domainry/praxis-identity/internal/httpapi/breakglass"
	bindings "github.com/domainry/praxis-identity/internal/runtimebindings/breakglass"
	webauthnbindings "github.com/domainry/praxis-identity/internal/runtimebindings/webauthn"
)

type breakGlassOperationsAdapter struct {
	store *bindings.SQLStore
}

func (adapter breakGlassOperationsAdapter) RegisterAccount(ctx context.Context, input breakglasshttp.RegisterAccountCommand) (domain.AccountSummary, error) {
	return handlers.RegisterAccount(ctx, adapter.store, handlers.RegisterAccountInput{
		TenantID:         input.TenantID,
		AccountID:        input.AccountID,
		CustodianName:    input.CustodianName,
		CustodianEmail:   input.CustodianEmail,
		Ed25519PublicKey: input.Ed25519PublicKey,
		TOTPSecret:       input.TOTPSecret,
		WebAuthnEnabled:  input.WebAuthnEnabled,
		ActorUserID:      input.ActorUserID,
		Reason:           input.Reason,
		Now:              input.Now,
	})
}

func (adapter breakGlassOperationsAdapter) BeginChallenge(ctx context.Context, input breakglasshttp.BeginChallengeCommand) (domain.BeginChallengeOutput, error) {
	return handlers.BeginChallenge(ctx, adapter.store, handlers.BeginChallengeInput{
		RP:         input.RP,
		TenantID:   input.TenantID,
		AccountID:  input.AccountID,
		AuthMethod: input.AuthMethod,
		Now:        input.Now,
	})
}

func (adapter breakGlassOperationsAdapter) Login(ctx context.Context, input breakglasshttp.LoginCommand) (domain.LoginOutput, error) {
	return handlers.Login(ctx, adapter.store, handlers.LoginInput{
		RP:              input.RP,
		Issuer:          input.Issuer,
		SessionTTL:      input.SessionTTL,
		TenantID:        input.TenantID,
		AccountID:       input.AccountID,
		ChallengeID:     input.ChallengeID,
		Challenge:       input.Challenge,
		AuthMethod:      input.AuthMethod,
		Reason:          input.Reason,
		WebAuthn:        input.WebAuthn,
		TOTPCode:        input.TOTPCode,
		SignedSignature: input.SignedSignature,
		Now:             input.Now,
	})
}

func (adapter breakGlassOperationsAdapter) VerifyAndAuditSessionUse(ctx context.Context, input breakglasshttp.VerifySessionUseCommand) (domain.SessionUseOutput, error) {
	return handlers.VerifyAndAuditSessionUse(ctx, adapter.store, handlers.VerifySessionUseInput{
		Issuer:             input.Issuer,
		AccessToken:        input.AccessToken,
		RequiredCapability: input.RequiredCapability,
		Action:             input.Action,
		Reason:             input.Reason,
		Now:                input.Now,
	})
}

func (adapter breakGlassOperationsAdapter) RejectRefresh(ctx context.Context, input breakglasshttp.RejectRefreshCommand) error {
	return handlers.RejectRefresh(ctx, adapter.store, handlers.RejectRefreshInput{
		TenantID:  input.TenantID,
		AccountID: input.AccountID,
		SessionID: input.SessionID,
		Route:     input.Route,
		Now:       input.Now,
	})
}

func (adapter breakGlassOperationsAdapter) RevokeSession(ctx context.Context, input breakglasshttp.RevokeSessionCommand) (string, error) {
	return handlers.RevokeSession(ctx, adapter.store, handlers.RevokeSessionInput{
		Issuer:      input.Issuer,
		AccessToken: input.AccessToken,
		Now:         input.Now,
	})
}

func (adapter breakGlassOperationsAdapter) ListAuditEvents(ctx context.Context, tenantID string, limit int) (domain.AuditReport, error) {
	return handlers.ListAuditEvents(ctx, adapter.store, tenantID, limit)
}

func (adapter breakGlassOperationsAdapter) ListSecurityAlerts(ctx context.Context, tenantID string, limit int) ([]domain.SecurityAlert, error) {
	return handlers.ListSecurityAlerts(ctx, adapter.store, tenantID, limit)
}

type breakGlassWebAuthnRegistrationAdapter struct {
	store *webauthnbindings.SQLStore
}

func (adapter breakGlassWebAuthnRegistrationAdapter) BeginRegistration(ctx context.Context, input breakglasshttp.BeginWebAuthnRegistrationCommand) (webauthndomain.BeginRegistrationOutput, error) {
	return webauthnhandlers.BeginRegistration(ctx, adapter.store, webauthnhandlers.BeginRegistrationInput{
		RP:                      input.RP,
		TenantID:                input.TenantID,
		UserID:                  input.UserID,
		UserName:                input.UserName,
		UserDisplayName:         input.UserDisplayName,
		Purpose:                 input.Purpose,
		RequireUserVerification: input.RequireUserVerification,
		Now:                     input.Now,
	})
}

func (adapter breakGlassWebAuthnRegistrationAdapter) CompleteRegistration(ctx context.Context, input breakglasshttp.CompleteWebAuthnRegistrationCommand) (webauthndomain.CredentialSummary, error) {
	return webauthnhandlers.CompleteRegistration(ctx, adapter.store, webauthnhandlers.CompleteRegistrationInput{
		RP:                input.RP,
		TenantID:          input.TenantID,
		UserID:            input.UserID,
		Purpose:           input.Purpose,
		ChallengeID:       input.ChallengeID,
		Challenge:         input.Challenge,
		Label:             input.Label,
		RawCredentialID:   input.RawCredentialID,
		ClientDataJSON:    input.ClientDataJSON,
		AttestationObject: input.AttestationObject,
		Now:               input.Now,
	})
}
