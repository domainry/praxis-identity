package resourcedelegation

import (
	"context"
	"errors"
	"strings"
	"time"

	"github.com/domainry/domainry-foundation/requestcontext"
	identitysdk "github.com/domainry/domainry-identity-sdk"
	identityscope "github.com/domainry/domainry-identity-sdk/application"
	domain "github.com/domainry/praxis-identity/internal/domain/resourcedelegation"
	handlers "github.com/domainry/praxis-identity/internal/handlers/resourcedelegation"
)

type IdentityDirectory struct {
	projection  identitysdk.Projection
	principals  identitysdk.PrincipalResolver
	application identitysdk.ApplicationKey
}

func NewIdentityDirectory(projection identitysdk.Projection, principals identitysdk.PrincipalResolver, application identitysdk.ApplicationKey) (*IdentityDirectory, error) {
	if projection == nil || principals == nil || !application.Valid() {
		return nil, errors.New("Resource Delegation Identity directory is incomplete")
	}
	return &IdentityDirectory{projection: projection, principals: principals, application: application}, nil
}

func (directory *IdentityDirectory) ValidateServiceActor(ctx context.Context, input handlers.ValidateServiceActorInput) error {
	input.TenantID = strings.TrimSpace(input.TenantID)
	input.ApplicationKey = strings.TrimSpace(input.ApplicationKey)
	if ctx == nil || directory == nil || directory.projection == nil || !domain.ValidIdentifier(input.TenantID) ||
		!domain.ValidIdentifier(input.ApplicationKey) {
		return domain.ErrInvalid
	}
	user, found, err := directory.projection.FindUser(
		directory.scope(ctx, input.TenantID),
		identitysdk.UserLookup{UserID: identitysdk.SubjectID(input.ApplicationKey)},
	)
	if err != nil {
		return err
	}
	accountType := strings.TrimSpace(user.AccountType)
	if !found || user.UserID != input.ApplicationKey || user.Status != identitysdk.UserStatusActive ||
		accountType != "service" && accountType != "automation" {
		return domain.ErrForbidden
	}
	return nil
}

func (directory *IdentityDirectory) ResolveSubjectAuthorization(ctx context.Context, tenantID, userID string) (string, error) {
	tenantID = strings.TrimSpace(tenantID)
	userID = strings.TrimSpace(userID)
	if ctx == nil || directory == nil || directory.principals == nil || !domain.ValidIdentifier(tenantID) || !domain.ValidIdentifier(userID) {
		return "", domain.ErrInvalid
	}
	resolution, err := directory.principals.Resolve(
		directory.scope(ctx, tenantID),
		identitysdk.PrincipalResolutionRequest{SubjectID: identitysdk.SubjectID(userID)},
	)
	if err != nil {
		var sdkError *identitysdk.Error
		if errors.As(err, &sdkError) && (sdkError.Class == identitysdk.ErrorClassForbidden || sdkError.Class == identitysdk.ErrorClassNotFound) {
			return "", domain.ErrForbidden
		}
		return "", err
	}
	principal, bundle := resolution.Principal, resolution.AccessBundle
	if !principal.Known || principal.TenantID != tenantID || principal.UserID != userID ||
		!domain.ValidAuthorizationRevision(principal.AuthorizationRevision) ||
		principal.AuthorizationRevision != string(bundle.AuthorizationRevision) ||
		string(bundle.Subject.TenantID) != tenantID || string(bundle.Subject.SubjectID) != userID ||
		bundle.ExpiresAt.IsZero() || !time.Now().UTC().Before(bundle.ExpiresAt.UTC()) {
		return "", domain.ErrForbidden
	}
	return principal.AuthorizationRevision, nil
}

func (directory *IdentityDirectory) scope(ctx context.Context, tenantID string) context.Context {
	return identityscope.WithScope(requestcontext.WithTenantID(ctx, tenantID), identitysdk.ApplicationScope{
		TenantID: identitysdk.TenantID(tenantID), ApplicationKey: directory.application,
	})
}
