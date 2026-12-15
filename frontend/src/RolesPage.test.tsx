import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import React from "react";
import type { PraxisIdentityHost } from "./contracts";
import { rolePermissions } from "./project-client";
import { RolesPage } from "./RolesPage";

const page = {
  items: [{
    id: 7, role_id: "reviewer", scope_type: "tenant", source_owner: "identity", key: "reviewer", label: "Reviewer",
    description: "Reviews changes", definition: { key: "reviewer", name: "Reviewer", permissions: [], audience: "user", assignment_mode: "manual", risk_level: "normal" }, status: "active",
  }],
  page_size: 50,
  total: 1,
  has_next: false,
};

describe("RolesPage", () => {
  it("loads role projections through the broker and gates authoring", async () => {
    const requests: Array<Parameters<PraxisIdentityHost["request"]>[0]> = [];
    const host: PraxisIdentityHost = {
      locale: "zh-CN",
      requestActionAssurance: async () => "assurance-receipt",
      hasCapability: (capability) => capability === rolePermissions.search,
      request: async (input) => { requests.push(input); return jsonResponse(page); },
    };
    render(<RolesPage host={host} />);
    await waitFor(() => assert.ok(screen.getAllByText("Reviewer").length > 0));
    assert.equal(requests.length, 1);
    assert.equal(requests[0]?.audience, "praxis-identity");
    assert.equal(requests[0]?.path.includes("tenant"), false);
    assert.equal((screen.getByRole("button", { name: "新建角色" }) as HTMLButtonElement).disabled, true);
    assert.equal(document.body.textContent?.includes("tenant-secret"), false);
  });

  it("does not call the broker without role search permission", async () => {
    let requestCount = 0;
    const host: PraxisIdentityHost = { locale: "ja-JP", requestActionAssurance: async () => "assurance-receipt", hasCapability: () => false, request: async () => { requestCount += 1; throw new Error("unexpected request"); } };
    render(<RolesPage host={host} />);
    await waitFor(() => assert.ok(screen.getByText("ロールを表示または管理する権限がありません。")));
    assert.equal(requestCount, 0);
  });

  it("requires a fresh authoritative impact preview before publishing one policy section", async () => {
    const hash = "a".repeat(64);
    const requests: Array<Parameters<PraxisIdentityHost["request"]>[0]> = [];
    const host: PraxisIdentityHost = {
      locale: "en-US",
      requestActionAssurance: async () => "assurance-receipt",
      hasCapability: () => true,
      request: async (input) => {
        requests.push(input);
        const method = input.init?.method ?? "GET";
        if (input.path.startsWith("/api/identity-management/v1/roles?")) return jsonResponse(page);
        if (input.path === "/api/identity-management/v1/roles/reviewer" && method === "GET") {
          return jsonResponse({ role: page.items[0], definition: page.items[0]!.definition, permission_sets: [], permission_set_groups: [], guardrails: [], permissions: [], field_permissions: [], export_rules: [], menus: [], members: [] }, 200, { "X-Resource-Hash": hash });
        }
        if (input.path.startsWith("/api/identity-management/v1/roles/permission-catalog?")) {
          return jsonResponse([{ key: "projects.read", module_key: "projects", group_key: "workspace", label: "Read projects", resource_label: "Projects", action: "read", enabled: true, scope_kind: "record", grant_mode: "direct", action_usage_status: "available" }]);
        }
        if (input.path === "/api/identity-management/v1/roles/reviewer/permissions" && method === "GET") return jsonResponse([], 200, { "X-Resource-Hash": hash });
        if (input.path === "/api/identity-management/v1/roles/reviewer/field-permissions" && method === "GET") return jsonResponse([], 200, { "X-Resource-Hash": hash });
        if (input.path === "/api/identity-management/v1/roles/reviewer/impact-preview" && method === "POST") {
          return jsonResponse({ preview: { operation_id: `role-preview.${"a".repeat(22)}`, schema_hash: "a".repeat(64), expires_at_ms: Date.now() + 60_000, proof: "b".repeat(43) }, impact: { role_key: "reviewer", affected_user_count: 1, profile_types: [], added_permissions: ["projects.read"], removed_permissions: [], affected_objects: ["projects"], affected_actions: ["read"], sensitive_fields: [], high_risk_capabilities: [], scope_changes: [{ permission_key: "projects.read", after: "org_child" }] } });
        }
        throw new Error(`unexpected request ${method} ${input.path}`);
      },
    };
    render(<RolesPage host={host} />);
    await waitFor(() => assert.ok(screen.getAllByText("Reviewer").length > 0));
    fireEvent.click(screen.getAllByText("Reviewer")[0]!.closest("tr")!);
    await waitFor(() => assert.ok(screen.getAllByRole("button", { name: "Capabilities" }).length > 0));
    fireEvent.click(screen.getAllByRole("button", { name: "Capabilities" })[0]!);
    await waitFor(() => assert.ok(screen.getByText("Read projects")));

    const publish = screen.getByRole("button", { name: "Publish capabilities" }) as HTMLButtonElement;
    assert.equal(publish.disabled, true);
    fireEvent.click(screen.getByRole("checkbox", { name: "Read projects" }));
    fireEvent.change(screen.getByLabelText("Business reason"), { target: { value: "Approved least-privilege access" } });
    assert.equal(publish.disabled, true);
    assert.equal(requests.some((request) => request.init?.method === "PUT"), false);

    fireEvent.click(screen.getByRole("button", { name: "Preview impact" }));
    await waitFor(() => assert.equal(publish.disabled, false));
    assert.equal(requests.filter((request) => request.path.endsWith("/impact-preview")).length, 1);
  });
});

function jsonResponse(value: unknown, status = 200, headers: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(value), { status, headers: { "Content-Type": "application/json", ...headers } });
}
