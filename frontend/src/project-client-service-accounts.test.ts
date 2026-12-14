import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type { PraxisIdentityHost } from "./contracts";
import { serviceAccountClient, serviceAccountPermissions, parseServiceAccount, parseServiceAccountPage } from "./project-client";

const account = {
  id: 12,
  user_id: "svc_build",
  name: "Build Agent",
  email: "build@example.com",
  account_type: "service",
  org_id: "orgunit_engineering",
  reporting_path: "/svc_build",
  status: "active",
  version: 1,
  created_at: "2026-12-10T01:00:00Z",
  updated_at: "2026-12-10T01:00:00Z",
};

describe("service account response boundary", () => {
  it("accepts only non-human projections and rejects tenant, password, token, markup, and false paging", () => {
    assert.equal(parseServiceAccount(account).accountType, "service");
    assert.throws(() => parseServiceAccount({ ...account, account_type: "human" }), /invalid_response/);
    assert.throws(() => parseServiceAccount({ ...account, tenant_id: "tenant-b" }), /invalid_response/);
    assert.throws(() => parseServiceAccount({ ...account, initial_password: "leak" }), /invalid_response/);
    assert.throws(() => parseServiceAccount({ ...account, token: "leak" }), /invalid_response/);
    assert.throws(() => parseServiceAccount({ ...account, name: "<script>agent</script>" }), /invalid_response/);
    assert.throws(() => parseServiceAccountPage({ items: [account], page_size: 50, total: 1, has_next: false, next_id: "13" }), /invalid_response/);
  });

  it("uses the fixed audience, exact type paging, and creates no human credential fields", async () => {
    const requests: Array<Parameters<PraxisIdentityHost["request"]>[0]> = [];
    const client = serviceAccountClient(host(async (input) => {
      requests.push(input);
      if (input.init?.method === "GET") return jsonResponse({ items: [account], page_size: 50, total: 1, has_next: false });
      return jsonResponse(account, 201);
    }));
    await client.list({ type: "service", search: "Build", status: "active" });
    await client.create({ name: "Build Agent", email: "BUILD@EXAMPLE.COM", accountType: "service", organizationId: "orgunit_engineering" });
    assert.equal(requests.every((request) => request.audience === "praxis-identity"), true);
    const listURL = new URL(requests[0]!.path, "https://identity.invalid");
    assert.equal(listURL.pathname, "/api/identity-management/v1/service-accounts");
    assert.equal(listURL.searchParams.get("type"), "service");
    assert.equal(listURL.searchParams.has("tenant_id"), false);
    const body = JSON.parse(String(requests[1]!.init?.body)) as Record<string, unknown>;
    assert.equal(body.account_type, "service");
    assert.equal(body.email, "build@example.com");
    assert.equal("tenant_id" in body, false);
    assert.equal("password" in body, false);
    assert.equal("roles" in body, false);
    const headers = new Headers(requests[1]!.init?.headers);
    assert.match(headers.get("Builder-Task-ID") ?? "", /^praxis-identity\.service_account_create_/);
    assert.match(headers.get("Idempotency-Key") ?? "", /^service_account_create_/);
    assert.equal(headers.get("Expected-Schema-Hash"), "empty");
  });

  it("does not expose static bearer credential permissions or client operations", () => {
    const client = serviceAccountClient(host(async () => { throw new Error("unexpected request"); }));
    assert.equal(Object.values(serviceAccountPermissions).some((permission) => permission.startsWith("identity.service_credentials.")), false);
    assert.equal("credentials" in client, false);
    assert.equal("createCredential" in client, false);
    assert.equal("rotateCredential" in client, false);
    assert.equal("revokeCredential" in client, false);
  });

  it("uses the empty resource hash and a managed authoring identity for the first role assignment", async () => {
    const requests: Array<Parameters<PraxisIdentityHost["request"]>[0]> = [];
    const client = serviceAccountClient(host(async (input) => {
      requests.push(input);
      if (input.init?.method === "GET") return new Response("[]", { headers: { "Content-Type": "application/json", "X-Resource-Hash": "empty" } });
      return jsonResponse({ user_id: "svc_build", role_id: "role_builder", grant_reason: "Build release automation" }, 201);
    }));
    const assignments = await client.roleAssignments("svc_build");
    await client.assignRole("svc_build", { roleId: "role_builder", reason: "Build release automation", schemaHash: assignments.schemaHash });
    const headers = new Headers(requests[1]!.init?.headers);
    assert.equal(headers.get("Expected-Schema-Hash"), "empty");
    assert.match(headers.get("Builder-Task-ID") ?? "", /^praxis-identity\.service_role_/);
    assert.ok(headers.get("Idempotency-Key"));
  });
});

function host(request: PraxisIdentityHost["request"]): PraxisIdentityHost { return { locale: "en-US", requestActionAssurance: async () => "assurance-receipt", hasCapability: () => true, request }; }
function jsonResponse(value: unknown, status = 200): Response { return new Response(JSON.stringify(value), { status, headers: { "Content-Type": "application/json" } }); }
