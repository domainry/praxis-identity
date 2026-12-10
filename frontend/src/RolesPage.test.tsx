import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { render, screen, waitFor } from "@testing-library/react";
import React from "react";
import type { PraxisIdentityHost } from "./contracts";
import { rolePermissions } from "./roles-api";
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
    const host: PraxisIdentityHost = { locale: "ja-JP", hasCapability: () => false, request: async () => { requestCount += 1; throw new Error("unexpected request"); } };
    render(<RolesPage host={host} />);
    await waitFor(() => assert.ok(screen.getByText("ロールを表示または管理する権限がありません。")));
    assert.equal(requestCount, 0);
  });
});

function jsonResponse(value: unknown): Response {
  return new Response(JSON.stringify(value), { headers: { "Content-Type": "application/json" } });
}
