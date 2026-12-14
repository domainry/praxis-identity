package serviceidentity

import (
	"regexp"
	"strings"
	"time"
)

var managementSecurityHexPattern = regexp.MustCompile(`^[0-9a-f]{64}$`)
var managementSecurityReasonPattern = regexp.MustCompile(`^[a-z][a-z0-9._:-]{0,127}$`)
var managementAuthorizationRevisionPattern = regexp.MustCompile(`^[A-Za-z0-9][A-Za-z0-9._:-]{0,255}$`)

const (
	ManagementRateLimitScopeTenantUserEndpoint = "tenant_user_endpoint"
	MaximumManagementRateLimitRequests         = 10_000
	MaximumManagementRateLimitWindowSeconds    = 3_600
)

type ManagementMethod string

const (
	ManagementMethodGet     ManagementMethod = "GET"
	ManagementMethodPost    ManagementMethod = "POST"
	ManagementMethodHead    ManagementMethod = "HEAD"
	ManagementMethodPut     ManagementMethod = "PUT"
	ManagementMethodPatch   ManagementMethod = "PATCH"
	ManagementMethodDelete  ManagementMethod = "DELETE"
	ManagementMethodOptions ManagementMethod = "OPTIONS"
)

func ParseManagementMethod(value string) (ManagementMethod, error) {
	if value != strings.TrimSpace(value) {
		return "", ErrInvalid
	}
	method := ManagementMethod(value)
	if method.Validate() != nil {
		return "", ErrInvalid
	}
	return method, nil
}

func (method ManagementMethod) Validate() error {
	switch method {
	case ManagementMethodGet, ManagementMethodPost, ManagementMethodHead, ManagementMethodPut,
		ManagementMethodPatch, ManagementMethodDelete, ManagementMethodOptions:
		return nil
	default:
		return ErrInvalid
	}
}

type ManagementRateLimitRequest struct {
	TenantID        string
	UserID          string
	EndpointPolicy  string
	Scope           string
	MaximumRequests int64
	WindowSeconds   int64
}

func (request ManagementRateLimitRequest) HasValidTarget() bool {
	return ValidIdentity(request.TenantID) &&
		ValidIdentity(request.UserID) &&
		ValidIdentity(request.EndpointPolicy)
}

func (request ManagementRateLimitRequest) HasValidQuota() bool {
	return request.MaximumRequests >= 1 && request.MaximumRequests <= MaximumManagementRateLimitRequests
}

func (request ManagementRateLimitRequest) HasValidWindow() bool {
	return request.WindowSeconds >= 1 && request.WindowSeconds <= MaximumManagementRateLimitWindowSeconds
}

func (request ManagementRateLimitRequest) Validate() error {
	if !request.HasValidTarget() ||
		request.Scope != ManagementRateLimitScopeTenantUserEndpoint ||
		!request.HasValidQuota() ||
		!request.HasValidWindow() {
		return ErrInvalid
	}
	return nil
}

type ManagementRateLimitDecision struct {
	Allowed    bool
	RetryAfter time.Duration
}

func (decision ManagementRateLimitDecision) Validate() error {
	if decision.Allowed {
		if decision.RetryAfter != 0 {
			return ErrInvalid
		}
		return nil
	}
	if decision.RetryAfter <= 0 || decision.RetryAfter > time.Hour {
		return ErrInvalid
	}
	return nil
}

type ManagementSecurityEvent struct {
	EventID               string
	TenantID              string
	UserID                string
	AuthorizationRevision string
	EndpointPolicy        string
	Method                ManagementMethod
	Reason                string
	OriginDigest          string
	OccurredAt            time.Time
}

func (event ManagementSecurityEvent) HasCanonicalPrincipalFields() bool {
	return canonicalManagementSecurityText(event.TenantID) &&
		canonicalManagementSecurityText(event.UserID) &&
		canonicalManagementSecurityText(event.AuthorizationRevision)
}

func (event ManagementSecurityEvent) HasCanonicalEventFields() bool {
	return canonicalManagementSecurityText(event.EventID) &&
		canonicalManagementSecurityText(event.EndpointPolicy) &&
		canonicalManagementSecurityText(event.Reason)
}

func (event ManagementSecurityEvent) HasValidEnvelope() bool {
	return managementSecurityHexPattern.MatchString(event.EventID) &&
		ValidIdentity(event.EndpointPolicy) &&
		managementSecurityReasonPattern.MatchString(event.Reason)
}

func (event ManagementSecurityEvent) HasValidOriginDigest() bool {
	return canonicalManagementSecurityText(event.OriginDigest) &&
		(event.OriginDigest == "" || managementSecurityHexPattern.MatchString(event.OriginDigest))
}

func (event ManagementSecurityEvent) Validate() error {
	if !event.HasCanonicalPrincipalFields() || !event.HasCanonicalEventFields() ||
		!event.HasValidEnvelope() || !event.HasValidOriginDigest() ||
		event.Method.Validate() != nil || event.OccurredAt.IsZero() {
		return ErrInvalid
	}
	if event.TenantID == "" {
		if event.UserID != "" || event.AuthorizationRevision != "" {
			return ErrInvalid
		}
		return nil
	}
	if !ValidIdentity(event.TenantID) || !ValidIdentity(event.UserID) ||
		!managementAuthorizationRevisionPattern.MatchString(event.AuthorizationRevision) {
		return ErrInvalid
	}
	return nil
}

func canonicalManagementSecurityText(value string) bool {
	return value == strings.TrimSpace(value)
}
