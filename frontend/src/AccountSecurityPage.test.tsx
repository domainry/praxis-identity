import assert from "node:assert/strict";
import { afterEach, describe, it } from "node:test";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import React from "react";
import { AccountSecurityPage } from "./AccountSecurityPage";
import type { PraxisIdentityHost } from "./contracts";

const originalCredentials = Object.getOwnPropertyDescriptor(navigator, "credentials");
const originalPublicKeyCredential = Object.getOwnPropertyDescriptor(globalThis, "PublicKeyCredential");

afterEach(() => {
  cleanup();
  if (originalCredentials) {
    Object.defineProperty(navigator, "credentials", originalCredentials);
  } else {
    delete (navigator as unknown as Record<string, unknown>).credentials;
  }
  if (originalPublicKeyCredential) {
    Object.defineProperty(globalThis, "PublicKeyCredential", originalPublicKeyCredential);
  } else {
    delete (globalThis as unknown as Record<string, unknown>).PublicKeyCredential;
  }
});

describe("AccountSecurityPage", () => {
  it("keeps the setup secret only inside the enrollment dialog and clears it on close", async () => {
    const setupKey = "JBSWY3DPEHPK3PXPJBSWY3DPEHPK3PXP";
    const totpRequests: Array<Record<string, string>> = [];
    const host: PraxisIdentityHost = {
      locale: "en-US",
      requestActionAssurance: async () => "unused",
      hasCapability: () => false,
      request: async (input) => {
        if (input.path === "/api/identity/v1/webauthn/passkeys") {
          return jsonResponse({ credentials: [] });
        }
        const body = JSON.parse(String(input.init?.body)) as Record<string, string>;
        totpRequests.push(body);
        if (body.operation === "status") return jsonResponse({ enabled: false });
        if (body.operation === "enroll") return jsonResponse({
          enabled: false,
          state: "enrollment_state_1234567890",
          setup_key: setupKey,
          expires_at: "2030-01-01T00:05:00Z",
        });
        throw new Error(`unexpected request: ${input.path}`);
      },
    };
    render(<AccountSecurityPage host={host} />);
    fireEvent.click(await screen.findByRole("button", { name: "Enable authenticator app" }));
    fireEvent.change(screen.getByLabelText("Current password"), { target: { value: "correct horse battery staple" } });
    fireEvent.click(screen.getByRole("button", { name: "Create setup secret" }));
    await waitFor(() => assert.ok(screen.getByText(setupKey)));
    assert.deepEqual(totpRequests[1], { operation: "enroll", current_password: "correct horse battery staple" });
    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    await waitFor(() => assert.equal(screen.queryByText(setupKey), null));
    fireEvent.click(screen.getByRole("button", { name: "Enable authenticator app" }));
    assert.equal((screen.getByLabelText("Current password") as HTMLInputElement).value, "");
  });

  it("lists, registers via WebAuthn, and revokes passkeys using Radix dialogs", async () => {
    let passkeys = [
      {
        credential_id: "cGFzc2tleS0x",
        label: "Existing Touch ID",
        algorithm: "EdDSA",
        sign_count: 4,
        backup_eligible: true,
        backup_state: true,
        status: "active",
        created_at: "2026-12-13T10:00:00Z",
      },
    ];
    let completedBody: Record<string, unknown> | undefined;
    let revokedId: string | undefined;

    Object.defineProperty(globalThis, "PublicKeyCredential", {
      configurable: true,
      value: function MockPublicKeyCredential() {},
    });
    Object.defineProperty(navigator, "credentials", {
      configurable: true,
      value: {
        create: async () => ({
          id: "bmV3LXBhc3NrZXk",
          type: "public-key",
          rawId: new Uint8Array([1, 2, 3, 4]).buffer,
          response: {
            clientDataJSON: new Uint8Array([5, 6, 7]).buffer,
            attestationObject: new Uint8Array([8, 9, 10]).buffer,
          },
        }),
      },
    });

    const host: PraxisIdentityHost = {
      locale: "en-US",
      requestActionAssurance: async () => "unused",
      hasCapability: () => false,
      request: async (input) => {
        if (input.path === "/api/identity-management/v1/account-security/totp") {
          return jsonResponse({ enabled: true });
        }
        if (input.path === "/api/identity/v1/webauthn/passkeys") {
          return jsonResponse({ credentials: passkeys });
        }
        if (input.path === "/api/identity/v1/webauthn/register/begin") {
          return jsonResponse({
            challenge_id: "chal-reg-1",
            expires_at: "2030-01-01T00:05:00Z",
            publicKey: {
              challenge: "Y2hhbGxlbmdlLXRlc3Q",
              rp: { id: "127.0.0.1", name: "Praxis Identity" },
              user: { id: "dXNlci1hbGljZQ", name: "alice", displayName: "Alice" },
              pubKeyCredParams: [{ type: "public-key", alg: -8 }],
              excludeCredentials: [{ type: "public-key", id: "cGFzc2tleS0x" }],
              authenticatorSelection: { userVerification: "required" },
              timeout: 300000,
              attestation: "none",
            },
          });
        }
        if (input.path === "/api/identity/v1/webauthn/register/complete") {
          completedBody = JSON.parse(String(input.init?.body)) as Record<string, unknown>;
          const created = {
            credential_id: "AQIDBA",
            label: String(completedBody.label),
            algorithm: "ES256",
            sign_count: 0,
            backup_eligible: false,
            backup_state: false,
            status: "active",
            created_at: "2026-12-14T12:00:00Z",
          };
          passkeys = [...passkeys, created];
          return jsonResponse(created, 201);
        }
        if (input.path === "/api/identity/v1/webauthn/passkeys/cGFzc2tleS0x/revoke") {
          revokedId = "cGFzc2tleS0x";
          passkeys = passkeys.map((item) =>
            item.credential_id === revokedId ? { ...item, status: "revoked" } : item,
          );
          return jsonResponse({ status: "revoked", credential_id: revokedId });
        }
        throw new Error(`unexpected path: ${input.path}`);
      },
    };

    render(<AccountSecurityPage host={host} />);
    await waitFor(() => assert.ok(screen.getAllByText("Existing Touch ID").length > 0));

    fireEvent.click(screen.getByRole("button", { name: "Add passkey" }));
    fireEvent.change(screen.getByLabelText("Passkey label"), { target: { value: "Office YubiKey" } });
    fireEvent.click(screen.getByRole("button", { name: "Continue with authenticator" }));

    await waitFor(() => assert.ok(screen.getAllByText("Office YubiKey").length > 0));
    assert.equal(completedBody?.challenge_id, "chal-reg-1");
    assert.equal(completedBody?.label, "Office YubiKey");

    const revokeButtons = screen.getAllByRole("button", { name: "Revoke" });
    fireEvent.click(revokeButtons[0]!);
    fireEvent.click(await screen.findByRole("button", { name: "Revoke passkey" }));

    await waitFor(() => assert.equal(revokedId, "cGFzc2tleS0x"));
    assert.ok(screen.getByText("The passkey was revoked."));
  });

  it("shows a safe unavailable state when browser lacks navigator.credentials", async () => {
    Object.defineProperty(navigator, "credentials", { configurable: true, value: undefined });
    Object.defineProperty(globalThis, "PublicKeyCredential", { configurable: true, value: undefined });

    const host: PraxisIdentityHost = {
      locale: "en-US",
      requestActionAssurance: async () => "unused",
      hasCapability: () => false,
      request: async (input) => {
        if (input.path === "/api/identity-management/v1/account-security/totp") return jsonResponse({ enabled: false });
        if (input.path === "/api/identity/v1/webauthn/passkeys") return jsonResponse({ credentials: [] });
        throw new Error(`unexpected path: ${input.path}`);
      },
    };

    render(<AccountSecurityPage host={host} />);
    await waitFor(() => assert.ok(screen.getByText("Browser unavailable")));
    const addButton = screen.getByRole("button", { name: "Add passkey" }) as HTMLButtonElement;
    assert.equal(addButton.disabled, true);
    assert.ok(screen.getByText("No passkeys enrolled"));
  });

  it("displays live break-glass audit chain when authorized and fails closed when lacking capability", async () => {
    const restrictedCalls: string[] = [];
    const restrictedHost: PraxisIdentityHost = {
      locale: "en-US",
      requestActionAssurance: async () => "unused",
      hasCapability: () => false,
      request: async (input) => {
        restrictedCalls.push(input.path);
        if (input.path === "/api/identity-management/v1/account-security/totp") return jsonResponse({ enabled: false });
        if (input.path === "/api/identity/v1/webauthn/passkeys") return jsonResponse({ credentials: [] });
        throw new Error(`should not call restricted endpoint: ${input.path}`);
      },
    };

    render(<AccountSecurityPage host={restrictedHost} />);
    await waitFor(() => assert.ok(screen.getByText("Audit ledger restricted")));
    assert.equal(restrictedCalls.some((path) => path.includes("break-glass")), false);

    cleanup();

    const hashA = "0".repeat(64);
    const hashB = "f".repeat(64);
    const auditorHost: PraxisIdentityHost = {
      locale: "en-US",
      requestActionAssurance: async () => "unused",
      hasCapability: (capability) => capability === "identity.users.security_get",
      request: async (input) => {
        if (input.path === "/api/identity-management/v1/account-security/totp") return jsonResponse({ enabled: true });
        if (input.path === "/api/identity/v1/webauthn/passkeys") return jsonResponse({ credentials: [] });
        if (input.path === "/api/identity/v1/break-glass/audit") {
          return jsonResponse({
            chain_valid: true,
            events: [{
              sequence: 1,
              event_id: "bg-ev-1",
              account_id: "bg-custodian-1",
              event_type: "break_glass.login",
              outcome: "succeeded",
              severity: "critical",
              action: "session.login",
              occurred_at: "2026-12-14T03:00:00Z",
              prev_hash: hashA,
              event_hash: hashB,
            }],
          });
        }
        if (input.path === "/api/identity/v1/break-glass/alerts") {
          return jsonResponse({
            alerts: [{
              alert_id: "bg-al-1",
              event_id: "bg-ev-1",
              event_hash: hashB,
              account_id: "bg-custodian-1",
              event_type: "break_glass.login",
              severity: "critical",
              summary: "Break-glass login alert",
              occurred_at: "2026-12-14T03:00:00Z",
            }],
          });
        }
        throw new Error(`unexpected path: ${input.path}`);
      },
    };

    render(<AccountSecurityPage host={auditorHost} />);
    await waitFor(() => assert.ok(screen.getByText("Chain verified")));
    assert.ok(screen.getByText("1 audit events"));
    assert.ok(screen.getByText("1 security alerts"));
    assert.ok(screen.getByText("bg-custodian-1"));
    assert.ok(screen.getByText("Succeeded"));
    assert.ok(screen.getByText("Critical"));
  });

  it("restores keyboard focus to the Add passkey trigger button when the dialog closes via Escape", async () => {
    Object.defineProperty(navigator, "credentials", {
      configurable: true,
      value: { create: async () => null },
    });
    (globalThis as Record<string, unknown>).PublicKeyCredential = function PublicKeyCredential() {};

    const host: PraxisIdentityHost = {
      locale: "en-US",
      requestActionAssurance: async () => "unused",
      hasCapability: () => false,
      request: async (input) => {
        if (input.path === "/api/identity-management/v1/account-security/totp") return jsonResponse({ enabled: false });
        if (input.path === "/api/identity/v1/webauthn/passkeys") return jsonResponse({ credentials: [] });
        throw new Error(`unexpected path: ${input.path}`);
      },
    };

    render(<AccountSecurityPage host={host} />);
    const trigger = await screen.findByRole("button", { name: /Add passkey/i });
    fireEvent.click(trigger);
    const dialog = await screen.findByRole("dialog");
    fireEvent.keyDown(dialog, { key: "Escape", code: "Escape" });
    await waitFor(() => assert.equal(screen.queryByRole("dialog"), null));
    await waitFor(() => assert.equal(document.activeElement, trigger));
  });

  it("renders all three locales (en-US, zh-CN, ja-JP) cleanly without hardcoded fallbacks", async () => {
    const expectations: Array<{ locale: string; passkeyHeading: string; breakGlassHeading: string }> = [
      { locale: "en-US", passkeyHeading: "Passkeys (WebAuthn)", breakGlassHeading: "Break-glass recovery boundary" },
      { locale: "zh-CN", passkeyHeading: "通行密钥（WebAuthn）", breakGlassHeading: "紧急 Break-glass 恢复边界" },
      { locale: "ja-JP", passkeyHeading: "パスキー（WebAuthn）", breakGlassHeading: "緊急 Break-glass 復旧境界" },
    ];

    for (const entry of expectations) {
      const host: PraxisIdentityHost = {
        locale: entry.locale,
        requestActionAssurance: async () => "unused",
        hasCapability: () => false,
        request: async (input) => {
          if (input.path === "/api/identity-management/v1/account-security/totp") return jsonResponse({ enabled: false });
          if (input.path === "/api/identity/v1/webauthn/passkeys") return jsonResponse({ credentials: [] });
          throw new Error(`unexpected path: ${input.path}`);
        },
      };
      render(<AccountSecurityPage host={host} />);
      await waitFor(() => assert.ok(screen.getByText(entry.passkeyHeading)));
      assert.ok(screen.getByText(entry.breakGlassHeading));
      cleanup();
    }
  });
});

function jsonResponse(value: unknown, status = 200): Response {
  return new Response(JSON.stringify(value), { status, headers: { "Content-Type": "application/json" } });
}
