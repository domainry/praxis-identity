package runtimeidentity

import (
	"bytes"
	"context"
	"crypto/ed25519"
	"crypto/rand"
	"crypto/tls"
	"crypto/x509"
	"encoding/json"
	"io"
	"math/big"
	"net"
	"net/http"
	"net/http/httptest"
	"os"
	"os/exec"
	"path/filepath"
	"strings"
	"sync/atomic"
	"testing"
	"time"

	domain "github.com/domainry/praxis-identity/internal/domain/runtimeidentity"
	service "github.com/domainry/praxis-identity/internal/domain/serviceidentity"
	handlers "github.com/domainry/praxis-identity/internal/handlers/runtimeidentity"
	api "github.com/domainry/praxis-identity/internal/httpapi/runtimeidentity"
)

type wireCaps struct {
	*SQLStore
	*Ed25519Signer
}

func (wireCaps) ResolveRuntimeAuthorization(_ context.Context, tenant, user string, caps []string) (domain.AuthorizationSnapshot, error) {
	if tenant != "tenant-a" || user != "user-a" || len(caps) != 1 || (caps[0] != domain.RuntimeControlCapability && caps[0] != "model.invoke") {
		return domain.AuthorizationSnapshot{}, domain.ErrForbidden
	}
	a := runtimeAuthorization()
	a.Grants[0].Capability = caps[0]
	return a, nil
}

type wireRoutes struct {
	api.Operations               // Only the two public exchange routes are exposed below.
	caps                         wireCaps
	renewals, successes, denials atomic.Int32
	renewed                      atomic.Pointer[domain.RuntimePrincipalToken]
}

func (r *wireRoutes) VerificationKeys() map[string]ed25519.PublicKey {
	return r.caps.VerificationKeys()
}
func (r *wireRoutes) Consume(ctx context.Context, key string, now, expires time.Time) (bool, error) {
	return r.caps.Consume(ctx, key, now, expires)
}
func (r *wireRoutes) VerifyServicePrincipal(string, string, string, service.Grant, time.Time) (service.PrincipalClaims, error) {
	return service.PrincipalClaims{}, domain.ErrForbidden
}
func (r *wireRoutes) ExchangeBootstrap(ctx context.Context, in domain.ExchangeBootstrapInput) (domain.RuntimePrincipalToken, error) {
	return handlers.ExchangeBootstrap(ctx, r.caps, in)
}
func (r *wireRoutes) ExchangeAudience(ctx context.Context, in api.ExchangeAudienceCommand) (domain.RuntimePrincipalToken, error) {
	token, err := handlers.ExchangeAudience(ctx, r.caps, handlers.ExchangeAudienceInput{BaseClaims: in.BaseClaims, TargetAudience: in.TargetAudience, TargetCapability: in.TargetCapability, Issuer: in.Issuer, TTL: in.TTL, Now: in.Now})
	if err == nil && in.TargetAudience == "praxis-runtime" {
		r.renewed.Store(&token)
		r.renewals.Add(1)
	}
	if err == nil && in.TargetAudience == "praxis-llm-gateway" {
		r.successes.Add(1)
	}
	if err == domain.ErrForbidden && in.TargetAudience == "praxis-git-broker" {
		r.denials.Add(1)
	}
	return token, err
}
func (r *wireRoutes) RecordRuntimeSecurityEvent(ctx context.Context, event domain.SecurityEvent) error {
	return r.caps.RecordRuntimeSecurityEvent(ctx, event)
}

func TestGooseMemberIdentityWire(t *testing.T) {
	bin := os.Getenv("PRAXIS_GOOSE_TEST_BIN")
	if bin == "" {
		t.Skip("requires Goose lib test executable")
	}
	runMemberWire(t, bin, false)
}

func TestGooseMemberContainer(t *testing.T) {
	bin := os.Getenv("PRAXIS_LINUX_GOOSE")
	if bin == "" {
		t.Skip("requires a Linux Goose binary and rootless Podman")
	}
	runMemberWire(t, bin, true)
}

