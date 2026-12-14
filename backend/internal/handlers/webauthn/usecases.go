package webauthn

import (
	"context"
	"encoding/base64"
	"errors"
	"strings"
	"time"

	domain "github.com/domainry/praxis-identity/internal/domain/webauthn"
)

type BeginRegistrationCapabilities interface {
	ListActiveCredentials(ctx context.Context, tenantID, userID string, purpose domain.CredentialPurpose) ([]domain.Credential, error)
	NewChallengeID() (string, error)
	NewChallengeBytes() ([]byte, error)
	SaveChallenge(ctx context.Context, record domain.ChallengeRecord, now time.Time) error
	RecordAuditEvent(ctx context.Context, event domain.AuditEvent) error
}

type BeginRegistrationInput struct {
	RP                      domain.RelyingPartyConfig
	TenantID                string
	UserID                  string
	UserName                string
	UserDisplayName         string
	Purpose                 domain.CredentialPurpose
	RequireUserVerification bool
	Now                     time.Time
}

type BeginRegistrationOutput = domain.BeginRegistrationOutput

func BeginRegistration(
	ctx context.Context,
	capabilities BeginRegistrationCapabilities,
	input BeginRegistrationInput,
) (BeginRegistrationOutput, error) {
	input.RP = input.RP.Normalize()
	input.TenantID = strings.TrimSpace(input.TenantID)
	input.UserID = strings.TrimSpace(input.UserID)
	input.UserName = strings.TrimSpace(input.UserName)
	input.UserDisplayName = strings.TrimSpace(input.UserDisplayName)
	input.Now = input.Now.UTC()
	if input.Purpose == "" {
		input.Purpose = domain.PurposePasskey
	}
	if ctx == nil || capabilities == nil || input.RP.Validate() != nil {
		return BeginRegistrationOutput{}, domain.ErrInvalid
	}
	if !domain.ValidIdentifier(input.TenantID) || !domain.ValidIdentifier(input.UserID) || !input.Purpose.Valid() || input.Now.IsZero() {
		return BeginRegistrationOutput{}, domain.ErrInvalid
	}
	if input.UserName == "" {
		input.UserName = input.UserID
	}
	if input.UserDisplayName == "" {
		input.UserDisplayName = input.UserName
	}

	existing, err := capabilities.ListActiveCredentials(ctx, input.TenantID, input.UserID, input.Purpose)
	if err != nil {
		return BeginRegistrationOutput{}, err
	}
	excludeIDs := make([]string, 0, len(existing))
	for _, cred := range existing {
		excludeIDs = append(excludeIDs, base64.RawURLEncoding.EncodeToString(cred.CredentialID))
	}

	challengeID, err := capabilities.NewChallengeID()
	if err != nil {
		return BeginRegistrationOutput{}, err
	}
	rawChallenge, err := capabilities.NewChallengeBytes()
	if err != nil {
		return BeginRegistrationOutput{}, err
	}
	if len(rawChallenge) < domain.MinChallengeBytes {
		return BeginRegistrationOutput{}, domain.ErrInvalid
	}
	expiresAt := input.Now.Add(input.RP.ChallengeTTL)
	record := domain.ChallengeRecord{
		ChallengeID:             challengeID,
		ChallengeDigest:         domain.ChallengeDigest(rawChallenge),
		TenantID:                input.TenantID,
		UserID:                  input.UserID,
		Ceremony:                domain.CeremonyRegistration,
		Purpose:                 input.Purpose,
		RequireUserVerification: input.RequireUserVerification,
		CreatedAt:               input.Now,
		ExpiresAt:               expiresAt,
	}
	if err := record.Validate(input.Now); err != nil {
		return BeginRegistrationOutput{}, err
	}
	if err := capabilities.SaveChallenge(ctx, record, input.Now); err != nil {
		return BeginRegistrationOutput{}, err
	}
	if err := capabilities.RecordAuditEvent(ctx, domain.AuditEvent{
		TenantID: input.TenantID, UserID: input.UserID,
		EventType: "webauthn.registration_started", Outcome: "succeeded", Reason: "challenge_issued",
		OccurredAt: input.Now,
	}); err != nil {
		return BeginRegistrationOutput{}, err
	}
	uv := "preferred"
	if input.RequireUserVerification {
		uv = "required"
	}
	return BeginRegistrationOutput{
		ChallengeID:          challengeID,
		Challenge:            base64.RawURLEncoding.EncodeToString(rawChallenge),
		RPID:                 input.RP.RPID,
		RPName:               input.RP.RPName,
		UserID:               base64.RawURLEncoding.EncodeToString([]byte(input.UserID)),
		UserName:             input.UserName,
		UserDisplayName:      input.UserDisplayName,
		ExcludeCredentialIDs: excludeIDs,
		Algorithms:           []domain.COSEAlgorithm{domain.COSEAlgorithmES256, domain.COSEAlgorithmEdDSA},
		UserVerification:     uv,
		Attestation:          "none",
		ExpiresAt:            expiresAt,
	}, nil
}

