import { ApiFailure, responseJSON } from "./project-client-transport";
import { identityAudience, type PraxisIdentityHost } from "./contracts";

export const accessPolicyPermissions = {
  reports: "identity.access.reports",
  reviews: "identity.access_reviews.list",
  create: "identity.access_reviews.create",
  decide: "identity.access_review_items.decide",
} as const;

export type AccessReviewDecision = "keep" | "revoke" | "reduce_scope" | "set_expiry";
export type AccessReviewStatus = "open" | "completed";

export interface AccessAssignmentSummary {
  userId: string;
  roleId: string;
  status?: string;
  validUntil?: number;
  expiresAt?: number;
}

export interface AccessGovernanceReport {
  orphanPermissions: string[];
  rolesWithoutMembers: string[];
  expiredEntitlements: AccessAssignmentSummary[];
  unboundAssignments: AccessAssignmentSummary[];
  authorizationDrift: string[];
}

export interface AccessReviewPermissionState {
  permissionKey: string;
  state: string;
  definitionStatus?: string;
  enabled: boolean;
  sourceOwner?: string;
}

export interface AccessReviewItem {
  reviewItemId: string;
  reviewId: string;
  userId: string;
  roleId: string;
  roleKey: string;
  riskLevel: "normal" | "elevated" | "privileged";
  priority: "low" | "medium" | "high" | "critical";
  priorityReasons: string[];
  permissionStates: AccessReviewPermissionState[];
  lastUsedAt?: number;
  status: "pending" | "completed";
  decision?: AccessReviewDecision;
  replacementRoleId?: string;
  expiresAt?: number;
  reason?: string;
  decidedAt?: number;
  version: number;
}

export interface AccessReview {
  reviewId: string;
  periodStart: number;
  periodEnd: number;
  dueAt: number;
  status: AccessReviewStatus;
  createdAt: number;
  updatedAt: number;
  items: AccessReviewItem[];
}

export interface CreateAccessReviewInput {
  periodStart: number;
  periodEnd: number;
  dueAt: number;
}

export interface DecideAccessReviewInput {
  decision: AccessReviewDecision;
  reason: string;
  expectedVersion: number;
  replacementRoleId?: string;
  expiresAt?: number;
}

type DecisionAttempt = {
  idempotencyKey: string;
  verification?: { state: string; code: string };
};

export interface AccessReviewChallenge {
  state: string;
  maskedDestination?: string;
  expiresAt: number;
}

const basePath = "/api/identity-management/v1/access-policy";
const identifier = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/;
const verificationCode = /^[0-9]{6}$/;

export function newAccessReviewDecisionKey(): string {
  return `praxis-identity_access-review_${crypto.randomUUID()}`;
}

export type AccessPolicyClient = ReturnType<typeof accessPolicyClient>;

