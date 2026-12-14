package serviceidentity

import (
	"crypto/ed25519"
	"crypto/rand"
	"errors"
	"testing"
	"time"
)

func TestExchangeAttemptBindsTenantAudienceAndExactGrants(t *testing.T) {
	publicKey, privateKey, err := ed25519.GenerateKey(rand.Reader)
	if err != nil {
		t.Fatal(err)
	}
	now := time.Unix(1_800_000_000, 0).UTC()
	key := WorkloadKey{
		TenantID: "tenant-a", ApplicationKey: "praxis-control", SubjectID: "control-a", KeyID: "key-a",
		PublicKey: publicKey, AuthorizationRevision: "revision-1",
		Permissions: []Permission{
			{Audience: "praxis-identity", Grant: Grant{Resource: "connection_ticket", Action: "create"}},
			{Audience: "praxis-identity", Grant: Grant{Resource: "runtime_identity_bootstrap", Action: "create"}},
		},
	}
	attempt := ExchangeAttempt{
		TenantID: "tenant-a", ApplicationKey: "praxis-control", KeyID: "key-a", Audience: "praxis-identity",
		Grants: []Grant{{Resource: "runtime_identity_bootstrap", Action: "create"}},
		Nonce:  []byte("0123456789abcdef0123456789abcdef"), IssuedAt: now,
	}.Normalize()
	attempt.Signature = ed25519.Sign(privateKey, attempt.SigningPayload())
	verifyEd25519 := func(pub, msg, sig []byte) bool {
		return len(pub) == ed25519.PublicKeySize && len(sig) == ed25519.SignatureSize && ed25519.Verify(ed25519.PublicKey(pub), msg, sig)
	}
	if err := attempt.Verify(key, now, verifyEd25519); err != nil {
		t.Fatalf("valid exchange rejected: %v", err)
	}

	for name, mutate := range map[string]func(*ExchangeAttempt){
		"tenant":   func(value *ExchangeAttempt) { value.TenantID = "tenant-b" },
		"audience": func(value *ExchangeAttempt) { value.Audience = "praxis-secret" },
		"grant":    func(value *ExchangeAttempt) { value.Grants[0].Action = "revoke" },
		"nonce":    func(value *ExchangeAttempt) { value.Nonce[0] ^= 0xff },
	} {
		t.Run(name, func(t *testing.T) {
			tampered := attempt
			tampered.Grants = append([]Grant(nil), attempt.Grants...)
			tampered.Nonce = append([]byte(nil), attempt.Nonce...)
			mutate(&tampered)
			if err := tampered.Verify(key, now, verifyEd25519); !errors.Is(err, ErrForbidden) {
				t.Fatalf("tampered exchange error=%v", err)
			}
		})
	}
}

func TestExchangeAttemptRejectsExpiredOrDuplicateGrant(t *testing.T) {
	now := time.Unix(1_800_000_000, 0).UTC()
	grant := Grant{Resource: "runtime_identity_bootstrap", Action: "create"}
	attempt := ExchangeAttempt{
		TenantID: "tenant-a", ApplicationKey: "praxis-control", KeyID: "key-a", Audience: "praxis-identity",
		Grants: []Grant{grant, grant}, Nonce: []byte("0123456789abcdef"), IssuedAt: now.Add(-time.Minute),
		Signature: make([]byte, ed25519.SignatureSize),
	}
	if err := attempt.Validate(now); !errors.Is(err, ErrInvalid) && !errors.Is(err, ErrForbidden) {
		t.Fatalf("invalid exchange error=%v", err)
	}
}

func TestWorkloadKeyRejectsPermissionEscalation(t *testing.T) {
	publicKey, _, err := ed25519.GenerateKey(rand.Reader)
	if err != nil {
		t.Fatal(err)
	}
	key := WorkloadKey{
		TenantID: "tenant-a", ApplicationKey: "praxis-control", SubjectID: "control-a", KeyID: "key-a",
		PublicKey: publicKey, AuthorizationRevision: "revision-1",
		Permissions: []Permission{{Audience: "praxis-identity", Grant: Grant{Resource: "connection_ticket", Action: "create"}}},
	}
	if key.Authorizes("praxis-identity", []Grant{{Resource: "runtime_identity_principal", Action: "revoke"}}) {
		t.Fatal("undeclared service grant was authorized")
	}
	if key.Authorizes("praxis-secret", []Grant{{Resource: "connection_ticket", Action: "create"}}) {
		t.Fatal("declared grant was accepted for the wrong audience")
	}
}

func TestRotateWorkloadKeyPreservesSourceIdentityAndPermissions(t *testing.T) {
	sourcePublicKey, _, err := ed25519.GenerateKey(rand.Reader)
	if err != nil {
		t.Fatal(err)
	}
	rotatedPublicKey, _, err := ed25519.GenerateKey(rand.Reader)
	if err != nil {
		t.Fatal(err)
	}
	now := time.Unix(1_800_000_000, 0).UTC()
	source := WorkloadKey{
		TenantID: "tenant-a", ApplicationKey: "praxis-control", SubjectID: "control-a", KeyID: "key-old",
		PublicKey: sourcePublicKey, AuthorizationRevision: "revision-old",
		Permissions: []Permission{{Audience: "praxis-identity", Grant: Grant{Resource: "connection_ticket", Action: "create"}}},
		ExpiresAt:   now.Add(-time.Minute),
	}
	rotated, err := RotateWorkloadKey(source, "key-new", rotatedPublicKey, now.Add(time.Hour), now)
	if err != nil {
		t.Fatal(err)
	}
	if rotated.TenantID != source.TenantID || rotated.ApplicationKey != source.ApplicationKey || rotated.SubjectID != source.SubjectID ||
		rotated.KeyID != "key-new" || !rotated.Authorizes("praxis-identity", []Grant{{Resource: "connection_ticket", Action: "create"}}) ||
		rotated.Authorizes("praxis-identity", []Grant{{Resource: "runtime_identity_principal", Action: "revoke"}}) ||
		rotated.AuthorizationRevision == "" || rotated.AuthorizationRevision == source.AuthorizationRevision {
		t.Fatalf("rotated=%+v", rotated)
	}
	if _, err := RotateWorkloadKey(source, source.KeyID, rotatedPublicKey, now.Add(time.Hour), now); !errors.Is(err, ErrInvalid) {
		t.Fatalf("same key ID rotation error=%v", err)
	}
}

func TestExchangeSigningPayloadCrossLanguageVector(t *testing.T) {
	attempt := ExchangeAttempt{
		TenantID: "tenant-a", ApplicationKey: "praxis-control", KeyID: "key-a", Audience: "praxis-identity",
		Grants: []Grant{{Resource: "runtime_identity_bootstrap", Action: "create"}},
		Nonce:  []byte("0123456789abcdef"), IssuedAt: time.UnixMilli(1_700_000_000_123).UTC(),
	}
	expected := "praxis-service-principal-exchange-v1\ntenant-a\npraxis-control\nkey-a\npraxis-identity\n1700000000123\nMDEyMzQ1Njc4OWFiY2RlZg\ngrant:cnVudGltZV9pZGVudGl0eV9ib290c3RyYXA:Y3JlYXRl"
	if actual := string(attempt.SigningPayload()); actual != expected {
		t.Fatalf("payload=%q", actual)
	}
}