type CompleteRegistrationCapabilities interface {
	LoadPendingChallenge(ctx context.Context, tenantID, challengeID string, ceremony domain.CeremonyKind, now time.Time) (domain.ChallengeRecord, error)
	VerifyRegistration(rp domain.RelyingPartyConfig, input domain.RegistrationVerificationInput) (domain.VerifiedRegistration, error)
	CompleteRegistration(ctx context.Context, challengeID string, credential domain.Credential, event domain.AuditEvent, now time.Time) error
	RecordAuditEvent(ctx context.Context, event domain.AuditEvent) error
}

type CompleteRegistrationInput struct {
	RP                domain.RelyingPartyConfig
	TenantID          string
	UserID            string
	Purpose           domain.CredentialPurpose
	ChallengeID       string
	Challenge         string
	Label             string
	RawCredentialID   []byte
	ClientDataJSON    []byte
	AttestationObject []byte
	Now               time.Time
}

func CompleteRegistration(
	ctx context.Context,
	capabilities CompleteRegistrationCapabilities,
	input CompleteRegistrationInput,
) (domain.CredentialSummary, error) {
	input.RP = input.RP.Normalize()
	input.TenantID = strings.TrimSpace(input.TenantID)
	input.UserID = strings.TrimSpace(input.UserID)
	input.ChallengeID = strings.TrimSpace(input.ChallengeID)
	input.Challenge = strings.TrimSpace(input.Challenge)
	input.Label = strings.TrimSpace(input.Label)
	input.Now = input.Now.UTC()
	if input.Purpose == "" {
		input.Purpose = domain.PurposePasskey
	}
	if ctx == nil || capabilities == nil || input.RP.Validate() != nil {
		return domain.CredentialSummary{}, domain.ErrInvalid
	}
	if !domain.ValidIdentifier(input.TenantID) || !domain.ValidIdentifier(input.UserID) || !input.Purpose.Valid() {
		return domain.CredentialSummary{}, domain.ErrInvalid
	}
	if !domain.ValidIdentifier(input.ChallengeID) || input.Now.IsZero() {
		return domain.CredentialSummary{}, domain.ErrInvalid
	}
	if !domain.ValidLabel(input.Label) {
		return domain.CredentialSummary{}, domain.ErrInvalid
	}
	rawChallenge, err := base64.RawURLEncoding.DecodeString(input.Challenge)
	if err != nil || len(rawChallenge) < domain.MinChallengeBytes {
		return domain.CredentialSummary{}, domain.ErrInvalid
	}
	record, err := capabilities.LoadPendingChallenge(ctx, input.TenantID, input.ChallengeID, domain.CeremonyRegistration, input.Now)
	if err != nil {
		return domain.CredentialSummary{}, err
	}
	if !record.MatchesRegistration(input.TenantID, input.UserID, input.Purpose, domain.ChallengeDigest(rawChallenge)) {
		_ = capabilities.RecordAuditEvent(ctx, domain.AuditEvent{
			TenantID: input.TenantID, UserID: input.UserID,
			EventType: "webauthn.registration_failed", Outcome: "rejected", Reason: "challenge_binding_mismatch",
			OccurredAt: input.Now,
		})
		return domain.CredentialSummary{}, domain.ErrUnauthorized
	}

	verified, err := capabilities.VerifyRegistration(input.RP, domain.RegistrationVerificationInput{
		ExpectedChallenge:       rawChallenge,
		RequireUserVerification: record.RequireUserVerification,
		RawCredentialID:         input.RawCredentialID,
		ClientDataJSON:          input.ClientDataJSON,
		AttestationObject:       input.AttestationObject,
	})
	if err != nil {
		_ = capabilities.RecordAuditEvent(ctx, domain.AuditEvent{
			TenantID: input.TenantID, UserID: input.UserID,
			EventType: "webauthn.registration_failed", Outcome: "rejected", Reason: auditReason(err),
			OccurredAt: input.Now,
		})
		return domain.CredentialSummary{}, err
	}

	cred := domain.Credential{
		CredentialIDHash: domain.CredentialIDHash(verified.CredentialID),
		CredentialID:     verified.CredentialID,
		TenantID:         input.TenantID,
		UserID:           input.UserID,
		Purpose:          input.Purpose,
		Label:            input.Label,
		Algorithm:        verified.COSEPublicKey.Algorithm,
		COSEPublicKey:    verified.COSEPublicKey.Raw,
		AAGUID:           verified.AAGUID,
		SignCount:        verified.SignCount,
		BackupEligible:   verified.BackupEligible,
		BackupState:      verified.BackupState,
		Status:           domain.StatusActive,
		CreatedAt:        input.Now,
	}
	if err := cred.Validate(); err != nil {
		return domain.CredentialSummary{}, err
	}
	event := domain.AuditEvent{
		TenantID:         input.TenantID,
		UserID:           input.UserID,
		CredentialIDHash: cred.CredentialIDHash,
		EventType:        "webauthn.registration_completed",
		Outcome:          "succeeded",
		Reason:           "credential_registered",
		OccurredAt:       input.Now,
	}
	if err := capabilities.CompleteRegistration(ctx, input.ChallengeID, cred, event, input.Now); err != nil {
		return domain.CredentialSummary{}, err
	}
	return summarizeCredential(cred), nil
}

