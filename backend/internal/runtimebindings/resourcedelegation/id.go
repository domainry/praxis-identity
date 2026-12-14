package resourcedelegation

import (
	"crypto/rand"
	"encoding/base64"
)

type CryptographicIDGenerator struct{}

func (CryptographicIDGenerator) NewResourceDelegationID() (string, error) {
	value := make([]byte, 18)
	if _, err := rand.Read(value); err != nil {
		return "", err
	}
	return "dlg_" + base64.RawURLEncoding.EncodeToString(value), nil
}

func (CryptographicIDGenerator) NewDelegatedAccessTokenID() (string, error) {
	value := make([]byte, 18)
	if _, err := rand.Read(value); err != nil {
		return "", err
	}
	return "dat_" + base64.RawURLEncoding.EncodeToString(value), nil
}
