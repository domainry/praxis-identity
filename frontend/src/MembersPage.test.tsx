import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { render, screen, waitFor } from "@testing-library/react";
import React from "react";
import { MembersPage } from "./MembersPage";
import type { PraxisIdentityHost } from "./contracts";
import { memberPermissions } from "./members-api";
import { organizationPermissions } from "./organizations-api";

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

describe("MembersPage", () => {
  it("loads only human members through the current tenant broker and gates mutations", async () => {
    const requests: Array<Parameters<PraxisIdentityHost["request"]>[0]> = [];
    const host: PraxisIdentityHost = {
      locale: "zh-CN",
      hasCapability: (capability) => capability === memberPermissions.search || capability === organizationPermissions.read,
      request: async (input) => {
        requests.push(input);
        if (input.path.startsWith("/praxis/management/members?")) return jsonResponse(memberPage);
        if (input.path === "/praxis/management/organization-units/") return jsonResponse(organizations);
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
      hasCapability: () => false,
      request: async () => { requestCount += 1; throw new Error("unexpected request"); },
    };
    render(<MembersPage host={host} />);
    await waitFor(() => assert.ok(screen.getByText("メンバーを管理する権限がありません。")));
    assert.equal(requestCount, 0);
  });
});

function jsonResponse(value: unknown): Response {
  return new Response(JSON.stringify(value), { headers: { "Content-Type": "application/json" } });
}
