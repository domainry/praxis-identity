import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type { PraxisIdentityHost } from "./contracts";
import { parseResourceDelegation, resourceDelegationClient } from "./project-client";

const createdAt = Date.now();
const attempt = { idempotencyKey: "delegation-fixture-idempotency", state: "bound-challenge-state", code: "123456" };
const projection = {
  delegation_id: "delegation-1",
  actor_application_key: "agent-service-1",
  workspace_id: "workspace-1",
  audience: "praxis-control",
  resource: "runtime_workspace",
  action: "operate",
  purpose: "agent_execution",
  status: "active",
  revision: 1,
  expires_at_ms: createdAt + 24 * 60 * 60 * 1000,
  created_at_ms: createdAt,
  updated_at_ms: createdAt,
};

describe("resource delegation browser boundary", () => {
  it("accepts only the management projection without subject or credential material", () => {
    const delegation = parseResourceDelegation(projection);
    assert.equal(delegation.workspaceId, "workspace-1");
    assert.equal("tenantId" in delegation, false);
    assert.equal("userId" in delegation, false);
    assert.equal("accessToken" in delegation, false);
    assert.throws(() => parseResourceDelegation({ ...projection, tenant_id: "tenant-1" }), /invalid_response/);
    assert.throws(() => parseResourceDelegation({ ...projection, subject_user_id: "user-1" }), /invalid_response/);
    assert.throws(() => parseResourceDelegation({ ...projection, access_token: "must-not-leak" }), /invalid_response/);
    assert.throws(() => parseResourceDelegation({ ...projection, credential_id: "must-not-leak" }), /invalid_response/);
  });

  it("creates through the fixed audience without accepting tenant, user, or access scope", async () => {
    let captured: Parameters<PraxisIdentityHost["request"]>[0] | undefined;
    const client = resourceDelegationClient(host(async (input) => {
      captured = input;
      return jsonResponse(projection, 201, 1);
    }));
    await client.create({
      actorApplicationKey: "agent-service-1",
      workspaceId: "workspace-1",
      purpose: "agent_execution",
      expiresAtMillis: projection.expires_at_ms,
      reason: "Run the requested coding agent task",
    }, attempt);
    assert.equal(captured?.audience, "praxis-identity");
    assert.equal(captured?.path, "/api/identity-management/v1/resource-delegations");
    const body = JSON.parse(String(captured?.init?.body)) as Record<string, unknown>;
    assert.deepEqual(Object.keys(body).sort(), ["actor_application_key", "challenge_state", "confirmation", "expires_at_ms", "purpose", "reason", "verification_code", "workspace_id"]);
    assert.equal("tenant_id" in body, false);
    assert.equal("user_id" in body, false);
    assert.equal("audience" in body, false);
    assert.equal("resource" in body, false);
    assert.equal("action" in body, false);
  });

  it("revokes with optimistic concurrency and no service credential", async () => {
    let captured: Parameters<PraxisIdentityHost["request"]>[0] | undefined;
    const revoked = { ...projection, status: "revoked", revision: 2, updated_at_ms: createdAt + 1_000 };
    const client = resourceDelegationClient(host(async (input) => {
      captured = input;
      return jsonResponse(revoked, 200, 2);
    }));
    const result = await client.revoke({ delegationId: "delegation-1", expectedRevision: 1, reason: "Background task was removed" }, attempt);
    assert.equal(result.status, "revoked");
    assert.equal(captured?.path, "/api/identity-management/v1/resource-delegations/delegation-1/revoke");
    assert.equal(new Headers(captured?.init?.headers).get("If-Match"), '"1"');
    assert.deepEqual(JSON.parse(String(captured?.init?.body)), { reason: "Background task was removed", confirmation: "confirmed", challenge_state: attempt.state, verification_code: attempt.code });
  });

  it("rejects additive list fields and a mismatched ETag", async () => {
    await assert.rejects(() => resourceDelegationClient(host(async () => jsonResponse({ items: [], access_token: "leak" }))).list(), /invalid_response/);
    await assert.rejects(() => resourceDelegationClient(host(async () => jsonResponse(projection, 201, 2))).create({
      actorApplicationKey: "agent-service-1", workspaceId: "workspace-1", purpose: "agent_execution",
      expiresAtMillis: projection.expires_at_ms, reason: "Run the requested coding agent task",
    }, attempt), /invalid_response/);
  });
});

function host(request: PraxisIdentityHost["request"]): PraxisIdentityHost {
  return { locale: "en-US", requestActionAssurance: async () => "unused", hasCapability: () => true, request };
}

function jsonResponse(value: unknown, status = 200, revision?: number): Response {
  return new Response(JSON.stringify(value), {
    status,
    headers: { "Content-Type": "application/json", ...(revision === undefined ? {} : { ETag: `"${revision}"` }) },
  });
}