type BeginAuthenticationCapabilities interface {
	ListActiveCredentials(ctx context.Context, tenantID, userID string, purpose domain.CredentialPurpose) ([]domain.Credential, error)
	NewChallengeID() (string, error)
	NewChallengeBytes() ([]byte, error)
	SaveChallenge(ctx context.Context, record domain.ChallengeRecord, now time.Time) error
	RecordAuditEvent(ctx context.Context, event domain.AuditEvent) error
}

type BeginAuthenticationInput struct {
	RP                      domain.RelyingPartyConfig
	TenantID                string
	UserID                  string
	Purpose                 domain.CredentialPurpose
	RequireUserVerification bool
	Now                     time.Time
}

type BeginAuthenticationOutput = domain.BeginAuthenticationOutput

func BeginAuthentication(
	ctx context.Context,
	capabilities BeginAuthenticationCapabilities,
	input BeginAuthenticationInput,
) (BeginAuthenticationOutput, error) {
	input.RP = input.RP.Normalize()
	input.TenantID = strings.TrimSpace(input.TenantID)
	input.UserID = strings.TrimSpace(input.UserID)
	input.Now = input.Now.UTC()
	if input.Purpose == "" {
		input.Purpose = domain.PurposePasskey
	}
	if ctx == nil || capabilities == nil || input.RP.Validate() != nil {
		return BeginAuthenticationOutput{}, domain.ErrInvalid
	}
	if !domain.ValidIdentifier(input.TenantID) || !input.Purpose.Valid() || input.Now.IsZero() {
		return BeginAuthenticationOutput{}, domain.ErrInvalid
	}
	if input.UserID != "" && !domain.ValidIdentifier(input.UserID) {
		return BeginAuthenticationOutput{}, domain.ErrInvalid
	}

	var allowIDs []string
	if input.UserID != "" {
		credentials, err := capabilities.ListActiveCredentials(ctx, input.TenantID, input.UserID, input.Purpose)
		if err != nil {
			return BeginAuthenticationOutput{}, err
		}
		allowIDs = make([]string, 0, len(credentials))
		for _, cred := range credentials {
			allowIDs = append(allowIDs, base64.RawURLEncoding.EncodeToString(cred.CredentialID))
		}
	} else {
		allowIDs = []string{}
	}

	challengeID, err := capabilities.NewChallengeID()
	if err != nil {
		return BeginAuthenticationOutput{}, err
	}
	rawChallenge, err := capabilities.NewChallengeBytes()
	if err != nil {
		return BeginAuthenticationOutput{}, err
	}
	if len(rawChallenge) < domain.MinChallengeBytes {
		return BeginAuthenticationOutput{}, domain.ErrInvalid
	}
	expiresAt := input.Now.Add(input.RP.ChallengeTTL)
	record := domain.ChallengeRecord{
		ChallengeID:             challengeID,
		ChallengeDigest:         domain.ChallengeDigest(rawChallenge),
		TenantID:                input.TenantID,
		UserID:                  input.UserID,
		Ceremony:                domain.CeremonyAuthentication,
		Purpose:                 input.Purpose,
		RequireUserVerification: input.RequireUserVerification,
		CreatedAt:               input.Now,
		ExpiresAt:               expiresAt,
	}
	if err := record.Validate(input.Now); err != nil {
		return BeginAuthenticationOutput{}, err
	}
	if err := capabilities.SaveChallenge(ctx, record, input.Now); err != nil {
		return BeginAuthenticationOutput{}, err
	}
	if err := capabilities.RecordAuditEvent(ctx, domain.AuditEvent{
		TenantID: input.TenantID, UserID: input.UserID,
		EventType: "webauthn.authentication_started", Outcome: "succeeded", Reason: "challenge_issued",
		OccurredAt: input.Now,
	}); err != nil {
		return BeginAuthenticationOutput{}, err
	}
	uv := "preferred"
	if input.RequireUserVerification {
		uv = "required"
	}
	return BeginAuthenticationOutput{
		ChallengeID:        challengeID,
		Challenge:          base64.RawURLEncoding.EncodeToString(rawChallenge),
		RPID:               input.RP.RPID,
		AllowCredentialIDs: allowIDs,
		UserVerification:   uv,
		ExpiresAt:          expiresAt,
	}, nil
}

