package breakglass

import (
	"bytes"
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
	domain "github.com/domainry/praxis-identity/internal/domain/breakglass"
	webauthndomain "github.com/domainry/praxis-identity/internal/domain/webauthn"
)

const (
	AuthBasePath       = "/api/identity/v1/auth/break-glass"
	ManagementBasePath = "/api/identity/v1/break-glass"

	PermissionManageAccounts = "identity.users.mfa_revoke"
	PermissionReadAudit      = "identity.users.security_get"

	maxJSONBodyBytes = 16 << 10
)

type RegisterAccountCommand struct {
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

type BeginChallengeCommand struct {
	RP         webauthndomain.RelyingPartyConfig
	TenantID   string
	AccountID  string
	AuthMethod domain.AuthMethod
	Now        time.Time
}

type LoginCommand struct {
	RP              webauthndomain.RelyingPartyConfig
	Issuer          string
	SessionTTL      time.Duration
	TenantID        string
	AccountID       string
	ChallengeID     string
	Challenge       string
	AuthMethod      domain.AuthMethod
	Reason          string
	WebAuthn        *domain.WebAuthnProof
	TOTPCode        string
	SignedSignature []byte
	Now             time.Time
}

type VerifySessionUseCommand struct {
	Issuer             string
	AccessToken        string
	RequiredCapability string
	Action             string
	Reason             string
	Now                time.Time
}

type RejectRefreshCommand struct {
	TenantID  string
	AccountID string
	SessionID string
	Route     string
	Now       time.Time
}

type RevokeSessionCommand struct {
	Issuer      string
	AccessToken string
	Now         time.Time
}

type BeginWebAuthnRegistrationCommand struct {
	RP                      webauthndomain.RelyingPartyConfig
	TenantID                string
	UserID                  string
	UserName                string
	UserDisplayName         string
	Purpose                 webauthndomain.CredentialPurpose
	RequireUserVerification bool
	Now                     time.Time
}

type CompleteWebAuthnRegistrationCommand struct {
	RP                webauthndomain.RelyingPartyConfig
	TenantID          string
	UserID            string
	Purpose           webauthndomain.CredentialPurpose
	ChallengeID       string
	Challenge         string
	Label             string
	RawCredentialID   []byte
	ClientDataJSON    []byte
	AttestationObject []byte
	Now               time.Time
}

type RefreshRejectionOperations interface {
	RejectRefresh(ctx context.Context, input RejectRefreshCommand) error
}

type Operations interface {
	RegisterAccount(ctx context.Context, input RegisterAccountCommand) (domain.AccountSummary, error)
	BeginChallenge(ctx context.Context, input BeginChallengeCommand) (domain.BeginChallengeOutput, error)
	Login(ctx context.Context, input LoginCommand) (domain.LoginOutput, error)
	VerifyAndAuditSessionUse(ctx context.Context, input VerifySessionUseCommand) (domain.SessionUseOutput, error)
	RejectRefresh(ctx context.Context, input RejectRefreshCommand) error
	RevokeSession(ctx context.Context, input RevokeSessionCommand) (string, error)
	ListAuditEvents(ctx context.Context, tenantID string, limit int) (domain.AuditReport, error)
	ListSecurityAlerts(ctx context.Context, tenantID string, limit int) ([]domain.SecurityAlert, error)
}

type WebAuthnRegistrationOperations interface {
	BeginRegistration(ctx context.Context, input BeginWebAuthnRegistrationCommand) (webauthndomain.BeginRegistrationOutput, error)
	CompleteRegistration(ctx context.Context, input CompleteWebAuthnRegistrationCommand) (webauthndomain.CredentialSummary, error)
}

type RoutesConfig struct {
	RP         webauthndomain.RelyingPartyConfig
	Issuer     string
	SessionTTL time.Duration
	Now        func() time.Time
}

type routes struct {
	operations Operations
	webauthn   WebAuthnRegistrationOperations
	config     RoutesConfig
}

func NewAuthRoutes(operations Operations, config RoutesConfig) (http.Handler, error) {
	if operations == nil {
		return nil, errors.New("Break-glass auth routes require operations")
	}
	r, err := newRoutes(operations, nil, config)
	if err != nil {
		return nil, err
	}
	mux := http.NewServeMux()
	mux.HandleFunc("POST "+AuthBasePath+"/challenge", r.beginChallenge)
	mux.HandleFunc("POST "+AuthBasePath+"/login", r.login)
	mux.HandleFunc("POST "+AuthBasePath+"/refresh", r.rejectRefresh)
	mux.HandleFunc("GET "+AuthBasePath+"/session", r.inspectSession)
	mux.HandleFunc("POST "+AuthBasePath+"/session/use", r.useSession)
	mux.HandleFunc("POST "+AuthBasePath+"/logout", r.logout)
	mux.HandleFunc("/", func(w http.ResponseWriter, req *http.Request) {
		httpresponse.WriteError(w, req, httpresponse.Failure{Status: http.StatusNotFound, Code: "break_glass.not_found"})
	})
	return withSecurityHeaders(mux), nil
}

func NewManagementRoutes(
	operations Operations,
	webauthnOps WebAuthnRegistrationOperations,
	middleware *identityhttpmiddleware.Middleware,
	config RoutesConfig,
) (http.Handler, error) {
	if operations == nil || webauthnOps == nil || middleware == nil {
		return nil, errors.New("Break-glass management routes require operations, WebAuthn operations, and middleware")
	}
	r, err := newRoutes(operations, webauthnOps, config)
	if err != nil {
		return nil, err
	}
	guard := func(permission string, next http.HandlerFunc) http.Handler {
		h := middleware.RequirePermission(permission, bearerOnlyGuard(next))
		h = middleware.RequirePasswordChanged(h)
		return middleware.Authenticate(h)
	}
	mux := http.NewServeMux()
	mux.Handle("POST "+ManagementBasePath+"/accounts", guard(PermissionManageAccounts, r.registerAccount))
	mux.Handle("POST "+ManagementBasePath+"/accounts/{accountID}/webauthn/register/begin", guard(PermissionManageAccounts, r.beginAccountWebAuthnRegistration))
	mux.Handle("POST "+ManagementBasePath+"/accounts/{accountID}/webauthn/register/complete", guard(PermissionManageAccounts, r.completeAccountWebAuthnRegistration))
	mux.Handle("GET "+ManagementBasePath+"/audit", guard(PermissionReadAudit, r.listAudit))
	mux.Handle("GET "+ManagementBasePath+"/alerts", guard(PermissionReadAudit, r.listAlerts))
	mux.HandleFunc("/", func(w http.ResponseWriter, req *http.Request) {
		httpresponse.WriteError(w, req, httpresponse.Failure{Status: http.StatusNotFound, Code: "break_glass.not_found"})
	})
	return withSecurityHeaders(mux), nil
}

// RejectBreakGlassRefresh wraps standard refresh endpoints so any attempt to refresh a break-glass
// session token (via Authorization header, refresh cookie, or JSON body) fails closed with 403 and
// emits a mandatory tamper-evident audit + security alert event.
func RejectBreakGlassRefresh(next http.Handler, operations RefreshRejectionOperations, now func() time.Time) http.Handler {
	if now == nil {
		now = func() time.Time { return time.Now().UTC() }
	}
	return http.HandlerFunc(func(w http.ResponseWriter, req *http.Request) {
		if req.Method == http.MethodPost && isRefreshPath(req.URL.Path) {
			if token, detected := detectBreakGlassTokenOnRefresh(req); detected {
				tenantID, accountID, sessionID := domain.ExtractUnverifiedTokenHints(token)
				if operations != nil {
					_ = operations.RejectRefresh(req.Context(), RejectRefreshCommand{
						TenantID:  tenantID,
						AccountID: accountID,
						SessionID: sessionID,
						Route:     req.URL.Path,
						Now:       now(),
					})
				}
				w.Header().Set("Cache-Control", "no-store")
				httpresponse.WriteError(w, req, httpresponse.Failure{
					Status: http.StatusForbidden,
					Code:   "break_glass.session_not_refreshable",
				})
				return
			}
		}
		next.ServeHTTP(w, req)
	})
}

func isRefreshPath(path string) bool {
	trimmed := strings.TrimRight(strings.TrimSpace(path), "/")
	return trimmed == "/auth/refresh" || strings.HasSuffix(trimmed, "/refresh")
}

func detectBreakGlassTokenOnRefresh(req *http.Request) (string, bool) {
	if bearer := extractBearerToken(req); bearer != "" && domain.IsBreakGlassToken(bearer) {
		return bearer, true
	}
	for _, cookie := range req.Cookies() {
		if domain.IsBreakGlassToken(cookie.Value) {
			return cookie.Value, true
		}
	}
	if req.Body != nil {
		raw, err := io.ReadAll(io.LimitReader(req.Body, maxJSONBodyBytes))
		if err == nil {
			req.Body = io.NopCloser(bytes.NewReader(raw))
			var body struct {
				RefreshToken string `json:"refresh_token"`
				AccessToken  string `json:"access_token"`
			}
			if json.Unmarshal(raw, &body) == nil {
				if domain.IsBreakGlassToken(body.RefreshToken) {
					return body.RefreshToken, true
				}
				if domain.IsBreakGlassToken(body.AccessToken) {
					return body.AccessToken, true
				}
			}
		}
	}
	return "", false
}

func newRoutes(operations Operations, wa WebAuthnRegistrationOperations, config RoutesConfig) (*routes, error) {
	config.RP = config.RP.Normalize()
	config.Issuer = strings.TrimRight(strings.TrimSpace(config.Issuer), "/")
	if config.SessionTTL == 0 {
		config.SessionTTL = domain.DefaultSessionTTL
	}
	if config.Now == nil {
		config.Now = func() time.Time { return time.Now().UTC() }
	}
	if err := config.RP.Validate(); err != nil {
		return nil, errors.New("Break-glass Relying Party configuration is invalid")
	}
	if config.Issuer == "" || config.SessionTTL <= 0 || config.SessionTTL > domain.MaxSessionTTL {
		return nil, errors.New("Break-glass session issuer or TTL is invalid")
	}
	return &routes{operations: operations, webauthn: wa, config: config}, nil
}

type registerAccountRequest struct {
	AccountID        string `json:"account_id"`
	CustodianName    string `json:"custodian_name"`
	CustodianEmail   string `json:"custodian_email"`
	Ed25519PublicKey string `json:"ed25519_public_key,omitempty"`
	TOTPSecret       string `json:"totp_secret,omitempty"`
	WebAuthnEnabled  bool   `json:"webauthn_enabled"`
	Reason           string `json:"reason"`
}

func (r *routes) registerAccount(w http.ResponseWriter, req *http.Request) {
	if req.URL.RawQuery != "" {
		httpresponse.WriteError(w, req, httpresponse.Failure{Status: http.StatusBadRequest, Code: "break_glass.invalid_request"})
		return
	}
	principal, ok := humanPrincipal(req)
	if !ok {
		httpresponse.WriteError(w, req, httpresponse.Failure{Status: http.StatusUnauthorized, Code: "auth.token_required"})
		return
	}
	var body registerAccountRequest
	if err := decodeStrictJSON(req, &body); err != nil {
		httpresponse.WriteError(w, req, httpresponse.Failure{Status: http.StatusBadRequest, Code: "break_glass.invalid_request"})
		return
	}
	var pubKey []byte
	if strings.TrimSpace(body.Ed25519PublicKey) != "" {
		decoded, err := base64.RawURLEncoding.DecodeString(strings.TrimSpace(body.Ed25519PublicKey))
		if err != nil {
			decoded, err = base64.StdEncoding.DecodeString(strings.TrimSpace(body.Ed25519PublicKey))
		}
		if err != nil || len(decoded) != domain.Ed25519PublicKeySize {
			httpresponse.WriteError(w, req, httpresponse.Failure{Status: http.StatusBadRequest, Code: "break_glass.invalid_request"})
			return
		}
		pubKey = decoded
	}
	summary, err := r.operations.RegisterAccount(req.Context(), RegisterAccountCommand{
		TenantID:         principal.TenantID,
		AccountID:        body.AccountID,
		CustodianName:    body.CustodianName,
		CustodianEmail:   body.CustodianEmail,
		Ed25519PublicKey: pubKey,
		TOTPSecret:       body.TOTPSecret,
		WebAuthnEnabled:  body.WebAuthnEnabled,
		ActorUserID:      principal.UserID,
		Reason:           body.Reason,
		Now:              r.config.Now(),
	})
	if err != nil {
		writeDomainError(w, req, err)
		return
	}
	httpresponse.WriteJSON(w, http.StatusCreated, map[string]any{
		"account_id":       summary.AccountID,
		"tenant_id":        summary.TenantID,
		"custodian_name":   summary.CustodianName,
		"custodian_email":  summary.CustodianEmail,
		"status":           string(summary.Status),
		"has_ed25519_key":  summary.HasEd25519Key,
		"has_totp":         summary.HasTOTP,
		"webauthn_enabled": summary.WebAuthnEnabled,
		"audit_event_hash": summary.AuditEventHash,
		"alert_id":         summary.AlertID,
		"created_at":       summary.CreatedAt.UTC().Format(time.RFC3339Nano),
	})
}

func (r *routes) beginAccountWebAuthnRegistration(w http.ResponseWriter, req *http.Request) {
	if req.URL.RawQuery != "" {
		httpresponse.WriteError(w, req, httpresponse.Failure{Status: http.StatusBadRequest, Code: "break_glass.invalid_request"})
		return
	}
	principal, ok := humanPrincipal(req)
	if !ok {
		httpresponse.WriteError(w, req, httpresponse.Failure{Status: http.StatusUnauthorized, Code: "auth.token_required"})
		return
	}
	accountID := strings.TrimSpace(req.PathValue("accountID"))
	out, err := r.webauthn.BeginRegistration(req.Context(), BeginWebAuthnRegistrationCommand{
		RP:                      r.config.RP,
		TenantID:                principal.TenantID,
		UserID:                  accountID,
		UserName:                accountID,
		UserDisplayName:         "Break-glass Custodian " + accountID,
		Purpose:                 webauthndomain.PurposeBreakGlass,
		RequireUserVerification: true,
		Now:                     r.config.Now(),
	})
	if err != nil {
		httpresponse.WriteError(w, req, httpresponse.Failure{Status: http.StatusBadRequest, Code: "break_glass.webauthn_registration_invalid", Cause: err})
		return
	}
	httpresponse.WriteJSON(w, http.StatusOK, map[string]any{
		"challenge_id": out.ChallengeID,
		"expires_at":   out.ExpiresAt.UTC().Format(time.RFC3339),
		"publicKey": map[string]any{
			"challenge": out.Challenge,
			"rp":        map[string]string{"id": out.RPID, "name": out.RPName},
			"user":      map[string]string{"id": out.UserID, "name": out.UserName, "displayName": out.UserDisplayName},
			"authenticatorSelection": map[string]any{
				"userVerification": "required",
			},
			"attestation": "none",
		},
	})
}

type completeAccountWebAuthnRequest struct {
	ChallengeID       string `json:"challenge_id"`
	Challenge         string `json:"challenge"`
	Label             string `json:"label"`
	RawID             string `json:"raw_id,omitempty"`
	ClientDataJSON    string `json:"client_data_json"`
	AttestationObject string `json:"attestation_object"`
}

func (r *routes) completeAccountWebAuthnRegistration(w http.ResponseWriter, req *http.Request) {
	if req.URL.RawQuery != "" {
		httpresponse.WriteError(w, req, httpresponse.Failure{Status: http.StatusBadRequest, Code: "break_glass.invalid_request"})
		return
	}
	principal, ok := humanPrincipal(req)
	if !ok {
		httpresponse.WriteError(w, req, httpresponse.Failure{Status: http.StatusUnauthorized, Code: "auth.token_required"})
		return
	}
	var body completeAccountWebAuthnRequest
	if err := decodeStrictJSON(req, &body); err != nil {
		httpresponse.WriteError(w, req, httpresponse.Failure{Status: http.StatusBadRequest, Code: "break_glass.invalid_request"})
		return
	}
	var rawID []byte
	if body.RawID != "" {
		var err error
		rawID, err = base64.RawURLEncoding.DecodeString(strings.TrimSpace(body.RawID))
		if err != nil {
			httpresponse.WriteError(w, req, httpresponse.Failure{Status: http.StatusBadRequest, Code: "break_glass.invalid_request"})
			return
		}
	}
	clientData, err := base64.RawURLEncoding.DecodeString(strings.TrimSpace(body.ClientDataJSON))
	if err != nil {
		httpresponse.WriteError(w, req, httpresponse.Failure{Status: http.StatusBadRequest, Code: "break_glass.invalid_request"})
		return
	}
	attObj, err := base64.RawURLEncoding.DecodeString(strings.TrimSpace(body.AttestationObject))
	if err != nil {
		httpresponse.WriteError(w, req, httpresponse.Failure{Status: http.StatusBadRequest, Code: "break_glass.invalid_request"})
		return
	}
	accountID := strings.TrimSpace(req.PathValue("accountID"))
	summary, err := r.webauthn.CompleteRegistration(req.Context(), CompleteWebAuthnRegistrationCommand{
		RP:                r.config.RP,
		TenantID:          principal.TenantID,
		UserID:            accountID,
		Purpose:           webauthndomain.PurposeBreakGlass,
		ChallengeID:       body.ChallengeID,
		Challenge:         body.Challenge,
		Label:             body.Label,
		RawCredentialID:   rawID,
		ClientDataJSON:    clientData,
		AttestationObject: attObj,
		Now:               r.config.Now(),
	})
	if err != nil {
		httpresponse.WriteError(w, req, httpresponse.Failure{Status: http.StatusBadRequest, Code: "break_glass.webauthn_registration_failed", Cause: err})
		return
	}
	httpresponse.WriteJSON(w, http.StatusCreated, map[string]any{
		"credential_id": summary.CredentialID,
		"label":         summary.Label,
		"algorithm":     summary.Algorithm,
		"status":        string(summary.Status),
	})
}

type beginChallengeRequest struct {
	TenantID   string `json:"tenant_id"`
	AccountID  string `json:"account_id"`
	AuthMethod string `json:"auth_method"`
}

func (r *routes) beginChallenge(w http.ResponseWriter, req *http.Request) {
	if req.URL.RawQuery != "" {
		httpresponse.WriteError(w, req, httpresponse.Failure{Status: http.StatusBadRequest, Code: "break_glass.invalid_request"})
		return
	}
	var body beginChallengeRequest
	if err := decodeStrictJSON(req, &body); err != nil {
		httpresponse.WriteError(w, req, httpresponse.Failure{Status: http.StatusBadRequest, Code: "break_glass.invalid_request"})
		return
	}
	out, err := r.operations.BeginChallenge(req.Context(), BeginChallengeCommand{
		RP:         r.config.RP,
		TenantID:   body.TenantID,
		AccountID:  body.AccountID,
		AuthMethod: domain.AuthMethod(strings.TrimSpace(body.AuthMethod)),
		Now:        r.config.Now(),
	})
	if err != nil {
		writeDomainError(w, req, err)
		return
	}
	httpresponse.WriteJSON(w, http.StatusOK, map[string]any{
		"challenge_id":         out.ChallengeID,
		"challenge":            out.Challenge,
		"auth_method":          string(out.AuthMethod),
		"rp_id":                out.RPID,
		"allow_credential_ids": out.AllowCredentialIDs,
		"expires_at":           out.ExpiresAt.UTC().Format(time.RFC3339),
		"audit_event_hash":     out.AuditEventHash,
		"alert_id":             out.AlertID,
	})
}

type webAuthnProofDTO struct {
	CredentialID      string `json:"credential_id"`
	ClientDataJSON    string `json:"client_data_json"`
	AuthenticatorData string `json:"authenticator_data"`
	Signature         string `json:"signature"`
}

type loginRequest struct {
	TenantID         string            `json:"tenant_id"`
	AccountID        string            `json:"account_id"`
	ChallengeID      string            `json:"challenge_id"`
	Challenge        string            `json:"challenge"`
	AuthMethod       string            `json:"auth_method"`
	Reason           string            `json:"reason"`
	TTLSeconds       int64             `json:"ttl_seconds,omitempty"`
	WebAuthn         *webAuthnProofDTO `json:"webauthn,omitempty"`
	TOTPCode         string            `json:"totp_code,omitempty"`
	SignedCredential string            `json:"signed_credential,omitempty"`
}

func (r *routes) login(w http.ResponseWriter, req *http.Request) {
	if req.URL.RawQuery != "" {
		httpresponse.WriteError(w, req, httpresponse.Failure{Status: http.StatusBadRequest, Code: "break_glass.invalid_request"})
		return
	}
	var body loginRequest
	if err := decodeStrictJSON(req, &body); err != nil {
		httpresponse.WriteError(w, req, httpresponse.Failure{Status: http.StatusBadRequest, Code: "break_glass.invalid_request"})
		return
	}
	ttl := r.config.SessionTTL
	if body.TTLSeconds > 0 {
		ttl = time.Duration(body.TTLSeconds) * time.Second
	}
	input := LoginCommand{
		RP:          r.config.RP,
		Issuer:      r.config.Issuer,
		SessionTTL:  ttl,
		TenantID:    body.TenantID,
		AccountID:   body.AccountID,
		ChallengeID: body.ChallengeID,
		Challenge:   body.Challenge,
		AuthMethod:  domain.AuthMethod(strings.TrimSpace(body.AuthMethod)),
		Reason:      body.Reason,
		TOTPCode:    body.TOTPCode,
		Now:         r.config.Now(),
	}
	if body.WebAuthn != nil {
		credID, err1 := base64.RawURLEncoding.DecodeString(strings.TrimSpace(body.WebAuthn.CredentialID))
		clientData, err2 := base64.RawURLEncoding.DecodeString(strings.TrimSpace(body.WebAuthn.ClientDataJSON))
		authData, err3 := base64.RawURLEncoding.DecodeString(strings.TrimSpace(body.WebAuthn.AuthenticatorData))
		sig, err4 := base64.RawURLEncoding.DecodeString(strings.TrimSpace(body.WebAuthn.Signature))
		if err1 != nil || err2 != nil || err3 != nil || err4 != nil {
			httpresponse.WriteError(w, req, httpresponse.Failure{Status: http.StatusBadRequest, Code: "break_glass.invalid_request"})
			return
		}
		input.WebAuthn = &domain.WebAuthnProof{
			CredentialID: credID, ClientDataJSON: clientData, AuthenticatorData: authData, Signature: sig,
		}
	}
	if strings.TrimSpace(body.SignedCredential) != "" {
		sig, err := base64.RawURLEncoding.DecodeString(strings.TrimSpace(body.SignedCredential))
		if err != nil {
			httpresponse.WriteError(w, req, httpresponse.Failure{Status: http.StatusBadRequest, Code: "break_glass.invalid_request"})
			return
		}
		input.SignedSignature = sig
	}

	out, err := r.operations.Login(req.Context(), input)
	if err != nil {
		writeDomainError(w, req, err)
		return
	}
	httpresponse.WriteJSON(w, http.StatusOK, map[string]any{
		"session_id":       out.SessionID,
		"tenant_id":        out.TenantID,
		"account_id":       out.AccountID,
		"custodian_name":   out.CustodianName,
		"access_token":     out.AccessToken,
		"token_type":       out.TokenType,
		"refreshable":      false,
		"auth_method":      string(out.AuthMethod),
		"acr":              out.AssuranceLevel,
		"capabilities":     out.Capabilities,
		"issued_at":        out.IssuedAt.UTC().Format(time.RFC3339),
		"expires_at":       out.ExpiresAt.UTC().Format(time.RFC3339),
		"audit_event_hash": out.AuditEventHash,
		"alert_id":         out.AlertID,
	})
}

func (r *routes) rejectRefresh(w http.ResponseWriter, req *http.Request) {
	token, _ := detectBreakGlassTokenOnRefresh(req)
	tenantID, accountID, sessionID := domain.ExtractUnverifiedTokenHints(token)
	_ = r.operations.RejectRefresh(req.Context(), RejectRefreshCommand{
		TenantID: tenantID, AccountID: accountID, SessionID: sessionID,
		Route: req.URL.Path, Now: r.config.Now(),
	})
	httpresponse.WriteError(w, req, httpresponse.Failure{
		Status: http.StatusForbidden,
		Code:   "break_glass.session_not_refreshable",
	})
}

func (r *routes) inspectSession(w http.ResponseWriter, req *http.Request) {
	token := extractBearerToken(req)
	if token == "" {
		w.Header().Set("WWW-Authenticate", "Bearer")
		httpresponse.WriteError(w, req, httpresponse.Failure{Status: http.StatusUnauthorized, Code: "auth.token_required"})
		return
	}
	out, err := r.operations.VerifyAndAuditSessionUse(req.Context(), VerifySessionUseCommand{
		Issuer:             r.config.Issuer,
		AccessToken:        token,
		RequiredCapability: domain.CapabilitySecurityInspect,
		Action:             "session.inspect",
		Now:                r.config.Now(),
	})
	if err != nil {
		writeDomainError(w, req, err)
		return
	}
	httpresponse.WriteJSON(w, http.StatusOK, map[string]any{
		"session_id":       out.Session.SessionID,
		"tenant_id":        out.Session.TenantID,
		"account_id":       out.Session.AccountID,
		"custodian_name":   out.Session.CustodianName,
		"auth_method":      string(out.Session.AuthMethod),
		"refreshable":      false,
		"capabilities":     out.Session.Capabilities,
		"use_count":        out.Session.UseCount,
		"issued_at":        out.Session.IssuedAt.UTC().Format(time.RFC3339),
		"expires_at":       out.Session.ExpiresAt.UTC().Format(time.RFC3339),
		"audit_event_hash": out.AuditEventHash,
		"alert_id":         out.AlertID,
	})
}

type useSessionRequest struct {
	Capability string `json:"capability"`
	Action     string `json:"action"`
	Reason     string `json:"reason"`
}

func (r *routes) useSession(w http.ResponseWriter, req *http.Request) {
	if req.URL.RawQuery != "" {
		httpresponse.WriteError(w, req, httpresponse.Failure{Status: http.StatusBadRequest, Code: "break_glass.invalid_request"})
		return
	}
	token := extractBearerToken(req)
	if token == "" {
		w.Header().Set("WWW-Authenticate", "Bearer")
		httpresponse.WriteError(w, req, httpresponse.Failure{Status: http.StatusUnauthorized, Code: "auth.token_required"})
		return
	}
	var body useSessionRequest
	if err := decodeStrictJSON(req, &body); err != nil {
		httpresponse.WriteError(w, req, httpresponse.Failure{Status: http.StatusBadRequest, Code: "break_glass.invalid_request"})
		return
	}
	if !domain.ValidEmergencyReason(body.Reason) {
		writeDomainError(w, req, domain.ErrReasonRequired)
		return
	}
	out, err := r.operations.VerifyAndAuditSessionUse(req.Context(), VerifySessionUseCommand{
		Issuer:             r.config.Issuer,
		AccessToken:        token,
		RequiredCapability: body.Capability,
		Action:             body.Action,
		Reason:             body.Reason,
		Now:                r.config.Now(),
	})
	if err != nil {
		writeDomainError(w, req, err)
		return
	}
	httpresponse.WriteJSON(w, http.StatusOK, map[string]any{
		"status":           "authorized_and_audited",
		"session_id":       out.Session.SessionID,
		"use_count":        out.Session.UseCount,
		"audit_event_hash": out.AuditEventHash,
		"alert_id":         out.AlertID,
	})
}

func (r *routes) logout(w http.ResponseWriter, req *http.Request) {
	token := extractBearerToken(req)
	if token == "" {
		w.Header().Set("WWW-Authenticate", "Bearer")
		httpresponse.WriteError(w, req, httpresponse.Failure{Status: http.StatusUnauthorized, Code: "auth.token_required"})
		return
	}
	hash, err := r.operations.RevokeSession(req.Context(), RevokeSessionCommand{
		Issuer: r.config.Issuer, AccessToken: token, Now: r.config.Now(),
	})
	if err != nil {
		writeDomainError(w, req, err)
		return
	}
	httpresponse.WriteJSON(w, http.StatusOK, map[string]any{
		"status":           "revoked",
		"audit_event_hash": hash,
	})
}

func (r *routes) listAudit(w http.ResponseWriter, req *http.Request) {
	principal, ok := humanPrincipal(req)
	if !ok {
		httpresponse.WriteError(w, req, httpresponse.Failure{Status: http.StatusUnauthorized, Code: "auth.token_required"})
		return
	}
	report, err := r.operations.ListAuditEvents(req.Context(), principal.TenantID, 200)
	if err != nil {
		writeDomainError(w, req, err)
		return
	}
	type auditDTO struct {
		Sequence      int64  `json:"sequence"`
		EventID       string `json:"event_id"`
		AccountID     string `json:"account_id,omitempty"`
		SessionID     string `json:"session_id,omitempty"`
		EventType     string `json:"event_type"`
		Outcome       string `json:"outcome"`
		Severity      string `json:"severity"`
		AuthMethod    string `json:"auth_method,omitempty"`
		Action        string `json:"action"`
		ReasonDigest  string `json:"reason_digest,omitempty"`
		ReasonSummary string `json:"reason_summary,omitempty"`
		OccurredAt    string `json:"occurred_at"`
		PrevHash      string `json:"prev_hash"`
		EventHash     string `json:"event_hash"`
	}
	items := make([]auditDTO, 0, len(report.Events))
	for _, ev := range report.Events {
		items = append(items, auditDTO{
			Sequence: ev.Sequence, EventID: ev.EventID, AccountID: ev.AccountID, SessionID: ev.SessionID,
			EventType: string(ev.EventType), Outcome: ev.Outcome, Severity: ev.Severity,
			AuthMethod: ev.AuthMethod, Action: ev.Action, ReasonDigest: ev.ReasonDigest,
			ReasonSummary: ev.ReasonSummary, OccurredAt: ev.OccurredAt.UTC().Format(time.RFC3339Nano),
			PrevHash: ev.PrevHash, EventHash: ev.EventHash,
		})
	}
	httpresponse.WriteJSON(w, http.StatusOK, map[string]any{
		"chain_valid": report.ChainValid,
		"events":      items,
	})
}

func (r *routes) listAlerts(w http.ResponseWriter, req *http.Request) {
	principal, ok := humanPrincipal(req)
	if !ok {
		httpresponse.WriteError(w, req, httpresponse.Failure{Status: http.StatusUnauthorized, Code: "auth.token_required"})
		return
	}
	alerts, err := r.operations.ListSecurityAlerts(req.Context(), principal.TenantID, 200)
	if err != nil {
		writeDomainError(w, req, err)
		return
	}
	type alertDTO struct {
		AlertID    string `json:"alert_id"`
		EventID    string `json:"event_id"`
		EventHash  string `json:"event_hash"`
		AccountID  string `json:"account_id,omitempty"`
		SessionID  string `json:"session_id,omitempty"`
		EventType  string `json:"event_type"`
		Severity   string `json:"severity"`
		Summary    string `json:"summary"`
		OccurredAt string `json:"occurred_at"`
	}
	items := make([]alertDTO, 0, len(alerts))
	for _, al := range alerts {
		items = append(items, alertDTO{
			AlertID: al.AlertID, EventID: al.EventID, EventHash: al.EventHash,
			AccountID: al.AccountID, SessionID: al.SessionID, EventType: string(al.EventType),
			Severity: al.Severity, Summary: al.Summary, OccurredAt: al.OccurredAt.UTC().Format(time.RFC3339Nano),
		})
	}
	httpresponse.WriteJSON(w, http.StatusOK, map[string]any{"alerts": items})
}

func extractBearerToken(req *http.Request) string {
	auth := strings.TrimSpace(req.Header.Get("Authorization"))
	if len(auth) < 7 || !strings.EqualFold(auth[:7], "Bearer ") {
		return ""
	}
	return strings.TrimSpace(auth[7:])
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
			httpresponse.WriteError(w, req, httpresponse.Failure{Status: http.StatusBadRequest, Code: "break_glass.invalid_request"})
			return
		}
		for name := range req.Header {
			switch strings.ToLower(name) {
			case "x-tenant-id", "x-user-id", "x-subject-id", "x-workspace-id":
				httpresponse.WriteError(w, req, httpresponse.Failure{Status: http.StatusBadRequest, Code: "break_glass.invalid_request"})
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
	raw, err := io.ReadAll(io.LimitReader(req.Body, maxJSONBodyBytes+1))
	if err != nil || len(raw) == 0 || len(raw) > maxJSONBodyBytes {
		return domain.ErrInvalid
	}
	decoder := json.NewDecoder(bytes.NewReader(raw))
	decoder.DisallowUnknownFields()
	if err := decoder.Decode(target); err != nil {
		return domain.ErrInvalid
	}
	if err := decoder.Decode(&struct{}{}); !errors.Is(err, io.EOF) {
		return domain.ErrInvalid
	}
	return nil
}

func writeDomainError(w http.ResponseWriter, req *http.Request, err error) {
	switch {
	case errors.Is(err, domain.ErrNotRefreshable):
		httpresponse.WriteError(w, req, httpresponse.Failure{Status: http.StatusForbidden, Code: "break_glass.session_not_refreshable", Cause: err})
	case errors.Is(err, domain.ErrReasonRequired):
		httpresponse.WriteError(w, req, httpresponse.Failure{Status: http.StatusBadRequest, Code: "break_glass.reason_required", Cause: err})
	case errors.Is(err, domain.ErrStrongAuthRequired):
		httpresponse.WriteError(w, req, httpresponse.Failure{Status: http.StatusForbidden, Code: "break_glass.strong_auth_required", Cause: err})
	case errors.Is(err, domain.ErrProductionPolicyViolation):
		httpresponse.WriteError(w, req, httpresponse.Failure{Status: http.StatusForbidden, Code: "break_glass.production_policy_violation", Cause: err})
	case errors.Is(err, domain.ErrSessionExpired):
		httpresponse.WriteError(w, req, httpresponse.Failure{Status: http.StatusUnauthorized, Code: "break_glass.session_expired", Cause: err})
	case errors.Is(err, domain.ErrSessionRevoked):
		httpresponse.WriteError(w, req, httpresponse.Failure{Status: http.StatusUnauthorized, Code: "break_glass.session_revoked", Cause: err})
	case errors.Is(err, domain.ErrChallengeExpired):
		httpresponse.WriteError(w, req, httpresponse.Failure{Status: http.StatusUnauthorized, Code: "break_glass.challenge_expired", Cause: err})
	case errors.Is(err, domain.ErrChallengeReplayed):
		httpresponse.WriteError(w, req, httpresponse.Failure{Status: http.StatusUnauthorized, Code: "break_glass.challenge_replayed", Cause: err})
	case errors.Is(err, webauthndomain.ErrCloneDetected):
		httpresponse.WriteError(w, req, httpresponse.Failure{Status: http.StatusForbidden, Code: "webauthn.clone_detected", Cause: err})
	case errors.Is(err, domain.ErrUnauthorized):
		httpresponse.WriteError(w, req, httpresponse.Failure{Status: http.StatusUnauthorized, Code: "break_glass.authentication_failed", Cause: err})
	case errors.Is(err, domain.ErrForbidden):
		httpresponse.WriteError(w, req, httpresponse.Failure{Status: http.StatusForbidden, Code: "break_glass.forbidden", Cause: err})
	case errors.Is(err, domain.ErrNotFound):
		httpresponse.WriteError(w, req, httpresponse.Failure{Status: http.StatusNotFound, Code: "break_glass.not_found", Cause: err})
	case errors.Is(err, domain.ErrConflict):
		httpresponse.WriteError(w, req, httpresponse.Failure{Status: http.StatusConflict, Code: "break_glass.conflict", Cause: err})
	case errors.Is(err, domain.ErrMandatoryObservabilityFail), errors.Is(err, domain.ErrUnavailable):
		httpresponse.WriteError(w, req, httpresponse.Failure{Status: http.StatusServiceUnavailable, Code: "break_glass.audit_or_alert_unavailable", Cause: err})
	case errors.Is(err, domain.ErrInvalid):
		httpresponse.WriteError(w, req, httpresponse.Failure{Status: http.StatusBadRequest, Code: "break_glass.invalid_request", Cause: err})
	default:
		httpresponse.WriteError(w, req, httpresponse.Failure{Status: http.StatusInternalServerError, Code: "break_glass.internal_error", Cause: err})
	}
}
