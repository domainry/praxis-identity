import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type { PraxisIdentityHost } from "./contracts";
import {
  accountSecurityClient,
  breakGlassClient,
  decodeBase64URL,
  encodeBase64URL,
  parseAccountSecurityResult,
  parseBreakGlassAlerts,
  parseBreakGlassAuditReport,
  parsePasskeyList,
  passkeyClient,
} from "./project-client";

describe("account security browser boundary", () => {
  it("uses the fixed Identity audience and never accepts tenant or user selectors", async () => {
    let captured: Parameters<PraxisIdentityHost["request"]>[0] | undefined;
    const client = accountSecurityClient(host(async (input) => {
      captured = input;
      return jsonResponse({ enabled: false });
    }));
    assert.deepEqual(await client.status(), { enabled: false });
    assert.equal(captured?.audience, "praxis-identity");
    assert.equal(captured?.path, "/api/identity-management/v1/account-security/totp");
    assert.equal(captured?.init?.method, "POST");
    assert.deepEqual(JSON.parse(String(captured?.init?.body)), { operation: "status" });
    assert.equal(String(captured?.init?.body).includes("tenant"), false);
    assert.equal(String(captured?.init?.body).includes("user"), false);
  });

  it("accepts only the projected one-time enrollment response", () => {
    const result = parseAccountSecurityResult("enroll", {
      enabled: false,
      state: "enrollment_state_1234567890",
      setup_key: "JBSWY3DPEHPK3PXPJBSWY3DPEHPK3PXP",
      expires_at: "2030-01-01T00:05:00Z",
    });
    assert.equal("setupKey" in result && result.setupKey, "JBSWY3DPEHPK3PXPJBSWY3DPEHPK3PXP");
    assert.throws(() => parseAccountSecurityResult("enroll", {
      enabled: false,
      state: "enrollment_state_1234567890",
      setup_key: "JBSWY3DPEHPK3PXPJBSWY3DPEHPK3PXP",
      otpauth_url: "otpauth://totp/tenant/account?secret=leak",
      expires_at: "2030-01-01T00:05:00Z",
    }), /invalid_response/);
    assert.throws(() => parseAccountSecurityResult("status", { enabled: false, tenant_id: "other" }), /invalid_response/);
  });

  it("validates passwords, states, and codes before invoking the broker", async () => {
    let calls = 0;
    const client = accountSecurityClient(host(async () => { calls += 1; return jsonResponse({ enabled: true }); }));
    await assert.rejects(() => client.enroll(""), /invalid_request/);
    await assert.rejects(() => client.confirm("short", "123456"), /invalid_request/);
    await assert.rejects(() => client.confirm("enrollment_state_1234567890", "12345a"), /invalid_request/);
    await assert.rejects(() => client.disable("password", "12345a"), /invalid_request/);
    assert.equal(calls, 0);
  });

  it("lists, begins, completes, and revokes WebAuthn passkeys via fixed paths", async () => {
    const paths: string[] = [];
    const client = passkeyClient(host(async (input) => {
      paths.push(`${input.init?.method ?? "GET"} ${input.path}`);
      if (input.path === "/api/identity/v1/webauthn/passkeys") {
        return jsonResponse({
          credentials: [{
            credential_id: "Y3JlZC0x",
            label: "MacBook Touch ID",
            algorithm: "EdDSA",
            sign_count: 3,
            backup_eligible: true,
            backup_state: false,
            status: "active",
            created_at: "2026-12-14T01:00:00Z",
          }],
        });
      }
      if (input.path === "/api/identity/v1/webauthn/register/begin") {
        return jsonResponse({
          challenge_id: "chal-1",
          expires_at: "2026-12-14T01:05:00Z",
          publicKey: {
            challenge: "Y2hhbGxlbmdlLWJ5dGVz",
            rp: { id: "127.0.0.1", name: "Praxis Identity" },
            user: { id: "dXNlci0x", name: "alice", displayName: "Alice" },
            pubKeyCredParams: [{ type: "public-key", alg: -7 }],
            excludeCredentials: [],
            authenticatorSelection: { userVerification: "required" },
            timeout: 300000,
            attestation: "none",
          },
        });
      }
      if (input.path === "/api/identity/v1/webauthn/register/complete") {
        return jsonResponse({
          credential_id: "Y3JlZC0y",
          label: "YubiKey 5",
          algorithm: "ES256",
          sign_count: 0,
          backup_eligible: false,
          backup_state: false,
          status: "active",
          created_at: "2026-12-14T01:01:00Z",
        });
      }
      if (input.path === "/api/identity/v1/webauthn/passkeys/Y3JlZC0x/revoke") {
        return jsonResponse({ status: "revoked", credential_id: "Y3JlZC0x" });
      }
      throw new Error(`unexpected path: ${input.path}`);
    }));

    const items = await client.list();
    assert.equal(items.length, 1);
    assert.equal(items[0]?.label, "MacBook Touch ID");

    const challenge = await client.beginRegistration();
    assert.equal(challenge.challengeId, "chal-1");
    assert.equal(challenge.publicKey.rp.name, "Praxis Identity");

    const created = await client.completeRegistration({
      challengeId: "chal-1",
      challenge: "Y2hhbGxlbmdlLWJ5dGVz",
      label: "YubiKey 5",
      rawId: "Y3JlZC0y",
      clientDataJSON: "Y2xpZW50LWRhdGE",
      attestationObject: "YXR0ZXN0YXRpb24",
    });
    assert.equal(created.credentialId, "Y3JlZC0y");

    await client.revokePasskey("Y3JlZC0x");
    assert.deepEqual(paths, [
      "GET /api/identity/v1/webauthn/passkeys",
      "POST /api/identity/v1/webauthn/register/begin",
      "POST /api/identity/v1/webauthn/register/complete",
      "POST /api/identity/v1/webauthn/passkeys/Y3JlZC0x/revoke",
    ]);

    assert.throws(() => parsePasskeyList({ credentials: [{ unexpected: true }] }), /invalid_response/);
    await assert.rejects(() => client.revokePasskey("../bad"), /invalid_request/);

    const raw = new Uint8Array([0, 1, 254, 255, 42]);
    assert.deepEqual(Array.from(decodeBase64URL(encodeBase64URL(raw))), Array.from(raw));
  });

  it("parses break-glass audit reports and security alerts strictly", async () => {
    const hashA = "0".repeat(64);
    const hashB = "a".repeat(64);
    const client = breakGlassClient(host(async (input) => {
      if (input.path === "/api/identity/v1/break-glass/audit") {
        return jsonResponse({
          chain_valid: true,
          events: [{
            sequence: 1,
            event_id: "ev-1",
            account_id: "bg-custodian-1",
            event_type: "break_glass.login",
            outcome: "succeeded",
            severity: "critical",
            action: "session.login",
            occurred_at: "2026-12-14T02:00:00Z",
            prev_hash: hashA,
            event_hash: hashB,
          }],
        });
      }
      if (input.path === "/api/identity/v1/break-glass/alerts") {
        return jsonResponse({
          alerts: [{
            alert_id: "al-1",
            event_id: "ev-1",
            event_hash: hashB,
            account_id: "bg-custodian-1",
            event_type: "break_glass.login",
            severity: "critical",
            summary: "Emergency break-glass login succeeded",
            occurred_at: "2026-12-14T02:00:00Z",
          }],
        });
      }
      throw new Error(`unexpected path: ${input.path}`);
    }));

    const audit = await client.listAudit();
    assert.equal(audit.chainValid, true);
    assert.equal(audit.events.length, 1);
    assert.equal(audit.events[0]?.accountId, "bg-custodian-1");

    const alerts = await client.listAlerts();
    assert.equal(alerts.length, 1);
    assert.equal(alerts[0]?.alertId, "al-1");

    assert.throws(() => parseBreakGlassAuditReport({ chain_valid: true, events: [], extra: 1 }), /invalid_response/);
    assert.throws(() => parseBreakGlassAlerts({ alerts: [{ alert_id: "a", event_id: "e", event_hash: "not-hex", event_type: "x", severity: "high", summary: "s", occurred_at: "2026-12-14T02:00:00Z" }] }), /invalid_response/);
  });
});

function host(request: PraxisIdentityHost["request"]): PraxisIdentityHost {
  return { locale: "en-US", requestActionAssurance: async () => "unused", hasCapability: () => true, request };
}

function jsonResponse(value: unknown): Response {
  return new Response(JSON.stringify(value), { headers: { "Content-Type": "application/json" } });
}
