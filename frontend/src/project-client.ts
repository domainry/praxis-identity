import { identityAudience, type PraxisIdentityHost } from "./contracts";
import { ApiFailure, responseJSON } from "./project-client-transport";

export { ApiFailure, responseJSON, responseNoContent } from "./project-client-transport";

export const workloadKeyPermissions = {
  read: "praxis_service_workload_key.read",
  create: "praxis_service_workload_key.create",
  revoke: "praxis_service_workload_key.revoke",
} as const;

export interface WorkloadPermission {
  audience: string;
  grant: { resource: string; action: string };
}

export interface WorkloadKey {
  applicationKey: string;
  subjectId: string;
  keyId: string;
  publicKeyThumbprint: string;
  authorizationRevision: string;
  permissions: WorkloadPermission[];
  status: "active" | "revoked";
  revision: number;
  expiresAtMillis?: number;
  createdAtMillis: number;
  updatedAtMillis: number;
}

export interface WorkloadKeyPage {
  items: WorkloadKey[];
  nextCursor?: string;
}

export interface RotateWorkloadKeyInput {
  applicationKey: string;
  sourceKeyId: string;
  keyId: string;
  publicKey: string;
  expiresAtMillis?: number;
  reason: string;
  idempotencyKey: string;
}

export interface RevokeWorkloadKeyInput {
  applicationKey: string;
  keyId: string;
  reason: string;
  idempotencyKey: string;
  expectedRevision: number;
}

const basePath = "/api/identity-management/v1/service-workload-keys";
const identifier = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/;
const authorizationRevision = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,255}$/;
const capabilitySegment = /^[a-z][a-z0-9_.:-]{0,127}$/;
const publicKeyThumbprint = /^[A-Za-z0-9_-]{43}$/;

export function workloadKeyClient(host: PraxisIdentityHost) {
  return {
  async list(cursor?: string, limit = 50, subjectId?: string): Promise<WorkloadKeyPage> {
    if (!Number.isSafeInteger(limit) || limit < 1 || limit > 100) throw new ApiFailure(400, "invalid_request");
    const query = new URLSearchParams({ limit: String(limit) });
    if (cursor) query.set("after", cursor);
    if (subjectId !== undefined) {
      if (!identifier.test(subjectId)) throw new ApiFailure(400, "invalid_request");
      query.set("subject_id", subjectId);
    }
    const response = await host.request({
      audience: identityAudience,
      path: `${basePath}?${query.toString()}`,
      init: { method: "GET", headers: { Accept: "application/json" } },
    });
    return parsePage(await responseJSON(response));
  },

  async rotate(input: RotateWorkloadKeyInput): Promise<WorkloadKey> {
    const response = await host.request({
      audience: identityAudience,
      path: basePath,
      init: {
        method: "POST",
        headers: mutationHeaders(input.idempotencyKey),
        body: JSON.stringify({
          application_key: input.applicationKey,
          source_key_id: input.sourceKeyId,
          key_id: input.keyId,
          public_key: input.publicKey,
          ...(input.expiresAtMillis === undefined ? {} : { expires_at_ms: input.expiresAtMillis }),
          reason: input.reason,
          confirmation: "confirmed",
        }),
      },
    });
    const value = await responseJSON(response);
    const revision = responseRevision(response);
    const key = parseWorkloadKey(value);
    if (key.revision !== revision) invalidResponse();
    return key;
  },

  async revoke(input: RevokeWorkloadKeyInput): Promise<void> {
    const response = await host.request({
      audience: identityAudience,
      path: `${basePath}/${encodeURIComponent(input.applicationKey)}/${encodeURIComponent(input.keyId)}/revoke`,
      init: {
        method: "POST",
        headers: mutationHeaders(input.idempotencyKey, input.expectedRevision),
        body: JSON.stringify({ reason: input.reason, confirmation: "confirmed" }),
      },
    });
    const value = await responseJSON(response);
    const revision = responseRevision(response);
    if (!isRecord(value) || !exactKeys(value, ["application_key", "key_id", "status", "revision", "updated_at_ms"]) ||
        value.application_key !== input.applicationKey || value.key_id !== input.keyId || value.status !== "revoked" ||
        !positiveInteger(value.revision) || value.revision !== revision || !validMillis(value.updated_at_ms)) invalidResponse();
  },
  };
}

