import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { accessPolicyClient, newAccessReviewDecisionKey, parseReport, parseReview, parseReviewItem } from "./project-client";
import type { PraxisIdentityHost } from "./contracts";

const reviewItem = {
  review_item_id: "item-1", review_id: "review-1", user_id: "user-1", role_id: "role-1", role_key: "admin",
  risk_level: "privileged", priority: "critical", priority_reasons: ["privileged_role"],
  permission_states: [{ permission_key: "identity.users.update", state: "active", definition_status: "active", enabled: true, source_owner: "domainry-identity" }],
  status: "pending", version: 1,
};

describe("Access Policy browser boundary", () => {
  it("accepts only the safe report and review projections", () => {
    const report = { orphan_permissions: [], roles_without_members: [], expired_entitlements: [], unbound_assignments: [], authorization_drift: [] };
    assert.deepEqual(parseReport(report).orphanPermissions, []);
    assert.throws(() => parseReport({ ...report, tenant_id: "other-tenant" }), /invalid_response/);
    assert.equal(parseReviewItem({ ...reviewItem, risk_level: "normal", priority: "normal", priority_reasons: [] }).priority, "normal");
    assert.throws(() => parseReviewItem({ ...reviewItem, priority: "unexpected" }), /invalid_response/);
    assert.equal(parseReviewItem(reviewItem).reviewItemId, "item-1");
    assert.throws(() => parseReviewItem({ ...reviewItem, request_fingerprint: "secret" }), /invalid_response/);
    assert.throws(() => parseReviewItem({ ...reviewItem, status: "completed", decision: "revoke" }), /invalid_response/);
    assert.throws(() => parseReviewItem({ ...reviewItem, decision: "keep" }), /invalid_response/);
    const review = { review_id: "review-1", period_start: "2026-12-01T00:00:00Z", period_end: "2026-12-08T00:00:00Z", due_at: "2026-12-15T00:00:00Z", status: "open", created_at: "2026-12-08T00:00:00Z", updated_at: "2026-12-08T00:00:00Z", items: [reviewItem] };
    assert.equal(parseReview(review).items.length, 1);
    assert.throws(() => parseReview({ ...review, tenant_id: "other-tenant" }), /invalid_response/);
  });

  it("binds a destructive decision to one reason, confirmation, and idempotency key", async () => {
    const requests: Parameters<PraxisIdentityHost["request"]>[0][] = [];
    const client = accessPolicyClient(host(async (input) => {
      requests.push(input);
      if (input.path.endsWith("/challenge")) return jsonResponse({ state: "fixture-challenge-state", expires_at: Date.now() + 60_000 });
      return jsonResponse({ item: { ...reviewItem, status: "completed", decision: "revoke", reason: "Stale privileged access", decided_at: "2026-12-10T00:00:00Z", version: 2 }, replayed: false });
    }));
    const input = { decision: "revoke", reason: "撤销长期未使用的权限", expectedVersion: 1 } as const;
    const idempotencyKey = newAccessReviewDecisionKey();
    const challenge = await client.beginDecision("item-1", input, idempotencyKey);
    await client.decide("item-1", input, { idempotencyKey, verification: { state: challenge.state, code: "012345" } });
    const [started, captured] = requests;
    assert.equal(captured?.audience, "praxis-identity");
    assert.equal(captured?.path, "/api/identity-management/v1/access-policy/review-items/item-1/decision");
    assert.equal(started?.path, `${captured?.path}/challenge`);
    const headers = captured?.init?.headers as Headers;
    assert.equal(headers.has("X-Operation-Reason"), false);
    assert.equal(headers.get("X-Operation-Confirmation"), "confirmed");
    assert.match(headers.get("Idempotency-Key") ?? "", /^praxis-identity_access-review_/);
    assert.equal((started?.init?.headers as Headers).get("Idempotency-Key"), headers.get("Idempotency-Key"));
    const { challenge_state, verification_code, ...decision } = JSON.parse(String(captured?.init?.body)) as Record<string, unknown>;
    assert.equal(challenge_state, challenge.state);
    assert.equal(verification_code, "012345");
    assert.deepEqual(decision, JSON.parse(String(started?.init?.body)));
    const body = JSON.parse(String(captured?.init?.body)) as Record<string, unknown>;
    assert.equal("tenant_id" in body, false);
    assert.equal("idempotency_key" in body, false);
  });

  it("rejects inconsistent destructive input before it reaches the broker", async () => {
    let requests = 0;
    const client = accessPolicyClient(host(async () => { requests += 1; return jsonResponse({}); }));
    const idempotencyKey = newAccessReviewDecisionKey();
    await assert.rejects(() => client.beginDecision("item-1", { decision: "reduce_scope", reason: "Reduce excessive access", expectedVersion: 1 }, idempotencyKey), /invalid_request/);
    await assert.rejects(() => client.beginDecision("item-1", { decision: "set_expiry", reason: "Time-bound access", expectedVersion: 1, expiresAt: Date.now() - 1 }, idempotencyKey), /invalid_request/);
    await assert.rejects(() => client.decide("item-1", { decision: "revoke", reason: "Stale privileged access", expectedVersion: 1 }, { idempotencyKey }), /invalid_request/);
    assert.equal(requests, 0);
  });
});

function host(request: PraxisIdentityHost["request"]): PraxisIdentityHost {
  return { locale: "en-US", requestActionAssurance: async () => "assurance-receipt", hasCapability: () => true, request };
}

function jsonResponse(value: unknown, status = 200): Response {
  return new Response(JSON.stringify(value), { status, headers: { "Content-Type": "application/json" } });
}