export function accessPolicyClient(host: PraxisIdentityHost) {
  const request = (path: string, init: RequestInit) => host.request({ audience: identityAudience, path, init });
  return {
  async report(signal?: AbortSignal): Promise<AccessGovernanceReport> {
    const response = await request(`${basePath}/report`, { method: "GET", headers: { Accept: "application/json" }, signal });
    return parseReport(await responseJSON(response, 2 * 1024 * 1024));
  },

  async reviews(status: "all" | AccessReviewStatus, signal?: AbortSignal): Promise<{ items: AccessReview[]; total: number }> {
    const query = status === "all" ? "" : `?${new URLSearchParams({ status }).toString()}`;
    const response = await request(`${basePath}/reviews${query}`, { method: "GET", headers: { Accept: "application/json" }, signal });
    const value = await responseJSON(response, 2 * 1024 * 1024);
    if (!isRecord(value) || !exactKeys(value, ["items", "total"]) || !Array.isArray(value.items) || value.items.length > 1_000 || value.total !== value.items.length) invalidResponse();
    return { items: value.items.map(parseReview), total: value.total as number };
  },

  async create(input: CreateAccessReviewInput): Promise<AccessReview> {
    if (!validMillis(input.periodStart) || !validMillis(input.periodEnd) || !validMillis(input.dueAt) || input.periodStart >= input.periodEnd || input.dueAt < input.periodEnd) throw new ApiFailure(400, "invalid_request");
    const response = await request(`${basePath}/reviews`, {
      method: "POST",
      headers: mutationHeaders(),
      body: JSON.stringify({ period_start: toRFC3339(input.periodStart), period_end: toRFC3339(input.periodEnd), due_at: toRFC3339(input.dueAt) }),
    });
    return parseReview(await responseJSON(response, 2 * 1024 * 1024));
  },

  async beginDecision(itemId: string, input: DecideAccessReviewInput, idempotencyKey: string): Promise<AccessReviewChallenge> {
    if (!identifier.test(itemId) || !validDecisionInput(input) || !identifier.test(idempotencyKey) || input.decision === "keep") {
      throw new ApiFailure(400, "invalid_request");
    }
    const response = await request(`${basePath}/review-items/${encodeURIComponent(itemId)}/decision/challenge`, {
      method: "POST",
      headers: mutationHeaders(true, idempotencyKey),
      body: JSON.stringify(decisionBody(input)),
    });
    const value = await responseJSON(response, 8 * 1024);
    if (!isRecord(value) || !exactKeys(value, value.masked_destination === undefined ? ["state", "expires_at"] : ["state", "expires_at", "masked_destination"]) ||
        !validChallengeState(value.state) || typeof value.expires_at !== "number" || !validMillis(value.expires_at) || value.expires_at <= Date.now()) invalidResponse();
    return {
      state: value.state,
      expiresAt: value.expires_at,
      ...(value.masked_destination === undefined ? {} : { maskedDestination: boundedText(value.masked_destination, 1, 256) }),
    };
  },

  async decide(itemId: string, input: DecideAccessReviewInput, attempt: DecisionAttempt): Promise<{ item: AccessReviewItem; replayed: boolean }> {
    const destructive = input.decision !== "keep";
    const verification = attempt.verification;
    if (!identifier.test(itemId) || !validDecisionInput(input) || !identifier.test(attempt.idempotencyKey) ||
        (destructive ? !verification || !validChallengeState(verification.state) || !verificationCode.test(verification.code) : verification !== undefined)) {
      throw new ApiFailure(400, "invalid_request");
    }
    const response = await request(`${basePath}/review-items/${encodeURIComponent(itemId)}/decision`, {
      method: "POST",
      headers: mutationHeaders(destructive, attempt.idempotencyKey),
      body: JSON.stringify({ ...decisionBody(input), ...(verification ? { challenge_state: verification.state, verification_code: verification.code } : {}) }),
    });
    const value = await responseJSON(response, 512 * 1024);
    if (!isRecord(value) || !exactKeys(value, ["item", "replayed"]) || typeof value.replayed !== "boolean") invalidResponse();
    return { item: parseReviewItem(value.item), replayed: value.replayed };
  },
  };
}

function decisionBody(input: DecideAccessReviewInput) {
  return {
    decision: input.decision,
    reason: input.reason.trim(),
    expected_version: input.expectedVersion,
    ...(input.decision === "reduce_scope" ? { replacement_role_id: input.replacementRoleId?.trim() ?? "" } : {}),
    ...(input.decision === "set_expiry" && input.expiresAt !== undefined ? { expires_at: toRFC3339(input.expiresAt) } : {}),
  };
}

function validChallengeState(value: unknown): value is string {
  return typeof value === "string" && value.length >= 16 && value.length <= 2048 && !/[\s\u0000<>]/.test(value);
}

function mutationHeaders(confirmed = false, idempotencyKey = newAccessReviewDecisionKey()): Headers {
  return new Headers({
    Accept: "application/json",
    "Content-Type": "application/json",
    "Idempotency-Key": idempotencyKey,
    ...(confirmed ? { "X-Operation-Confirmation": "confirmed" } : {}),
  });
}

export function parseReport(value: unknown): AccessGovernanceReport {
  if (!isRecord(value) || !exactKeys(value, ["orphan_permissions", "roles_without_members", "expired_entitlements", "unbound_assignments", "authorization_drift"]) ||
      !stringArray(value.orphan_permissions, 10_000) || !stringArray(value.roles_without_members, 10_000) || !stringArray(value.authorization_drift, 10_000) ||
      !Array.isArray(value.expired_entitlements) || value.expired_entitlements.length > 10_000 || !Array.isArray(value.unbound_assignments) || value.unbound_assignments.length > 10_000) invalidResponse();
  return {
    orphanPermissions: value.orphan_permissions,
    rolesWithoutMembers: value.roles_without_members,
    expiredEntitlements: value.expired_entitlements.map(parseAssignment),
    unboundAssignments: value.unbound_assignments.map(parseAssignment),
    authorizationDrift: value.authorization_drift,
  };
}

