package breakglass

import (
	"context"
	"encoding/base64"
	"errors"
	"strings"
	"time"

	domain "github.com/domainry/praxis-identity/internal/domain/breakglass"
	webauthndomain "github.com/domainry/praxis-identity/internal/domain/webauthn"
)

type RegisterAccountCapabilities interface {
	CreateAccount(ctx context.Context, account domain.Account, auditInput AuditAppendInput, now time.Time) (domain.AuditEvent, error)
	NewEventID() (string, error)
	NewAlertID() (string, error)
	EmitSecurityAlert(ctx context.Context, alert domain.SecurityAlert) error
}

type AuditAppendInput struct {
	EventID       string
	TenantID      string
	AccountID     string
	SessionID     string
	EventType     domain.AuditEventType
	Outcome       string
	Severity      string
	AuthMethod    string
	Action        string
	ReasonDigest  string
	ReasonSummary string
	OccurredAt    time.Time
}

type RegisterAccountInput struct {
	TenantID         string
	AccountID        string
	CustodianName    string
	CustodianEmail   string
	Ed25519PublicKey []byte
	TOTPSecret       string
	WebAuthnEnabled  bool
	ActorUserID      string
	Reason           string
	Now              time.Time
}

type AccountSummary = domain.AccountSummary

func RegisterAccount(
	ctx context.Context,
	capabilities RegisterAccountCapabilities,
	input RegisterAccountInput,
) (AccountSummary, error) {
	input.TenantID = strings.TrimSpace(input.TenantID)
	input.AccountID = strings.TrimSpace(input.AccountID)
	input.CustodianName = strings.TrimSpace(input.CustodianName)
	input.CustodianEmail = strings.ToLower(strings.TrimSpace(input.CustodianEmail))
	input.TOTPSecret = strings.TrimSpace(input.TOTPSecret)
	input.Reason = strings.TrimSpace(input.Reason)
	input.Now = input.Now.UTC()

	if ctx == nil || capabilities == nil || input.Now.IsZero() {
		return AccountSummary{}, domain.ErrInvalid
	}
	if !domain.ValidEmergencyReason(input.Reason) {
		return AccountSummary{}, domain.ErrReasonRequired
	}
	account := domain.Account{
		ID:               input.AccountID,
		TenantID:         input.TenantID,
		CustodianName:    input.CustodianName,
		CustodianEmail:   input.CustodianEmail,
		Status:           domain.AccountActive,
		Ed25519PublicKey: append([]byte(nil), input.Ed25519PublicKey...),
		TOTPSecret:       input.TOTPSecret,
		WebAuthnEnabled:  input.WebAuthnEnabled,
		CreatedAt:        input.Now,
	}
	if err := account.Validate(); err != nil {
		return AccountSummary{}, err
	}
	eventID, err := capabilities.NewEventID()
	if err != nil {
		return AccountSummary{}, err
	}
	alertID, err := capabilities.NewAlertID()
	if err != nil {
		return AccountSummary{}, err
	}
	auditEvent, err := capabilities.CreateAccount(ctx, account, AuditAppendInput{
		EventID:       eventID,
		TenantID:      account.TenantID,
		AccountID:     account.ID,
		EventType:     domain.EventAccountRegistered,
		Outcome:       "succeeded",
		Severity:      "critical",
		Action:        "account_register",
		ReasonDigest:  domain.ReasonDigest(input.Reason),
		ReasonSummary: input.Reason,
		OccurredAt:    input.Now,
	}, input.Now)
	if err != nil {
		return AccountSummary{}, err
	}
	alert := domain.SecurityAlert{
		AlertID:    alertID,
		EventID:    auditEvent.EventID,
		EventHash:  auditEvent.EventHash,
		TenantID:   account.TenantID,
		AccountID:  account.ID,
		EventType:  domain.EventAccountRegistered,
		Severity:   "critical",
		Summary:    "Break-glass administrator account registered",
		OccurredAt: input.Now,
	}
	if err := capabilities.EmitSecurityAlert(ctx, alert); err != nil {
		return AccountSummary{}, domain.ErrMandatoryObservabilityFail
	}
	return AccountSummary{
		AccountID:       account.ID,
		TenantID:        account.TenantID,
		CustodianName:   account.CustodianName,
		CustodianEmail:  account.CustodianEmail,
		Status:          account.Status,
		HasEd25519Key:   account.HasEd25519Key(),
		HasTOTP:         account.HasTOTP(),
		WebAuthnEnabled: account.WebAuthnEnabled,
		AuditEventHash:  auditEvent.EventHash,
		AlertID:         alert.AlertID,
		CreatedAt:       account.CreatedAt,
	}, nil
}

