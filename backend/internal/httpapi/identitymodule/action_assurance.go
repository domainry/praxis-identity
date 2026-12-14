package identitymodule

import (
	"context"
	"encoding/json"
	"errors"
	"math"
	"net/http"
	"regexp"
	"slices"
	"strconv"
	"time"

	identitysdk "github.com/domainry/domainry-identity-sdk"
	service "github.com/domainry/praxis-identity/internal/domain/serviceidentity"
)

type ActionAssuranceRateLimiter interface {
	AllowManagementRequest(context.Context, service.ManagementRateLimitRequest) (service.ManagementRateLimitDecision, error)
}

const ActionAssuranceBasePath = "/api/identity-management/v1/action-assurance"

var (
	assuranceProvider = regexp.MustCompile(`^[a-zA-Z0-9][a-zA-Z0-9_.:-]{0,190}$`)
	assuranceState    = regexp.MustCompile(`^[a-zA-Z0-9_.:-]+$`)
	assuranceCode     = regexp.MustCompile(`^[0-9]{6}$`)
)

type actionAssuranceVerification struct {
	Provider string `json:"provider"`
	State    string `json:"state"`
	Code     string `json:"code"`
}

func ActionAssuranceManagement(assurance identitysdk.ActionAssurance, limits ActionAssuranceRateLimiter, allowedOrigins []string, eligiblePermissions ...string) http.Handler {
	origins := trustedManagementOrigins(allowedOrigins)
	return http.HandlerFunc(func(response http.ResponseWriter, request *http.Request) {
		response.Header().Set("Cache-Control", "no-store")
		response.Header().Set("X-Content-Type-Options", "nosniff")
		begin := request.URL.Path == ActionAssuranceBasePath+"/challenges"
		if !begin && request.URL.Path != ActionAssuranceBasePath+"/challenges/verify" || request.URL.RawPath != "" || request.URL.RawQuery != "" {
			writeNotFound(response, request)
			return
		}
		if request.Method != http.MethodPost {
			response.Header().Set("Allow", http.MethodPost)
			writeManagementError(response, http.StatusMethodNotAllowed, "action_assurance_method_not_allowed")
			return
		}
		if !validateEnterpriseWriteBoundary(response, request, origins) {
			return
		}
		identity, ok := identitysdk.RequestIdentityFromContext(request.Context())
		principal := identity.Principal
		if !ok || !principal.Known || identity.AccessToken == "" {
			writeManagementError(response, http.StatusUnauthorized, "auth.token_required")
			return
		}
		if principal.Workload != nil || principal.MustChangePassword || !slices.ContainsFunc(eligiblePermissions, principal.HasPermission) {
			writeManagementError(response, http.StatusForbidden, "auth.permission_denied")
			return
		}
		if assurance == nil || limits == nil {
			writeManagementError(response, http.StatusServiceUnavailable, "action_assurance_unavailable")
			return
		}
		policy := "identity.action_assurance.verify"
		if begin {
			policy = "identity.action_assurance.begin"
		}
		limit, err := limits.AllowManagementRequest(request.Context(), service.ManagementRateLimitRequest{
			TenantID: principal.TenantID, UserID: principal.UserID, EndpointPolicy: policy,
			Scope: service.ManagementRateLimitScopeTenantUserEndpoint, MaximumRequests: 12, WindowSeconds: 60,
		})
		if err != nil {
			writeManagementError(response, http.StatusServiceUnavailable, "action_assurance_unavailable")
			return
		}
		if !limit.Allowed {
			seconds := max(1, int64(math.Ceil(limit.RetryAfter.Seconds())))
			response.Header().Set("Retry-After", strconv.FormatInt(seconds, 10))
			writeManagementError(response, http.StatusTooManyRequests, "action_assurance_rate_limited")
			return
		}
		tenant := identitysdk.TenantID(principal.TenantID)
		if begin {
			if !decodeManagementJSON(response, request, 256, "invalid_action_assurance_request", &struct{}{}) {
				return
			}
			value, err := assurance.BeginActionAssurance(request.Context(), identitysdk.BeginActionAssuranceRequest{TenantID: tenant, AccessToken: identity.AccessToken})
			if err != nil {
				writeIdentityActionAssuranceError(response, err)
				return
			}
			if value.Purpose != "action_assurance" || value.Status != identitysdk.ChallengeStatusActive || value.Code != "" || value.AuthURL != "" ||
				!assuranceProvider.MatchString(value.Provider) || !validAssuranceState(value.State) || !validAssuranceExpiry(value.ExpiresAt, 11*time.Minute) {
				writeManagementError(response, http.StatusBadGateway, "invalid_action_assurance_challenge")
				return
			}
			writeActionAssuranceJSON(response, identitysdk.ProviderChallenge{Provider: value.Provider, State: value.State, Purpose: value.Purpose,
				Status: value.Status, Type: value.Type, MaskedDestination: value.MaskedDestination, ExpiresAt: value.ExpiresAt})
			return
		}
		var input actionAssuranceVerification
		if !decodeManagementJSON(response, request, 3<<10, "invalid_action_assurance_request", &input) {
			return
		}
		if !assuranceProvider.MatchString(input.Provider) || !validAssuranceState(input.State) || !assuranceCode.MatchString(input.Code) {
			writeManagementError(response, http.StatusBadRequest, "invalid_action_assurance_request")
			return
		}
		value, err := assurance.VerifyActionAssurance(request.Context(), identitysdk.VerifyActionAssuranceRequest{
			TenantID: tenant, AccessToken: identity.AccessToken, Provider: input.Provider, State: input.State, Code: input.Code,
		})
		if err != nil {
			writeIdentityActionAssuranceError(response, err)
			return
		}
		if value.TenantID != tenant || string(value.SubjectID) != principal.UserID || value.Token == "" ||
			!slices.Equal(value.Methods, []string{"otp"}) || !validAssuranceExpiry(value.ExpiresAt, 2*time.Minute) {
			writeManagementError(response, http.StatusBadGateway, "invalid_action_assurance_receipt")
			return
		}
		writeActionAssuranceJSON(response, value)
	})
}

func validAssuranceState(value string) bool {
	return len(value) >= 16 && len(value) <= 2048 && assuranceState.MatchString(value)
}

func validAssuranceExpiry(raw string, window time.Duration) bool {
	expires, err := time.Parse(time.RFC3339Nano, raw)
	now := time.Now()
	return err == nil && expires.After(now) && !expires.After(now.Add(window))
}

func writeIdentityActionAssuranceError(response http.ResponseWriter, err error) {
	var failure *identitysdk.Error
	if errors.As(err, &failure) && (failure.Class == identitysdk.ErrorClassForbidden || failure.Class == identitysdk.ErrorClassBadRequest) {
		writeManagementError(response, http.StatusForbidden, "action_assurance_denied")
		return
	}
	writeManagementError(response, http.StatusServiceUnavailable, "action_assurance_unavailable")
}

func writeActionAssuranceJSON(response http.ResponseWriter, value any) {
	response.Header().Set("Content-Type", "application/json")
	_ = json.NewEncoder(response).Encode(value)
}
