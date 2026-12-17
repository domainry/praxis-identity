package runtimeidentity

import (
	"context"
	"crypto/ed25519"
	"crypto/rand"
	"encoding/base64"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"sync/atomic"
	"testing"
	"time"

	domain "github.com/domainry/praxis-identity/internal/domain/runtimeidentity"
	service "github.com/domainry/praxis-identity/internal/domain/serviceidentity"
	handlers "github.com/domainry/praxis-identity/internal/handlers/runtimeidentity"
	exchange "github.com/domainry/praxis-identity/internal/handlers/serviceidentity"
	api "github.com/domainry/praxis-identity/internal/httpapi/runtimeidentity"
	serviceapi "github.com/domainry/praxis-identity/internal/httpapi/serviceidentity"
	signing "github.com/domainry/praxis-identity/internal/runtimebindings/serviceidentity"
)

type relayWire struct {
	*wireRoutes
	signer   *signing.Ed25519Signer
	workload service.WorkloadKey
	issued   atomic.Int32
}
type workloadCaps struct {
	*signing.Ed25519Signer
	wire *relayWire
}

func (c workloadCaps) AuthorizeAndConsumeExchange(ctx context.Context, attempt service.ExchangeAttempt, now time.Time) (service.WorkloadKey, error) {
	ok, err := c.wire.caps.Consume(ctx, "wire-"+base64.RawURLEncoding.EncodeToString(attempt.Nonce), now, now.Add(time.Minute*5))
	if err != nil || !ok {
		return service.WorkloadKey{}, service.ErrForbidden
	}
	return c.wire.workload, nil
}
func (r *relayWire) Exchange(ctx context.Context, in serviceapi.ExchangeCommand) (serviceapi.ExchangeResult, error) {
	out, err := exchange.Exchange(ctx, workloadCaps{r.signer, r}, exchange.ExchangeInput(in))
	return serviceapi.ExchangeResult(out), err
}
func (r *relayWire) VerifyServicePrincipal(token, issuer, audience string, grant service.Grant, now time.Time) (service.PrincipalClaims, error) {
	return r.signer.VerifyServicePrincipal(token, issuer, audience, grant, now)
}
func (r *relayWire) IssueConnectionTicket(ctx context.Context, in domain.IssueConnectionTicketInput) (domain.ConnectionTicket, error) {
	ticket, err := handlers.IssueConnectionTicket(ctx, r.caps, in)
	if err == nil {
		r.issued.Add(1)
	}
	return ticket, err
}

// Only the host-side Control test has the workload private key. The container
// proxy remains pinned to the public exchange routes on its separate listener.
func controlWireInput(t *testing.T, r *wireRoutes, principal, secret, controlToken string, claims domain.PrincipalClaims, wire []byte) []byte {
	t.Helper()
	pub, key, err := ed25519.GenerateKey(rand.Reader)
	if err != nil {
		t.Fatal(err)
	}
	file := filepath.Join(t.TempDir(), "workload")
	if err := os.WriteFile(file, []byte(base64.RawURLEncoding.EncodeToString(key)), 0600); err != nil {
		t.Fatal(err)
	}
	_, issuer, err := ed25519.GenerateKey(rand.Reader)
	if err != nil {
		t.Fatal(err)
	}
	signer, err := signing.NewEd25519Signer(issuer)
	if err != nil {
		t.Fatal(err)
	}
	w := &relayWire{wireRoutes: r, signer: signer, workload: service.WorkloadKey{
		TenantID: "tenant-a", ApplicationKey: "praxis-control", SubjectID: "control-a", KeyID: "control-wire", PublicKey: pub, AuthorizationRevision: "revision-a",
		Permissions: []service.Permission{{Audience: "praxis-identity", Grant: service.Grant{Resource: "connection_ticket", Action: "create"}}},
	}}
	const origin = "https://example.com"
	serviceRoutes, err := serviceapi.NewRoutes(w, origin, 2*time.Minute)
	if err != nil {
		t.Fatal(err)
	}
	routes, err := api.NewRoutes(w, w, origin, time.Minute*2, api.AudienceExchangeConfig{PublicOrigin: origin, TokenTTL: time.Minute * 15})
	if err != nil {
		t.Fatal(err)
	}
	mux := http.NewServeMux()
	mux.Handle("POST /praxis/public/service-principals/exchange", serviceRoutes)
	mux.Handle("POST /praxis/internal/connection-tickets", routes)
	server := httptest.NewServer(mux)
	t.Cleanup(func() {
		server.Close()
		if w.issued.Load() != 2 {
			t.Errorf("Identity issued %d tickets, expected 2", w.issued.Load())
		}
	})
	data, err := json.Marshal(map[string]any{"secret": secret, "controlToken": controlToken, "identity": server.URL, "keyFile": file, "principal": principal, "expires": claims.ExpiresAt, "runtimeKey": claims.PublicKeyThumbprint, "revision": claims.Authorization.AuthorizationRevision, "sdk": json.RawMessage(wire)})
	if err != nil {
		t.Fatal(err)
	}
	return data
}
