package runtimeidentity

import (
	"fmt"
	"strings"
	"testing"
	"time"
)

func TestSecurityEventRequiresClosedSemanticsAndStoresOnlyResourceDigest(t *testing.T) {
	now := time.Date(2026, 12, 12, 8, 0, 0, 0, time.UTC)
	rawIdentifier := "cti_sensitive-identifier"
	event := SecurityEvent{
		TenantID: "tenant-a", RuntimeID: "runtime-a",
		Event: SecurityEventConnectionTicketIssued, Outcome: SecurityEventSucceeded,
		ActorID: "service:praxis-control", ResourceKind: SecurityResourceConnectionTicket,
		ResourceDigest: SecurityResourceDigest(SecurityResourceConnectionTicket, rawIdentifier),
		Audience:       "praxis-relay", Capability: "connection_ticket.create", Purpose: "relay_client_proxy",
		Reason: SecurityReasonCompleted, OccurredAt: now,
	}
	if err := event.Validate(); err != nil {
		t.Fatal(err)
	}
	if strings.Contains(event.ResourceDigest, rawIdentifier) || strings.Contains(fmt.Sprintf("%+v", event), rawIdentifier) {
		t.Fatalf("security event leaked resource identifier: %s", event.ResourceDigest)
	}
	event.Outcome = SecurityEventRejected
	if err := event.Validate(); err == nil {
		t.Fatal("successful event accepted a rejected outcome")
	}
}

func TestRejectedSecurityEventAcceptsOnlyDigestedUntrustedTarget(t *testing.T) {
	event := SecurityEvent{
		Event: SecurityEventBootstrapExchangeRejected, Outcome: SecurityEventRejected,
		ResourceKind:   SecurityResourceRequestTarget,
		ResourceDigest: SecurityResourceDigest(SecurityResourceRequestTarget, "attacker-controlled-bootstrap"),
		Reason:         SecurityReasonBootstrapInvalid, OccurredAt: time.Date(2026, 12, 12, 8, 0, 0, 0, time.UTC),
	}
	if err := event.Validate(); err != nil {
		t.Fatal(err)
	}
	if got := fmt.Sprintf("%#v", event); got != "[redacted runtime security event]" {
		t.Fatalf("GoString=%q", got)
	}
}
