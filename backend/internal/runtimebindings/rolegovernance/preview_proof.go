package rolegovernance

import (
	"crypto/hmac"
	"crypto/rand"
	"crypto/sha256"
	"encoding/base64"
	"encoding/json"
	"errors"
	"time"

	domain "github.com/domainry/praxis-identity/internal/domain/rolegovernance"
)

const previewLifetime = 5 * time.Minute

type PreviewProofs struct {
	key []byte
	now func() time.Time
}

func NewPreviewProofs(key []byte) (*PreviewProofs, error) {
	if len(key) < sha256.Size {
		return nil, errors.New("role preview signing material is unavailable")
	}
	mac := hmac.New(sha256.New, key)
	_, _ = mac.Write([]byte("praxis-identity:role-publication-preview:v1"))
	return &PreviewProofs{key: mac.Sum(nil), now: time.Now}, nil
}

func (proofs *PreviewProofs) Issue(value domain.Publication) (domain.PreviewProof, error) {
	if !value.Valid() {
		return domain.PreviewProof{}, errors.New("role preview publication is invalid")
	}
	var nonce [16]byte
	if _, err := rand.Read(nonce[:]); err != nil {
		return domain.PreviewProof{}, err
	}
	proof := domain.PreviewProof{
		ID: "role-preview." + base64.RawURLEncoding.EncodeToString(nonce[:]), SchemaHash: value.SchemaHash,
		ExpiresAtMS: proofs.now().Add(previewLifetime).UnixMilli(),
	}
	proof.Proof = base64.RawURLEncoding.EncodeToString(proofs.signature(value, proof))
	return proof, nil
}

func (proofs *PreviewProofs) Accept(value domain.Publication, proof domain.PreviewProof) bool {
	now := proofs.now()
	if !value.Valid() || proof.SchemaHash != value.SchemaHash || proof.ExpiresAtMS <= now.UnixMilli() ||
		proof.ExpiresAtMS > now.Add(previewLifetime).UnixMilli() || len(proof.Proof) != base64.RawURLEncoding.EncodedLen(sha256.Size) {
		return false
	}
	signature, err := base64.RawURLEncoding.Strict().DecodeString(proof.Proof)
	return err == nil && hmac.Equal(signature, proofs.signature(value, proof))
}

func (proofs *PreviewProofs) signature(value domain.Publication, proof domain.PreviewProof) []byte {
	input, _ := json.Marshal(struct {
		Publication domain.Publication
		OperationID string
		ExpiresAtMS int64
	}{Publication: value, OperationID: proof.ID, ExpiresAtMS: proof.ExpiresAtMS})
	mac := hmac.New(sha256.New, proofs.key)
	_, _ = mac.Write(input)
	return mac.Sum(nil)
}
