package accountsecurity

import (
	"bytes"
	"context"
	"encoding/json"
	"errors"
	"io"
	"net/http"
	"regexp"
	"strings"
	"time"

	domain "github.com/domainry/praxis-identity/internal/domain/accountsecurity"
)

const maximumOwnerResponseBytes = 1024 * 1024

var ownerIdentifierPattern = regexp.MustCompile(`^[A-Za-z0-9][A-Za-z0-9._:-]{0,190}$`)

type EmbeddedOwner struct {
	handler http.Handler
}

func NewEmbeddedOwner(handler http.Handler) (*EmbeddedOwner, error) {
	if handler == nil {
		return nil, errors.New("embedded Identity handler is required")
	}
	return &EmbeddedOwner{handler: handler}, nil
}

func (owner *EmbeddedOwner) MemberSecurity(ctx context.Context, accessToken string, userID string) (domain.Profile, error) {
	if owner == nil || owner.handler == nil || ctx == nil || strings.TrimSpace(accessToken) == "" || !ownerIdentifierPattern.MatchString(userID) {
		return domain.Profile{}, domain.ErrInvalid
	}
	response, err := owner.call(ctx, accessToken, http.MethodGet, "/identity/users/"+userID+"/security")
	if err != nil {
		return domain.Profile{}, err
	}
	if response.status != http.StatusOK {
		return domain.Profile{}, ownerError(response.status, response.body)
	}
	var wire ownerSecurityProfile
	decoder := json.NewDecoder(bytes.NewReader(response.body))
	decoder.DisallowUnknownFields()
	if decoder.Decode(&wire) != nil || decoder.Decode(&struct{}{}) != io.EOF {
		return domain.Profile{}, domain.ErrUnavailable
	}
	return wire.profile(userID)
}

func (owner *EmbeddedOwner) RevokeFactor(ctx context.Context, accessToken string, userID string, factorID string) error {
	if owner == nil || owner.handler == nil || ctx == nil || strings.TrimSpace(accessToken) == "" ||
		!ownerIdentifierPattern.MatchString(userID) || !ownerIdentifierPattern.MatchString(factorID) {
		return domain.ErrInvalid
	}
	response, err := owner.call(ctx, accessToken, http.MethodDelete, "/identity/users/"+userID+"/mfa/"+factorID)
	if err != nil {
		return err
	}
	if response.status != http.StatusOK {
		return ownerError(response.status, response.body)
	}
	var result struct {
		Status   string `json:"status"`
		FactorID string `json:"factor_id"`
	}
	decoder := json.NewDecoder(bytes.NewReader(response.body))
	decoder.DisallowUnknownFields()
	if decoder.Decode(&result) != nil || decoder.Decode(&struct{}{}) != io.EOF || result.Status != "disabled" || result.FactorID != factorID {
		return domain.ErrUnavailable
	}
	return nil
}

type ownerResponse struct {
	status   int
	body     []byte
	overflow bool
}

func (owner *EmbeddedOwner) call(ctx context.Context, accessToken string, method string, path string) (ownerResponse, error) {
	request, err := http.NewRequestWithContext(ctx, method, "http://identity.internal"+path, nil)
	if err != nil {
		return ownerResponse{}, domain.ErrUnavailable
	}
	request.RequestURI = path
	request.Header.Set("Accept", "application/json")
	request.Header.Set("Authorization", "Bearer "+accessToken)
	capture := &boundedOwnerCapture{header: make(http.Header)}
	owner.handler.ServeHTTP(capture, request)
	if capture.overflow {
		return ownerResponse{}, domain.ErrUnavailable
	}
	status := capture.status
	if status == 0 {
		status = http.StatusOK
	}
	return ownerResponse{status: status, body: append([]byte(nil), capture.body.Bytes()...)}, nil
}

type boundedOwnerCapture struct {
	header   http.Header
	status   int
	body     bytes.Buffer
	overflow bool
}

func (capture *boundedOwnerCapture) Header() http.Header { return capture.header }

func (capture *boundedOwnerCapture) WriteHeader(status int) {
	if capture.status == 0 {
		capture.status = status
	}
}

func (capture *boundedOwnerCapture) Write(value []byte) (int, error) {
	if capture.status == 0 {
		capture.status = http.StatusOK
	}
	if capture.body.Len()+len(value) > maximumOwnerResponseBytes {
		capture.overflow = true
		return 0, errors.New("embedded Identity response exceeds limit")
	}
	return capture.body.Write(value)
}

type ownerSecurityProfile struct {
	Credential       *ownerCredential  `json:"credential"`
	Sessions         []json.RawMessage `json:"sessions"`
	ExternalAccounts []json.RawMessage `json:"external_accounts"`
	MFAFactors       []ownerFactor     `json:"mfa_factors"`
	MFAEnabled       bool              `json:"mfa_enabled"`
	ActiveSessions   int               `json:"active_sessions"`
	Locked           bool              `json:"locked"`
}

