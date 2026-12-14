import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type { PraxisIdentityHost } from "./contracts";
import { parseRolePage, parseRoleSummary, roleClient } from "./project-client";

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
    const client = roleClient(host(async (input) => {
      captured = input;
      return jsonResponse(definition, 201);
    }));
    await client.create({
      key: "reviewer", name: "Reviewer", description: "Reviews changes", audience: "user",
      assignmentMode: "manual", riskLevel: "normal", businessReason: "Approved role design",
    });
    assert.equal(captured?.audience, "praxis-identity");
    assert.equal(captured?.path, "/api/identity-management/v1/roles");
    const body = JSON.parse(String(captured?.init?.body)) as Record<string, unknown>;
    assert.equal("tenant_id" in body, false);
    assert.equal("token" in body, false);
    assert.equal((body.role as Record<string, unknown>).permissions instanceof Array, true);
    assert.equal(captured?.init?.headers instanceof Headers, true);
    const headers = captured?.init?.headers as Headers;
    assert.equal(headers.get("Expected-Schema-Hash"), "empty");
    assert.ok(headers.get("Builder-Task-ID")?.startsWith("role-change.praxis-identity_role_"));
    assert.ok(headers.get("Idempotency-Key")?.startsWith("praxis-identity_role_"));
  });

  const schemaHash = "a".repeat(64);
  const preview = { operation_id: `role-preview.${"a".repeat(22)}`, schema_hash: schemaHash, expires_at_ms: Date.now() + 60_000, proof: "b".repeat(43) };
  const draft = { operation: "permissions" as const, permissions: [{ permissionKey: "projects.read", dataScope: "org_child" as const }] };
  const impact = {
    role_key: "role_generated_id", affected_user_count: 4, profile_types: [], added_permissions: [], removed_permissions: [],
    affected_objects: ["projects"], affected_actions: ["read"], sensitive_fields: [], high_risk_capabilities: [],
    scope_changes: [{ permission_key: "projects.read", before: "org", after: "org_child" }],
  };

  it("requires a resource hash before accepting a publish response", async () => {
    const client = roleClient(host(async () => jsonResponse([])));
    await assert.rejects(() => client.publishGrants("reviewer", [], "Approved change", preview), /invalid_response/);
  });

  it("previews the exact draft by role ID and reuses its operation ID when publishing", async () => {
    const requests: Parameters<PraxisIdentityHost["request"]>[0][] = [];
    const client = roleClient(host(async (request) => {
      requests.push(request);
      if (request.init?.method === "POST") return jsonResponse({ impact, preview });
      return new Response(JSON.stringify([]), { headers: { "Content-Type": "application/json", "X-Resource-Hash": "c".repeat(64) } });
    }));
    const result = await client.impact("role_generated_id", schemaHash, draft);
    assert.deepEqual(result.impact.scopeChanges, [{ permissionKey: "projects.read", before: "org", after: "org_child" }]);
    assert.deepEqual(JSON.parse(String(requests[0]?.init?.body)), { operation: "permissions", schema_hash: schemaHash, permissions: [{ permission_key: "projects.read", data_scope: "org_child" }] });
    await client.publishGrants("role_generated_id", draft.permissions, "Approved change", result.preview);
    assert.equal(new Headers(requests[1]?.init?.headers).get("Idempotency-Key"), preview.operation_id);
    assert.deepEqual(JSON.parse(String(requests[1]?.init?.body)).preview, preview);
  });

  it("rejects duplicate or authority-bearing impact data and an unrelated role receipt", async () => {
    for (const invalid of [
      { impact: { ...impact, tenant_id: "tenant-b" }, preview },
      { impact: { ...impact, scope_changes: [...impact.scope_changes, ...impact.scope_changes] }, preview },
      { impact, preview: { ...preview, schema_hash: "b".repeat(64) } },
    ]) {
      await assert.rejects(() => roleClient(host(async () => jsonResponse(invalid))).impact("role_generated_id", schemaHash, draft), /invalid_response/);
    }
  });
});

function host(request: PraxisIdentityHost["request"]): PraxisIdentityHost {
  return { locale: "en-US", requestActionAssurance: async () => "assurance-receipt", hasCapability: () => true, request };
}

function jsonResponse(value: unknown, status = 200): Response {
  return new Response(JSON.stringify(value), { status, headers: { "Content-Type": "application/json" } });
}
