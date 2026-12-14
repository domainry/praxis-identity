package runtimeidentity

import (
	"bytes"
	"crypto/ed25519"
	"crypto/sha256"
	"encoding/base64"
	"encoding/hex"
	"encoding/json"
	"errors"
	"io"
	"strings"
	"time"

	domain "github.com/domainry/praxis-identity/internal/domain/runtimeidentity"
	keymaterial "github.com/domainry/praxis-identity/internal/runtimebindings/runtimeidentity/keymaterial"
)

type Ed25519Signer struct {
	keyID            string
	privateKey       ed25519.PrivateKey
	verificationKeys map[string]ed25519.PublicKey
	keyOrder         []string
}

func LoadEd25519Signer(path string, previousPublicKeyPaths ...string) (*Ed25519Signer, error) {
	path = strings.TrimSpace(path)
	encoded, err := keymaterial.Read(path, keymaterial.Policy{Label: "runtime signing key", Maximum: 512, Private: true})
	if err != nil {
		return nil, err
	}
	decoded, err := base64.RawURLEncoding.DecodeString(strings.TrimSpace(string(encoded)))
	if err != nil {
		decoded, err = base64.StdEncoding.DecodeString(strings.TrimSpace(string(encoded)))
	}
	if err != nil || len(decoded) != ed25519.PrivateKeySize {
		return nil, errors.New("runtime signing key must be a base64-encoded Ed25519 private key")
	}
	privateKey := append(ed25519.PrivateKey(nil), decoded...)
	publicKey := append(ed25519.PublicKey(nil), privateKey.Public().(ed25519.PublicKey)...)
	keyID := publicKeyID(publicKey)
	signer := &Ed25519Signer{
		keyID: keyID, privateKey: privateKey,
		verificationKeys: map[string]ed25519.PublicKey{keyID: publicKey}, keyOrder: []string{keyID},
	}
	for _, previousPath := range previousPublicKeyPaths {
		previous, err := loadVerificationKey(previousPath)
		if err != nil {
			return nil, err
		}
		previousID := publicKeyID(previous)
		if _, duplicate := signer.verificationKeys[previousID]; duplicate {
			return nil, errors.New("Runtime verification key is duplicated")
		}
		signer.verificationKeys[previousID] = previous
		signer.keyOrder = append(signer.keyOrder, previousID)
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
		verificationKeys: map[string]ed25519.PublicKey{keyID: publicKey}, keyOrder: []string{keyID},
	}, nil
}

func (signer *Ed25519Signer) VerificationKeys() map[string]ed25519.PublicKey {
	if signer == nil {
		return nil
	}
	keys := make(map[string]ed25519.PublicKey, len(signer.verificationKeys))
	for keyID, publicKey := range signer.verificationKeys {
		keys[keyID] = append(ed25519.PublicKey(nil), publicKey...)
	}
	return keys
}

func loadVerificationKey(path string) (ed25519.PublicKey, error) {
	path = strings.TrimSpace(path)
	encoded, err := keymaterial.Read(path, keymaterial.Policy{Label: "runtime verification key", Maximum: 256})
	if err != nil {
		return nil, err
	}
	decoded, err := base64.RawURLEncoding.DecodeString(strings.TrimSpace(string(encoded)))
	if err != nil {
		decoded, err = base64.StdEncoding.DecodeString(strings.TrimSpace(string(encoded)))
	}
	if err != nil || len(decoded) != ed25519.PublicKeySize {
		return nil, errors.New("Runtime verification key must be a base64-encoded Ed25519 public key")
	}
	return append(ed25519.PublicKey(nil), decoded...), nil
}

func publicKeyID(publicKey ed25519.PublicKey) string {
	digest := sha256.Sum256(publicKey)
	return hex.EncodeToString(digest[:8])
}

