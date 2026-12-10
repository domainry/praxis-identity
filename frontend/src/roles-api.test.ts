import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type { PraxisIdentityHost } from "./contracts";
import { parseRolePage, parseRoleSummary, RoleClient } from "./roles-api";

const definition = {
  key: "reviewer",
  name: "Reviewer",
  description: "Reviews changes",
  permissions: [],
  audience: "user",
  assignment_mode: "manual",
  risk_level: "normal",
};

const role = {
  id: 7,
  role_id: "reviewer",
  scope_type: "tenant",
  source_owner: "identity",
  key: "reviewer",
  label: "Reviewer",
  description: "Reviews changes",
  definition,
  status: "active",
};

describe("role response boundary", () => {
  it("accepts the projected role contract and rejects tenant or token fields", () => {
    assert.equal(parseRoleSummary(role).key, "reviewer");
    assert.throws(() => parseRoleSummary({ ...role, tenant_id: "tenant-b" }), /invalid_response/);
    assert.throws(() => parseRoleSummary({ ...role, access_token: "secret" }), /invalid_response/);
    assert.throws(() => parseRoleSummary({ ...role, label: "<script>alert(1)</script>" }), /invalid_response/);
  });

  it("requires consistent server pagination", () => {
    assert.equal(parseRolePage({ items: [role], page_size: 50, total: 1, has_next: false }).items.length, 1);
    assert.throws(() => parseRolePage({ items: [role], page_size: 50, total: 0, has_next: false }), /invalid_response/);
    assert.throws(() => parseRolePage({ items: [role], page_size: 50, total: 1, has_next: false, next_id: "next" }), /invalid_response/);
  });

  it("uses the fixed audience and emits no tenant-controlled create fields", async () => {
    let captured: Parameters<PraxisIdentityHost["request"]>[0] | undefined;
    const client = new RoleClient(host(async (input) => {
      captured = input;
      return jsonResponse(definition, 201);
    }));
    await client.create({
      key: "reviewer", name: "Reviewer", description: "Reviews changes", audience: "user",
      assignmentMode: "manual", riskLevel: "normal", businessReason: "Approved role design",
    });
    assert.equal(captured?.audience, "praxis-identity");
    assert.equal(captured?.path, "/praxis/management/roles");
    const body = JSON.parse(String(captured?.init?.body)) as Record<string, unknown>;
    assert.equal("tenant_id" in body, false);
    assert.equal("token" in body, false);
    assert.equal((body.role as Record<string, unknown>).permissions instanceof Array, true);
    assert.equal(captured?.init?.headers instanceof Headers, true);
    assert.equal((captured?.init?.headers as Headers).has("Expected-Schema-Hash"), false);
  });

  it("requires a resource hash before publishing capabilities", async () => {
    const client = new RoleClient(host(async () => jsonResponse([])));
    await assert.rejects(() => client.publishGrants("reviewer", [], "Approved change", "a".repeat(64)), /invalid_response/);
  });
});

function host(request: PraxisIdentityHost["request"]): PraxisIdentityHost {
  return { locale: "en-US", hasCapability: () => true, request };
}

function jsonResponse(value: unknown, status = 200): Response {
  return new Response(JSON.stringify(value), { status, headers: { "Content-Type": "application/json" } });
}
