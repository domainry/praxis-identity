package databasehost

import (
	"strings"
	"testing"
)

func TestConfigFromEnvironmentSelectsOneExplicitDatabaseContract(t *testing.T) {
	t.Setenv("DATABASE_DRIVER", "sqlite")
	t.Setenv("APP_DB_PATH", "data/identity.db")
	config, err := ConfigFromEnvironment()
	if err != nil || config.Driver != "sqlite" || config.SQLitePath != "data/identity.db" {
		t.Fatalf("sqlite config=%+v err=%v", config, err)
	}
	t.Setenv("DATABASE_DSN", "postgres://identity:secret@database/identity")
	if _, err := ConfigFromEnvironment(); err == nil || strings.Contains(err.Error(), "secret") {
		t.Fatalf("SQLite accepted or leaked DATABASE_DSN: %v", err)
	}
	t.Setenv("DATABASE_DRIVER", "postgres")
	t.Setenv("APP_DB_PATH", "")
	t.Setenv("DATABASE_SCHEMA", "identity")
	config, err = ConfigFromEnvironment()
	if err != nil || config.Driver != "postgres" || config.Schema != "identity" {
		t.Fatalf("postgres config=%+v err=%v", config, err)
	}
	t.Setenv("DATABASE_DRIVER", "mysql")
	t.Setenv("DATABASE_DSN", "identity:secret@tcp(database:3306)/identity")
	t.Setenv("DATABASE_SCHEMA", "")
	config, err = ConfigFromEnvironment()
	if err != nil || config.Driver != "mysql" || config.DSN == "" {
		t.Fatalf("mysql config=%+v err=%v", config, err)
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