func (signer *Ed25519Signer) Issue(claims domain.PrincipalClaims) (string, error) {
	if signer == nil || len(signer.privateKey) != ed25519.PrivateKeySize || claims.Issuer == "" || claims.Subject == "" ||
		!domain.ValidIdentity(claims.Audience) || claims.TokenID == "" || !domain.ValidIdentity(claims.TenantID) || !domain.ValidIdentity(claims.UserID) ||
		!domain.ValidIdentity(claims.RuntimeID) || !domain.ValidIdentity(claims.ExecutionProfile) || !domain.ValidOptionalNodeID(claims.NodeID) ||
		!domain.ValidImageDigest(claims.ImageDigest) || !domain.ValidFencingRevision(claims.FencingRevision) || claims.Subject != "runtime:"+claims.RuntimeID ||
		claims.Authorization.Normalize().Validate() != nil || claims.Assurance != domain.RuntimeKeyAssurance ||
		claims.PublicKeyThumbprint == "" || claims.IssuedAt.IsZero() || !claims.ExpiresAt.After(claims.IssuedAt) {
		return "", domain.ErrInvalid
	}
	header, err := json.Marshal(struct {
		Algorithm string `json:"alg"`
		KeyID     string `json:"kid"`
		Type      string `json:"typ"`
	}{Algorithm: "EdDSA", KeyID: signer.keyID, Type: "praxis-runtime+jwt"})
	if err != nil {
		return "", err
	}
	payload, err := json.Marshal(struct {
		Issuer           string                       `json:"iss"`
		Subject          string                       `json:"sub"`
		Audience         string                       `json:"aud"`
		ExpiresAt        int64                        `json:"exp"`
		IssuedAt         int64                        `json:"iat"`
		NotBefore        int64                        `json:"nbf"`
		TokenID          string                       `json:"jti"`
		Principal        string                       `json:"principal_type"`
		TenantID         string                       `json:"tenant_id"`
		UserID           string                       `json:"user_id"`
		RuntimeID        string                       `json:"runtime_id"`
		ExecutionProfile string                       `json:"execution_profile"`
		NodeID           string                       `json:"node_id"`
		ImageDigest      string                       `json:"image_digest"`
		FencingRevision  string                       `json:"fencing_revision"`
		Authorization    domain.AuthorizationSnapshot `json:"authorization"`
		Assurance        string                       `json:"acr"`
		Methods          []string                     `json:"amr"`
		Confirmation     struct {
			Thumbprint string `json:"jkt"`
		} `json:"cnf"`
	}{
		Issuer: claims.Issuer, Subject: claims.Subject, Audience: claims.Audience,
		ExpiresAt: claims.ExpiresAt.Unix(), IssuedAt: claims.IssuedAt.Unix(), NotBefore: claims.IssuedAt.Unix(),
		TokenID: claims.TokenID, Principal: "runtime", TenantID: claims.TenantID, UserID: claims.UserID,
		RuntimeID: claims.RuntimeID, ExecutionProfile: claims.ExecutionProfile, NodeID: claims.NodeID, ImageDigest: claims.ImageDigest,
		FencingRevision: claims.FencingRevision, Authorization: claims.Authorization.Normalize(),
		Assurance: claims.Assurance, Methods: []string{"bootstrap_secret", "runtime_key"},
		Confirmation: struct {
			Thumbprint string `json:"jkt"`
		}{Thumbprint: claims.PublicKeyThumbprint},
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

func (signer *Ed25519Signer) IssueConnectionTicket(claims domain.ConnectionTicketClaims) (string, error) {
	claims.Issuer = strings.TrimRight(strings.TrimSpace(claims.Issuer), "/")
	if signer == nil || len(signer.privateKey) != ed25519.PrivateKeySize || claims.Validate(claims.IssuedAt) != nil {
		return "", domain.ErrInvalid
	}
	header, err := json.Marshal(struct {
		Algorithm string `json:"alg"`
		KeyID     string `json:"kid"`
		Type      string `json:"typ"`
	}{Algorithm: "EdDSA", KeyID: signer.keyID, Type: "praxis-connection+jwt"})
	if err != nil {
		return "", err
	}
	payload, err := json.Marshal(struct {
		Issuer                string `json:"iss"`
		Subject               string `json:"sub"`
		Audience              string `json:"aud"`
		AuthorizedParty       string `json:"azp"`
		ExpiresAt             int64  `json:"exp"`
		IssuedAt              int64  `json:"iat"`
		NotBefore             int64  `json:"nbf"`
		TokenID               string `json:"jti"`
		Principal             string `json:"principal_type"`
		TenantID              string `json:"tenant_id"`
		UserID                string `json:"user_id"`
		RuntimeID             string `json:"runtime_id"`
		ExecutionProfile      string `json:"execution_profile"`
		NodeID                string `json:"node_id"`
		RouteID               string `json:"route_id"`
		Purpose               string `json:"purpose"`
		AuthorizationRevision string `json:"authorization_revision"`
		Confirmation          struct {
			Thumbprint string `json:"jkt"`
		} `json:"cnf"`
	}{
		Issuer: claims.Issuer, Subject: claims.Subject, Audience: claims.Audience,
		AuthorizedParty: claims.AuthorizedParty, ExpiresAt: claims.ExpiresAt.Unix(), IssuedAt: claims.IssuedAt.Unix(),
		NotBefore: claims.IssuedAt.Unix(), TokenID: claims.TokenID, Principal: "connection_ticket",
		TenantID: claims.TenantID, UserID: claims.UserID, RuntimeID: claims.RuntimeID, ExecutionProfile: claims.ExecutionProfile, NodeID: claims.NodeID,
		RouteID: claims.RouteID, Purpose: claims.Purpose, AuthorizationRevision: claims.AuthorizationRevision,
		Confirmation: struct {
			Thumbprint string `json:"jkt"`
		}{Thumbprint: claims.ProofKeyThumbprint},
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

func (signer *Ed25519Signer) VerifyConnectionTicket(token, issuer, audience string, now time.Time) (domain.ConnectionTicketClaims, error) {
	if signer == nil || len(signer.verificationKeys) == 0 {
		return domain.ConnectionTicketClaims{}, domain.ErrForbidden
	}
	parts := strings.Split(strings.TrimSpace(token), ".")
	if len(parts) != 3 {
		return domain.ConnectionTicketClaims{}, domain.ErrForbidden
	}
	headerJSON, err := base64.RawURLEncoding.DecodeString(parts[0])
	if err != nil {
		return domain.ConnectionTicketClaims{}, domain.ErrForbidden
	}
	var header struct {
		Algorithm string   `json:"alg"`
		KeyID     string   `json:"kid"`
		Type      string   `json:"typ"`
		Critical  []string `json:"crit"`
	}
	if strictJSON(headerJSON, &header) != nil || header.Algorithm != "EdDSA" || header.KeyID == "" ||
		header.Type != "praxis-connection+jwt" || len(header.Critical) != 0 {
		return domain.ConnectionTicketClaims{}, domain.ErrForbidden
	}
	verificationKey, trusted := signer.verificationKeys[header.KeyID]
	signature, err := base64.RawURLEncoding.DecodeString(parts[2])
	if err != nil || !trusted || len(signature) != ed25519.SignatureSize || !ed25519.Verify(verificationKey, []byte(parts[0]+"."+parts[1]), signature) {
		return domain.ConnectionTicketClaims{}, domain.ErrForbidden
	}
	payloadJSON, err := base64.RawURLEncoding.DecodeString(parts[1])
	if err != nil {
		return domain.ConnectionTicketClaims{}, domain.ErrForbidden
	}
	var payload struct {
		Issuer                string `json:"iss"`
		Subject               string `json:"sub"`
		Audience              string `json:"aud"`
		AuthorizedParty       string `json:"azp"`
		ExpiresAt             int64  `json:"exp"`
		IssuedAt              int64  `json:"iat"`
		NotBefore             int64  `json:"nbf"`
		TokenID               string `json:"jti"`
		Principal             string `json:"principal_type"`
		TenantID              string `json:"tenant_id"`
		UserID                string `json:"user_id"`
		RuntimeID             string `json:"runtime_id"`
		ExecutionProfile      string `json:"execution_profile"`
		NodeID                string `json:"node_id"`
		RouteID               string `json:"route_id"`
		Purpose               string `json:"purpose"`
		AuthorizationRevision string `json:"authorization_revision"`
		Confirmation          struct {
			Thumbprint string `json:"jkt"`
		} `json:"cnf"`
	}
	if strictJSON(payloadJSON, &payload) != nil || payload.Principal != "connection_ticket" {
		return domain.ConnectionTicketClaims{}, domain.ErrForbidden
	}
	claims := domain.ConnectionTicketClaims{
		Issuer: payload.Issuer, Subject: payload.Subject, Audience: payload.Audience,
		AuthorizedParty: payload.AuthorizedParty, TokenID: payload.TokenID,
		TenantID: payload.TenantID, UserID: payload.UserID, RuntimeID: payload.RuntimeID, ExecutionProfile: payload.ExecutionProfile,
		NodeID: payload.NodeID, RouteID: payload.RouteID, Purpose: payload.Purpose, AuthorizationRevision: payload.AuthorizationRevision,
		ProofKeyThumbprint: payload.Confirmation.Thumbprint,
		IssuedAt:           time.Unix(payload.IssuedAt, 0).UTC(), ExpiresAt: time.Unix(payload.ExpiresAt, 0).UTC(),
	}
	notBefore := time.Unix(payload.NotBefore, 0).UTC()
	if claims.Issuer != strings.TrimRight(strings.TrimSpace(issuer), "/") || claims.Audience != strings.TrimSpace(audience) ||
		notBefore != claims.IssuedAt || claims.Validate(now) != nil {
		return domain.ConnectionTicketClaims{}, domain.ErrForbidden
	}
	return claims, nil
}

func (signer *Ed25519Signer) Verify(token, issuer, audience string, now time.Time) (domain.PrincipalClaims, error) {
	if signer == nil || len(signer.verificationKeys) == 0 {
		return domain.PrincipalClaims{}, domain.ErrForbidden
	}
	parts := strings.Split(strings.TrimSpace(token), ".")
	if len(parts) != 3 {
		return domain.PrincipalClaims{}, domain.ErrForbidden
	}
	headerJSON, err := base64.RawURLEncoding.DecodeString(parts[0])
	if err != nil {
		return domain.PrincipalClaims{}, domain.ErrForbidden
	}
	var header struct {
		Algorithm string   `json:"alg"`
		KeyID     string   `json:"kid"`
		Type      string   `json:"typ"`
		Critical  []string `json:"crit"`
	}
	if strictJSON(headerJSON, &header) != nil || header.Algorithm != "EdDSA" || header.KeyID == "" || header.Type != "praxis-runtime+jwt" || len(header.Critical) != 0 {
		return domain.PrincipalClaims{}, domain.ErrForbidden
	}
	verificationKey, trusted := signer.verificationKeys[header.KeyID]
	signature, err := base64.RawURLEncoding.DecodeString(parts[2])
	if err != nil || !trusted || len(signature) != ed25519.SignatureSize || !ed25519.Verify(verificationKey, []byte(parts[0]+"."+parts[1]), signature) {
		return domain.PrincipalClaims{}, domain.ErrForbidden
	}
	payloadJSON, err := base64.RawURLEncoding.DecodeString(parts[1])
	if err != nil {
		return domain.PrincipalClaims{}, domain.ErrForbidden
	}
	var payload struct {
		Issuer           string                       `json:"iss"`
		Subject          string                       `json:"sub"`
		Audience         string                       `json:"aud"`
		ExpiresAt        int64                        `json:"exp"`
		IssuedAt         int64                        `json:"iat"`
		NotBefore        int64                        `json:"nbf"`
		TokenID          string                       `json:"jti"`
		Principal        string                       `json:"principal_type"`
		TenantID         string                       `json:"tenant_id"`
		UserID           string                       `json:"user_id"`
		RuntimeID        string                       `json:"runtime_id"`
		ExecutionProfile string                       `json:"execution_profile"`
		NodeID           string                       `json:"node_id"`
		ImageDigest      string                       `json:"image_digest"`
		FencingRevision  string                       `json:"fencing_revision"`
		Authorization    domain.AuthorizationSnapshot `json:"authorization"`
		Assurance        string                       `json:"acr"`
		Methods          []string                     `json:"amr"`
		Confirmation     struct {
			Thumbprint string `json:"jkt"`
		} `json:"cnf"`
	}
	if strictJSON(payloadJSON, &payload) != nil {
		return domain.PrincipalClaims{}, domain.ErrForbidden
	}
	now = now.UTC()
	issuedAt, notBefore, expiresAt := time.Unix(payload.IssuedAt, 0).UTC(), time.Unix(payload.NotBefore, 0).UTC(), time.Unix(payload.ExpiresAt, 0).UTC()
	tokenID, tokenIDErr := base64.RawURLEncoding.DecodeString(payload.TokenID)
	thumbprint, thumbprintErr := base64.RawURLEncoding.DecodeString(payload.Confirmation.Thumbprint)
	if payload.Issuer != strings.TrimRight(strings.TrimSpace(issuer), "/") || payload.Audience != strings.TrimSpace(audience) ||
		!domain.ValidIdentity(payload.Audience) || payload.Principal != "runtime" || payload.Subject != "runtime:"+payload.RuntimeID || tokenIDErr != nil || len(tokenID) != 16 ||
		!domain.ValidIdentity(payload.TenantID) || !domain.ValidIdentity(payload.UserID) || !domain.ValidIdentity(payload.RuntimeID) || !domain.ValidIdentity(payload.ExecutionProfile) ||
		!domain.ValidOptionalNodeID(payload.NodeID) || !domain.ValidImageDigest(payload.ImageDigest) || !domain.ValidFencingRevision(payload.FencingRevision) || thumbprintErr != nil || len(thumbprint) != 32 ||
		payload.Authorization.Normalize().Validate() != nil || payload.Assurance != domain.RuntimeKeyAssurance || len(payload.Methods) != 2 ||
		payload.Methods[0] != "bootstrap_secret" || payload.Methods[1] != "runtime_key" || now.Before(notBefore.Add(-30*time.Second)) ||
		!now.Before(expiresAt) || !expiresAt.After(issuedAt) || expiresAt.Sub(issuedAt) > time.Hour || issuedAt.After(now.Add(30*time.Second)) {
		return domain.PrincipalClaims{}, domain.ErrForbidden
	}
	return domain.PrincipalClaims{
		Issuer: payload.Issuer, Subject: payload.Subject, Audience: payload.Audience, TokenID: payload.TokenID,
		TenantID: payload.TenantID, UserID: payload.UserID, RuntimeID: payload.RuntimeID, ExecutionProfile: payload.ExecutionProfile, NodeID: payload.NodeID,
		ImageDigest: payload.ImageDigest, FencingRevision: payload.FencingRevision,
		Authorization: payload.Authorization.Normalize(), Assurance: payload.Assurance,
		PublicKeyThumbprint: payload.Confirmation.Thumbprint, IssuedAt: issuedAt, ExpiresAt: expiresAt,
	}, nil
}

type JSONWebKeySet struct {
	Keys []JSONWebKey `json:"keys"`
}

type JSONWebKey struct {
	KeyType   string `json:"kty"`
	Use       string `json:"use"`
	Algorithm string `json:"alg"`
	KeyID     string `json:"kid"`
	Curve     string `json:"crv"`
	X         string `json:"x"`
}

func (signer *Ed25519Signer) JSONWebKeySet() JSONWebKeySet {
	if signer == nil {
		return JSONWebKeySet{Keys: []JSONWebKey{}}
	}
	keys := make([]JSONWebKey, 0, len(signer.keyOrder))
	for _, keyID := range signer.keyOrder {
		publicKey, exists := signer.verificationKeys[keyID]
		if !exists {
			continue
		}
		keys = append(keys, JSONWebKey{
			KeyType: "OKP", Use: "sig", Algorithm: "EdDSA", KeyID: keyID,
			Curve: "Ed25519", X: base64.RawURLEncoding.EncodeToString(publicKey),
		})
	}
	return JSONWebKeySet{Keys: keys}
}

func strictJSON(value []byte, target any) error {
	decoder := json.NewDecoder(bytes.NewReader(value))
	decoder.DisallowUnknownFields()
	if err := decoder.Decode(target); err != nil {
		return err
	}
	if err := decoder.Decode(&struct{}{}); !errors.Is(err, io.EOF) {
		return errors.New("unexpected trailing JSON value")
	}
	return nil
}