type BeginChallengeCapabilities interface {
	LoadAccount(ctx context.Context, tenantID, accountID string) (domain.Account, error)
	ListActiveWebAuthnCredentials(ctx context.Context, tenantID, userID string, purpose webauthndomain.CredentialPurpose) ([]webauthndomain.Credential, error)
	NewChallengeID() (string, error)
	NewChallengeBytes() ([]byte, error)
	NewEventID() (string, error)
	NewAlertID() (string, error)
	SaveChallengeWithAudit(ctx context.Context, record domain.ChallengeRecord, auditInput AuditAppendInput, now time.Time) (domain.AuditEvent, error)
	EmitSecurityAlert(ctx context.Context, alert domain.SecurityAlert) error
}

type BeginChallengeInput struct {
	RP         webauthndomain.RelyingPartyConfig
	TenantID   string
	AccountID  string
	AuthMethod domain.AuthMethod
	Now        time.Time
}

type BeginChallengeOutput = domain.BeginChallengeOutput

func BeginChallenge(
	ctx context.Context,
	capabilities BeginChallengeCapabilities,
	input BeginChallengeInput,
) (BeginChallengeOutput, error) {
	input.TenantID = strings.TrimSpace(input.TenantID)
	input.AccountID = strings.TrimSpace(input.AccountID)
	input.Now = input.Now.UTC()
	if ctx == nil || capabilities == nil || input.Now.IsZero() {
		return BeginChallengeOutput{}, domain.ErrInvalid
	}
	if !(domain.AccountScope{TenantID: input.TenantID, AccountID: input.AccountID}.Valid()) || !input.AuthMethod.Valid() {
		return BeginChallengeOutput{}, domain.ErrInvalid
	}
	account, err := capabilities.LoadAccount(ctx, input.TenantID, input.AccountID)
	if err != nil {
		return BeginChallengeOutput{}, err
	}
	if !account.IsActive() {
		return BeginChallengeOutput{}, domain.ErrForbidden
	}

	var allowCreds []string
	var rpID string
	switch input.AuthMethod {
	case domain.AuthMethodWebAuthn:
		if !account.WebAuthnEnabled {
			return BeginChallengeOutput{}, domain.ErrStrongAuthRequired
		}
		rp := input.RP.Normalize()
		if err := rp.Validate(); err != nil {
			return BeginChallengeOutput{}, domain.ErrInvalid
		}
		rpID = rp.RPID
		creds, err := capabilities.ListActiveWebAuthnCredentials(ctx, input.TenantID, input.AccountID, webauthndomain.PurposeBreakGlass)
		if err != nil {
			return BeginChallengeOutput{}, err
		}
		if len(creds) == 0 {
			return BeginChallengeOutput{}, domain.ErrStrongAuthRequired
		}
		allowCreds = make([]string, 0, len(creds))
		for _, c := range creds {
			allowCreds = append(allowCreds, base64.RawURLEncoding.EncodeToString(c.CredentialID))
		}
	case domain.AuthMethodSignedCredential:
		if !account.HasEd25519Key() {
			return BeginChallengeOutput{}, domain.ErrStrongAuthRequired
		}
	case domain.AuthMethodTOTP:
		if !account.HasTOTP() {
			return BeginChallengeOutput{}, domain.ErrStrongAuthRequired
		}
	}

	challengeID, err := capabilities.NewChallengeID()
	if err != nil {
		return BeginChallengeOutput{}, err
	}
	rawChallenge, err := capabilities.NewChallengeBytes()
	if err != nil {
		return BeginChallengeOutput{}, err
	}
	if len(rawChallenge) < domain.MinChallengeBytes {
		return BeginChallengeOutput{}, domain.ErrInvalid
	}
	eventID, err := capabilities.NewEventID()
	if err != nil {
		return BeginChallengeOutput{}, err
	}
	alertID, err := capabilities.NewAlertID()
	if err != nil {
		return BeginChallengeOutput{}, err
	}
	expiresAt := input.Now.Add(domain.DefaultChallengeTTL)
	record := domain.ChallengeRecord{
		ChallengeID:     challengeID,
		ChallengeDigest: domain.ChallengeDigest(rawChallenge),
		TenantID:        account.TenantID,
		AccountID:       account.ID,
		AuthMethod:      input.AuthMethod,
		CreatedAt:       input.Now,
		ExpiresAt:       expiresAt,
	}
	auditEvent, err := capabilities.SaveChallengeWithAudit(ctx, record, AuditAppendInput{
		EventID:    eventID,
		TenantID:   account.TenantID,
		AccountID:  account.ID,
		EventType:  domain.EventLoginChallengeStarted,
		Outcome:    "succeeded",
		Severity:   "critical",
		AuthMethod: string(input.AuthMethod),
		Action:     "challenge_begin",
		OccurredAt: input.Now,
	}, input.Now)
	if err != nil {
		return BeginChallengeOutput{}, err
	}
	alert := domain.SecurityAlert{
		AlertID:    alertID,
		EventID:    auditEvent.EventID,
		EventHash:  auditEvent.EventHash,
		TenantID:   account.TenantID,
		AccountID:  account.ID,
		EventType:  domain.EventLoginChallengeStarted,
		Severity:   "critical",
		Summary:    "Break-glass authentication challenge initiated",
		OccurredAt: input.Now,
	}
	if err := capabilities.EmitSecurityAlert(ctx, alert); err != nil {
		return BeginChallengeOutput{}, domain.ErrMandatoryObservabilityFail
	}
	return BeginChallengeOutput{
		ChallengeID:        challengeID,
		Challenge:          base64.RawURLEncoding.EncodeToString(rawChallenge),
		AuthMethod:         input.AuthMethod,
		RPID:               rpID,
		AllowCredentialIDs: allowCreds,
		ExpiresAt:          expiresAt,
		AuditEventHash:     auditEvent.EventHash,
		AlertID:            alert.AlertID,
	}, nil
}

