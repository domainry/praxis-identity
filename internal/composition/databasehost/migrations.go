package databasehost

import (
	"context"
	"crypto/sha256"
	"database/sql"
	"encoding/hex"
	"errors"
	"fmt"
	"regexp"
	"strings"
	"sync"
	"time"

	ormdriver "github.com/domainry/domainry-orm/driver"
	ormmigration "github.com/domainry/domainry-orm/migration"
	"github.com/domainry/domainry-orm/query"
	"github.com/domainry/domainry-orm/schema"
)

const migrationLedgerTable = "_schema_migrations"

var migrationIdentityPattern = regexp.MustCompile(`^[a-z][a-z0-9_-]*(?:/[a-z][a-z0-9_-]*)?$`)

type MigrationCoordinator struct {
	host *Host
	mu   sync.Mutex
}

func NewMigrationCoordinator(host *Host) (*MigrationCoordinator, error) {
	if host == nil || host.database == nil || host.profile == nil {
		return nil, errors.New("migration coordinator requires a database host")
	}
	return &MigrationCoordinator{host: host}, nil
}

func (coordinator *MigrationCoordinator) Driver() string {
	if coordinator == nil || coordinator.host == nil {
		return ""
	}
	return coordinator.host.driver
}

func (coordinator *MigrationCoordinator) Schema() string {
	if coordinator == nil || coordinator.host == nil {
		return ""
	}
	return coordinator.host.schema
}

func (coordinator *MigrationCoordinator) ApplyOwnedMigrations(ctx context.Context, owner string, migrations []ormmigration.Migration) error {
	owner = strings.TrimSpace(owner)
	if !migrationIdentityPattern.MatchString(owner) {
		return errors.New("module migration owner is invalid")
	}
	for index, migration := range migrations {
		name := strings.TrimSpace(migration.Name)
		if migration.Version == 0 || !migrationIdentityPattern.MatchString(name) || len(migration.Statements) == 0 ||
			index > 0 && migrations[index-1].Version >= migration.Version {
			return fmt.Errorf("module migration %s[%d] is invalid", owner, index)
		}
		checksum := ownedMigrationChecksum(migration)
		if err := coordinator.ApplyOwnedMigration(ctx, owner, migration.Version, name, checksum, func(ctx context.Context) error {
			return coordinator.applyStatements(ctx, migration.Statements)
		}); err != nil {
			return err
		}
	}
	return nil
}

func (coordinator *MigrationCoordinator) ApplyOwnedMigration(
	ctx context.Context,
	owner string,
	version uint,
	name string,
	checksum string,
	apply func(context.Context) error,
) error {
	owner, name, checksum = strings.TrimSpace(owner), strings.TrimSpace(name), strings.TrimSpace(checksum)
	if ctx == nil || !migrationIdentityPattern.MatchString(owner) || version == 0 ||
		!migrationIdentityPattern.MatchString(name) || checksum == "" || apply == nil {
		return errors.New("owned migration is invalid")
	}
	coordinator.mu.Lock()
	defer coordinator.mu.Unlock()
	if err := coordinator.ensureLedger(ctx); err != nil {
		return err
	}
	path := fmt.Sprintf("module_%s_%06d_%s", owner, version, name)
	appliedChecksum, dirty, found, err := coordinator.read(ctx, path)
	if err != nil {
		return err
	}
	if found {
		if appliedChecksum != checksum {
			return fmt.Errorf("migration.checksum_drift: %s", path)
		}
		if dirty {
			return fmt.Errorf("migration.dirty: %s", path)
		}
		return nil
	}
	insert := query.NewInsertBuilder(coordinator.host.renderer, migrationLedgerTable).
		Columns("path", "version", "name", "kind", "checksum", "dirty", "applied_at", "runtime_version", "duration_ms", "operator", "instance_id", "backup_id").
		Values(path, fmt.Sprint(version), name, "module:"+owner, checksum, true, int64(0), "", int64(0), "module", "praxis-identity", "")
	statement, arguments, err := insert.Build()
	if err != nil {
		return err
	}
	if _, err := coordinator.host.database.ExecContext(ctx, statement, arguments...); err != nil {
		if coordinator.host.profile.ClassifyError(err) != ormdriver.ErrorConflict {
			return fmt.Errorf("record migration %s: %w", path, err)
		}
		return coordinator.waitForPeer(ctx, path, checksum)
	}
	started := time.Now()
	if err := apply(ctx); err != nil {
		return fmt.Errorf("migration.failed: execute %s: %w", path, err)
	}
	complete := query.NewUpdateBuilder(coordinator.host.renderer, migrationLedgerTable).
		Set("dirty", false).
		Set("applied_at", time.Now().UTC().UnixMilli()).
		Set("duration_ms", time.Since(started).Milliseconds()).
		Where(query.And(query.Equal("path", path), query.Equal("checksum", checksum), query.Equal("dirty", true)))
	statement, arguments, err = complete.Build()
	if err != nil {
		return err
	}
	result, err := coordinator.host.database.ExecContext(ctx, statement, arguments...)
	if err != nil {
		return fmt.Errorf("complete migration %s: %w", path, err)
	}
	rows, err := result.RowsAffected()
	if err != nil || rows != 1 {
		return fmt.Errorf("complete migration %s: ledger state changed", path)
	}
	return nil
}

