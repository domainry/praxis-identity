package accountsecurity

import (
	"errors"
	"net/url"
	"os"
	"path/filepath"
	"strings"
	"testing"
	"time"

	"github.com/domainry/praxis-identity/internal/composition/databasehost"
	domain "github.com/domainry/praxis-identity/internal/domain/accountsecurity"
)

func TestSQLiteFactorChallengeIsBoundAndSingleUse(t *testing.T) {
	testFactorChallenge(t, openAccountSecurityTestStore(t))
}

func testFactorChallenge(t *testing.T, store *SQLStore) {
	t.Helper()
	now := time.Date(2026, time.December, 13, 12, 0, 0, 0, time.UTC)
	intent := domain.FactorRevocation{Principal: domain.Principal{TenantID: "tenant-a", UserID: "user-admin", AuthorizationRevision: "revision-a"},
		TargetUserID: "user-member", FactorID: "factor-id", IdempotencyKey: "factor-fixture-key", VerifiedAt: now.Add(-time.Hour)}
	digest, err := intent.Digest()
	if err != nil {
		t.Fatal(err)
	}
	state := "fixture-state-never-persist"
	binding := domain.ChallengeBinding{StateDigest: domain.ChallengeStateDigest(state), IntentDigest: digest, Provider: "domainry_totp", ExpiresAt: now.Add(time.Minute)}
	if err := store.SaveChallenge(t.Context(), intent, binding, now); err != nil {
		t.Fatal(err)
	}
	var storedState, storedIntent string
	if err := store.database.QueryRowContext(t.Context(), "SELECT state_digest, intent_digest FROM "+challengeTable).Scan(&storedState, &storedIntent); err != nil ||
		storedState == state || storedState != binding.StateDigest || storedIntent != digest {
		t.Fatal("challenge persistence did not retain only the intended digests")
	}
	for name, change := range map[string]func(*domain.FactorRevocation){
		"member":                 func(i *domain.FactorRevocation) { i.TargetUserID = "other-member" },
		"factor":                 func(i *domain.FactorRevocation) { i.FactorID = "other-factor" },
		"key":                    func(i *domain.FactorRevocation) { i.IdempotencyKey = "different-factor-key" },
		"authorization revision": func(i *domain.FactorRevocation) { i.Principal.AuthorizationRevision = "new-revision" },
		"re-enrollment":          func(i *domain.FactorRevocation) { i.VerifiedAt = now },
		"tenant":                 func(i *domain.FactorRevocation) { i.Principal.TenantID = "tenant-b" },
	} {
		t.Run(name, func(t *testing.T) {
			changed := intent
			change(&changed)
			changedDigest, err := changed.Digest()
			if err != nil {
				t.Fatal(err)
			}
			if _, err := store.PendingChallenge(t.Context(), changed, binding.StateDigest, changedDigest, now); !errors.Is(err, domain.ErrAssuranceRequired) {
				t.Fatalf("changed intent returned %v", err)
			}
		})
	}
	if _, err := store.PendingChallenge(t.Context(), intent, binding.StateDigest, digest, binding.ExpiresAt); !errors.Is(err, domain.ErrAssuranceRequired) {
		t.Fatalf("expired challenge returned %v", err)
	}
	pending, err := store.PendingChallenge(t.Context(), intent, binding.StateDigest, digest, now)
	if err != nil {
		t.Fatal(err)
	}
	results := make(chan error, 2)
	for range 2 {
		go func() { results <- store.ConsumeChallenge(t.Context(), intent, pending, now) }()
	}
	var accepted, rejected int
	for range 2 {
		switch err := <-results; {
		case err == nil:
			accepted++
		case errors.Is(err, domain.ErrAssuranceRequired):
			rejected++
		default:
			t.Fatal(err)
		}
	}
	if accepted != 1 || rejected != 1 {
		t.Fatalf("consumptions accepted=%d rejected=%d", accepted, rejected)
	}
}

func openAccountSecurityTestStore(t *testing.T) *SQLStore {
	t.Helper()
	host, err := databasehost.Open(t.Context(), databasehost.Config{
		Driver: "sqlite", SQLitePath: filepath.Join(t.TempDir(), "account-security.db"),
	})
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() { _ = host.Close() })
	return prepareAccountSecurityTestStore(t, host)
}

func prepareAccountSecurityTestStore(t *testing.T, host *databasehost.Host) *SQLStore {
	t.Helper()
	migrations, err := databasehost.NewMigrationCoordinator(host)
	if err != nil {
		t.Fatal(err)
	}
	store, err := NewSQLStore(host.Database(), host.Profile(), host.Renderer())
	if err != nil {
		t.Fatal(err)
	}
	if err := store.Prepare(t.Context(), migrations); err != nil {
		t.Fatal(err)
	}
	return store
}

func TestPostgresFactorChallengeIsBoundAndSingleUse(t *testing.T) {
	dsn := os.Getenv("PRAXIS_IDENTITY_MEMBER_FACTOR_TEST_DSN")
	if dsn == "" {
		t.Skip("isolated member-factor PostgreSQL is not configured")
	}
	parsed, err := url.Parse(dsn)
	if err != nil || parsed.Scheme != "postgresql" || parsed.Hostname() != "127.0.0.1" ||
		!strings.HasPrefix(parsed.Path, "/praxis_identity_test_") || parsed.User == nil ||
		parsed.User.Username() != strings.TrimPrefix(parsed.Path, "/") {
		t.Fatal("requires a dedicated loopback PostgreSQL database and matching role")
	}
	host, err := databasehost.Open(t.Context(), databasehost.Config{Driver: "postgres", DSN: dsn, Schema: "public"})
	if err != nil {
		t.Fatal("open isolated PostgreSQL")
	}
	t.Cleanup(func() { _ = host.Close() })
	var empty bool
	if err := host.Database().QueryRowContext(t.Context(), "SELECT NOT EXISTS (SELECT 1 FROM pg_catalog.pg_tables WHERE schemaname = 'public')").Scan(&empty); err != nil || !empty {
		t.Fatal("the fixture database must start empty")
	}
	testFactorChallenge(t, prepareAccountSecurityTestStore(t, host))
}
