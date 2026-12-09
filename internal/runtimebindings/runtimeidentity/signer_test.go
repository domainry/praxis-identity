package runtimeidentity

import (
	"crypto/ed25519"
	"crypto/rand"
	"encoding/base64"
	"encoding/json"
	"os"
	"path/filepath"
	"strings"
	"testing"
	"time"

	domain "github.com/domainry/praxis-identity/internal/domain/runtimeidentity"
)

func TestSignerIssuesVerifiableRuntimeTokenWithoutBootstrapSecret(t *testing.T) {
	publicKey, privateKey, err := ed25519.GenerateKey(rand.Reader)
	if err != nil {
		t.Fatal(err)
	}
	signer, err := NewEd25519Signer(privateKey)
	if err != nil {
		t.Fatal(err)
	}
	issuedAt := time.Date(2026, 12, 8, 1, 2, 3, 0, time.UTC)
	thumbprint := base64.RawURLEncoding.EncodeToString(make([]byte, 32))
	token, err := signer.Issue(validSignerClaims(issuedAt, thumbprint))
	if err != nil {
		t.Fatal(err)
	}
	parts := strings.Split(token, ".")
	if len(parts) != 3 {
		t.Fatalf("token parts=%d", len(parts))
	}
	header, err := base64.RawURLEncoding.DecodeString(parts[0])
	if err != nil || !strings.Contains(string(header), `"typ":"praxis-runtime+jwt"`) {
		t.Fatalf("runtime token header=%s err=%v", header, err)
	}
	signature, err := base64.RawURLEncoding.DecodeString(parts[2])
	if err != nil || !ed25519.Verify(publicKey, []byte(parts[0]+"."+parts[1]), signature) {
		t.Fatal("runtime token signature is invalid")
	}
	payload, err := base64.RawURLEncoding.DecodeString(parts[1])
	if err != nil {
		t.Fatal(err)
	}
	if strings.Contains(string(payload), `"bootstrap_secret":`) || strings.Contains(string(payload), `"secret":`) {
		t.Fatalf("sensitive bootstrap material leaked into token: %s", payload)
	}
	if strings.Contains(string(payload), `"fencing_token":`) || strings.Contains(string(payload), "fencing-token-0001") {
		t.Fatalf("raw fencing token leaked into Runtime Principal: %s", payload)
	}
	var claims map[string]any
	if json.Unmarshal(payload, &claims) != nil || claims["principal_type"] != "runtime" || claims["tenant_id"] != "tenant-a" || claims["runtime_id"] != "runtime-a" || claims["execution_profile"] != "standard" {
		t.Fatalf("claims=%v", claims)
	}
	if claims["acr"] != domain.RuntimeKeyAssurance || claims["authorization"].(map[string]any)["authorization_revision"] != "revision-a" {
		t.Fatalf("authorization claims=%v", claims)
	}
	confirmation, ok := claims["cnf"].(map[string]any)
	if !ok || confirmation["jkt"] != thumbprint {
		t.Fatalf("confirmation=%v", claims["cnf"])
	}
	verified, err := signer.Verify(token, "https://identity.example.com/runtime", "praxis-gateway", issuedAt.Add(time.Minute))
	if err != nil || verified.RuntimeID != "runtime-a" || verified.TenantID != "tenant-a" || verified.ExecutionProfile != "standard" {
		t.Fatalf("verified=%+v err=%v", verified, err)
	}
	if _, err := signer.Verify(token, "https://identity.example.com/runtime", "other-audience", issuedAt.Add(time.Minute)); err == nil {
		t.Fatal("wrong audience accepted")
	}
	if _, err := signer.Verify(token+"tampered", "https://identity.example.com/runtime", "praxis-gateway", issuedAt.Add(time.Minute)); err == nil {
		t.Fatal("tampered token accepted")
	}
	if _, err := signer.Verify(token, "https://identity.example.com/runtime", "praxis-gateway", issuedAt.Add(16*time.Minute)); err == nil {
		t.Fatal("expired token accepted")
	}
}

func TestSignerIssuesAudienceAndRouteBoundConnectionTicket(t *testing.T) {
	_, privateKey, err := ed25519.GenerateKey(rand.Reader)
	if err != nil {
		t.Fatal(err)
	}
	signer, err := NewEd25519Signer(privateKey)
	if err != nil {
		t.Fatal(err)
	}
	issuedAt := time.Date(2026, 12, 8, 1, 2, 3, 0, time.UTC)
	claims := domain.ConnectionTicketClaims{
		Issuer: "https://identity.example.com/runtime", Subject: "runtime:runtime-a", Audience: "praxis-relay",
		AuthorizedParty: "service:praxis-control", TokenID: "cti_example", TenantID: "tenant-a", UserID: "user-a",
		RuntimeID: "runtime-a", ExecutionProfile: "standard", NodeID: "node-a", RouteID: "route-a", AuthorizationRevision: "revision-a",
		Purpose: "relay_client_proxy", ProofKeyThumbprint: base64.RawURLEncoding.EncodeToString(make([]byte, 32)),
		IssuedAt: issuedAt, ExpiresAt: issuedAt.Add(time.Minute),
	}
	token, err := signer.IssueConnectionTicket(claims)
	if err != nil {
		t.Fatal(err)
	}
	verified, err := signer.VerifyConnectionTicket(token, claims.Issuer, claims.Audience, issuedAt.Add(30*time.Second))
	if err != nil || verified.RouteID != "route-a" || verified.Purpose != "relay_client_proxy" || verified.UserID != "user-a" || verified.AuthorizedParty != "service:praxis-control" || verified.ProofKeyThumbprint != claims.ProofKeyThumbprint {
		t.Fatalf("verified=%+v err=%v", verified, err)
	}
	if _, err := signer.VerifyConnectionTicket(token, claims.Issuer, "praxis-control", issuedAt.Add(30*time.Second)); err == nil {
		t.Fatal("connection ticket accepted for wrong audience")
	}
	if _, err := signer.Verify(token, claims.Issuer, claims.Audience, issuedAt.Add(30*time.Second)); err == nil {
		t.Fatal("connection ticket accepted as Runtime Principal")
	}
}

