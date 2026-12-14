package webauthn

import (
	"context"
	"encoding/base64"
	"encoding/json"
	"errors"
	"io"
	"net/http"
	"strings"
	"time"

	"github.com/domainry/domainry-foundation/httpresponse"
	identitysdk "github.com/domainry/domainry-identity-sdk"
	identityhttpmiddleware "github.com/domainry/domainry-identity-sdk/httpmiddleware"
	domain "github.com/domainry/praxis-identity/internal/domain/webauthn"
)

const (
	ManagementBasePath = "/api/identity/v1/webauthn"
	AuthBasePath       = "/api/identity/v1/auth/webauthn"

	maxJSONBodyBytes = 16 << 10
)

type BeginRegistrationCommand struct {
	RP                      domain.RelyingPartyConfig
	TenantID                string
	UserID                  string
	UserName                string
	UserDisplayName         string
	Purpose                 domain.CredentialPurpose
	RequireUserVerification bool
	Now                     time.Time
}

type CompleteRegistrationCommand struct {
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

type BeginAuthenticationCommand struct {
	RP                      domain.RelyingPartyConfig
	TenantID                string
	UserID                  string
	Purpose                 domain.CredentialPurpose
	RequireUserVerification bool
	Now                     time.Time
}

type CompleteAuthenticationCommand struct {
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

type ListCredentialsQuery struct {
	TenantID string
	UserID   string
	Purpose  domain.CredentialPurpose
}

type RevokeCredentialCommand struct {
	TenantID     string
	UserID       string
	CredentialID []byte
	Now          time.Time
}

type Operations interface {
	BeginRegistration(context.Context, BeginRegistrationCommand) (domain.BeginRegistrationOutput, error)
	CompleteRegistration(context.Context, CompleteRegistrationCommand) (domain.CredentialSummary, error)
	BeginAuthentication(context.Context, BeginAuthenticationCommand) (domain.BeginAuthenticationOutput, error)
	CompleteAuthentication(context.Context, CompleteAuthenticationCommand) (domain.CompleteAuthenticationOutput, error)
	ListCredentials(context.Context, ListCredentialsQuery) ([]domain.CredentialSummary, error)
	RevokeCredential(context.Context, RevokeCredentialCommand) error
}

type RoutesConfig struct {
	RP         domain.RelyingPartyConfig
	Issuer     string
	SessionTTL time.Duration
	Now        func() time.Time
}

type routes struct {
	operations Operations
	config     RoutesConfig
}

func NewManagementRoutes(
	operations Operations,
	middleware *identityhttpmiddleware.Middleware,
	config RoutesConfig,
) (http.Handler, error) {
	if operations == nil || middleware == nil {
		return nil, errors.New("WebAuthn management routes require operations and middleware")
	}
	r, err := newRoutes(operations, config)
	if err != nil {
		return nil, err
	}
	guard := func(next http.HandlerFunc) http.Handler {
		return middleware.Authenticate(middleware.RequirePasswordChanged(bearerOnlyGuard(next)))
	}
	mux := http.NewServeMux()
	mux.Handle("GET "+ManagementBasePath+"/credentials", guard(r.listCredentials))
	mux.Handle("GET "+ManagementBasePath+"/passkeys", guard(r.listCredentials))
	mux.Handle("POST "+ManagementBasePath+"/register/begin", guard(r.beginRegistration))
	mux.Handle("POST "+ManagementBasePath+"/register/complete", guard(r.completeRegistration))
	mux.Handle("POST "+ManagementBasePath+"/credentials/{credentialID}/revoke", guard(r.revokeCredential))
	mux.Handle("POST "+ManagementBasePath+"/passkeys/{credentialID}/revoke", guard(r.revokeCredential))
	mux.HandleFunc("/", func(w http.ResponseWriter, req *http.Request) {
		httpresponse.WriteError(w, req, httpresponse.Failure{Status: http.StatusNotFound, Code: "webauthn.not_found"})
	})
	return withSecurityHeaders(mux), nil
}

func NewAuthRoutes(operations Operations, config RoutesConfig) (http.Handler, error) {
	if operations == nil {
		return nil, errors.New("WebAuthn auth routes require operations")
	}
	r, err := newRoutes(operations, config)
	if err != nil {
		return nil, err
	}
	mux := http.NewServeMux()
	mux.HandleFunc("POST "+AuthBasePath+"/begin", r.beginAuthentication)
	mux.HandleFunc("POST "+AuthBasePath+"/complete", r.completeAuthentication)
	mux.HandleFunc("/", func(w http.ResponseWriter, req *http.Request) {
		httpresponse.WriteError(w, req, httpresponse.Failure{Status: http.StatusNotFound, Code: "webauthn.not_found"})
	})
	return withSecurityHeaders(mux), nil
}

func newRoutes(operations Operations, config RoutesConfig) (*routes, error) {
	config.RP = config.RP.Normalize()
	config.Issuer = strings.TrimRight(strings.TrimSpace(config.Issuer), "/")
	if config.SessionTTL == 0 {
		config.SessionTTL = domain.MaxSessionTTL
	}
	if config.Now == nil {
		config.Now = func() time.Time { return time.Now().UTC() }
	}
	if err := config.RP.Validate(); err != nil {
		return nil, errors.New("WebAuthn Relying Party configuration is invalid")
	}
	if config.Issuer == "" || config.SessionTTL <= 0 || config.SessionTTL > domain.MaxSessionTTL {
		return nil, errors.New("WebAuthn session issuer or TTL is invalid")
	}
	return &routes{operations: operations, config: config}, nil
}

func (r *routes) listCredentials(w http.ResponseWriter, req *http.Request) {
	if req.URL.RawQuery != "" {
		httpresponse.WriteError(w, req, httpresponse.Failure{Status: http.StatusBadRequest, Code: "webauthn.invalid_request"})
		return
	}
	principal, ok := humanPrincipal(req)
	if !ok {
		httpresponse.WriteError(w, req, httpresponse.Failure{Status: http.StatusUnauthorized, Code: "auth.token_required"})
		return
	}
	creds, err := r.operations.ListCredentials(req.Context(), ListCredentialsQuery{
		TenantID: principal.TenantID, UserID: principal.UserID, Purpose: domain.PurposePasskey,
	})
	if err != nil {
		writeDomainError(w, req, err)
		return
	}
	type item struct {
		CredentialID   string `json:"credential_id"`
		Label          string `json:"label"`
		Algorithm      string `json:"algorithm"`
		SignCount      uint32 `json:"sign_count"`
		BackupEligible bool   `json:"backup_eligible"`
		BackupState    bool   `json:"backup_state"`
		Status         string `json:"status"`
		CreatedAt      string `json:"created_at"`
		LastUsedAt     string `json:"last_used_at,omitempty"`
	}
	items := make([]item, 0, len(creds))
	for _, cred := range creds {
		entry := item{
			CredentialID:   cred.CredentialID,
			Label:          cred.Label,
			Algorithm:      cred.Algorithm,
			SignCount:      cred.SignCount,
			BackupEligible: cred.BackupEligible,
			BackupState:    cred.BackupState,
			Status:         string(cred.Status),
			CreatedAt:      cred.CreatedAt.UTC().Format(time.RFC3339Nano),
		}
		if !cred.LastUsedAt.IsZero() {
			entry.LastUsedAt = cred.LastUsedAt.UTC().Format(time.RFC3339Nano)
		}
		items = append(items, entry)
	}
	httpresponse.WriteJSON(w, http.StatusOK, map[string]any{"credentials": items})
}

type beginRegistrationRequest struct {
	UserName        string `json:"user_name,omitempty"`
	UserDisplayName string `json:"user_display_name,omitempty"`
}

func (r *routes) beginRegistration(w http.ResponseWriter, req *http.Request) {
	if req.URL.RawQuery != "" {
		httpresponse.WriteError(w, req, httpresponse.Failure{Status: http.StatusBadRequest, Code: "webauthn.invalid_request"})
		return
	}
	principal, ok := humanPrincipal(req)
	if !ok {
		httpresponse.WriteError(w, req, httpresponse.Failure{Status: http.StatusUnauthorized, Code: "auth.token_required"})
		return
	}
	var body beginRegistrationRequest
	if err := decodeStrictJSON(req, &body); err != nil {
		httpresponse.WriteError(w, req, httpresponse.Failure{Status: http.StatusBadRequest, Code: "webauthn.invalid_request"})
		return
	}
	out, err := r.operations.BeginRegistration(req.Context(), BeginRegistrationCommand{
		RP:                      r.config.RP,
		TenantID:                principal.TenantID,
		UserID:                  principal.UserID,
		UserName:                body.UserName,
		UserDisplayName:         body.UserDisplayName,
		Purpose:                 domain.PurposePasskey,
		RequireUserVerification: true,
		Now:                     r.config.Now(),
	})
	if err != nil {
		writeDomainError(w, req, err)
		return
	}
	exclude := make([]map[string]string, 0, len(out.ExcludeCredentialIDs))
	for _, id := range out.ExcludeCredentialIDs {
		exclude = append(exclude, map[string]string{"type": "public-key", "id": id})
	}
	params := make([]map[string]any, 0, len(out.Algorithms))
	for _, alg := range out.Algorithms {
		params = append(params, map[string]any{"type": "public-key", "alg": int64(alg)})
	}
	httpresponse.WriteJSON(w, http.StatusOK, map[string]any{
		"challenge_id": out.ChallengeID,
		"expires_at":   out.ExpiresAt.UTC().Format(time.RFC3339),
		"publicKey": map[string]any{
			"challenge": out.Challenge,
			"rp":        map[string]string{"id": out.RPID, "name": out.RPName},
			"user": map[string]string{
				"id":          out.UserID,
				"name":        out.UserName,
				"displayName": out.UserDisplayName,
			},
			"pubKeyCredParams":   params,
			"excludeCredentials": exclude,
			"authenticatorSelection": map[string]any{
				"userVerification": out.UserVerification,
			},
			"timeout":     int64(r.config.RP.ChallengeTTL / time.Millisecond),
			"attestation": out.Attestation,
		},
	})
}

type completeRegistrationRequest struct {
	ChallengeID       string `json:"challenge_id"`
	Challenge         string `json:"challenge"`
	Label             string `json:"label"`
	RawID             string `json:"raw_id,omitempty"`
	ClientDataJSON    string `json:"client_data_json"`
	AttestationObject string `json:"attestation_object"`
}

func (r *routes) completeRegistration(w http.ResponseWriter, req *http.Request) {
	if req.URL.RawQuery != "" {
		httpresponse.WriteError(w, req, httpresponse.Failure{Status: http.StatusBadRequest, Code: "webauthn.invalid_request"})
		return
	}
	principal, ok := humanPrincipal(req)
	if !ok {
		httpresponse.WriteError(w, req, httpresponse.Failure{Status: http.StatusUnauthorized, Code: "auth.token_required"})
		return
	}
	var body completeRegistrationRequest
	if err := decodeStrictJSON(req, &body); err != nil {
		httpresponse.WriteError(w, req, httpresponse.Failure{Status: http.StatusBadRequest, Code: "webauthn.invalid_request"})
		return
	}
	var rawID []byte
	if body.RawID != "" {
		var err error
		rawID, err = decodeBase64URL(body.RawID)
		if err != nil {
			httpresponse.WriteError(w, req, httpresponse.Failure{Status: http.StatusBadRequest, Code: "webauthn.invalid_request"})
			return
		}
	}
	clientData, err := decodeBase64URL(body.ClientDataJSON)
	if err != nil {
		httpresponse.WriteError(w, req, httpresponse.Failure{Status: http.StatusBadRequest, Code: "webauthn.invalid_request"})
		return
	}
	attObj, err := decodeBase64URL(body.AttestationObject)
	if err != nil {
		httpresponse.WriteError(w, req, httpresponse.Failure{Status: http.StatusBadRequest, Code: "webauthn.invalid_request"})
		return
	}
	summary, err := r.operations.CompleteRegistration(req.Context(), CompleteRegistrationCommand{
		RP:                r.config.RP,
		TenantID:          principal.TenantID,
		UserID:            principal.UserID,
		Purpose:           domain.PurposePasskey,
		ChallengeID:       body.ChallengeID,
		Challenge:         body.Challenge,
		Label:             body.Label,
		RawCredentialID:   rawID,
		ClientDataJSON:    clientData,
		AttestationObject: attObj,
		Now:               r.config.Now(),
	})
	if err != nil {
		writeDomainError(w, req, err)
		return
	}
	httpresponse.WriteJSON(w, http.StatusCreated, map[string]any{
		"credential_id":   summary.CredentialID,
		"label":           summary.Label,
		"algorithm":       summary.Algorithm,
		"sign_count":      summary.SignCount,
		"backup_eligible": summary.BackupEligible,
		"backup_state":    summary.BackupState,
		"status":          string(summary.Status),
		"created_at":      summary.CreatedAt.UTC().Format(time.RFC3339Nano),
	})
}

func (r *routes) revokeCredential(w http.ResponseWriter, req *http.Request) {
	if req.URL.RawQuery != "" {
		httpresponse.WriteError(w, req, httpresponse.Failure{Status: http.StatusBadRequest, Code: "webauthn.invalid_request"})
		return
	}
	principal, ok := humanPrincipal(req)
	if !ok {
		httpresponse.WriteError(w, req, httpresponse.Failure{Status: http.StatusUnauthorized, Code: "auth.token_required"})
		return
	}
	credID, err := decodeBase64URL(req.PathValue("credentialID"))
	if err != nil || len(credID) == 0 {
		httpresponse.WriteError(w, req, httpresponse.Failure{Status: http.StatusBadRequest, Code: "webauthn.invalid_request"})
		return
	}
	if err := r.operations.RevokeCredential(req.Context(), RevokeCredentialCommand{
		TenantID: principal.TenantID, UserID: principal.UserID, CredentialID: credID, Now: r.config.Now(),
	}); err != nil {
		writeDomainError(w, req, err)
		return
	}
	httpresponse.WriteJSON(w, http.StatusOK, map[string]string{
		"status":        "revoked",
		"credential_id": req.PathValue("credentialID"),
	})
}

type beginAuthenticationRequest struct {
	TenantID string `json:"tenant_id"`
	UserID   string `json:"user_id,omitempty"`
}

func (r *routes) beginAuthentication(w http.ResponseWriter, req *http.Request) {
	if req.URL.RawQuery != "" {
		httpresponse.WriteError(w, req, httpresponse.Failure{Status: http.StatusBadRequest, Code: "webauthn.invalid_request"})
		return
	}
	var body beginAuthenticationRequest
	if err := decodeStrictJSON(req, &body); err != nil {
		httpresponse.WriteError(w, req, httpresponse.Failure{Status: http.StatusBadRequest, Code: "webauthn.invalid_request"})
		return
	}
	out, err := r.operations.BeginAuthentication(req.Context(), BeginAuthenticationCommand{
		RP:                      r.config.RP,
		TenantID:                body.TenantID,
		UserID:                  body.UserID,
		Purpose:                 domain.PurposePasskey,
		RequireUserVerification: true,
		Now:                     r.config.Now(),
	})
	if err != nil {
		writeDomainError(w, req, err)
		return
	}
	allow := make([]map[string]string, 0, len(out.AllowCredentialIDs))
	for _, id := range out.AllowCredentialIDs {
		allow = append(allow, map[string]string{"type": "public-key", "id": id})
	}
	httpresponse.WriteJSON(w, http.StatusOK, map[string]any{
		"challenge_id": out.ChallengeID,
		"expires_at":   out.ExpiresAt.UTC().Format(time.RFC3339),
		"publicKey": map[string]any{
			"challenge":        out.Challenge,
			"rpId":             out.RPID,
			"allowCredentials": allow,
			"userVerification": out.UserVerification,
			"timeout":          int64(r.config.RP.ChallengeTTL / time.Millisecond),
		},
	})
}

type completeAuthenticationRequest struct {
	TenantID          string `json:"tenant_id"`
	ChallengeID       string `json:"challenge_id"`
	Challenge         string `json:"challenge"`
	CredentialID      string `json:"credential_id"`
	ClientDataJSON    string `json:"client_data_json"`
	AuthenticatorData string `json:"authenticator_data"`
	Signature         string `json:"signature"`
}

func (r *routes) completeAuthentication(w http.ResponseWriter, req *http.Request) {
	if req.URL.RawQuery != "" {
		httpresponse.WriteError(w, req, httpresponse.Failure{Status: http.StatusBadRequest, Code: "webauthn.invalid_request"})
		return
	}
	var body completeAuthenticationRequest
	if err := decodeStrictJSON(req, &body); err != nil {
		httpresponse.WriteError(w, req, httpresponse.Failure{Status: http.StatusBadRequest, Code: "webauthn.invalid_request"})
		return
	}
	credID, err := decodeBase64URL(body.CredentialID)
	if err != nil {
		httpresponse.WriteError(w, req, httpresponse.Failure{Status: http.StatusBadRequest, Code: "webauthn.invalid_request"})
		return
	}
	clientData, err := decodeBase64URL(body.ClientDataJSON)
	if err != nil {
		httpresponse.WriteError(w, req, httpresponse.Failure{Status: http.StatusBadRequest, Code: "webauthn.invalid_request"})
		return
	}
	authData, err := decodeBase64URL(body.AuthenticatorData)
	if err != nil {
		httpresponse.WriteError(w, req, httpresponse.Failure{Status: http.StatusBadRequest, Code: "webauthn.invalid_request"})
		return
	}
	sig, err := decodeBase64URL(body.Signature)
	if err != nil {
		httpresponse.WriteError(w, req, httpresponse.Failure{Status: http.StatusBadRequest, Code: "webauthn.invalid_request"})
		return
	}
	out, err := r.operations.CompleteAuthentication(req.Context(), CompleteAuthenticationCommand{
		RP:                r.config.RP,
		Issuer:            r.config.Issuer,
		SessionTTL:        r.config.SessionTTL,
		TenantID:          body.TenantID,
		Purpose:           domain.PurposePasskey,
		ChallengeID:       body.ChallengeID,
		Challenge:         body.Challenge,
		CredentialID:      credID,
		ClientDataJSON:    clientData,
		AuthenticatorData: authData,
		Signature:         sig,
		Now:               r.config.Now(),
	})
	if err != nil {
		writeDomainError(w, req, err)
		return
	}
	httpresponse.WriteJSON(w, http.StatusOK, map[string]any{
		"tenant_id":     out.TenantID,
		"user_id":       out.UserID,
		"credential_id": out.CredentialID,
		"access_token":  out.AccessToken,
		"token_type":    out.TokenType,
		"expires_at":    out.ExpiresAt.UTC().Format(time.RFC3339),
		"acr":           out.AssuranceLevel,
		"amr":           out.AuthMethods,
		"sign_count":    out.NewSignCount,
		"user_verified": out.UserVerified,
	})
}

func humanPrincipal(req *http.Request) (identitysdk.Principal, bool) {
	identity, ok := identitysdk.RequestIdentityFromContext(req.Context())
	if !ok || !identity.Principal.Known || identity.Principal.Workload != nil {
		return identitysdk.Principal{}, false
	}
	if !domain.ValidIdentifier(identity.Principal.TenantID) || !domain.ValidIdentifier(identity.Principal.UserID) {
		return identitysdk.Principal{}, false
	}
	return identity.Principal, true
}

func bearerOnlyGuard(next http.HandlerFunc) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, req *http.Request) {
		if req.Header.Get("Cookie") != "" || req.Header.Get("Content-Encoding") != "" || len(req.TransferEncoding) != 0 {
			httpresponse.WriteError(w, req, httpresponse.Failure{Status: http.StatusBadRequest, Code: "webauthn.invalid_request"})
			return
		}
		for name := range req.Header {
			switch strings.ToLower(name) {
			case "x-tenant-id", "x-user-id", "x-subject-id", "x-workspace-id":
				httpresponse.WriteError(w, req, httpresponse.Failure{Status: http.StatusBadRequest, Code: "webauthn.invalid_request"})
				return
			}
		}
		next(w, req)
	})
}

