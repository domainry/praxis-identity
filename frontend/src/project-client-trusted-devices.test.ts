import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type { PraxisIdentityHost } from "./contracts";
import { parseTrustedDevice, trustedDeviceClient } from "./project-client";

const projection = {
  device_id: "device-1",
  platform: "Web · MacIntel",
  key_fingerprint: "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA",
  status: "trusted",
  authorization_revision: "authorization-7",
  created_at_ms: 1_796_727_600_000,
  trusted_at_ms: 1_796_727_600_000,
  version: 1,
};

describe("trusted device browser boundary", () => {
  it("accepts only the low-sensitive public projection", () => {
    const device = parseTrustedDevice(projection);
    assert.equal(device.deviceId, "device-1");
    assert.equal("tenantId" in device, false);
    assert.equal("userId" in device, false);
    assert.equal("publicKey" in device, false);
    assert.throws(() => parseTrustedDevice({ ...projection, tenant_id: "other-tenant" }), /invalid_response/);
    assert.throws(() => parseTrustedDevice({ ...projection, private_key: "must-not-leak" }), /invalid_response/);
    assert.throws(() => parseTrustedDevice({ ...projection, assurance_receipt: "must-not-leak" }), /invalid_response/);
    assert.throws(() => parseTrustedDevice({ ...projection, key_fingerprint: `sha256:${"a".repeat(64)}` }), /invalid_response/);
    assert.throws(() => parseTrustedDevice({ ...projection, key_fingerprint: "a".repeat(64) }), /invalid_response/);
    assert.throws(() => parseTrustedDevice({ ...projection, platform: "<script>" }), /invalid_response/);
  });

  it("registers through the fixed audience without tenant or private-key fields", async () => {
    let captured: Parameters<PraxisIdentityHost["request"]>[0] | undefined;
    const client = trustedDeviceClient(host(async (input) => {
      captured = input;
      return jsonResponse(projection, 201, 1);
    }));
    await client.register({ platform: "Web · MacIntel", publicKey: "A".repeat(43), assuranceReceipt: "short-lived-receipt" });
    assert.equal(captured?.audience, "praxis-identity");
    assert.equal(captured?.path, "/api/identity-management/v1/trusted-devices");
    const headers = new Headers(captured?.init?.headers);
    assert.match(headers.get("Idempotency-Key") ?? "", /^[0-9a-f-]{36}$/);
    const body = JSON.parse(String(captured?.init?.body)) as Record<string, unknown>;
    assert.deepEqual(Object.keys(body).sort(), ["assurance_receipt", "confirmation", "platform", "public_key"]);
    assert.equal("tenant_id" in body, false);
    assert.equal("user_id" in body, false);
    assert.equal("private_key" in body, false);
  });

  it("revokes with optimistic concurrency and validates the returned device", async () => {
    let captured: Parameters<PraxisIdentityHost["request"]>[0] | undefined;
    const revoked = { ...projection, status: "revoked", revoked_at_ms: 1_796_727_700_000, version: 2 };
    const client = trustedDeviceClient(host(async (input) => {
      captured = input;
      return jsonResponse(revoked, 200, 2);
    }));
    const result = await client.revoke({ deviceId: "device-1", expectedVersion: 1, assuranceReceipt: "short-lived-receipt" });
    assert.equal(result.status, "revoked");
    assert.equal(captured?.path, "/api/identity-management/v1/trusted-devices/device-1/revoke");
    assert.equal(new Headers(captured?.init?.headers).get("If-Match"), '"1"');
    assert.deepEqual(JSON.parse(String(captured?.init?.body)), { assurance_receipt: "short-lived-receipt", confirmation: "confirmed" });
  });

  it("rejects an additive list field and a mismatched ETag", async () => {
    await assert.rejects(() => trustedDeviceClient(host(async () => jsonResponse({ items: [], token: "leak" }))).list(), /invalid_response/);
    await assert.rejects(() => trustedDeviceClient(host(async () => jsonResponse(projection, 201, 2))).register({
      platform: "Web · MacIntel", publicKey: "A".repeat(43), assuranceReceipt: "short-lived-receipt",
    }), /invalid_response/);
  });
});

function host(request: PraxisIdentityHost["request"]): PraxisIdentityHost {
  return { locale: "en-US", requestActionAssurance: async () => "short-lived-receipt", hasCapability: () => true, request };
}

function jsonResponse(value: unknown, status = 200, version?: number): Response {
  return new Response(JSON.stringify(value), {
    status,
    headers: { "Content-Type": "application/json", ...(version === undefined ? {} : { ETag: `"${version}"` }) },
  });
}