func validSignerClaims(issuedAt time.Time, thumbprint string) domain.PrincipalClaims {
	fencingRevision, err := domain.FencingRevision("fencing-token-0001")
	if err != nil {
		panic(err)
	}
	return domain.PrincipalClaims{
		Issuer: "https://identity.example.com/runtime", Subject: "runtime:runtime-a", Audience: "praxis-gateway",
		TokenID: base64.RawURLEncoding.EncodeToString(make([]byte, 16)), TenantID: "tenant-a", UserID: "user-a",
		RuntimeID: "runtime-a", ExecutionProfile: "standard", NodeID: "node-a",
		ImageDigest:     "sha256:aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
		FencingRevision: fencingRevision, Authorization: runtimeAuthorization(), Assurance: domain.RuntimeKeyAssurance,
		PublicKeyThumbprint: thumbprint, IssuedAt: issuedAt, ExpiresAt: issuedAt.Add(15 * time.Minute),
	}
}

func runtimeAuthorization() domain.AuthorizationSnapshot {
	return domain.AuthorizationSnapshot{AuthorizationRevision: "revision-a", Grants: []domain.CapabilityGrant{{Capability: "model.invoke", DataScopes: []string{"owner"}}}}
}

func TestLoadSignerRejectsLooseAndSymlinkedKeyFiles(t *testing.T) {
	_, privateKey, err := ed25519.GenerateKey(rand.Reader)
	if err != nil {
		t.Fatal(err)
	}
	directory := t.TempDir()
	keyPath := filepath.Join(directory, "runtime.key")
	if err := os.WriteFile(keyPath, []byte(base64.RawURLEncoding.EncodeToString(privateKey)), 0o600); err != nil {
		t.Fatal(err)
	}
	if _, err := LoadEd25519Signer(keyPath); err != nil {
		t.Fatalf("secure key rejected: %v", err)
	}
	if err := os.Chmod(keyPath, 0o644); err != nil {
		t.Fatal(err)
	}
	if _, err := LoadEd25519Signer(keyPath); err == nil {
		t.Fatal("group-readable signing key accepted")
	}
	if err := os.Chmod(keyPath, 0o600); err != nil {
		t.Fatal(err)
	}
	symlinkPath := filepath.Join(directory, "runtime-link.key")
	if err := os.Symlink(keyPath, symlinkPath); err != nil {
		t.Fatal(err)
	}
	if _, err := LoadEd25519Signer(symlinkPath); err == nil {
		t.Fatal("symlinked signing key accepted")
	}
}

func TestSignerRotationVerifiesTrustedPreviousKeyAndRevokesOnRemoval(t *testing.T) {
	oldPublic, oldPrivate, err := ed25519.GenerateKey(rand.Reader)
	if err != nil {
		t.Fatal(err)
	}
	_, newPrivate, err := ed25519.GenerateKey(rand.Reader)
	if err != nil {
		t.Fatal(err)
	}
	oldSigner, err := NewEd25519Signer(oldPrivate)
	if err != nil {
		t.Fatal(err)
	}
	issuedAt := time.Date(2026, 12, 8, 1, 2, 3, 0, time.UTC)
	oldToken, err := oldSigner.Issue(validSignerClaims(issuedAt, base64.RawURLEncoding.EncodeToString(make([]byte, 32))))
	if err != nil {
		t.Fatal(err)
	}
	directory := t.TempDir()
	newPrivatePath := filepath.Join(directory, "new-private.key")
	oldPublicPath := filepath.Join(directory, "old-public.key")
	if err := os.WriteFile(newPrivatePath, []byte(base64.RawURLEncoding.EncodeToString(newPrivate)), 0o600); err != nil {
		t.Fatal(err)
	}
	if err := os.WriteFile(oldPublicPath, []byte(base64.RawURLEncoding.EncodeToString(oldPublic)), 0o644); err != nil {
		t.Fatal(err)
	}
	rotated, err := LoadEd25519Signer(newPrivatePath, oldPublicPath)
	if err != nil {
		t.Fatal(err)
	}
	if _, err := rotated.Verify(oldToken, "https://identity.example.com/runtime", "praxis-gateway", issuedAt.Add(time.Minute)); err != nil {
		t.Fatalf("trusted previous key rejected: %v", err)
	}
	if keys := rotated.JSONWebKeySet().Keys; len(keys) != 2 || keys[0].KeyID != rotated.keyID || keys[1].KeyID != oldSigner.keyID {
		t.Fatalf("jwks=%+v", keys)
	}
	revoked, err := LoadEd25519Signer(newPrivatePath)
	if err != nil {
		t.Fatal(err)
	}
	if _, err := revoked.Verify(oldToken, "https://identity.example.com/runtime", "praxis-gateway", issuedAt.Add(time.Minute)); err == nil {
		t.Fatal("removed verification key still accepted")
	}
}
