package resourcedelegation

import (
	"context"
	"encoding/base64"
	"errors"
	"math"
	"net"
	"net/http"
	"net/url"
	"sort"
	"strconv"
	"strings"
	"time"

	identitysdk "github.com/domainry/domainry-identity-sdk"
	identityhttpmiddleware "github.com/domainry/domainry-identity-sdk/httpmiddleware"
	domain "github.com/domainry/praxis-identity/internal/domain/resourcedelegation"
	securitydomain "github.com/domainry/praxis-identity/internal/domain/serviceidentity"
	protocol "github.com/domainry/praxis-protocol/go/v9"
	"github.com/domainry/praxis-protocol/go/v9/managementhttp"
)

type CreateDelegationCommand struct {
	Assurance             domain.ActionProof
	TenantID              string
	UserID                string
	AuthorizationRevision string
	ActorApplicationKey   string
	WorkspaceID           string
	Purpose               domain.Purpose
	ExpiresAt             time.Time
	Reason                string
	IdempotencyKey        string
	Now                   time.Time
}

type RevokeDelegationCommand struct {
	Assurance             domain.ActionProof
	TenantID              string
	UserID                string
	AuthorizationRevision string
	DelegationID          string
	ExpectedRevision      int64
	Reason                string
	IdempotencyKey        string
	Now                   time.Time
}

type ManagementOperations interface {
	ListResourceDelegations(context.Context, string, string, domain.ResourceDelegationCursor, uint16) ([]domain.Delegation, error)
	CreateIntent(CreateDelegationCommand) (domain.ActionIntent, error)
	CreateResourceDelegation(context.Context, CreateDelegationCommand) (domain.Delegation, bool, error)
	RevokeIntent(RevokeDelegationCommand) (domain.ActionIntent, error)
	RevokeResourceDelegation(context.Context, RevokeDelegationCommand) (domain.Delegation, bool, error)
}

type ManagementSecurity interface {
	RecordManagementSecurityEvent(context.Context, securitydomain.ManagementSecurityEvent) error
	AllowManagementRequest(context.Context, securitydomain.ManagementRateLimitRequest) (securitydomain.ManagementRateLimitDecision, error)
}

type ManagementRoutes struct {
	operations ManagementOperations
	assurance  actionAssurance
	security   ManagementSecurity
	policies   map[string]ManagementEndpointPolicy
	now        func() time.Time
	transport  http.Handler
}

func NewManagementRoutes(
	operations ManagementOperations,
	assurance actionAssurance,
	security ManagementSecurity,
	middleware *identityhttpmiddleware.Middleware,
	allowedOrigins []string,
) (http.Handler, error) {
	if operations == nil || assurance == nil || security == nil || middleware == nil {
		return nil, errors.New("Resource Delegation management routes configuration is invalid")
	}
	origins, err := normalizeManagementOrigins(allowedOrigins)
	if err != nil {
		return nil, err
	}
	policies, err := buildManagementEndpointPolicies(origins)
	if err != nil {
		return nil, err
	}
	routes := &ManagementRoutes{
		operations: operations, security: security, assurance: assurance,
		policies: make(map[string]ManagementEndpointPolicy, len(policies)), now: func() time.Time { return time.Now().UTC() },
	}
	securityPolicies := make([]protocol.ManagementEndpointSecurityPolicy, len(policies))
	for index, policy := range policies {
		routes.policies[policy.ID] = policy
		securityPolicies[index] = policy.ManagementEndpointSecurityPolicy
	}
	registry, err := managementhttp.New(managementhttp.Config{
		Policies: securityPolicies, Reject: writeTransportRejection,
		Observe: routes.observeTransportRejection, Principal: managementPrincipalFacts,
	})
	if err != nil {
		return nil, err
	}
	for _, policy := range policies {
		var endpoint http.Handler
		switch policy.ID {
		case managementPolicyList:
			endpoint = http.HandlerFunc(routes.listDelegations)
		case managementPolicyCreate, managementPolicyCreateChallenge:
			endpoint = http.HandlerFunc(routes.createDelegation)
		case managementPolicyRevoke, managementPolicyRevokeChallenge:
			endpoint = http.HandlerFunc(routes.revokeDelegation)
		default:
			return nil, errors.New("Resource Delegation management endpoint policy is unknown")
		}
		secured := resourceDelegationManagementGuard(middleware, policy, routes.requireAccept(endpoint))
		if err := registry.Handle(policy.ID, secured); err != nil {
			return nil, err
		}
	}
	routes.transport, err = registry.Handler()
	if err != nil {
		return nil, err
	}
	return routes, nil
}