func runMemberWire(t *testing.T, bin string, container bool) {
	_, key, err := ed25519.GenerateKey(rand.Reader)
	if err != nil {
		t.Fatal(err)
	}
	signer, err := NewEd25519Signer(key)
	if err != nil {
		t.Fatal(err)
	}
	r := &wireRoutes{caps: wireCaps{openTestStore(t), signer}}
	const origin = "https://example.com"
	routes, err := api.NewRoutes(r, r, origin, time.Minute*2, api.AudienceExchangeConfig{PublicOrigin: origin, TokenTTL: time.Minute * 15})
	if err != nil {
		t.Fatal(err)
	}
	server := httptest.NewUnstartedServer(http.HandlerFunc(func(w http.ResponseWriter, req *http.Request) {
		if container && req.URL.Path == "/skill-test/v1/responses" {
			skillResponse(w, req)
			return
		}
		if req.URL.Path != "/praxis/public/runtime-principals/exchange" && req.URL.Path != "/praxis/public/runtime-principals/exchange-audience" {
			http.NotFound(w, req)
			return
		}
		routes.ServeHTTP(w, req)
	}))
	cert := startWireTLS(t, server)
	defer server.Close()
	// Simulate only the Node CONNECT broker, pinned to the local TLS listener.
	dir, err := os.MkdirTemp("/tmp", "prx-wire-")
	if err != nil {
		t.Fatal(err)
	}
	defer os.RemoveAll(dir)
	socket := filepath.Join(dir, "proxy.sock")
	listener, err := net.Listen("unix", socket)
	if err != nil {
		t.Fatal(err)
	}
	proxy := &http.Server{ReadHeaderTimeout: 5 * time.Second, Handler: http.HandlerFunc(func(w http.ResponseWriter, req *http.Request) {
		if req.Method != "CONNECT" || req.Host != "example.com:443" {
			http.Error(w, "denied", 403)
			return
		}
		upstream, err := net.DialTimeout("tcp", server.Listener.Addr().String(), time.Second)
		if err != nil {
			http.Error(w, "unavailable", 502)
			return
		}
		defer upstream.Close()
		conn, _, err := w.(http.Hijacker).Hijack()
		if err != nil {
			return
		}
		defer conn.Close()
		io.WriteString(conn, "HTTP/1.1 200 Connection Established\r\n\r\n")
		go func() { io.Copy(upstream, conn); upstream.Close() }()
		io.Copy(conn, upstream)
	})}
	go proxy.Serve(listener)
	defer proxy.Close()
	now := time.Now().UTC()
	input := handlers.IssueBootstrapInput{Spec: domain.BootstrapSpec{
		TenantID: "tenant-a", UserID: "user-a", RuntimeID: "runtime-a", NodeID: "node-a", ExecutionProfile: "standard",
		ImageDigest: "sha256:" + strings.Repeat("a", 64), FencingToken: "fencing-token-0014", Audience: "praxis-runtime", ExpiresAt: now.Add(2 * time.Minute)},
		RequestedCapabilities: []string{domain.RuntimeControlCapability}, CreatedBy: "praxis-control", Now: now}
	if container {
		input.Spec.NodeID = "pool-wire"
	}
	credential, err := handlers.IssueBootstrap(t.Context(), r.caps, input)
	if err != nil {
		t.Fatal(err)
	}

	if container {
		state := memberFixtureState{volumes: map[string]string{
			"/workspaces": t.TempDir(), "/home/praxis": t.TempDir(), "/var/lib/praxis": t.TempDir(),
		}}
		verifyMemberContainer(t, bin, dir, cert, credential, r, &state)
		input.Spec.FencingToken = "fencing-token-0015"
		input.Now = time.Now().UTC()
		next, err := handlers.IssueBootstrap(t.Context(), r.caps, input)
		if err != nil {
			t.Fatal(err)
		}
		verifyMemberContainer(t, bin, dir, cert, next, r, &state)
		return
	}
	der := make([]int, len(cert))
	for i, b := range cert {
		der[i] = int(b)
	}
	payload, err := json.Marshal(map[string]any{"id": credential.BootstrapID, "secret": credential.Secret, "expires": credential.ExpiresAt.UnixMilli(), "socket": socket, "cert": der})
	if err != nil {
		t.Fatal(err)
	}
	ctx, cancel := context.WithTimeout(t.Context(), 30*time.Second)
	defer cancel()
	cmd := exec.CommandContext(ctx, bin, "--ignored", "--exact", "runtime::identity_wire::member_identity_wire")
	cmd.Stdin = bytes.NewReader(payload)
	cmd.Stdout = os.Stdout
	cmd.Stderr = os.Stderr
	if err := cmd.Run(); err != nil {
		t.Fatal(err)
	}
	t.Logf("DPoP renewal=%d model grant=%d Git rejection=%d", r.renewals.Load(), r.successes.Load(), r.denials.Load())
	if r.renewals.Load() != 1 || r.successes.Load() != 1 || r.denials.Load() != 1 {
		t.Fatalf("unexpected audience exchanges: allowed=%d denied=%d", r.successes.Load(), r.denials.Load())
	}
	renewed := r.renewed.Load()
	query := handlers.IntrospectPrincipalInput{AccessToken: renewed.AccessToken, Issuer: origin, Audience: "praxis-runtime", TenantID: "tenant-a", Now: time.Now().UTC()}
	active, err := handlers.IntrospectPrincipal(ctx, r.caps, query)
	if err != nil || !active.Active || active.Claims.RuntimeID != "runtime-a" || active.Claims.UserID != "user-a" || active.Claims.NodeID != "node-a" || active.Claims.PublicKeyThumbprint != renewed.PublicKeyThumbprint {
		t.Fatal("renewed identity lost its binding")
	}
	other := query
	other.TenantID = "tenant-b"
	if _, err := handlers.IntrospectPrincipal(ctx, r.caps, other); err != domain.ErrForbidden {
		t.Fatal("cross-tenant introspection did not fail closed")
	}
	if err := handlers.RevokePrincipal(ctx, r.caps, handlers.RevokePrincipalInput{TenantID: "tenant-a", RuntimeID: "runtime-a", FencingToken: "fencing-token-0014", ActorID: "praxis-control", Now: time.Now().UTC()}); err != nil {
		t.Fatal(err)
	}
	query.Now = time.Now().UTC()
	inactive, err := handlers.IntrospectPrincipal(ctx, r.caps, query)
	if err != nil || inactive.Active {
		t.Fatal("revoked runtime principal still active or unverifiable")
	}
	t.Log("Verified renewed owner, node and key binding, cross-tenant denial and revocation")

}

