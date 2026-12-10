import { ApiFailure, responseJSON, responseNoContent } from "./api";
import { identityAudience, type PraxisIdentityHost } from "./contracts";

export const memberPermissions = {
  search: "identity.users.search",
  get: "identity.users.get",
  create: "identity.users.create",
  invite: "identity.users.invite",
  resendInvitation: "identity.users.invitation_resend",
  disableImpact: "identity.users.disable_impact",
  disable: "identity.users.disable",
  enable: "identity.users.enable",
} as const;

export const memberWorkerTypes = ["employee", "contractor", "partner_staff", "temporary"] as const;

export type MemberWorkerType = typeof memberWorkerTypes[number];
export type MemberStatus = "active" | "disabled";

export interface Member {
  databaseId: number;
  userId: string;
  name: string;
  email: string;
  locale?: string;
  organizationId?: string;
  managerUserId?: string;
  reportingPath: string;
  workerNumber?: string;
  workerType?: MemberWorkerType;
  workStatus?: "pending" | "active" | "suspended" | "terminated";
  status: MemberStatus;
  version: number;
  createdAtMillis: number;
  updatedAtMillis: number;
}

export interface MemberPage {
  items: Member[];
  total: number;
  hasNext: boolean;
  nextCursor?: string;
}

export interface MemberInput {
  name: string;
  email: string;
  organizationId: string;
  workerType: MemberWorkerType;
  workerNumber?: string;
  locale: "en-US" | "zh-CN" | "ja-JP";
}

export interface MemberInvitationResult {
  member: Member;
  deliveryStatus: "sent" | "failed";
  expiresAtMillis?: number;
  deliveryError?: string;
}

export interface MemberProvisioningResult {
  member: Member;
  initialPassword: string;
  mustChangePassword: true;
}

export interface MemberDisableImpact {
  userId: string;
  profileBindingCount: number;
  activeRoleCount: number;
  sessionsWillBeRevoked: boolean;
  businessFactsPreserved: boolean;
}

const basePath = "/praxis/management/members";
const identifier = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/;
const locale = /^[A-Za-z]{2,3}(?:-[A-Za-z0-9]{2,8})*$/;
const memberRequiredKeys = ["id", "user_id", "name", "email", "account_type", "reporting_path", "status", "version", "created_at", "updated_at"] as const;
const memberOptionalKeys = ["given_name", "middle_name", "family_name", "name_prefix", "name_suffix", "native_name", "name_locale", "phone", "locale", "timezone", "org_id", "support_org_id", "manager_user_id", "worker_no", "worker_type", "work_status", "start_date", "end_date"] as const;

export class MemberClient {
  constructor(private readonly host: PraxisIdentityHost) {}

  async list(input: { after?: string; search?: string; status?: MemberStatus } = {}, signal?: AbortSignal): Promise<MemberPage> {
    const query = new URLSearchParams({ limit: "50" });
    if (input.after) query.set("after", input.after);
    if (input.search?.trim()) query.set("search", input.search.trim());
    if (input.status) query.set("status", input.status);
    const response = await this.host.request({
      audience: identityAudience,
      path: `${basePath}?${query.toString()}`,
      init: { method: "GET", headers: { Accept: "application/json" }, signal },
    });
    return parseMemberPage(await responseJSON(response, 512 * 1024));
  }

  async get(userId: string, signal?: AbortSignal): Promise<Member> {
    const response = await this.host.request({
      audience: identityAudience,
      path: memberPath(userId),
      init: { method: "GET", headers: { Accept: "application/json" }, signal },
    });
    return parseMember(await responseJSON(response, 64 * 1024));
  }

  async invite(input: MemberInput): Promise<MemberInvitationResult> {
    const response = await this.host.request({
      audience: identityAudience,
      path: `${basePath}/invitations`,
      init: { method: "POST", headers: mutationHeaders(), body: JSON.stringify(memberPayload(input)) },
    });
    return parseInvitation(await responseJSON(response, 96 * 1024));
  }

  async create(input: MemberInput): Promise<MemberProvisioningResult> {
    const response = await this.host.request({
      audience: identityAudience,
      path: basePath,
      init: { method: "POST", headers: mutationHeaders(), body: JSON.stringify(memberPayload(input)) },
    });
    return parseProvisioning(await responseJSON(response, 96 * 1024));
  }

  async resendInvitation(userId: string): Promise<{ status: "sent"; expiresAtMillis: number }> {
    const response = await this.host.request({
      audience: identityAudience,
      path: `${memberPath(userId)}/invitation`,
      init: { method: "POST", headers: actionHeaders() },
    });
    const value = await responseJSON(response, 16 * 1024);
    if (!isRecord(value) || !exactKeys(value, ["status", "expires_at"]) || value.status !== "sent") invalidResponse();
    return { status: "sent", expiresAtMillis: parseTimestamp(value.expires_at) };
  }