type CompleteAuthenticationCapabilities interface {
	LoadPendingChallenge(ctx context.Context, tenantID, challengeID string, ceremony domain.CeremonyKind, now time.Time) (domain.ChallengeRecord, error)
	LoadCredentialByHash(ctx context.Context, tenantID, credentialIDHash string) (domain.Credential, error)
	VerifyAssertion(rp domain.RelyingPartyConfig, credential domain.Credential, input domain.AssertionVerificationInput) (domain.VerifiedAssertion, error)
	CompleteAssertion(ctx context.Context, challengeID, tenantID, credentialIDHash string, previousSignCount, newSignCount uint32, backupState bool, event domain.AuditEvent, now time.Time) error
	MarkCredentialCompromised(ctx context.Context, tenantID, credentialIDHash string, event domain.AuditEvent, now time.Time) error
	RecordAuditEvent(ctx context.Context, event domain.AuditEvent) error
	NewTokenID() (string, error)
	IssueSessionToken(claims domain.SessionClaims) (string, error)
}

type CompleteAuthenticationInput struct {
	RP                domain.RelyingPartyConfig
	Issuer            string
	SessionTTL        time.Duration
	TenantID          string
	Purpose           domain.CredentialPurpose
	ChallengeID       string
	Challenge         string
	CredentialID      []byte
	ClientDataJSON    []byte
	AuthenticatorData []byte
	Signature         []byte
	Now               time.Time
}

