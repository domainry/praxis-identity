import { identityAudience, type PraxisIdentityHost } from "./contracts";
import { ApiFailure, responseJSON } from "./project-client-transport";

export const breakGlassPermissions = {
  readAudit: "identity.users.security_get",
  manageAccounts: "identity.users.mfa_revoke",
} as const;

export type PasskeyStatus = "active" | "revoked" | "compromised";

export interface PasskeyItem {
  credentialId: string;
  label: string;
  algorithm: string;
  signCount: number;
  backupEligible: boolean;
  backupState: boolean;
  status: PasskeyStatus;
  createdAt: string;
  lastUsedAt?: string;
}

export interface PasskeyRegistrationOptions {
  challenge: string;
  rp: { id: string; name: string };
  user: { id: string; name: string; displayName: string };
  pubKeyCredParams: Array<{ type: "public-key"; alg: number }>;
  excludeCredentials: Array<{ type: "public-key"; id: string }>;
  authenticatorSelection: { userVerification: UserVerificationRequirement };
  timeout: number;
  attestation: AttestationConveyancePreference;
}

export interface PasskeyRegistrationChallenge {
  challengeId: string;
  expiresAt: string;
  publicKey: PasskeyRegistrationOptions;
}

export interface CompletePasskeyRegistrationInput {
  challengeId: string;
  challenge: string;
  label: string;
  rawId?: string;
  clientDataJSON: string;
  attestationObject: string;
}

export interface BreakGlassAuditEvent {
  sequence: number;
  eventId: string;
  accountId?: string;
  sessionId?: string;
  eventType: string;
  outcome: string;
  severity: string;
  authMethod?: string;
  action: string;
  reasonDigest?: string;
  reasonSummary?: string;
  occurredAt: string;
  prevHash: string;
  eventHash: string;
}

export interface BreakGlassAuditReport {
  chainValid: boolean;
  events: BreakGlassAuditEvent[];
}

export interface BreakGlassSecurityAlert {
  alertId: string;
  eventId: string;
  eventHash: string;
  accountId?: string;
  sessionId?: string;
  eventType: string;
  severity: string;
  summary: string;
  occurredAt: string;
}

const webAuthnBasePath = "/api/identity/v1/webauthn";
const breakGlassBasePath = "/api/identity/v1/break-glass";
const base64URLPattern = /^[A-Za-z0-9_-]{1,2048}$/;
const opaqueIdentifierPattern = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,190}$/;
const sha256HexPattern = /^[a-f0-9]{64}$/;

export function passkeyClient(host: PraxisIdentityHost) {
  return {
    async list(): Promise<PasskeyItem[]> {
      const response = await host.request({
        audience: identityAudience,
        path: `${webAuthnBasePath}/passkeys`,
        init: { method: "GET", headers: { Accept: "application/json" } },
      });
      return parsePasskeyList(await responseJSON(response, 64 * 1024));
    },

    async beginRegistration(): Promise<PasskeyRegistrationChallenge> {
      const response = await host.request({
        audience: identityAudience,
        path: `${webAuthnBasePath}/register/begin`,
        init: {
          method: "POST",
          headers: { Accept: "application/json", "Content-Type": "application/json" },
          body: "{}",
        },
      });
      return parsePasskeyRegistrationChallenge(await responseJSON(response, 32 * 1024));
    },

    async completeRegistration(input: CompletePasskeyRegistrationInput): Promise<PasskeyItem> {
      const label = input.label.trim();
      if (
        !validBoundedText(label, 1, 80) ||
        !opaqueIdentifierPattern.test(input.challengeId) ||
        !base64URLPattern.test(input.challenge) ||
        !validBase64URLBlob(input.clientDataJSON, 1, 16 * 1024) ||
        !validBase64URLBlob(input.attestationObject, 1, 32 * 1024) ||
        (input.rawId !== undefined && input.rawId !== "" && !base64URLPattern.test(input.rawId))
      ) {
        throw new ApiFailure(400, "invalid_request");
      }
      const response = await host.request({
        audience: identityAudience,
        path: `${webAuthnBasePath}/register/complete`,
        init: {
          method: "POST",
          headers: { Accept: "application/json", "Content-Type": "application/json" },
          body: JSON.stringify({
            challenge_id: input.challengeId,
            challenge: input.challenge,
            label,
            ...(input.rawId ? { raw_id: input.rawId } : {}),
            client_data_json: input.clientDataJSON,
            attestation_object: input.attestationObject,
          }),
        },
      });
      return parsePasskeyItem(await responseJSON(response, 16 * 1024));
    },

    async revokePasskey(credentialId: string): Promise<void> {
      if (!base64URLPattern.test(credentialId)) throw new ApiFailure(400, "invalid_request");
      const response = await host.request({
        audience: identityAudience,
        path: `${webAuthnBasePath}/passkeys/${encodeURIComponent(credentialId)}/revoke`,
        init: {
          method: "POST",
          headers: { Accept: "application/json" },
        },
      });
      const value = await responseJSON(response, 8 * 1024);
      if (
        !isRecord(value) ||
        !exactKeys(value, ["status", "credential_id"]) ||
        value.status !== "revoked" ||
        value.credential_id !== credentialId
      ) {
        invalidResponse();
      }
    },
  };
}

