package serviceidentity

import (
	"context"
	"crypto/ed25519"
	"crypto/rand"
	"errors"
	"testing"
	"time"

	domain "github.com/domainry/praxis-identity/internal/domain/serviceidentity"
)

type authorizationStub struct {
	key      domain.WorkloadKey
	consumed int
	err      error
}

func (stub *authorizationStub) AuthorizeAndConsumeExchange(_ context.Context, _ domain.ExchangeAttempt, _ time.Time) (domain.WorkloadKey, error) {
	stub.consumed++
	return stub.key, stub.err
}

type issuerStub struct {
	claims domain.PrincipalClaims
}

func (stub *issuerStub) IssueServicePrincipal(claims domain.PrincipalClaims) (string, error) {
	stub.claims = claims
	return "short-service-token", nil
}

type exchangeCapsStub struct {
	*authorizationStub
	*issuerStub
}

func (exchangeCapsStub) NewServiceTokenID() (string, error) {
	return "sat_test_token_id_1234", nil
}

func (exchangeCapsStub) VerifyEd25519Signature(publicKey, payload, signature []byte) bool {
	if len(publicKey) != ed25519.PublicKeySize || len(signature) != ed25519.SignatureSize {
		return false
	}
	return ed25519.Verify(ed25519.PublicKey(publicKey), payload, signature)
}

func TestExchangeIssuesOnlyRequestedAuthorizedGrants(t *testing.T) {
	publicKey, privateKey, err := ed25519.GenerateKey(rand.Reader)
	if err != nil {
		t.Fatal(err)
	}
	now := time.Unix(1_800_000_000, 0).UTC()
	grant := domain.Grant{Resource: "runtime_identity_bootstrap", Action: "create"}
	key := domain.WorkloadKey{
		TenantID: "tenant-a", ApplicationKey: "praxis-control", SubjectID: "control-a", KeyID: "key-a",
		PublicKey: publicKey, AuthorizationRevision: "revision-1",
		Permissions: []domain.Permission{{Audience: "praxis-identity", Grant: grant}},
	}
	attempt := domain.ExchangeAttempt{
		TenantID: "tenant-a", ApplicationKey: "praxis-control", KeyID: "key-a", Audience: "praxis-identity",
		Grants: []domain.Grant{grant}, Nonce: []byte("0123456789abcdef0123456789abcdef"), IssuedAt: now,
	}.Normalize()
	attempt.Signature = ed25519.Sign(privateKey, attempt.SigningPayload())
	authorization := &authorizationStub{key: key}
	issuer := &issuerStub{}
	output, err := Exchange(t.Context(), exchangeCapsStub{authorizationStub: authorization, issuerStub: issuer}, ExchangeInput{
		Attempt: attempt, Issuer: "https://identity.example.test", TTL: 2 * time.Minute, Now: now,
	})
	if err != nil {
		t.Fatal(err)
	}
	if output.AccessToken != "short-service-token" || output.TokenType != "Bearer" || authorization.consumed != 1 {
		t.Fatalf("output=%+v consumed=%d", output, authorization.consumed)
	}
	if issuer.claims.Subject != "service:praxis-control" || !issuer.claims.Allows(grant) || issuer.claims.Audience != "praxis-identity" {
		t.Fatalf("claims=%+v", issuer.claims)
	}
	if !output.ExpiresAt.Equal(attempt.IssuedAt.Add(2 * time.Minute)) {
		t.Fatalf("expires_at=%s", output.ExpiresAt)
	}
}

