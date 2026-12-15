import { identityAudience, type PraxisIdentityHost } from "./contracts";
import { ApiFailure, responseJSON } from "./project-client-transport";

export const resourceDelegationPermissions = {
  read: "praxis_resource_delegation.read",
  create: "praxis_resource_delegation.create",
  revoke: "praxis_resource_delegation.revoke",
} as const;

export const resourceDelegationPurposes = [
  "agent_execution",
  "automation_execution",
  "integration_execution",
] as const;

export type ResourceDelegationPurpose = (typeof resourceDelegationPurposes)[number];

export interface ResourceDelegation {
  delegationId: string;
  actorApplicationKey: string;
  workspaceId: string;
  audience: "praxis-control";
  resource: "runtime_workspace";
  action: "operate";
  purpose: ResourceDelegationPurpose;
  status: "active" | "revoked";
  revision: number;
  expiresAtMillis: number;
  createdAtMillis: number;
  updatedAtMillis: number;
}

export interface ResourceDelegationPage {
  items: ResourceDelegation[];
  nextCursor?: string;
}

export interface CreateResourceDelegationInput {
  actorApplicationKey: string;
  workspaceId: string;
  purpose: ResourceDelegationPurpose;
  expiresAtMillis: number;
  reason: string;
}

export interface RevokeResourceDelegationInput {
  delegationId: string;
  expectedRevision: number;
  reason: string;
}

const basePath = "/api/identity-management/v1/resource-delegations";
const identifier = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/;
const cursor = /^[A-Za-z0-9_-]{1,512}$/;
const challengeState = /^[A-Za-z0-9._:-]{16,2048}$/;
const verificationCode = /^[0-9]{6}$/;

export interface DelegationChallenge { state: string; expiresAt: number }
export interface DelegationAttempt { idempotencyKey: string; state: string; code: string }

export function resourceDelegationClient(host: PraxisIdentityHost) {
  async function begin(path: string, body: object, key: string, revision?: number): Promise<DelegationChallenge> {
    const response = await host.request({ audience: identityAudience, path: `${path}/challenge`, init: {
      method: "POST", headers: mutationHeaders(key, revision), body: JSON.stringify(body),
    } });
    const value = await responseJSON(response);
    if (!isRecord(value) || !exactKeys(value, ["state", "expires_at_ms"]) || typeof value.state !== "string" ||
        !challengeState.test(value.state) || !validMillis(value.expires_at_ms) || value.expires_at_ms <= Date.now()) invalidResponse();
    return { state: value.state, expiresAt: value.expires_at_ms };
  }
  return {
    async list(after?: string, limit = 50): Promise<ResourceDelegationPage> {
      if (after !== undefined && !cursor.test(after)) throw new ApiFailure(400, "invalid_request");
      if (!Number.isSafeInteger(limit) || limit < 1 || limit > 100) throw new ApiFailure(400, "invalid_request");
      const query = new URLSearchParams({ limit: String(limit) });
      if (after) query.set("after", after);
      const response = await host.request({
        audience: identityAudience,
        path: `${basePath}?${query.toString()}`,
        init: { method: "GET", headers: { Accept: "application/json" } },
      });
      return parseResourceDelegationPage(await responseJSON(response));
    },

    async beginCreate(input: CreateResourceDelegationInput, key: string): Promise<DelegationChallenge> {
      validateCreateInput(input);
      return begin(basePath, createBody(input), key);
    },

    async create(input: CreateResourceDelegationInput, attempt: DelegationAttempt): Promise<ResourceDelegation> {
      validateCreateInput(input);
      const response = await host.request({
        audience: identityAudience,
        path: basePath,
        init: {
          method: "POST",
          headers: mutationHeaders(attempt.idempotencyKey),
          body: JSON.stringify({ ...createBody(input), ...verification(attempt) }),
        },
      });
      const delegation = parseResourceDelegation(await responseJSON(response));
      if (delegation.revision !== responseRevision(response) || delegation.status !== "active") invalidResponse();
      return delegation;
    },

    async beginRevoke(input: RevokeResourceDelegationInput, key: string): Promise<DelegationChallenge> {
      return begin(revokePath(input), revokeBody(input), key, input.expectedRevision);
    },

    async revoke(input: RevokeResourceDelegationInput, attempt: DelegationAttempt): Promise<ResourceDelegation> {
      const response = await host.request({
        audience: identityAudience,
        path: revokePath(input),
        init: {
          method: "POST",
          headers: mutationHeaders(attempt.idempotencyKey, input.expectedRevision),
          body: JSON.stringify({ ...revokeBody(input), ...verification(attempt) }),
        },
      });
      const delegation = parseResourceDelegation(await responseJSON(response));
      if (delegation.delegationId !== input.delegationId || delegation.status !== "revoked" ||
          delegation.revision !== responseRevision(response) || delegation.revision !== input.expectedRevision + 1) invalidResponse();
      return delegation;
    },
  };
}

export type ResourceDelegationProjectClient = ReturnType<typeof resourceDelegationClient>;

