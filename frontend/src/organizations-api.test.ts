import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type { PraxisIdentityHost } from "./contracts";
import { OrganizationClient, parseOrganizationUnit } from "./organizations-api";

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

  it("creates through the fixed audience without tenant-controlled fields", async () => {
    let captured: Parameters<PraxisIdentityHost["request"]>[0] | undefined;
    const request: PraxisIdentityHost["request"] = async (input) => {
      captured = input;
      const submitted = JSON.parse(String(input.init?.body)) as Record<string, unknown>;
      return jsonResponse({
        resource: { ...organization, id: 0, organization_unit_id: submitted.organization_unit_id, path: "", ancestor_ids: [], depth: 0 },
        resource_hash: "a".repeat(64),
      }, { "X-Resource-Hash": "a".repeat(64) }, 201);
    };
    const client = new OrganizationClient({ locale: "en-US", hasCapability: () => true, request });
    const createdID = await client.create({ name: "Engineering", code: "ENG", nodeType: "department", parentId: "orgunit_company", sortOrder: 100 });
    assert.equal(captured?.audience, "praxis-identity");
    assert.equal(captured?.path, "/praxis/management/organization-units/");
    const headers = new Headers(captured?.init?.headers);
    assert.equal(headers.get("Expected-Schema-Hash"), "empty");
    assert.ok(headers.get("Builder-Task-ID")?.startsWith("organization-unit-create."));
    const body = JSON.parse(String(captured?.init?.body)) as Record<string, unknown>;
    assert.equal(createdID, body.organization_unit_id);
    assert.equal(body.name, "Engineering");
    assert.equal("tenant_id" in body, false);
    assert.equal("authorization" in body, false);
  });

  it("reloads the current resource and forwards its hash before an update", async () => {
    const captured: Array<Parameters<PraxisIdentityHost["request"]>[0]> = [];
    const request: PraxisIdentityHost["request"] = async (input) => {
      captured.push(input);
      if (input.init?.method === "GET") return jsonResponse(organization, { "X-Resource-Hash": "b".repeat(64) });
      return jsonResponse({ resource: { ...organization, status: "disabled" }, resource_hash: "c".repeat(64) }, { "X-Resource-Hash": "c".repeat(64) });
    };
    const client = new OrganizationClient({ locale: "en-US", hasCapability: () => true, request });
    const current = parseOrganizationUnit(organization);
    await client.update(current, { name: current.name, code: current.code, nodeType: current.nodeType, parentId: current.parentId, sortOrder: current.sortOrder, status: "disabled" });
    assert.equal(captured.length, 2);
    assert.equal(captured[0]?.path, "/praxis/management/organization-units/orgunit_engineering");
    assert.equal(captured[1]?.path, "/praxis/management/organization-units/orgunit_engineering");
    const headers = new Headers(captured[1]?.init?.headers);
    assert.equal(headers.get("Expected-Schema-Hash"), "b".repeat(64));
    assert.equal((JSON.parse(String(captured[1]?.init?.body)) as Record<string, unknown>).status, "disabled");
  });

  it("refuses to attach a fresh hash to a stale editor snapshot", async () => {
    let requestCount = 0;
    const request: PraxisIdentityHost["request"] = async () => {
      requestCount += 1;
      return jsonResponse({ ...organization, name: "Platform Engineering" }, { "X-Resource-Hash": "d".repeat(64) });
    };
    const client = new OrganizationClient({ locale: "en-US", hasCapability: () => true, request });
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
