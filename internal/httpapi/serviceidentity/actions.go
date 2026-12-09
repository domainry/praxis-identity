package serviceidentity

import (
	"fmt"

	actioncontract "github.com/domainry/domainry-foundation/action"
	identitysdk "github.com/domainry/domainry-identity-sdk"
)

const (
	ManagementPermissionRead   = "praxis_service_workload_key.read"
	ManagementPermissionCreate = "praxis_service_workload_key.create"
	ManagementPermissionRevoke = "praxis_service_workload_key.revoke"
	managementSourceOwner      = "application:praxis_identity"
	managementActionOwner      = "praxis_identity"
	managementResourceKey      = "praxis_service_workload_key"
)

func ManagementActions() ([]actioncontract.ActionDefinition, error) {
	registry := actioncontract.NewRegistry()
	definitions := []actioncontract.ActionDefinition{
		managementAction("read", "Read platform workload keys", "读取平台工作负载密钥", "プラットフォームワークロードキーの閲覧", "GET", "/praxis/management/service-workload-keys", actioncontract.EffectRead, actioncontract.RiskMedium, "not_required", nil),
		managementAction("create", "Register rotated platform workload key", "注册轮换后的平台工作负载密钥", "ローテーション済みプラットフォームワークロードキーの登録", "POST", "/praxis/management/service-workload-keys", actioncontract.EffectWrite, actioncontract.RiskHigh, "caller_key_required", []actioncontract.ApprovalPolicy{actioncontract.ApprovalReason, actioncontract.ApprovalConfirmation}),
		managementAction("revoke", "Revoke platform workload key", "撤销平台工作负载密钥", "プラットフォームワークロードキーの失効", "POST", "/praxis/management/service-workload-keys/{applicationKey}/{keyID}/revoke", actioncontract.EffectWrite, actioncontract.RiskCritical, "caller_key_required", []actioncontract.ApprovalPolicy{actioncontract.ApprovalReason, actioncontract.ApprovalConfirmation}),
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
			return nil, fmt.Errorf("Praxis Identity management action %q has no Permission", action.Key)
		}
		permission := action.Permission
		localized := make(identitysdk.PermissionLocalizedText, len(permission.I18n))
		for locale, text := range permission.I18n {
			localized[locale] = identitysdk.PermissionText{
				ModuleLabel: text.ModuleLabel, GroupLabel: text.GroupLabel, ResourceLabel: text.ResourceLabel,
				OperationLabel: text.OperationLabel, Label: text.Label, Description: text.Description,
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

func ManagementPermissionSourceOwner() string {
	return managementSourceOwner
}

func managementAction(
	operation, english, chinese, japanese, method, route string,
	effect actioncontract.EffectClass,
	risk actioncontract.RiskLevel,
	idempotency string,
	approvals []actioncontract.ApprovalPolicy,
) actioncontract.ActionDefinition {
	key := managementResourceKey + "." + operation
	return actioncontract.ActionDefinition{
		Key: key, Owner: managementActionOwner, SourceKind: "management_action",
		CapabilityKey: "service_workload_key_management", CapabilityLabel: "Service workload key management",
		OperationKey: operation, OperationLabel: english, Label: english,
		Exposures:     []actioncontract.Exposure{actioncontract.ExposureManagement},
		Authorization: actioncontract.Authorization{Strategy: actioncontract.AuthorizationAuthenticated},
		HTTP:          &actioncontract.HTTPBinding{Method: method, RouteTemplate: route},
		Pages:         []actioncontract.PageBinding{{Route: "/identity/service-workload-keys", Label: "Service workload keys"}},
		Permission: &actioncontract.PermissionDefinition{
			Key: key, Owner: managementActionOwner, ModuleKey: "praxis_identity", GroupKey: "service_workload_keys",
			ResourceKey: managementResourceKey, OperationKey: operation, Label: english,
			Description: "Manage tenant-scoped public workload identity keys without storing private key material or accepting caller-authored grants.",
			Category:    "Identity", GrantMode: actioncontract.PermissionGrantDirect, ScopeKind: actioncontract.PermissionScopeNone,
			DefaultLocale: "en", LifecycleStatus: actioncontract.LifecycleActive,
			I18n: actioncontract.PermissionLocalizedText{
				"en": {ModuleLabel: "Identity", GroupLabel: "Service identities", ResourceLabel: "Workload keys", OperationLabel: english, Label: english},
				"zh": {ModuleLabel: "身份管理", GroupLabel: "服务身份", ResourceLabel: "工作负载密钥", OperationLabel: chinese, Label: chinese},
				"ja": {ModuleLabel: "ID 管理", GroupLabel: "サービス ID", ResourceLabel: "ワークロードキー", OperationLabel: japanese, Label: japanese},
			},
		},
		EffectClass: effect, RiskLevel: risk, ApprovalPolicies: approvals,
		IdempotencyDecision: idempotency, AuditClass: "identity_governance", AuditEvent: "identity.service_workload_key_" + operation,
		LifecycleStatus: actioncontract.LifecycleActive,
	}
}
