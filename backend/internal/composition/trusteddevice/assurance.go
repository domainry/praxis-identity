package trusteddevice

import (
	"context"
	"crypto/sha256"
	"encoding/hex"
	"errors"
	"strings"
	"time"

	identitysdk "github.com/domainry/domainry-identity-sdk"
	domain "github.com/domainry/praxis-identity/internal/domain/trusteddevice"
	handlers "github.com/domainry/praxis-identity/internal/handlers/trusteddevice"
	trustedhttp "github.com/domainry/praxis-identity/internal/httpapi/trusteddevice"
)

type ActionAssuranceAdapter struct {
	assurance identitysdk.ActionAssurance
}

func NewActionAssuranceAdapter(binding identitysdk.ActionAssuranceBinding) (*ActionAssuranceAdapter, error) {
	if binding == nil || binding.ActionAssurance() == nil {
		return nil, errors.New("Identity Action Assurance is unavailable")
	}
	return &ActionAssuranceAdapter{assurance: binding.ActionAssurance()}, nil
}

func (adapter *ActionAssuranceAdapter) Verify(
	ctx context.Context,
	principal domain.Principal,
	accessToken string,
	receipt string,
) (domain.ActionAssuranceProof, error) {
	if adapter == nil || adapter.assurance == nil || ctx == nil || principal.Validate() != nil ||
		strings.TrimSpace(accessToken) == "" || strings.TrimSpace(receipt) == "" {
		return domain.ActionAssuranceProof{}, domain.ErrInvalid
	}
	validated, err := adapter.assurance.ValidateActionAssuranceReceipt(ctx, identitysdk.ValidateActionAssuranceReceiptRequest{
		Token: receipt, TenantID: identitysdk.TenantID(principal.TenantID),
		SubjectID: identitysdk.SubjectID(principal.UserID), AccessToken: accessToken,
	})
	if err != nil || validated.Token == "" || string(validated.TenantID) != principal.TenantID ||
		string(validated.SubjectID) != principal.UserID {
		return domain.ActionAssuranceProof{}, domain.ErrForbidden
	}
	expiresAt, err := time.Parse(time.RFC3339Nano, validated.ExpiresAt)
	if err != nil {
		return domain.ActionAssuranceProof{}, domain.ErrForbidden
	}
	digest := sha256.Sum256([]byte(receipt))
	proof := domain.ActionAssuranceProof{ReceiptDigest: hex.EncodeToString(digest[:]), ExpiresAt: expiresAt.UTC()}
	if proof.Validate(time.Now().UTC()) != nil {
		return domain.ActionAssuranceProof{}, domain.ErrForbidden
	}
	return proof, nil
}

type Clock struct{}

func (Clock) Now() time.Time {
	return time.Now().UTC()
}

type Store interface {
	RegisterTrustedDevice(context.Context, domain.Device, domain.ActionAssuranceProof, string) (domain.Device, bool, error)
	ListUserDevices(context.Context, string, string) ([]domain.Device, error)
	RevokeTrustedDevice(context.Context, domain.Principal, string, uint64, domain.ActionAssuranceProof, string, time.Time) (domain.Device, bool, error)
}

type IDGenerator interface {
	NewDeviceID() (string, error)
}

type capabilitiesAdapter struct {
	Store
	*ActionAssuranceAdapter
	IDGenerator
	Clock
}

type OperationsAdapter struct {
	Store       Store
	Assurance   *ActionAssuranceAdapter
	IDGenerator IDGenerator
	Clock       Clock
}

func (adapter OperationsAdapter) capabilities() capabilitiesAdapter {
	return capabilitiesAdapter{
		Store:                  adapter.Store,
		ActionAssuranceAdapter: adapter.Assurance,
		IDGenerator:            adapter.IDGenerator,
		Clock:                  adapter.Clock,
	}
}

func (adapter OperationsAdapter) List(ctx context.Context, principal domain.Principal) ([]domain.Device, error) {
	return handlers.List(ctx, adapter.capabilities(), principal)
}

func (adapter OperationsAdapter) Register(ctx context.Context, input trustedhttp.RegisterDeviceCommand) (domain.Device, bool, error) {
	return handlers.Register(ctx, adapter.capabilities(), handlers.RegisterInput{
		Principal:        input.Principal,
		AccessToken:      input.AccessToken,
		AssuranceReceipt: input.AssuranceReceipt,
		Platform:         input.Platform,
		PublicKey:        input.PublicKey,
	})
}

func (adapter OperationsAdapter) Revoke(
	ctx context.Context,
	principal domain.Principal,
	accessToken string,
	assuranceReceipt string,
	deviceID string,
	expectedVersion uint64,
) (domain.Device, bool, error) {
	return handlers.Revoke(ctx, adapter.capabilities(), principal, accessToken, assuranceReceipt, deviceID, expectedVersion)
}

func (adapter OperationsAdapter) Now() time.Time {
	return adapter.Clock.Now()
}
