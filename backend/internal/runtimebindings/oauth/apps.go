package oauth

import (
	"context"
	"crypto/sha256"
	"database/sql"
	"encoding/hex"
	"encoding/json"
	"errors"
	"time"

	app "github.com/domainry/praxis-identity/internal/domain/oauthapp"
)

func (s *Store) prepareApps(ctx context.Context, r Registrar) error {
	queries := []string{
		`CREATE TABLE IF NOT EXISTS praxis_identity_oauth_apps (
 client_id text PRIMARY KEY, tenant text NOT NULL, config text NOT NULL, secret_digest text NOT NULL, revision bigint NOT NULL, enabled boolean NOT NULL)`,
		`CREATE INDEX IF NOT EXISTS praxis_oauth_app_tenant ON praxis_identity_oauth_apps(tenant,client_id)`,
		`CREATE TABLE IF NOT EXISTS praxis_identity_oauth_events (tenant text NOT NULL, client_id text NOT NULL, actor text NOT NULL, action text NOT NULL, at_ms bigint NOT NULL)`,
		`CREATE INDEX IF NOT EXISTS praxis_oauth_event_index ON praxis_identity_oauth_events(tenant,client_id,at_ms DESC)`,
	}
	raw, _ := json.Marshal(queries)
	sum := sha256.Sum256(raw)
	return r.ApplyOwnedMigration(ctx, "praxis_identity_oauth_apps", 1, "registry", hex.EncodeToString(sum[:]), func(ctx context.Context) error {
		for _, q := range queries {
			if _, err := s.db.ExecContext(ctx, q); err != nil {
				return err
			}
		}
		return nil
	})
}

const selectApps = `SELECT client_id,tenant,config,secret_digest,revision,enabled FROM praxis_identity_oauth_apps `

func scanApp(row interface{ Scan(...any) error }) (app.Application, error) {
	var a app.Application
	var raw string
	if err := row.Scan(&a.ID, &a.Tenant, &raw, &a.Digest, &a.Revision, &a.Enabled); err != nil {
		return a, err
	}
	err := json.Unmarshal([]byte(raw), &a.Settings)
	return a, err
}
func (s *Store) Find(ctx context.Context, id string) (app.Application, bool, error) {
	a, err := scanApp(s.db.QueryRowContext(ctx, selectApps+"WHERE client_id=$1", id))
	if errors.Is(err, sql.ErrNoRows) {
		return a, false, nil
	}
	return a, err == nil, err
}
func (s *Store) List(ctx context.Context, tenant string) ([]app.Application, error) {
	rows, err := s.db.QueryContext(ctx, selectApps+"WHERE tenant=$1 ORDER BY client_id", tenant)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	out := []app.Application{}
	for rows.Next() {
		a, err := scanApp(rows)
		if err != nil {
			return nil, err
		}
		out = append(out, a)
	}
	return out, rows.Err()
}
func record(ctx context.Context, tx *sql.Tx, tenant string, e app.Event) error {
	_, err := tx.ExecContext(ctx, `INSERT INTO praxis_identity_oauth_events(tenant,client_id,actor,action,at_ms) VALUES($1,$2,$3,$4,$5)`, tenant, e.Client, e.Actor, e.Action, time.Now().UnixMilli())
	return err
}
func (s *Store) Change(ctx context.Context, a app.Application, actor, action string) error {
	tx, err := s.db.BeginTx(ctx, nil)
	if err != nil {
		return err
	}
	defer tx.Rollback()
	raw, err := json.Marshal(a.Settings)
	if err != nil {
		return err
	}
	var res sql.Result
	switch action {
	case "create":
		res, err = tx.ExecContext(ctx, `INSERT INTO praxis_identity_oauth_apps(client_id,tenant,config,secret_digest,revision,enabled) VALUES($1,$2,$3,$4,1,true)`, a.ID, a.Tenant, string(raw), a.Digest)
	case "delete":
		res, err = tx.ExecContext(ctx, `DELETE FROM praxis_identity_oauth_apps WHERE tenant=$1 AND client_id=$2 AND revision=$3`, a.Tenant, a.ID, a.Revision)
	default:
		res, err = tx.ExecContext(ctx, `UPDATE praxis_identity_oauth_apps SET config=$4,secret_digest=$5,enabled=$6,revision=revision+1 WHERE tenant=$1 AND client_id=$2 AND revision=$3`, a.Tenant, a.ID, a.Revision, string(raw), a.Digest, a.Enabled)
	}
	if err != nil {
		return err
	}
	n, err := res.RowsAffected()
	if err != nil {
		return err
	}
	if n != 1 {
		return app.ErrConflict
	}
	if err = record(ctx, tx, a.Tenant, app.Event{Client: a.ID, Actor: actor, Action: action}); err != nil {
		return err
	}
	return tx.Commit()
}
func (s *Store) Events(ctx context.Context, tenant, id string) ([]app.Event, error) {
	rows, err := s.db.QueryContext(ctx, `SELECT actor,action,at_ms FROM praxis_identity_oauth_events WHERE tenant=$1 AND client_id=$2 ORDER BY at_ms DESC LIMIT 100`, tenant, id)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	out := []app.Event{}
	for rows.Next() {
		e := app.Event{Client: id}
		var ms int64
		if err := rows.Scan(&e.Actor, &e.Action, &ms); err != nil {
			return nil, err
		}
		e.At = time.UnixMilli(ms).UTC()
		out = append(out, e)
	}
	return out, rows.Err()
}

// Consume exactly one browser request and record its decision atomically.
func (s *Store) Decide(ctx context.Context, tenant string, e app.Event, old, next string, data []byte) (bool, error) {
	tx, err := s.db.BeginTx(ctx, nil)
	if err != nil {
		return false, err
	}
	defer tx.Rollback()
	var res sql.Result
	if e.Action == "deny" {
		res, err = tx.ExecContext(ctx, `DELETE FROM praxis_identity_oauth_grants WHERE digest=$1 AND stage='request' AND expires_at>clock_timestamp()`, old)
	} else {
		res, err = tx.ExecContext(ctx, `UPDATE praxis_identity_oauth_grants SET digest=$2,payload=$3,stage='code',expires_at=clock_timestamp()+interval '1 minute' WHERE digest=$1 AND stage='request' AND expires_at>clock_timestamp()`, old, next, data)
	}
	if err != nil {
		return false, err
	}
	n, err := res.RowsAffected()
	if err != nil || n != 1 {
		return false, err
	}
	if err = record(ctx, tx, tenant, e); err != nil {
		return false, err
	}
	return true, tx.Commit()
}
