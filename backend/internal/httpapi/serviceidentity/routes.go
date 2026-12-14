package serviceidentity

import (
	"bytes"
	"context"
	"encoding/base64"
	"encoding/json"
	"errors"
	"io"
	"mime"
	"net"
	"net/http"
	"strings"
	"sync"
	"time"

	"github.com/domainry/domainry-foundation/httpresponse"
	domain "github.com/domainry/praxis-identity/internal/domain/serviceidentity"
)

type ExchangeCommand struct {
	Attempt domain.ExchangeAttempt
	Issuer  string
	TTL     time.Duration
	Now     time.Time
}

type ExchangeResult struct {
	AccessToken           string
	TokenType             string
	ExpiresAt             time.Time
	TenantID              string
	ApplicationKey        string
	Audience              string
	AuthorizationRevision string
	Grants                []domain.Grant
	Assurance             string
}

type ExchangeOperations interface {
	Exchange(context.Context, ExchangeCommand) (ExchangeResult, error)
}

type Routes struct {
	operations ExchangeOperations
	issuerURL  string
	tokenTTL   time.Duration
	now        func() time.Time
	attempts   *attemptLimiter
	slots      chan struct{}
	mux        *http.ServeMux
}

func NewRoutes(operations ExchangeOperations, issuerURL string, tokenTTL time.Duration) (http.Handler, error) {
	issuerURL = strings.TrimRight(strings.TrimSpace(issuerURL), "/")
	if operations == nil || issuerURL == "" || tokenTTL <= 0 || tokenTTL > domain.MaxServiceTokenTTL {
		return nil, errors.New("service identity routes configuration is invalid")
	}
	routes := &Routes{
		operations: operations, issuerURL: issuerURL, tokenTTL: tokenTTL,
		now: func() time.Time { return time.Now().UTC() }, attempts: newAttemptLimiter(60, time.Minute, 4096),
		slots: make(chan struct{}, 64), mux: http.NewServeMux(),
	}
	routes.mux.HandleFunc("POST /praxis/public/service-principals/exchange", routes.exchange)
	return routes, nil
}

type exchangeRequest struct {
	TenantID       string         `json:"tenant_id"`
	ApplicationKey string         `json:"application_key"`
	KeyID          string         `json:"key_id"`
	Audience       string         `json:"audience"`
	Grants         []domain.Grant `json:"grants"`
	Nonce          string         `json:"nonce"`
	IssuedAtMillis int64          `json:"issued_at_ms"`
	Signature      string         `json:"signature"`
}

type exchangeResponse struct {
	AccessToken           string         `json:"access_token"`
	TokenType             string         `json:"token_type"`
	ExpiresAtMillis       int64          `json:"expires_at_ms"`
	TenantID              string         `json:"tenant_id"`
	ApplicationKey        string         `json:"application_key"`
	Audience              string         `json:"audience"`
	AuthorizationRevision string         `json:"authorization_revision"`
	Grants                []domain.Grant `json:"grants"`
	Assurance             string         `json:"assurance"`
}

func (routes *Routes) ServeHTTP(response http.ResponseWriter, request *http.Request) {
	response.Header().Set("Cache-Control", "no-store")
	response.Header().Set("Content-Security-Policy", "default-src 'none'; frame-ancestors 'none'")
	response.Header().Set("X-Content-Type-Options", "nosniff")
	response.Header().Set("Referrer-Policy", "no-referrer")
	if request.Header.Get("Origin") != "" || request.Header.Get("Referer") != "" || request.Header.Get("Cookie") != "" ||
		request.Header.Get("Authorization") != "" || request.Header.Get("Sec-Fetch-Site") != "" ||
		request.Header.Get("Sec-Fetch-Mode") != "" || request.Header.Get("Sec-Fetch-Dest") != "" ||
		request.Header.Get("X-Forwarded-For") != "" || request.Header.Get("X-Forwarded-Host") != "" ||
		request.Header.Get("X-Forwarded-Proto") != "" || request.Header.Get("Forwarded") != "" ||
		request.Header.Get("X-Domainry-Tenant-ID") != "" || request.Header.Get("X-Tenant-ID") != "" ||
		request.Header.Get("X-Domainry-Application-Key") != "" || request.URL.RawQuery != "" ||
		request.URL.RawPath != "" {
		writeError(response, http.StatusBadRequest, "invalid_service_request")
		return
	}
	routes.mux.ServeHTTP(response, request)
}

