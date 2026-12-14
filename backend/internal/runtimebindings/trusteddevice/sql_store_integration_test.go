package trusteddevice

import (
	"crypto/ed25519"
	"errors"
	"net/url"
	"os"
	"path/filepath"
	"strings"
	"testing"
	"time"

	"github.com/domainry/praxis-identity/internal/composition/databasehost"
	domain "github.com/domainry/praxis-identity/internal/domain/trusteddevice"
)

func TestSQLiteTrustedApprovalAcceptsOnlyFirstDeviceForApprovalVersion(t *testing.T) {
	store := openTrustedDeviceTestStore(t)
	now := time.Date(2026, time.December, 10, 12, 0, 0, 0, time.UTC)
	first := approvalConsumptionFixture(now, "challenge-a", "device-a", "a", "b")
	second := approvalConsumptionFixture(now.Add(time.Millisecond), "challenge-b", "device-b", "c", "d")
	registerApprovalDevice(t, store, &first)
	registerApprovalDevice(t, store, &second)

	stored, replayed, err := store.ConsumeTrustedApproval(t.Context(), first)
	if err != nil || replayed || stored.DeviceID != "device-a" {
		t.Fatalf("first consumption=%+v replayed=%t err=%v", stored, replayed, err)
	}
	if _, _, err := store.ConsumeTrustedApproval(t.Context(), second); !errors.Is(err, domain.ErrConflict) {
		t.Fatalf("second device did not conflict: %v", err)
	}
	replayedValue, replayed, err := store.ConsumeTrustedApproval(t.Context(), first)
	if err != nil || !replayed || replayedValue.DeviceID != "device-a" {
		t.Fatalf("exact replay=%+v replayed=%t err=%v", replayedValue, replayed, err)
	}
}

func TestPostgresTrustedApprovalRejectsRevokedDevice(t *testing.T) {
	dsn := os.Getenv("PRAXIS_IDENTITY_ENTERPRISE_TEST_DSN")
	if dsn == "" {
		t.Skip("isolated enterprise Identity PostgreSQL is not configured")
	}
	endpoint, err := url.Parse(dsn)
	if err != nil || endpoint.Scheme != "postgresql" || endpoint.Hostname() != "127.0.0.1" ||
		!strings.HasPrefix(endpoint.Path, "/praxis_identity_test_") || endpoint.User == nil ||
		endpoint.User.Username() != strings.TrimPrefix(endpoint.Path, "/") {
		t.Fatal("trusted device verification requires a dedicated loopback PostgreSQL test database and role")
	}
	store := openTrustedDeviceStore(t, databasehost.Config{Driver: "postgres", DSN: dsn, Schema: "public"})
	now := time.Now().UTC()
	verified := approvalConsumptionFixture(now, "challenge-verified-before-revocation", "device-revoked", "a", "b")
	device := registerApprovalDevice(t, store, &verified)
	principal := domain.Principal{TenantID: device.TenantID, UserID: device.UserID, AuthorizationRevision: device.AuthorizationRevision}
	if _, _, err := store.ConsumeTrustedApproval(t.Context(), verified); err != nil {
		t.Fatalf("trusted device could not approve: %v", err)
	}
	inFlight := approvalConsumptionFixture(now, "challenge-in-flight", device.DeviceID, "d", "e")
	inFlight.Verified.Challenge.ApprovalID = "approval-new"
	inFlight.Verified.KeyFingerprint = device.KeyFingerprint
	otherTenant := inFlight
	otherTenant.Verified.TenantID = "tenant-b"
	if _, _, err := store.ConsumeTrustedApproval(t.Context(), otherTenant); !errors.Is(err, domain.ErrForbidden) {
		t.Fatalf("another tenant could consume an approval with this device: %v", err)
	}
	otherUser := inFlight
	otherUser.Verified.UserID = "user-b"
	if _, _, err := store.ConsumeTrustedApproval(t.Context(), otherUser); !errors.Is(err, domain.ErrForbidden) {
		t.Fatalf("another user could consume an approval with this device: %v", err)
	}
	revokeAt := now.Add(time.Second)
	receipt := domain.ActionAssuranceProof{ReceiptDigest: strings.Repeat("c", 64), ExpiresAt: revokeAt.Add(time.Minute)}
	actionDigest, err := domain.RevocationActionDigest(principal, device.DeviceID, device.Version)
	if err != nil {
		t.Fatal(err)
	}
	if _, _, err := store.RevokeTrustedDevice(t.Context(), principal, device.DeviceID, device.Version, receipt, actionDigest, revokeAt); err != nil {
		t.Fatal(err)
	}
	if _, _, err := store.ConsumeTrustedApproval(t.Context(), verified); !errors.Is(err, domain.ErrForbidden) {
		t.Fatalf("revoked device retained the ability to replay approval: %v", err)
	}
	if _, _, err := store.ConsumeTrustedApproval(t.Context(), inFlight); !errors.Is(err, domain.ErrForbidden) {
		t.Fatalf("approval verified before revocation was consumed after revocation: %v", err)
	}
}

