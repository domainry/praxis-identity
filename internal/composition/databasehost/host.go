package databasehost

import (
	"context"
	"database/sql"
	"errors"
	"fmt"
	"net/url"
	"os"
	"path/filepath"
	"strings"
	"time"

	ormdialect "github.com/domainry/domainry-orm/dialect"
	ormdriver "github.com/domainry/domainry-orm/driver"
	ormmysql "github.com/domainry/domainry-orm/mysql"
	ormpostgres "github.com/domainry/domainry-orm/postgres"
	ormsqlite "github.com/domainry/domainry-orm/sqlite"
	_ "github.com/go-sql-driver/mysql"
	_ "github.com/jackc/pgx/v5/stdlib"
	_ "modernc.org/sqlite"
)

type Config struct {
	Driver     string
	DSN        string
	Schema     string
	SQLitePath string
}

func ConfigFromEnvironment() (Config, error) {
	config := Config{
		Driver:     strings.ToLower(environment("DATABASE_DRIVER", "sqlite")),
		DSN:        strings.TrimSpace(os.Getenv("DATABASE_DSN")),
		Schema:     strings.TrimSpace(os.Getenv("DATABASE_SCHEMA")),
		SQLitePath: environment("APP_DB_PATH", "data/runtime.db"),
	}
	switch config.Driver {
	case "sqlite":
		if config.DSN != "" || config.Schema != "" {
			return Config{}, errors.New("SQLite uses APP_DB_PATH and does not accept DATABASE_DSN or DATABASE_SCHEMA")
		}
	case "postgres":
		if config.DSN == "" {
			return Config{}, errors.New("DATABASE_DSN is required when DATABASE_DRIVER=postgres")
		}
		if config.Schema == "" {
			config.Schema = "public"
		}
	case "mysql":
		if config.DSN == "" {
			return Config{}, errors.New("DATABASE_DSN is required when DATABASE_DRIVER=mysql")
		}
		if config.Schema != "" {
			return Config{}, errors.New("DATABASE_SCHEMA is not supported when DATABASE_DRIVER=mysql")
		}
	default:
		return Config{}, fmt.Errorf("unsupported DATABASE_DRIVER %q", config.Driver)
	}
	return config, nil
}

type Host struct {
	database *sql.DB
	profile  ormdriver.Profile
	renderer ormdialect.Renderer
	driver   string
	schema   string
	filePath string
}

func Open(ctx context.Context, config Config) (*Host, error) {
	if ctx == nil {
		return nil, errors.New("database context is required")
	}
	profile, sqlDriver, dsn, filePath, err := resolveConnection(config)
	if err != nil {
		return nil, err
	}
	renderer, err := ormdialect.ParseRenderer(config.Driver, config.Schema, "")
	if err != nil {
		return nil, err
	}
	database, err := sql.Open(sqlDriver, dsn)
	if err != nil {
		return nil, fmt.Errorf("open %s database", config.Driver)
	}
	if config.Driver == "sqlite" {
		database.SetMaxOpenConns(1)
	} else {
		database.SetMaxOpenConns(20)
		database.SetMaxIdleConns(5)
		database.SetConnMaxLifetime(30 * time.Minute)
	}
	pingContext, cancel := context.WithTimeout(ctx, 10*time.Second)
	defer cancel()
	if err := database.PingContext(pingContext); err != nil {
		_ = database.Close()
		return nil, fmt.Errorf("connect %s database", config.Driver)
	}
	if filePath != "" {
		if err := os.Chmod(filePath, 0o600); err != nil {
			_ = database.Close()
			return nil, err
		}
	}
	return &Host{database: database, profile: profile, renderer: renderer, driver: config.Driver, schema: config.Schema, filePath: filePath}, nil
}

func (host *Host) Close() error {
	if host == nil || host.database == nil {
		return nil
	}
	return host.database.Close()
}

func (host *Host) Database() *sql.DB             { return host.database }
func (host *Host) Profile() ormdriver.Profile    { return host.profile }
func (host *Host) Renderer() ormdialect.Renderer { return host.renderer }
func (host *Host) Driver() string                { return host.driver }
func (host *Host) Schema() string                { return host.schema }
func (host *Host) FilePath() string              { return host.filePath }

func resolveConnection(config Config) (ormdriver.Profile, string, string, string, error) {
	switch strings.ToLower(strings.TrimSpace(config.Driver)) {
	case "sqlite":
		absolute, err := secureSQLitePath(config.SQLitePath)
		if err != nil {
			return nil, "", "", "", err
		}
		dsn := (&url.URL{Scheme: "file", Path: absolute}).String() + "?_pragma=foreign_keys(1)&_pragma=journal_mode(WAL)&_pragma=busy_timeout(5000)"
		return ormsqlite.NewProfile(), "sqlite", dsn, absolute, nil
	case "postgres":
		return ormpostgres.NewProfile(), "pgx", strings.TrimSpace(config.DSN), "", nil
	case "mysql":
		return ormmysql.NewProfile(), "mysql", strings.TrimSpace(config.DSN), "", nil
	default:
		return nil, "", "", "", fmt.Errorf("unsupported database driver %q", config.Driver)
	}
}

func secureSQLitePath(path string) (string, error) {
	path = strings.TrimSpace(path)
	if path == "" {
		return "", errors.New("APP_DB_PATH is required when DATABASE_DRIVER=sqlite")
	}
	absolute, err := filepath.Abs(path)
	if err != nil {
		return "", err
	}
	if information, statErr := os.Lstat(absolute); statErr == nil {
		if !information.Mode().IsRegular() || information.Mode()&os.ModeSymlink != 0 {
			return "", errors.New("SQLite database must be a regular file and not a symbolic link")
		}
	} else if !errors.Is(statErr, os.ErrNotExist) {
		return "", statErr
	}
	if err := os.MkdirAll(filepath.Dir(absolute), 0o700); err != nil {
		return "", err
	}
	return absolute, nil
}

func environment(key, fallback string) string {
	if value := strings.TrimSpace(os.Getenv(key)); value != "" {
		return value
	}
	return fallback
}