type LoginCapabilities interface {
	LoadAccount(ctx context.Context, tenantID, accountID string) (domain.Account, error)
	LoadPendingChallenge(ctx context.Context, tenantID, challengeID string, now time.Time) (domain.ChallengeRecord, error)
	LoadWebAuthnCredentialByHash(ctx context.Context, tenantID, credentialIDHash string) (webauthndomain.Credential, error)
	UpdateWebAuthnCredentialSignCount(ctx context.Context, tenantID, credentialIDHash string, previousSignCount, newSignCount uint32, backupState bool, now time.Time) error
	MarkWebAuthnCredentialCompromised(ctx context.Context, tenantID, credentialIDHash string, event webauthndomain.AuditEvent, now time.Time) error
	NewSessionID() (string, error)
	NewTokenID() (string, error)
	NewEventID() (string, error)
	NewAlertID() (string, error)
	CompleteLogin(ctx context.Context, challengeID string, session domain.Session, newTOTPStep int64, auditInput AuditAppendInput, now time.Time) (domain.AuditEvent, error)
	AppendAuditEvent(ctx context.Context, auditInput AuditAppendInput) (domain.AuditEvent, error)
	RevokeSessionOnAlertFailure(ctx context.Context, tenantID, sessionID string, now time.Time) error
	EmitSecurityAlert(ctx context.Context, alert domain.SecurityAlert) error
	IssueSessionToken(claims domain.SessionClaims) (string, error)
	VerifyWebAuthnAssertion(rp webauthndomain.RelyingPartyConfig, credential webauthndomain.Credential, input webauthndomain.AssertionVerificationInput) (webauthndomain.VerifiedAssertion, error)
	VerifySignedBreakGlassCredential(publicKey []byte, tenantID, accountID string, rawChallenge []byte, reason string, signature []byte) error
	VerifyTOTP(base32Secret, code string, now time.Time, lastUsedStep int64) (int64, error)
}

type WebAuthnProof = domain.WebAuthnProof

type LoginInput struct {
	RP              webauthndomain.RelyingPartyConfig
	Issuer          string
	SessionTTL      time.Duration
	TenantID        string
	AccountID       string
	ChallengeID     string
	Challenge       string
	AuthMethod      domain.AuthMethod
	Reason          string
	WebAuthn        *WebAuthnProof
	TOTPCode        string
	SignedSignature []byte
	Now             time.Time
}

type LoginOutput = domain.LoginOutput

