package composition

import (
	"crypto/hmac"
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"github.com/domainry/domainry-foundation/requestcontext"
	sdk "github.com/domainry/domainry-identity-sdk"
	scope "github.com/domainry/domainry-identity-sdk/application"
	"io"
	"net/http"
	"time"
)

// The internal workflow connector only projects the identifiers needed by
// Runtime's manager and role resolvers. No sessions or credentials cross it.
func workflowDirectory(projection sdk.Projection, key string) http.HandlerFunc {
	sign := func(parts ...[]byte) string {
		h := hmac.New(sha256.New, []byte(key))
		for _, p := range parts {
			h.Write(p)
		}
		return hex.EncodeToString(h.Sum(nil))
	}
	return func(w http.ResponseWriter, r *http.Request) {
		var q struct {
			Tenant, Nonce string
			At            int64
		}
		raw, err := io.ReadAll(http.MaxBytesReader(w, r.Body, 4096))
		now := time.Now().Unix()
		if r.Method != "POST" || len(key) < 64 || err != nil || !hmac.Equal([]byte(sign(raw)), []byte(r.Header.Get("X-Workflow-MAC"))) || json.Unmarshal(raw, &q) != nil || len(q.Nonce) != 32 || q.Tenant == "" || q.At < now-60 || q.At > now+60 {
			w.WriteHeader(403)
			return
		}
		ctx := scope.WithScope(requestcontext.WithTenantID(r.Context(), q.Tenant), sdk.ApplicationScope{TenantID: sdk.TenantID(q.Tenant), ApplicationKey: identityApplicationKey})
		users, e := projection.ListUsers(ctx, sdk.ProjectionQuery{})
		if e != nil {
			w.WriteHeader(503)
			return
		}
		roles, e := projection.ListRoles(ctx, sdk.ProjectionQuery{})
		if e != nil {
			w.WriteHeader(503)
			return
		}
		links, e := projection.ListUserRoleAssignments(ctx, sdk.UserRoleAssignmentQuery{})
		if e != nil {
			w.WriteHeader(503)
			return
		}
		type user struct{ ID, Name, Manager string }
		type role struct{ ID, Key string }
		type link struct{ User, Role string }
		var out struct {
			Users       []user
			Roles       []role
			Assignments []link
		}
		for _, u := range users {
			if u.Status == sdk.UserStatusActive {
				out.Users = append(out.Users, user{u.UserID, u.Name, u.ManagerUserID})
			}
		}
		for _, v := range roles {
			out.Roles = append(out.Roles, role{v.RoleID, v.Key})
		}
		for _, v := range links {
			out.Assignments = append(out.Assignments, link{v.UserID, v.RoleID})
		}
		body, _ := json.Marshal(out)
		w.Header().Set("Cache-Control", "no-store")
		w.Header().Set("Content-Type", "application/json")
		w.Header().Set("X-Workflow-MAC", sign([]byte(q.Nonce), body))
		w.Write(body)
	}
}
