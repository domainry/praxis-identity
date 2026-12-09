import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { WorkloadKeyClient, parsePage, parseWorkloadKey } from "./api";
import type { PraxisIdentityHost } from "./contracts";

const responseKey = {
  application_key: "praxis-llm-gateway",
  subject_id: "service-praxis-llm-gateway",
  key_id: "key-2",
  public_key_thumbprint: "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA",
  authorization_revision: "revision-2",
  permissions: [{ audience: "praxis-secret", grant: { resource: "secret_value", action: "use" } }],
  status: "active",
  created_at_ms: 1_796_727_600_000,
  updated_at_ms: 1_796_727_600_000,
};

describe("workload key response boundary", () => {
  it("parses the public management projection", () => {
    const value = parseWorkloadKey(responseKey);
    assert.equal(value.applicationKey, "praxis-llm-gateway");
    assert.equal("tenantId" in value, false);
    assert.equal("publicKey" in value, false);
  });

  it("rejects malformed or oversized pages", () => {
    assert.throws(() => parsePage({ items: [{ ...responseKey, status: "unknown" }] }), /invalid_response/);
    assert.throws(() => parsePage({ items: Array.from({ length: 51 }, () => responseKey) }), /invalid_response/);
    assert.throws(() => parseWorkloadKey({ ...responseKey, public_key_thumbprint: "sha256:AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA" }), /invalid_response/);
    assert.throws(() => parseWorkloadKey({ ...responseKey, authorization_revision: "<script>revision</script>" }), /invalid_response/);
    assert.throws(() => parseWorkloadKey({
      ...responseKey,
      permissions: [{ audience: "praxis-secret", grant: { resource: "SECRET_VALUE", action: "use" } }],
    }), /invalid_response/);
  });

  it("submits only the rotation contract through the fixed Identity audience", async () => {
    let captured: Parameters<PraxisIdentityHost["request"]>[0] | undefined;
    const request = async (input: Parameters<PraxisIdentityHost["request"]>[0]) => {
      captured = input;
      return new Response(JSON.stringify(responseKey), { status: 201, headers: { "Content-Type": "application/json" } });
    };
    const host: PraxisIdentityHost = { locale: "en-US", hasCapability: () => true, request };
    const client = new WorkloadKeyClient(host);
    await client.rotate({
      applicationKey: "praxis-llm-gateway",
      sourceKeyId: "key-1",
      keyId: "key-2",
      publicKey: "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA",
      reason: "Routine workload key rotation",
      idempotencyKey: "rotate:12345678",
    });
    assert.equal(captured?.audience, "praxis-identity");
    assert.equal(captured?.path, "/praxis/management/service-workload-keys");
    const body = JSON.parse(String(captured?.init?.body)) as Record<string, unknown>;
    assert.deepEqual(body, {
      application_key: "praxis-llm-gateway",
      source_key_id: "key-1",
      key_id: "key-2",
      public_key: "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA",
      reason: "Routine workload key rotation",
      confirmation: "confirmed",
    });
    assert.equal("tenant_id" in body, false);
    assert.equal("subject_id" in body, false);
    assert.equal("permissions" in body, false);
  });
});
