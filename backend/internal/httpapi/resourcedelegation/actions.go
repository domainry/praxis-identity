package resourcedelegation

import (
	"fmt"

	actioncontract "github.com/domainry/domainry-foundation/action"
	identitysdk "github.com/domainry/domainry-identity-sdk"
)

const (
	PermissionRead        = "praxis_resource_delegation.read"
	PermissionCreate      = "praxis_resource_delegation.create"
	PermissionRevoke      = "praxis_resource_delegation.revoke"
	managementSourceOwner = "application:praxis_identity"
	managementResourceKey = "praxis_resource_delegation"
)

func ManagementActions() ([]actioncontract.ActionDefinition, error) {
	registry := actioncontract.NewRegistry()
	definitions := []actioncontract.ActionDefinition{
		managementAction("read", "Read resource delegations", "查看资源委托", "リソース委任の閲覧", "GET", ManagementBasePath, actioncontract.EffectRead, actioncontract.RiskMedium),
		managementAction("create", "Create resource delegation", "创建资源委托", "リソース委任の作成", "POST", ManagementBasePath, actioncontract.EffectWrite, actioncontract.RiskCritical),
		managementAction("revoke", "Revoke resource delegation", "撤销资源委托", "リソース委任の失効", "POST", ManagementBasePath+"/{delegationID}/revoke", actioncontract.EffectWrite, actioncontract.RiskCritical),
	}
	if err := registry.Register(definitions...); err != nil {
		return nil, err
	}
	if err := registry.Freeze(); err != nil {
		return nil, err
	}
	return registry.Definitions(), nil
}

func ManagementPermissionDefinitions(actions []actioncontract.ActionDefinition) ([]identitysdk.PermissionDefinition, error) {
	definitions := make([]identitysdk.PermissionDefinition, 0, len(actions))
	for _, action := range actions {
		if action.Permission == nil {
			return nil, fmt.Errorf("Praxis Resource Delegation action %q has no Permission", action.Key)
		}
		permission := action.Permission
		localized := make(identitysdk.PermissionLocalizedText, len(permission.I18n))
		for locale, value := range permission.I18n {
			localized[locale] = identitysdk.PermissionText{
				ModuleLabel: value.ModuleLabel, GroupLabel: value.GroupLabel, ResourceLabel: value.ResourceLabel,
				OperationLabel: value.OperationLabel, Label: value.Label, Description: value.Description,
			}
		}
		definitions = append(definitions, identitysdk.PermissionDefinition{
			PermissionKey: permission.Key, ModuleKey: permission.ModuleKey, GroupKey: permission.GroupKey,
			ResourceKey: permission.ResourceKey, OperationKey: permission.OperationKey, Label: permission.Label,
			Description: permission.Description, Category: permission.Category, SourceKind: action.SourceKind,
			GrantMode: string(permission.GrantMode), ScopeKind: string(permission.ScopeKind), ObjectKey: permission.ObjectKey,
			DefaultLocale: permission.DefaultLocale, I18n: localized,
		})
	}
	return definitions, nil
}

func ManagementPermissionKeys(actions []actioncontract.ActionDefinition) []string {
	keys := make([]string, 0, len(actions))
	for _, action := range actions {
		if action.Permission != nil {
			keys = append(keys, action.Permission.Key)
		}
	}
	return keys
}

func ManagementPermissionSourceOwner() string { return managementSourceOwner }

func managementAction(
	operation, english, chinese, japanese, method, route string,
	effect actioncontract.EffectClass,
	risk actioncontract.RiskLevel,
) actioncontract.ActionDefinition {
	key := managementResourceKey + "." + operation
	approvals := []actioncontract.ApprovalPolicy(nil)
	idempotency := "not_required"
	if effect == actioncontract.EffectWrite {
		approvals = []actioncontract.ApprovalPolicy{actioncontract.ApprovalReason, actioncontract.ApprovalConfirmation}
		idempotency = "caller_key_required"
	}
	return actioncontract.ActionDefinition{
		Key: key, Owner: managementSourceOwner, SourceKind: "management_action",
		CapabilityKey: "resource_delegation_management", CapabilityLabel: "Resource delegation management",
		OperationKey: operation, OperationLabel: english, Label: english,
		Exposures:     []actioncontract.Exposure{actioncontract.ExposureManagement},
		Authorization: actioncontract.Authorization{Strategy: actioncontract.AuthorizationAuthenticated},
		HTTP:          &actioncontract.HTTPBinding{Method: method, RouteTemplate: route},
		Pages:         []actioncontract.PageBinding{{Route: "/identity/resource-delegations", Label: "Resource delegations"}},
		Permission: &actioncontract.PermissionDefinition{
			Key: key, Owner: managementSourceOwner, ModuleKey: "praxis_identity", GroupKey: "resource_delegations",
			ResourceKey: managementResourceKey, OperationKey: operation, Label: english,
			Description: "Manage tenant- and user-scoped delegation of one Workspace to one service account without exposing service credentials.",
			Category:    "Identity", GrantMode: actioncontract.PermissionGrantDirect, ScopeKind: actioncontract.PermissionScopeNone,
			DefaultLocale: "en", LifecycleStatus: actioncontract.LifecycleActive,
			I18n: actioncontract.PermissionLocalizedText{
				"en": {ModuleLabel: "Identity", GroupLabel: "Service identities", ResourceLabel: "Resource delegations", OperationLabel: english, Label: english},
				"zh": {ModuleLabel: "身份管理", GroupLabel: "服务身份", ResourceLabel: "资源委托", OperationLabel: chinese, Label: chinese},
				"ja": {ModuleLabel: "ID 管理", GroupLabel: "サービス ID", ResourceLabel: "リソース委任", OperationLabel: japanese, Label: japanese},
			},
		},
		EffectClass: effect, RiskLevel: risk, ApprovalPolicies: approvals,
		IdempotencyDecision: idempotency, AuditClass: "identity_governance", AuditEvent: "identity.resource_delegation_" + operation,
		LifecycleStatus: actioncontract.LifecycleActive,
	}
}