func Login(
	ctx context.Context,
	capabilities LoginCapabilities,
	input LoginInput,
) (LoginOutput, error) {
	input.Issuer = strings.TrimRight(strings.TrimSpace(input.Issuer), "/")
	input.TenantID = strings.TrimSpace(input.TenantID)
	input.AccountID = strings.TrimSpace(input.AccountID)
	input.ChallengeID = strings.TrimSpace(input.ChallengeID)
	input.Challenge = strings.TrimSpace(input.Challenge)
	input.Reason = strings.TrimSpace(input.Reason)
	input.Now = input.Now.UTC()
	if input.SessionTTL == 0 {
		input.SessionTTL = domain.DefaultSessionTTL
	}
	if ctx == nil || capabilities == nil || input.Now.IsZero() {
		return LoginOutput{}, domain.ErrInvalid
	}
	if input.Issuer == "" || !domain.ValidIdentifier(input.ChallengeID) || !input.AuthMethod.Valid() {
		return LoginOutput{}, domain.ErrInvalid
	}
	if !(domain.AccountScope{TenantID: input.TenantID, AccountID: input.AccountID}.Valid()) {
		return LoginOutput{}, domain.ErrInvalid
	}
	if !domain.ValidEmergencyReason(input.Reason) {
		return LoginOutput{}, domain.ErrReasonRequired
	}
	if input.SessionTTL <= 0 || input.SessionTTL > domain.MaxSessionTTL {
		return LoginOutput{}, domain.ErrInvalid
	}
	rawChallenge, err := base64.RawURLEncoding.DecodeString(input.Challenge)
	if err != nil || len(rawChallenge) < domain.MinChallengeBytes {
		return LoginOutput{}, domain.ErrInvalid
	}

	emitRejection := func(reasonTag string) {
		evID, err := capabilities.NewEventID()
		if err != nil {
			return
		}
		alID, err := capabilities.NewAlertID()
		if err != nil {
			return
		}
		ev, err := capabilities.AppendAuditEvent(ctx, AuditAppendInput{
			EventID:       evID,
			TenantID:      input.TenantID,
			AccountID:     input.AccountID,
			EventType:     domain.EventLoginRejected,
			Outcome:       "rejected",
			Severity:      "critical",
			AuthMethod:    string(input.AuthMethod),
			Action:        "login:" + reasonTag,
			ReasonDigest:  domain.ReasonDigest(input.Reason),
			ReasonSummary: input.Reason,
			OccurredAt:    input.Now,
		})
		if err != nil {
			return
		}
		_ = capabilities.EmitSecurityAlert(ctx, domain.SecurityAlert{
			AlertID:    alID,
			EventID:    ev.EventID,
			EventHash:  ev.EventHash,
			TenantID:   input.TenantID,
			AccountID:  input.AccountID,
			EventType:  domain.EventLoginRejected,
			Severity:   "critical",
			Summary:    "Break-glass login attempt rejected (" + reasonTag + ")",
			OccurredAt: input.Now,
		})
	}

	account, err := capabilities.LoadAccount(ctx, input.TenantID, input.AccountID)
	if err != nil {
		emitRejection("account_not_found")
		return LoginOutput{}, err
	}
	if account.Status != domain.AccountActive {
		emitRejection("account_inactive")
		return LoginOutput{}, domain.ErrForbidden
	}

	challengeRecord, err := capabilities.LoadPendingChallenge(ctx, input.TenantID, input.ChallengeID, input.Now)
	if err != nil {
		emitRejection("challenge_invalid")
		return LoginOutput{}, err
	}
	if !challengeRecord.MatchesLoginAttempt(account.ID, input.AuthMethod, rawChallenge) {
		emitRejection("challenge_mismatch")
		return LoginOutput{}, domain.ErrUnauthorized
	}

	var credentialID string
	var newTOTPStep int64

	switch input.AuthMethod {
	case domain.AuthMethodWebAuthn:
		if !account.WebAuthnEnabled || input.WebAuthn == nil || len(input.WebAuthn.CredentialID) == 0 {
			emitRejection("webauthn_proof_missing")
			return LoginOutput{}, domain.ErrStrongAuthRequired
		}
		credHash := webauthndomain.CredentialIDHash(input.WebAuthn.CredentialID)
		cred, err := capabilities.LoadWebAuthnCredentialByHash(ctx, account.TenantID, credHash)
		if err != nil || cred.UserID != account.ID || cred.Purpose != webauthndomain.PurposeBreakGlass {
			emitRejection("webauthn_credential_mismatch")
			return LoginOutput{}, domain.ErrUnauthorized
		}
		verified, err := capabilities.VerifyWebAuthnAssertion(input.RP, cred, webauthndomain.AssertionVerificationInput{
			ExpectedChallenge:       rawChallenge,
			RequireUserVerification: true,
			ClientDataJSON:          input.WebAuthn.ClientDataJSON,
			AuthenticatorData:       input.WebAuthn.AuthenticatorData,
			Signature:               input.WebAuthn.Signature,
		})
		if err != nil {
			if errors.Is(err, webauthndomain.ErrCloneDetected) {
				_ = capabilities.MarkWebAuthnCredentialCompromised(ctx, account.TenantID, credHash, webauthndomain.AuditEvent{
					TenantID: account.TenantID, UserID: account.ID, CredentialIDHash: credHash,
					EventType: "webauthn.break_glass_clone_detected", Outcome: "rejected", Reason: "sign_count_anomaly",
					OccurredAt: input.Now,
				}, input.Now)
				emitRejection("webauthn_clone_detected")
				return LoginOutput{}, webauthndomain.ErrCloneDetected
			}
			emitRejection("webauthn_verification_failed")
			return LoginOutput{}, domain.ErrUnauthorized
		}
		if err := capabilities.UpdateWebAuthnCredentialSignCount(
			ctx, account.TenantID, credHash, cred.SignCount, verified.NewSignCount, verified.BackupState, input.Now,
		); err != nil {
			emitRejection("webauthn_counter_conflict")
			return LoginOutput{}, domain.ErrConflict
		}
		credentialID = base64.RawURLEncoding.EncodeToString(cred.CredentialID)

	case domain.AuthMethodSignedCredential:
		if !account.HasEd25519Key() {
			emitRejection("signed_credential_not_enrolled")
			return LoginOutput{}, domain.ErrStrongAuthRequired
		}
		if err := capabilities.VerifySignedBreakGlassCredential(
			account.Ed25519PublicKey, account.TenantID, account.ID, rawChallenge, input.Reason, input.SignedSignature,
		); err != nil {
			emitRejection("signed_credential_invalid")
			return LoginOutput{}, domain.ErrUnauthorized
		}
		credentialID = "ed25519:" + account.ID

	case domain.AuthMethodTOTP:
		if !account.HasTOTP() {
			emitRejection("totp_not_enrolled")
			return LoginOutput{}, domain.ErrStrongAuthRequired
		}
		step, err := capabilities.VerifyTOTP(account.TOTPSecret, input.TOTPCode, input.Now, account.TOTPLastStep)
		if err != nil {
			emitRejection("totp_invalid_or_replayed")
			return LoginOutput{}, domain.ErrUnauthorized
		}
		newTOTPStep = step
		credentialID = "totp:" + account.ID

	default:
		emitRejection("unsupported_method")
		return LoginOutput{}, domain.ErrStrongAuthRequired
	}

	sessionID, err := capabilities.NewSessionID()
	if err != nil {
		return LoginOutput{}, err
	}
	tokenID, err := capabilities.NewTokenID()
	if err != nil {
		return LoginOutput{}, err
	}
	eventID, err := capabilities.NewEventID()
	if err != nil {
		return LoginOutput{}, err
	}
	alertID, err := capabilities.NewAlertID()
	if err != nil {
		return LoginOutput{}, err
	}

	issuedAt := input.Now.Truncate(time.Second)
	expiresAt := issuedAt.Add(input.SessionTTL)
	session := domain.Session{
		SessionID:     sessionID,
		TokenIDHash:   domain.TokenIDHash(tokenID),
		TenantID:      account.TenantID,
		AccountID:     account.ID,
		CustodianName: account.CustodianName,
		AuthMethod:    input.AuthMethod,
		CredentialID:  credentialID,
		Reason:        input.Reason,
		Capabilities:  domain.EmergencyCapabilities(),
		Refreshable:   false,
		IssuedAt:      issuedAt,
		ExpiresAt:     expiresAt,
	}
	if err := session.Validate(issuedAt); err != nil {
		return LoginOutput{}, err
	}
	claims := domain.SessionClaims{
		Issuer:         input.Issuer,
		Subject:        "break-glass:" + account.ID,
		Audience:       domain.SessionAudience,
		TokenID:        tokenID,
		SessionID:      sessionID,
		TenantID:       account.TenantID,
		AccountID:      account.ID,
		AuthMethod:     input.AuthMethod,
		AssuranceLevel: domain.SessionAssuranceLevel,
		Capabilities:   session.Capabilities,
		Refreshable:    false,
		IssuedAt:       issuedAt,
		ExpiresAt:      expiresAt,
	}
	if err := claims.Validate(issuedAt); err != nil {
		return LoginOutput{}, err
	}

	auditEvent, err := capabilities.CompleteLogin(ctx, input.ChallengeID, session, newTOTPStep, AuditAppendInput{
		EventID:       eventID,
		TenantID:      account.TenantID,
		AccountID:     account.ID,
		SessionID:     sessionID,
		EventType:     domain.EventLoginSucceeded,
		Outcome:       "succeeded",
		Severity:      "critical",
		AuthMethod:    string(input.AuthMethod),
		Action:        "login",
		ReasonDigest:  domain.ReasonDigest(input.Reason),
		ReasonSummary: input.Reason,
		OccurredAt:    input.Now,
	}, input.Now)
	if err != nil {
		return LoginOutput{}, err
	}

	// Mandatory, non-disableable security alert. Fail closed if delivery fails.
	alert := domain.SecurityAlert{
		AlertID:    alertID,
		EventID:    auditEvent.EventID,
		EventHash:  auditEvent.EventHash,
		TenantID:   account.TenantID,
		AccountID:  account.ID,
		SessionID:  sessionID,
		EventType:  domain.EventLoginSucceeded,
		Severity:   "critical",
		Summary:    "CRITICAL: Break-glass administrator session activated via " + string(input.AuthMethod),
		OccurredAt: input.Now,
	}
	if err := capabilities.EmitSecurityAlert(ctx, alert); err != nil {
		_ = capabilities.RevokeSessionOnAlertFailure(context.WithoutCancel(ctx), account.TenantID, sessionID, input.Now)
		return LoginOutput{}, domain.ErrMandatoryObservabilityFail
	}

	accessToken, err := capabilities.IssueSessionToken(claims)
	if err != nil {
		_ = capabilities.RevokeSessionOnAlertFailure(context.WithoutCancel(ctx), account.TenantID, sessionID, input.Now)
		return LoginOutput{}, err
	}

	return LoginOutput{
		SessionID:      sessionID,
		TenantID:       account.TenantID,
		AccountID:      account.ID,
		CustodianName:  account.CustodianName,
		AccessToken:    accessToken,
		TokenType:      "Bearer",
		Refreshable:    false,
		AuthMethod:     input.AuthMethod,
		AssuranceLevel: claims.AssuranceLevel,
		Capabilities:   claims.Capabilities,
		IssuedAt:       issuedAt,
		ExpiresAt:      expiresAt,
		AuditEventHash: auditEvent.EventHash,
		AlertID:        alert.AlertID,
	}, nil
}