func withSecurityHeaders(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, req *http.Request) {
		w.Header().Set("Cache-Control", "no-store")
		w.Header().Set("Pragma", "no-cache")
		w.Header().Set("Referrer-Policy", "no-referrer")
		w.Header().Set("X-Content-Type-Options", "nosniff")
		w.Header().Set("X-Frame-Options", "DENY")
		next.ServeHTTP(w, req)
	})
}

func decodeStrictJSON(req *http.Request, target any) error {
	ct := strings.ToLower(strings.TrimSpace(strings.Split(req.Header.Get("Content-Type"), ";")[0]))
	if ct != "application/json" {
		return domain.ErrInvalid
	}
	limited := io.LimitReader(req.Body, maxJSONBodyBytes+1)
	raw, err := io.ReadAll(limited)
	if err != nil || len(raw) == 0 || len(raw) > maxJSONBodyBytes {
		return domain.ErrInvalid
	}
	decoder := json.NewDecoder(strings.NewReader(string(raw)))
	decoder.DisallowUnknownFields()
	if err := decoder.Decode(target); err != nil {
		return domain.ErrInvalid
	}
	if err := decoder.Decode(&struct{}{}); !errors.Is(err, io.EOF) {
		return domain.ErrInvalid
	}
	return nil
}

func decodeBase64URL(encoded string) ([]byte, error) {
	encoded = strings.TrimSpace(encoded)
	if encoded == "" {
		return nil, domain.ErrInvalid
	}
	return base64.RawURLEncoding.DecodeString(encoded)
}

