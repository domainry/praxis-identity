import type { PermissionCatalogItem } from "./project-client";

export type PermissionTreeGroupKey =
  | "overview"
  | "organization"
  | "code"
  | "models"
  | "security"
  | "system";

export type PermissionTreeMenuKey =
  | "monitoring_overview"
  | "monitoring_alerts"
  | "monitoring_controls"
  | "organizations"
  | "members"
  | "roles"
  | "service_accounts"
  | "sso"
  | "access_policies"
  | "workload_keys"
  | "trusted_devices"
  | "resource_delegations"
  | "code_resources"
  | "code_repositories"
  | "code_infrastructure"
  | "code_environments"
  | "code_sessions"
  | "code_tool_policy"
  | "models_catalog"
  | "models_connections"
  | "models_pricing"
  | "models_routes"
  | "secrets_mine"
  | "secrets_tenant"
  | "usage_me"
  | "usage_tenant"
  | "usage_policies"
  | "guard_admission"
  | "guard_reviews"
  | "guard_policies"
  | "guard_detectors"
  | "audit"
  | "system_runtime"
  | "system_metadata"
  | "system_business"
  | `custom:${string}`;

export interface PermissionTreeMenu {
  key: PermissionTreeMenuKey;
  groupKey: PermissionTreeGroupKey;
  fallbackLabel?: string;
  items: PermissionCatalogItem[];
}

export interface PermissionTreeGroup {
  key: PermissionTreeGroupKey;
  menus: PermissionTreeMenu[];
  totalCount: number;
}

const GROUP_ORDER: PermissionTreeGroupKey[] = [
  "overview",
  "organization",
  "code",
  "models",
  "security",
  "system",
];

const MENU_ORDER: Record<string, number> = {
  monitoring_overview: 10,
  monitoring_alerts: 11,
  monitoring_controls: 12,
  organizations: 20,
  members: 21,
  roles: 22,
  service_accounts: 23,
  sso: 24,
  access_policies: 25,
  workload_keys: 26,
  trusted_devices: 27,
  resource_delegations: 28,
  code_resources: 30,
  code_repositories: 31,
  code_infrastructure: 32,
  code_environments: 33,
  code_sessions: 34,
  code_tool_policy: 35,
  models_catalog: 40,
  models_connections: 41,
  models_pricing: 42,
  models_routes: 43,
  secrets_mine: 44,
  secrets_tenant: 45,
  usage_me: 46,
  usage_tenant: 47,
  usage_policies: 48,
  guard_reviews: 50,
  guard_policies: 51,
  guard_detectors: 52,
  guard_admission: 53,
  audit: 54,
  system_runtime: 60,
  system_metadata: 61,
  system_business: 62,
};

