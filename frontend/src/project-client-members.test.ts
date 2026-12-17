import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type { PraxisIdentityHost } from "./contracts";
import { memberClient, parseAssignableMemberRole, parseMember, parseMemberPage, parseMemberRoleAssignment, parseMemberScopeContextImpact, parseMemberSecurityProfile } from "./project-client";

const member = {
  id: 11,
  user_id: "user_alice",
  name: "Alice Example",
  email: "alice@example.com",
  account_type: "human",
  locale: "en-US",
  org_id: "orgunit_engineering",
  support_org_id: "orgunit_support",
  manager_user_id: "user_manager",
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
    assert.equal(parsed.supportOrganizationId, "orgunit_support");
    assert.equal(parsed.managerUserId, "user_manager");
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
    const client = memberClient(host(async (input) => {
      captured = input;
      return jsonResponse({ ...member, initial_password: "one-time-secret", must_change_password: true }, 201);
    }));
    const result = await client.create({
      name: " Alice Example ", email: "ALICE@EXAMPLE.COM", organizationId: "orgunit_engineering",
      workerType: "employee", workerNumber: " E001 ", locale: "en-US",
    });
    assert.equal(result.initialPassword, "one-time-secret");
    assert.equal(captured?.audience, "praxis-identity");
    assert.equal(captured?.path, "/api/identity-management/v1/members");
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
    const client = memberClient(host(async (input) => {
      captured.push(input);
      if (input.init?.method === "GET") return jsonResponse({ items: [member], page_size: 50, total: 1, has_next: false });
      return new Response(null, { status: 204 });
    }));
    const page = await client.list({ search: "Alice", status: "active" });
    await client.setStatus("user_alice", "disabled");
    assert.equal(page.items.length, 1);
    assert.match(captured[0]!.path, /^\/api\/identity-management\/v1\/members\?/);
    assert.equal(new URL(captured[0]!.path, "https://identity.invalid").searchParams.has("tenant_id"), false);
    assert.equal(captured[1]!.path, "/api/identity-management/v1/members/user_alice/disable");
    assert.equal(captured[1]!.init?.body, undefined);
  });

  it("rejects a secret-bearing or non-empty status response", async () => {
    const client = memberClient(host(async () => jsonResponse({ token: "leak" }, 200)));
    await assert.rejects(() => client.setStatus("user_alice", "disabled"), /invalid_response/);
  });

  it("uses resource-hash authoring for role grants and an idempotent JSON command for revocation", async () => {
    const hash = "a".repeat(64);
    const requests: Array<Parameters<PraxisIdentityHost["request"]>[0]> = [];
    const client = memberClient(host(async (input) => {
      requests.push(input);
      if (input.path.endsWith("/assignable-roles")) {
        return jsonResponse([{ id: 7, role_id: "reviewer", scope_type: "tenant", source_owner: "identity", key: "reviewer", label: "Reviewer", description: "Reviews changes", definition: {}, status: "active" }]);
      }
      if (input.path.endsWith("/role-assignments") && input.init?.method === "GET") {
        return jsonResponse([{ user_id: "user_alice", role_id: "reviewer", source: "manual", status: "active" }], 200, { "X-Resource-Hash": hash });
      }
      if (input.path.endsWith("/role-assignments") && input.init?.method === "POST") {
        return jsonResponse({ resource: { user_id: "user_alice", role_id: "reviewer", grant_reason: "approved access" }, resource_hash: hash }, 201, { "X-Resource-Hash": hash });
      }
      if (input.path.endsWith("/role-assignments/reviewer") && input.init?.method === "DELETE") return new Response(null, { status: 204 });
      throw new Error(`unexpected request ${input.init?.method} ${input.path}`);
    }));

    const assignments = await client.roleAssignments("user_alice");
    const roles = await client.assignableRoles("user_alice");
    await client.assignRole("user_alice", { roleId: "reviewer", reason: "approved access", schemaHash: assignments.schemaHash });
    await client.revokeRole("user_alice", "reviewer", "access no longer required");

    assert.equal(assignments.items[0]?.roleId, "reviewer");
    assert.equal(roles[0]?.label, "Reviewer");
    const grant = requests[2]!;
    const grantHeaders = new Headers(grant.init?.headers);
    assert.equal(grant.audience, "praxis-identity");
    assert.equal(grant.path, "/api/identity-management/v1/members/user_alice/role-assignments");
    assert.equal(grantHeaders.get("Expected-Schema-Hash"), hash);
    assert.match(grantHeaders.get("Builder-Task-ID") ?? "", /^praxis-identity\.member_role_/);
    assert.equal("tenant_id" in (JSON.parse(String(grant.init?.body)) as Record<string, unknown>), false);
    const revoke = requests[3]!;
    const revokeHeaders = new Headers(revoke.init?.headers);
    assert.equal(revoke.init?.method, "DELETE");
    assert.equal(revokeHeaders.get("Content-Type"), "application/json");
    assert.equal(revokeHeaders.has("Builder-Task-ID"), false);
    assert.equal(revokeHeaders.has("Expected-Schema-Hash"), false);
    assert.deepEqual(JSON.parse(String(revoke.init?.body)), { reason: "access no longer required" });
  });

  it("rejects tenant-bearing role projections and assignment responses whose hash is not authoritative", async () => {
    assert.throws(() => parseMemberRoleAssignment({ user_id: "user_alice", role_id: "reviewer", tenant_id: "tenant-b" }, "user_alice"), /invalid_response/);
    assert.throws(() => parseMemberRoleAssignment({ user_id: "user_alice", role_id: "reviewer", valid_until: "not-a-timestamp" }, "user_alice"), /invalid_response/);
    assert.throws(() => parseAssignableMemberRole({ id: 7, role_id: "reviewer", tenant_id: "tenant-b", scope_type: "tenant", source_owner: "identity", key: "reviewer", label: "Reviewer", description: "Reviews changes", definition: {}, status: "active" }), /invalid_response/);
    const client = memberClient(host(async () => jsonResponse({ resource: { user_id: "user_alice", role_id: "reviewer" }, resource_hash: "a".repeat(64) }, 201, { "X-Resource-Hash": "b".repeat(64) })));
    await assert.rejects(() => client.assignRole("user_alice", { roleId: "reviewer", reason: "approved access", schemaHash: "empty" }), /invalid_response/);
  });

  it("binds scope-context preview and update to the exact server snapshot", async () => {
    const hash = "a".repeat(64);
    const nextHash = "b".repeat(64);
    const proof = { operation_id: `role-preview.${"c".repeat(22)}`, schema_hash: hash, expires_at_ms: Date.now() + 60_000, proof: "d".repeat(43) };
    const requests: Array<Parameters<PraxisIdentityHost["request"]>[0]> = [];
    const client = memberClient(host(async (input) => {
      requests.push(input);
      if (input.path.endsWith("/scope-context-impact")) {
        return jsonResponse({ preview: proof, impact: {
          user_id: "user_alice",
          current: { org_id: "orgunit_engineering", support_org_id: "orgunit_support", manager_user_id: "user_manager" },
          proposed: { org_id: "orgunit_product", manager_user_id: "user_lead" },
          scope_revision_will_change: true,
          sessions_require_reauthorization: true,
          affected_reporting_user_count: 7,
        } });
      }
      if (input.init?.method === "PUT") {
        return jsonResponse({ resource: { ...member, org_id: "orgunit_product", support_org_id: undefined, manager_user_id: "user_lead" }, resource_hash: nextHash }, 200, { "X-Resource-Hash": nextHash });
      }
      return jsonResponse(member, 200, { "X-Resource-Hash": hash });
    }));

    const snapshot = await client.scopeContextSnapshot("user_alice");
    const proposed = { organizationId: "orgunit_product", managerUserId: "user_lead" };
    const impact = await client.previewScopeContext("user_alice", proposed, snapshot.schemaHash);
    const updated = await client.updateScopeContext("user_alice", { ...proposed, businessReason: "align reporting scope", preview: impact.preview });

    assert.equal(snapshot.schemaHash, hash);
    assert.equal(impact.impact.affectedReportingUserCount, 7);
    assert.equal(impact.impact.proposed.organizationId, "orgunit_product");
    assert.equal(updated.schemaHash, nextHash);
    const previewHeaders = new Headers(requests[1]?.init?.headers);
    assert.equal(previewHeaders.has("Idempotency-Key"), false);
    assert.equal(previewHeaders.has("Builder-Task-ID"), false);
    assert.deepEqual(JSON.parse(String(requests[1]?.init?.body)), { org_id: "orgunit_product", manager_user_id: "user_lead", schema_hash: hash });
    const updateHeaders = new Headers(requests[2]?.init?.headers);
    assert.equal(updateHeaders.get("Expected-Schema-Hash"), hash);
    assert.match(updateHeaders.get("Builder-Task-ID") ?? "", /^praxis-identity\.role-preview\./);
    assert.equal("tenant_id" in (JSON.parse(String(requests[2]?.init?.body)) as Record<string, unknown>), false);
  });

  it("rejects authority-bearing or malformed scope-context projections", () => {
    const impact = {
      user_id: "user_alice",
      current: { org_id: "orgunit_engineering" },
      proposed: { org_id: "orgunit_product" },
      scope_revision_will_change: true,
      sessions_require_reauthorization: true,
      affected_reporting_user_count: 1,
    };
    const unassigned = { org_id: "" };
    assert.equal(parseMemberScopeContextImpact({ ...impact, current: unassigned }, "user_alice").current.organizationId, "");
    assert.throws(() => parseMemberScopeContextImpact({ ...impact, proposed: unassigned }, "user_alice"), /invalid_response/);
    assert.throws(() => parseMemberScopeContextImpact({ ...impact, current: { org_id: " " } }, "user_alice"), /invalid_response/);
    assert.throws(() => parseMemberScopeContextImpact({ ...impact, tenant_id: "tenant-b" }, "user_alice"), /invalid_response/);
    assert.throws(() => parseMemberScopeContextImpact({ ...impact, proposed: { ...impact.proposed, tenant_id: "tenant-b" } }, "user_alice"), /invalid_response/);
    assert.throws(() => parseMemberScopeContextImpact({ ...impact, affected_reporting_user_count: -1 }, "user_alice"), /invalid_response/);
  });

  it("projects bounded member security facts and rejects secret-bearing responses", async () => {
    const profile = {
      credential: { password_updated_at: "2026-12-10T00:00:00Z", last_login_at: "2026-12-11T00:00:00Z", must_change_password: false },
      factors: [{ factor_id: "factor_totp", type: "totp", label: "Authenticator", provider: "totp", status: "active", verified_at: "2026-12-10T00:00:00Z", created_at: "2026-12-10T00:00:00Z" }],
      mfa_enabled: true,
      active_sessions: 2,
      external_account_count: 1,
      locked: false,
    };
    const parsed = parseMemberSecurityProfile(profile);
    assert.equal(parsed.factors[0]?.factorId, "factor_totp");
    assert.equal("sessionIds" in parsed, false);
    assert.throws(() => parseMemberSecurityProfile({ ...profile, sessions: [{ session_id: "session-secret" }] }), /invalid_response/);
    assert.throws(() => parseMemberSecurityProfile({ ...profile, factors: [{ ...profile.factors[0], secret: "must-not-leak" }] }), /invalid_response/);

    const requests: Array<Parameters<PraxisIdentityHost["request"]>[0]> = [];
    const state = "member-factor-challenge-fixture";
    const key = "member-factor-request-fixture";
    const client = memberClient(host(async (input) => {
      requests.push(input);
      if (input.init?.method === "GET") return jsonResponse(profile);
      if (input.path.endsWith("/challenge")) return jsonResponse({ state, expires_at_ms: Date.now() + 60_000 });
      return jsonResponse({ status: "revoked", factor_id: "factor_totp" });
    }));
    await client.securityProfile("user_alice");
    const challenge = await client.beginFactorRevocation("user_alice", "factor_totp", key);
    assert.equal(challenge.state, state);
    await client.revokeFactor("user_alice", "factor_totp", { key, state: challenge.state, code: "123456" });
    assert.equal(requests[0]?.path, "/api/identity-management/v1/member-security/user_alice");
    assert.equal(requests[1]?.path, "/api/identity-management/v1/member-security/user_alice/factors/factor_totp/revoke/challenge");
    assert.equal(requests[2]?.path, "/api/identity-management/v1/member-security/user_alice/factors/factor_totp/revoke");
    assert.deepEqual(JSON.parse(String(requests[1]?.init?.body)), { confirmation: "revoke" });
    assert.equal(new Headers(requests[1]?.init?.headers).get("Idempotency-Key"), key);
    const revokeHeaders = new Headers(requests[2]?.init?.headers);
    assert.equal(revokeHeaders.get("Content-Type"), "application/json");
    assert.equal(revokeHeaders.get("Idempotency-Key"), key);
    assert.deepEqual(JSON.parse(String(requests[2]?.init?.body)), { challenge_state: state, verification_code: "123456", confirmation: "revoke" });
  });
});

function host(request: PraxisIdentityHost["request"]): PraxisIdentityHost {
  return { locale: "en-US", requestActionAssurance: async () => "assurance-receipt", hasCapability: () => true, request };
}

function jsonResponse(value: unknown, status = 200, headers: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(value), { status, headers: { "Content-Type": "application/json", ...headers } });
}
