import { ChevronDown, ChevronRight, Folder, FolderOpen } from "lucide-react";
import React, { useMemo, useState } from "react";
import type { Translator } from "../i18n";
import { roleDataScopes, type PermissionCatalogItem, type RoleDataScope } from "../project-client";
import {
  buildPermissionTree,
  type PermissionTreeGroupKey,
  type PermissionTreeMenu,
} from "../role-permission-tree";
import { Button, Checkbox, Select, SelectOption } from "./ui";

const GROUP_LABEL_KEYS = {
  overview: "permGroupOverview",
  organization: "permGroupOrganization",
  code: "permGroupCode",
  models: "permGroupModels",
  security: "permGroupSecurity",
  system: "permGroupSystem",
} as const;

const MENU_LABEL_KEYS = {
  monitoring_overview: "permMenuMonitoringOverview",
  monitoring_alerts: "permMenuMonitoringAlerts",
  monitoring_controls: "permMenuMonitoringControls",
  organizations: "permMenuOrganizations",
  members: "permMenuMembers",
  roles: "permMenuRoles",
  service_accounts: "permMenuServiceAccounts",
  sso: "permMenuSSO",
  access_policies: "permMenuAccessPolicies",
  workload_keys: "permMenuWorkloadKeys",
  trusted_devices: "permMenuTrustedDevices",
  resource_delegations: "permMenuResourceDelegations",
  code_resources: "permMenuCodeResources",
  code_repositories: "permMenuCodeRepositories",
  code_infrastructure: "permMenuCodeInfrastructure",
  code_environments: "permMenuCodeEnvironments",
  code_sessions: "permMenuCodeSessions",
  code_tool_policy: "permMenuCodeToolPolicy",
  models_catalog: "permMenuModelsCatalog",
  models_connections: "permMenuModelsConnections",
  models_pricing: "permMenuModelsPricing",
  models_routes: "permMenuModelsRoutes",
  secrets_mine: "permMenuSecretsMine",
  secrets_tenant: "permMenuSecretsTenant",
  usage_me: "permMenuUsageMe",
  usage_tenant: "permMenuUsageTenant",
  usage_policies: "permMenuUsagePolicies",
  guard_admission: "permMenuGuardAdmission",
  guard_reviews: "permMenuGuardReviews",
  guard_policies: "permMenuGuardPolicies",
  guard_detectors: "permMenuGuardDetectors",
  audit: "permMenuAudit",
  system_runtime: "permMenuSystemRuntime",
  system_metadata: "permMenuSystemMetadata",
  system_business: "permMenuSystemBusiness",
} as const;

function dataScopeKey(value: RoleDataScope): "scopeAll" | "scopeOwner" | "scopeOrg" | "scopeOrgChild" | "scopeTargetOrg" {
  return ({
    all: "scopeAll",
    owner: "scopeOwner",
    org: "scopeOrg",
    org_child: "scopeOrgChild",
    target_org: "scopeTargetOrg",
  } as const)[value];
}