type VerifySessionUseCapabilities interface {
	VerifySessionToken(token, expectedIssuer string, now time.Time) (domain.SessionClaims, error)
	RecordSessionUse(ctx context.Context, tenantID, sessionID, tokenIDHash string, auditInput AuditAppendInput, now time.Time) (domain.Session, domain.AuditEvent, error)
	NewEventID() (string, error)
	NewAlertID() (string, error)
	EmitSecurityAlert(ctx context.Context, alert domain.SecurityAlert) error
}

type VerifySessionUseInput struct {
	Issuer             string
	AccessToken        string
	RequiredCapability string
	Action             string
	Reason             string
	Now                time.Time
}

type SessionUseOutput = domain.SessionUseOutput

func VerifyAndAuditSessionUse(
	ctx context.Context,
	capabilities VerifySessionUseCapabilities,
	input VerifySessionUseInput,
) (SessionUseOutput, error) {
	input.Issuer = strings.TrimRight(strings.TrimSpace(input.Issuer), "/")
	input.AccessToken = strings.TrimSpace(input.AccessToken)
	input.RequiredCapability = strings.TrimSpace(input.RequiredCapability)
	input.Action = strings.TrimSpace(input.Action)
	input.Reason = strings.TrimSpace(input.Reason)
	input.Now = input.Now.UTC()
	if ctx == nil || capabilities == nil || input.Now.IsZero() {
		return SessionUseOutput{}, domain.ErrInvalid
	}
	if input.Issuer == "" || input.AccessToken == "" || input.Action == "" {
		return SessionUseOutput{}, domain.ErrInvalid
	}
	if input.RequiredCapability != "" && !domain.ValidEmergencyCapability(input.RequiredCapability) {
		return SessionUseOutput{}, domain.ErrForbidden
	}
	claims, err := capabilities.VerifySessionToken(input.AccessToken, input.Issuer, input.Now)
	if err != nil {
		return SessionUseOutput{}, err
	}
	if claims.Refreshable {
		return SessionUseOutput{}, domain.ErrNotRefreshable
	}
	if input.RequiredCapability != "" && !claims.AllowsCapability(input.RequiredCapability) {
		return SessionUseOutput{}, domain.ErrForbidden
	}
	eventID, err := capabilities.NewEventID()
	if err != nil {
		return SessionUseOutput{}, err
	}
	alertID, err := capabilities.NewAlertID()
	if err != nil {
		return SessionUseOutput{}, err
	}
	reasonSummary := input.Reason
	var reasonDigest string
	if reasonSummary != "" {
		reasonDigest = domain.ReasonDigest(reasonSummary)
	}
	session, auditEvent, err := capabilities.RecordSessionUse(
		ctx, claims.TenantID, claims.SessionID, domain.TokenIDHash(claims.TokenID),
		AuditAppendInput{
			EventID:       eventID,
			TenantID:      claims.TenantID,
			AccountID:     claims.AccountID,
			SessionID:     claims.SessionID,
			EventType:     domain.EventSessionUsed,
			Outcome:       "succeeded",
			Severity:      "critical",
			AuthMethod:    string(claims.AuthMethod),
			Action:        input.Action,
			ReasonDigest:  reasonDigest,
			ReasonSummary: reasonSummary,
			OccurredAt:    input.Now,
		},
		input.Now,
	)
	if err != nil {
		return SessionUseOutput{}, err
	}
	alert := domain.SecurityAlert{
		AlertID:    alertID,
		EventID:    auditEvent.EventID,
		EventHash:  auditEvent.EventHash,
		TenantID:   session.TenantID,
		AccountID:  session.AccountID,
		SessionID:  session.SessionID,
		EventType:  domain.EventSessionUsed,
		Severity:   "critical",
		Summary:    "CRITICAL: Break-glass administrator session used for " + input.Action,
		OccurredAt: input.Now,
	}
	if err := capabilities.EmitSecurityAlert(ctx, alert); err != nil {
		return SessionUseOutput{}, domain.ErrMandatoryObservabilityFail
	}
	return SessionUseOutput{
		Session:        session,
		AuditEventHash: auditEvent.EventHash,
		AlertID:        alert.AlertID,
	}, nil
}