type CompleteAuthenticationOutput = domain.CompleteAuthenticationOutput

func CompleteAuthentication(
	ctx context.Context,
	capabilities CompleteAuthenticationCapabilities,
	input CompleteAuthenticationInput,
) (CompleteAuthenticationOutput, error) {
	input.RP = input.RP.Normalize()
	input.Issuer = strings.TrimRight(strings.TrimSpace(input.Issuer), "/")
	input.TenantID = strings.TrimSpace(input.TenantID)
	input.ChallengeID = strings.TrimSpace(input.ChallengeID)
	input.Challenge = strings.TrimSpace(input.Challenge)
	input.Now = input.Now.UTC()
	if input.Purpose == "" {
		input.Purpose = domain.PurposePasskey
	}
	if input.SessionTTL == 0 {
		input.SessionTTL = domain.MaxSessionTTL
	}
	if ctx == nil || capabilities == nil || input.RP.Validate() != nil {
		return CompleteAuthenticationOutput{}, domain.ErrInvalid
	}
	if input.Issuer == "" || input.SessionTTL <= 0 || input.SessionTTL > domain.MaxSessionTTL {
		return CompleteAuthenticationOutput{}, domain.ErrInvalid
	}
	if !domain.ValidIdentifier(input.TenantID) || !input.Purpose.Valid() || !domain.ValidIdentifier(input.ChallengeID) {
		return CompleteAuthenticationOutput{}, domain.ErrInvalid
	}
	if len(input.CredentialID) == 0 || input.Now.IsZero() {
		return CompleteAuthenticationOutput{}, domain.ErrInvalid
	}
	rawChallenge, err := base64.RawURLEncoding.DecodeString(input.Challenge)
	if err != nil || len(rawChallenge) < domain.MinChallengeBytes {
		return CompleteAuthenticationOutput{}, domain.ErrInvalid
	}

	record, err := capabilities.LoadPendingChallenge(ctx, input.TenantID, input.ChallengeID, domain.CeremonyAuthentication, input.Now)
	if err != nil {
		return CompleteAuthenticationOutput{}, err
	}
	if !record.MatchesAuthentication(input.TenantID, input.Purpose, domain.ChallengeDigest(rawChallenge)) {
		_ = capabilities.RecordAuditEvent(ctx, domain.AuditEvent{
			TenantID: input.TenantID, UserID: record.UserID,
			EventType: "webauthn.authentication_failed", Outcome: "rejected", Reason: "challenge_binding_mismatch",
			OccurredAt: input.Now,
		})
		return CompleteAuthenticationOutput{}, domain.ErrUnauthorized
	}

	credHash := domain.CredentialIDHash(input.CredentialID)
	cred, err := capabilities.LoadCredentialByHash(ctx, input.TenantID, credHash)
	if err != nil {
		_ = capabilities.RecordAuditEvent(ctx, domain.AuditEvent{
			TenantID: input.TenantID, UserID: record.UserID, CredentialIDHash: credHash,
			EventType: "webauthn.authentication_failed", Outcome: "rejected", Reason: "credential_not_found",
			OccurredAt: input.Now,
		})
		return CompleteAuthenticationOutput{}, err
	}
	if cred.Purpose != input.Purpose || (record.UserID != "" && cred.UserID != record.UserID) {
		_ = capabilities.RecordAuditEvent(ctx, domain.AuditEvent{
			TenantID: input.TenantID, UserID: cred.UserID, CredentialIDHash: credHash,
			EventType: "webauthn.authentication_failed", Outcome: "rejected", Reason: "credential_subject_mismatch",
			OccurredAt: input.Now,
		})
		return CompleteAuthenticationOutput{}, domain.ErrForbidden
	}

	verified, err := capabilities.VerifyAssertion(input.RP, cred, domain.AssertionVerificationInput{
		ExpectedChallenge:       rawChallenge,
		RequireUserVerification: record.RequireUserVerification,
		ClientDataJSON:          input.ClientDataJSON,
		AuthenticatorData:       input.AuthenticatorData,
		Signature:               input.Signature,
	})
	if err != nil {
		if errors.Is(err, domain.ErrCloneDetected) {
			if _, pendingErr := capabilities.LoadPendingChallenge(ctx, input.TenantID, input.ChallengeID, domain.CeremonyAuthentication, input.Now); pendingErr != nil {
				return CompleteAuthenticationOutput{}, pendingErr
			}
			_ = capabilities.MarkCredentialCompromised(ctx, input.TenantID, credHash, domain.AuditEvent{
				TenantID: input.TenantID, UserID: cred.UserID, CredentialIDHash: credHash,
				EventType: "webauthn.clone_detected", Outcome: "rejected", Reason: "sign_count_anomaly",
				OccurredAt: input.Now,
			}, input.Now)
			return CompleteAuthenticationOutput{}, domain.ErrCloneDetected
		}
		_ = capabilities.RecordAuditEvent(ctx, domain.AuditEvent{
			TenantID: input.TenantID, UserID: cred.UserID, CredentialIDHash: credHash,
			EventType: "webauthn.authentication_failed", Outcome: "rejected", Reason: auditReason(err),
			OccurredAt: input.Now,
		})
		return CompleteAuthenticationOutput{}, err
	}

	tokenID, err := capabilities.NewTokenID()
	if err != nil {
		return CompleteAuthenticationOutput{}, err
	}
	expiresAt := input.Now.Add(input.SessionTTL).Truncate(time.Second)
	claims := domain.SessionClaims{
		Issuer:           input.Issuer,
		Subject:          "user:" + cred.UserID,
		Audience:         domain.SessionAudience,
		TokenID:          tokenID,
		TenantID:         cred.TenantID,
		UserID:           cred.UserID,
		CredentialIDHash: cred.CredentialIDHash,
		AssuranceLevel:   domain.AssuranceLevelPhishingResistant,
		AuthMethods:      []string{"webauthn"},
		IssuedAt:         input.Now.Truncate(time.Second),
		ExpiresAt:        expiresAt,
	}
	if err := claims.Validate(input.Now); err != nil {
		return CompleteAuthenticationOutput{}, err
	}
	event := domain.AuditEvent{
		TenantID:         cred.TenantID,
		UserID:           cred.UserID,
		CredentialIDHash: cred.CredentialIDHash,
		EventType:        "webauthn.authentication_succeeded",
		Outcome:          "succeeded",
		Reason:           "assertion_verified",
		OccurredAt:       input.Now,
	}
	if err := capabilities.CompleteAssertion(
		ctx, input.ChallengeID, cred.TenantID, cred.CredentialIDHash,
		cred.SignCount, verified.NewSignCount, verified.BackupState, event, input.Now,
	); err != nil {
		return CompleteAuthenticationOutput{}, err
	}
	accessToken, err := capabilities.IssueSessionToken(claims)
	if err != nil {
		return CompleteAuthenticationOutput{}, err
	}
	return CompleteAuthenticationOutput{
		TenantID:         cred.TenantID,
		UserID:           cred.UserID,
		CredentialID:     base64.RawURLEncoding.EncodeToString(cred.CredentialID),
		AccessToken:      accessToken,
		TokenType:        "Bearer",
		ExpiresAt:        expiresAt,
		AssuranceLevel:   claims.AssuranceLevel,
		AuthMethods:      claims.AuthMethods,
		NewSignCount:     verified.NewSignCount,
		UserVerified:     verified.UserVerified,
		CredentialStatus: domain.StatusActive,
	}, nil
}

