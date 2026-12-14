package accountsecurity

import (
	"context"
	"crypto/rand"
	"crypto/sha256"
	"encoding/hex"
	"net/http"
	"time"

	identitysdk "github.com/domainry/domainry-identity-sdk"
	domainservice "github.com/domainry/praxis-identity/internal/domain/serviceidentity"
	"github.com/domainry/praxis-protocol/go/v9/managementhttp"
)

func managementPrincipalFacts(ctx context.Context) managementhttp.PrincipalFacts {
	principal, ok := identitysdk.PrincipalFromContext(ctx)
	if !ok {
		return managementhttp.PrincipalFacts{}
	}
	return managementhttp.PrincipalFacts{
		TenantID: principal.TenantID, UserID: principal.UserID, AuthorizationRevision: principal.AuthorizationRevision,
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

func (routes *ManagementRoutes) observeTransportRejection(event managementhttp.RejectionEvent) {
	method, err := domainservice.ParseManagementMethod(string(event.Method))
	if err != nil {
		return
	}
	routes.recordSecurityEvent(context.Background(), domainservice.ManagementSecurityEvent{
		TenantID: event.Principal.TenantID, UserID: event.Principal.UserID,
		AuthorizationRevision: event.Principal.AuthorizationRevision,
		EndpointPolicy:        event.PolicyID, Method: method, Reason: event.Reason,
		OriginDigest: event.OriginDigest, OccurredAt: routes.operations.Now().UTC(),
	})
}

func (routes *ManagementRoutes) recordRequestRejection(request *http.Request, reason string) {
	if request == nil {
		return
	}
	policy, _ := managementhttp.PolicyFromContext(request.Context())
	method, err := domainservice.ParseManagementMethod(request.Method)
	if err != nil {
		return
	}
	event := domainservice.ManagementSecurityEvent{
		EndpointPolicy: policy.ID, Method: method, Reason: reason, OccurredAt: routes.operations.Now().UTC(),
	}
	if origins := request.Header.Values("Origin"); len(origins) == 1 {
		digest := sha256.Sum256([]byte(origins[0]))
		event.OriginDigest = hex.EncodeToString(digest[:])
	}
	if principal, ok := identitysdk.PrincipalFromContext(request.Context()); ok {
		event.TenantID, event.UserID = principal.TenantID, principal.UserID
		event.AuthorizationRevision = principal.AuthorizationRevision
	}
	routes.recordSecurityEvent(context.WithoutCancel(request.Context()), event)
}

func (routes *ManagementRoutes) recordSecurityEvent(ctx context.Context, event domainservice.ManagementSecurityEvent) {
	random := make([]byte, 32)
	if _, err := rand.Read(random); err != nil {
		return
	}
	event.EventID = hex.EncodeToString(random)
	if event.Validate() != nil {
		return
	}
	auditContext, cancel := context.WithTimeout(ctx, 500*time.Millisecond)
	defer cancel()
	_ = routes.security.RecordManagementSecurityEvent(auditContext, event)
}
