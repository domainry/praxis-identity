package serviceidentity

import (
	"context"
	"crypto/ed25519"
	"math"
	"regexp"
	"slices"
	"strings"
	"time"

	domain "github.com/domainry/praxis-identity/internal/domain/serviceidentity"
)

const MaxWorkloadKeyPageSize = 100

var managementIdempotencyKeyPattern = regexp.MustCompile(`^[A-Za-z0-9][A-Za-z0-9._:-]{7,127}$`)

type CreateManagedWorkloadKeyCapabilities interface {
	CreateManagedWorkloadKey(context.Context, CreateManagedWorkloadKeyInput) (domain.StoredWorkloadKey, bool, error)
}

type CreateManagedWorkloadKeyInput struct {
	Key                   domain.WorkloadKey
	SourceKeyID           string
	ActorID               string
	AuthorizationRevision string
	Reason                string
	IdempotencyKey        string
	Now                   time.Time
}

func CreateManagedWorkloadKey(ctx context.Context, persistence CreateManagedWorkloadKeyCapabilities, input CreateManagedWorkloadKeyInput) (domain.StoredWorkloadKey, bool, error) {
	input.Key = input.Key.Normalize()
	input.SourceKeyID = strings.TrimSpace(input.SourceKeyID)
	input.ActorID = strings.TrimSpace(input.ActorID)
	input.AuthorizationRevision = strings.TrimSpace(input.AuthorizationRevision)
	input.Reason = strings.TrimSpace(input.Reason)
	input.IdempotencyKey = strings.TrimSpace(input.IdempotencyKey)
	input.Now = input.Now.UTC()
	source := WorkloadKeyCursor{ApplicationKey: input.Key.ApplicationKey, KeyID: input.SourceKeyID}
	target := WorkloadKeyCursor{ApplicationKey: input.Key.ApplicationKey, KeyID: input.Key.KeyID}
	if persistence == nil || !domain.ValidIdentity(input.Key.TenantID) || source.Validate() != nil || target.Validate() != nil || input.SourceKeyID == input.Key.KeyID ||
		len(input.Key.PublicKey) != ed25519.PublicKeySize || input.ActorID == "" || !domain.ValidAuthorizationRevision(input.AuthorizationRevision) || !validManagementOperationReason(input.Reason) ||
		input.Key.SubjectID != "" || input.Key.AuthorizationRevision != "" || len(input.Key.Permissions) != 0 ||
		!validManagementIdempotencyKey(input.IdempotencyKey) || input.Now.IsZero() || !input.Key.ExpiresAt.IsZero() && !input.Now.Before(input.Key.ExpiresAt) {
		return domain.StoredWorkloadKey{}, false, domain.ErrInvalid
	}
	stored, replayed, err := persistence.CreateManagedWorkloadKey(ctx, input)
	if err != nil {
		return domain.StoredWorkloadKey{}, false, err
	}
	stored = stored.Normalize()
	if stored.Validate() != nil || stored.Status != domain.WorkloadKeyActive || stored.Key.TenantID != input.Key.TenantID ||
		stored.Key.ApplicationKey != input.Key.ApplicationKey || stored.Key.KeyID != input.Key.KeyID ||
		!slices.Equal(stored.Key.PublicKey, input.Key.PublicKey) || !stored.Key.ExpiresAt.Equal(input.Key.ExpiresAt) {
		return domain.StoredWorkloadKey{}, false, domain.ErrInvalid
	}
	return stored, replayed, nil
}

type WorkloadKeyCursor struct {
	ApplicationKey string
	KeyID          string
}

func (value WorkloadKeyCursor) Normalize() WorkloadKeyCursor {
	value.ApplicationKey = strings.TrimSpace(value.ApplicationKey)
	value.KeyID = strings.TrimSpace(value.KeyID)
	return value
}

func (value WorkloadKeyCursor) Empty() bool {
	return value.ApplicationKey == "" && value.KeyID == ""
}

func (value WorkloadKeyCursor) Validate() error {
	value = value.Normalize()
	if value.Empty() {
		return nil
	}
	if value.ApplicationKey == "" || value.KeyID == "" {
		return domain.ErrInvalid
	}
	if !domain.ValidIdentity(value.ApplicationKey) || !domain.ValidIdentity(value.KeyID) {
		return domain.ErrInvalid
	}
	return nil
}