type ListCredentialsCapabilities interface {
	ListCredentials(ctx context.Context, tenantID, userID string, purpose domain.CredentialPurpose) ([]domain.Credential, error)
}

type ListCredentialsInput struct {
	TenantID string
	UserID   string
	Purpose  domain.CredentialPurpose
}

func ListCredentials(
	ctx context.Context,
	capabilities ListCredentialsCapabilities,
	input ListCredentialsInput,
) ([]domain.CredentialSummary, error) {
	input.TenantID = strings.TrimSpace(input.TenantID)
	input.UserID = strings.TrimSpace(input.UserID)
	if input.Purpose == "" {
		input.Purpose = domain.PurposePasskey
	}
	if ctx == nil || capabilities == nil || !input.Purpose.Valid() {
		return nil, domain.ErrInvalid
	}
	if !domain.ValidIdentifier(input.TenantID) || !domain.ValidIdentifier(input.UserID) {
		return nil, domain.ErrInvalid
	}
	credentials, err := capabilities.ListCredentials(ctx, input.TenantID, input.UserID, input.Purpose)
	if err != nil {
		return nil, err
	}
	result := make([]domain.CredentialSummary, 0, len(credentials))
	for _, cred := range credentials {
		result = append(result, summarizeCredential(cred))
	}
	return result, nil
}