export function breakGlassClient(host: PraxisIdentityHost) {
  return {
    async listAudit(): Promise<BreakGlassAuditReport> {
      const response = await host.request({
        audience: identityAudience,
        path: `${breakGlassBasePath}/audit`,
        init: { method: "GET", headers: { Accept: "application/json" } },
      });
      return parseBreakGlassAuditReport(await responseJSON(response, 256 * 1024));
    },

    async listAlerts(): Promise<BreakGlassSecurityAlert[]> {
      const response = await host.request({
        audience: identityAudience,
        path: `${breakGlassBasePath}/alerts`,
        init: { method: "GET", headers: { Accept: "application/json" } },
      });
      return parseBreakGlassAlerts(await responseJSON(response, 256 * 1024));
    },
  };
}

export function parsePasskeyList(value: unknown): PasskeyItem[] {
  if (!isRecord(value) || !exactKeys(value, ["credentials"]) || !Array.isArray(value.credentials) || value.credentials.length > 100) {
    invalidResponse();
  }
  return value.credentials.map(parsePasskeyItem);
}

export function parsePasskeyItem(value: unknown): PasskeyItem {
  if (!isRecord(value)) invalidResponse();
  const keys = [
    "credential_id",
    "label",
    "algorithm",
    "sign_count",
    "backup_eligible",
    "backup_state",
    "status",
    "created_at",
    ...(value.last_used_at === undefined ? [] : ["last_used_at"]),
  ];
  if (
    !exactKeys(value, keys) ||
    typeof value.credential_id !== "string" ||
    !base64URLPattern.test(value.credential_id) ||
    !validBoundedText(value.label, 1, 128) ||
    !validBoundedText(value.algorithm, 1, 64) ||
    typeof value.sign_count !== "number" ||
    !Number.isSafeInteger(value.sign_count) ||
    value.sign_count < 0 ||
    typeof value.backup_eligible !== "boolean" ||
    typeof value.backup_state !== "boolean" ||
    (value.status !== "active" && value.status !== "revoked" && value.status !== "compromised") ||
    typeof value.created_at !== "string" ||
    !validRFC3339(value.created_at) ||
    (value.last_used_at !== undefined && (typeof value.last_used_at !== "string" || !validRFC3339(value.last_used_at)))
  ) {
    invalidResponse();
  }
  return {
    credentialId: value.credential_id,
    label: value.label,
    algorithm: value.algorithm,
    signCount: value.sign_count,
    backupEligible: value.backup_eligible,
    backupState: value.backup_state,
    status: value.status,
    createdAt: value.created_at,
    ...(value.last_used_at === undefined ? {} : { lastUsedAt: value.last_used_at }),
  };
}

