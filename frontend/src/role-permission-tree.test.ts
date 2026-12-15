import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type { PermissionCatalogItem } from "./project-client";
import { buildPermissionTree } from "./role-permission-tree";

function item(key: string, moduleKey: string, label: string): PermissionCatalogItem {
  return {
    key,
    moduleKey,
    groupKey: moduleKey,
    label,
    resourceLabel: moduleKey,
    actionLabel: "read",
    description: "",
    riskLevel: "normal",
    scopeKind: "record",
  };
}

describe("buildPermissionTree", () => {
  const catalog: PermissionCatalogItem[] = [
    item("monitoring.overview.read", "monitoring", "View monitoring overview"),
    item("identity.roles.search", "identity", "Search roles"),
    item("identity.users.search", "identity", "Search members"),
    item("code.control_resources.read", "control", "View control resources"),
    item("code.environments.manage", "control", "Create coding environments"),
    item("model.route.manage", "model", "Manage model routes"),
    item("secret.tenant.manage", "secret", "Manage tenant secrets"),
    item("usage.policy.manage", "usage", "Manage usage policies"),
    item("guard_policy_release.read", "guard", "Read guard policies"),
    item("custom.widget.read", "widgets", "Read custom widgets"),
  ];

  it("groups permissions into Console menu hierarchy without dropping custom items", () => {
    const tree = buildPermissionTree(catalog);
    assert.deepEqual(
      tree.map((group) => group.key),
      ["overview", "organization", "code", "models", "security", "system"],
    );
    const total = tree.reduce((sum, group) => sum + group.totalCount, 0);
    assert.equal(total, catalog.length);

    const codeGroup = tree.find((group) => group.key === "code");
    assert.deepEqual(
      codeGroup?.menus.map((menu) => menu.key),
      ["code_resources", "code_environments"],
    );
  });

  it("supports search and selected-only filtering", () => {
    const byQuery = buildPermissionTree(catalog, { query: "model.route" });
    assert.equal(byQuery.length, 1);
    assert.equal(byQuery[0]?.key, "models");
    assert.equal(byQuery[0]?.menus[0]?.key, "models_routes");

    const bySelected = buildPermissionTree(catalog, {
      selectedOnly: true,
      selectedKeys: new Set(["identity.roles.search", "guard_policy_release.read"]),
    });
    assert.deepEqual(
      bySelected.map((group) => group.key),
      ["organization", "security"],
    );
    assert.equal(bySelected[0]?.totalCount, 1);
    assert.equal(bySelected[1]?.totalCount, 1);
  });
});