function classifyPermission(item: PermissionCatalogItem): {
  groupKey: PermissionTreeGroupKey;
  menuKey: PermissionTreeMenuKey;
  fallbackLabel?: string;
} {
  const key = item.key.toLowerCase();
  const mod = item.moduleKey.toLowerCase();

  if (mod === "monitoring" || key.startsWith("monitoring.")) {
    if (key.startsWith("monitoring.alert") || key.startsWith("monitoring.incident")) {
      return { groupKey: "overview", menuKey: "monitoring_alerts" };
    }
    if (key.startsWith("monitoring.maintenance")) {
      return { groupKey: "overview", menuKey: "monitoring_controls" };
    }
    return { groupKey: "overview", menuKey: "monitoring_overview" };
  }

  if (key.startsWith("praxis_service_workload_key.")) {
    return { groupKey: "organization", menuKey: "workload_keys" };
  }
  if (key.startsWith("praxis_trusted_device.")) {
    return { groupKey: "organization", menuKey: "trusted_devices" };
  }
  if (key.startsWith("praxis_resource_delegation.")) {
    return { groupKey: "organization", menuKey: "resource_delegations" };
  }
  if (key.startsWith("identity.organization_unit")) {
    return { groupKey: "organization", menuKey: "organizations" };
  }
  if (
    key.startsWith("identity.users.") ||
    key.startsWith("identity.accounts.") ||
    key.startsWith("identity.profile_bindings.")
  ) {
    return { groupKey: "organization", menuKey: "members" };
  }
  if (
    key.startsWith("identity.roles.") ||
    key.startsWith("identity.role_") ||
    key.startsWith("identity.user_role_assignments.") ||
    key.startsWith("identity.permissions.") ||
    key.startsWith("identity.menus.") ||
    key.startsWith("identity.entitlements.") ||
    key.startsWith("identity.platform_capabilities.")
  ) {
    return { groupKey: "organization", menuKey: "roles" };
  }
  if (key.startsWith("identity.handler_delivery.")) {
    return { groupKey: "organization", menuKey: "service_accounts" };
  }
  if (
    key.startsWith("auth.") ||
    key.startsWith("identity.enterprise_domains.") ||
    key.startsWith("identity.login_policy.")
  ) {
    return { groupKey: "organization", menuKey: "sso" };
  }
  if (key.startsWith("identity.access")) {
    return { groupKey: "organization", menuKey: "access_policies" };
  }
  if (key.startsWith("identity.metadata")) {
    return { groupKey: "system", menuKey: "system_metadata" };
  }

  if (mod === "control" || key.startsWith("code.") || key.startsWith("git_repository.")) {
    if (key.startsWith("code.repositories.") || key.startsWith("code.repository_") || key.startsWith("git_repository.")) {
      return { groupKey: "code", menuKey: "code_repositories" };
    }
    if (key.startsWith("code.infrastructure.")) {
      return { groupKey: "code", menuKey: "code_infrastructure" };
    }
    if (key.startsWith("code.environment")) {
      return { groupKey: "code", menuKey: "code_environments" };
    }
    if (key.startsWith("code.sessions.")) {
      return { groupKey: "code", menuKey: "code_sessions" };
    }
    if (key.startsWith("code.tool_policy.")) {
      return { groupKey: "code", menuKey: "code_tool_policy" };
    }
    return { groupKey: "code", menuKey: "code_resources" };
  }

  if (mod === "model" || key.startsWith("model.")) {
    if (key.startsWith("model.connection.")) return { groupKey: "models", menuKey: "models_connections" };
    if (key.startsWith("model.pricing.")) return { groupKey: "models", menuKey: "models_pricing" };
    if (key.startsWith("model.route.")) return { groupKey: "models", menuKey: "models_routes" };
    return { groupKey: "models", menuKey: "models_catalog" };
  }
  if (mod === "secret" || key.startsWith("secret.") || key.startsWith("secret_value.")) {
    if (key.startsWith("secret.tenant.")) return { groupKey: "models", menuKey: "secrets_tenant" };
    return { groupKey: "models", menuKey: "secrets_mine" };
  }
  if (mod === "usage" || key.startsWith("usage.")) {
    if (key.startsWith("usage.own.")) return { groupKey: "models", menuKey: "usage_me" };
    if (key.startsWith("usage.policy.")) return { groupKey: "models", menuKey: "usage_policies" };
    return { groupKey: "models", menuKey: "usage_tenant" };
  }

  if (mod === "guard" || key.startsWith("guard_") || key.startsWith("guard.")) {
    if (key.startsWith("guard_security_")) return { groupKey: "security", menuKey: "guard_reviews" };
    if (key.startsWith("guard_policy_")) return { groupKey: "security", menuKey: "guard_policies" };
    if (key.startsWith("guard_detector_")) return { groupKey: "security", menuKey: "guard_detectors" };
    return { groupKey: "security", menuKey: "guard_admission" };
  }
  if (mod === "audit" || key.startsWith("audit.")) {
    return { groupKey: "security", menuKey: "audit" };
  }

  if (mod === "runtime" || key.startsWith("runtime.")) {
    return { groupKey: "system", menuKey: "system_runtime" };
  }
  if (mod === "metadata" || key.startsWith("metadata.")) {
    return { groupKey: "system", menuKey: "system_metadata" };
  }
  if (mod === "business" || key.startsWith("record_timer")) {
    return { groupKey: "system", menuKey: "system_business" };
  }

  const bucket = (item.resourceLabel || item.moduleKey || item.groupKey || "other").trim();
  return {
    groupKey: "system",
    menuKey: `custom:${bucket.toLowerCase()}`,
    fallbackLabel: bucket,
  };
}

export function buildPermissionTree(
  catalog: PermissionCatalogItem[],
  options: {
    query?: string;
    selectedOnly?: boolean;
    selectedKeys?: ReadonlySet<string>;
    groupLabel?: (key: PermissionTreeGroupKey) => string;
    menuLabel?: (menu: PermissionTreeMenu) => string;
  } = {},
): PermissionTreeGroup[] {
  const normalized = (options.query ?? "").trim().toLocaleLowerCase();
  const selectedOnly = Boolean(options.selectedOnly);
  const selectedKeys = options.selectedKeys;

  const groups = new Map<PermissionTreeGroupKey, Map<PermissionTreeMenuKey, PermissionTreeMenu>>();

  for (const item of catalog) {
    if (selectedOnly && (!selectedKeys || !selectedKeys.has(item.key))) {
      continue;
    }
    const { groupKey, menuKey, fallbackLabel } = classifyPermission(item);
    if (normalized) {
      const gText = options.groupLabel ? options.groupLabel(groupKey) : groupKey;
      const mText = options.menuLabel
        ? options.menuLabel({ key: menuKey, groupKey, fallbackLabel, items: [] })
        : (fallbackLabel ?? menuKey);
      const haystack = `${item.label} ${item.description} ${item.key} ${item.moduleKey} ${item.resourceLabel} ${item.actionLabel} ${gText} ${mText}`.toLocaleLowerCase();
      if (!haystack.includes(normalized)) {
        continue;
      }
    }
    let menuMap = groups.get(groupKey);
    if (!menuMap) {
      menuMap = new Map();
      groups.set(groupKey, menuMap);
    }
    let menu = menuMap.get(menuKey);
    if (!menu) {
      menu = { key: menuKey, groupKey, fallbackLabel, items: [] };
      menuMap.set(menuKey, menu);
    }
    menu.items.push(item);
  }

  const result: PermissionTreeGroup[] = [];
  for (const groupKey of GROUP_ORDER) {
    const menuMap = groups.get(groupKey);
    if (!menuMap || menuMap.size === 0) continue;
    const menus = [...menuMap.values()]
      .map((menu) => ({
        ...menu,
        items: [...menu.items].sort((left, right) => left.key.localeCompare(right.key)),
      }))
      .sort((left, right) => {
        const orderDiff = (MENU_ORDER[left.key] ?? 999) - (MENU_ORDER[right.key] ?? 999);
        return orderDiff !== 0 ? orderDiff : left.key.localeCompare(right.key);
      });
    const totalCount = menus.reduce((sum, menu) => sum + menu.items.length, 0);
    result.push({ key: groupKey, menus, totalCount });
  }
  return result;
}
