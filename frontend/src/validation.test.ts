import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { futureMillis, validIdentifier, validReason, validatePublicKey } from "./validation";

describe("management input validation", () => {
  it("accepts only a raw 32-byte unpadded Ed25519 public key", () => {
    const publicKey = btoa(String.fromCharCode(...new Uint8Array(32))).replaceAll("=", "");
    assert.equal(publicKey.length, 43);
    assert.equal(validatePublicKey(publicKey), undefined);
    assert.equal(validatePublicKey(`${publicKey}=`), "private");
    assert.equal(validatePublicKey(publicKey.slice(1)), "invalid");
  });

  it("rejects recognizable private-key document markers before submission", () => {
    assert.equal(validatePublicKey("-----BEGIN PRIVATE KEY-----"), "private");
    assert.equal(validatePublicKey("OPENSSH PRIVATE KEY"), "private");
  });

  it("uses the backend identifier and plain-text reason contract", () => {
    assert.equal(validIdentifier("praxis-llm-gateway:key_2"), true);
    assert.equal(validIdentifier("-bad-key"), false);
    assert.equal(validReason("Routine workload key rotation"), true);
    assert.equal(validReason("<script>alert(1)</script>"), false);
    assert.equal(validReason("ab"), false);
  });

  it("accepts only future optional expiries", () => {
    const now = Date.parse("2026-12-08T10:00:00Z");
    assert.equal(futureMillis("", now), undefined);
    assert.ok((futureMillis("2026-12-08T11:00:00Z", now) ?? 0) > now);
    assert.ok(Number.isNaN(futureMillis("2026-12-08T09:00:00Z", now)));
  });
});
