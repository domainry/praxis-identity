package serviceidentity

import (
	"context"
	"strings"
	"time"

	domain "github.com/domainry/praxis-identity/internal/domain/serviceidentity"
)

const MaxWorkloadKeyPageSize = domain.MaxWorkloadKeyPageSize

type WorkloadKeyCursor = domain.WorkloadKeyCursor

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
	if persistence == nil || !domain.ValidIdentity(input.Key.TenantID) || source.Validate() != nil {
		return domain.StoredWorkloadKey{}, false, domain.ErrInvalid
	}
	if target.Validate() != nil || input.SourceKeyID == input.Key.KeyID || len(input.Key.PublicKey) != domain.PublicKeySize {
		return domain.StoredWorkloadKey{}, false, domain.ErrInvalid
	}
	if input.ActorID == "" || !domain.ValidAuthorizationRevision(input.AuthorizationRevision) || !domain.ManagementReason(input.Reason).ValidForManagement() {
		return domain.StoredWorkloadKey{}, false, domain.ErrInvalid
	}
	if !input.Key.HasManagedCreationDefaults() || !domain.ManagementIdempotencyKey(input.IdempotencyKey).Valid() || !input.Key.HasValidManagedExpiry(input.Now) {
		return domain.StoredWorkloadKey{}, false, domain.ErrInvalid
	}
	stored, replayed, err := persistence.CreateManagedWorkloadKey(ctx, input)
	if err != nil {
		return domain.StoredWorkloadKey{}, false, err
	}
	stored = stored.Normalize()
	if stored.Validate() != nil || !stored.MatchesCreated(input.Key) {
		return domain.StoredWorkloadKey{}, false, domain.ErrInvalid
	}
	return stored, replayed, nil
}

type ListWorkloadKeysQuery struct {
	SubjectID string
	TenantID  string
	After     WorkloadKeyCursor
	Limit     int
}

type ListWorkloadKeysCapabilities interface {
	ListWorkloadKeys(context.Context, ListWorkloadKeysQuery) ([]domain.StoredWorkloadKey, error)
}

func ListWorkloadKeys(ctx context.Context, persistence ListWorkloadKeysCapabilities, query ListWorkloadKeysQuery) ([]domain.StoredWorkloadKey, error) {
	query.TenantID = strings.TrimSpace(query.TenantID)
	query.After = query.After.Normalize()
	if query.SubjectID != "" && (!domain.ValidIdentity(query.SubjectID) || query.SubjectID != strings.TrimSpace(query.SubjectID)) {
		return nil, domain.ErrInvalid
	}
	if persistence == nil || !domain.ValidIdentity(query.TenantID) || query.After.Validate() != nil {
		return nil, domain.ErrInvalid
	}
	if query.Limit < 1 || query.Limit > MaxWorkloadKeyPageSize+1 {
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
		if values[index].Validate() != nil || !values[index].MatchesListScope(query.TenantID, query.SubjectID) {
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
	if persistence == nil || !domain.ValidIdentity(input.TenantID) || probe.Validate() != nil {
		return domain.StoredWorkloadKey{}, false, domain.ErrInvalid
	}
	if input.ActorID == "" || !domain.ValidAuthorizationRevision(input.AuthorizationRevision) || !domain.ManagementReason(input.Reason).ValidForManagement() {
		return domain.StoredWorkloadKey{}, false, domain.ErrInvalid
	}
	if !domain.ManagementIdempotencyKey(input.IdempotencyKey).Valid() || !domain.WorkloadKeyRevision(input.ExpectedRevision).ValidExpected() || input.Now.IsZero() {
		return domain.StoredWorkloadKey{}, false, domain.ErrInvalid
	}
	stored, replayed, err := persistence.RevokeWorkloadKey(ctx, input)
	if err != nil {
		return domain.StoredWorkloadKey{}, false, err
	}
	stored = stored.Normalize()
	if stored.Validate() != nil || !stored.MatchesRevoked(input.TenantID, input.ApplicationKey, input.KeyID, input.ExpectedRevision) {
		return domain.StoredWorkloadKey{}, false, domain.ErrInvalid
	}
	return stored, replayed, nil
}