func (routes *Routes) exchange(response http.ResponseWriter, request *http.Request) {
	if !routes.attempts.Allow(remoteAddress(request), routes.now()) {
		response.Header().Set("Retry-After", "60")
		writeError(response, http.StatusTooManyRequests, "rate_limited")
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
	if !decodeJSON(response, request, &input) {
		return
	}
	nonce, nonceErr := base64.RawURLEncoding.DecodeString(strings.TrimSpace(input.Nonce))
	signature, signatureErr := base64.RawURLEncoding.DecodeString(strings.TrimSpace(input.Signature))
	if nonceErr != nil || signatureErr != nil {
		writeError(response, http.StatusBadRequest, "invalid_request")
		return
	}
	result, err := routes.operations.Exchange(request.Context(), ExchangeCommand{
		Attempt: domain.ExchangeAttempt{
			TenantID: input.TenantID, ApplicationKey: input.ApplicationKey, KeyID: input.KeyID,
			Audience: input.Audience, Grants: input.Grants, Nonce: nonce,
			IssuedAt: time.UnixMilli(input.IssuedAtMillis).UTC(), Signature: signature,
		},
		Issuer: routes.issuerURL, TTL: routes.tokenTTL, Now: routes.now(),
	})
	if err != nil {
		if errors.Is(err, domain.ErrInvalid) {
			writeError(response, http.StatusBadRequest, "invalid_request")
			return
		}
		if errors.Is(err, domain.ErrForbidden) || errors.Is(err, domain.ErrConflict) {
			writeError(response, http.StatusForbidden, "service_exchange_invalid")
			return
		}
		writeError(response, http.StatusInternalServerError, "internal_error")
		return
	}
	writeJSON(response, http.StatusOK, exchangeResponse{
		AccessToken: result.AccessToken, TokenType: result.TokenType, ExpiresAtMillis: result.ExpiresAt.UnixMilli(),
		TenantID: result.TenantID, ApplicationKey: result.ApplicationKey, Audience: result.Audience,
		AuthorizationRevision: result.AuthorizationRevision, Grants: result.Grants, Assurance: result.Assurance,
	})
}

func decodeJSON(response http.ResponseWriter, request *http.Request, target any) bool {
	mediaType, parameters, err := mime.ParseMediaType(request.Header.Get("Content-Type"))
	if err != nil || mediaType != "application/json" || len(parameters) != 0 ||
		request.Header.Get("Content-Encoding") != "" || len(request.TransferEncoding) != 0 ||
		request.ContentLength <= 0 || request.ContentLength > 16<<10 {
		writeError(response, http.StatusUnsupportedMediaType, "content_type_must_be_application_json")
		return false
	}
	request.Body = http.MaxBytesReader(response, request.Body, 16<<10)
	content, err := io.ReadAll(request.Body)
	if err != nil || len(content) == 0 {
		writeError(response, http.StatusBadRequest, "invalid_json")
		return false
	}
	if err := rejectDuplicateJSONNames(content); err != nil {
		writeError(response, http.StatusBadRequest, "invalid_json")
		return false
	}
	decoder := json.NewDecoder(bytes.NewReader(content))
	decoder.DisallowUnknownFields()
	if err := decoder.Decode(target); err != nil {
		writeError(response, http.StatusBadRequest, "invalid_json")
		return false
	}
	if err := decoder.Decode(&struct{}{}); !errors.Is(err, io.EOF) {
		writeError(response, http.StatusBadRequest, "invalid_json")
		return false
	}
	return true
}

func rejectDuplicateJSONNames(value []byte) error {
	decoder := json.NewDecoder(bytes.NewReader(value))
	var walk func() error
	walk = func() error {
		token, err := decoder.Token()
		if err != nil {
			return err
		}
		delimiter, compound := token.(json.Delim)
		if !compound {
			return nil
		}
		switch delimiter {
		case '{':
			seen := map[string]struct{}{}
			for decoder.More() {
				nameToken, err := decoder.Token()
				if err != nil {
					return err
				}
				name, ok := nameToken.(string)
				if !ok {
					return errors.New("JSON object member name is invalid")
				}
				if _, duplicate := seen[name]; duplicate {
					return errors.New("JSON object contains a duplicate member")
				}
				seen[name] = struct{}{}
				if err := walk(); err != nil {
					return err
				}
			}
			_, err = decoder.Token()
			return err
		case '[':
			for decoder.More() {
				if err := walk(); err != nil {
					return err
				}
			}
			_, err = decoder.Token()
			return err
		default:
			return errors.New("JSON delimiter is invalid")
		}
	}
	if err := walk(); err != nil {
		return err
	}
	if _, err := decoder.Token(); !errors.Is(err, io.EOF) {
		return errors.New("unexpected trailing JSON value")
	}
	return nil
}

func writeError(response http.ResponseWriter, status int, code string) {
	httpresponse.WriteJSON(response, status, struct {
		Code string `json:"code"`
	}{Code: code})
}

func writeJSON(response http.ResponseWriter, status int, value any) {
	response.Header().Set("Content-Type", "application/json")
	response.WriteHeader(status)
	_ = json.NewEncoder(response).Encode(value)
}

func remoteAddress(request *http.Request) string {
	host, _, err := net.SplitHostPort(strings.TrimSpace(request.RemoteAddr))
	if err == nil && host != "" {
		return host
	}
	return strings.TrimSpace(request.RemoteAddr)
}

type attemptWindow struct {
	startedAt time.Time
	count     int
}

type attemptLimiter struct {
	mu      sync.Mutex
	limit   int
	window  time.Duration
	maxKeys int
	entries map[string]attemptWindow
}

func newAttemptLimiter(limit int, window time.Duration, maxKeys int) *attemptLimiter {
	return &attemptLimiter{limit: limit, window: window, maxKeys: maxKeys, entries: map[string]attemptWindow{}}
}

func (limiter *attemptLimiter) Allow(key string, now time.Time) bool {
	limiter.mu.Lock()
	defer limiter.mu.Unlock()
	key = strings.TrimSpace(key)
	if key == "" {
		key = "unknown"
	}
	entry, found := limiter.entries[key]
	if found && now.Sub(entry.startedAt) < limiter.window {
		if entry.count >= limiter.limit {
			return false
		}
		entry.count++
		limiter.entries[key] = entry
		return true
	}
	if len(limiter.entries) >= limiter.maxKeys {
		for candidate, value := range limiter.entries {
			if now.Sub(value.startedAt) >= limiter.window {
				delete(limiter.entries, candidate)
			}
		}
		if len(limiter.entries) >= limiter.maxKeys {
			return false
		}
	}
	limiter.entries[key] = attemptWindow{startedAt: now, count: 1}
	return true
}