func resourceDelegationManagementGuard(
	middleware *identityhttpmiddleware.Middleware,
	policy ManagementEndpointPolicy,
	next http.Handler,
) http.Handler {
	handler := next
	if policy.Assurance.ReauthorizationRequired {
		resource, action := splitPermission(policy.Permission)
		handler = middleware.RequireReauthorization(identitysdk.AccessRequest{ObjectKey: resource, Action: action}, delegationReauthorizationFacts, handler)
	}
	handler = middleware.RequirePermission(policy.Permission, handler)
	handler = middleware.RequirePasswordChanged(handler)
	return middleware.Authenticate(handler)
}

func delegationReauthorizationFacts(request *http.Request) identitysdk.ResourceFacts {
	principal, ok := managementPrincipal(request)
	if !ok {
		return nil
	}
	recordID := request.PathValue("delegationID")
	if recordID == "" {
		recordID = managementPolicyCreate
	}
	return identitysdk.ResourceFacts{"tenant_id": principal.TenantID, "owner_user_id": principal.UserID, "record_id": recordID}
}

func (routes *ManagementRoutes) ServeHTTP(response http.ResponseWriter, request *http.Request) {
	routes.transport.ServeHTTP(response, request)
}

type delegationResponse struct {
	DelegationID        string `json:"delegation_id"`
	ActorApplicationKey string `json:"actor_application_key"`
	WorkspaceID         string `json:"workspace_id"`
	Audience            string `json:"audience"`
	Resource            string `json:"resource"`
	Action              string `json:"action"`
	Purpose             string `json:"purpose"`
	Status              string `json:"status"`
	Revision            int64  `json:"revision"`
	ExpiresAtMillis     int64  `json:"expires_at_ms"`
	CreatedAtMillis     int64  `json:"created_at_ms"`
	UpdatedAtMillis     int64  `json:"updated_at_ms"`
}

type delegationPageResponse struct {
	Items      []delegationResponse `json:"items"`
	NextCursor string               `json:"next_cursor,omitempty"`
}

func (routes *ManagementRoutes) listDelegations(response http.ResponseWriter, request *http.Request) {
	principal, ok := managementPrincipal(request)
	if !ok || !routes.allowRequest(response, request, principal) {
		return
	}
	limit, after, ok := managementListQuery(request.URL.Query())
	if !ok {
		writeError(response, http.StatusBadRequest, "invalid_query")
		return
	}
	values, err := routes.operations.ListResourceDelegations(
		request.Context(), principal.TenantID, principal.UserID, after, uint16(limit+1),
	)
	if err != nil {
		writeDomainError(response, err)
		return
	}
	result := delegationPageResponse{Items: make([]delegationResponse, 0, min(limit, len(values)))}
	if len(values) > limit {
		cursor := domain.ResourceDelegationCursor{CreatedAt: values[limit-1].CreatedAt, DelegationID: values[limit-1].ID}
		result.NextCursor = encodeManagementCursor(cursor)
		values = values[:limit]
	}
	for _, value := range values {
		item, err := presentDelegation(value)
		if err != nil {
			writeError(response, http.StatusInternalServerError, "internal_error")
			return
		}
		result.Items = append(result.Items, item)
	}
	writeJSON(response, http.StatusOK, result)
}

type createDelegationRequest struct {
	ActorApplicationKey string `json:"actor_application_key"`
	WorkspaceID         string `json:"workspace_id"`
	Purpose             string `json:"purpose"`
	ExpiresAtMillis     int64  `json:"expires_at_ms"`
	Reason              string `json:"reason"`
	Confirmation        string `json:"confirmation"`
	ChallengeState      string `json:"challenge_state,omitempty"`
	VerificationCode    string `json:"verification_code,omitempty"`
}