type RevokeCredentialCapabilities interface {
	RevokeCredential(ctx context.Context, tenantID, userID, credentialIDHash string, event domain.AuditEvent, now time.Time) error
}

type RevokeCredentialInput struct {
	TenantID     string
	UserID       string
	CredentialID []byte
	Now          time.Time
}

func RevokeCredential(
	ctx context.Context,
	capabilities RevokeCredentialCapabilities,
	input RevokeCredentialInput,
) error {
	input.TenantID = strings.TrimSpace(input.TenantID)
	input.UserID = strings.TrimSpace(input.UserID)
	input.Now = input.Now.UTC()
	if ctx == nil || capabilities == nil || input.Now.IsZero() {
		return domain.ErrInvalid
	}
	if !domain.ValidIdentifier(input.TenantID) || !domain.ValidIdentifier(input.UserID) || len(input.CredentialID) == 0 {
		return domain.ErrInvalid
	}
	credHash := domain.CredentialIDHash(input.CredentialID)
	event := domain.AuditEvent{
		TenantID:         input.TenantID,
		UserID:           input.UserID,
		CredentialIDHash: credHash,
		EventType:        "webauthn.credential_revoked",
		Outcome:          "succeeded",
		Reason:           "subject_revoked",
		OccurredAt:       input.Now,
	}
	return capabilities.RevokeCredential(ctx, input.TenantID, input.UserID, credHash, event, input.Now)
}

func summarizeCredential(cred domain.Credential) domain.CredentialSummary {
	return domain.CredentialSummary{
		CredentialID:   base64.RawURLEncoding.EncodeToString(cred.CredentialID),
		Label:          cred.Label,
		Purpose:        cred.Purpose,
		Algorithm:      cred.Algorithm.Name(),
		SignCount:      cred.SignCount,
		BackupEligible: cred.BackupEligible,
		BackupState:    cred.BackupState,
		Status:         cred.Status,
		CreatedAt:      cred.CreatedAt,
		LastUsedAt:     cred.LastUsedAt,
	}
}

func auditReason(err error) string {
	switch {
	case errors.Is(err, domain.ErrOriginMismatch):
		return "origin_mismatch"
	case errors.Is(err, domain.ErrRPIDMismatch):
		return "rp_id_mismatch"
	case errors.Is(err, domain.ErrUserVerificationRequired):
		return "user_verification_required"
	case errors.Is(err, domain.ErrInvalidSignature):
		return "invalid_signature"
	case errors.Is(err, domain.ErrCloneDetected):
		return "sign_count_anomaly"
	case errors.Is(err, domain.ErrChallengeExpired):
		return "challenge_expired"
	case errors.Is(err, domain.ErrChallengeReplayed):
		return "challenge_replayed"
	default:
		return "verification_failed"
	}
}
