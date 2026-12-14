package resourcedelegation

import (
	"crypto/ed25519"
	"crypto/sha256"
	"encoding/base64"
	"encoding/hex"
	"encoding/json"
	"errors"
	"strings"

	"github.com/domainry/praxis-identity-sdk/delegatedaccess"
	domain "github.com/domainry/praxis-identity/internal/domain/resourcedelegation"
	keymaterial "github.com/domainry/praxis-identity/internal/runtimebindings/runtimeidentity/keymaterial"
)

const delegatedAccessTokenType = "praxis-delegated-access+jwt"

type DelegatedAccessSigner struct {
	keyID      string
	privateKey ed25519.PrivateKey
}

func LoadDelegatedAccessSigner(path string) (*DelegatedAccessSigner, error) {
	encoded, err := keymaterial.Read(strings.TrimSpace(path), keymaterial.Policy{
		Label: "delegated access signing key", Maximum: 512, Private: true,
	})
	if err != nil {
		return nil, err
	}
	decoded, err := base64.RawURLEncoding.DecodeString(strings.TrimSpace(string(encoded)))
	if err != nil {
		decoded, err = base64.StdEncoding.DecodeString(strings.TrimSpace(string(encoded)))
	}
	if err != nil || len(decoded) != ed25519.PrivateKeySize {
		return nil, errors.New("delegated access signing key must contain Ed25519 private key material")
	}
	return NewDelegatedAccessSigner(ed25519.PrivateKey(decoded))
}

func NewDelegatedAccessSigner(privateKey ed25519.PrivateKey) (*DelegatedAccessSigner, error) {
	if len(privateKey) != ed25519.PrivateKeySize {
		return nil, domain.ErrInvalid
	}
	copyKey := append(ed25519.PrivateKey(nil), privateKey...)
	publicKey := copyKey.Public().(ed25519.PublicKey)
	digest := sha256.Sum256(publicKey)
	return &DelegatedAccessSigner{keyID: hex.EncodeToString(digest[:8]), privateKey: copyKey}, nil
}

func (signer *DelegatedAccessSigner) IssueDelegatedAccess(claims domain.AccessClaims) (string, error) {
	claims = claims.Normalize()
	if signer == nil || len(signer.privateKey) != ed25519.PrivateKeySize || claims.Validate(claims.IssuedAt) != nil {
		return "", domain.ErrInvalid
	}
	header, err := json.Marshal(struct {
		Algorithm string `json:"alg"`
		KeyID     string `json:"kid"`
		Type      string `json:"typ"`
	}{Algorithm: "EdDSA", KeyID: signer.keyID, Type: delegatedAccessTokenType})
	if err != nil {
		return "", err
	}
	type actorClaims struct {
		Subject               string `json:"sub"`
		ApplicationKey        string `json:"application_key"`
		CredentialID          string `json:"credential_id"`
		AuthorizationRevision string `json:"authorization_revision"`
	}
	payload, err := json.Marshal(struct {
		Issuer                string      `json:"iss"`
		Subject               string      `json:"sub"`
		Audience              string      `json:"aud"`
		ExpiresAt             int64       `json:"exp"`
		IssuedAt              int64       `json:"iat"`
		NotBefore             int64       `json:"nbf"`
		TokenID               string      `json:"jti"`
		PrincipalType         string      `json:"principal_type"`
		DelegationID          string      `json:"delegation_id"`
		DelegationRevision    string      `json:"delegation_revision"`
		TenantID              string      `json:"tenant_id"`
		UserID                string      `json:"user_id"`
		WorkspaceID           string      `json:"workspace_id"`
		Resource              string      `json:"resource"`
		Action                string      `json:"action"`
		Purpose               string      `json:"purpose"`
		AuthorizationRevision string      `json:"authorization_revision"`
		Actor                 actorClaims `json:"act"`
		Assurance             string      `json:"acr"`
		Methods               []string    `json:"amr"`
	}{
		Issuer: claims.Issuer, Subject: "user:" + claims.UserID, Audience: claims.Audience,
		ExpiresAt: claims.ExpiresAt.Unix(), IssuedAt: claims.IssuedAt.Unix(), NotBefore: claims.IssuedAt.Unix(),
		TokenID: claims.TokenID, PrincipalType: domain.DelegatedPrincipalType,
		DelegationID: claims.DelegationID, DelegationRevision: claims.DelegationAuthorizationRevision,
		TenantID: claims.TenantID, UserID: claims.UserID, WorkspaceID: claims.WorkspaceID,
		Resource: claims.Resource, Action: claims.Action, Purpose: string(claims.Purpose),
		AuthorizationRevision: claims.SubjectAuthorizationRevision,
		Actor: actorClaims{Subject: "service:" + claims.Actor.ApplicationKey, ApplicationKey: claims.Actor.ApplicationKey,
			CredentialID: claims.Actor.CredentialID, AuthorizationRevision: claims.Actor.AuthorizationRevision},
		Assurance: domain.DelegatedAssurance, Methods: []string{"application_service_token", "resource_delegation"},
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

func (*DelegatedAccessSigner) String() string   { return "[redacted delegated access signer]" }
func (*DelegatedAccessSigner) GoString() string { return "[redacted delegated access signer]" }

func (signer *DelegatedAccessSigner) ActiveVerifier(issuer string, previousPublicKeyPaths ...string) (*delegatedaccess.Verifier, error) {
	keys := map[string]ed25519.PublicKey{signer.keyID: signer.privateKey.Public().(ed25519.PublicKey)}
	for _, path := range previousPublicKeyPaths {
		encoded, err := keymaterial.Read(strings.TrimSpace(path), keymaterial.Policy{Label: "delegated access verification key", Maximum: 512})
		if err != nil {
			return nil, err
		}
		publicKey, err := base64.RawURLEncoding.DecodeString(strings.TrimSpace(string(encoded)))
		if err != nil {
			publicKey, err = base64.StdEncoding.DecodeString(strings.TrimSpace(string(encoded)))
		}
		if err != nil || len(publicKey) != ed25519.PublicKeySize {
			return nil, errors.New("invalid delegation verification key")
		}
		digest := sha256.Sum256(publicKey)
		id := hex.EncodeToString(digest[:8])
		if _, duplicate := keys[id]; duplicate {
			return nil, errors.New("duplicate delegation verification key")
		}
		keys[id] = ed25519.PublicKey(publicKey)
	}
	return delegatedaccess.NewVerifier(issuer, keys)
}
