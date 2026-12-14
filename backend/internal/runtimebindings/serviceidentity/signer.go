package serviceidentity

import (
	"crypto/ed25519"
	"crypto/rand"
	"crypto/sha256"
	"encoding/base64"
	"encoding/hex"
	"encoding/json"
	"errors"
	"strings"
	"time"

	publicidentity "github.com/domainry/praxis-identity-sdk/serviceidentity"
	domain "github.com/domainry/praxis-identity/internal/domain/serviceidentity"
	keymaterial "github.com/domainry/praxis-identity/internal/runtimebindings/runtimeidentity/keymaterial"
)

type Ed25519Signer struct {
	keyID            string
	privateKey       ed25519.PrivateKey
	verificationKeys map[string]ed25519.PublicKey
}

func LoadEd25519Signer(path string, previousPublicKeyPaths ...string) (*Ed25519Signer, error) {
	privateKey, err := loadPrivateKey(path)
	if err != nil {
		return nil, err
	}
	signer, err := NewEd25519Signer(privateKey)
	if err != nil {
		return nil, err
	}
	for _, previousPath := range previousPublicKeyPaths {
		publicKey, err := loadPublicKey(previousPath)
		if err != nil {
			return nil, err
		}
		keyID := publicKeyID(publicKey)
		if _, duplicate := signer.verificationKeys[keyID]; duplicate {
			return nil, errors.New("service principal verification key is duplicated")
		}
		signer.verificationKeys[keyID] = publicKey
	}
	return signer, nil
}

func NewEd25519Signer(privateKey ed25519.PrivateKey) (*Ed25519Signer, error) {
	if len(privateKey) != ed25519.PrivateKeySize {
		return nil, domain.ErrInvalid
	}
	copyKey := append(ed25519.PrivateKey(nil), privateKey...)
	publicKey := append(ed25519.PublicKey(nil), copyKey.Public().(ed25519.PublicKey)...)
	keyID := publicKeyID(publicKey)
	return &Ed25519Signer{
		keyID: keyID, privateKey: copyKey,
		verificationKeys: map[string]ed25519.PublicKey{keyID: publicKey},
	}, nil
}

func (*Ed25519Signer) NewServiceTokenID() (string, error) {
	value := make([]byte, 16)
	if _, err := rand.Read(value); err != nil {
		return "", err
	}
	return "sat_" + base64.RawURLEncoding.EncodeToString(value), nil
}

func (*Ed25519Signer) VerifyEd25519Signature(publicKey, payload, signature []byte) bool {
	if len(publicKey) != ed25519.PublicKeySize || len(signature) != ed25519.SignatureSize {
		return false
	}
	return ed25519.Verify(ed25519.PublicKey(publicKey), payload, signature)
}

func (signer *Ed25519Signer) IssueServicePrincipal(claims domain.PrincipalClaims) (string, error) {
	claims = claims.Normalize()
	if signer == nil || len(signer.privateKey) != ed25519.PrivateKeySize || claims.Validate(claims.IssuedAt) != nil {
		return "", domain.ErrInvalid
	}
	header, err := json.Marshal(struct {
		Algorithm string `json:"alg"`
		KeyID     string `json:"kid"`
		Type      string `json:"typ"`
	}{Algorithm: "EdDSA", KeyID: signer.keyID, Type: "praxis-service+jwt"})
	if err != nil {
		return "", err
	}
	payload, err := json.Marshal(struct {
		Issuer                string         `json:"iss"`
		Subject               string         `json:"sub"`
		Audience              string         `json:"aud"`
		ExpiresAt             int64          `json:"exp"`
		IssuedAt              int64          `json:"iat"`
		NotBefore             int64          `json:"nbf"`
		TokenID               string         `json:"jti"`
		Principal             string         `json:"principal_type"`
		TenantID              string         `json:"tenant_id"`
		ApplicationKey        string         `json:"application_key"`
		KeyID                 string         `json:"workload_key_id"`
		AuthorizationRevision string         `json:"authorization_revision"`
		Grants                []domain.Grant `json:"grants"`
		Assurance             string         `json:"acr"`
		Methods               []string       `json:"amr"`
	}{
		Issuer: claims.Issuer, Subject: claims.Subject, Audience: claims.Audience,
		ExpiresAt: claims.ExpiresAt.Unix(), IssuedAt: claims.IssuedAt.Unix(), NotBefore: claims.IssuedAt.Unix(),
		TokenID: claims.TokenID, Principal: "service", TenantID: claims.TenantID,
		ApplicationKey: claims.ApplicationKey, KeyID: claims.KeyID,
		AuthorizationRevision: claims.AuthorizationRevision, Grants: claims.Grants,
		Assurance: claims.Assurance, Methods: []string{"workload_key"},
	})
	if err != nil {
		return "", err
	}
	encodedHeader := base64.RawURLEncoding.EncodeToString(header)
	encodedPayload := base64.RawURLEncoding.EncodeToString(payload)
	signingInput := encodedHeader + "." + encodedPayload
	signature := ed25519.Sign(signer.privateKey, []byte(signingInput))
	return signingInput + "." + base64.RawURLEncoding.EncodeToString(signature), nil
}

