package identitymodule

import (
	"bytes"
	"encoding/json"
	"io"
	"net/http"
	"net/url"
	"strings"
	"time"
)

const AccessPolicyManagementBasePath = "/praxis/management/access-policy"

type accessReviewCreateRequest struct {
	PeriodStart string `json:"period_start"`
	PeriodEnd   string `json:"period_end"`
	DueAt       string `json:"due_at"`
}

type accessReviewDecisionRequest struct {
	Decision          string `json:"decision"`
	ReplacementRoleID string `json:"replacement_role_id,omitempty"`
	ExpiresAt         string `json:"expires_at,omitempty"`
	Reason            string `json:"reason"`
	ExpectedVersion   int64  `json:"expected_version"`
	IdempotencyKey    string `json:"idempotency_key,omitempty"`
}

type accessAssignmentProjection struct {
	UserID     string  `json:"user_id"`
	RoleID     string  `json:"role_id"`
	Status     string  `json:"status,omitempty"`
	ValidUntil string  `json:"valid_until,omitempty"`
	ExpiresAt  *string `json:"expires_at,omitempty"`
}

type accessGovernanceProjection struct {
	OrphanPermissions   []string                     `json:"orphan_permissions"`
	RolesWithoutMembers []string                     `json:"roles_without_members"`
	ExpiredEntitlements []accessAssignmentProjection `json:"expired_entitlements"`
	UnboundAssignments  []accessAssignmentProjection `json:"unbound_assignments"`
	AuthorizationDrift  []string                     `json:"authorization_drift"`
}

type accessReviewProjection struct {
	ReviewID    string                       `json:"review_id"`
	PeriodStart string                       `json:"period_start"`
	PeriodEnd   string                       `json:"period_end"`
	DueAt       string                       `json:"due_at"`
	Status      string                       `json:"status"`
	CreatedAt   string                       `json:"created_at"`
	UpdatedAt   string                       `json:"updated_at"`
	Items       []accessReviewItemProjection `json:"items"`
}

type accessReviewItemProjection struct {
	ReviewItemID      string                             `json:"review_item_id"`
	ReviewID          string                             `json:"review_id"`
	UserID            string                             `json:"user_id"`
	RoleID            string                             `json:"role_id"`
	RoleKey           string                             `json:"role_key"`
	RiskLevel         string                             `json:"risk_level"`
	Priority          string                             `json:"priority"`
	PriorityReasons   []string                           `json:"priority_reasons,omitempty"`
	PermissionStates  []accessReviewPermissionProjection `json:"permission_states,omitempty"`
	LastUsedAt        string                             `json:"last_used_at,omitempty"`
	Status            string                             `json:"status"`
	Decision          string                             `json:"decision,omitempty"`
	ReplacementRoleID string                             `json:"replacement_role_id,omitempty"`
	ExpiresAt         string                             `json:"expires_at,omitempty"`
	Reason            string                             `json:"reason,omitempty"`
	DecidedAt         string                             `json:"decided_at,omitempty"`
	Version           int64                              `json:"version"`
}

type accessReviewPermissionProjection struct {
	PermissionKey   string `json:"permission_key"`
	State           string `json:"state"`
	DefinitionState string `json:"definition_status,omitempty"`
	Enabled         bool   `json:"enabled"`
	SourceOwner     string `json:"source_owner,omitempty"`
}

type accessReviewListProjection struct {
	Items []accessReviewProjection `json:"items"`
	Total int                      `json:"total"`
}

type accessDecisionUpstream struct {
	Item     accessReviewItemProjection `json:"item"`
	Replayed bool                       `json:"replayed"`
}

type accessDecisionProjection struct {
	Item     accessReviewItemProjection `json:"item"`
	Replayed bool                       `json:"replayed"`
}

func AccessPolicyManagementAlias(next http.Handler) http.Handler {
	return http.HandlerFunc(func(response http.ResponseWriter, request *http.Request) {
		response.Header().Set("Cache-Control", "no-store")
		if next == nil || request.URL.RawPath != "" || request.URL.Fragment != "" {
			http.NotFound(response, request)
			return
		}
		targetPath, kind, itemID, found := accessPolicyManagementTarget(request.URL.Path, request.Method)
		if !found {
			http.NotFound(response, request)
			return
		}
		targetQuery, ok := validateAccessPolicyRequest(response, request, kind, itemID)
		if !ok {
			return
		}
		forwarded := request.Clone(request.Context())
		forwardedURL := *request.URL
		forwardedURL.Path, forwardedURL.RawPath, forwardedURL.RawQuery = targetPath, "", targetQuery
		forwarded.URL = &forwardedURL
		serveProjectedAccessPolicyResponse(response, forwarded, next, kind)
	})
}