type RejectRefreshCapabilities interface {
	NewEventID() (string, error)
	NewAlertID() (string, error)
	AppendAuditEvent(ctx context.Context, auditInput AuditAppendInput) (domain.AuditEvent, error)
	EmitSecurityAlert(ctx context.Context, alert domain.SecurityAlert) error
}

type RejectRefreshInput struct {
	TenantID  string
	AccountID string
	SessionID string
	Route     string
	Now       time.Time
}

func RejectRefresh(
	ctx context.Context,
	capabilities RejectRefreshCapabilities,
	input RejectRefreshInput,
) error {
	tenantID := strings.TrimSpace(input.TenantID)
	if !domain.ValidIdentifier(tenantID) {
		tenantID = "tenant-unknown"
	}
	accountID := strings.TrimSpace(input.AccountID)
	if accountID != "" && !domain.ValidIdentifier(accountID) {
		accountID = ""
	}
	sessionID := strings.TrimSpace(input.SessionID)
	if sessionID != "" && !domain.ValidIdentifier(sessionID) {
		sessionID = ""
	}
	action := strings.TrimSpace(input.Route)
	if action == "" {
		action = "refresh_rejected"
	}
	now := input.Now.UTC()
	if now.IsZero() {
		now = time.Now().UTC()
	}
	if ctx != nil && capabilities != nil {
		if evID, err := capabilities.NewEventID(); err == nil {
			if ev, err := capabilities.AppendAuditEvent(ctx, AuditAppendInput{
				EventID:    evID,
				TenantID:   tenantID,
				AccountID:  accountID,
				SessionID:  sessionID,
				EventType:  domain.EventSessionRefreshRejected,
				Outcome:    "rejected",
				Severity:   "critical",
				Action:     action,
				OccurredAt: now,
			}); err == nil {
				if alID, err := capabilities.NewAlertID(); err == nil {
					_ = capabilities.EmitSecurityAlert(ctx, domain.SecurityAlert{
						AlertID:    alID,
						EventID:    ev.EventID,
						EventHash:  ev.EventHash,
						TenantID:   tenantID,
						AccountID:  accountID,
						SessionID:  sessionID,
						EventType:  domain.EventSessionRefreshRejected,
						Severity:   "critical",
						Summary:    "CRITICAL: Rejected attempt to refresh a non-refreshable break-glass session",
						OccurredAt: now,
					})
				}
			}
		}
	}
	return domain.ErrNotRefreshable
}

