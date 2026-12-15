import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { render, screen, waitFor, fireEvent, within } from "@testing-library/react";
import React from "react";
import { OrganizationsPage } from "./OrganizationsPage";
import type { PraxisIdentityHost } from "./contracts";
import { organizationPermissions } from "./project-client";

describe("OrganizationsPage", () => {
  it("loads the current tenant hierarchy and keeps mutations behind capability checks", async () => {
    let requestCount = 0;
    const request: PraxisIdentityHost["request"] = async (input) => {
      requestCount += 1;
      assert.equal(input.audience, "praxis-identity");
      assert.equal(input.path, "/api/identity-management/v1/organization-units/?page_size=20");
      return new Response(JSON.stringify({ items: [{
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
      }], page_size: 50, total: 1, has_next: false }), { headers: { "Content-Type": "application/json" } });
    };
    const host: PraxisIdentityHost = {
      locale: "zh-CN",
      requestActionAssurance: async () => "assurance-receipt",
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

  it("keeps ancestors visible when locating a nested unit and scopes the list to its branch", async () => {
    const units = ["Headquarters", "Product", "Research", "Support"].map((name, index) => ({
      id: index + 1, name, organization_unit_id: "org" + index, code: "UNIT" + index, status: "active",
      node_type: "department", path: "/" + name, sort_order: index, depth: Math.min(index, 2),
      ...(index ? { parent_id: index === 2 ? "org1" : "org0" } : {}),
      ancestor_ids: index === 2 ? ["org0", "org1"] : index ? ["org0"] : [],
    }));
    const host: PraxisIdentityHost = {
      locale: "zh-CN", requestActionAssurance: async () => "unused", hasCapability: () => true,
      request: async input => {
        const second = input.path.includes("after_id=2");
        return new Response(JSON.stringify({ items: second ? units.slice(2) : units.slice(0, 2),
          total: 4, page_size: 2, has_next: !second, ...(!second && { next_id: "2" }) }),
          { headers: { "Content-Type": "application/json" } });
      },
    };
    render(<OrganizationsPage host={host} />);
    const tree = await screen.findByRole("navigation", { name: "组织目录" });
    fireEvent.click(within(tree).getByRole("button", { name: "收起下级 Product" }));
    assert.equal(within(tree).queryByText("Research"), null);
    fireEvent.change(within(tree).getByRole("searchbox"), { target: { value: "UNIT2" } });
    assert.ok(within(tree).getByText("Research"));
    fireEvent.click(within(tree).getByText("Product"));
    const table = within(screen.getByRole("table"));
    assert.ok(table.getByText("Research"));
    assert.equal(table.queryByText("Support"), null);
    assert.ok(screen.getByRole("button", { name: "新建下级组织" }));
  });

  it("does not call the broker without organization read permission", async () => {
    let requestCount = 0;
    const host: PraxisIdentityHost = {
      locale: "ja-JP",
      requestActionAssurance: async () => "assurance-receipt",
      hasCapability: () => false,
      request: async () => { requestCount += 1; throw new Error("unexpected request"); },
    };
    render(<OrganizationsPage host={host} />);
    await waitFor(() => assert.ok(screen.getByText("組織を管理する権限がありません。")));
    assert.equal(requestCount, 0);
  });
});