type ownerCredential struct {
	UserID             string `json:"user_id"`
	PasswordUpdatedAt  string `json:"password_updated_at"`
	FailedLoginCount   int    `json:"failed_login_count"`
	LockedUntil        string `json:"locked_until"`
	LastLoginAt        string `json:"last_login_at"`
	MustChangePassword bool   `json:"must_change_password"`
}

type ownerFactor struct {
	ID         string `json:"id"`
	Type       string `json:"type"`
	Label      string `json:"label"`
	Provider   string `json:"provider"`
	Status     string `json:"status"`
	VerifiedAt string `json:"verified_at"`
	LastUsedAt string `json:"last_used_at"`
	CreatedAt  string `json:"created_at"`
}

func (wire ownerSecurityProfile) profile(userID string) (domain.Profile, error) {
	if len(wire.Sessions) > 10_000 || len(wire.ExternalAccounts) > 10_000 || len(wire.MFAFactors) > 128 ||
		wire.ActiveSessions < 0 || wire.ActiveSessions > len(wire.Sessions) {
		return domain.Profile{}, domain.ErrUnavailable
	}
	profile := domain.Profile{
		UserID: userID, MFAEnabled: wire.MFAEnabled, ActiveSessions: wire.ActiveSessions,
		ExternalAccountCount: len(wire.ExternalAccounts), Locked: wire.Locked,
		Factors: make([]domain.Factor, 0, len(wire.MFAFactors)),
	}
	if wire.Credential != nil {
		if wire.Credential.UserID != userID || wire.Credential.FailedLoginCount < 0 || wire.Credential.FailedLoginCount > 1_000_000 {
			return domain.Profile{}, domain.ErrUnavailable
		}
		passwordUpdatedAt, err := parseOptionalOwnerTime(wire.Credential.PasswordUpdatedAt)
		if err != nil {
			return domain.Profile{}, domain.ErrUnavailable
		}
		lastLoginAt, err := parseOptionalOwnerTime(wire.Credential.LastLoginAt)
		if err != nil {
			return domain.Profile{}, domain.ErrUnavailable
		}
		if _, err := parseOptionalOwnerTime(wire.Credential.LockedUntil); err != nil {
			return domain.Profile{}, domain.ErrUnavailable
		}
		profile.Credential = &domain.CredentialSummary{
			PasswordUpdatedAt: passwordUpdatedAt, LastLoginAt: lastLoginAt,
			MustChangePassword: wire.Credential.MustChangePassword,
		}
	}
	for _, factor := range wire.MFAFactors {
		status := strings.ToLower(strings.TrimSpace(factor.Status))
		switch status {
		case "pending":
			continue
		case "disabled":
			status = "revoked"
		}
		verifiedAt, err := parseOptionalOwnerTime(factor.VerifiedAt)
		if err != nil {
			return domain.Profile{}, domain.ErrUnavailable
		}
		lastUsedAt, err := parseOptionalOwnerTime(factor.LastUsedAt)
		if err != nil {
			return domain.Profile{}, domain.ErrUnavailable
		}
		createdAt, err := parseOptionalOwnerTime(factor.CreatedAt)
		if err != nil {
			return domain.Profile{}, domain.ErrUnavailable
		}
		item := domain.Factor{
			ID: factor.ID, Type: strings.ToLower(strings.TrimSpace(factor.Type)), Label: factor.Label,
			Provider: factor.Provider, Status: status,
			VerifiedAt: verifiedAt, LastUsedAt: lastUsedAt, CreatedAt: createdAt,
		}
		if item.Validate() != nil {
			return domain.Profile{}, domain.ErrUnavailable
		}
		profile.Factors = append(profile.Factors, item)
	}
	if profile.Validate() != nil {
		return domain.Profile{}, domain.ErrUnavailable
	}
	return profile, nil
}

func ownerError(status int, body []byte) error {
	var failure struct {
		Code string `json:"code"`
	}
	_ = json.Unmarshal(body, &failure)
	switch {
	case status == http.StatusUnauthorized || status == http.StatusForbidden:
		return domain.ErrForbidden
	case status == http.StatusNotFound || strings.Contains(failure.Code, "user_not_found") || failure.Code == "auth.mfa_factor_not_found":
		return domain.ErrNotFound
	case status == http.StatusConflict || status == http.StatusPreconditionFailed:
		return domain.ErrConflict
	case status >= 500:
		return domain.ErrUnavailable
	default:
		return domain.ErrInvalid
	}
}

func parseOptionalOwnerTime(value string) (time.Time, error) {
	value = strings.TrimSpace(value)
	if value == "" {
		return time.Time{}, nil
	}
	parsed, err := time.Parse(time.RFC3339Nano, value)
	if err != nil {
		return time.Time{}, err
	}
	return parsed.UTC(), nil
}
