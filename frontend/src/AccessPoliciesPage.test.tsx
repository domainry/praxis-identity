import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import React from "react";
import { AccessPoliciesPage } from "./AccessPoliciesPage";
import { accessPolicyPermissions } from "./project-client";
import type { PraxisIdentityHost } from "./contracts";

describe("AccessPoliciesPage", () => {
  it("loads through the owner broker and keeps decisions behind exact capability", async () => {
    const paths: string[] = [];
    const host: PraxisIdentityHost = {
      locale: "zh-CN",
      requestActionAssurance: async () => "assurance-receipt",
      hasCapability: (capability) => capability === accessPolicyPermissions.reports || capability === accessPolicyPermissions.reviews,
      request: async (input) => {
        paths.push(input.path);
        if (input.path.endsWith("/report")) return json({ orphan_permissions: ["projects.export"], roles_without_members: [], expired_entitlements: [], unbound_assignments: [], authorization_drift: [] });
        return json({ items: [{ review_id: "review-1", period_start: "2026-12-01T00:00:00Z", period_end: "2026-12-08T00:00:00Z", due_at: "2026-12-15T00:00:00Z", status: "open", created_at: "2026-12-08T00:00:00Z", updated_at: "2026-12-08T00:00:00Z", items: [{ review_item_id: "item-1", review_id: "review-1", user_id: "user-1", role_id: "role-1", role_key: "admin", risk_level: "privileged", priority: "critical", status: "pending", version: 1 }] }], total: 1 });
      },
    };
    render(<AccessPoliciesPage host={host} />);
    await waitFor(() => assert.ok(screen.getAllByText("user-1").length > 0));
    const orphans = screen.getByRole("button", { name: /未关联角色的权限/ });
    fireEvent.click(orphans);
    assert.ok(screen.getByText("projects.export"));
    fireEvent.click(screen.getByRole("button", { name: /无成员的角色/ }));
    assert.equal(screen.queryByText("projects.export"), null);
    assert.ok(screen.getByText("此类别没有待核查项。"));
    assert.deepEqual(paths.sort(), ["/api/identity-management/v1/access-policy/report", "/api/identity-management/v1/access-policy/reviews?status=open"].sort());
    assert.equal((screen.getByRole("button", { name: "发起访问评审" }) as HTMLButtonElement).disabled, true);
    fireEvent.click(screen.getByRole("button", { name: "访问评审项: user-1" }));
    assert.ok(screen.getByText("你可以查看此项，但无权提交决定。"));
    assert.equal(document.body.textContent?.includes("tenant-"), false);
  });

  it("preserves a successful report when the review list fails and recovers on retry", async () => {
    let attempt = 0;
    const host: PraxisIdentityHost = {
      locale: "zh-CN",
      hasCapability: () => true,
      requestActionAssurance: async () => "unused",
      request: async ({ path }) => {
        if (path.endsWith("/report")) return json({ orphan_permissions: [], roles_without_members: [], expired_entitlements: [], unbound_assignments: [], authorization_drift: [] });
        return attempt++ === 0 ? Response.json({ code: "unavailable" }, { status: 502 }) : json({ items: [], total: 0 });
      },
    };
    render(<AccessPoliciesPage host={host} />);
    await screen.findByText("暂时无法加载访问评审。");
    assert.ok(screen.getByText("未关联角色的权限"));
    fireEvent.click(screen.getByRole("button", { name: "重试" }));
    await screen.findByText("没有评审项");
    assert.equal(attempt, 2);
    assert.ok(!screen.queryByText("暂时无法加载访问评审。"));
    assert.ok(screen.getByText("未关联角色的权限"));
  });

  it("does not call the broker without report or review-list capability", async () => {
    let requests = 0;
    const host: PraxisIdentityHost = { locale: "ja-JP", requestActionAssurance: async () => "assurance-receipt", hasCapability: () => false, request: async () => { requests += 1; throw new Error("unexpected request"); } };
    render(<AccessPoliciesPage host={host} />);
    await waitFor(() => assert.ok(screen.getByText("アクセスガバナンスを利用できません")));
    assert.equal(requests, 0);
  });
});

function json(value: unknown): Response { return new Response(JSON.stringify(value), { headers: { "Content-Type": "application/json" } }); }
