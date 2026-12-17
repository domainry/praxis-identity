package identitymodule

import (
	"context"
	"encoding/json"
	"net/http"
	"net/url"
)

// Check only active humans returned by the owner's scoped member search.
// No audit bodies or member identifiers leave this endpoint.
func InvitationProgress(members http.Handler, humans RoleHumanActors, evidence func(context.Context, string, []string) (bool, error)) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Cache-Control", "no-store")
		if r.Method != "GET" || r.URL.RawPath != "" || r.URL.RawQuery != "" || r.URL.Path != MemberManagementBasePath+"/invitation-progress" {
			writeNotFound(w, r)
			return
		}
		actor, ok := rolePublicationActor(w, r, humans)
		if !ok {
			return
		}
		seen := map[string]bool{}
		after := ""
		for {
			req := r.Clone(r.Context())
			req.URL.Path = MemberManagementBasePath
			req.URL.RawQuery = "status=active&limit=100"
			if after != "" {
				req.URL.RawQuery += "&after=" + url.QueryEscape(after)
			}
			cap := newManagementResponseCapture()
			members.ServeHTTP(cap, req)
			if cap.status == 403 || cap.status == 401 {
				writeManagementError(w, cap.status, "member_access_denied")
				return
			}
			var page struct {
				Items []struct {
					ID string `json:"user_id"`
				} `json:"items"`
				More *bool  `json:"has_next"`
				Next string `json:"next_id"`
			}
			if cap.status != 200 || cap.overflow || json.Unmarshal(cap.body.Bytes(), &page) != nil || page.More == nil || page.Items == nil || len(page.Items) > 100 {
				writeManagementError(w, 503, "member_query_unavailable")
				return
			}
			ids := make([]string, 0, len(page.Items))
			for _, member := range page.Items {
				if member.ID != "" {
					ids = append(ids, member.ID)
				}
			}
			found, err := evidence(r.Context(), actor.TenantID, ids)
			if err != nil {
				writeManagementError(w, 503, "invitation_read_unavailable")
				return
			}
			if found || !*page.More {
				w.Header().Set("Content-Type", "application/json")
				_ = json.NewEncoder(w).Encode(map[string]bool{"invited": found})
				return
			}
			if page.Next == "" || seen[page.Next] {
				writeManagementError(w, 503, "member_query_unavailable")
				return
			}
			seen[page.Next] = true
			after = page.Next
		}
	})
}