func TestExchangeNeverOutlivesSignedClientWindow(t *testing.T) {
	publicKey, privateKey, err := ed25519.GenerateKey(rand.Reader)
	if err != nil {
		t.Fatal(err)
	}
	serverNow := time.Unix(1_800_000_000, 0).UTC()
	clientIssuedAt := serverNow.Add(-25 * time.Second)
	grant := domain.Grant{Resource: "monitoring.snapshot", Action: "read"}
	key := domain.WorkloadKey{
		TenantID: "tenant-a", ApplicationKey: "praxis-monitoring", SubjectID: "monitoring-a", KeyID: "key-a",
		PublicKey: publicKey, AuthorizationRevision: "revision-1",
		Permissions: []domain.Permission{{Audience: "praxis-console", Grant: grant}},
	}
	attempt := domain.ExchangeAttempt{
		TenantID: "tenant-a", ApplicationKey: "praxis-monitoring", KeyID: "key-a", Audience: "praxis-console",
		Grants: []domain.Grant{grant}, Nonce: []byte("0123456789abcdef0123456789abcdef"), IssuedAt: clientIssuedAt,
	}.Normalize()
	attempt.Signature = ed25519.Sign(privateKey, attempt.SigningPayload())
	issuer := &issuerStub{}
	output, err := Exchange(t.Context(), exchangeCapsStub{authorizationStub: &authorizationStub{key: key}, issuerStub: issuer}, ExchangeInput{
		Attempt: attempt, Issuer: "https://identity.example.test/runtime", TTL: domain.MaxServiceTokenTTL, Now: serverNow,
	})
	if err != nil {
		t.Fatal(err)
	}
	wantExpiresAt := clientIssuedAt.Add(domain.MaxServiceTokenTTL)
	if !output.ExpiresAt.Equal(wantExpiresAt) || !issuer.claims.ExpiresAt.Equal(wantExpiresAt) || output.ExpiresAt.After(serverNow.Add(domain.MaxServiceTokenTTL)) {
		t.Fatalf("expires_at=%s claims_expires_at=%s want=%s", output.ExpiresAt, issuer.claims.ExpiresAt, wantExpiresAt)
	}
}

func TestExchangeDoesNotCallPersistenceForStructurallyInvalidAttempt(t *testing.T) {
	authorization := &authorizationStub{}
	_, err := Exchange(t.Context(), exchangeCapsStub{authorizationStub: authorization, issuerStub: &issuerStub{}}, ExchangeInput{
		Attempt: domain.ExchangeAttempt{}, Issuer: "https://identity.example.test", TTL: time.Minute,
		Now: time.Unix(1_800_000_000, 0).UTC(),
	})
	if !errors.Is(err, domain.ErrInvalid) || authorization.consumed != 0 {
		t.Fatalf("error=%v consumed=%d", err, authorization.consumed)
	}
}

func TestExchangeRejectsAdapterReturningMismatchedWorkload(t *testing.T) {
	publicKey, privateKey, err := ed25519.GenerateKey(rand.Reader)
	if err != nil {
		t.Fatal(err)
	}
	now := time.Unix(1_800_000_000, 0).UTC()
	grant := domain.Grant{Resource: "connection_ticket", Action: "create"}
	attempt := domain.ExchangeAttempt{
		TenantID: "tenant-a", ApplicationKey: "praxis-control", KeyID: "key-a", Audience: "praxis-identity",
		Grants: []domain.Grant{grant}, Nonce: []byte("0123456789abcdef"), IssuedAt: now,
	}.Normalize()
	attempt.Signature = ed25519.Sign(privateKey, attempt.SigningPayload())
	authorization := &authorizationStub{key: domain.WorkloadKey{
		TenantID: "tenant-b", ApplicationKey: "praxis-control", SubjectID: "control-a", KeyID: "key-a",
		PublicKey: publicKey, AuthorizationRevision: "revision-1",
		Permissions: []domain.Permission{{Audience: "praxis-identity", Grant: grant}},
	}}
	_, err = Exchange(t.Context(), exchangeCapsStub{authorizationStub: authorization, issuerStub: &issuerStub{}}, ExchangeInput{
		Attempt: attempt, Issuer: "https://identity.example.test", TTL: time.Minute, Now: now,
	})
	if !errors.Is(err, domain.ErrForbidden) {
		t.Fatalf("error=%v", err)
	}
}
