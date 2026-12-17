import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import React from "react";
import { MembersPage } from "./MembersPage";
import type { PraxisIdentityHost } from "./contracts";
import { memberPermissions, organizationPermissions } from "./project-client";

const memberPage = {
  items: [{
    id: 11,
    user_id: "user_alice",
    name: "Alice Example",
    email: "alice@example.com",
    account_type: "human",
    locale: "zh-CN",
    org_id: "orgunit_engineering",
    reporting_path: "/user_alice",
    worker_type: "employee",
    status: "active",
    version: 1,
    created_at: "2026-12-10T01:00:00Z",
    updated_at: "2026-12-10T01:00:00Z",
  }],
  page_size: 50,
  total: 1,
  has_next: false,
};

const organizations = [{
  id: 7,
  organization_unit_id: "orgunit_engineering",
  code: "ENG",
  name: "Engineering",
  node_type: "department",
  path: "/engineering",
  ancestor_ids: [],
  depth: 0,
  sort_order: 10,
  status: "active",
}];
const organizationPage = { items: organizations, page_size: 200, total: 1, has_next: false };

describe("MembersPage", () => {
  it("loads only human members through the current tenant broker and gates mutations", async () => {
    const requests: Array<Parameters<PraxisIdentityHost["request"]>[0]> = [];
    const host: PraxisIdentityHost = {
      locale: "zh-CN",
      requestActionAssurance: async () => "assurance-receipt",
      hasCapability: (capability) => capability === memberPermissions.search || capability === organizationPermissions.read,
      request: async (input) => {
        requests.push(input);
        if (input.path.startsWith("/api/identity-management/v1/members?")) return jsonResponse(memberPage);
        if (input.path.startsWith("/api/identity-management/v1/organization-units/?")) return jsonResponse(organizationPage);
        throw new Error(`unexpected path ${input.path}`);
      },
    };
    render(<MembersPage host={host} />);
    await waitFor(() => assert.ok(screen.getAllByText("Alice Example").length > 0));
    assert.equal(requests.every((request) => request.audience === "praxis-identity"), true);
    assert.equal(requests.some((request) => request.path.includes("tenant")), false);
    assert.equal((screen.getByRole("button", { name: "邀请成员" }) as HTMLButtonElement).disabled, true);
    assert.equal((screen.getByRole("button", { name: "直接创建" }) as HTMLButtonElement).disabled, true);
    assert.equal(document.body.textContent?.includes("tenant-"), false);
  });

  it("does not call the broker without member search permission", async () => {
    let requestCount = 0;
    const host: PraxisIdentityHost = {
      locale: "ja-JP",
      requestActionAssurance: async () => "assurance-receipt",
      hasCapability: () => false,
      request: async () => { requestCount += 1; throw new Error("unexpected request"); },
    };
    render(<MembersPage host={host} />);
    await waitFor(() => assert.ok(screen.getByText("メンバーを表示する権限がありません。")));
    assert.equal(requestCount, 0);
  });

  it("opens role management in a dialog and loads only server-authorized role projections", async () => {
    const requests: Array<Parameters<PraxisIdentityHost["request"]>[0]> = [];
    const allowed = new Set<string>([
      memberPermissions.search,
      memberPermissions.roleList,
      memberPermissions.roleAssignable,
      memberPermissions.roleAssign,
      organizationPermissions.read,
    ]);
    const host: PraxisIdentityHost = {
      locale: "zh-CN",
      requestActionAssurance: async () => "assurance-receipt",
      hasCapability: (capability) => allowed.has(capability),
      request: async (input) => {
        requests.push(input);
        if (input.path.startsWith("/api/identity-management/v1/members?")) return jsonResponse(memberPage);
        if (input.path.startsWith("/api/identity-management/v1/organization-units/?")) return jsonResponse(organizationPage);
        if (input.path.endsWith("/role-assignments")) return jsonResponse([{ user_id: "user_alice", role_id: "reviewer", source: "manual", status: "active" }], { "X-Resource-Hash": "a".repeat(64) });
        if (input.path.endsWith("/assignable-roles")) return jsonResponse([
          { id: 7, role_id: "reviewer", scope_type: "tenant", source_owner: "identity", key: "reviewer", label: "Reviewer", description: "Reviews changes", definition: {}, status: "active" },
          { id: 8, role_id: "editor", scope_type: "tenant", source_owner: "identity", key: "editor", label: "Editor", description: "Edits content", definition: {}, status: "active" },
        ]);
        throw new Error(`unexpected path ${input.path}`);
      },
    };

    render(<MembersPage host={host} />);
    await waitFor(() => assert.ok(screen.getAllByText("Alice Example").length > 0));
    fireEvent.click(screen.getAllByText("Alice Example")[0]!.closest("tr")!);
    fireEvent.click(screen.getAllByRole("button", { name: "管理角色" })[0]!);
    await waitFor(() => assert.ok(screen.getByRole("heading", { name: "Alice Example 的角色" })));
    await waitFor(() => assert.ok(screen.getByText("Reviewer")));
    const submit = screen.getByRole("button", { name: "授予角色" }) as HTMLButtonElement;
    const dialog = submit.closest('[role="dialog"]')!;
    assert.equal(dialog.querySelectorAll(".pi-dialog-actions").length, 1);
    assert.equal(submit.previousElementSibling?.textContent, "关闭");
    assert.ok(submit.form?.contains(screen.getByLabelText("业务原因")));
    assert.ok(submit.disabled);
    const roleSelect = screen.getByLabelText("角色");
    assert.equal(roleSelect.textContent, "请选择角色");
    fireEvent.click(roleSelect);
    assert.ok(await screen.findByRole("option", { name: "Editor (editor)" }));
    assert.equal(requests.some((request) => request.path.includes("tenant_id")), false);
  });

  it("requires an exact impact preview before applying member data scope context", async () => {
    const requests: Array<Parameters<PraxisIdentityHost["request"]>[0]> = [];
    const allowed = new Set<string>([
      memberPermissions.search,
      memberPermissions.get,
      memberPermissions.scopeContextImpact,
      memberPermissions.scopeContextUpdate,
      organizationPermissions.read,
    ]);
    const host: PraxisIdentityHost = {
      locale: "zh-CN",
      requestActionAssurance: async () => "assurance-receipt",
      hasCapability: (capability) => allowed.has(capability),
      request: async (input) => {
        requests.push(input);
        if (input.path.startsWith("/api/identity-management/v1/members?")) return jsonResponse(memberPage);
        if (input.path.startsWith("/api/identity-management/v1/organization-units/?")) return jsonResponse(organizationPage);
        if (input.path === "/api/identity-management/v1/members/user_alice") return jsonResponse(memberPage.items[0], { "X-Resource-Hash": "a".repeat(64) });
        if (input.path.endsWith("/scope-context-impact")) {
          const draft = JSON.parse(String(input.init?.body)) as Record<string, unknown>;
          return jsonResponse({ preview: { operation_id: `role-preview.${"c".repeat(22)}`, schema_hash: "a".repeat(64), expires_at_ms: Date.now() + 60_000, proof: "d".repeat(43) }, impact: {
            user_id: "user_alice",
            current: { org_id: "orgunit_engineering" },
            proposed: { org_id: draft.org_id, support_org_id: draft.support_org_id, manager_user_id: draft.manager_user_id },
            scope_revision_will_change: true,
            sessions_require_reauthorization: true,
            affected_reporting_user_count: 0,
          } });
        }
        throw new Error(`unexpected path ${input.path}`);
      },
    };

    render(<MembersPage host={host} />);
    await waitFor(() => assert.ok(screen.getAllByText("Alice Example").length > 0));
    fireEvent.click(screen.getAllByText("Alice Example")[0]!.closest("tr")!);
    fireEvent.click(screen.getAllByRole("button", { name: "管理数据范围上下文" })[0]!);
    await waitFor(() => assert.ok(screen.getByRole("heading", { name: "Alice Example 的数据范围上下文" })));
    const supportOrganization = await screen.findByLabelText("支持组织");
    fireEvent.click(supportOrganization);
    fireEvent.click(await screen.findByRole("option", { name: "Engineering · ENG" }));
    fireEvent.click(screen.getByRole("button", { name: "预览影响" }));
    await waitFor(() => assert.ok(screen.getByText("授权修订是否变化")));
    fireEvent.change(screen.getByLabelText("业务原因"), { target: { value: "temporary support assignment" } });
    assert.equal((screen.getByRole("button", { name: "应用范围上下文" }) as HTMLButtonElement).disabled, false);
    fireEvent.click(supportOrganization);
    fireEvent.click(await screen.findByRole("option", { name: "未设置" }));
    assert.equal((screen.getByRole("button", { name: "应用范围上下文" }) as HTMLButtonElement).disabled, true);
    const preview = requests.find((request) => request.path.endsWith("/scope-context-impact"));
    const headers = new Headers(preview?.init?.headers);
    assert.equal(headers.has("Idempotency-Key"), false);
    assert.equal(headers.has("Expected-Schema-Hash"), false);
  });
});

function jsonResponse(value: unknown, headers: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(value), { headers: { "Content-Type": "application/json", ...headers } });
}