export type WorkloadKeyProjectClient = ReturnType<typeof workloadKeyClient>;

export interface AccountSecurityStatus {
  enabled: boolean;
}

export interface AccountSecurityEnrollment extends AccountSecurityStatus {
  enabled: false;
  state: string;
  setupKey: string;
  expiresAt: string;
}

const accountSecurityPath = "/api/identity-management/v1/account-security/totp";
const accountSecurityState = /^[A-Za-z0-9_-]{16,512}$/;
const accountSecurityCode = /^[0-9]{6}$/;
const accountSecuritySetupKey = /^[A-Z2-7]{32}$/;

export function accountSecurityClient(host: PraxisIdentityHost) {
  return {
    async status(): Promise<AccountSecurityStatus> {
      return parseAccountSecurityResult("status", await accountSecurityRequest(host, { operation: "status" }));
    },

    async enroll(currentPassword: string): Promise<AccountSecurityEnrollment> {
      if (!validAccountSecurityPassword(currentPassword)) throw new ApiFailure(400, "invalid_request");
      return parseAccountSecurityResult("enroll", await accountSecurityRequest(host, { operation: "enroll", current_password: currentPassword })) as AccountSecurityEnrollment;
    },

    async confirm(state: string, code: string): Promise<AccountSecurityStatus> {
      if (!accountSecurityState.test(state) || !accountSecurityCode.test(code)) throw new ApiFailure(400, "invalid_request");
      return parseAccountSecurityResult("confirm", await accountSecurityRequest(host, { operation: "confirm", state, code }));
    },

    async disable(currentPassword: string, code: string): Promise<AccountSecurityStatus> {
      if (!validAccountSecurityPassword(currentPassword) || !accountSecurityCode.test(code)) throw new ApiFailure(400, "invalid_request");
      return parseAccountSecurityResult("disable", await accountSecurityRequest(host, { operation: "disable", current_password: currentPassword, code }));
    },
  };
}

async function accountSecurityRequest(host: PraxisIdentityHost, body: Record<string, string>): Promise<unknown> {
  const response = await host.request({
    audience: identityAudience,
    path: accountSecurityPath,
    init: {
      method: "POST",
      headers: { Accept: "application/json", "Content-Type": "application/json" },
      body: JSON.stringify(body),
    },
  });
  return responseJSON(response, 8 * 1024);
}

export function parseAccountSecurityResult(operation: "status" | "enroll" | "confirm" | "disable", value: unknown): AccountSecurityStatus | AccountSecurityEnrollment {
  if (!isRecord(value) || typeof value.enabled !== "boolean") invalidResponse();
  if (operation === "enroll") {
    if (!exactKeys(value, ["enabled", "state", "setup_key", "expires_at"]) || value.enabled ||
        typeof value.state !== "string" || !accountSecurityState.test(value.state) ||
        typeof value.setup_key !== "string" || !accountSecuritySetupKey.test(value.setup_key) ||
        typeof value.expires_at !== "string" || !validRFC3339(value.expires_at)) invalidResponse();
    return { enabled: false, state: value.state, setupKey: value.setup_key, expiresAt: value.expires_at };
  }
  if (!exactKeys(value, ["enabled"]) || operation === "confirm" && !value.enabled || operation === "disable" && value.enabled) invalidResponse();
  return { enabled: value.enabled };
}

function validAccountSecurityPassword(value: string): boolean {
  return value.length >= 1 && value.length <= 4_096 && !value.includes("\u0000");
}

function validRFC3339(value: string): boolean {
  return /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/.test(value) && Number.isFinite(Date.parse(value));
}

function mutationHeaders(idempotencyKey: string, expectedRevision?: number): HeadersInit {
  if (expectedRevision !== undefined && !positiveInteger(expectedRevision)) throw new ApiFailure(400, "invalid_request");
  return {
    Accept: "application/json",
    "Content-Type": "application/json",
    "Idempotency-Key": idempotencyKey,
    ...(expectedRevision === undefined ? {} : { "If-Match": `"${expectedRevision}"` }),
  };
}

