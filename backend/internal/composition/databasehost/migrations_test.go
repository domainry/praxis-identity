package databasehost

import (
	"database/sql"
	"strings"
	"testing"

	ormdialect "github.com/domainry/domainry-orm/dialect"
	ormmysql "github.com/domainry/domainry-orm/mysql"
	ormpostgres "github.com/domainry/domainry-orm/postgres"
	ormsqlite "github.com/domainry/domainry-orm/sqlite"
	_ "modernc.org/sqlite"
)

func TestMigrationLedgerRendersForEverySupportedDatabase(t *testing.T) {
	database, err := sql.Open("sqlite", ":memory:")
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() { _ = database.Close() })
	tests := []struct {
		name, schema, quote, autoIncrement string
		profile                            interface{ Name() ormdialect.Name }
	}{
		{name: "sqlite", quote: `"_schema_migrations"`, autoIncrement: "AUTOINCREMENT", profile: ormsqlite.NewProfile()},
		{name: "postgres", schema: "identity", quote: `"identity"."_schema_migrations"`, autoIncrement: "IDENTITY", profile: ormpostgres.NewProfile()},
		{name: "mysql", quote: "`_schema_migrations`", autoIncrement: "AUTO_INCREMENT", profile: ormmysql.NewProfile()},
	}
	for _, test := range tests {
		t.Run(test.name, func(t *testing.T) {
			renderer, err := ormdialect.ParseRenderer(test.name, test.schema, "")
			if err != nil {
				t.Fatal(err)
			}
			host := &Host{database: database, renderer: renderer, driver: test.name, schema: test.schema}
			switch test.name {
			case "sqlite":
				host.profile = ormsqlite.NewProfile()
			case "postgres":
				host.profile = ormpostgres.NewProfile()
			case "mysql":
				host.profile = ormmysql.NewProfile()
			}
			coordinator, err := NewMigrationCoordinator(host)
			if err != nil {
				t.Fatal(err)
			}
			statement, arguments, err := coordinator.ledgerStatement()
			if err != nil {
				t.Fatal(err)
			}
			for _, required := range []string{test.quote, test.autoIncrement, "runtime_version", "duration_ms", "instance_id", "backup_id"} {
				if !strings.Contains(statement, required) {
					t.Fatalf("%s ledger missing %q: %s", test.name, required, statement)
				}
			}
			if strings.Contains(statement, "service_version") || len(arguments) != 0 {
				t.Fatalf("%s incompatible ledger statement=%s arguments=%v", test.name, statement, arguments)
			}
		})
	}
}