type ListWorkloadKeysQuery struct {
	TenantID string
	After    WorkloadKeyCursor
	Limit    int
}

type ListWorkloadKeysCapabilities interface {
	ListWorkloadKeys(context.Context, ListWorkloadKeysQuery) ([]domain.StoredWorkloadKey, error)
}

func ListWorkloadKeys(ctx context.Context, persistence ListWorkloadKeysCapabilities, query ListWorkloadKeysQuery) ([]domain.StoredWorkloadKey, error) {
	query.TenantID = strings.TrimSpace(query.TenantID)
	query.After = query.After.Normalize()
	if persistence == nil || !domain.ValidIdentity(query.TenantID) || query.Limit < 1 || query.Limit > MaxWorkloadKeyPageSize+1 || query.After.Validate() != nil {
		return nil, domain.ErrInvalid
	}
	values, err := persistence.ListWorkloadKeys(ctx, query)
	if err != nil {
		return nil, err
	}
	if len(values) > query.Limit {
		return nil, domain.ErrInvalid
	}
	for index := range values {
		values[index] = values[index].Normalize()
		if values[index].Validate() != nil || values[index].Key.TenantID != query.TenantID {
			return nil, domain.ErrInvalid
		}
		if index > 0 {
			previous, current := values[index-1].Key, values[index].Key
			if current.ApplicationKey < previous.ApplicationKey || current.ApplicationKey == previous.ApplicationKey && current.KeyID <= previous.KeyID {
				return nil, domain.ErrInvalid
			}
		}
	}
	return values, nil
}

type RevokeWorkloadKeyCapabilities interface {
	RevokeWorkloadKey(context.Context, RevokeWorkloadKeyInput) (domain.StoredWorkloadKey, bool, error)
}

type RevokeWorkloadKeyInput struct {
	TenantID              string
	ApplicationKey        string
	KeyID                 string
	ActorID               string
	AuthorizationRevision string
	Reason                string
	IdempotencyKey        string
	ExpectedRevision      int64
	Now                   time.Time
}

func RevokeWorkloadKey(ctx context.Context, persistence RevokeWorkloadKeyCapabilities, input RevokeWorkloadKeyInput) (domain.StoredWorkloadKey, bool, error) {
	input.TenantID = strings.TrimSpace(input.TenantID)
	input.ApplicationKey = strings.TrimSpace(input.ApplicationKey)
	input.KeyID = strings.TrimSpace(input.KeyID)
	input.ActorID = strings.TrimSpace(input.ActorID)
	input.AuthorizationRevision = strings.TrimSpace(input.AuthorizationRevision)
	input.Reason = strings.TrimSpace(input.Reason)
	input.IdempotencyKey = strings.TrimSpace(input.IdempotencyKey)
	input.Now = input.Now.UTC()
	probe := WorkloadKeyCursor{ApplicationKey: input.ApplicationKey, KeyID: input.KeyID}
	if persistence == nil || !domain.ValidIdentity(input.TenantID) || probe.Validate() != nil || input.ActorID == "" || !domain.ValidAuthorizationRevision(input.AuthorizationRevision) ||
		!validManagementOperationReason(input.Reason) ||
		!validManagementIdempotencyKey(input.IdempotencyKey) || input.ExpectedRevision < 1 || input.ExpectedRevision == math.MaxInt64 || input.Now.IsZero() {
		return domain.StoredWorkloadKey{}, false, domain.ErrInvalid
	}
	stored, replayed, err := persistence.RevokeWorkloadKey(ctx, input)
	if err != nil {
		return domain.StoredWorkloadKey{}, false, err
	}
	stored = stored.Normalize()
	if stored.Validate() != nil || stored.Key.TenantID != input.TenantID || stored.Key.ApplicationKey != input.ApplicationKey ||
		stored.Key.KeyID != input.KeyID || stored.Status != domain.WorkloadKeyRevoked || stored.Revision != input.ExpectedRevision+1 {
		return domain.StoredWorkloadKey{}, false, domain.ErrInvalid
	}
	return stored, replayed, nil
}

func validManagementOperationReason(value string) bool {
	value = strings.TrimSpace(value)
	return len(value) >= 3 && len(value) <= 512 && !strings.ContainsAny(value, "\x00\r\n<>&")
}

func validManagementIdempotencyKey(value string) bool {
	value = strings.TrimSpace(value)
	return managementIdempotencyKeyPattern.MatchString(value)
}