  async disableImpact(userId: string): Promise<MemberDisableImpact> {
    const response = await this.host.request({
      audience: identityAudience,
      path: `${memberPath(userId)}/disable-impact`,
      init: { method: "GET", headers: { Accept: "application/json" } },
    });
    const value = await responseJSON(response, 128 * 1024);
    if (
      !isRecord(value) || !exactKeys(value, ["user_id", "profile_bindings", "active_entitlement_role_ids", "sessions_will_be_revoked", "business_facts_preserved"]) ||
      value.user_id !== userId || !boundedRecordArray(value.profile_bindings, 1_000) || !identifierArray(value.active_entitlement_role_ids, 1_000) ||
      typeof value.sessions_will_be_revoked !== "boolean" || typeof value.business_facts_preserved !== "boolean"
    ) invalidResponse();
    return {
      userId,
      profileBindingCount: value.profile_bindings.length,
      activeRoleCount: value.active_entitlement_role_ids.length,
      sessionsWillBeRevoked: value.sessions_will_be_revoked,
      businessFactsPreserved: value.business_facts_preserved,
    };
  }

  async setStatus(userId: string, status: MemberStatus): Promise<void> {
    const response = await this.host.request({
      audience: identityAudience,
      path: `${memberPath(userId)}/${status === "active" ? "enable" : "disable"}`,
      init: { method: "POST", headers: actionHeaders() },
    });
    await responseNoContent(response);
  }
}

function memberPath(userId: string): string {
  if (!identifier.test(userId)) throw new ApiFailure(400, "invalid_request");
  return `${basePath}/${encodeURIComponent(userId)}`;
}

function memberPayload(input: MemberInput): Record<string, unknown> {
  return {
    user_id: `user_${crypto.randomUUID().replaceAll("-", "")}`,
    name: input.name.trim(),
    email: input.email.trim().toLocaleLowerCase("en-US"),
    account_type: "human",
    locale: input.locale,
    org_id: input.organizationId,
    ...(input.workerNumber?.trim() ? { worker_no: input.workerNumber.trim() } : {}),
    worker_type: input.workerType,
    status: "active",
  };
}

function mutationHeaders(): Headers {
  return new Headers({
    Accept: "application/json",
    "Content-Type": "application/json",
    "Idempotency-Key": `praxis-identity_member_${crypto.randomUUID()}`,
  });
}

function actionHeaders(): Headers {
  return new Headers({ Accept: "application/json", "Idempotency-Key": `praxis-identity_member_action_${crypto.randomUUID()}` });
}

export function parseMemberPage(value: unknown): MemberPage {
  if (!isRecord(value) || !(exactKeys(value, ["items", "page_size", "total", "has_next"]) || exactKeys(value, ["items", "page_size", "total", "has_next", "next_id"])) ||
      !Array.isArray(value.items) || value.items.length > 100 || !boundedInteger(value.page_size, 1, 100) ||
      !nonNegativeInteger(value.total) || value.total < value.items.length || typeof value.has_next !== "boolean") invalidResponse();
  if (value.has_next && !validIdentifier(value.next_id) || !value.has_next && value.next_id !== undefined) invalidResponse();
  return {
    items: value.items.map(parseMember),
    total: value.total,
    hasNext: value.has_next,
    ...(typeof value.next_id === "string" ? { nextCursor: value.next_id } : {}),
  };
}

export function parseMember(value: unknown): Member {
  if (!isRecord(value) || !memberRequiredKeys.every((key) => Object.prototype.hasOwnProperty.call(value, key)) ||
      !Object.keys(value).every((key) => (memberRequiredKeys as readonly string[]).includes(key) || (memberOptionalKeys as readonly string[]).includes(key)) ||
      !positiveInteger(value.id) || !validIdentifier(value.user_id) || !plainText(value.name, 1, 256) ||
      !validEmail(value.email) || value.account_type !== "human" || !plainText(value.reporting_path, 1, 2_048) ||
      (value.status !== "active" && value.status !== "disabled") || !positiveInteger(value.version)
  ) invalidResponse();
  validateOptionalMemberFields(value);
  return {
    databaseId: value.id,
    userId: value.user_id,
    name: value.name,
    email: value.email,
    ...(typeof value.locale === "string" ? { locale: value.locale } : {}),
    ...(typeof value.org_id === "string" ? { organizationId: value.org_id } : {}),
    ...(typeof value.manager_user_id === "string" ? { managerUserId: value.manager_user_id } : {}),
    reportingPath: value.reporting_path,
    ...(typeof value.worker_no === "string" ? { workerNumber: value.worker_no } : {}),
    ...(typeof value.worker_type === "string" ? { workerType: value.worker_type as MemberWorkerType } : {}),
    ...(typeof value.work_status === "string" ? { workStatus: value.work_status as Member["workStatus"] } : {}),
    status: value.status,
    version: value.version,
    createdAtMillis: parseTimestamp(value.created_at),
    updatedAtMillis: parseTimestamp(value.updated_at),
  };
}

