package resourcedelegation

import (
	"context"
	"encoding/json"
	"net/http"
	"time"

	domain "github.com/domainry/praxis-identity/internal/domain/resourcedelegation"
	service "github.com/domainry/praxis-identity/internal/domain/serviceidentity"
)

const ProjectMemberPath = "/praxis/service/projects/member"

type ProjectMemberLookup func(context.Context, string, string) (string, bool, error)

// Resolve only the direct department of one active employee. Tenant comes
// from the workload grant, never from the calling browser.
func ProjectMember(issuer string, services ExchangePrincipalVerifier, workloads CurrentWorkloadGrantVerifier, lookup ProjectMemberLookup) http.Handler {
	grant := service.Grant{Resource: "project_membership", Action: "resolve"}
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		setExchangeSecurityHeaders(w)
		if r.Method != "POST" || r.URL.Path != ProjectMemberPath || r.URL.RawPath != "" || r.URL.RawQuery != "" || r.ContentLength <= 0 || r.ContentLength > 1024 || len(r.TransferEncoding) > 0 || exchangeHasAmbientIdentity(r) || !exactHeader(r.Header.Values("Accept"), "application/json") {
			writeError(w, 400, "invalid_request")
			return
		}
		token, ok := serviceBearer(r)
		if !ok {
			writeError(w, 401, "service_token_invalid")
			return
		}
		now := time.Now().UTC()
		c, err := services.VerifyServicePrincipal(token, issuer, exchangeAudience, grant, now)
		if err != nil || c.Validate(now) != nil || c.Issuer != issuer || c.Audience != exchangeAudience || c.ApplicationKey != domain.ControlAudience || len(c.Grants) != 1 || c.Grants[0] != grant || workloads.VerifyCurrentWorkloadGrant(r.Context(), c.TenantID, c.ApplicationKey, c.KeyID, c.AuthorizationRevision, exchangeAudience, []service.Grant{grant}, now) != nil {
			writeError(w, 403, "forbidden")
			return
		}
		var in struct {
			User string `json:"user_id"`
		}
		if !decodeDelegationJSON(w, r, 1024, &in) || !domain.ValidIdentifier(in.User) {
			writeError(w, 400, "invalid_request")
			return
		}
		org, active, e := lookup(r.Context(), c.TenantID, in.User)
		if e != nil {
			writeError(w, 503, "directory_unavailable")
			return
		}
		if !active {
			writeError(w, 403, "member_inactive")
			return
		}
		w.Header().Set("Content-Type", "application/json")
		json.NewEncoder(w).Encode(map[string]string{"department": org})
	})
}
