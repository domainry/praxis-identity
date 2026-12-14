package resourcedelegation

import (
	"bytes"
	"context"
	"encoding/json"
	"errors"
	"io"
	"mime"
	"net/http"
	"strconv"
	"strings"
	"time"

	domain "github.com/domainry/praxis-identity/internal/domain/resourcedelegation"
	service "github.com/domainry/praxis-identity/internal/domain/serviceidentity"
)

const (
	ExchangePath            = "/praxis/service/resource-delegations/exchange"
	exchangeAudience        = "praxis-identity"
	exchangeMaximumBodySize = int64(4 << 10)
	exchangeMaximumRequests = int64(60)
	exchangeWindowSeconds   = int64(60)
)

var exchangeGrant = service.Grant{Resource: "resource_delegation", Action: "exchange"}

type ExchangePrincipalVerifier interface {
	VerifyServicePrincipal(string, string, string, service.Grant, time.Time) (service.PrincipalClaims, error)
}

type ExchangeWorkloadAuthorization interface {
	AuthorizeCurrentWorkload(context.Context, service.PrincipalClaims, time.Time) error
}

type ExchangeCommand struct {
	TenantID                   string
	DelegationID               string
	ActorApplicationKey        string
	ActorCredentialID          string
	ActorAuthorizationRevision string
	Issuer                     string
	TTL                        time.Duration
	Now                        time.Time
}

type ExchangeOperations interface {
	AllowDelegatedAccessExchange(context.Context, domain.ExchangeRateLimitRequest) (domain.ExchangeRateLimitDecision, error)
	ExchangeDelegatedAccess(context.Context, ExchangeCommand) (domain.ExchangeDelegatedAccessOutput, error)
}

type ExchangeRoutes struct {
	verifier   ExchangePrincipalVerifier
	workloads  ExchangeWorkloadAuthorization
	operations ExchangeOperations
	issuerURL  string
	tokenTTL   time.Duration
	now        func() time.Time
	slots      chan struct{}
}

func NewExchangeRoutes(
	verifier ExchangePrincipalVerifier,
	workloads ExchangeWorkloadAuthorization,
	operations ExchangeOperations,
	issuerURL string,
	tokenTTL time.Duration,
) (http.Handler, error) {
	issuerURL = strings.TrimRight(strings.TrimSpace(issuerURL), "/")
	if verifier == nil || workloads == nil || operations == nil || issuerURL == "" ||
		tokenTTL <= 0 || tokenTTL > domain.MaximumAccessTokenTTL {
		return nil, errors.New("Resource Delegation exchange routes configuration is invalid")
	}
	return &ExchangeRoutes{
		verifier: verifier, workloads: workloads, operations: operations,
		issuerURL: issuerURL, tokenTTL: tokenTTL, now: func() time.Time { return time.Now().UTC() },
		slots: make(chan struct{}, 64),
	}, nil
}

type exchangeRequest struct {
	DelegationID string `json:"delegation_id"`
}

type exchangeResponse struct {
	AccessToken     string `json:"access_token"`
	TokenType       string `json:"token_type"`
	ExpiresAtMillis int64  `json:"expires_at_ms"`
	WorkspaceID     string `json:"workspace_id"`
	Resource        string `json:"resource"`
	Action          string `json:"action"`
	Purpose         string `json:"purpose"`
}