export function parsePasskeyRegistrationChallenge(value: unknown): PasskeyRegistrationChallenge {
  if (
    !isRecord(value) ||
    !exactKeys(value, ["challenge_id", "expires_at", "publicKey"]) ||
    typeof value.challenge_id !== "string" ||
    !opaqueIdentifierPattern.test(value.challenge_id) ||
    typeof value.expires_at !== "string" ||
    !validRFC3339(value.expires_at) ||
    !isRecord(value.publicKey)
  ) {
    invalidResponse();
  }
  const pk = value.publicKey;
  if (
    !exactKeys(pk, [
      "challenge",
      "rp",
      "user",
      "pubKeyCredParams",
      "excludeCredentials",
      "authenticatorSelection",
      "timeout",
      "attestation",
    ]) ||
    typeof pk.challenge !== "string" ||
    !base64URLPattern.test(pk.challenge) ||
    !isRecord(pk.rp) ||
    !exactKeys(pk.rp, ["id", "name"]) ||
    !validBoundedText(pk.rp.id, 1, 255) ||
    !validBoundedText(pk.rp.name, 1, 128) ||
    !isRecord(pk.user) ||
    !exactKeys(pk.user, ["id", "name", "displayName"]) ||
    typeof pk.user.id !== "string" ||
    !base64URLPattern.test(pk.user.id) ||
    !validBoundedText(pk.user.name, 1, 255) ||
    !validBoundedText(pk.user.displayName, 1, 255) ||
    !Array.isArray(pk.pubKeyCredParams) ||
    pk.pubKeyCredParams.length === 0 ||
    pk.pubKeyCredParams.length > 16 ||
    !Array.isArray(pk.excludeCredentials) ||
    pk.excludeCredentials.length > 100 ||
    !isRecord(pk.authenticatorSelection) ||
    !exactKeys(pk.authenticatorSelection, ["userVerification"]) ||
    (pk.authenticatorSelection.userVerification !== "required" &&
      pk.authenticatorSelection.userVerification !== "preferred" &&
      pk.authenticatorSelection.userVerification !== "discouraged") ||
    typeof pk.timeout !== "number" ||
    !Number.isSafeInteger(pk.timeout) ||
    pk.timeout <= 0 ||
    pk.timeout > 600_000 ||
    (pk.attestation !== "none" && pk.attestation !== "indirect" && pk.attestation !== "direct" && pk.attestation !== "enterprise")
  ) {
    invalidResponse();
  }
  const pubKeyCredParams = pk.pubKeyCredParams.map((entry) => {
    if (
      !isRecord(entry) ||
      !exactKeys(entry, ["type", "alg"]) ||
      entry.type !== "public-key" ||
      typeof entry.alg !== "number" ||
      !Number.isSafeInteger(entry.alg)
    ) {
      invalidResponse();
    }
    return { type: "public-key" as const, alg: entry.alg };
  });
  const excludeCredentials = pk.excludeCredentials.map((entry) => {
    if (
      !isRecord(entry) ||
      !exactKeys(entry, ["type", "id"]) ||
      entry.type !== "public-key" ||
      typeof entry.id !== "string" ||
      !base64URLPattern.test(entry.id)
    ) {
      invalidResponse();
    }
    return { type: "public-key" as const, id: entry.id };
  });
  return {
    challengeId: value.challenge_id,
    expiresAt: value.expires_at,
    publicKey: {
      challenge: pk.challenge,
      rp: { id: pk.rp.id, name: pk.rp.name },
      user: { id: pk.user.id, name: pk.user.name, displayName: pk.user.displayName },
      pubKeyCredParams,
      excludeCredentials,
      authenticatorSelection: { userVerification: pk.authenticatorSelection.userVerification },
      timeout: pk.timeout,
      attestation: pk.attestation,
    },
  };
}

export function parseBreakGlassAuditReport(value: unknown): BreakGlassAuditReport {
  if (
    !isRecord(value) ||
    !exactKeys(value, ["chain_valid", "events"]) ||
    typeof value.chain_valid !== "boolean" ||
    !Array.isArray(value.events) ||
    value.events.length > 200
  ) {
    invalidResponse();
  }
  return {
    chainValid: value.chain_valid,
    events: value.events.map(parseBreakGlassAuditEvent),
  };
}

function parseBreakGlassAuditEvent(value: unknown): BreakGlassAuditEvent {
  if (!isRecord(value)) invalidResponse();
  const allowedKeys = new Set([
    "sequence",
    "event_id",
    "account_id",
    "session_id",
    "event_type",
    "outcome",
    "severity",
    "auth_method",
    "action",
    "reason_digest",
    "reason_summary",
    "occurred_at",
    "prev_hash",
    "event_hash",
  ]);
  for (const key of Object.keys(value)) {
    if (!allowedKeys.has(key)) invalidResponse();
  }
  if (
    typeof value.sequence !== "number" ||
    !Number.isSafeInteger(value.sequence) ||
    value.sequence < 0 ||
    !validBoundedText(value.event_id, 1, 191) ||
    !validBoundedText(value.event_type, 1, 128) ||
    !validBoundedText(value.outcome, 1, 64) ||
    !validBoundedText(value.severity, 1, 32) ||
    !validBoundedText(value.action, 1, 128) ||
    typeof value.occurred_at !== "string" ||
    !validRFC3339(value.occurred_at) ||
    typeof value.prev_hash !== "string" ||
    !sha256HexPattern.test(value.prev_hash) ||
    typeof value.event_hash !== "string" ||
    !sha256HexPattern.test(value.event_hash) ||
    (value.account_id !== undefined && !validBoundedText(value.account_id, 1, 191)) ||
    (value.session_id !== undefined && !validBoundedText(value.session_id, 1, 191)) ||
    (value.auth_method !== undefined && !validBoundedText(value.auth_method, 1, 64)) ||
    (value.reason_digest !== undefined && (typeof value.reason_digest !== "string" || !sha256HexPattern.test(value.reason_digest))) ||
    (value.reason_summary !== undefined && !validBoundedText(value.reason_summary, 1, 512))
  ) {
    invalidResponse();
  }
  return {
    sequence: value.sequence,
    eventId: value.event_id,
    ...(value.account_id === undefined ? {} : { accountId: value.account_id }),
    ...(value.session_id === undefined ? {} : { sessionId: value.session_id }),
    eventType: value.event_type,
    outcome: value.outcome,
    severity: value.severity,
    ...(value.auth_method === undefined ? {} : { authMethod: value.auth_method }),
    action: value.action,
    ...(value.reason_digest === undefined ? {} : { reasonDigest: value.reason_digest }),
    ...(value.reason_summary === undefined ? {} : { reasonSummary: value.reason_summary }),
    occurredAt: value.occurred_at,
    prevHash: value.prev_hash,
    eventHash: value.event_hash,
  };
}

