package serviceidentity

import (
	"context"

	domain "github.com/domainry/praxis-identity/internal/domain/serviceidentity"
)

type ManagementSecurityAuditCapabilities interface {
	RecordManagementSecurityEvent(context.Context, domain.ManagementSecurityEvent) error
}

type ManagementRateLimitCapabilities interface {
	AllowManagementRequest(context.Context, domain.ManagementRateLimitRequest) (domain.ManagementRateLimitDecision, error)
}