func (routes *ExchangeRoutes) ServeHTTP(response http.ResponseWriter, request *http.Request) {
	setExchangeSecurityHeaders(response)
	if request == nil || request.Method != http.MethodPost || request.URL.Path != ExchangePath || request.URL.RawPath != "" ||
		request.URL.RawQuery != "" || request.ContentLength < 0 || request.ContentLength > exchangeMaximumBodySize ||
		len(request.TransferEncoding) != 0 || exchangeHasAmbientIdentity(request) {
		writeError(response, http.StatusBadRequest, "invalid_request")
		return
	}
	if !exactHeader(request.Header.Values("Accept"), "application/json") {
		writeError(response, http.StatusBadRequest, "invalid_request")
		return
	}
	now := routes.now().UTC()
	principal, ok := routes.authenticate(request, now)
	if !ok {
		response.Header().Set("WWW-Authenticate", "Bearer")
		writeError(response, http.StatusUnauthorized, "service_token_invalid")
		return
	}
	select {
	case routes.slots <- struct{}{}:
		defer func() { <-routes.slots }()
	default:
		writeError(response, http.StatusServiceUnavailable, "exchange_busy")
		return
	}
	var input exchangeRequest
	if !decodeDelegationJSON(response, request, exchangeMaximumBodySize, &input) || !domain.ValidIdentifier(input.DelegationID) {
		writeError(response, http.StatusBadRequest, "invalid_request")
		return
	}
	if err := routes.workloads.AuthorizeCurrentWorkload(request.Context(), principal, now); err != nil {
		if errors.Is(err, service.ErrForbidden) {
			writeError(response, http.StatusForbidden, "delegation_invalid")
		} else {
			writeError(response, http.StatusServiceUnavailable, "exchange_unavailable")
		}
		return
	}
	decision, err := routes.operations.AllowDelegatedAccessExchange(request.Context(), domain.ExchangeRateLimitRequest{
		TenantID: principal.TenantID, ActorApplicationKey: principal.ApplicationKey,
		MaximumRequests: exchangeMaximumRequests, WindowSeconds: exchangeWindowSeconds,
	})
	if err != nil || decision.Validate() != nil {
		writeError(response, http.StatusServiceUnavailable, "exchange_unavailable")
		return
	}
	if !decision.Allowed {
		seconds := (decision.RetryAfter + time.Second - 1) / time.Second
		response.Header().Set("Retry-After", strconv.FormatInt(int64(seconds), 10))
		writeError(response, http.StatusTooManyRequests, "exchange_rate_limited")
		return
	}
	result, err := routes.operations.ExchangeDelegatedAccess(
		request.Context(),
		ExchangeCommand{
			TenantID: principal.TenantID, DelegationID: input.DelegationID,
			ActorApplicationKey: principal.ApplicationKey, ActorCredentialID: principal.KeyID,
			ActorAuthorizationRevision: principal.AuthorizationRevision, Issuer: routes.issuerURL,
			TTL: min(routes.tokenTTL, principal.ExpiresAt.Sub(now)), Now: now,
		},
	)
	if err != nil {
		if errors.Is(err, domain.ErrInvalid) {
			writeError(response, http.StatusBadRequest, "invalid_request")
			return
		}
		if errors.Is(err, domain.ErrForbidden) || errors.Is(err, domain.ErrNotFound) || errors.Is(err, domain.ErrConflict) {
			writeError(response, http.StatusForbidden, "delegation_invalid")
			return
		}
		writeError(response, http.StatusServiceUnavailable, "exchange_unavailable")
		return
	}
	writeJSON(response, http.StatusOK, exchangeResponse{
		AccessToken: result.AccessToken, TokenType: "Bearer", ExpiresAtMillis: result.ExpiresAt.UnixMilli(),
		WorkspaceID: result.WorkspaceID, Resource: result.Resource, Action: result.Action, Purpose: string(result.Purpose),
	})
	result.AccessToken = ""
}

func (routes *ExchangeRoutes) authenticate(request *http.Request, now time.Time) (service.PrincipalClaims, bool) {
	token, ok := serviceBearer(request)
	if !ok {
		return service.PrincipalClaims{}, false
	}
	principal, err := routes.verifier.VerifyServicePrincipal(token, routes.issuerURL, exchangeAudience, exchangeGrant, now)
	return principal, err == nil && principal.Validate(now) == nil && principal.Issuer == routes.issuerURL && principal.Audience == exchangeAudience &&
		len(principal.Grants) == 1 && principal.Grants[0] == exchangeGrant && principal.ExpiresAt.Unix() > now.Unix()
}

