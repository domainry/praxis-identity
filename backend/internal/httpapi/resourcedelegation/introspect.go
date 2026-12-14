package resourcedelegation

import (
	"context"
	"errors"
	"net/http"
	"strings"
	"time"

	"github.com/domainry/praxis-identity-sdk/delegatedaccess"
	domain "github.com/domainry/praxis-identity/internal/domain/resourcedelegation"
	service "github.com/domainry/praxis-identity/internal/domain/serviceidentity"
)

type CurrentAccessValidator interface {
	ValidateCurrentAccess(context.Context, domain.AccessClaims, time.Time) error
}

const IntrospectionPath = "/praxis/service/resource-delegations/introspect"

var introspectionGrant = service.Grant{Resource: "resource_delegation", Action: "introspect"}

type DelegatedTokenVerifier interface {
	Verify(string, delegatedaccess.Requirement, time.Time) (delegatedaccess.Principal, error)
}

type CurrentWorkloadGrantVerifier interface {
	VerifyCurrentWorkloadGrant(context.Context, string, string, string, string, string, []service.Grant, time.Time) error
}

type introspectionRequest struct {
	AccessToken string         `json:"access_token"`
	WorkspaceID string         `json:"workspace_id"`
	Purpose     domain.Purpose `json:"purpose"`
}

func NewIntrospectionRoutes(issuer string, services ExchangePrincipalVerifier, tokens DelegatedTokenVerifier, workloads CurrentWorkloadGrantVerifier, validator CurrentAccessValidator) (http.Handler, error) {
	if issuer == "" || services == nil || tokens == nil || workloads == nil || validator == nil {
		return nil, errors.New("delegation introspection requires Identity authority")
	}
	return http.HandlerFunc(func(response http.ResponseWriter, request *http.Request) {
		setExchangeSecurityHeaders(response)
		if request.Method != http.MethodPost || request.URL.Path != IntrospectionPath || request.URL.RawPath != "" || request.URL.RawQuery != "" ||
			request.ContentLength <= 0 || request.ContentLength > 20<<10 || len(request.TransferEncoding) != 0 ||
			exchangeHasAmbientIdentity(request) || !exactHeader(request.Header.Values("Accept"), "application/json") {
			writeError(response, http.StatusBadRequest, "invalid_request")
			return
		}
		now := time.Now().UTC()
		token, ok := serviceBearer(request)
		if !ok {
			writeError(response, http.StatusUnauthorized, "service_token_invalid")
			return
		}
		caller, err := services.VerifyServicePrincipal(token, issuer, exchangeAudience, introspectionGrant, now)
		if err != nil || caller.Validate(now) != nil || caller.Issuer != issuer || caller.Audience != exchangeAudience || caller.ApplicationKey != domain.ControlAudience ||
			len(caller.Grants) != 1 || caller.Grants[0] != introspectionGrant {
			writeError(response, http.StatusForbidden, "delegation_invalid")
			return
		}
		var input introspectionRequest
		if !decodeDelegationJSON(response, request, 20<<10, &input) || !domain.ValidIdentifier(input.WorkspaceID) || input.Purpose.Validate() != nil ||
			input.WorkspaceID != strings.TrimSpace(input.WorkspaceID) || string(input.Purpose) != strings.TrimSpace(string(input.Purpose)) {
			writeError(response, http.StatusBadRequest, "invalid_request")
			return
		}
		principal, err := tokens.Verify(input.AccessToken, delegatedaccess.Requirement{
			Audience: domain.ControlAudience, WorkspaceID: input.WorkspaceID, Resource: domain.RuntimeWorkspaceResource,
			Action: domain.OperateAction, Purpose: string(input.Purpose),
		}, now)
		input.AccessToken = ""
		if err != nil || principal.TenantID != caller.TenantID {
			writeError(response, http.StatusForbidden, "delegation_invalid")
			return
		}
		if err := workloads.VerifyCurrentWorkloadGrant(request.Context(), caller.TenantID, caller.ApplicationKey, caller.KeyID,
			caller.AuthorizationRevision, exchangeAudience, []service.Grant{introspectionGrant}, now); err != nil {
			writeIntrospectionError(response, err)
			return
		}
		if err := workloads.VerifyCurrentWorkloadGrant(request.Context(), principal.TenantID, principal.Actor.ApplicationKey, principal.Actor.CredentialID,
			principal.Actor.AuthorizationRevision, exchangeAudience, []service.Grant{exchangeGrant}, now); err != nil {
			writeIntrospectionError(response, err)
			return
		}
		err = validator.ValidateCurrentAccess(request.Context(), domain.AccessClaims{
			Issuer: principal.Issuer, TokenID: principal.TokenID, DelegationID: principal.DelegationID,
			DelegationAuthorizationRevision: principal.DelegationRevision, TenantID: principal.TenantID, UserID: principal.UserID,
			WorkspaceID: principal.WorkspaceID, Audience: principal.Audience, Resource: principal.Resource, Action: principal.Action,
			Purpose: domain.Purpose(principal.Purpose), SubjectAuthorizationRevision: principal.AuthorizationRevision,
			Actor: domain.AccessActor{ApplicationKey: principal.Actor.ApplicationKey, CredentialID: principal.Actor.CredentialID,
				AuthorizationRevision: principal.Actor.AuthorizationRevision}, IssuedAt: principal.IssuedAt, ExpiresAt: principal.ExpiresAt,
		}, now)
		if err != nil {
			writeIntrospectionError(response, err)
			return
		}
		response.WriteHeader(http.StatusNoContent)
	}), nil
}

func writeIntrospectionError(response http.ResponseWriter, err error) {
	if errors.Is(err, domain.ErrForbidden) || errors.Is(err, domain.ErrNotFound) || errors.Is(err, service.ErrForbidden) {
		writeError(response, http.StatusForbidden, "delegation_invalid")
		return
	}
	writeError(response, http.StatusServiceUnavailable, "introspection_unavailable")
}