type RevokeSessionCapabilities interface {
	VerifySessionToken(token, expectedIssuer string, now time.Time) (domain.SessionClaims, error)
	RevokeSession(ctx context.Context, tenantID, sessionID string, auditInput AuditAppendInput, now time.Time) (domain.AuditEvent, error)
	NewEventID() (string, error)
	NewAlertID() (string, error)
	EmitSecurityAlert(ctx context.Context, alert domain.SecurityAlert) error
}

type RevokeSessionInput struct {
	Issuer      string
	AccessToken string
	Now         time.Time
}

func RevokeSession(
	ctx context.Context,
	capabilities RevokeSessionCapabilities,
	input RevokeSessionInput,
) (string, error) {
	input.Issuer = strings.TrimRight(strings.TrimSpace(input.Issuer), "/")
	input.AccessToken = strings.TrimSpace(input.AccessToken)
	input.Now = input.Now.UTC()
	if ctx == nil || capabilities == nil || input.Now.IsZero() {
		return "", domain.ErrInvalid
	}
	if input.Issuer == "" || input.AccessToken == "" {
		return "", domain.ErrInvalid
	}
	claims, err := capabilities.VerifySessionToken(input.AccessToken, input.Issuer, input.Now)
	if err != nil {
		return "", err
	}
	eventID, err := capabilities.NewEventID()
	if err != nil {
		return "", err
	}
	alertID, err := capabilities.NewAlertID()
	if err != nil {
		return "", err
	}
	auditEvent, err := capabilities.RevokeSession(ctx, claims.TenantID, claims.SessionID, AuditAppendInput{
		EventID:    eventID,
		TenantID:   claims.TenantID,
		AccountID:  claims.AccountID,
		SessionID:  claims.SessionID,
		EventType:  domain.EventSessionRevoked,
		Outcome:    "succeeded",
		Severity:   "critical",
		AuthMethod: string(claims.AuthMethod),
		Action:     "session_revoke",
		OccurredAt: input.Now,
	}, input.Now)
	if err != nil {
		return "", err
	}
	alert := domain.SecurityAlert{
		AlertID:    alertID,
		EventID:    auditEvent.EventID,
		EventHash:  auditEvent.EventHash,
		TenantID:   claims.TenantID,
		AccountID:  claims.AccountID,
		SessionID:  claims.SessionID,
		EventType:  domain.EventSessionRevoked,
		Severity:   "critical",
		Summary:    "Break-glass administrator session revoked",
		OccurredAt: input.Now,
	}
	if err := capabilities.EmitSecurityAlert(ctx, alert); err != nil {
		return "", domain.ErrMandatoryObservabilityFail
	}
	return auditEvent.EventHash, nil
}

