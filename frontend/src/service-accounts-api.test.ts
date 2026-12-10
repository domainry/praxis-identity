import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type { PraxisIdentityHost } from "./contracts";
import { ServiceAccountClient, parseServiceAccount, parseServiceAccountPage } from "./service-accounts-api";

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

const credential = {
  credential_id: "svc_credential",
  user_id: "svc_build",
  application_key: "svc_build",
  label: "CI",
  audiences: ["praxis-code"],
  grants: [{ resource: "code.run", action: "execute" }],
  expires_at: "2027-01-01T00:00:00Z",
  status: "active",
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
    const client = new ServiceAccountClient(host(async (input) => {
      requests.push(input);
      if (input.init?.method === "GET") return jsonResponse({ items: [account], page_size: 50, total: 1, has_next: false });
      return jsonResponse(account, 201);
    }));
    await client.list({ type: "service", search: "Build", status: "active" });
    await client.create({ name: "Build Agent", email: "BUILD@EXAMPLE.COM", accountType: "service", organizationId: "orgunit_engineering" });
    assert.equal(requests.every((request) => request.audience === "praxis-identity"), true);
    const listURL = new URL(requests[0]!.path, "https://identity.invalid");
    assert.equal(listURL.pathname, "/praxis/management/service-accounts");
    assert.equal(listURL.searchParams.get("type"), "service");
    assert.equal(listURL.searchParams.has("tenant_id"), false);
    const body = JSON.parse(String(requests[1]!.init?.body)) as Record<string, unknown>;
    assert.equal(body.account_type, "service");
    assert.equal(body.email, "build@example.com");
    assert.equal("tenant_id" in body, false);
    assert.equal("password" in body, false);
    assert.equal("roles" in body, false);
  });

  it("accepts a token only from credential create and never places it in a URL or storage contract", async () => {
    let captured: Parameters<PraxisIdentityHost["request"]>[0] | undefined;
    const client = new ServiceAccountClient(host(async (input) => {
      captured = input;
      return jsonResponse({ ...credential, token: "drys_one_time_secret" }, 201);
    }));
    const created = await client.createCredential("svc_build", { label: "CI", audiences: ["praxis-code"], grants: [{ resource: "code.run", action: "execute" }], expiresAt: "2027-01-01T00:00:00Z" });
    assert.equal(created.token, "drys_one_time_secret");
    assert.equal(captured?.path, "/praxis/management/service-accounts/svc_build/credentials");
    assert.equal(captured?.path.includes(created.token), false);
    assert.equal(JSON.parse(String(captured?.init?.body)).application_key, "svc_build");
  });

  it("uses the empty resource hash and a managed authoring identity for the first role assignment", async () => {
    const requests: Array<Parameters<PraxisIdentityHost["request"]>[0]> = [];
    const client = new ServiceAccountClient(host(async (input) => {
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

function host(request: PraxisIdentityHost["request"]): PraxisIdentityHost { return { locale: "en-US", hasCapability: () => true, request }; }
function jsonResponse(value: unknown, status = 200): Response { return new Response(JSON.stringify(value), { status, headers: { "Content-Type": "application/json" } }); }
