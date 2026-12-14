package breakglass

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

	domain "github.com/domainry/praxis-identity/internal/domain/breakglass"
	keymaterial "github.com/domainry/praxis-identity/internal/runtimebindings/runtimeidentity/keymaterial"
)

type Ed25519SessionSigner struct {
	keyID            string
	privateKey       ed25519.PrivateKey
	verificationKeys map[string]ed25519.PublicKey
	secretSealKey    [32]byte
}

func LoadEd25519SessionSigner(path string, previousPublicKeyPaths ...string) (*Ed25519SessionSigner, error) {
	encoded, err := keymaterial.Read(strings.TrimSpace(path), keymaterial.Policy{Label: "break-glass session signing key", Maximum: 512, Private: true})
	if err != nil {
		return nil, err
	}
	decoded, err := base64.RawURLEncoding.DecodeString(strings.TrimSpace(string(encoded)))
	if err != nil {
		decoded, err = base64.StdEncoding.DecodeString(strings.TrimSpace(string(encoded)))
	}
	if err != nil || len(decoded) != ed25519.PrivateKeySize {
		return nil, errors.New("Break-glass session signing key must be a base64-encoded Ed25519 private key")
	}
	signer, err := NewEd25519SessionSigner(decoded)
	if err != nil {
		return nil, err
	}
	for _, previousPath := range previousPublicKeyPaths {
		pubEncoded, err := keymaterial.Read(strings.TrimSpace(previousPath), keymaterial.Policy{Label: "break-glass session verification key", Maximum: 256})
		if err != nil {
			return nil, err
		}
		pubDecoded, err := base64.RawURLEncoding.DecodeString(strings.TrimSpace(string(pubEncoded)))
		if err != nil {
			pubDecoded, err = base64.StdEncoding.DecodeString(strings.TrimSpace(string(pubEncoded)))
		}
		if err != nil || len(pubDecoded) != ed25519.PublicKeySize {
			return nil, errors.New("Break-glass session verification key is invalid")
		}
		pub := append(ed25519.PublicKey(nil), pubDecoded...)
		signer.verificationKeys[publicKeyID(pub)] = pub
	}
	return signer, nil
}

func NewEd25519SessionSigner(privateKey ed25519.PrivateKey) (*Ed25519SessionSigner, error) {
	if len(privateKey) != ed25519.PrivateKeySize {
		return nil, domain.ErrInvalid
	}
	privCopy := append(ed25519.PrivateKey(nil), privateKey...)
	pubCopy := append(ed25519.PublicKey(nil), privCopy.Public().(ed25519.PublicKey)...)
	keyID := publicKeyID(pubCopy)
	sealInput := append([]byte("praxis-break-glass-secret-seal-v1\x00"), privCopy.Seed()...)
	sealKey := sha256.Sum256(sealInput)
	return &Ed25519SessionSigner{
		keyID:            keyID,
		privateKey:       privCopy,
		verificationKeys: map[string]ed25519.PublicKey{keyID: pubCopy},
		secretSealKey:    sealKey,
	}, nil
}

func (signer *Ed25519SessionSigner) SecretSealKey() [32]byte {
	if signer == nil {
		return [32]byte{}
	}
	return signer.secretSealKey
}

func (signer *Ed25519SessionSigner) IssueSessionToken(claims domain.SessionClaims) (string, error) {
	if signer == nil || len(signer.privateKey) != ed25519.PrivateKeySize || claims.Validate(time.Time{}) != nil {
		return "", domain.ErrInvalid
	}
	header, err := json.Marshal(struct {
		Algorithm string `json:"alg"`
		KeyID     string `json:"kid"`
		Type      string `json:"typ"`
	}{Algorithm: "EdDSA", KeyID: signer.keyID, Type: domain.SessionTokenType})
	if err != nil {
		return "", err
	}
	payload, err := json.Marshal(struct {
		Issuer         string   `json:"iss"`
		Subject        string   `json:"sub"`
		Audience       string   `json:"aud"`
		TokenID        string   `json:"jti"`
		SessionID      string   `json:"sid"`
		TenantID       string   `json:"tenant_id"`
		AccountID      string   `json:"account_id"`
		AuthMethod     string   `json:"auth_method"`
		AssuranceLevel string   `json:"acr"`
		AuthMethods    []string `json:"amr"`
		Capabilities   []string `json:"capabilities"`
		Refreshable    bool     `json:"refreshable"`
		IssuedAt       int64    `json:"iat"`
		NotBefore      int64    `json:"nbf"`
		ExpiresAt      int64    `json:"exp"`
	}{
		Issuer:         claims.Issuer,
		Subject:        claims.Subject,
		Audience:       claims.Audience,
		TokenID:        claims.TokenID,
		SessionID:      claims.SessionID,
		TenantID:       claims.TenantID,
		AccountID:      claims.AccountID,
		AuthMethod:     string(claims.AuthMethod),
		AssuranceLevel: claims.AssuranceLevel,
		AuthMethods:    []string{"break_glass", string(claims.AuthMethod)},
		Capabilities:   claims.Capabilities,
		Refreshable:    false,
		IssuedAt:       claims.IssuedAt.Unix(),
		NotBefore:      claims.IssuedAt.Unix(),
		ExpiresAt:      claims.ExpiresAt.Unix(),
	})
	if err != nil {
		return "", err
	}
	signingInput := base64.RawURLEncoding.EncodeToString(header) + "." + base64.RawURLEncoding.EncodeToString(payload)
	signature := ed25519.Sign(signer.privateKey, []byte(signingInput))
	return signingInput + "." + base64.RawURLEncoding.EncodeToString(signature), nil
}