func accessPolicyManagementTarget(path, method string) (string, string, string, bool) {
	switch path {
	case AccessPolicyManagementBasePath + "/report":
		return "/identity/access/report", "report", "", method == http.MethodGet
	case AccessPolicyManagementBasePath + "/reviews":
		if method == http.MethodGet {
			return "/identity/access-reviews", "reviews", "", true
		}
		if method == http.MethodPost {
			return "/identity/access-reviews", "create", "", true
		}
		return "", "", "", false
	}
	prefix := AccessPolicyManagementBasePath + "/review-items/"
	if !strings.HasPrefix(path, prefix) || method != http.MethodPost {
		return "", "", "", false
	}
	segments := strings.Split(strings.TrimPrefix(path, prefix), "/")
	if len(segments) != 2 || segments[1] != "decision" || !organizationUnitIdentifier.MatchString(segments[0]) {
		return "", "", "", false
	}
	return "/identity/access-review-items/" + segments[0] + "/decision", "decision", segments[0], true
}

func validateAccessPolicyRequest(response http.ResponseWriter, request *http.Request, kind, itemID string) (string, bool) {
	switch kind {
	case "report":
		if request.URL.RawQuery != "" || !emptyManagementBody(response, request) {
			return "", false
		}
		return "", true
	case "reviews":
		values, err := url.ParseQuery(request.URL.RawQuery)
		if err != nil || len(values) > 1 || len(values["status"]) > 1 || len(values) == 1 && !values.Has("status") || !emptyManagementBody(response, request) {
			writeManagementError(response, http.StatusBadRequest, "invalid_access_review_query")
			return "", false
		}
		status := values.Get("status")
		if status != "" && status != "open" && status != "completed" {
			writeManagementError(response, http.StatusBadRequest, "invalid_access_review_query")
			return "", false
		}
		if status == "" {
			return "", true
		}
		return url.Values{"status": {status}}.Encode(), true
	case "create":
		var value accessReviewCreateRequest
		if request.URL.RawQuery != "" || !validIdempotencyOnly(request) ||
			!decodeManagementJSON(response, request, 8<<10, "invalid_access_review_request", &value) || !validAccessReviewPeriod(value) {
			writeAccessPolicyErrorIfEmpty(response, "invalid_access_review_request")
			return "", false
		}
		return "", true
	case "decision":
		var value accessReviewDecisionRequest
		if request.URL.RawQuery != "" || !organizationUnitIdentifier.MatchString(itemID) || !validIdempotencyOnly(request) ||
			!decodeManagementJSON(response, request, 16<<10, "invalid_access_review_decision", &value) {
			writeAccessPolicyErrorIfEmpty(response, "invalid_access_review_decision")
			return "", false
		}
		value.IdempotencyKey = strings.TrimSpace(request.Header.Get("Idempotency-Key"))
		if !validAccessReviewDecision(value, request.Header) {
			writeManagementError(response, http.StatusBadRequest, "invalid_access_review_decision")
			return "", false
		}
		content, err := json.Marshal(value)
		if err != nil {
			writeManagementError(response, http.StatusInternalServerError, "access_review_request_failed")
			return "", false
		}
		request.Body = http.MaxBytesReader(response, io.NopCloser(bytes.NewReader(content)), int64(len(content)))
		request.ContentLength = int64(len(content))
		return "", true
	default:
		return "", false
	}
}

func validAccessReviewPeriod(value accessReviewCreateRequest) bool {
	start, startErr := time.Parse(time.RFC3339, value.PeriodStart)
	end, endErr := time.Parse(time.RFC3339, value.PeriodEnd)
	due, dueErr := time.Parse(time.RFC3339, value.DueAt)
	return startErr == nil && endErr == nil && dueErr == nil && start.Before(end) && !due.Before(end)
}

func validAccessReviewDecision(value accessReviewDecisionRequest, header http.Header) bool {
	reason := strings.TrimSpace(value.Reason)
	if value.ExpectedVersion < 1 || !boundedManagementPlainText(reason, 3, 2_000) || strings.TrimSpace(header.Get("X-Operation-Reason")) != reason {
		return false
	}
	switch value.Decision {
	case "keep", "revoke":
		if value.ReplacementRoleID != "" || value.ExpiresAt != "" {
			return false
		}
	case "reduce_scope":
		if !organizationUnitIdentifier.MatchString(value.ReplacementRoleID) || value.ExpiresAt != "" {
			return false
		}
	case "set_expiry":
		expiresAt, err := time.Parse(time.RFC3339, value.ExpiresAt)
		if err != nil || !expiresAt.After(time.Now().UTC()) || value.ReplacementRoleID != "" {
			return false
		}
	default:
		return false
	}
	return value.Decision == "keep" || strings.TrimSpace(header.Get("X-Operation-Confirmation")) == "confirmed"
}