export function RolePermissionTree({
  catalog,
  selected,
  query,
  disabled,
  i18n,
  onToggleOne,
  onToggleMany,
  onChangeScope,
}: {
  catalog: PermissionCatalogItem[];
  selected: ReadonlyMap<string, RoleDataScope>;
  query: string;
  disabled: boolean;
  i18n: Translator;
  onToggleOne(key: string, checked: boolean): void;
  onToggleMany(keys: string[], checked: boolean): void;
  onChangeScope(key: string, scope: RoleDataScope): void;
}) {
  const [selectedOnly, setSelectedOnly] = useState(false);
  const [collapsedGroups, setCollapsedGroups] = useState<Set<string>>(() => new Set());
  const [collapsedMenus, setCollapsedMenus] = useState<Set<string>>(() => new Set());

  const groupLabel = (key: PermissionTreeGroupKey) => i18n.text(GROUP_LABEL_KEYS[key]);
  const menuLabel = (menu: PermissionTreeMenu) => {
    if (menu.key in MENU_LABEL_KEYS) {
      return i18n.text(MENU_LABEL_KEYS[menu.key as keyof typeof MENU_LABEL_KEYS]);
    }
    return menu.fallbackLabel || menu.key.replace(/^custom:/, "");
  };

  const selectedKeys = useMemo(() => new Set(selected.keys()), [selected]);
  const selectedInCatalogCount = useMemo(
    () => catalog.reduce((sum, item) => sum + (selected.has(item.key) ? 1 : 0), 0),
    [catalog, selected],
  );
  const tree = useMemo(
    () => buildPermissionTree(catalog, { query, selectedOnly, selectedKeys, groupLabel, menuLabel }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [catalog, query, selectedOnly, selectedKeys, i18n],
  );

  const searching = query.trim().length > 0;
  const allExpanded = collapsedGroups.size === 0 && collapsedMenus.size === 0;

  const toggleGroupExpand = (key: string) => {
    setCollapsedGroups((current) => {
      const next = new Set(current);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const toggleMenuExpand = (key: string) => {
    setCollapsedMenus((current) => {
      const next = new Set(current);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const expandAll = () => {
    setCollapsedGroups(new Set());
    setCollapsedMenus(new Set());
  };

  const collapseAll = () => {
    setCollapsedGroups(new Set(tree.map((group) => group.key)));
    setCollapsedMenus(new Set(tree.flatMap((group) => group.menus.map((menu) => `${group.key}:${menu.key}`))));
  };

  return (
    <div className="pi-perm-tree-wrap">
      <div className="pi-perm-tree-toolbar">
        <div className="pi-perm-tree-filters">
          <Button
            type="button"
            variant={!selectedOnly ? "secondary" : "ghost"}
            className={!selectedOnly ? "pi-perm-chip is-active" : "pi-perm-chip"}
            onClick={() => setSelectedOnly(false)}
          >
            {i18n.text("permFilterAll", { count: catalog.length })}
          </Button>
          <Button
            type="button"
            variant={selectedOnly ? "secondary" : "ghost"}
            className={selectedOnly ? "pi-perm-chip is-active" : "pi-perm-chip"}
            onClick={() => setSelectedOnly(true)}
          >
            {i18n.text("permFilterSelected", { count: selectedInCatalogCount })}
          </Button>
        </div>
        {tree.length > 0 ? (
          <div className="pi-perm-tree-controls">
            <Button type="button" variant="ghost" className="pi-perm-tree-toggle-all" onClick={allExpanded ? collapseAll : expandAll}>
              {i18n.text(allExpanded ? "permTreeCollapseAll" : "permTreeExpandAll")}
            </Button>
          </div>
        ) : null}
      </div>

      {tree.length === 0 ? (
        <p className="pi-perm-tree-empty">{i18n.text("permTreeEmpty")}</p>
      ) : (
        <div className="pi-perm-tree" role="tree" aria-label={i18n.text("functionalPermissions")}>
          {tree.map((group) => {
            const groupItemKeys = group.menus.flatMap((menu) => menu.items.map((item) => item.key));
            const groupSelectedCount = groupItemKeys.reduce((sum, key) => sum + (selected.has(key) ? 1 : 0), 0);
            const groupChecked = groupItemKeys.length > 0 && groupSelectedCount === groupItemKeys.length;
            const groupIndeterminate = groupSelectedCount > 0 && groupSelectedCount < groupItemKeys.length;
            const groupExpanded = searching || !collapsedGroups.has(group.key);
            const gLabel = groupLabel(group.key);

            return (
              <div className="pi-perm-group" key={group.key} role="treeitem" aria-expanded={groupExpanded}>
                <div className="pi-perm-group-header">
                  <Button
                    unstyled
                    type="button"
                    className="pi-perm-expand"
                    aria-expanded={groupExpanded}
                    aria-label={`${i18n.text(groupExpanded ? "orgCollapse" : "orgExpand")} ${gLabel}`}
                    onClick={() => toggleGroupExpand(group.key)}
                  >
                    {groupExpanded ? <ChevronDown size={15} /> : <ChevronRight size={15} />}
                  </Button>
                  <Checkbox
                    aria-label={gLabel}
                    disabled={disabled}
                    checked={groupChecked}
                    indeterminate={groupIndeterminate}
                    onChange={(event) => onToggleMany(groupItemKeys, event.target.checked)}
                  />
                  <Button
                    unstyled
                    type="button"
                    className="pi-perm-node-title"
                    onClick={() => toggleGroupExpand(group.key)}
                  >
                    {groupExpanded ? <FolderOpen size={15} aria-hidden="true" /> : <Folder size={15} aria-hidden="true" />}
                    <strong>{gLabel}</strong>
                  </Button>
                  <span className={groupSelectedCount > 0 ? "pi-perm-count is-active" : "pi-perm-count"}>
                    {groupSelectedCount} / {group.totalCount}
                  </span>
                </div>

                {groupExpanded ? (
                  <div className="pi-perm-group-children" role="group">
                    {group.menus.map((menu) => {
                      const menuNodeId = `${group.key}:${menu.key}`;
                      const menuKeys = menu.items.map((item) => item.key);
                      const menuSelectedCount = menuKeys.reduce((sum, key) => sum + (selected.has(key) ? 1 : 0), 0);
                      const menuChecked = menuKeys.length > 0 && menuSelectedCount === menuKeys.length;
                      const menuIndeterminate = menuSelectedCount > 0 && menuSelectedCount < menuKeys.length;
                      const menuExpanded = searching || !collapsedMenus.has(menuNodeId);
                      const mLabel = menuLabel(menu);

                      return (
                        <div className="pi-perm-menu" key={menuNodeId} role="treeitem" aria-expanded={menuExpanded}>
                          <div className="pi-perm-menu-header">
                            <Button
                              unstyled
                              type="button"
                              className="pi-perm-expand"
                              aria-expanded={menuExpanded}
                              aria-label={`${i18n.text(menuExpanded ? "orgCollapse" : "orgExpand")} ${mLabel}`}
                              onClick={() => toggleMenuExpand(menuNodeId)}
                            >
                              {menuExpanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                            </Button>
                            <Checkbox
                              aria-label={mLabel}
                              disabled={disabled}
                              checked={menuChecked}
                              indeterminate={menuIndeterminate}
                              onChange={(event) => onToggleMany(menuKeys, event.target.checked)}
                            />
                            <Button
                              unstyled
                              type="button"
                              className="pi-perm-node-title"
                              onClick={() => toggleMenuExpand(menuNodeId)}
                            >
                              <span>{mLabel}</span>
                            </Button>
                            <span className={menuSelectedCount > 0 ? "pi-perm-count is-active" : "pi-perm-count"}>
                              {menuSelectedCount} / {menu.items.length}
                            </span>
                          </div>

                          {menuExpanded ? (
                            <div className="pi-perm-menu-leaves" role="group">
                              {menu.items.map((item) => {
                                const scope = selected.get(item.key);
                                return (
                                  <div className={scope ? "pi-permission-row is-selected" : "pi-permission-row"} key={item.key} role="treeitem">
                                    <label>
                                      <Checkbox
                                        aria-label={item.label}
                                        disabled={disabled}
                                        checked={Boolean(scope)}
                                        onChange={(event) => onToggleOne(item.key, event.target.checked)}
                                      />
                                      <span>
                                        <strong>{item.label}</strong>
                                        <small>{item.description || `${item.resourceLabel} · ${item.actionLabel}`}</small>
                                        <code>{item.key}</code>
                                      </span>
                                    </label>
                                    {scope ? <Select
                                      aria-label={`${item.key} Data Scope`}
                                      disabled={disabled}
                                      value={scope}
                                      onChange={(event) => onChangeScope(item.key, event.target.value as RoleDataScope)}
                                    >
                                      {roleDataScopes.map((value) => (
                                        <SelectOption key={value} value={value}>
                                          {i18n.text(dataScopeKey(value))}
                                        </SelectOption>
                                      ))}
                                    </Select> : <span className="pi-field-help">{i18n.text("scopeNone")}</span>}
                                  </div>
                                );
                              })}
                            </div>
                          ) : null}
                        </div>
                      );
                    })}
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