type ListAuditEventsCapabilities interface {
	ListAuditEvents(ctx context.Context, tenantID string, limit int) ([]domain.AuditEvent, error)
}

type AuditReport = domain.AuditReport

func ListAuditEvents(ctx context.Context, capabilities ListAuditEventsCapabilities, tenantID string, limit int) (AuditReport, error) {
	tenantID = strings.TrimSpace(tenantID)
	if ctx == nil || capabilities == nil || !domain.ValidIdentifier(tenantID) {
		return AuditReport{}, domain.ErrInvalid
	}
	if limit <= 0 || limit > 500 {
		limit = 200
	}
	events, err := capabilities.ListAuditEvents(ctx, tenantID, limit)
	if err != nil {
		return AuditReport{}, err
	}
	chainValid := domain.VerifyAuditChain(events) == nil
	return AuditReport{ChainValid: chainValid, Events: events}, nil
}

type ListSecurityAlertsCapabilities interface {
	ListSecurityAlerts(ctx context.Context, tenantID string, limit int) ([]domain.SecurityAlert, error)
}

func ListSecurityAlerts(ctx context.Context, capabilities ListSecurityAlertsCapabilities, tenantID string, limit int) ([]domain.SecurityAlert, error) {
	tenantID = strings.TrimSpace(tenantID)
	if ctx == nil || capabilities == nil || !domain.ValidIdentifier(tenantID) {
		return nil, domain.ErrInvalid
	}
	if limit <= 0 || limit > 500 {
		limit = 200
	}
	return capabilities.ListSecurityAlerts(ctx, tenantID, limit)
}