func serviceBearer(request *http.Request) (string, bool) {
	values := request.Header.Values("Authorization")
	if len(values) != 1 || !strings.HasPrefix(values[0], "Bearer ") || strings.ContainsAny(values[0], "\t\r\n") {
		return "", false
	}
	token := strings.TrimPrefix(values[0], "Bearer ")
	if token == "" || token != strings.TrimSpace(token) || strings.Contains(token, " ") || len(token) > 16<<10 {
		return "", false
	}
	return token, true
}

func decodeDelegationJSON(response http.ResponseWriter, request *http.Request, maximum int64, target any) bool {
	mediaType, parameters, err := mime.ParseMediaType(request.Header.Get("Content-Type"))
	if err != nil || mediaType != "application/json" || len(parameters) != 0 || request.Header.Get("Content-Encoding") != "" {
		return false
	}
	request.Body = http.MaxBytesReader(response, request.Body, maximum)
	content, err := io.ReadAll(request.Body)
	defer clear(content)
	if err != nil || len(content) == 0 || rejectExchangeDuplicateJSONNames(content) != nil {
		return false
	}
	decoder := json.NewDecoder(bytes.NewReader(content))
	decoder.DisallowUnknownFields()
	if decoder.Decode(target) != nil || !errors.Is(decoder.Decode(&struct{}{}), io.EOF) {
		return false
	}
	return true
}

func rejectExchangeDuplicateJSONNames(content []byte) error {
	decoder := json.NewDecoder(bytes.NewReader(content))
	var consume func() error
	consume = func() error {
		token, err := decoder.Token()
		if err != nil {
			return err
		}
		delimiter, composite := token.(json.Delim)
		if !composite {
			return nil
		}
		switch delimiter {
		case '{':
			seen := map[string]struct{}{}
			for decoder.More() {
				name, err := decoder.Token()
				if err != nil {
					return err
				}
				field, ok := name.(string)
				if !ok {
					return errors.New("invalid JSON object name")
				}
				if _, duplicate := seen[field]; duplicate {
					return errors.New("duplicate JSON object name")
				}
				seen[field] = struct{}{}
				if err := consume(); err != nil {
					return err
				}
			}
		case '[':
			for decoder.More() {
				if err := consume(); err != nil {
					return err
				}
			}
		default:
			return errors.New("invalid JSON delimiter")
		}
		_, err = decoder.Token()
		return err
	}
	if err := consume(); err != nil {
		return err
	}
	if _, err := decoder.Token(); !errors.Is(err, io.EOF) {
		return errors.New("trailing JSON data")
	}
	return nil
}

func exchangeHasAmbientIdentity(request *http.Request) bool {
	for _, name := range []string{
		"Origin", "Cookie", "Referer", "Forwarded", "X-Forwarded-For", "X-Forwarded-Host", "X-Forwarded-Proto",
		"X-Tenant-ID", "X-Domainry-Tenant-ID", "X-Praxis-Tenant-ID", "X-User-ID", "X-Domainry-User-ID",
		"X-Principal-ID", "X-Authorization-Revision", "DPoP", "Idempotency-Key", "Content-Encoding",
	} {
		if len(request.Header.Values(name)) != 0 {
			return true
		}
	}
	return false
}

func exactHeader(values []string, expected string) bool {
	return len(values) == 1 && strings.ToLower(strings.TrimSpace(values[0])) == expected
}

func setExchangeSecurityHeaders(response http.ResponseWriter) {
	response.Header().Set("Cache-Control", "no-store")
	response.Header().Set("Content-Security-Policy", "default-src 'none'; frame-ancestors 'none'")
	response.Header().Set("Permissions-Policy", "camera=(), microphone=(), geolocation=()")
	response.Header().Set("Referrer-Policy", "no-referrer")
	response.Header().Set("X-Content-Type-Options", "nosniff")
}
