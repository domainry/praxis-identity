package trusteddevice

import (
	"fmt"

	actioncontract "github.com/domainry/domainry-foundation/action"
	identitysdk "github.com/domainry/domainry-identity-sdk"
)

const (
	PermissionRead        = "praxis_trusted_device.read"
	PermissionRegister    = "praxis_trusted_device.register"
	PermissionRevoke      = "praxis_trusted_device.revoke"
	managementSourceOwner = "application:praxis_identity"
	managementResourceKey = "praxis_trusted_device"
)

func ManagementActions() ([]actioncontract.ActionDefinition, error) {
	registry := actioncontract.NewRegistry()
	definitions := []actioncontract.ActionDefinition{
		managementAction("read", "Read trusted devices", "查看可信设备", "信頼済みデバイスの閲覧", "GET", "/api/identity-management/v1/trusted-devices", actioncontract.EffectRead, actioncontract.RiskMedium, nil),
		managementAction("register", "Register trusted device", "注册可信设备", "信頼済みデバイスの登録", "POST", "/api/identity-management/v1/trusted-devices", actioncontract.EffectWrite, actioncontract.RiskHigh, []actioncontract.ApprovalPolicy{actioncontract.ApprovalConfirmation}),
		managementAction("revoke", "Revoke trusted device", "撤销可信设备", "信頼済みデバイスの失効", "POST", "/api/identity-management/v1/trusted-devices/{deviceID}/revoke", actioncontract.EffectWrite, actioncontract.RiskCritical, []actioncontract.ApprovalPolicy{actioncontract.ApprovalConfirmation}),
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
			return nil, fmt.Errorf("Praxis Trusted Device action %q has no Permission", action.Key)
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

func ManagementPermissionSourceOwner() string {
	return managementSourceOwner
}

func managementAction(
	operation string,
	english string,
	chinese string,
	japanese string,
	method string,
	route string,
	effect actioncontract.EffectClass,
	risk actioncontract.RiskLevel,
	approvals []actioncontract.ApprovalPolicy,
) actioncontract.ActionDefinition {
	key := managementResourceKey + "." + operation
	return actioncontract.ActionDefinition{
		Key: key, Owner: managementSourceOwner, SourceKind: "management_action",
		CapabilityKey: "trusted_device_management", CapabilityLabel: "Trusted device management",
		OperationKey: operation, OperationLabel: english, Label: english,
		Exposures:     []actioncontract.Exposure{actioncontract.ExposureManagement},
		Authorization: actioncontract.Authorization{Strategy: actioncontract.AuthorizationAuthenticated},
		HTTP:          &actioncontract.HTTPBinding{Method: method, RouteTemplate: route},
		Pages:         []actioncontract.PageBinding{{Route: "/identity/trusted-devices", Label: "Trusted devices"}},
		Permission: &actioncontract.PermissionDefinition{
			Key: key, Owner: managementSourceOwner, ModuleKey: "praxis_identity", GroupKey: "trusted_devices",
			ResourceKey: managementResourceKey, OperationKey: operation, Label: english,
			Description: "Manage user-owned trusted device keys used for payload-bound high-risk tool approvals.",
			Category:    "Identity", GrantMode: actioncontract.PermissionGrantDirect, ScopeKind: actioncontract.PermissionScopeNone,
			DefaultLocale: "en", LifecycleStatus: actioncontract.LifecycleActive,
			I18n: actioncontract.PermissionLocalizedText{
				"en": {ModuleLabel: "Identity", GroupLabel: "Trusted devices", ResourceLabel: "Trusted devices", OperationLabel: english, Label: english},
				"zh": {ModuleLabel: "身份管理", GroupLabel: "可信设备", ResourceLabel: "可信设备", OperationLabel: chinese, Label: chinese},
				"ja": {ModuleLabel: "ID 管理", GroupLabel: "信頼済みデバイス", ResourceLabel: "信頼済みデバイス", OperationLabel: japanese, Label: japanese},
			},
		},
		EffectClass: effect, RiskLevel: risk, ApprovalPolicies: approvals,
		IdempotencyDecision: "caller_key_required", AuditClass: "identity_governance", AuditEvent: "identity.trusted_device_" + operation,
		LifecycleStatus: actioncontract.LifecycleActive,
	}
}
