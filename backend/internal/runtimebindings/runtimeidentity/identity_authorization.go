package runtimeidentity

import (
	"context"
	"errors"
	"slices"
	"strings"
	"time"

	"github.com/domainry/domainry-foundation/requestcontext"
	identitysdk "github.com/domainry/domainry-identity-sdk"
	identityscope "github.com/domainry/domainry-identity-sdk/application"
	domain "github.com/domainry/praxis-identity/internal/domain/runtimeidentity"
)

type PrincipalAuthorizationResolver struct {
	resolver    identitysdk.PrincipalResolver
	application identitysdk.ApplicationKey
}

func NewPrincipalAuthorizationResolver(resolver identitysdk.PrincipalResolver, application identitysdk.ApplicationKey) (*PrincipalAuthorizationResolver, error) {
	if resolver == nil || !application.Valid() {
		return nil, errors.New("Identity principal resolver is required")
	}
	return &PrincipalAuthorizationResolver{resolver: resolver, application: application}, nil
}

func (binding *PrincipalAuthorizationResolver) ResolveRuntimeAuthorization(ctx context.Context, tenantID, userID string, requested []string) (domain.AuthorizationSnapshot, error) {
	tenantID, userID = strings.TrimSpace(tenantID), strings.TrimSpace(userID)
	if ctx == nil || binding == nil || binding.resolver == nil || !binding.application.Valid() || !domain.ValidIdentity(tenantID) || !domain.ValidIdentity(userID) || len(requested) == 0 {
		return domain.AuthorizationSnapshot{}, domain.ErrInvalid
	}
	scoped := identityscope.WithScope(requestcontext.WithTenantID(ctx, tenantID), identitysdk.ApplicationScope{
		TenantID: identitysdk.TenantID(tenantID), ApplicationKey: binding.application,
	})
	resolution, err := binding.resolver.Resolve(scoped, identitysdk.PrincipalResolutionRequest{SubjectID: identitysdk.SubjectID(userID)})
	if err != nil {
		var sdkError *identitysdk.Error
		if errors.As(err, &sdkError) && (sdkError.Class == identitysdk.ErrorClassForbidden || sdkError.Class == identitysdk.ErrorClassNotFound) {
			return domain.AuthorizationSnapshot{}, domain.ErrForbidden
		}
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
		if policy.Effect == identitysdk.EffectDeny || !predicateMatchesCanonicalDataScopes(policy.Predicate, policy.DataScopes) {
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

func predicateMatchesCanonicalDataScopes(predicate identitysdk.Predicate, scopes []identitysdk.DataScope) bool {
	if predicateEmpty(predicate) {
		return true
	}
	if len(scopes) == 0 {
		return false
	}
	expected := make([]identitysdk.Predicate, 0, len(scopes))
	for _, scope := range scopes {
		if scope == identitysdk.DataScopeAll {
			return false
		}
		canonical, ok := canonicalScopePredicate(scope)
		if !ok {
			return false
		}
		expected = append(expected, canonical)
	}
	if len(expected) == 1 {
		return leafPredicateEqual(predicate, expected[0])
	}
	if strings.TrimSpace(predicate.Fact) != "" || len(predicate.Path) != 0 || predicate.Operator != "" ||
		predicate.Value != nil || len(predicate.All) != 0 || predicate.Not != nil || len(predicate.Any) != len(expected) {
		return false
	}
	for index := range expected {
		if !leafPredicateEqual(predicate.Any[index], expected[index]) {
			return false
		}
	}
	return true
}

func canonicalScopePredicate(scope identitysdk.DataScope) (identitysdk.Predicate, bool) {
	switch scope {
	case identitysdk.DataScopeOwner:
		return identitysdk.Predicate{Fact: "owner_user_id", Operator: identitysdk.OperatorEqual, Value: "$subject.id"}, true
	case identitysdk.DataScopeOrg:
		return identitysdk.Predicate{Fact: "owner_org_id", Operator: identitysdk.OperatorEqual, Value: "$subject.org_id"}, true
	case identitysdk.DataScopeOrgChild:
		return identitysdk.Predicate{Fact: "owner_org_id", Operator: identitysdk.OperatorIn, Value: "$subject.org_scope_ids"}, true
	case identitysdk.DataScopeTargetOrg:
		return identitysdk.Predicate{Fact: "owner_org_id", Operator: identitysdk.OperatorIn, Value: "$subject.support_org_scope_ids"}, true
	default:
		return identitysdk.Predicate{}, false
	}
}

func leafPredicateEqual(left, right identitysdk.Predicate) bool {
	return left.Fact == right.Fact && len(left.Path) == 0 && len(right.Path) == 0 &&
		left.Operator == right.Operator && left.Value == right.Value &&
		len(left.All) == 0 && len(left.Any) == 0 && left.Not == nil
}

func predicateEmpty(predicate identitysdk.Predicate) bool {
	return strings.TrimSpace(predicate.Fact) == "" && len(predicate.Path) == 0 && predicate.Operator == "" &&
		predicate.Value == nil && len(predicate.All) == 0 && len(predicate.Any) == 0 && predicate.Not == nil
}
