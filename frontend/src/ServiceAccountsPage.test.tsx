import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import React from "react";
import { ServiceAccountsPage } from "./ServiceAccountsPage";
import type { PraxisIdentityHost } from "./contracts";
import { serviceAccountPermissions, workloadKeyPermissions } from "./project-client";

const page = { items: [{ id: 12, user_id: "svc_build", name: "Build Agent", email: "build@example.com", account_type: "service", org_id: "orgunit_engineering", reporting_path: "/svc_build", status: "active", version: 1, created_at: "2026-12-10T01:00:00Z", updated_at: "2026-12-10T01:00:00Z" }], page_size: 50, total: 1, has_next: false };

describe("ServiceAccountsPage", () => {
  it("loads one server-paginated account type through the fixed broker and gates mutations", async () => {
    const requests: Array<Parameters<PraxisIdentityHost["request"]>[0]> = [];
    const host: PraxisIdentityHost = {
      locale: "zh-CN",
      requestActionAssurance: async () => "assurance-receipt",
      hasCapability: (capability) => capability === serviceAccountPermissions.search,
      request: async (input) => { requests.push(input); return new Response(JSON.stringify(page), { headers: { "Content-Type": "application/json" } }); },
    };
    render(<ServiceAccountsPage host={host} />);
    await waitFor(() => assert.ok(screen.getAllByText("Build Agent").length > 0));
    assert.equal(requests.length, 1);
    assert.equal(requests[0]!.audience, "praxis-identity");
    assert.match(requests[0]!.path, /type=service/);
    assert.equal(requests[0]!.path.includes("tenant"), false);
    assert.equal((screen.getByRole("button", { name: "新建账号" }) as HTMLButtonElement).disabled, true);
  });

  it("does not call the broker without search permission", async () => {
    let calls = 0;
    const host: PraxisIdentityHost = { locale: "ja-JP", requestActionAssurance: async () => "assurance-receipt", hasCapability: () => false, request: async () => { calls += 1; throw new Error("unexpected request"); } };
    render(<ServiceAccountsPage host={host} />);
    await waitFor(() => assert.ok(screen.getByText("サービスアカウントを表示する権限がありません。")));
    assert.equal(calls, 0);
  });
});

for (const allowed of [true, false]) {
  it("gates account signing keys by read permission " + allowed, async () => {
    let subject = "";
    const host: PraxisIdentityHost = {
      locale: "zh-CN",
      requestActionAssurance: async () => "unused",
      hasCapability: key => key === serviceAccountPermissions.search || (allowed && key === workloadKeyPermissions.read),
      openSigningKeys(id) { subject = id; },
      request: async () => Response.json(page),
    };
    render(<ServiceAccountsPage host={host} />);
    fireEvent.click((await screen.findAllByText("Build Agent"))[0]!);
    await screen.findByText("svc_build");
    const action = screen.queryByRole("button", { name: "关联密钥管理" });
    assert.equal(!!action, allowed);
    if (action) fireEvent.click(action);
    assert.equal(subject, allowed ? "svc_build" : "");
  });
}
