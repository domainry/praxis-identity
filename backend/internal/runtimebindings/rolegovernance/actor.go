package rolegovernance

import (
	"context"
	"errors"

	"github.com/domainry/domainry-foundation/requestcontext"
	identitysdk "github.com/domainry/domainry-identity-sdk"
	identityscope "github.com/domainry/domainry-identity-sdk/application"
	domain "github.com/domainry/praxis-identity/internal/domain/rolegovernance"
)

type HumanActors struct {
	users       identitysdk.Projection
	application identitysdk.ApplicationKey
}

func NewHumanActors(users identitysdk.Projection, application identitysdk.ApplicationKey) (*HumanActors, error) {
	if users == nil || !application.Valid() {
		return nil, errors.New("role publisher Identity projection is unavailable")
	}
	return &HumanActors{users: users, application: application}, nil
}

func (actors *HumanActors) ActiveHuman(ctx context.Context, actor domain.Actor) (bool, error) {
	ctx = identityscope.WithScope(requestcontext.WithTenantID(ctx, actor.TenantID), identitysdk.ApplicationScope{
		TenantID: identitysdk.TenantID(actor.TenantID), ApplicationKey: actors.application,
	})
	user, found, err := actors.users.FindUser(ctx, identitysdk.UserLookup{UserID: identitysdk.SubjectID(actor.UserID)})
	return found && user.UserID == actor.UserID && user.Status == identitysdk.UserStatusActive && user.AccountType == "human", err
}

func (actors *HumanActors) Department(ctx context.Context, tenant, userID string) (string, bool, error) {
	ctx = identityscope.WithScope(requestcontext.WithTenantID(ctx, tenant), identitysdk.ApplicationScope{TenantID: identitysdk.TenantID(tenant), ApplicationKey: actors.application})
	user, found, err := actors.users.FindUser(ctx, identitysdk.UserLookup{UserID: identitysdk.SubjectID(userID)})
	if err != nil || !found || user.UserID != userID || user.Status != identitysdk.UserStatusActive || user.AccountType != "human" {
		return "", false, err
	}
	return user.OrgID, true, nil
}