export function parseReview(value: unknown): AccessReview {
  const allowed = ["review_id", "period_start", "period_end", "due_at", "status", "created_at", "updated_at", "items"];
  if (!isRecord(value) || !exactKeys(value, allowed) || !identifier.test(String(value.review_id ?? "")) || (value.status !== "open" && value.status !== "completed") ||
      !Array.isArray(value.items) || value.items.length > 50_000) invalidResponse();
  const periodStart = parseInstant(value.period_start);
  const periodEnd = parseInstant(value.period_end);
  const dueAt = parseInstant(value.due_at);
  if (periodStart >= periodEnd || dueAt < periodEnd) invalidResponse();
  return {
    reviewId: value.review_id as string,
    periodStart,
    periodEnd,
    dueAt,
    status: value.status,
    createdAt: parseInstant(value.created_at),
    updatedAt: parseInstant(value.updated_at),
    items: value.items.map(parseReviewItem),
  };
}

export function parseReviewItem(value: unknown): AccessReviewItem {
  const required = ["review_item_id", "review_id", "user_id", "role_id", "role_key", "risk_level", "priority", "status", "version"];
  const optional = ["priority_reasons", "permission_states", "last_used_at", "decision", "replacement_role_id", "expires_at", "reason", "decided_at"];
  if (!isRecord(value) || !required.every((key) => Object.prototype.hasOwnProperty.call(value, key)) || !Object.keys(value).every((key) => required.includes(key) || optional.includes(key)) ||
      !identifier.test(String(value.review_item_id ?? "")) || !identifier.test(String(value.review_id ?? "")) || !identifier.test(String(value.user_id ?? "")) ||
      !identifier.test(String(value.role_id ?? "")) || !identifier.test(String(value.role_key ?? "")) || !["normal", "elevated", "privileged"].includes(String(value.risk_level)) ||
      !["low", "medium", "high", "critical"].includes(String(value.priority)) || !["pending", "completed"].includes(String(value.status)) ||
      !Number.isSafeInteger(value.version) || Number(value.version) < 1 || (value.priority_reasons !== undefined && !stringArray(value.priority_reasons, 64)) ||
      (value.permission_states !== undefined && (!Array.isArray(value.permission_states) || value.permission_states.length > 5_000))) invalidResponse();
  if (value.decision !== undefined && !["keep", "revoke", "reduce_scope", "set_expiry"].includes(String(value.decision))) invalidResponse();
  if (value.status === "pending") {
    if (["decision", "replacement_role_id", "expires_at", "reason", "decided_at"].some((key) => Object.prototype.hasOwnProperty.call(value, key))) invalidResponse();
  } else {
    if (value.decision === undefined || value.reason === undefined || value.decided_at === undefined) invalidResponse();
    if ((value.decision === "keep" || value.decision === "revoke") && (value.replacement_role_id !== undefined || value.expires_at !== undefined)) invalidResponse();
    if (value.decision === "reduce_scope" && (value.replacement_role_id === undefined || value.expires_at !== undefined)) invalidResponse();
    if (value.decision === "set_expiry" && (value.replacement_role_id !== undefined || value.expires_at === undefined)) invalidResponse();
  }
  return {
    reviewItemId: value.review_item_id as string,
    reviewId: value.review_id as string,
    userId: value.user_id as string,
    roleId: value.role_id as string,
    roleKey: value.role_key as string,
    riskLevel: value.risk_level as AccessReviewItem["riskLevel"],
    priority: value.priority as AccessReviewItem["priority"],
    priorityReasons: value.priority_reasons === undefined ? [] : value.priority_reasons as string[],
    permissionStates: value.permission_states === undefined ? [] : value.permission_states.map(parsePermissionState),
    status: value.status as AccessReviewItem["status"],
    version: value.version as number,
    ...(value.last_used_at === undefined ? {} : { lastUsedAt: parseInstant(value.last_used_at) }),
    ...(value.decision === undefined ? {} : { decision: value.decision as AccessReviewDecision }),
    ...(value.replacement_role_id === undefined ? {} : { replacementRoleId: requiredIdentifier(value.replacement_role_id) }),
    ...(value.expires_at === undefined ? {} : { expiresAt: parseInstant(value.expires_at) }),
    ...(value.reason === undefined ? {} : { reason: boundedText(value.reason, 1, 2_000) }),
    ...(value.decided_at === undefined ? {} : { decidedAt: parseInstant(value.decided_at) }),
  };
}