func openTrustedDeviceTestStore(t *testing.T) *SQLStore {
	t.Helper()
	return openTrustedDeviceStore(t, databasehost.Config{
		Driver: "sqlite", SQLitePath: filepath.Join(t.TempDir(), "trusted-device.db"),
	})
}

func openTrustedDeviceStore(t *testing.T, config databasehost.Config) *SQLStore {
	t.Helper()
	host, err := databasehost.Open(t.Context(), config)
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() { _ = host.Close() })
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

func registerApprovalDevice(t *testing.T, store *SQLStore, consumption *domain.ApprovalConsumption) domain.Device {
	t.Helper()
	approval := consumption.Verified
	principal := domain.Principal{TenantID: approval.TenantID, UserID: approval.UserID, AuthorizationRevision: approval.AuthorizationRevision}
	publicKey, _, err := ed25519.GenerateKey(nil)
	if err != nil {
		t.Fatal(err)
	}
	device, err := domain.NewDevice(approval.DeviceID, principal, "Test browser", publicKey, approval.VerifiedAt)
	if err != nil {
		t.Fatal(err)
	}
	digest, err := domain.RegistrationActionDigest(principal, device.Platform, device.KeyFingerprint)
	if err != nil {
		t.Fatal(err)
	}
	proof := domain.ActionAssuranceProof{ReceiptDigest: consumption.ProofDigest, ExpiresAt: device.TrustedAt.Add(time.Minute)}
	if _, _, err := store.RegisterTrustedDevice(t.Context(), device, proof, digest); err != nil {
		t.Fatal(err)
	}
	consumption.Verified.KeyFingerprint = device.KeyFingerprint
	return device
}

func approvalConsumptionFixture(
	now time.Time,
	challengeID string,
	deviceID string,
	requestDigit string,
	proofDigit string,
) domain.ApprovalConsumption {
	return domain.ApprovalConsumption{
		Verified: domain.VerifiedApproval{
			Challenge: domain.ApprovalChallenge{
				ChallengeID: challengeID, ApprovalID: "approval-a", ExpectedVersion: 7,
				WorkspaceID: "workspace-a", RunID: "run-a",
				ToolRequestDigest: "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
				PolicyRevision:    "policy-a", Decision: domain.DecisionApprove,
				IssuedAt: now.Add(-time.Second), ExpiresAt: now.Add(time.Minute),
			},
			TenantID: "tenant-a", UserID: "user-a", DeviceID: deviceID,
			AuthorizationRevision: "revision-a",
			VerifiedAt:            now,
		},
		RequestDigest: strings.Repeat(requestDigit, 64),
		ProofDigest:   strings.Repeat(proofDigit, 64),
	}
}
