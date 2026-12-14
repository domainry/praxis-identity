import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type { PraxisIdentityHost } from "./contracts";
import { organizationClient, parseOrganizationUnit } from "./project-client";

const organization = {
  id: 7,
  organization_unit_id: "orgunit_engineering",
  code: "ENG",
  name: "Engineering",
  node_type: "department",
  parent_id: "orgunit_company",
  path: "/company/engineering",
  ancestor_ids: ["orgunit_company"],
  depth: 1,
  sort_order: 100,
  status: "active",
};

describe("organization response boundary", () => {
  it("parses the scoped organization projection without tenant or credential fields", () => {
    const parsed = parseOrganizationUnit(organization);
    assert.equal(parsed.organizationUnitId, "orgunit_engineering");
    assert.equal("tenantId" in parsed, false);
    assert.equal("accessToken" in parsed, false);
  });

  it("rejects unknown fields, markup, invalid hierarchy, and oversized ancestors", () => {
    assert.throws(() => parseOrganizationUnit({ ...organization, tenant_id: "tenant-b" }), /invalid_response/);
    assert.throws(() => parseOrganizationUnit({ ...organization, name: "<script>alert(1)</script>" }), /invalid_response/);
    assert.throws(() => parseOrganizationUnit({ ...organization, depth: 65 }), /invalid_response/);
    assert.throws(() => parseOrganizationUnit({ ...organization, ancestor_ids: Array.from({ length: 65 }, (_, index) => `orgunit_${index}`) }), /invalid_response/);
  });

  it("uses the bounded server query and accepts only the exact page envelope", async () => {
    let captured: Parameters<PraxisIdentityHost["request"]>[0] | undefined;
    const request: PraxisIdentityHost["request"] = async (input) => {
      captured = input;
      return jsonResponse({ items: [organization], page_size: 25, total: 1, has_next: false });
    };
    const client = organizationClient({ locale: "en-US", requestActionAssurance: async () => "assurance-receipt", hasCapability: () => true, request });
    const page = await client.list({ pageSize: 25, search: " Engineering ", status: "active" });
    assert.equal(page.total, 1);
    assert.equal(page.items[0]?.organizationUnitId, "orgunit_engineering");
    const path = new URL(`https://identity.example${captured?.path}`);
    assert.equal(path.pathname, "/api/identity-management/v1/organization-units/");
    assert.equal(path.searchParams.get("page_size"), "25");
    assert.equal(path.searchParams.get("search"), "Engineering");
    assert.equal(path.searchParams.get("filters"), JSON.stringify({ status: "active" }));

    const invalidClient = organizationClient({
      locale: "en-US", requestActionAssurance: async () => "assurance-receipt", hasCapability: () => true,
      request: async () => jsonResponse({ items: [organization], page_size: 1, total: 2, has_next: true, next_id: "99", tenant_id: "tenant-b" }),
    });
    await assert.rejects(() => invalidClient.list(), /invalid_response/);
  });

  it("loads bounded active organization options across server pages", async () => {
    const paths: string[] = [];
    const request: PraxisIdentityHost["request"] = async (input) => {
      paths.push(input.path);
      const path = new URL(`https://identity.example${input.path}`);
      if (!path.searchParams.has("after_id")) {
        return jsonResponse({ items: [organization], page_size: 200, total: 2, has_next: true, next_id: "7" });
      }
      return jsonResponse({
        items: [{ ...organization, id: 8, organization_unit_id: "orgunit_sales", code: "SALES", name: "Sales", path: "/company/sales" }],
        page_size: 200,
        total: 2,
        has_next: false,
      });
    };
    const client = organizationClient({ locale: "en-US", requestActionAssurance: async () => "assurance-receipt", hasCapability: () => true, request });
    const options = await client.listActiveOptions();
    assert.deepEqual(options.map((item) => item.organizationUnitId), ["orgunit_engineering", "orgunit_sales"]);
    assert.equal(paths.length, 2);
    for (const pathValue of paths) {
      const path = new URL(`https://identity.example${pathValue}`);
      assert.equal(path.searchParams.get("page_size"), "200");
      assert.equal(path.searchParams.get("filters"), JSON.stringify({ status: "active" }));
    }
    assert.equal(new URL(`https://identity.example${paths[1]}`).searchParams.get("after_id"), "7");
  });

  it("creates through the fixed audience without tenant-controlled fields", async () => {
    let captured: Parameters<PraxisIdentityHost["request"]>[0] | undefined;
    const request: PraxisIdentityHost["request"] = async (input) => {
      captured = input;
      const submitted = JSON.parse(String(input.init?.body)) as Record<string, unknown>;
      return jsonResponse({
        resource: { ...organization, organization_unit_id: submitted.organization_unit_id },
        resource_hash: "a".repeat(64),
      }, { "X-Resource-Hash": "a".repeat(64) }, 201);
    };
    const client = organizationClient({ locale: "en-US", requestActionAssurance: async () => "assurance-receipt", hasCapability: () => true, request });
    const created = await client.create({ name: "Engineering", code: "ENG", nodeType: "department", parentId: "orgunit_company", sortOrder: 100 });
    assert.equal(captured?.audience, "praxis-identity");
    assert.equal(captured?.path, "/api/identity-management/v1/organization-units/");
    const headers = new Headers(captured?.init?.headers);
    assert.equal(headers.get("Expected-Schema-Hash"), "empty");
    assert.ok(headers.get("Builder-Task-ID")?.startsWith("organization-unit-create."));
    const body = JSON.parse(String(captured?.init?.body)) as Record<string, unknown>;
    assert.equal(created.organizationUnitId, body.organization_unit_id);
    assert.equal(body.name, "Engineering");
    assert.equal("tenant_id" in body, false);
    assert.equal("authorization" in body, false);
    assert.equal("path" in body, false);
    assert.equal("ancestor_ids" in body, false);
    assert.equal("depth" in body, false);
    assert.equal("status" in body, false);
  });

  it("reloads the current resource and forwards its hash before an update", async () => {
    const captured: Array<Parameters<PraxisIdentityHost["request"]>[0]> = [];
    const request: PraxisIdentityHost["request"] = async (input) => {
      captured.push(input);
      if (input.init?.method === "GET") return jsonResponse(organization, { "X-Resource-Hash": "b".repeat(64) });
      return jsonResponse({ resource: { ...organization, status: "disabled" }, resource_hash: "c".repeat(64) }, { "X-Resource-Hash": "c".repeat(64) });
    };
    const client = organizationClient({ locale: "en-US", requestActionAssurance: async () => "assurance-receipt", hasCapability: () => true, request });
    const current = parseOrganizationUnit(organization);
    await client.update(current, { name: current.name, code: current.code, nodeType: current.nodeType, parentId: current.parentId, sortOrder: current.sortOrder, status: "disabled" });
    assert.equal(captured.length, 2);
    assert.equal(captured[0]?.path, "/api/identity-management/v1/organization-units/orgunit_engineering");
    assert.equal(captured[1]?.path, "/api/identity-management/v1/organization-units/orgunit_engineering");
    const headers = new Headers(captured[1]?.init?.headers);
    assert.equal(headers.get("Expected-Schema-Hash"), "b".repeat(64));
    const body = JSON.parse(String(captured[1]?.init?.body)) as Record<string, unknown>;
    assert.equal(body.status, "disabled");
    assert.equal("id" in body, false);
    assert.equal("organization_unit_id" in body, false);
    assert.equal("path" in body, false);
    assert.equal("ancestor_ids" in body, false);
    assert.equal("depth" in body, false);
  });

  it("refuses to attach a fresh hash to a stale editor snapshot", async () => {
    let requestCount = 0;
    const request: PraxisIdentityHost["request"] = async () => {
      requestCount += 1;
      return jsonResponse({ ...organization, name: "Platform Engineering" }, { "X-Resource-Hash": "d".repeat(64) });
    };
    const client = organizationClient({ locale: "en-US", requestActionAssurance: async () => "assurance-receipt", hasCapability: () => true, request });
    const current = parseOrganizationUnit(organization);
    await assert.rejects(
      () => client.update(current, { name: "Engineering and Product", code: current.code, nodeType: current.nodeType, parentId: current.parentId, sortOrder: current.sortOrder }),
      (error: unknown) => error instanceof Error && error.message === "resource_conflict",
    );
    assert.equal(requestCount, 1);
  });
});

function jsonResponse(value: unknown, headers: Record<string, string> = {}, status = 200): Response {
  return new Response(JSON.stringify(value), { status, headers: { "Content-Type": "application/json", ...headers } });
}