func (routes *ManagementRoutes) createDelegation(response http.ResponseWriter, request *http.Request) {
	principal, ok := managementPrincipal(request)
	if !ok || !routes.allowRequest(response, request, principal) {
		return
	}
	transport, _ := managementhttp.PolicyFromContext(request.Context())
	policy := routes.policies[transport.ID]
	var input createDelegationRequest
	if err := managementhttp.DecodeStrictJSON(request, policy.ManagementEndpointSecurityPolicy, &input); err != nil {
		routes.recordRequestRejection(request, managementhttp.DecodeErrorCode(err))
		writeError(response, http.StatusBadRequest, "invalid_request")
		return
	}
	now := routes.now().UTC()
	operation := CreateDelegationCommand{
		TenantID: principal.TenantID, UserID: principal.UserID, AuthorizationRevision: principal.AuthorizationRevision,
		ActorApplicationKey: input.ActorApplicationKey, WorkspaceID: input.WorkspaceID,
		Purpose: domain.Purpose(input.Purpose), ExpiresAt: time.UnixMilli(input.ExpiresAtMillis).UTC(),
		Reason: input.Reason, IdempotencyKey: request.Header.Get("Idempotency-Key"), Now: now,
	}
	intent, err := routes.operations.CreateIntent(operation)
	if err != nil {
		writeDomainError(response, err)
		return
	}
	proof, proceed := routes.verifyAction(response, request, intent, transport.ID == managementPolicyCreateChallenge, input.ChallengeState, input.VerificationCode)
	input.ChallengeState, input.VerificationCode = "", ""
	if !proceed {
		return
	}
	operation.Assurance = proof
	stored, replayed, err := routes.operations.CreateResourceDelegation(request.Context(), operation)
	if err != nil {
		writeDomainError(response, err)
		return
	}
	value, err := presentDelegation(stored)
	if err != nil {
		writeError(response, http.StatusInternalServerError, "internal_error")
		return
	}
	status := http.StatusCreated
	if replayed {
		status = http.StatusOK
	}
	writeVersionedJSON(response, status, value, stored.Revision, replayed)
}

type revokeDelegationRequest struct {
	Reason           string `json:"reason"`
	Confirmation     string `json:"confirmation"`
	ChallengeState   string `json:"challenge_state,omitempty"`
	VerificationCode string `json:"verification_code,omitempty"`
}

func (routes *ManagementRoutes) revokeDelegation(response http.ResponseWriter, request *http.Request) {
	principal, ok := managementPrincipal(request)
	if !ok || !routes.allowRequest(response, request, principal) {
		return
	}
	transport, _ := managementhttp.PolicyFromContext(request.Context())
	policy := routes.policies[transport.ID]
	var input revokeDelegationRequest
	if err := managementhttp.DecodeStrictJSON(request, policy.ManagementEndpointSecurityPolicy, &input); err != nil {
		routes.recordRequestRejection(request, managementhttp.DecodeErrorCode(err))
		writeError(response, http.StatusBadRequest, "invalid_request")
		return
	}
	expectedRevision, err := expectedRevision(request)
	if err != nil {
		writeError(response, http.StatusBadRequest, "invalid_request")
		return
	}
	operation := RevokeDelegationCommand{
		TenantID: principal.TenantID, UserID: principal.UserID, AuthorizationRevision: principal.AuthorizationRevision,
		DelegationID: request.PathValue("delegationID"), ExpectedRevision: expectedRevision,
		Reason: input.Reason, IdempotencyKey: request.Header.Get("Idempotency-Key"), Now: routes.now().UTC(),
	}
	intent, err := routes.operations.RevokeIntent(operation)
	if err != nil {
		writeDomainError(response, err)
		return
	}
	proof, proceed := routes.verifyAction(response, request, intent, transport.ID == managementPolicyRevokeChallenge, input.ChallengeState, input.VerificationCode)
	input.ChallengeState, input.VerificationCode = "", ""
	if !proceed {
		return
	}
	operation.Assurance = proof
	stored, replayed, err := routes.operations.RevokeResourceDelegation(request.Context(), operation)
	if err != nil {
		writeDomainError(response, err)
		return
	}
	value, err := presentDelegation(stored)
	if err != nil {
		writeError(response, http.StatusInternalServerError, "internal_error")
		return
	}
	writeVersionedJSON(response, http.StatusOK, value, stored.Revision, replayed)
}

func managementPrincipal(request *http.Request) (identitysdk.Principal, bool) {
	if request == nil {
		return identitysdk.Principal{}, false
	}
	principal, ok := identitysdk.PrincipalFromContext(request.Context())
	return principal, ok && principal.Known && domain.ValidIdentifier(principal.TenantID) &&
		domain.ValidIdentifier(principal.UserID) && domain.ValidAuthorizationRevision(principal.AuthorizationRevision)
}

func (routes *ManagementRoutes) requireAccept(next http.Handler) http.Handler {
	return http.HandlerFunc(func(response http.ResponseWriter, request *http.Request) {
		values := request.Header.Values("Accept")
		if len(values) != 1 || strings.ToLower(strings.TrimSpace(values[0])) != "application/json" {
			routes.recordRequestRejection(request, "accept_invalid")
			writeError(response, http.StatusBadRequest, "invalid_request")
			return
		}
		next.ServeHTTP(response, request)
	})
}

