package breakglass

import (
	"errors"
	"testing"
	"time"
)

func TestValidateProductionBootstrapPolicyFailsClosedOnDefaults(t *testing.T) {
	validProd := ProductionBootstrapPolicyInput{
		Environment:                       "production",
		AdminUserID:                       "usr-secops-primary-2026",
		AdminUserIDConfigured:             true,
		AdminLoginID:                      "secops-lead@acme-corp.io",
		AdminLoginConfigured:              true,
		AdminPassword:                     "X9!kP2@mQ7#vL4$nR8%wZ1",
		AdminPasswordConfigured:           true,
		InitialCredentialRotationRequired: true,
	}
	if err := ValidateProductionBootstrapPolicy(validProd); err != nil {
		t.Fatalf("valid production bootstrap rejected: %v", err)
	}

	cases := []struct {
		name   string
		mutate func(*ProductionBootstrapPolicyInput)
	}{
		{"unconfigured admin user", func(i *ProductionBootstrapPolicyInput) { i.AdminUserIDConfigured = false }},
		{"default user-admin", func(i *ProductionBootstrapPolicyInput) { i.AdminUserID = "user-admin" }},
		{"default root user", func(i *ProductionBootstrapPolicyInput) { i.AdminUserID = "root" }},
		{"unconfigured admin login", func(i *ProductionBootstrapPolicyInput) { i.AdminLoginConfigured = false }},
		{"default admin@example.com", func(i *ProductionBootstrapPolicyInput) { i.AdminLoginID = "admin@example.com" }},
		{"example.org domain", func(i *ProductionBootstrapPolicyInput) { i.AdminLoginID = "ops@example.org" }},
		{"development password", func(i *ProductionBootstrapPolicyInput) { i.AdminPassword = "Domainry!123" }},
		{"common default password", func(i *ProductionBootstrapPolicyInput) { i.AdminPassword = "changeme" }},
		{"short password", func(i *ProductionBootstrapPolicyInput) { i.AdminPassword = "Short!123" }},
		{"low complexity password", func(i *ProductionBootstrapPolicyInput) { i.AdminPassword = "alllowercasepasswordlong" }},
		{"rotation disabled", func(i *ProductionBootstrapPolicyInput) { i.InitialCredentialRotationRequired = false }},
		{"forbidden env var disable audit", func(i *ProductionBootstrapPolicyInput) {
			i.ForbiddenEnvVarsPresent = []string{"PRAXIS_BREAK_GLASS_DISABLE_AUDIT"}
		}},
		{"forbidden env var default admin", func(i *ProductionBootstrapPolicyInput) {
			i.ForbiddenEnvVarsPresent = []string{"DEFAULT_ADMIN_PASSWORD"}
		}},
	}
	for _, tc := range cases {
		t.Run(tc.name, func(t *testing.T) {
			cfg := validProd
			tc.mutate(&cfg)
			if err := ValidateProductionBootstrapPolicy(cfg); !errors.Is(err, ErrProductionPolicyViolation) {
				t.Fatalf("expected ErrProductionPolicyViolation, got %v", err)
			}
		})
	}
}

func TestSessionEnforcesShortTTLAndNonRefreshable(t *testing.T) {
	now := time.Date(2026, 12, 13, 19, 0, 0, 0, time.UTC)
	base := Session{
		SessionID:    "bgs-1",
		TokenIDHash:  TokenIDHash("tok-1"),
		TenantID:     "tenant-1",
		AccountID:    "bg-custodian-1",
		AuthMethod:   AuthMethodWebAuthn,
		Reason:       "INC-4021 IdP outage emergency SSO repair",
		Capabilities: EmergencyCapabilities(),
		Refreshable:  false,
		IssuedAt:     now,
		ExpiresAt:    now.Add(15 * time.Minute),
	}
	if err := base.Validate(now.Add(time.Minute)); err != nil {
		t.Fatalf("valid session rejected: %v", err)
	}
	refreshable := base
	refreshable.Refreshable = true
	if err := refreshable.Validate(now); !errors.Is(err, ErrNotRefreshable) {
		t.Fatalf("refreshable session accepted: %v", err)
	}
	overlong := base
	overlong.ExpiresAt = now.Add(16 * time.Minute)
	if err := overlong.Validate(now); !errors.Is(err, ErrInvalid) {
		t.Fatalf("overlong session (>15m) accepted: %v", err)
	}
}

func TestTamperEvidentAuditChainDetectsModification(t *testing.T) {
	now := time.Date(2026, 12, 13, 19, 0, 0, 0, time.UTC)
	ev1 := AuditEvent{
		Sequence: 1, EventID: "evt-1", TenantID: "tenant-1", AccountID: "bg-1",
		EventType: EventLoginSucceeded, Outcome: "succeeded", Severity: "critical",
		AuthMethod: string(AuthMethodWebAuthn), Action: "login",
		ReasonDigest: ReasonDigest("INC-1000 emergency SSO repair"), ReasonSummary: "INC-1000 emergency SSO repair",
		OccurredAt: now, PrevHash: GenesisAuditHash,
	}
	h1, err := ev1.ComputeHash()
	if err != nil {
		t.Fatal(err)
	}
	ev1.EventHash = h1

	ev2 := AuditEvent{
		Sequence: 2, EventID: "evt-2", TenantID: "tenant-1", AccountID: "bg-1", SessionID: "bgs-1",
		EventType: EventSessionUsed, Outcome: "succeeded", Severity: "critical",
		AuthMethod: string(AuthMethodWebAuthn), Action: CapabilitySSORepair,
		ReasonDigest: ReasonDigest("INC-1000 emergency SSO repair"), ReasonSummary: "INC-1000 emergency SSO repair",
		OccurredAt: now.Add(time.Minute), PrevHash: ev1.EventHash,
	}
	h2, err := ev2.ComputeHash()
	if err != nil {
		t.Fatal(err)
	}
	ev2.EventHash = h2

	if err := VerifyAuditChain([]AuditEvent{ev1, ev2}); err != nil {
		t.Fatalf("valid chain failed: %v", err)
	}
	tampered := ev1
	tampered.ReasonSummary = "altered reason"
	if err := VerifyAuditChain([]AuditEvent{tampered, ev2}); !errors.Is(err, ErrAuditChainTampered) {
		t.Fatalf("tampered chain was not detected: %v", err)
	}
}
