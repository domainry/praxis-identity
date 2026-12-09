package serviceidentity

import (
	"context"
	"strings"
	"time"

	domain "github.com/domainry/praxis-identity/internal/domain/serviceidentity"
)

type RegisterWorkloadKeyCapabilities interface {
	RegisterWorkloadKey(context.Context, domain.WorkloadKey, string, string, time.Time) error
}

type RegisterWorkloadKeyInput struct {
	Key     domain.WorkloadKey
	ActorID string
	Reason  string
	Now     time.Time
}

func RegisterWorkloadKey(ctx context.Context, persistence RegisterWorkloadKeyCapabilities, input RegisterWorkloadKeyInput) (domain.WorkloadKey, error) {
	input, err := prepareWorkloadKeyRegistration(input)
	if err != nil {
		return domain.WorkloadKey{}, err
	}
	if persistence == nil {
		return domain.WorkloadKey{}, domain.ErrInvalid
	}
	if err := persistence.RegisterWorkloadKey(ctx, input.Key, input.ActorID, input.Reason, input.Now); err != nil {
		return domain.WorkloadKey{}, err
	}
	return input.Key, nil
}

func prepareWorkloadKeyRegistration(input RegisterWorkloadKeyInput) (RegisterWorkloadKeyInput, error) {
	input.Key = input.Key.Normalize()
	input.ActorID = strings.TrimSpace(input.ActorID)
	input.Reason = strings.TrimSpace(input.Reason)
	input.Now = input.Now.UTC()
	if input.ActorID == "" || len(input.Reason) < 3 || len(input.Reason) > 512 ||
		strings.ContainsAny(input.Reason, "\x00\r\n") || input.Now.IsZero() {
		return RegisterWorkloadKeyInput{}, domain.ErrInvalid
	}
	revision, err := domain.AuthorizationRevision(input.Key)
	if err != nil {
		return RegisterWorkloadKeyInput{}, err
	}
	input.Key.AuthorizationRevision = revision
	if err := input.Key.Validate(input.Now); err != nil {
		return RegisterWorkloadKeyInput{}, err
	}
	return input, nil
}