func (routes *ManagementRoutes) allowRequest(response http.ResponseWriter, request *http.Request, principal identitysdk.Principal) bool {
	policy, ok := managementhttp.PolicyFromContext(request.Context())
	if !ok {
		writeError(response, http.StatusServiceUnavailable, "unavailable")
		return false
	}
	decision, err := routes.security.AllowManagementRequest(request.Context(), securitydomain.ManagementRateLimitRequest{
		TenantID: principal.TenantID, UserID: principal.UserID, EndpointPolicy: policy.ID,
		Scope:           securitydomain.ManagementRateLimitScopeTenantUserEndpoint,
		MaximumRequests: int64(policy.RateLimit.MaximumRequests), WindowSeconds: int64(policy.RateLimit.WindowSeconds),
	})
	if err != nil || decision.Validate() != nil {
		routes.recordRequestRejection(request, "rate_limit_unavailable")
		writeError(response, http.StatusServiceUnavailable, "rate_limit_unavailable")
		return false
	}
	if decision.Allowed {
		return true
	}
	seconds := (decision.RetryAfter + time.Second - 1) / time.Second
	response.Header().Set("Retry-After", strconv.FormatInt(int64(seconds), 10))
	routes.recordRequestRejection(request, "rate_limited")
	writeError(response, http.StatusTooManyRequests, "rate_limited")
	return false
}

func managementListQuery(values url.Values) (int, domain.ResourceDelegationCursor, bool) {
	for key, candidates := range values {
		if key != "limit" && key != "after" || len(candidates) != 1 {
			return 0, domain.ResourceDelegationCursor{}, false
		}
	}
	limit := 50
	if value := values.Get("limit"); value != "" {
		parsed, err := strconv.Atoi(value)
		if err != nil || parsed < 1 || parsed > domain.MaxResourceDelegationPageSize {
			return 0, domain.ResourceDelegationCursor{}, false
		}
		limit = parsed
	}
	after, err := decodeManagementCursor(values.Get("after"))
	return limit, after, err == nil
}

func encodeManagementCursor(value domain.ResourceDelegationCursor) string {
	value = value.Normalize()
	return base64.RawURLEncoding.EncodeToString([]byte(strconv.FormatInt(value.CreatedAt.UnixMilli(), 10) + "\x00" + value.DelegationID))
}

func decodeManagementCursor(value string) (domain.ResourceDelegationCursor, error) {
	if value == "" {
		return domain.ResourceDelegationCursor{}, nil
	}
	if len(value) > 512 || value != strings.TrimSpace(value) {
		return domain.ResourceDelegationCursor{}, domain.ErrInvalid
	}
	decoded, err := base64.RawURLEncoding.DecodeString(value)
	if err != nil {
		return domain.ResourceDelegationCursor{}, domain.ErrInvalid
	}
	parts := strings.Split(string(decoded), "\x00")
	if len(parts) != 2 {
		return domain.ResourceDelegationCursor{}, domain.ErrInvalid
	}
	millis, err := strconv.ParseInt(parts[0], 10, 64)
	if err != nil || millis <= 0 || strconv.FormatInt(millis, 10) != parts[0] {
		return domain.ResourceDelegationCursor{}, domain.ErrInvalid
	}
	cursor := domain.ResourceDelegationCursor{CreatedAt: time.UnixMilli(millis).UTC(), DelegationID: parts[1]}.Normalize()
	return cursor, cursor.Validate()
}

func expectedRevision(request *http.Request) (int64, error) {
	values := request.Header.Values("If-Match")
	if len(values) != 1 {
		return 0, domain.ErrInvalid
	}
	raw := strings.TrimSpace(values[0])
	if len(raw) < 3 || raw[0] != '"' || raw[len(raw)-1] != '"' {
		return 0, domain.ErrInvalid
	}
	token := raw[1 : len(raw)-1]
	revision, err := strconv.ParseInt(token, 10, 64)
	if err != nil || revision < 1 || revision == math.MaxInt64 || strconv.FormatInt(revision, 10) != token {
		return 0, domain.ErrInvalid
	}
	return revision, nil
}

