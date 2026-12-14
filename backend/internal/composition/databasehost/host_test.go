package databasehost

import (
	"os"
	"path/filepath"
	"strings"
	"testing"
)

func TestConfigFromEnvironmentSelectsOneExplicitDatabaseContract(t *testing.T) {
	t.Setenv("DATABASE_DRIVER", "")
	t.Setenv("APP_DB_PATH", "")
	t.Setenv("DATABASE_DSN", "")
	t.Setenv("DATABASE_SCHEMA", "")
	if _, err := ConfigFromEnvironment(); err == nil {
		t.Fatal("runtime accepted a missing DATABASE_DSN")
	}

	t.Setenv("DATABASE_DSN", "postgres://app@db.example/praxis")
	config, err := ConfigFromEnvironment()
	if err != nil || config.Driver != "postgres" || config.Schema != "public" || config.SQLitePath != "" {
		t.Fatalf("runtime did not select the PostgreSQL host: %v", err)
	}

	for _, driver := range []string{"sqlite", "mysql", "tidb"} {
		t.Setenv("DATABASE_DRIVER", driver)
		if _, err := ConfigFromEnvironment(); err == nil {
			t.Fatalf("runtime accepted alternate driver %s", driver)
		}
	}

	t.Setenv("DATABASE_DRIVER", "postgres")
	t.Setenv("APP_DB_PATH", "data/legacy.db")
	if _, err := ConfigFromEnvironment(); err == nil {
		t.Fatal("runtime accepted a legacy database file path")
	}
}

func TestOpenErrorsNeverEchoDatabaseDSN(t *testing.T) {
	secretDSN := "postgres://identity:do-not-leak@127.0.0.1:1/identity?connect_timeout=1"
	_, err := Open(t.Context(), Config{Driver: "postgres", DSN: secretDSN, Schema: "public"})
	if err == nil {
		t.Fatal("unreachable database unexpectedly opened")
	}
	if strings.Contains(err.Error(), secretDSN) || strings.Contains(err.Error(), "do-not-leak") {
		t.Fatalf("database error leaked DSN: %v", err)
	}
}

func TestOpenSQLiteRejectsHardLinkAndBroadFile(t *testing.T) {
	directory := t.TempDir()
	path := filepath.Join(directory, "identity.db")
	if err := os.WriteFile(path, []byte{}, 0o600); err != nil {
		t.Fatal(err)
	}
	link := filepath.Join(directory, "identity-hard-link.db")
	if err := os.Link(path, link); err != nil {
		t.Fatal(err)
	}
	if _, err := Open(t.Context(), Config{Driver: "sqlite", SQLitePath: path}); err == nil {
		t.Fatal("SQLite accepted a multiply linked file")
	}
	if err := os.Remove(link); err != nil {
		t.Fatal(err)
	}
	if err := os.Chmod(path, 0o640); err != nil {
		t.Fatal(err)
	}
	if _, err := Open(t.Context(), Config{Driver: "sqlite", SQLitePath: path}); err == nil {
		t.Fatal("SQLite accepted a group-readable file")
	}
}