func (coordinator *MigrationCoordinator) ensureLedger(ctx context.Context) error {
	statement, arguments, err := coordinator.ledgerStatement()
	if err != nil {
		return err
	}
	if _, err := coordinator.host.database.ExecContext(ctx, statement, arguments...); err != nil {
		return fmt.Errorf("prepare migration ledger: %w", err)
	}
	return nil
}

func (coordinator *MigrationCoordinator) ledgerStatement() (string, []any, error) {
	return schema.NewTable(coordinator.host.renderer, migrationLedgerTable).
		IfNotExists().
		Columns(
			schema.Column("id", schema.BigInt()).NotNull().AutoIncrement(),
			schema.Column("path", schema.TextKey(255)).NotNull(),
			schema.Column("version", schema.TextKey(255)).NotNull(),
			schema.Column("name", schema.TextKey(255)).NotNull(),
			schema.Column("kind", schema.TextKey(255)).NotNull(),
			schema.Column("checksum", schema.TextKey(128)).NotNull(),
			schema.Column("dirty", schema.Boolean()).NotNull(),
			schema.Column("applied_at", schema.BigInt()).NotNull(),
			schema.Column("runtime_version", schema.TextKey(255)).NotNull(),
			schema.Column("duration_ms", schema.BigInt()).NotNull(),
			schema.Column("operator", schema.TextKey(255)).NotNull(),
			schema.Column("instance_id", schema.TextKey(255)).NotNull(),
			schema.Column("backup_id", schema.TextKey(255)).NotNull(),
		).
		PrimaryKey("id").
		Unique("path").
		Build()
}

func (coordinator *MigrationCoordinator) applyStatements(ctx context.Context, statements []string) error {
	if coordinator.host.profile.Capabilities().TransactionalDDL {
		transaction, err := coordinator.host.profile.BeginWrite(ctx, coordinator.host.database)
		if err != nil {
			return err
		}
		defer transaction.Rollback(ctx)
		for _, statement := range statements {
			if _, err := transaction.ExecContext(ctx, statement); err != nil {
				return err
			}
		}
		return transaction.Commit(ctx)
	}
	for _, statement := range statements {
		if _, err := coordinator.host.database.ExecContext(ctx, statement); err != nil {
			return err
		}
	}
	return nil
}

func ownedMigrationChecksum(migration ormmigration.Migration) string {
	hash := sha256.New()
	_, _ = fmt.Fprintf(hash, "%d\x00%s\x00", migration.Version, strings.TrimSpace(migration.Name))
	for _, statement := range migration.Statements {
		_, _ = fmt.Fprintf(hash, "%s\x00", statement)
	}
	if migration.Baseline != nil {
		for _, table := range migration.Baseline.Tables {
			_, _ = fmt.Fprintf(hash, "table\x00%s\x00", table.Name)
			for _, column := range table.Columns {
				_, _ = fmt.Fprintf(hash, "column\x00%s\x00%s\x00%t\x00%t\x00", column.Name, column.Type, column.Nullable, column.PrimaryKey)
			}
			for _, index := range table.Indexes {
				_, _ = fmt.Fprintf(hash, "index\x00%s\x00%t\x00%s\x00", index.Name, index.Unique, strings.Join(index.Columns, ","))
			}
		}
	}
	return hex.EncodeToString(hash.Sum(nil))
}

func (coordinator *MigrationCoordinator) read(ctx context.Context, path string) (string, bool, bool, error) {
	statement, arguments, err := query.NewSelectBuilder(coordinator.host.renderer, migrationLedgerTable).
		Columns("checksum", "dirty").
		Where(query.Equal("path", path)).
		Build()
	if err != nil {
		return "", false, false, err
	}
	var checksum string
	var dirty bool
	err = coordinator.host.database.QueryRowContext(ctx, statement, arguments...).Scan(&checksum, &dirty)
	if errors.Is(err, sql.ErrNoRows) {
		return "", false, false, nil
	}
	return checksum, dirty, err == nil, err
}

func (coordinator *MigrationCoordinator) waitForPeer(ctx context.Context, path, checksum string) error {
	ticker := time.NewTicker(25 * time.Millisecond)
	defer ticker.Stop()
	timer := time.NewTimer(30 * time.Second)
	defer timer.Stop()
	for {
		appliedChecksum, dirty, found, err := coordinator.read(ctx, path)
		if err != nil {
			return err
		}
		if found && appliedChecksum != checksum {
			return fmt.Errorf("migration.checksum_drift: %s", path)
		}
		if found && !dirty {
			return nil
		}
		select {
		case <-ctx.Done():
			return ctx.Err()
		case <-timer.C:
			return fmt.Errorf("migration.wait_timeout: %s", path)
		case <-ticker.C:
		}
	}
}
