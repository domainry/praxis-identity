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

type ManagementRateLimitRequest struct {
	TenantID        string
	UserID          string
	EndpointPolicy  string
	Scope           string
	MaximumRequests int64
	WindowSeconds   int64
}

func (request ManagementRateLimitRequest) Validate() error {
	if !ValidIdentity(request.TenantID) || !ValidIdentity(request.UserID) || !ValidIdentity(request.EndpointPolicy) ||
		request.Scope != ManagementRateLimitScopeTenantUserEndpoint ||
		request.MaximumRequests < 1 || request.MaximumRequests > MaximumManagementRateLimitRequests ||
		request.WindowSeconds < 1 || request.WindowSeconds > MaximumManagementRateLimitWindowSeconds {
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
	Method                string
	Reason                string
	OriginDigest          string
	OccurredAt            time.Time
}

func (event ManagementSecurityEvent) Validate() error {
	event.EventID = strings.TrimSpace(event.EventID)
	event.TenantID = strings.TrimSpace(event.TenantID)
	event.UserID = strings.TrimSpace(event.UserID)
	event.AuthorizationRevision = strings.TrimSpace(event.AuthorizationRevision)
	event.EndpointPolicy = strings.TrimSpace(event.EndpointPolicy)
	event.Method = strings.TrimSpace(event.Method)
	event.Reason = strings.TrimSpace(event.Reason)
	event.OriginDigest = strings.TrimSpace(event.OriginDigest)
	if !managementSecurityHexPattern.MatchString(event.EventID) || !ValidIdentity(event.EndpointPolicy) ||
		!validManagementSecurityMethod(event.Method) || !managementSecurityReasonPattern.MatchString(event.Reason) ||
		event.OriginDigest != "" && !managementSecurityHexPattern.MatchString(event.OriginDigest) || event.OccurredAt.IsZero() {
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

func validManagementSecurityMethod(value string) bool {
	switch value {
	case "GET", "POST", "HEAD", "PUT", "PATCH", "DELETE", "OPTIONS":
		return true
	default:
		return false
	}
}
