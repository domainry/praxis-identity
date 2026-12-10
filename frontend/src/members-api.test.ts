import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type { PraxisIdentityHost } from "./contracts";
import { MemberClient, parseMember, parseMemberPage } from "./members-api";

const member = {
  id: 11,
  user_id: "user_alice",
  name: "Alice Example",
  email: "alice@example.com",
  account_type: "human",
  locale: "en-US",
  org_id: "orgunit_engineering",
  reporting_path: "/user_alice",
  worker_no: "E001",
  worker_type: "employee",
  work_status: "active",
  status: "active",
  version: 1,
  created_at: "2026-12-10T01:00:00Z",
  updated_at: "2026-12-10T01:00:00Z",
};

describe("member response boundary", () => {
  it("parses only a human member projection without tenant or token fields", () => {
    const parsed = parseMember(member);
    assert.equal(parsed.userId, "user_alice");
    assert.equal("tenantId" in parsed, false);
    assert.equal("accessToken" in parsed, false);
  });

  it("rejects service accounts, tenant fields, markup, and inconsistent paging", () => {
    assert.throws(() => parseMember({ ...member, account_type: "service" }), /invalid_response/);
    assert.throws(() => parseMember({ ...member, tenant_id: "tenant-b" }), /invalid_response/);
    assert.throws(() => parseMember({ ...member, name: "<script>alert(1)</script>" }), /invalid_response/);
    assert.throws(() => parseMemberPage({ items: [member], page_size: 50, total: 1, has_next: false, next_id: "user_next" }), /invalid_response/);
  });

  it("forces the fixed audience and emits only a human-account creation contract", async () => {
    let captured: Parameters<PraxisIdentityHost["request"]>[0] | undefined;
    const client = new MemberClient(host(async (input) => {
      captured = input;
      return jsonResponse({ ...member, initial_password: "one-time-secret", must_change_password: true }, 201);
    }));
    const result = await client.create({
      name: " Alice Example ", email: "ALICE@EXAMPLE.COM", organizationId: "orgunit_engineering",
      workerType: "employee", workerNumber: " E001 ", locale: "en-US",
    });
    assert.equal(result.initialPassword, "one-time-secret");
    assert.equal(captured?.audience, "praxis-identity");
    assert.equal(captured?.path, "/praxis/management/members");
    const body = JSON.parse(String(captured?.init?.body)) as Record<string, unknown>;
    assert.equal(body.account_type, "human");
    assert.equal(body.email, "alice@example.com");
    assert.equal(body.status, "active");
    assert.equal("tenant_id" in body, false);
    assert.equal("password" in body, false);
    assert.equal("roles" in body, false);
  });

  it("uses server pagination with no tenant-controlled query and accepts only an empty 204 action response", async () => {
    const captured: Array<Parameters<PraxisIdentityHost["request"]>[0]> = [];
    const client = new MemberClient(host(async (input) => {
      captured.push(input);
      if (input.init?.method === "GET") return jsonResponse({ items: [member], page_size: 50, total: 1, has_next: false });
      return new Response(null, { status: 204 });
    }));
    const page = await client.list({ search: "Alice", status: "active" });
    await client.setStatus("user_alice", "disabled");
    assert.equal(page.items.length, 1);
    assert.match(captured[0]!.path, /^\/praxis\/management\/members\?/);
    assert.equal(new URL(captured[0]!.path, "https://identity.invalid").searchParams.has("tenant_id"), false);
    assert.equal(captured[1]!.path, "/praxis/management/members/user_alice/disable");
    assert.equal(captured[1]!.init?.body, undefined);
  });

  it("rejects a secret-bearing or non-empty status response", async () => {
    const client = new MemberClient(host(async () => jsonResponse({ token: "leak" }, 200)));
    await assert.rejects(() => client.setStatus("user_alice", "disabled"), /invalid_response/);
  });
});

function host(request: PraxisIdentityHost["request"]): PraxisIdentityHost {
  return { locale: "en-US", hasCapability: () => true, request };
}

function jsonResponse(value: unknown, status = 200): Response {
  return new Response(JSON.stringify(value), { status, headers: { "Content-Type": "application/json" } });
}
