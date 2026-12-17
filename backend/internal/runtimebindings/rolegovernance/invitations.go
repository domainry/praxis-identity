package rolegovernance

import (
	"context"
	"database/sql"
	"encoding/json"

	"github.com/domainry/domainry-orm/query"
)

func InvitationEvidence(db *sql.DB, renderer query.Renderer) func(context.Context, string, []string) (bool, error) {
	return func(ctx context.Context, tenant string, users []string) (bool, error) {
		if len(users) == 0 {
			return false, nil
		}
		ids := make([]query.Predicate, 0, len(users))
		for _, id := range users {
			ids = append(ids, query.Equal("record_id", id))
		}
		stmt, args, err := query.NewTenantSelectBuilder(renderer, "_audit_events", tenant).Columns("event", "metadata_json").Where(query.And(
			query.Equal("object_key", "identity_user"), query.Or(ids...), query.Or(query.Equal("event", "identity_user_invitation_delivery_finished"), query.Equal("event", "identity_user_invitation_resent")))).Build()
		if err != nil {
			return false, err
		}
		rows, err := db.QueryContext(ctx, stmt, args...)
		if err != nil {
			return false, err
		}
		defer rows.Close()
		for rows.Next() {
			var name string
			var raw []byte
			if err := rows.Scan(&name, &raw); err != nil {
				return false, err
			}
			if name == "identity_user_invitation_resent" {
				return true, nil
			}
			var receipt struct {
				Status string `json:"delivery_status"`
			}
			if err := json.Unmarshal(raw, &receipt); err != nil {
				return false, err
			}
			if receipt.Status == "sent" {
				return true, nil
			}
		}
		return false, rows.Err()
	}
}
