package resourcedelegation

import (
	"context"
	"net/http"

	identitysdk "github.com/domainry/domainry-identity-sdk"
	domain "github.com/domainry/praxis-identity/internal/domain/resourcedelegation"
)

type actionAssurance interface {
	Begin(context.Context, domain.ActionIntent, string) (domain.ActionChallenge, error)
	Verify(context.Context, domain.ActionIntent, string, string, string) (domain.ActionProof, error)
}

func (routes *ManagementRoutes) verifyAction(response http.ResponseWriter, request *http.Request, intent domain.ActionIntent, begin bool, state, code string) (domain.ActionProof, bool) {
	identity, authenticated := identitysdk.RequestIdentityFromContext(request.Context())
	if !authenticated || identity.Principal.Workload != nil || identity.AccessToken == "" {
		writeDomainError(response, domain.ErrForbidden)
		return domain.ActionProof{}, false
	}
	if begin {
		if state != "" || code != "" {
			writeDomainError(response, domain.ErrInvalid)
			return domain.ActionProof{}, false
		}
		challenge, err := routes.assurance.Begin(request.Context(), intent, identity.AccessToken)
		if err != nil {
			writeDomainError(response, err)
			return domain.ActionProof{}, false
		}
		writeJSON(response, http.StatusOK, struct {
			State     string `json:"state"`
			ExpiresAt int64  `json:"expires_at_ms"`
		}{challenge.State, challenge.ExpiresAt.UnixMilli()})
		return domain.ActionProof{}, false
	}
	proof, err := routes.assurance.Verify(request.Context(), intent, identity.AccessToken, state, code)
	if err != nil {
		routes.recordRequestRejection(request, "delegation_assurance_rejected")
		writeDomainError(response, err)
		return domain.ActionProof{}, false
	}
	return proof, true
}
