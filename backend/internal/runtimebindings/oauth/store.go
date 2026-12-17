// Package oauth persists the three stages of an OAuth login in Identity's PostgreSQL pool.
package oauth

import (
	"context"
	"crypto/sha256"
	"database/sql"
	"encoding/hex"
	"errors"
	"log"
	"time"
)

type Registrar interface {
	ApplyOwnedMigration(context.Context, string, uint, string, string, func(context.Context) error) error
}

type Store struct{ db *sql.DB }

const tableDDL = `CREATE TABLE IF NOT EXISTS praxis_identity_oauth_grants (
 digest text PRIMARY KEY CHECK (length(digest) = 43),
 stage text NOT NULL CHECK (stage IN ('request','code','access')),
 payload bytea NOT NULL,
 expires_at timestamptz NOT NULL
)`
const indexDDL = `CREATE INDEX IF NOT EXISTS praxis_identity_oauth_expiry ON praxis_identity_oauth_grants (expires_at)`

func New(db *sql.DB) *Store { return &Store{db: db} }

func (s *Store) Prepare(ctx context.Context, r Registrar) error {
	if err := s.prepareApps(ctx, r); err != nil {
		return err
	}
	checksum := sha256.Sum256([]byte(tableDDL + "\x00" + indexDDL))
	return r.ApplyOwnedMigration(ctx, "praxis_identity_oauth", 1, "grants", hex.EncodeToString(checksum[:]), func(ctx context.Context) error {
		for _, q := range []string{tableDDL, indexDDL} {
			if _, err := s.db.ExecContext(ctx, q); err != nil {
				return err
			}
		}
		return nil
	})
}

func (s *Store) Create(ctx context.Context, digest string, payload []byte) error {
	tx, err := s.db.BeginTx(ctx, &sql.TxOptions{Isolation: sql.LevelReadCommitted})
	if err != nil {
		return err
	}
	defer tx.Rollback()
	// Serialize admission only. The previous 4096 grant limit is shared across replicas.
	if _, err = tx.ExecContext(ctx, `SELECT pg_advisory_xact_lock(hashtext(current_schema()),hashtext('praxis_identity_oauth_grants'))`); err != nil {
		return err
	}
	res, err := tx.ExecContext(ctx, `INSERT INTO praxis_identity_oauth_grants(digest,stage,payload,expires_at)
 SELECT $1,'request',$2,statement_timestamp()+interval '5 minutes'
 WHERE (SELECT count(*) FROM praxis_identity_oauth_grants WHERE expires_at>statement_timestamp())<4096`, digest, payload)
	if err != nil {
		return err
	}
	n, err := res.RowsAffected()
	if err != nil {
		return err
	}
	if n != 1 {
		return errors.New("OAuth grant capacity reached")
	}
	return tx.Commit()
}

func (s *Store) Read(ctx context.Context, stage, digest string) ([]byte, error) {
	var payload []byte
	err := s.db.QueryRowContext(ctx, `SELECT payload FROM praxis_identity_oauth_grants
 WHERE digest=$1 AND stage=$2 AND expires_at>statement_timestamp()`, digest, stage).Scan(&payload)
	if errors.Is(err, sql.ErrNoRows) {
		return nil, nil
	}
	return payload, err
}

// Redeem consumes the code exactly once across replicas.
func (s *Store) Redeem(ctx context.Context, oldDigest, newDigest string, payload []byte) (bool, error) {
	res, err := s.db.ExecContext(ctx, `UPDATE praxis_identity_oauth_grants
 SET digest=$2,payload=$3,stage='access',expires_at=clock_timestamp()+interval '2 minutes'
 WHERE digest=$1 AND stage='code' AND expires_at>clock_timestamp()`, oldDigest, newDigest, payload)
	if err != nil {
		return false, err
	}
	n, err := res.RowsAffected()
	return n == 1, err
}

func (s *Store) Purge(ctx context.Context) error {
	_, err := s.db.ExecContext(ctx, `DELETE FROM praxis_identity_oauth_grants WHERE digest IN (
 SELECT digest FROM praxis_identity_oauth_grants WHERE expires_at<=statement_timestamp()
 ORDER BY expires_at LIMIT 4096 FOR UPDATE SKIP LOCKED)`)
	return err
}

func (s *Store) Cleanup(ctx context.Context) {
	ticker := time.NewTicker(time.Minute)
	defer ticker.Stop()
	for {
		if err := s.Purge(ctx); err != nil && ctx.Err() == nil {
			log.Print("OAuth expired grant cleanup failed")
		}
		select {
		case <-ctx.Done():
			return
		case <-ticker.C:
		}
	}
}
