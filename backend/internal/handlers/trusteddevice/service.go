package trusteddevice

import (
	"context"
	"errors"
	"time"

	domain "github.com/domainry/praxis-identity/internal/domain/trusteddevice"
)

type RegisterCapabilities interface {
	RegisterTrustedDevice(context.Context, domain.Device, domain.ActionAssuranceProof, string) (domain.Device, bool, error)
	Verify(context.Context, domain.Principal, string, string) (domain.ActionAssuranceProof, error)
	NewDeviceID() (string, error)
	Now() time.Time
}

type ListCapabilities interface {
	ListUserDevices(context.Context, string, string) ([]domain.Device, error)
}

type RevokeCapabilities interface {
	RevokeTrustedDevice(context.Context, domain.Principal, string, uint64, domain.ActionAssuranceProof, string, time.Time) (domain.Device, bool, error)
	Verify(context.Context, domain.Principal, string, string) (domain.ActionAssuranceProof, error)
	Now() time.Time
}

type VerifyApprovalCapabilities interface {
	FindTrustedDevice(context.Context, string, string, string) (domain.Device, error)
	ConsumeTrustedApproval(context.Context, domain.ApprovalConsumption) (domain.VerifiedApproval, bool, error)
	VerifyEd25519Signature(publicKey, payload, signature []byte) bool
	Now() time.Time
}

type RegisterInput struct {
	Principal        domain.Principal
	AccessToken      string
	AssuranceReceipt string
	Platform         string
	PublicKey        []byte
}

func Register(
	ctx context.Context,
	capabilities RegisterCapabilities,
	input RegisterInput,
) (domain.Device, bool, error) {
	credentials := domain.RegistrationCredentials{
		AccessToken:      input.AccessToken,
		AssuranceReceipt: input.AssuranceReceipt,
		PublicKey:        input.PublicKey,
	}
	if ctx == nil || capabilities == nil || input.Principal.Validate() != nil || !credentials.Valid() {
		return domain.Device{}, false, domain.ErrInvalid
	}
	proof, err := capabilities.Verify(ctx, input.Principal, input.AccessToken, input.AssuranceReceipt)
	if err != nil {
		return domain.Device{}, false, domain.ErrForbidden
	}
	deviceID, err := capabilities.NewDeviceID()
	if err != nil {
		return domain.Device{}, false, err
	}
	device, err := domain.NewDevice(deviceID, input.Principal, input.Platform, input.PublicKey, capabilities.Now())
	if err != nil {
		return domain.Device{}, false, err
	}
	actionDigest, err := domain.RegistrationActionDigest(input.Principal, device.Platform, device.KeyFingerprint)
	if err != nil {
		return domain.Device{}, false, err
	}
	return capabilities.RegisterTrustedDevice(ctx, device, proof, actionDigest)
}

func List(ctx context.Context, capabilities ListCapabilities, principal domain.Principal) ([]domain.Device, error) {
	if ctx == nil || capabilities == nil || principal.Validate() != nil {
		return nil, domain.ErrInvalid
	}
	return capabilities.ListUserDevices(ctx, principal.TenantID, principal.UserID)
}

func Revoke(
	ctx context.Context,
	capabilities RevokeCapabilities,
	principal domain.Principal,
	accessToken string,
	assuranceReceipt string,
	deviceID string,
	expectedVersion uint64,
) (domain.Device, bool, error) {
	credentials := domain.RevocationCredentials{
		AccessToken:      accessToken,
		AssuranceReceipt: assuranceReceipt,
		DeviceID:         deviceID,
		ExpectedVersion:  expectedVersion,
	}
	if ctx == nil || capabilities == nil || principal.Validate() != nil || !credentials.Valid() {
		return domain.Device{}, false, domain.ErrInvalid
	}
	proof, err := capabilities.Verify(ctx, principal, accessToken, assuranceReceipt)
	if err != nil {
		return domain.Device{}, false, domain.ErrForbidden
	}
	actionDigest, err := domain.RevocationActionDigest(principal, deviceID, expectedVersion)
	if err != nil {
		return domain.Device{}, false, err
	}
	return capabilities.RevokeTrustedDevice(ctx, principal, deviceID, expectedVersion, proof, actionDigest, capabilities.Now())
}

func VerifyApproval(
	ctx context.Context,
	capabilities VerifyApprovalCapabilities,
	principal domain.Principal,
	signed domain.SignedApproval,
) (domain.VerifiedApproval, bool, error) {
	if ctx == nil || capabilities == nil || principal.Validate() != nil {
		return domain.VerifiedApproval{}, false, domain.ErrInvalid
	}
	device, err := capabilities.FindTrustedDevice(ctx, principal.TenantID, principal.UserID, signed.DeviceID)
	if err != nil {
		if errors.Is(err, domain.ErrNotFound) {
			return domain.VerifiedApproval{}, false, domain.ErrForbidden
		}
		return domain.VerifiedApproval{}, false, err
	}
	consumption, err := domain.VerifySignedApproval(principal, device, signed, capabilities.Now(), capabilities.VerifyEd25519Signature)
	if err != nil {
		return domain.VerifiedApproval{}, false, err
	}
	return capabilities.ConsumeTrustedApproval(ctx, consumption)
}