func (signer *Ed25519Signer) VerifyServicePrincipal(token, issuer, audience string, grant domain.Grant, now time.Time) (domain.PrincipalClaims, error) {
	if signer == nil || len(signer.verificationKeys) == 0 || grant.Normalize().Validate() != nil {
		return domain.PrincipalClaims{}, domain.ErrForbidden
	}
	verifier, err := publicidentity.NewVerifier(issuer, signer.verificationKeys)
	if err != nil {
		return domain.PrincipalClaims{}, domain.ErrForbidden
	}
	verified, err := verifier.Verify(token, audience, publicidentity.Grant{Resource: grant.Resource, Action: grant.Action}, now)
	if err != nil {
		return domain.PrincipalClaims{}, domain.ErrForbidden
	}
	grants := make([]domain.Grant, 0, len(verified.Grants))
	for _, verifiedGrant := range verified.Grants {
		grants = append(grants, domain.Grant{Resource: verifiedGrant.Resource, Action: verifiedGrant.Action})
	}
	return domain.PrincipalClaims{
		Issuer: verified.Issuer, Subject: verified.Subject, Audience: verified.Audience,
		TokenID: verified.TokenID, TenantID: verified.TenantID, ApplicationKey: verified.ApplicationKey,
		KeyID: verified.WorkloadKeyID, AuthorizationRevision: verified.AuthorizationRevision,
		Grants: grants, Assurance: verified.Assurance, IssuedAt: verified.IssuedAt, ExpiresAt: verified.ExpiresAt,
	}.Normalize(), nil
}

func loadPrivateKey(path string) (ed25519.PrivateKey, error) {
	decoded, err := readKeyFile(path, ed25519.PrivateKeySize, true)
	if err != nil {
		return nil, err
	}
	return ed25519.PrivateKey(decoded), nil
}

func loadPublicKey(path string) (ed25519.PublicKey, error) {
	decoded, err := readKeyFile(path, ed25519.PublicKeySize, false)
	if err != nil {
		return nil, err
	}
	return ed25519.PublicKey(decoded), nil
}

func readKeyFile(path string, size int, private bool) ([]byte, error) {
	path = strings.TrimSpace(path)
	encoded, err := keymaterial.Read(path, keymaterial.Policy{
		Label: "service principal signing key", Maximum: 512, Private: private,
	})
	if err != nil {
		return nil, err
	}
	decoded, err := base64.RawURLEncoding.DecodeString(strings.TrimSpace(string(encoded)))
	if err != nil {
		decoded, err = base64.StdEncoding.DecodeString(strings.TrimSpace(string(encoded)))
	}
	if err != nil || len(decoded) != size {
		return nil, errors.New("service principal signing key file has invalid Ed25519 material")
	}
	return append([]byte(nil), decoded...), nil
}

func publicKeyID(publicKey ed25519.PublicKey) string {
	digest := sha256.Sum256(publicKey)
	return hex.EncodeToString(digest[:8])
}