func writeAccessPolicyErrorIfEmpty(response http.ResponseWriter, code string) {
	if response.Header().Get("Content-Type") == "" {
		writeManagementError(response, http.StatusBadRequest, code)
	}
}

type accessPolicyResponseCapture struct {
	header      http.Header
	status      int
	wroteHeader bool
	body        bytes.Buffer
	overflow    bool
}

func newAccessPolicyResponseCapture() *accessPolicyResponseCapture {
	return &accessPolicyResponseCapture{header: make(http.Header), status: http.StatusOK}
}

func (capture *accessPolicyResponseCapture) Header() http.Header { return capture.header }
func (capture *accessPolicyResponseCapture) WriteHeader(status int) {
	if capture.wroteHeader {
		return
	}
	capture.status = status
	capture.wroteHeader = true
}
func (capture *accessPolicyResponseCapture) Write(value []byte) (int, error) {
	if !capture.wroteHeader {
		capture.WriteHeader(http.StatusOK)
	}
	if capture.body.Len()+len(value) > 2<<20 {
		capture.overflow = true
		return len(value), nil
	}
	return capture.body.Write(value)
}

func serveProjectedAccessPolicyResponse(response http.ResponseWriter, request *http.Request, next http.Handler, kind string) {
	capture := newAccessPolicyResponseCapture()
	next.ServeHTTP(capture, request)
	if capture.overflow {
		writeManagementError(response, http.StatusBadGateway, "invalid_access_policy_response")
		return
	}
	response.Header().Set("Cache-Control", "no-store")
	response.Header().Set("Content-Type", "application/json")
	if capture.status < http.StatusOK || capture.status >= http.StatusMultipleChoices {
		writeAccessPolicyUpstreamError(response, capture.status, capture.body.Bytes())
		return
	}
	projected, err := projectAccessPolicyResponse(kind, capture.body.Bytes())
	if err != nil {
		writeManagementError(response, http.StatusBadGateway, "invalid_access_policy_response")
		return
	}
	response.WriteHeader(capture.status)
	_, _ = response.Write(projected)
}

func projectAccessPolicyResponse(kind string, content []byte) ([]byte, error) {
	var projected any
	switch kind {
	case "report":
		var value accessGovernanceProjection
		if err := json.Unmarshal(content, &value); err != nil || !validAccessGovernanceProjection(value) {
			return nil, errInvalidAccessPolicyResponse
		}
		projected = value
	case "reviews":
		var value accessReviewListProjection
		if err := json.Unmarshal(content, &value); err != nil || len(value.Items) > 1_000 || value.Total != len(value.Items) || !validAccessReviews(value.Items) {
			return nil, errInvalidAccessPolicyResponse
		}
		projected = value
	case "create":
		var value accessReviewProjection
		if err := json.Unmarshal(content, &value); err != nil || !validAccessReviews([]accessReviewProjection{value}) {
			return nil, errInvalidAccessPolicyResponse
		}
		projected = value
	case "decision":
		var value accessDecisionUpstream
		if err := json.Unmarshal(content, &value); err != nil || !validAccessReviewItem(value.Item) {
			return nil, errInvalidAccessPolicyResponse
		}
		projected = accessDecisionProjection{Item: value.Item, Replayed: value.Replayed}
	default:
		return nil, errInvalidAccessPolicyResponse
	}
	return json.Marshal(projected)
}

var errInvalidAccessPolicyResponse = &accessPolicyProjectionError{}

type accessPolicyProjectionError struct{}

func (*accessPolicyProjectionError) Error() string { return "invalid Access Policy response" }

