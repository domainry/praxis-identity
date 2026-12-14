package runtimeidentity

import (
	"context"
	"encoding/base64"
	"errors"
	"testing"
	"time"

	domain "github.com/domainry/praxis-identity/internal/domain/runtimeidentity"
)

type ticketCapabilitiesStub struct {
	active   bool
	events   *[]domain.SecurityEvent
	auditErr error
}

func (stub ticketCapabilitiesStub) PrincipalActive(context.Context, domain.PrincipalClaims) (bool, error) {
	return stub.active, nil
}

func (stub ticketCapabilitiesStub) RecordRuntimeSecurityEvent(_ context.Context, event domain.SecurityEvent) error {
	if stub.events != nil {
		*stub.events = append(*stub.events, event)
	}
	return stub.auditErr
}

type ticketAuthorizationStub struct {
	snapshot domain.AuthorizationSnapshot
}

func (stub ticketAuthorizationStub) ResolveRuntimeAuthorization(context.Context, string, string, []string) (domain.AuthorizationSnapshot, error) {
	return stub.snapshot, nil
}

type ticketVerifierStub struct {
	claims domain.PrincipalClaims
}

func (stub ticketVerifierStub) Verify(string, string, string, time.Time) (domain.PrincipalClaims, error) {
	return stub.claims, nil
}

type ticketIssuerStub struct {
	claims domain.ConnectionTicketClaims
}

func (stub *ticketIssuerStub) IssueConnectionTicket(claims domain.ConnectionTicketClaims) (string, error) {
	stub.claims = claims
	return "connection-ticket", nil
}

type ticketTestCaps struct {
	ticketCapabilitiesStub
	ticketAuthorizationStub
	ticketVerifierStub
	*ticketIssuerStub
}

func (ticketTestCaps) NewRandomBytes(size int) ([]byte, error) {
	return make([]byte, size), nil
}

func TestConnectionTicketPersistsRedactedAuditBeforeReturningToken(t *testing.T) {
	now := time.Date(2026, 12, 12, 9, 0, 0, 0, time.UTC)
	claims := ticketRuntimeClaims(now)
	events := []domain.SecurityEvent{}
	issuer := &ticketIssuerStub{}
	ticket, err := IssueConnectionTicket(
		t.Context(), ticketTestCaps{
			ticketCapabilitiesStub:  ticketCapabilitiesStub{active: true, events: &events},
			ticketAuthorizationStub: ticketAuthorizationStub{snapshot: claims.Authorization},
			ticketVerifierStub:      ticketVerifierStub{claims: claims},
			ticketIssuerStub:        issuer,
		},
		ticketInput(now),
	)
	if err != nil || ticket.AccessToken == "" || len(events) != 1 {
		t.Fatalf("ticket=%v events=%v err=%v", ticket, events, err)
	}
	event := events[0]
	if event.Validate() != nil || event.Event != domain.SecurityEventConnectionTicketIssued ||
		event.ResourceDigest == "" || event.Audience != "praxis-relay" || event.Purpose != "relay_client_proxy" ||
		event.Capability != "connection_ticket.create" || issuer.claims.TokenID == "" {
		t.Fatalf("event=%#v claims=%+v", event, issuer.claims)
	}
}

func TestConnectionTicketFailsClosedWhenAuditPersistenceFails(t *testing.T) {
	now := time.Date(2026, 12, 12, 9, 0, 0, 0, time.UTC)
	claims := ticketRuntimeClaims(now)
	auditErr := errors.New("audit unavailable")
	ticket, err := IssueConnectionTicket(
		t.Context(), ticketTestCaps{
			ticketCapabilitiesStub:  ticketCapabilitiesStub{active: true, auditErr: auditErr},
			ticketAuthorizationStub: ticketAuthorizationStub{snapshot: claims.Authorization},
			ticketVerifierStub:      ticketVerifierStub{claims: claims},
			ticketIssuerStub:        &ticketIssuerStub{},
		},
		ticketInput(now),
	)
	if !errors.Is(err, auditErr) || ticket.AccessToken != "" {
		t.Fatalf("ticket=%v err=%v", ticket, err)
	}
}

func ticketRuntimeClaims(now time.Time) domain.PrincipalClaims {
	return domain.PrincipalClaims{
		Issuer: "https://identity.example.test/runtime", Subject: "runtime:runtime-a", Audience: "praxis-gateway",
		TokenID: "runtime-token-id", TenantID: "tenant-a", UserID: "user-a", RuntimeID: "runtime-a",
		ExecutionProfile: "standard", NodeID: "node-a",
		Authorization: domain.AuthorizationSnapshot{
			AuthorizationRevision: "authorization-a",
			Grants:                []domain.CapabilityGrant{{Capability: "model.invoke", DataScopes: []string{"owner"}}},
		},
		IssuedAt: now.Add(-time.Minute), ExpiresAt: now.Add(time.Minute),
	}
}

func ticketInput(now time.Time) IssueConnectionTicketInput {
	return IssueConnectionTicketInput{
		RuntimeAccessToken: "runtime-token", RuntimeAudience: "praxis-gateway",
		TicketAudience: "praxis-relay", RouteID: "route-a", Purpose: "relay_client_proxy",
		TenantID: "tenant-a", AuthorizedParty: "service:praxis-control",
		ProofKeyThumbprint: base64.RawURLEncoding.EncodeToString(make([]byte, 32)),
		Issuer:             "https://identity.example.test/runtime", TTL: time.Minute, Now: now,
	}
}