function parsePermissionState(value: unknown): AccessReviewPermissionState {
  const required = ["permission_key", "state", "enabled"];
  const optional = ["definition_status", "source_owner"];
  if (!isRecord(value) || !required.every((key) => Object.prototype.hasOwnProperty.call(value, key)) || !Object.keys(value).every((key) => required.includes(key) || optional.includes(key)) ||
      !identifier.test(String(value.permission_key ?? "")) || typeof value.enabled !== "boolean") invalidResponse();
  return {
    permissionKey: value.permission_key as string,
    state: boundedText(value.state, 1, 64),
    enabled: value.enabled,
    ...(value.definition_status === undefined ? {} : { definitionStatus: boundedText(value.definition_status, 1, 64) }),
    ...(value.source_owner === undefined ? {} : { sourceOwner: boundedText(value.source_owner, 1, 128) }),
  };
}

function parseAssignment(value: unknown): AccessAssignmentSummary {
  const required = ["user_id", "role_id"];
  const optional = ["status", "valid_until", "expires_at"];
  if (!isRecord(value) || !required.every((key) => Object.prototype.hasOwnProperty.call(value, key)) || !Object.keys(value).every((key) => required.includes(key) || optional.includes(key))) invalidResponse();
  return {
    userId: requiredIdentifier(value.user_id),
    roleId: requiredIdentifier(value.role_id),
    ...(value.status === undefined ? {} : { status: boundedText(value.status, 1, 64) }),
    ...(value.valid_until === undefined ? {} : { validUntil: parseInstant(value.valid_until) }),
    ...(value.expires_at === undefined ? {} : { expiresAt: parseInstant(value.expires_at) }),
  };
}

function toRFC3339(value: number): string { return new Date(value).toISOString(); }
function parseInstant(value: unknown): number { if (typeof value !== "string") invalidResponse(); const parsed = Date.parse(value); if (!Number.isFinite(parsed)) invalidResponse(); return parsed; }
function validMillis(value: number): boolean { return Number.isSafeInteger(value) && value >= 0; }
function validReason(value: string): boolean { const trimmed = value.trim(); return trimmed.length >= 3 && trimmed.length <= 2_000 && !/[\u0000\r\n<>]/.test(trimmed); }
function validDecisionInput(input: DecideAccessReviewInput): boolean {
  if (!validReason(input.reason) || !Number.isSafeInteger(input.expectedVersion) || input.expectedVersion < 1) return false;
  switch (input.decision) {
    case "keep":
    case "revoke":
      return input.replacementRoleId === undefined && input.expiresAt === undefined;
    case "reduce_scope":
      return input.expiresAt === undefined && identifier.test(input.replacementRoleId?.trim() ?? "");
    case "set_expiry":
      return input.replacementRoleId === undefined && input.expiresAt !== undefined && validMillis(input.expiresAt) && input.expiresAt > Date.now();
    default:
      return false;
  }
}
function requiredIdentifier(value: unknown): string { if (!identifier.test(String(value ?? ""))) invalidResponse(); return value as string; }
function boundedText(value: unknown, minimum: number, maximum: number): string { if (typeof value !== "string" || value.length < minimum || value.length > maximum || /[\u0000\r\n<>]/.test(value)) invalidResponse(); return value; }
function stringArray(value: unknown, maximum: number): value is string[] { return Array.isArray(value) && value.length <= maximum && value.every((item) => typeof item === "string" && item.length >= 1 && item.length <= 512 && !/[\u0000\r\n<>]/.test(item)); }
function isRecord(value: unknown): value is Record<string, unknown> { return typeof value === "object" && value !== null && !Array.isArray(value); }
function exactKeys(value: Record<string, unknown>, expected: readonly string[]): boolean { const keys = Object.keys(value); return keys.length === expected.length && expected.every((key) => Object.prototype.hasOwnProperty.call(value, key)); }
function invalidResponse(): never { throw new ApiFailure(502, "invalid_response"); }
