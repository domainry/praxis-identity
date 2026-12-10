import { identityAudience, type PraxisIdentityHost } from "./contracts";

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

export class ApiFailure extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
  ) {
    super(code);
    this.name = "ApiFailure";
  }
}

const basePath = "/praxis/management/service-workload-keys";
const identifier = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/;
const authorizationRevision = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,255}$/;
const capabilitySegment = /^[a-z][a-z0-9_.:-]{0,127}$/;
const publicKeyThumbprint = /^[A-Za-z0-9_-]{43}$/;

export class WorkloadKeyClient {
  constructor(private readonly host: PraxisIdentityHost) {}

  async list(cursor?: string): Promise<WorkloadKeyPage> {
    const query = new URLSearchParams({ limit: "50" });
    if (cursor) query.set("after", cursor);
    const response = await this.host.request({
      audience: identityAudience,
      path: `${basePath}?${query.toString()}`,
      init: { method: "GET", headers: { Accept: "application/json" } },
    });
    return parsePage(await responseJSON(response));
  }

  async rotate(input: RotateWorkloadKeyInput): Promise<WorkloadKey> {
    const response = await this.host.request({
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
  }

  async revoke(input: RevokeWorkloadKeyInput): Promise<void> {
    const response = await this.host.request({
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
  }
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

export async function responseJSON(response: Response, limit = 64 * 1024): Promise<unknown> {
  if (!response.ok) throw await failureFrom(response);
  const type = response.headers.get("Content-Type")?.split(";", 1)[0]?.trim().toLowerCase();
  if (type !== "application/json") throw new ApiFailure(502, "invalid_response");
  const text = await readLimitedText(response, limit);
  try {
    return JSON.parse(text) as unknown;
  } catch {
    throw new ApiFailure(502, "invalid_response");
  }
}

export async function responseNoContent(response: Response): Promise<void> {
  if (!response.ok) throw await failureFrom(response);
  if (response.status !== 204) throw new ApiFailure(502, "invalid_response");
  const text = await readLimitedText(response, 1);
  if (text !== "") throw new ApiFailure(502, "invalid_response");
}

async function failureFrom(response: Response): Promise<ApiFailure> {
  let code = "request_failed";
  try {
    const type = response.headers.get("Content-Type")?.split(";", 1)[0]?.trim().toLowerCase();
    if (type === "application/json") {
      const value = JSON.parse(await readLimitedText(response, 8 * 1024)) as unknown;
      if (isRecord(value) && validBoundedString(value.code, 1, 128)) code = value.code;
    }
  } catch {
    // A malformed dependency response is intentionally collapsed to a stable local code.
  }
  return new ApiFailure(response.status, code);
}

async function readLimitedText(response: Response, limit: number): Promise<string> {
  const declaredLength = Number(response.headers.get("Content-Length"));
  if (Number.isFinite(declaredLength) && declaredLength > limit) throw new ApiFailure(502, "response_too_large");
  if (!response.body) return "";
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let length = 0;
  let result = "";
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    length += value.byteLength;
    if (length > limit) {
      await reader.cancel();
      throw new ApiFailure(502, "response_too_large");
    }
    result += decoder.decode(value, { stream: true });
  }
  return result + decoder.decode();
}

export function parsePage(value: unknown): WorkloadKeyPage {
  if (!isRecord(value) || !(exactKeys(value, ["items"]) || exactKeys(value, ["items", "next_cursor"])) ||
      !Array.isArray(value.items) || value.items.length > 50) invalidResponse();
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