func writeDomainError(w http.ResponseWriter, req *http.Request, err error) {
	switch {
	case errors.Is(err, domain.ErrCloneDetected):
		httpresponse.WriteError(w, req, httpresponse.Failure{Status: http.StatusForbidden, Code: "webauthn.clone_detected", Cause: err})
	case errors.Is(err, domain.ErrChallengeExpired):
		httpresponse.WriteError(w, req, httpresponse.Failure{Status: http.StatusUnauthorized, Code: "webauthn.challenge_expired", Cause: err})
	case errors.Is(err, domain.ErrChallengeReplayed):
		httpresponse.WriteError(w, req, httpresponse.Failure{Status: http.StatusUnauthorized, Code: "webauthn.challenge_replayed", Cause: err})
	case errors.Is(err, domain.ErrOriginMismatch):
		httpresponse.WriteError(w, req, httpresponse.Failure{Status: http.StatusForbidden, Code: "webauthn.origin_not_allowed", Cause: err})
	case errors.Is(err, domain.ErrRPIDMismatch):
		httpresponse.WriteError(w, req, httpresponse.Failure{Status: http.StatusForbidden, Code: "webauthn.rp_id_mismatch", Cause: err})
	case errors.Is(err, domain.ErrUserVerificationRequired):
		httpresponse.WriteError(w, req, httpresponse.Failure{Status: http.StatusForbidden, Code: "webauthn.user_verification_required", Cause: err})
	case errors.Is(err, domain.ErrInvalidSignature), errors.Is(err, domain.ErrUnauthorized):
		httpresponse.WriteError(w, req, httpresponse.Failure{Status: http.StatusUnauthorized, Code: "webauthn.authentication_failed", Cause: err})
	case errors.Is(err, domain.ErrForbidden):
		httpresponse.WriteError(w, req, httpresponse.Failure{Status: http.StatusForbidden, Code: "webauthn.forbidden", Cause: err})
	case errors.Is(err, domain.ErrNotFound):
		httpresponse.WriteError(w, req, httpresponse.Failure{Status: http.StatusNotFound, Code: "webauthn.not_found", Cause: err})
	case errors.Is(err, domain.ErrConflict):
		httpresponse.WriteError(w, req, httpresponse.Failure{Status: http.StatusConflict, Code: "webauthn.conflict", Cause: err})
	case errors.Is(err, domain.ErrInvalid):
		httpresponse.WriteError(w, req, httpresponse.Failure{Status: http.StatusBadRequest, Code: "webauthn.invalid_request", Cause: err})
	case errors.Is(err, domain.ErrUnavailable):
		httpresponse.WriteError(w, req, httpresponse.Failure{Status: http.StatusServiceUnavailable, Code: "webauthn.unavailable", Cause: err})
	default:
		httpresponse.WriteError(w, req, httpresponse.Failure{Status: http.StatusInternalServerError, Code: "webauthn.internal_error", Cause: err})
	}
}
