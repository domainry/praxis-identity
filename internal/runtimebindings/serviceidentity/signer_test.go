package serviceidentity

import (
	"crypto/ed25519"
	"crypto/rand"
	"encoding/base64"
	"encoding/json"
	"errors"
	"strings"
	"testing"
	"time"

	domain "github.com/domainry/praxis-identity/internal/domain/serviceidentity"
)

func TestServicePrincipalSignerVerifiesExactAudienceAndGrant(t *testing.T) {
	_, privateKey, err := ed25519.GenerateKey(rand.Reader)
	if err != nil {
		t.Fatal(err)
	}
	signer, err := NewEd25519Signer(privateKey)
	if err != nil {
		t.Fatal(err)
	}
	now := time.Unix(1_800_000_000, 0).UTC()
	grant := domain.Grant{Resource: "runtime_identity_bootstrap", Action: "create"}
	claims := domain.PrincipalClaims{
		Issuer: "https://identity.example.test", Subject: "service:praxis-control",
		Audience: "praxis-identity", TokenID: "dG9rZW4taWRlbnRpZmllcg", TenantID: "tenant-a",
		ApplicationKey: "praxis-control", KeyID: "key-a", AuthorizationRevision: "revision-1",
		Grants: []domain.Grant{grant}, Assurance: domain.WorkloadKeyAssurance,
		IssuedAt: now, ExpiresAt: now.Add(2 * time.Minute),
	}
	token, err := signer.IssueServicePrincipal(claims)
	if err != nil {
		t.Fatal(err)
	}
	verified, err := signer.VerifyServicePrincipal(token, claims.Issuer, claims.Audience, grant, now)
	if err != nil || verified.ApplicationKey != "praxis-control" {
		t.Fatalf("verified=%+v err=%v", verified, err)
	}
	for name, audienceAndGrant := range map[string]struct {
		audience string
		grant    domain.Grant
	}{
		"audience": {audience: "praxis-secret", grant: grant},
		"grant":    {audience: claims.Audience, grant: domain.Grant{Resource: "runtime_identity_principal", Action: "revoke"}},
	} {
		t.Run(name, func(t *testing.T) {
			if _, err := signer.VerifyServicePrincipal(token, claims.Issuer, audienceAndGrant.audience, audienceAndGrant.grant, now); !errors.Is(err, domain.ErrForbidden) {
				t.Fatalf("error=%v", err)
			}
		})
	}
}

func TestServicePrincipalSignerRejectsUnknownHeader(t *testing.T) {
	_, privateKey, err := ed25519.GenerateKey(rand.Reader)
	if err != nil {
		t.Fatal(err)
	}
	signer, err := NewEd25519Signer(privateKey)
	if err != nil {
		t.Fatal(err)
	}
	now := time.Unix(1_800_000_000, 0).UTC()
	grant := domain.Grant{Resource: "connection_ticket", Action: "create"}
	token, err := signer.IssueServicePrincipal(domain.PrincipalClaims{
		Issuer: "https://identity.example.test", Subject: "service:praxis-control", Audience: "praxis-identity",
		TokenID: "dG9rZW4taWRlbnRpZmllcg", TenantID: "tenant-a", ApplicationKey: "praxis-control",
		KeyID: "key-a", AuthorizationRevision: "revision-1", Grants: []domain.Grant{grant},
		Assurance: domain.WorkloadKeyAssurance, IssuedAt: now, ExpiresAt: now.Add(time.Minute),
	})
	if err != nil {
		t.Fatal(err)
	}
	parts := strings.Split(token, ".")
	header, err := base64.RawURLEncoding.DecodeString(parts[0])
	if err != nil {
		t.Fatal(err)
	}
	var value map[string]any
	if err := json.Unmarshal(header, &value); err != nil {
		t.Fatal(err)
	}
	value["unexpected"] = true
	header, err = json.Marshal(value)
	if err != nil {
		t.Fatal(err)
	}
	parts[0] = base64.RawURLEncoding.EncodeToString(header)
	signingInput := parts[0] + "." + parts[1]
	parts[2] = base64.RawURLEncoding.EncodeToString(ed25519.Sign(privateKey, []byte(signingInput)))
	if _, err := signer.VerifyServicePrincipal(strings.Join(parts, "."), "https://identity.example.test", "praxis-identity", grant, now); !errors.Is(err, domain.ErrForbidden) {
		t.Fatalf("error=%v", err)
	}
}
