package composition

import (
	"bytes"
	"context"
	"crypto/ed25519"
	"encoding/base64"
	"encoding/json"
	"errors"
	"io"
	"strings"
	"time"

	identitysdk "github.com/domainry/domainry-identity-sdk"
	"github.com/domainry/praxis-identity/internal/composition/databasehost"
	domain "github.com/domainry/praxis-identity/internal/domain/serviceidentity"
	handlers "github.com/domainry/praxis-identity/internal/handlers/serviceidentity"
	"github.com/domainry/praxis-identity/internal/security/securefile"
)

type serviceWorkloadFile struct {
	Workloads []serviceWorkloadEntry `json:"workloads"`
}

type serviceWorkloadEntry struct {
	TenantID       string              `json:"tenant_id"`
	ApplicationKey string              `json:"application_key"`
	SubjectID      string              `json:"subject_id"`
	KeyID          string              `json:"key_id"`
	PublicKey      string              `json:"public_key"`
	Permissions    []domain.Permission `json:"permissions"`
	ExpiresAt      *time.Time          `json:"expires_at,omitempty"`
}

func registerServiceWorkloads(ctx context.Context, path string, tenants *databasehost.TenantCatalog, persistence handlers.RegisterWorkloadKeyCapabilities, now time.Time) error {
	entries, err := loadServiceWorkloads(path)
	if err != nil {
		return err
	}
	for _, entry := range entries {
		exists, err := tenants.Contains(ctx, identitysdk.TenantID(entry.TenantID))
		if err != nil {
			return err
		}
		if !exists {
			return errors.New("service workload references an unknown tenant")
		}
		key := domain.WorkloadKey{
			TenantID: entry.TenantID, ApplicationKey: entry.ApplicationKey, SubjectID: entry.SubjectID,
			KeyID: entry.KeyID, PublicKey: ed25519.PublicKey(entry.publicKey), Permissions: entry.Permissions,
		}
		if entry.ExpiresAt != nil {
			key.ExpiresAt = entry.ExpiresAt.UTC()
		}
		if _, err := handlers.RegisterWorkloadKey(ctx, persistence, handlers.RegisterWorkloadKeyInput{
			Key: key, ActorID: "system:deployment", Reason: "deployment bootstrap", Now: now,
		}); err != nil {
			return err
		}
	}
	return nil
}

type decodedServiceWorkloadEntry struct {
	serviceWorkloadEntry
	publicKey []byte
}

func loadServiceWorkloads(path string) ([]decodedServiceWorkloadEntry, error) {
	path = strings.TrimSpace(path)
	if path == "" {
		return nil, nil
	}
	content, err := securefile.Read(path, securefile.Policy{Label: "service workload registration file", Maximum: 1 << 20})
	if err != nil {
		return nil, errors.New("service workload registration file is invalid")
	}
	decoder := json.NewDecoder(bytes.NewReader(content))
	decoder.DisallowUnknownFields()
	var document serviceWorkloadFile
	if err := decoder.Decode(&document); err != nil {
		return nil, err
	}
	if err := decoder.Decode(&struct{}{}); !errors.Is(err, io.EOF) || len(document.Workloads) == 0 || len(document.Workloads) > 256 {
		return nil, errors.New("service workload registration file is invalid")
	}
	entries := make([]decodedServiceWorkloadEntry, 0, len(document.Workloads))
	seen := map[string]struct{}{}
	for _, entry := range document.Workloads {
		publicKey, err := base64.RawURLEncoding.DecodeString(strings.TrimSpace(entry.PublicKey))
		if err != nil || len(publicKey) != ed25519.PublicKeySize {
			return nil, errors.New("service workload public key is invalid")
		}
		identity := strings.TrimSpace(entry.TenantID) + "\x00" + strings.TrimSpace(entry.ApplicationKey) + "\x00" + strings.TrimSpace(entry.KeyID)
		if _, duplicate := seen[identity]; duplicate {
			return nil, errors.New("service workload registration is duplicated")
		}
		seen[identity] = struct{}{}
		entries = append(entries, decodedServiceWorkloadEntry{serviceWorkloadEntry: entry, publicKey: append([]byte(nil), publicKey...)})
	}
	return entries, nil
}