export function parseResourceDelegationPage(value: unknown): ResourceDelegationPage {
  if (!isRecord(value) || !(exactKeys(value, ["items"]) || exactKeys(value, ["items", "next_cursor"])) ||
      !Array.isArray(value.items) || value.items.length > 100 ||
      (value.next_cursor !== undefined && (typeof value.next_cursor !== "string" || !cursor.test(value.next_cursor)))) invalidResponse();
  return {
    items: value.items.map(parseResourceDelegation),
    ...(value.next_cursor === undefined ? {} : { nextCursor: value.next_cursor }),
  };
}

export function parseResourceDelegation(value: unknown): ResourceDelegation {
  if (!isRecord(value) || !exactKeys(value, [
    "delegation_id", "actor_application_key", "workspace_id", "audience", "resource", "action", "purpose",
    "status", "revision", "expires_at_ms", "created_at_ms", "updated_at_ms",
  ]) || !validIdentifier(value.delegation_id) || !validIdentifier(value.actor_application_key) ||
      !validIdentifier(value.workspace_id) || value.audience !== "praxis-control" || value.resource !== "runtime_workspace" ||
      value.action !== "operate" || !resourceDelegationPurposes.includes(value.purpose as ResourceDelegationPurpose) ||
      (value.status !== "active" && value.status !== "revoked") || !positiveInteger(value.revision) ||
      !validMillis(value.expires_at_ms) || !validMillis(value.created_at_ms) || !validMillis(value.updated_at_ms) ||
      value.updated_at_ms < value.created_at_ms || value.expires_at_ms < value.created_at_ms + 5 * 60 * 1000 ||
      value.expires_at_ms > value.created_at_ms + 90 * 24 * 60 * 60 * 1000) invalidResponse();
  return {
    delegationId: value.delegation_id,
    actorApplicationKey: value.actor_application_key,
    workspaceId: value.workspace_id,
    audience: value.audience,
    resource: value.resource,
    action: value.action,
    purpose: value.purpose as ResourceDelegationPurpose,
    status: value.status,
    revision: value.revision,
    expiresAtMillis: value.expires_at_ms,
    createdAtMillis: value.created_at_ms,
    updatedAtMillis: value.updated_at_ms,
  };
}

function validateCreateInput(input: CreateResourceDelegationInput): void {
  const now = Date.now();
  if (!identifier.test(input.actorApplicationKey) || !identifier.test(input.workspaceId) ||
      !resourceDelegationPurposes.includes(input.purpose) || !validMillis(input.expiresAtMillis) ||
      input.expiresAtMillis < now + 5 * 60 * 1000 || input.expiresAtMillis > now + 90 * 24 * 60 * 60 * 1000 ||
      !validReason(input.reason)) throw new ApiFailure(400, "invalid_request");
}

function createBody(input: CreateResourceDelegationInput) {
  return { actor_application_key: input.actorApplicationKey, workspace_id: input.workspaceId, purpose: input.purpose,
    expires_at_ms: input.expiresAtMillis, reason: input.reason, confirmation: "confirmed" };
}

function revokeBody(input: RevokeResourceDelegationInput) { return { reason: input.reason, confirmation: "confirmed" }; }

function revokePath(input: RevokeResourceDelegationInput): string {
  if (!identifier.test(input.delegationId) || !positiveInteger(input.expectedRevision) || !validReason(input.reason)) throw new ApiFailure(400, "invalid_request");
  return `${basePath}/${encodeURIComponent(input.delegationId)}/revoke`;
}

function verification(attempt: DelegationAttempt) {
  if (!challengeState.test(attempt.state) || !verificationCode.test(attempt.code)) throw new ApiFailure(400, "invalid_request");
  return { challenge_state: attempt.state, verification_code: attempt.code };
}

function mutationHeaders(key: string, expectedRevision?: number): HeadersInit {
  if (!identifier.test(key) || key.length < 8) throw new ApiFailure(400, "invalid_request");
  return {
    Accept: "application/json",
    "Content-Type": "application/json",
    "Idempotency-Key": key,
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

function validReason(value: unknown): value is string {
  return typeof value === "string" && value === value.trim() && value.length >= 3 && value.length <= 512 &&
    !/[\u0000-\u001f\u007f<>]/.test(value);
}
function validIdentifier(value: unknown): value is string { return typeof value === "string" && identifier.test(value); }
function validMillis(value: unknown): value is number { return typeof value === "number" && Number.isSafeInteger(value) && value > 0; }
function positiveInteger(value: unknown): value is number { return typeof value === "number" && Number.isSafeInteger(value) && value > 0; }
function exactKeys(value: Record<string, unknown>, expected: readonly string[]): boolean {
  const keys = Object.keys(value);
  return keys.length === expected.length && expected.every((key) => Object.prototype.hasOwnProperty.call(value, key));
}
function isRecord(value: unknown): value is Record<string, unknown> { return typeof value === "object" && value !== null && !Array.isArray(value); }
function invalidResponse(): never { throw new ApiFailure(502, "invalid_response"); }
