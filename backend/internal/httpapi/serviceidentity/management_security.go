package serviceidentity

import (
	"context"
	"crypto/rand"
	"crypto/sha256"
	"encoding/hex"
	"net/http"
	"time"

	identitysdk "github.com/domainry/domainry-identity-sdk"
	identityhttpmiddleware "github.com/domainry/domainry-identity-sdk/httpmiddleware"
	domain "github.com/domainry/praxis-identity/internal/domain/serviceidentity"
	"github.com/domainry/praxis-protocol/go/v9/managementhttp"
)

type ManagementSecurityAuditor interface {
	RecordManagementSecurityEvent(context.Context, domain.ManagementSecurityEvent) error
}

func managementPrincipalFacts(ctx context.Context) managementhttp.PrincipalFacts {
	principal, ok := identitysdk.PrincipalFromContext(ctx)
	if !ok {
		return managementhttp.PrincipalFacts{}
	}
	return managementhttp.PrincipalFacts{
		TenantID: principal.TenantID, UserID: principal.UserID, AuthorizationRevision: principal.AuthorizationRevision,
	}
}

func (routes *ManagementRoutes) observeTransportRejection(event managementhttp.RejectionEvent) {
	method, err := domain.ParseManagementMethod(string(event.Method))
	if err != nil {
		return
	}
	recordManagementSecurityEvent(context.Background(), routes.operations, routes.now, domain.ManagementSecurityEvent{
		TenantID: event.Principal.TenantID, UserID: event.Principal.UserID,
		AuthorizationRevision: event.Principal.AuthorizationRevision,
		EndpointPolicy:        event.PolicyID, Method: method, Reason: event.Reason,
		OriginDigest: event.OriginDigest, OccurredAt: routes.now(),
	})
}

func (routes *ManagementRoutes) recordRequestRejection(request *http.Request, reason string) {
	if request == nil {
		return
	}
	recordManagementSecurityEvent(
		context.WithoutCancel(request.Context()), routes.operations, routes.now,
		managementSecurityEventFromRequest(request, reason, routes.now()),
	)
}

func ManagementIdentityErrorWriter(
	auditor ManagementSecurityAuditor,
	now func() time.Time,
) identityhttpmiddleware.ErrorWriter {
	return func(response http.ResponseWriter, request *http.Request, status int, code string) {
		reason := "authentication_failed"
		publicCode := "auth.token_required"
		switch code {
		case "auth.permission_denied":
			status, publicCode, reason = http.StatusForbidden, code, "authorization_denied"
		case "auth.password_change_required":
			status, publicCode, reason = http.StatusForbidden, code, "password_change_required"
		case "identity.reauthorization_unavailable", "identity.reauthorization_failed":
			status, publicCode, reason = http.StatusServiceUnavailable, "identity_unavailable", "reauthorization_unavailable"
		default:
			if status == http.StatusForbidden {
				publicCode, reason = code, "authorization_denied"
			} else if status >= http.StatusInternalServerError {
				status, publicCode, reason = http.StatusServiceUnavailable, "identity_unavailable", "authentication_unavailable"
			}
		}
		if request != nil && auditor != nil && now != nil {
			recordManagementSecurityEvent(
				context.WithoutCancel(request.Context()), auditor, now,
				managementSecurityEventFromRequest(request, reason, now().UTC()),
			)
		}
		if status == http.StatusUnauthorized {
			response.Header().Set("WWW-Authenticate", "Bearer")
		}
		writeError(response, status, publicCode)
	}
}

func managementSecurityEventFromRequest(request *http.Request, reason string, occurredAt time.Time) domain.ManagementSecurityEvent {
	policy, _ := managementhttp.PolicyFromContext(request.Context())
	method, _ := domain.ParseManagementMethod(request.Method)
	event := domain.ManagementSecurityEvent{
		EndpointPolicy: policy.ID, Method: method, Reason: reason, OccurredAt: occurredAt,
	}
	if origins := request.Header.Values("Origin"); len(origins) == 1 {
		digest := sha256.Sum256([]byte(origins[0]))
		event.OriginDigest = hex.EncodeToString(digest[:])
	}
	if principal, ok := identitysdk.PrincipalFromContext(request.Context()); ok {
		event.TenantID, event.UserID = principal.TenantID, principal.UserID
		event.AuthorizationRevision = principal.AuthorizationRevision
	}
	return event
}

func recordManagementSecurityEvent(
	ctx context.Context,
	auditor ManagementSecurityAuditor,
	now func() time.Time,
	event domain.ManagementSecurityEvent,
) {
	if auditor == nil || now == nil {
		return
	}
	random := make([]byte, 32)
	if _, err := rand.Read(random); err != nil {
		return
	}
	event.EventID = hex.EncodeToString(random)
	event.OccurredAt = event.OccurredAt.UTC()
	if event.Validate() != nil {
		return
	}
	auditContext, cancel := context.WithTimeout(ctx, 500*time.Millisecond)
	defer cancel()
	_ = auditor.RecordManagementSecurityEvent(auditContext, event)
}
