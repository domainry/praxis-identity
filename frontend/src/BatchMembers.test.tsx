import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";

import assert from "node:assert/strict";
import test from "node:test";
import { BatchMembers, prepareMember } from "./BatchMembers";
import type { Member, AssignableMemberRole, memberClient } from "./project-client";
const member = {
  userId: "employee",
  version: 1,
  status: "active",
  organizationId: "sales",
  supportOrganizationId: "help",
  managerUserId: "boss",
} as Member;
const role = { roleId: "role", key: "reader", label: "Read" } as AssignableMemberRole;
for (const action of ["move", "assign", "disable"] as const)
  test(action + " requires review and verifies effective access", async () => {
    let writes = 0;
    const client = {
      get: async () => ({
        ...member,
        ...(writes && action === "move" ? { organizationId: "org" } : {}),
        status: writes && action === "disable" ? "disabled" : "active",
      }),
      effectiveAccess: async () => ({
        known: !(writes && action === "disable"),
        roles: action === "disable" || (writes && action === "assign") ? ["reader"] : [],
        permissions: writes && action === "assign" ? ["workspace.read"] : [],
        organizationId: writes ? "org" : "sales",
      }),
      scopeContextSnapshot: async () => ({ member, schemaHash: "hash" }),
      previewScopeContext: async () => ({
        impact: { affectedReportingUserCount: 1 },
        preview: { proof: "bound" },
      }),
      updateScopeContext: async (id: string, body: unknown) => {
        assert.equal(id, member.userId);
        assert.deepEqual(body, {
          organizationId: "org",
          supportOrganizationId: "help",
          managerUserId: "boss",
          businessReason: "reason",
          preview: { proof: "bound" },
        });
        writes++;
      },
      assignableRoles: async () => [role],
      roleAssignments: async () => ({ schemaHash: "protected" }),
      assignRole: async (_: string, body: unknown) => {
        assert.deepEqual(body, { roleId: "role", schemaHash: "protected", reason: "reason" });
        writes++;
      },
      disableImpact: async () => ({ activeRoleCount: 1, sessionsWillBeRevoked: true }),
      setStatus: async (_: string, v: string) => {
        assert.equal(v, "disabled");
        writes++;
      },
    } as unknown as ReturnType<typeof memberClient>;
    const row = await prepareMember(
      client,
      member,
      action,
      action === "assign" ? "role" : "org",
      "reason",
      role,
    );
    assert.equal(writes, 0);
    const result = await row.apply!();
    assert.match(result, /^已核对/);
    if (action === "disable") assert.match(result, /已分配角色（未生效） reader · 权限 0 项/);
    assert.equal(writes, 1);
  });
test("unassignable role skips and unchanged access is never reported as verified", async () => {
  const client = {
    get: async () => member,
    effectiveAccess: async () => ({ roles: [], permissions: [] }),
    assignableRoles: async () => [],
    roleAssignments: async () => ({ schemaHash: "hash" }),
    assignRole: async () => {},
  } as unknown as ReturnType<typeof memberClient>;
  assert.equal((await prepareMember(client, member, "assign", "role", "reason", role)).apply, undefined);
  client.assignableRoles = async () => [role];
  const row = await prepareMember(client, member, "assign", "role", "reason", role);
  assert.match(await row.apply!(), /核对不一致/);
});

test("page selection preserves other pages and search selections", async () => {
  const client = {
    async list({ after, search, status }: { after?: string; search?: string; status: string }) {
      assert.equal(status, "active");
      const name = search || (after ? "Bob" : "Alice");
      return {
        items: [{ ...member, userId: name, name, email: name + "@example.com" }],
        hasNext: name === "Alice",
        nextCursor: name === "Alice" ? "alice" : undefined,
      };
    },
  } as unknown as ReturnType<typeof memberClient>;
  render(
    <BatchMembers
      client={client}
      initialSearch=""
      organizations={[]}
      move={false}
      assign={false}
      disable
      onClose={() => {}}
    />,
  );
  fireEvent.click(await screen.findByRole("checkbox", { name: /Alice/ }));
  fireEvent.click(screen.getByText("下一页"));
  await screen.findByText("Bob");
  fireEvent.click(screen.getByRole("checkbox", { name: /全选本页/ }));
  fireEvent.change(screen.getByLabelText("搜索在用成员"), { target: { value: "Carol" } });
  await screen.findByText("Carol");
  fireEvent.click(screen.getByText("查看已选 (2)"));
  assert.ok(screen.getByText("Alice"));
  assert.ok(screen.getByText("Bob"));
  assert.equal(screen.queryByText("Carol"), null);
  fireEvent.click(screen.getByText("清空已选"));
  assert.ok(screen.getByText("还未选择成员"));
});
