package trusteddevice

import (
	"crypto/ed25519"
	"crypto/rand"
	"encoding/hex"
)

type CryptographicIDGenerator struct{}

func (CryptographicIDGenerator) NewDeviceID() (string, error) {
	value := make([]byte, 16)
	if _, err := rand.Read(value); err != nil {
		return "", err
	}
	return "device_" + hex.EncodeToString(value), nil
}

type Ed25519SignatureVerifier struct{}

func (Ed25519SignatureVerifier) VerifyEd25519Signature(publicKey, payload, signature []byte) bool {
	if len(publicKey) != ed25519.PublicKeySize || len(signature) != ed25519.SignatureSize {
		return false
	}
	return ed25519.Verify(ed25519.PublicKey(publicKey), payload, signature)
}
