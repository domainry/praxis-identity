import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { responseNoContent, workloadKeyClient, parsePage, parseWorkloadKey } from "./project-client";
import type { PraxisIdentityHost } from "./contracts";

const responseKey = {
  application_key: "praxis-llm-gateway",
  subject_id: "service-praxis-llm-gateway",
  key_id: "key-2",
  public_key_thumbprint: "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA",
  authorization_revision: "revision-2",
  permissions: [{ audience: "praxis-secret", grant: { resource: "secret_value", action: "use" } }],
  status: "active",
  revision: 1,
  created_at_ms: 1_796_727_600_000,
  updated_at_ms: 1_796_727_600_000,
};

describe("workload key response boundary", () => {
  it("accepts only a truly empty 204 response for no-content operations", async () => {
    await responseNoContent(new Response(null, { status: 204 }));
    await assert.rejects(() => responseNoContent(new Response("{}", { status: 200 })), /invalid_response/);
  });

  it("parses the public management projection", () => {
    const value = parseWorkloadKey(responseKey);
    assert.equal(value.applicationKey, "praxis-llm-gateway");
    assert.equal("tenantId" in value, false);
    assert.equal("publicKey" in value, false);
  });

  it("rejects malformed or oversized pages", () => {
    assert.throws(() => parsePage({ items: [{ ...responseKey, status: "unknown" }] }), /invalid_response/);
    assert.throws(() => parsePage({ items: Array.from({ length: 101 }, () => responseKey) }), /invalid_response/);
    assert.throws(() => parseWorkloadKey({ ...responseKey, public_key_thumbprint: "sha256:AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA" }), /invalid_response/);
    assert.throws(() => parseWorkloadKey({ ...responseKey, authorization_revision: "<script>revision</script>" }), /invalid_response/);
    assert.throws(() => parseWorkloadKey({ ...responseKey, tenant_id: "tenant-a" }), /invalid_response/);
    assert.throws(() => parseWorkloadKey({
      ...responseKey,
      permissions: [{ audience: "praxis-secret", grant: { resource: "SECRET_VALUE", action: "use" } }],
    }), /invalid_response/);
  });

  it("submits only the rotation contract through the fixed Identity audience", async () => {
    let captured: Parameters<PraxisIdentityHost["request"]>[0] | undefined;
    const request = async (input: Parameters<PraxisIdentityHost["request"]>[0]) => {
      captured = input;
      return new Response(JSON.stringify(responseKey), { status: 201, headers: { "Content-Type": "application/json", ETag: `"1"` } });
    };
    const host: PraxisIdentityHost = { locale: "en-US", requestActionAssurance: async () => "assurance-receipt", hasCapability: () => true, request };
    const client = workloadKeyClient(host);
    await client.rotate({
      applicationKey: "praxis-llm-gateway",
      sourceKeyId: "key-1",
      keyId: "key-2",
      publicKey: "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA",
      reason: "Routine workload key rotation",
      idempotencyKey: "rotate:12345678",
    });
    assert.equal(captured?.audience, "praxis-identity");
    assert.equal(captured?.path, "/api/identity-management/v1/service-workload-keys");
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

  it("revokes with strong If-Match and validates the returned revision", async () => {
    let captured: Parameters<PraxisIdentityHost["request"]>[0] | undefined;
    const request = async (input: Parameters<PraxisIdentityHost["request"]>[0]) => {
      captured = input;
      return new Response(JSON.stringify({
        application_key: "praxis-llm-gateway", key_id: "key-2", status: "revoked", revision: 2, updated_at_ms: 1_796_727_700_000,
      }), { status: 200, headers: { "Content-Type": "application/json", ETag: `"2"` } });
    };
    const client = workloadKeyClient({ locale: "en-US", requestActionAssurance: async () => "assurance-receipt", hasCapability: () => true, request });
    await client.revoke({
      applicationKey: "praxis-llm-gateway", keyId: "key-2", expectedRevision: 1,
      reason: "Routine workload key rotation", idempotencyKey: "revoke:12345678",
    });
    const headers = new Headers(captured?.init?.headers);
    assert.equal(headers.get("If-Match"), `"1"`);
    assert.equal(String(captured?.init?.body).includes("expected_revision"), false);
  });
});
