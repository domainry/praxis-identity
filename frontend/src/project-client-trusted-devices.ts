import { identityAudience, type PraxisIdentityHost } from "./contracts";
import { ApiFailure, responseJSON } from "./project-client-transport";

export const trustedDevicePermissions = {
  read: "praxis_trusted_device.read",
  register: "praxis_trusted_device.register",
  revoke: "praxis_trusted_device.revoke",
} as const;

export interface TrustedDevice {
  deviceId: string;
  platform: string;
  keyFingerprint: string;
  status: "trusted" | "revoked";
  authorizationRevision: string;
  createdAtMillis: number;
  trustedAtMillis: number;
  revokedAtMillis?: number;
  version: number;
}

export interface RegisterTrustedDeviceInput {
  platform: string;
  publicKey: string;
  assuranceReceipt: string;
}

export interface RevokeTrustedDeviceInput {
  deviceId: string;
  expectedVersion: number;
  assuranceReceipt: string;
}

const basePath = "/api/identity-management/v1/trusted-devices";
const identifier = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,190}$/;
const fingerprint = /^[A-Za-z0-9_-]{42}[AEIMQUYcgkosw048]$/;
const publicKey = /^[A-Za-z0-9_-]{43}$/;

export function trustedDeviceClient(host: PraxisIdentityHost) {
  return {
    async list(): Promise<TrustedDevice[]> {
      const response = await host.request({
        audience: identityAudience,
        path: basePath,
        init: { method: "GET", headers: { Accept: "application/json" } },
      });
      const value = await responseJSON(response);
      if (!isRecord(value) || !exactKeys(value, ["items"]) || !Array.isArray(value.items) || value.items.length > 256) invalidResponse();
      return value.items.map(parseTrustedDevice);
    },

    async register(input: RegisterTrustedDeviceInput): Promise<TrustedDevice> {
      if (!validPlatform(input.platform) || !publicKey.test(input.publicKey) || !validSecret(input.assuranceReceipt)) {
        throw new ApiFailure(400, "invalid_request");
      }
      const response = await host.request({
        audience: identityAudience,
        path: basePath,
        init: {
          method: "POST",
          headers: mutationHeaders(),
          body: JSON.stringify({
            platform: input.platform,
            public_key: input.publicKey,
            assurance_receipt: input.assuranceReceipt,
            confirmation: "confirmed",
          }),
        },
      });
      const device = parseTrustedDevice(await responseJSON(response));
      if (device.version !== responseVersion(response) || device.status !== "trusted") invalidResponse();
      return device;
    },

    async revoke(input: RevokeTrustedDeviceInput): Promise<TrustedDevice> {
      if (!identifier.test(input.deviceId) || !positiveInteger(input.expectedVersion) || !validSecret(input.assuranceReceipt)) {
        throw new ApiFailure(400, "invalid_request");
      }
      const response = await host.request({
        audience: identityAudience,
        path: `${basePath}/${encodeURIComponent(input.deviceId)}/revoke`,
        init: {
          method: "POST",
          headers: mutationHeaders(input.expectedVersion),
          body: JSON.stringify({ assurance_receipt: input.assuranceReceipt, confirmation: "confirmed" }),
        },
      });
      const device = parseTrustedDevice(await responseJSON(response));
      if (device.deviceId !== input.deviceId || device.version !== responseVersion(response) || device.status !== "revoked") invalidResponse();
      return device;
    },
  };
}

export type TrustedDeviceProjectClient = ReturnType<typeof trustedDeviceClient>;

export function parseTrustedDevice(value: unknown): TrustedDevice {
  if (!isRecord(value)) invalidResponse();
  const expected = ["device_id", "platform", "key_fingerprint", "status", "authorization_revision", "created_at_ms", "trusted_at_ms", "version",
    ...(value.revoked_at_ms === undefined ? [] : ["revoked_at_ms"])];
  if (!exactKeys(value, expected) || typeof value.device_id !== "string" || !identifier.test(value.device_id) ||
      !validPlatform(value.platform) || typeof value.key_fingerprint !== "string" || !fingerprint.test(value.key_fingerprint) ||
      (value.status !== "trusted" && value.status !== "revoked") || typeof value.authorization_revision !== "string" || !identifier.test(value.authorization_revision) ||
      !validMillis(value.created_at_ms) || !validMillis(value.trusted_at_ms) || value.trusted_at_ms < value.created_at_ms ||
      !positiveInteger(value.version) || (value.revoked_at_ms !== undefined && (!validMillis(value.revoked_at_ms) || value.revoked_at_ms < value.trusted_at_ms)) ||
      (value.status === "trusted" && value.revoked_at_ms !== undefined) || (value.status === "revoked" && value.revoked_at_ms === undefined)) invalidResponse();
  return {
    deviceId: value.device_id,
    platform: value.platform,
    keyFingerprint: value.key_fingerprint,
    status: value.status,
    authorizationRevision: value.authorization_revision,
    createdAtMillis: value.created_at_ms,
    trustedAtMillis: value.trusted_at_ms,
    ...(value.revoked_at_ms === undefined ? {} : { revokedAtMillis: value.revoked_at_ms }),
    version: value.version,
  };
}

function mutationHeaders(expectedVersion?: number): HeadersInit {
  return {
    Accept: "application/json",
    "Content-Type": "application/json",
    "Idempotency-Key": crypto.randomUUID(),
    ...(expectedVersion === undefined ? {} : { "If-Match": `"${expectedVersion}"` }),
  };
}

function responseVersion(response: Response): number {
  const raw = response.headers.get("ETag");
  if (raw === null || !/^"[1-9][0-9]*"$/.test(raw)) invalidResponse();
  const token = raw.slice(1, -1);
  const version = Number(token);
  if (!positiveInteger(version) || String(version) !== token) invalidResponse();
  return version;
}

function validPlatform(value: unknown): value is string {
  return typeof value === "string" && value === value.trim() && value.length >= 2 && value.length <= 64 && !/[\u0000\r\n<>]/.test(value);
}
function validSecret(value: unknown): value is string { return typeof value === "string" && value.length >= 1 && value.length <= 8 * 1024; }
function validMillis(value: unknown): value is number { return typeof value === "number" && Number.isSafeInteger(value) && value > 0; }
function positiveInteger(value: unknown): value is number { return typeof value === "number" && Number.isSafeInteger(value) && value > 0; }
function exactKeys(value: Record<string, unknown>, expected: readonly string[]): boolean {
  const keys = Object.keys(value);
  return keys.length === expected.length && expected.every((key) => Object.prototype.hasOwnProperty.call(value, key));
}
function isRecord(value: unknown): value is Record<string, unknown> { return typeof value === "object" && value !== null && !Array.isArray(value); }
function invalidResponse(): never { throw new ApiFailure(502, "invalid_response"); }
