import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { render, screen, waitFor } from "@testing-library/react";
import React from "react";
import { OrganizationsPage } from "./OrganizationsPage";
import type { PraxisIdentityHost } from "./contracts";
import { organizationPermissions } from "./organizations-api";

describe("OrganizationsPage", () => {
  it("loads the current tenant hierarchy and keeps mutations behind capability checks", async () => {
    let requestCount = 0;
    const request: PraxisIdentityHost["request"] = async (input) => {
      requestCount += 1;
      assert.equal(input.audience, "praxis-identity");
      assert.equal(input.path, "/praxis/management/organization-units/");
      return new Response(JSON.stringify([{
        id: 1,
        organization_unit_id: "orgunit_company",
        code: "ACME",
        name: "Acme Enterprise",
        node_type: "company",
        path: "/acme",
        ancestor_ids: [],
        depth: 0,
        sort_order: 10,
        status: "active",
      }]), { headers: { "Content-Type": "application/json" } });
    };
    const host: PraxisIdentityHost = {
      locale: "zh-CN",
      hasCapability: (capability) => capability === organizationPermissions.read,
      request,
    };
    render(<OrganizationsPage host={host} />);
    assert.ok(screen.getByText("正在加载组织…"));
    await waitFor(() => assert.ok(screen.getAllByText("Acme Enterprise").length > 0));
    assert.equal(requestCount, 1);
    assert.equal((screen.getByRole("button", { name: "新建组织" }) as HTMLButtonElement).disabled, true);
    assert.equal(document.body.textContent?.includes("tenant-"), false);
  });

  it("does not call the broker without organization read permission", async () => {
    let requestCount = 0;
    const host: PraxisIdentityHost = {
      locale: "ja-JP",
      hasCapability: () => false,
      request: async () => { requestCount += 1; throw new Error("unexpected request"); },
    };
    render(<OrganizationsPage host={host} />);
    await waitFor(() => assert.ok(screen.getByText("組織を管理する権限がありません。")));
    assert.equal(requestCount, 0);
  });
});