func (signer *Ed25519SessionSigner) VerifySessionToken(token, expectedIssuer string, now time.Time) (domain.SessionClaims, error) {
	if signer == nil || len(signer.verificationKeys) == 0 {
		return domain.SessionClaims{}, domain.ErrUnauthorized
	}
	parts := strings.Split(strings.TrimSpace(token), ".")
	if len(parts) != 3 {
		return domain.SessionClaims{}, domain.ErrUnauthorized
	}
	headerJSON, err := base64.RawURLEncoding.DecodeString(parts[0])
	if err != nil {
		return domain.SessionClaims{}, domain.ErrUnauthorized
	}
	var header struct {
		Algorithm string `json:"alg"`
		KeyID     string `json:"kid"`
		Type      string `json:"typ"`
	}
	if strictJSON(headerJSON, &header) != nil || header.Algorithm != "EdDSA" || header.Type != domain.SessionTokenType {
		return domain.SessionClaims{}, domain.ErrUnauthorized
	}
	pubKey, ok := signer.verificationKeys[header.KeyID]
	sig, err := base64.RawURLEncoding.DecodeString(parts[2])
	if !ok || err != nil || len(sig) != ed25519.SignatureSize || !ed25519.Verify(pubKey, []byte(parts[0]+"."+parts[1]), sig) {
		return domain.SessionClaims{}, domain.ErrUnauthorized
	}
	payloadJSON, err := base64.RawURLEncoding.DecodeString(parts[1])
	if err != nil {
		return domain.SessionClaims{}, domain.ErrUnauthorized
	}
	var payload struct {
		Issuer         string   `json:"iss"`
		Subject        string   `json:"sub"`
		Audience       string   `json:"aud"`
		TokenID        string   `json:"jti"`
		SessionID      string   `json:"sid"`
		TenantID       string   `json:"tenant_id"`
		AccountID      string   `json:"account_id"`
		AuthMethod     string   `json:"auth_method"`
		AssuranceLevel string   `json:"acr"`
		AuthMethods    []string `json:"amr"`
		Capabilities   []string `json:"capabilities"`
		Refreshable    bool     `json:"refreshable"`
		IssuedAt       int64    `json:"iat"`
		NotBefore      int64    `json:"nbf"`
		ExpiresAt      int64    `json:"exp"`
	}
	if strictJSON(payloadJSON, &payload) != nil {
		return domain.SessionClaims{}, domain.ErrUnauthorized
	}
	if payload.Refreshable {
		return domain.SessionClaims{}, domain.ErrNotRefreshable
	}
	claims := domain.SessionClaims{
		Issuer:         payload.Issuer,
		Subject:        payload.Subject,
		Audience:       payload.Audience,
		TokenID:        payload.TokenID,
		SessionID:      payload.SessionID,
		TenantID:       payload.TenantID,
		AccountID:      payload.AccountID,
		AuthMethod:     domain.AuthMethod(payload.AuthMethod),
		AssuranceLevel: payload.AssuranceLevel,
		Capabilities:   payload.Capabilities,
		Refreshable:    payload.Refreshable,
		IssuedAt:       time.Unix(payload.IssuedAt, 0).UTC(),
		ExpiresAt:      time.Unix(payload.ExpiresAt, 0).UTC(),
	}
	if claims.Issuer != strings.TrimRight(strings.TrimSpace(expectedIssuer), "/") ||
		time.Unix(payload.NotBefore, 0).UTC() != claims.IssuedAt {
		return domain.SessionClaims{}, domain.ErrUnauthorized
	}
	if err := claims.Validate(now.UTC()); err != nil {
		return domain.SessionClaims{}, err
	}
	return claims, nil
}

// IsBreakGlassToken inspects a compact JWT header to detect break-glass tokens presented to
// forbidden endpoints such as /refresh.
func IsBreakGlassToken(token string) bool {
	return domain.IsBreakGlassToken(token)
}

// ExtractUnverifiedTokenHints extracts tenant/account/session hints from a break-glass token
// strictly for security audit logging on rejected refresh attempts.
func ExtractUnverifiedTokenHints(token string) (tenantID, accountID, sessionID string) {
	return domain.ExtractUnverifiedTokenHints(token)
}

func publicKeyID(pub ed25519.PublicKey) string {
	digest := sha256.Sum256(pub)
	return hex.EncodeToString(digest[:8])
}

func strictJSON(raw []byte, target any) error {
	decoder := json.NewDecoder(bytes.NewReader(raw))
	decoder.DisallowUnknownFields()
	if err := decoder.Decode(target); err != nil {
		return err
	}
	if err := decoder.Decode(&struct{}{}); !errors.Is(err, io.EOF) {
		return errors.New("trailing JSON")
	}
	return nil
}