export function parseBreakGlassAlerts(value: unknown): BreakGlassSecurityAlert[] {
  if (!isRecord(value) || !exactKeys(value, ["alerts"]) || !Array.isArray(value.alerts) || value.alerts.length > 200) {
    invalidResponse();
  }
  return value.alerts.map(parseBreakGlassAlert);
}

function parseBreakGlassAlert(value: unknown): BreakGlassSecurityAlert {
  if (!isRecord(value)) invalidResponse();
  const allowedKeys = new Set([
    "alert_id",
    "event_id",
    "event_hash",
    "account_id",
    "session_id",
    "event_type",
    "severity",
    "summary",
    "occurred_at",
  ]);
  for (const key of Object.keys(value)) {
    if (!allowedKeys.has(key)) invalidResponse();
  }
  if (
    !validBoundedText(value.alert_id, 1, 191) ||
    !validBoundedText(value.event_id, 1, 191) ||
    typeof value.event_hash !== "string" ||
    !sha256HexPattern.test(value.event_hash) ||
    !validBoundedText(value.event_type, 1, 128) ||
    !validBoundedText(value.severity, 1, 32) ||
    !validBoundedText(value.summary, 1, 512) ||
    typeof value.occurred_at !== "string" ||
    !validRFC3339(value.occurred_at) ||
    (value.account_id !== undefined && !validBoundedText(value.account_id, 1, 191)) ||
    (value.session_id !== undefined && !validBoundedText(value.session_id, 1, 191))
  ) {
    invalidResponse();
  }
  return {
    alertId: value.alert_id,
    eventId: value.event_id,
    eventHash: value.event_hash,
    ...(value.account_id === undefined ? {} : { accountId: value.account_id }),
    ...(value.session_id === undefined ? {} : { sessionId: value.session_id }),
    eventType: value.event_type,
    severity: value.severity,
    summary: value.summary,
    occurredAt: value.occurred_at,
  };
}

export function decodeBase64URL(encoded: string): Uint8Array<ArrayBuffer> {
  const normalized = encoded.replace(/-/g, "+").replace(/_/g, "/");
  const padding = (4 - (normalized.length % 4)) % 4;
  const binary = atob(normalized + "=".repeat(padding));
  const buffer = new ArrayBuffer(binary.length);
  const bytes = new Uint8Array(buffer);
  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index);
  }
  return bytes;
}

export function encodeBase64URL(source: ArrayBuffer | Uint8Array): string {
  const bytes = source instanceof Uint8Array ? source : new Uint8Array(source);
  let binary = "";
  for (let index = 0; index < bytes.byteLength; index += 1) {
    binary += String.fromCharCode(bytes[index]!);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function validBoundedText(value: unknown, minimum: number, maximum: number): value is string {
  return typeof value === "string" && value.length >= minimum && value.length <= maximum && !/[\u0000\r\n]/.test(value);
}

function validBase64URLBlob(value: unknown, minimum: number, maximum: number): value is string {
  return typeof value === "string" && value.length >= minimum && value.length <= maximum && /^[A-Za-z0-9_-]+$/.test(value);
}

function validRFC3339(value: string): boolean {
  return /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/.test(value) && Number.isFinite(Date.parse(value));
}

function exactKeys(value: Record<string, unknown>, expected: readonly string[]): boolean {
  const keys = Object.keys(value);
  return keys.length === expected.length && expected.every((key) => Object.prototype.hasOwnProperty.call(value, key));
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function invalidResponse(): never {
  throw new ApiFailure(502, "invalid_response");
}