func presentDelegation(value domain.Delegation) (delegationResponse, error) {
	value = value.Normalize()
	if value.Validate() != nil {
		return delegationResponse{}, domain.ErrInvalid
	}
	return delegationResponse{
		DelegationID: value.ID, ActorApplicationKey: value.ActorApplicationKey, WorkspaceID: value.WorkspaceID,
		Audience: value.Audience, Resource: value.Resource, Action: value.Action, Purpose: string(value.Purpose),
		Status: string(value.Status), Revision: value.Revision, ExpiresAtMillis: value.ExpiresAt.UnixMilli(),
		CreatedAtMillis: value.CreatedAt.UnixMilli(), UpdatedAtMillis: value.UpdatedAt.UnixMilli(),
	}, nil
}

func writeVersionedJSON(response http.ResponseWriter, status int, value any, revision int64, replayed bool) {
	if revision < 1 {
		writeError(response, http.StatusInternalServerError, "internal_error")
		return
	}
	response.Header().Set("ETag", `"`+strconv.FormatInt(revision, 10)+`"`)
	response.Header().Set("Access-Control-Expose-Headers", "ETag, Idempotency-Replayed")
	if replayed {
		response.Header().Set("Idempotency-Replayed", "true")
	}
	writeJSON(response, status, value)
}

func normalizeManagementOrigins(values []string) ([]string, error) {
	unique := make(map[string]struct{}, len(values))
	for _, value := range values {
		origin, err := canonicalManagementOrigin(strings.TrimSpace(value))
		if err != nil {
			return nil, errors.New("Resource Delegation management Origin is invalid")
		}
		unique[origin] = struct{}{}
	}
	if len(unique) == 0 {
		return nil, errors.New("Resource Delegation management requires at least one trusted Origin")
	}
	result := make([]string, 0, len(unique))
	for origin := range unique {
		result = append(result, origin)
	}
	sort.Strings(result)
	return result, nil
}

func canonicalManagementOrigin(value string) (string, error) {
	parsed, err := url.Parse(value)
	if err != nil || parsed.User != nil || parsed.RawQuery != "" || parsed.ForceQuery || parsed.Fragment != "" || parsed.Opaque != "" ||
		parsed.Path != "" && parsed.Path != "/" || parsed.Host == "" {
		return "", domain.ErrInvalid
	}
	scheme := strings.ToLower(parsed.Scheme)
	hostname := strings.ToLower(parsed.Hostname())
	if scheme != "https" && !(scheme == "http" && localManagementHost(hostname)) {
		return "", domain.ErrInvalid
	}
	port := parsed.Port()
	if scheme == "https" && port == "443" || scheme == "http" && port == "80" {
		port = ""
	}
	host := hostname
	if port != "" {
		host = net.JoinHostPort(hostname, port)
	} else if strings.Contains(hostname, ":") {
		host = "[" + hostname + "]"
	}
	return scheme + "://" + host, nil
}

func localManagementHost(value string) bool {
	if strings.EqualFold(strings.TrimSpace(value), "localhost") {
		return true
	}
	address := net.ParseIP(strings.TrimSpace(value))
	return address != nil && address.IsLoopback()
}

func writeDomainError(response http.ResponseWriter, err error) {
	switch {
	case errors.Is(err, domain.ErrAssuranceRequired):
		writeError(response, http.StatusForbidden, "delegation_assurance_required")
	case errors.Is(err, domain.ErrAssuranceFactorRequired):
		writeError(response, http.StatusForbidden, "delegation_assurance_factor_required")
	case errors.Is(err, domain.ErrInvalid):
		writeError(response, http.StatusBadRequest, "invalid_request")
	case errors.Is(err, domain.ErrForbidden):
		writeError(response, http.StatusForbidden, "operation_forbidden")
	case errors.Is(err, domain.ErrConflict):
		writeError(response, http.StatusConflict, "resource_delegation_conflict")
	case errors.Is(err, domain.ErrNotFound):
		writeError(response, http.StatusNotFound, "resource_delegation_not_found")
	default:
		writeError(response, http.StatusServiceUnavailable, "unavailable")
	}
}

func writeTransportRejection(response http.ResponseWriter, rejection managementhttp.Rejection) {
	code := "invalid_request"
	switch rejection.Status {
	case http.StatusUnauthorized:
		code = "auth.token_required"
		response.Header().Set("WWW-Authenticate", "Bearer")
	case http.StatusForbidden:
		code = "origin_not_allowed"
	case http.StatusNotFound:
		code = "not_found"
	case http.StatusServiceUnavailable:
		code = "unavailable"
	}
	writeError(response, rejection.Status, code)
}
