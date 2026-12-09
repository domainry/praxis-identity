package serviceidentity

import (
	"database/sql"
	"strings"
	"testing"

	ormdialect "github.com/domainry/domainry-orm/dialect"
	ormdriver "github.com/domainry/domainry-orm/driver"
	ormmysql "github.com/domainry/domainry-orm/mysql"
	ormpostgres "github.com/domainry/domainry-orm/postgres"
	ormsqlite "github.com/domainry/domainry-orm/sqlite"
	_ "modernc.org/sqlite"
)

func TestServiceIdentitySchemaRendersForEverySupportedDatabase(t *testing.T) {
	database, err := sql.Open("sqlite", ":memory:")
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() { _ = database.Close() })
	tests := []struct {
		name, schema, tableQuote, autoIncrement string
		profile                                 ormdriver.Profile
	}{
		{name: "sqlite", tableQuote: `"praxis_service_identity_workload_keys"`, autoIncrement: "AUTOINCREMENT", profile: ormsqlite.NewProfile()},
		{name: "postgres", schema: "identity", tableQuote: `"identity"."praxis_service_identity_workload_keys"`, autoIncrement: "IDENTITY", profile: ormpostgres.NewProfile()},
		{name: "mysql", tableQuote: "`praxis_service_identity_workload_keys`", autoIncrement: "AUTO_INCREMENT", profile: ormmysql.NewProfile()},
	}
	for _, test := range tests {
		t.Run(test.name, func(t *testing.T) {
			renderer, err := ormdialect.ParseRenderer(test.name, test.schema, "")
			if err != nil {
				t.Fatal(err)
			}
			store, err := NewSQLStore(database, test.profile, renderer)
			if err != nil {
				t.Fatal(err)
			}
			statements, err := store.baselineStatements()
			if err != nil {
				t.Fatal(err)
			}
			joined := strings.Join(statements, "\n")
			for _, required := range []string{test.tableQuote, test.autoIncrement, nonceTable, auditTable, managementOperationTable, managementSecurityTable, managementRateLimitTable} {
				if !strings.Contains(joined, required) {
					t.Fatalf("%s schema missing %q: %s", test.name, required, joined)
				}
			}
			if test.name == "mysql" && strings.Contains(joined, "RETURNING") {
				t.Fatalf("MySQL schema contains RETURNING: %s", joined)
			}
		})
	}
}