function responseRevision(response: Response): number {
  const raw = response.headers.get("ETag");
  if (raw === null || !/^"[1-9][0-9]*"$/.test(raw)) invalidResponse();
  const token = raw.slice(1, -1);
  const revision = Number(token);
  if (!positiveInteger(revision) || String(revision) !== token) invalidResponse();
  return revision;
}

export function parsePage(value: unknown): WorkloadKeyPage {
  if (!isRecord(value) || !(exactKeys(value, ["items"]) || exactKeys(value, ["items", "next_cursor"])) ||
      !Array.isArray(value.items) || value.items.length > 100) invalidResponse();
  const nextCursor = value.next_cursor;
  if (nextCursor !== undefined && !validBoundedString(nextCursor, 1, 512)) invalidResponse();
  return { items: value.items.map(parseWorkloadKey), ...(nextCursor === undefined ? {} : { nextCursor }) };
}

export function parseWorkloadKey(value: unknown): WorkloadKey {
  if (!isRecord(value)) invalidResponse();
  const status = value.status;
  const permissions = value.permissions;
  const keys = ["application_key", "subject_id", "key_id", "public_key_thumbprint", "authorization_revision", "permissions", "status", "revision", "created_at_ms", "updated_at_ms", ...(value.expires_at_ms === undefined ? [] : ["expires_at_ms"])];
  if (
    !exactKeys(value, keys) ||
    !validIdentifier(value.application_key) ||
    !validIdentifier(value.subject_id) ||
    !validIdentifier(value.key_id) ||
    typeof value.public_key_thumbprint !== "string" || !publicKeyThumbprint.test(value.public_key_thumbprint) ||
    typeof value.authorization_revision !== "string" || !authorizationRevision.test(value.authorization_revision) ||
    (status !== "active" && status !== "revoked") ||
    !positiveInteger(value.revision) ||
    !Array.isArray(permissions) ||
    permissions.length > 128 ||
    !validMillis(value.created_at_ms) ||
    !validMillis(value.updated_at_ms) ||
    value.updated_at_ms < value.created_at_ms ||
    (value.expires_at_ms !== undefined && !validMillis(value.expires_at_ms))
  ) {
    invalidResponse();
  }
  return {
    applicationKey: value.application_key,
    subjectId: value.subject_id,
    keyId: value.key_id,
    publicKeyThumbprint: value.public_key_thumbprint,
    authorizationRevision: value.authorization_revision,
    permissions: permissions.map(parsePermission),
    status,
    revision: value.revision,
    createdAtMillis: value.created_at_ms,
    updatedAtMillis: value.updated_at_ms,
    ...(value.expires_at_ms === undefined ? {} : { expiresAtMillis: value.expires_at_ms }),
  };
}

function parsePermission(value: unknown): WorkloadPermission {
  if (
    !isRecord(value) ||
    !exactKeys(value, ["audience", "grant"]) ||
    !validIdentifier(value.audience) ||
    !isRecord(value.grant) ||
    !exactKeys(value.grant, ["resource", "action"]) ||
    typeof value.grant.resource !== "string" || !capabilitySegment.test(value.grant.resource) ||
    typeof value.grant.action !== "string" || !capabilitySegment.test(value.grant.action)
  ) {
    invalidResponse();
  }
  return { audience: value.audience, grant: { resource: value.grant.resource, action: value.grant.action } };
}

function validIdentifier(value: unknown): value is string {
  return typeof value === "string" && identifier.test(value);
}

function validBoundedString(value: unknown, minimum: number, maximum: number): value is string {
  return typeof value === "string" && value.length >= minimum && value.length <= maximum && !/[\u0000\r\n]/.test(value);
}

function validMillis(value: unknown): value is number {
  return typeof value === "number" && Number.isSafeInteger(value) && value > 0;
}

function positiveInteger(value: unknown): value is number {
  return typeof value === "number" && Number.isSafeInteger(value) && value > 0;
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

export * from "./project-client-access-policy";
export * from "./project-client-account-security";
export * from "./project-client-members";
export * from "./project-client-organizations";
export * from "./project-client-resource-delegations";
export * from "./project-client-roles";
export * from "./project-client-service-accounts";
export * from "./project-client-sso";
export * from "./project-client-trusted-devices";
