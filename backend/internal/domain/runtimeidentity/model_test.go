package runtimeidentity

import (
	"crypto/ed25519"
	"crypto/rand"
	"encoding/base64"
	"errors"
	"testing"
	"time"
)

func TestBootstrapSpecNormalizesAndValidatesBoundedScope(t *testing.T) {
	now := time.Date(2026, 12, 8, 1, 0, 0, 0, time.UTC)
	spec := BootstrapSpec{
		TenantID: " tenant-a ", UserID: " user-a ", RuntimeID: " runtime-a ", ExecutionProfile: " standard ", NodeID: " node-a ",
		ImageDigest:  " SHA256:AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA ",
		FencingToken: " fencing-token-0001 ", Audience: " praxis-gateway ",
		Authorization: AuthorizationSnapshot{AuthorizationRevision: " revision-1 ", Grants: []CapabilityGrant{
			{Capability: " model.invoke ", DataScopes: []string{" owner ", "org"}},
			{Capability: "artifact.read", DataScopes: []string{"owner"}},
		}}, ExpiresAt: now.Add(MaxBootstrapTTL),
	}.Normalize()
	if err := spec.Validate(now); err != nil {
		t.Fatalf("valid spec rejected: %v", err)
	}
	if capabilities := spec.Authorization.Capabilities(); len(capabilities) != 2 || capabilities[0] != "artifact.read" || capabilities[1] != "model.invoke" {
		t.Fatalf("capabilities=%v", capabilities)
	}
	invalid := spec
	invalid.ExpiresAt = now.Add(MaxBootstrapTTL + time.Nanosecond)
	if !errors.Is(invalid.Validate(now), ErrInvalid) {
		t.Fatal("overlong bootstrap TTL accepted")
	}
	invalid = spec
	invalid.ExecutionProfile = ""
	if !errors.Is(invalid.Validate(now), ErrInvalid) {
		t.Fatal("empty execution profile accepted")
	}
	invalid = spec
	invalid.ImageDigest = "sha256:not-a-digest"
	if !errors.Is(invalid.Validate(now), ErrInvalid) {
		t.Fatal("invalid image digest accepted")
	}
	kubernetes := spec
	kubernetes.NodeID = ""
	if err := kubernetes.Validate(now); err != nil {
		t.Fatalf("node-independent Kubernetes bootstrap rejected: %v", err)
	}
	invalid = spec
	invalid.NodeID = "invalid node"
	if !errors.Is(invalid.Validate(now), ErrInvalid) {
		t.Fatal("malformed optional node identity accepted")
	}
}

func TestBootstrapProofBindsIDKeyAndNonce(t *testing.T) {
	publicKey, privateKey, err := ed25519.GenerateKey(rand.Reader)
	if err != nil {
		t.Fatal(err)
	}
	nonce := make([]byte, 24)
	if _, err := rand.Read(nonce); err != nil {
		t.Fatal(err)
	}
	exchange := BootstrapExchange{
		BootstrapID: "rtb_example", PublicKey: publicKey, Nonce: nonce, Now: time.Now().UTC(),
	}
	exchange.Signature = ed25519.Sign(privateKey, BootstrapProof(exchange.BootstrapID, exchange.PublicKey, exchange.Nonce))
	verifyEd25519 := func(pub, msg, sig []byte) bool {
		return len(pub) == ed25519.PublicKeySize && len(sig) == ed25519.SignatureSize && ed25519.Verify(ed25519.PublicKey(pub), msg, sig)
	}
	if err := exchange.ValidateProof(verifyEd25519); err != nil {
		t.Fatalf("valid proof rejected: %v", err)
	}
	exchange.Nonce[0] ^= 1
	if !errors.Is(exchange.ValidateProof(verifyEd25519), ErrForbidden) {
		t.Fatal("proof with changed nonce accepted")
	}
}

func TestThumbprintAndClaimsAreStableAndScoped(t *testing.T) {
	publicKey, _, err := ed25519.GenerateKey(rand.Reader)
	if err != nil {
		t.Fatal(err)
	}
	thumbprint, err := PublicKeyThumbprint(publicKey)
	if err != nil {
		t.Fatal(err)
	}
	if decoded, err := base64.RawURLEncoding.DecodeString(thumbprint); err != nil || len(decoded) != 32 {
		t.Fatalf("thumbprint=%q err=%v", thumbprint, err)
	}
	consumedAt := time.Date(2026, 12, 8, 1, 2, 3, 0, time.UTC)
	bootstrap := Bootstrap{
		BootstrapID: "rtb_stable", ConsumedAt: consumedAt, PublicKeyThumbprint: thumbprint,
		Spec: BootstrapSpec{TenantID: "tenant-a", UserID: "user-a", RuntimeID: "runtime-a", ExecutionProfile: "standard", NodeID: "node-a",
			ImageDigest:  "sha256:aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
			FencingToken: "fencing-token-0001", Audience: "praxis-gateway", Authorization: testAuthorization()},
	}
	first, err := ClaimsFromBootstrap(bootstrap, "https://identity.example.com/runtime/", 15*time.Minute)
	if err != nil {
		t.Fatal(err)
	}
	second, err := ClaimsFromBootstrap(bootstrap, "https://identity.example.com/runtime", 15*time.Minute)
	if err != nil {
		t.Fatal(err)
	}
	if first.TokenID != second.TokenID || first.Subject != "runtime:runtime-a" || first.ExpiresAt != consumedAt.Add(15*time.Minute) || first.PublicKeyThumbprint != thumbprint {
		t.Fatalf("claims=%+v second=%+v", first, second)
	}
	if first.ExecutionProfile != "standard" || first.Assurance != RuntimeKeyAssurance || first.Authorization.AuthorizationRevision != "revision-1" {
		t.Fatalf("authorization=%+v assurance=%q", first.Authorization, first.Assurance)
	}
	if !ValidFencingRevision(first.FencingRevision) || first.FencingRevision == bootstrap.Spec.FencingToken {
		t.Fatalf("fencing revision=%q", first.FencingRevision)
	}
}

func testAuthorization() AuthorizationSnapshot {
	return AuthorizationSnapshot{AuthorizationRevision: "revision-1", Grants: []CapabilityGrant{{Capability: "model.invoke", DataScopes: []string{"owner"}}}}
}