function parseProvisioning(value: unknown): MemberProvisioningResult {
  if (!isRecord(value) || !Object.prototype.hasOwnProperty.call(value, "initial_password") || !Object.prototype.hasOwnProperty.call(value, "must_change_password") ||
      typeof value.initial_password !== "string" || value.initial_password.length < 1 || value.initial_password.length > 1_024 || value.initial_password.includes("\u0000") || value.must_change_password !== true) invalidResponse();
  const memberValue = withoutKeys(value, ["initial_password", "must_change_password"]);
  return { member: parseMember(memberValue), initialPassword: value.initial_password, mustChangePassword: true };
}

function parseInvitation(value: unknown): MemberInvitationResult {
  if (!isRecord(value) || !Object.prototype.hasOwnProperty.call(value, "invitation")) invalidResponse();
  const deliveryErrorPresent = Object.prototype.hasOwnProperty.call(value, "delivery_error");
  const memberValue = withoutKeys(value, ["invitation", ...(deliveryErrorPresent ? ["delivery_error"] : [])]);
  if (!isRecord(value.invitation) || !exactKeys(value.invitation, ["status", "expires_at"]) || (value.invitation.status !== "sent" && value.invitation.status !== "failed") ||
      (deliveryErrorPresent && !validIdentifier(value.delivery_error))) invalidResponse();
  const expiresAtMillis = value.invitation.expires_at === "" ? undefined : parseTimestamp(value.invitation.expires_at);
  if (value.invitation.status === "sent" && expiresAtMillis === undefined) invalidResponse();
  return {
    member: parseMember(memberValue),
    deliveryStatus: value.invitation.status,
    ...(expiresAtMillis === undefined ? {} : { expiresAtMillis }),
    ...(typeof value.delivery_error === "string" ? { deliveryError: value.delivery_error } : {}),
  };
}

function validateOptionalMemberFields(value: Record<string, unknown>): void {
  for (const key of ["given_name", "middle_name", "family_name", "name_prefix", "name_suffix", "native_name"] as const) {
    if (value[key] !== undefined && !plainText(value[key], 1, 256)) invalidResponse();
  }
  if (value.name_locale !== undefined && (typeof value.name_locale !== "string" || !locale.test(value.name_locale))) invalidResponse();
  if (value.phone !== undefined && !plainText(value.phone, 1, 64)) invalidResponse();
  if (value.locale !== undefined && (typeof value.locale !== "string" || !locale.test(value.locale))) invalidResponse();
  if (value.timezone !== undefined && !plainText(value.timezone, 1, 128)) invalidResponse();
  for (const key of ["org_id", "support_org_id", "manager_user_id"] as const) {
    if (value[key] !== undefined && !validIdentifier(value[key])) invalidResponse();
  }
  if (value.worker_no !== undefined && !plainText(value.worker_no, 1, 128)) invalidResponse();
  if (value.worker_type !== undefined && !memberWorkerTypes.includes(value.worker_type as MemberWorkerType)) invalidResponse();
  if (value.work_status !== undefined && !["pending", "active", "suspended", "terminated"].includes(String(value.work_status))) invalidResponse();
  for (const key of ["start_date", "end_date"] as const) {
    if (value[key] !== undefined && (typeof value[key] !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value[key]))) invalidResponse();
  }
}

function withoutKeys(value: Record<string, unknown>, removed: readonly string[]): Record<string, unknown> {
  return Object.fromEntries(Object.entries(value).filter(([key]) => !removed.includes(key)));
}

function parseTimestamp(value: unknown): number {
  if (typeof value !== "string" || value.length < 1 || value.length > 64) invalidResponse();
  const parsed = Date.parse(value);
  if (!Number.isFinite(parsed)) invalidResponse();
  return parsed;
}

function validEmail(value: unknown): value is string {
  return typeof value === "string" && value.length >= 3 && value.length <= 320 && /^[^\s<>@]+@[^\s<>@]+\.[^\s<>@]+$/.test(value);
}

function validIdentifier(value: unknown): value is string {
  return typeof value === "string" && identifier.test(value);
}

function plainText(value: unknown, minimum: number, maximum: number): value is string {
  return typeof value === "string" && value.length >= minimum && value.length <= maximum && !/[\u0000\r\n<>]/.test(value);
}

function positiveInteger(value: unknown): value is number {
  return typeof value === "number" && Number.isSafeInteger(value) && value > 0;
}

function nonNegativeInteger(value: unknown): value is number {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= 0;
}

function boundedInteger(value: unknown, minimum: number, maximum: number): value is number {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= minimum && value <= maximum;
}

function boundedRecordArray(value: unknown, maximum: number): value is Array<Record<string, unknown>> {
  return Array.isArray(value) && value.length <= maximum && value.every(isRecord);
}

function identifierArray(value: unknown, maximum: number): value is string[] {
  return Array.isArray(value) && value.length <= maximum && value.every(validIdentifier);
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
