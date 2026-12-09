package runtimeidentity

import (
	"context"
	"errors"
	"slices"
	"strings"
	"time"

	identitysdk "github.com/domainry/domainry-identity-sdk"
	domain "github.com/domainry/praxis-identity/internal/domain/runtimeidentity"
)

type PrincipalAuthorizationResolver struct {
	resolver identitysdk.PrincipalResolver
}

func NewPrincipalAuthorizationResolver(resolver identitysdk.PrincipalResolver) (*PrincipalAuthorizationResolver, error) {
	if resolver == nil {
		return nil, errors.New("Identity principal resolver is required")
	}
	return &PrincipalAuthorizationResolver{resolver: resolver}, nil
}

func (binding *PrincipalAuthorizationResolver) ResolveRuntimeAuthorization(ctx context.Context, tenantID, userID string, requested []string) (domain.AuthorizationSnapshot, error) {
	tenantID, userID = strings.TrimSpace(tenantID), strings.TrimSpace(userID)
	if binding == nil || binding.resolver == nil || !domain.ValidIdentity(tenantID) || !domain.ValidIdentity(userID) || len(requested) == 0 {
		return domain.AuthorizationSnapshot{}, domain.ErrInvalid
	}
	resolution, err := binding.resolver.Resolve(ctx, identitysdk.PrincipalResolutionRequest{SubjectID: identitysdk.SubjectID(userID)})
	if err != nil {
		return domain.AuthorizationSnapshot{}, err
	}
	principal, bundle := resolution.Principal, resolution.AccessBundle
	if !principal.Known || principal.TenantID != tenantID || principal.UserID != userID ||
		principal.AuthorizationRevision == "" || principal.AuthorizationRevision != string(bundle.AuthorizationRevision) ||
		string(bundle.Subject.TenantID) != tenantID || string(bundle.Subject.SubjectID) != userID ||
		bundle.ExpiresAt.IsZero() || !time.Now().UTC().Before(bundle.ExpiresAt.UTC()) {
		return domain.AuthorizationSnapshot{}, domain.ErrForbidden
	}
	principal.AccessBundle = &bundle
	grants := make([]domain.CapabilityGrant, 0, len(requested))
	for _, capability := range requested {
		grant, err := resolveCapabilityGrant(principal, bundle, capability)
		if err != nil {
			return domain.AuthorizationSnapshot{}, err
		}
		grants = append(grants, grant)
	}
	snapshot := domain.AuthorizationSnapshot{
		AuthorizationRevision: principal.AuthorizationRevision,
		OrgID:                 bundle.Subject.OrgID,
		OrgScopeIDs:           append([]string(nil), bundle.Subject.OrgScopeIDs...),
		SupportOrgID:          bundle.Subject.SupportOrgID,
		SupportOrgScopeIDs:    append([]string(nil), bundle.Subject.SupportOrgScopeIDs...),
		ReportingScopeUserIDs: subjectIDs(bundle.Subject.ReportingScopeUserIDs),
		Grants:                grants,
	}.Normalize()
	if snapshot.Validate() != nil {
		return domain.AuthorizationSnapshot{}, domain.ErrForbidden
	}
	return snapshot, nil
}

func subjectIDs(values []identitysdk.SubjectID) []string {
	result := make([]string, 0, len(values))
	for _, value := range values {
		result = append(result, string(value))
	}
	return result
}

func resolveCapabilityGrant(principal identitysdk.Principal, bundle identitysdk.AccessBundle, capability string) (domain.CapabilityGrant, error) {
	capability = strings.TrimSpace(capability)
	separator := strings.LastIndexByte(capability, '.')
	if separator <= 0 || separator == len(capability)-1 || !principal.HasPermission(capability) {
		return domain.CapabilityGrant{}, domain.ErrForbidden
	}
	resource, action := capability[:separator], capability[separator+1:]
	for _, guardrail := range bundle.Guardrails {
		resourceMatches := guardrail.Resource == "" || guardrail.Resource == "*" || strings.TrimSpace(string(guardrail.Resource)) == resource
		actionMatches := guardrail.Action == "" || guardrail.Action == "*" || strings.TrimSpace(string(guardrail.Action)) == action
		if resourceMatches && actionMatches && guardrail.Effect == identitysdk.EffectDeny {
			return domain.CapabilityGrant{}, domain.ErrForbidden
		}
	}
	scopes := make([]string, 0, 5)
	for _, policy := range bundle.DataPolicies {
		if strings.TrimSpace(string(policy.Resource)) != resource || strings.TrimSpace(string(policy.Action)) != action {
			continue
		}
		if policy.Effect == identitysdk.EffectDeny || !predicateEmpty(policy.Predicate) {
			return domain.CapabilityGrant{}, domain.ErrForbidden
		}
		if policy.Effect != identitysdk.EffectAllow {
			continue
		}
		for _, scope := range policy.DataScopes {
			if !scope.Valid() {
				return domain.CapabilityGrant{}, domain.ErrForbidden
			}
			scopes = append(scopes, string(scope))
		}
	}
	slices.Sort(scopes)
	scopes = slices.Compact(scopes)
	if len(scopes) == 0 {
		return domain.CapabilityGrant{}, domain.ErrForbidden
	}
	return domain.CapabilityGrant{Capability: capability, DataScopes: scopes}, nil
}

func predicateEmpty(predicate identitysdk.Predicate) bool {
	return strings.TrimSpace(predicate.Fact) == "" && len(predicate.Path) == 0 && predicate.Operator == "" &&
		predicate.Value == nil && len(predicate.All) == 0 && len(predicate.Any) == 0 && predicate.Not == nil
}