func validAccessGovernanceProjection(value accessGovernanceProjection) bool {
	if len(value.OrphanPermissions) > 10_000 || len(value.RolesWithoutMembers) > 10_000 || len(value.ExpiredEntitlements) > 10_000 || len(value.UnboundAssignments) > 10_000 || len(value.AuthorizationDrift) > 10_000 {
		return false
	}
	for _, values := range [][]string{value.OrphanPermissions, value.RolesWithoutMembers, value.AuthorizationDrift} {
		for _, item := range values {
			if !boundedManagementPlainText(item, 1, 512) {
				return false
			}
		}
	}
	for _, items := range [][]accessAssignmentProjection{value.ExpiredEntitlements, value.UnboundAssignments} {
		for _, item := range items {
			if !organizationUnitIdentifier.MatchString(item.UserID) || !organizationUnitIdentifier.MatchString(item.RoleID) ||
				item.Status != "" && !boundedManagementPlainText(item.Status, 1, 64) ||
				item.ValidUntil != "" && !validRFC3339(item.ValidUntil) ||
				item.ExpiresAt != nil && !validRFC3339(*item.ExpiresAt) {
				return false
			}
		}
	}
	return true
}

func validAccessReviews(reviews []accessReviewProjection) bool {
	for _, review := range reviews {
		periodStart, startErr := time.Parse(time.RFC3339, review.PeriodStart)
		periodEnd, endErr := time.Parse(time.RFC3339, review.PeriodEnd)
		dueAt, dueErr := time.Parse(time.RFC3339, review.DueAt)
		if !organizationUnitIdentifier.MatchString(review.ReviewID) || (review.Status != "open" && review.Status != "completed") ||
			startErr != nil || endErr != nil || dueErr != nil || !periodStart.Before(periodEnd) || dueAt.Before(periodEnd) ||
			!validRFC3339(review.CreatedAt) || !validRFC3339(review.UpdatedAt) || len(review.Items) > 50_000 {
			return false
		}
		for _, item := range review.Items {
			if !validAccessReviewItem(item) || item.ReviewID != review.ReviewID {
				return false
			}
		}
	}
	return true
}

func validAccessReviewItem(item accessReviewItemProjection) bool {
	if !organizationUnitIdentifier.MatchString(item.ReviewItemID) || !organizationUnitIdentifier.MatchString(item.ReviewID) ||
		!organizationUnitIdentifier.MatchString(item.UserID) || !organizationUnitIdentifier.MatchString(item.RoleID) || !organizationUnitIdentifier.MatchString(item.RoleKey) ||
		(item.RiskLevel != "normal" && item.RiskLevel != "elevated" && item.RiskLevel != "privileged") ||
		(item.Priority != "low" && item.Priority != "medium" && item.Priority != "high" && item.Priority != "critical") ||
		(item.Status != "pending" && item.Status != "completed") || item.Version < 1 || len(item.PermissionStates) > 5_000 || len(item.PriorityReasons) > 64 {
		return false
	}
	for _, state := range item.PermissionStates {
		if !organizationUnitIdentifier.MatchString(state.PermissionKey) || !boundedManagementPlainText(state.State, 1, 64) ||
			state.DefinitionState != "" && !boundedManagementPlainText(state.DefinitionState, 1, 64) ||
			state.SourceOwner != "" && !boundedManagementPlainText(state.SourceOwner, 1, 128) {
			return false
		}
	}
	for _, reason := range item.PriorityReasons {
		if !boundedManagementPlainText(reason, 1, 256) {
			return false
		}
	}
	if item.LastUsedAt != "" && !validRFC3339(item.LastUsedAt) || item.DecidedAt != "" && !validRFC3339(item.DecidedAt) ||
		item.ExpiresAt != "" && !validRFC3339(item.ExpiresAt) || item.Reason != "" && !boundedManagementPlainText(item.Reason, 1, 2_000) {
		return false
	}
	if item.Status == "pending" {
		return item.Decision == "" && item.ReplacementRoleID == "" && item.ExpiresAt == "" && item.Reason == "" && item.DecidedAt == ""
	}
	if item.Reason == "" || item.DecidedAt == "" {
		return false
	}
	switch item.Decision {
	case "keep", "revoke":
		return item.ReplacementRoleID == "" && item.ExpiresAt == ""
	case "reduce_scope":
		return organizationUnitIdentifier.MatchString(item.ReplacementRoleID) && item.ExpiresAt == ""
	case "set_expiry":
		return item.ReplacementRoleID == "" && item.ExpiresAt != ""
	default:
		return false
	}
}

func validRFC3339(value string) bool {
	_, err := time.Parse(time.RFC3339, value)
	return err == nil
}

func writeAccessPolicyUpstreamError(response http.ResponseWriter, status int, content []byte) {
	var value struct {
		Code string `json:"code"`
	}
	if len(content) > 8<<10 || json.Unmarshal(content, &value) != nil || !boundedManagementPlainText(value.Code, 1, 128) {
		value.Code = "access_policy_request_failed"
	}
	response.WriteHeader(status)
	_ = json.NewEncoder(response).Encode(map[string]string{"code": value.Code})
}