// Rustls requires a separate end-entity certificate. Do not use the shared
// httptest CA certificate as the server leaf or disable TLS verification.
func startWireTLS(t *testing.T, server *httptest.Server) []byte {
	t.Helper()
	caPublic, caKey, err := ed25519.GenerateKey(rand.Reader)
	if err != nil {
		t.Fatal(err)
	}
	leafPublic, leafKey, err := ed25519.GenerateKey(rand.Reader)
	if err != nil {
		t.Fatal(err)
	}
	now := time.Now()
	ca := &x509.Certificate{SerialNumber: big.NewInt(1), NotBefore: now.Add(-time.Minute), NotAfter: now.Add(time.Hour), IsCA: true, BasicConstraintsValid: true, KeyUsage: x509.KeyUsageCertSign}
	ca.Subject.CommonName = "Praxis wire test CA"
	root, err := x509.CreateCertificate(rand.Reader, ca, ca, caPublic, caKey)
	if err != nil {
		t.Fatal(err)
	}
	site := &x509.Certificate{SerialNumber: big.NewInt(2), NotBefore: ca.NotBefore, NotAfter: ca.NotAfter, DNSNames: []string{"example.com"}, ExtKeyUsage: []x509.ExtKeyUsage{x509.ExtKeyUsageServerAuth}, KeyUsage: x509.KeyUsageDigitalSignature}
	leaf, err := x509.CreateCertificate(rand.Reader, site, ca, leafPublic, caKey)
	if err != nil {
		t.Fatal(err)
	}
	server.TLS = &tls.Config{MinVersion: tls.VersionTLS12, Certificates: []tls.Certificate{{Certificate: [][]byte{leaf}, PrivateKey: leafKey}}}
	server.StartTLS()
	return root
}
