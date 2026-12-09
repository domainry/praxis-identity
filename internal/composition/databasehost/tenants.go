package databasehost

import (
	"context"
	"crypto/sha256"
	"database/sql"
	"encoding/hex"
	"errors"
	"strings"
	"time"

	identitysdk "github.com/domainry/domainry-identity-sdk"
	"github.com/domainry/domainry-orm/query"
	"github.com/domainry/domainry-orm/schema"
	"github.com/domainry/domainry-orm/sqlhost"
)

const tenantCatalogTable = "praxis_identity_tenants"

type TenantCatalog struct {
	host *Host
}

func NewTenantCatalog(host *Host) (*TenantCatalog, error) {
	if host == nil || host.database == nil || host.profile == nil {
		return nil, errors.New("tenant catalog requires a database host")
	}
	return &TenantCatalog{host: host}, nil
}

func (catalog *TenantCatalog) Prepare(ctx context.Context, migrations *MigrationCoordinator) error {
	if migrations == nil {
		return errors.New("tenant catalog configuration is invalid")
	}
	statement, arguments, err := schema.NewTable(catalog.host.renderer, tenantCatalogTable).
		IfNotExists().
		Columns(
			schema.Column("tenant_id", schema.TextKey(191)).NotNull(),
			schema.Column("tenant_reference", schema.TextKey(191)).NotNull(),
			schema.Column("active", schema.Boolean()).NotNull(),
			schema.Column("created_at_ms", schema.BigInt()).NotNull(),
		).
		PrimaryKey("tenant_id").
		Unique("tenant_reference").
		Build()
	if err != nil {
		return err
	}
	digest := sha256.Sum256([]byte(statement))
	if err := migrations.ApplyOwnedMigration(ctx, "praxis_identity_host", 1, "tenant_catalog", hex.EncodeToString(digest[:]), func(ctx context.Context) error {
		_, err := catalog.host.database.ExecContext(ctx, statement, arguments...)
		return err
	}); err != nil {
		return err
	}
	return nil
}

func (catalog *TenantCatalog) Register(ctx context.Context, executor sqlhost.Executor, tenantID identitysdk.TenantID, reference identitysdk.TenantID) error {
	if catalog == nil || catalog.host == nil || executor == nil || !tenantID.Valid() || !reference.Valid() {
		return errors.New("tenant catalog registration is invalid")
	}
	insert := query.NewInsertBuilder(catalog.host.renderer, tenantCatalogTable).
		Columns("tenant_id", "tenant_reference", "active", "created_at_ms").
		Values(string(tenantID), string(reference), true, time.Now().UTC().UnixMilli())
	statement, arguments, err := insert.Build()
	if err != nil {
		return err
	}
	_, err = executor.ExecContext(ctx, statement, arguments...)
	return err
}

func (catalog *TenantCatalog) Contains(ctx context.Context, tenantID identitysdk.TenantID) (bool, error) {
	if catalog == nil || catalog.host == nil || !tenantID.Valid() {
		return false, errors.New("tenant catalog lookup is invalid")
	}
	statement, arguments, err := query.NewSelectBuilder(catalog.host.renderer, tenantCatalogTable).
		Columns("tenant_id").
		Where(query.And(query.Equal("tenant_id", string(tenantID)), query.Equal("active", true))).
		Build()
	if err != nil {
		return false, err
	}
	var found string
	err = catalog.host.database.QueryRowContext(ctx, statement, arguments...).Scan(&found)
	if errors.Is(err, sql.ErrNoRows) {
		return false, nil
	}
	return err == nil, err
}

func (catalog *TenantCatalog) ResolveTenant(ctx context.Context, reference identitysdk.TenantID) (identitysdk.TenantID, error) {
	if catalog == nil || catalog.host == nil || !reference.Valid() {
		return "", &identitysdk.Error{Class: identitysdk.ErrorClassForbidden, Code: "identity.tenant_not_found"}
	}
	statement, arguments, err := query.NewSelectBuilder(catalog.host.renderer, tenantCatalogTable).
		Columns("tenant_id").
		Where(query.And(
			query.Or(query.Equal("tenant_id", strings.TrimSpace(string(reference))), query.Equal("tenant_reference", strings.TrimSpace(string(reference)))),
			query.Equal("active", true),
		)).
		Build()
	if err != nil {
		return "", err
	}
	var tenantID string
	if err := catalog.host.database.QueryRowContext(ctx, statement, arguments...).Scan(&tenantID); errors.Is(err, sql.ErrNoRows) {
		return "", &identitysdk.Error{Class: identitysdk.ErrorClassForbidden, Code: "identity.tenant_not_found"}
	} else if err != nil {
		return "", err
	}
	resolved := identitysdk.TenantID(tenantID)
	if !resolved.Valid() {
		return "", &identitysdk.Error{Class: identitysdk.ErrorClassInternal, Code: "identity.tenant_catalog_invalid"}
	}
	return resolved, nil
}
