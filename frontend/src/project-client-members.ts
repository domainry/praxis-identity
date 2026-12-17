import { ApiFailure, responseJSON, responseNoContent } from "./project-client-transport";
import { identityAudience, type PraxisIdentityHost } from "./contracts";
import { parseRolePreviewProof, type RolePreviewProof } from "./project-client-roles";

export const memberPermissions = {
  effectiveAccess:"identity.users.effective_access",
  search: "identity.users.search",
  get: "identity.users.get",
  create: "identity.users.create",
  invite: "identity.users.invite",
  resendInvitation: "identity.users.invitation_resend",
  disableImpact: "identity.users.disable_impact",
  disable: "identity.users.disable",
  enable: "identity.users.enable",
  roleList: "identity.user_role_assignments.list",
  roleAssignable: "identity.user_role_assignments.assignable_roles",
  roleAssign: "identity.user_role_assignments.assign",
  roleRevoke: "identity.user_role_assignments.revoke",
  scopeContextImpact: "identity.users.scope_context_impact",
  scopeContextUpdate: "identity.users.scope_context_update",
  securityGet: "identity.users.security_get",
  mfaRevoke: "identity.users.mfa_revoke",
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
  supportOrganizationId?: string;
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

export interface MemberRoleAssignment {
  userId: string;
  roleId: string;
  source?: string;
  status?: string;
  validUntil?: string;
  expiresAt?: string;
  grantedBy?: string;
  grantReason?: string;
}

export interface AssignableMemberRole {
  roleId: string;
  key: string;
  label: string;
  description: string;
  status: string;
}

export interface MemberScopeContextInput {
  organizationId: string;
  supportOrganizationId?: string;
  managerUserId?: string;
}

export interface MemberScopeContextImpact {
  userId: string;
  current: MemberScopeContextInput;
  proposed: MemberScopeContextInput;
  scopeRevisionWillChange: boolean;
  sessionsRequireReauthorization: boolean;
  affectedReportingUserCount: number;
}

export interface MemberScopeContextPreview {
  impact: MemberScopeContextImpact;
  preview: RolePreviewProof;
}

export type MemberSecurityFactorType = "otp" | "totp" | "webauthn" | "recovery" | "external";

export interface MemberSecurityCredential {
  passwordUpdatedAtMillis?: number;
  lastLoginAtMillis?: number;
  mustChangePassword: boolean;
}

export interface MemberSecurityFactor {
  factorId: string;
  type: MemberSecurityFactorType;
  label?: string;
  provider?: string;
  status: "active" | "revoked";
  verifiedAtMillis?: number;
  lastUsedAtMillis?: number;
  createdAtMillis?: number;
}

export interface MemberSecurityProfile {
  credential?: MemberSecurityCredential;
  factors: MemberSecurityFactor[];
  mfaEnabled: boolean;
  activeSessions: number;
  externalAccountCount: number;
  locked: boolean;
}

const basePath = "/api/identity-management/v1/members";
const memberSecurityBasePath = "/api/identity-management/v1/member-security";
const identifier = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/;
const resourceHash = /^[a-f0-9]{64}$/;
const locale = /^[A-Za-z]{2,3}(?:-[A-Za-z0-9]{2,8})*$/;
const memberRequiredKeys = ["id", "user_id", "name", "email", "account_type", "reporting_path", "status", "version", "created_at", "updated_at"] as const;
const memberOptionalKeys = ["given_name", "middle_name", "family_name", "name_prefix", "name_suffix", "native_name", "name_locale", "phone", "locale", "timezone", "org_id", "support_org_id", "manager_user_id", "worker_no", "worker_type", "work_status", "start_date", "end_date"] as const;

export function memberClient(host: PraxisIdentityHost) {
  const list = async (input: { after?: string; limit?: number; search?: string; status?: MemberStatus } = {}, signal?: AbortSignal): Promise<MemberPage> => {
    const limit = input.limit ?? 50;
    if (!boundedInteger(limit, 1, 100)) throw new ApiFailure(400, "invalid_request");
    const query = new URLSearchParams({ limit: String(limit) });
    if (input.after) query.set("after", input.after);
    if (input.search?.trim()) query.set("search", input.search.trim());
    if (input.status) query.set("status", input.status);
    const response = await host.request({
      audience: identityAudience,
      path: `${basePath}?${query.toString()}`,
      init: { method: "GET", headers: { Accept: "application/json" }, signal },
    });
    return parseMemberPage(await responseJSON(response, 512 * 1024));
  };
  return {
  list,

  async listActiveOptions(signal?: AbortSignal): Promise<Member[]> {
    const items: Member[] = [];
    let after: string | undefined;
    const seen = new Set<string>();
    do {
      const page = await list({ ...(after ? { after } : {}), status: "active" }, signal);
      items.push(...page.items);
      if (!page.hasNext) return items.sort((left, right) => left.name.localeCompare(right.name));
      if (!page.nextCursor || seen.has(page.nextCursor)) throw new ApiFailure(502, "invalid_response");
      seen.add(page.nextCursor);
      after = page.nextCursor;
    } while (!signal?.aborted);
    throw new DOMException("The operation was aborted", "AbortError");
  },

  async get(userId: string, signal?: AbortSignal): Promise<Member> {
    const response = await host.request({
      audience: identityAudience,
      path: memberPath(userId),
      init: { method: "GET", headers: { Accept: "application/json" }, signal },
    });
    return parseMember(await responseJSON(response, 64 * 1024));
  },

  async effectiveAccess(userId:string,signal?:AbortSignal) {
    const response=await host.request({audience:identityAudience,path:memberPath(userId)+"/effective-access",init:{method:"GET",headers:{Accept:"application/json"},signal}})
    const data=await responseJSON(response,2*1024*1024)
    if(!isRecord(data)||data.user_id!==userId||typeof data.known!=="boolean"||typeof data.org_id!=="string"||typeof data.organization_path!=="string"||!identifierArray(data.roles,2000)||!identifierArray(data.org_child,10000)||!identifierArray(data.permissions,10000))invalidResponse()
    return {known:data.known,organizationId:data.org_id,path:data.organization_path,inherited:data.org_child,roles:data.roles,permissions:data.permissions}
  },
  async scopeContextSnapshot(userId: string, signal?: AbortSignal): Promise<{ member: Member; schemaHash: string }> {
    const response = await host.request({
      audience: identityAudience,
      path: memberPath(userId),
      init: { method: "GET", headers: { Accept: "application/json" }, signal },
    });
    const schemaHash = response.headers.get("X-Resource-Hash")?.trim() ?? "";
    if (!resourceHash.test(schemaHash)) invalidResponse();
    const member = parseMember(await responseJSON(response, 64 * 1024));
    if (member.userId !== userId) invalidResponse();
    return { member, schemaHash };
  },

  async previewScopeContext(userId: string, input: MemberScopeContextInput, schemaHash: string): Promise<MemberScopeContextPreview> {
    if (!resourceHash.test(schemaHash)) throw new ApiFailure(400, "invalid_request");
    const draft = scopeContextPayload(input);
    const requested = parseMemberScopeContext(draft);
    const response = await host.request({
      audience: identityAudience,
      path: `${memberPath(userId)}/scope-context-impact`,
      init: {
        method: "POST",
        headers: { Accept: "application/json", "Content-Type": "application/json" },
        body: JSON.stringify({ ...draft, schema_hash: schemaHash }),
      },
    });
    const value = await responseJSON(response, 32 * 1024);
    if (!isRecord(value) || !exactKeys(value, ["impact", "preview"])) invalidResponse();
    const impact = parseMemberScopeContextImpact(value.impact, userId);
    if (!sameMemberScopeContext(impact.proposed, requested)) invalidResponse();
    return { impact, preview: parseRolePreviewProof(value.preview, schemaHash) };
  },

  async updateScopeContext(userId: string, input: MemberScopeContextInput & { businessReason: string; preview: RolePreviewProof }): Promise<{ member: Member; schemaHash: string }> {
    const businessReason = input.businessReason.trim();
    if (!plainText(businessReason, 3, 512) || !resourceHash.test(input.preview.schema_hash)) throw new ApiFailure(400, "invalid_request");
    const response = await host.request({
      audience: identityAudience,
      path: `${memberPath(userId)}/scope-context`,
      init: {
        method: "PUT",
        headers: memberScopeContextMutationHeaders(input.preview),
        body: JSON.stringify({ ...scopeContextPayload(input), business_reason: businessReason, preview: input.preview }),
      },
    });
    const value = await responseJSON(response, 96 * 1024);
    const responseHash = response.headers.get("X-Resource-Hash")?.trim() ?? "";
    if (!isRecord(value) || !exactKeys(value, ["resource", "resource_hash"]) || !resourceHash.test(responseHash) || value.resource_hash !== responseHash) invalidResponse();
    const member = parseMember(value.resource);
    if (member.userId !== userId) invalidResponse();
    return { member, schemaHash: responseHash };
  },

  async invite(input: MemberInput): Promise<MemberInvitationResult> {
    const response = await host.request({
      audience: identityAudience,
      path: `${basePath}/invitations`,
      init: { method: "POST", headers: mutationHeaders(), body: JSON.stringify(memberPayload(input)) },
    });
    return parseInvitation(await responseJSON(response, 96 * 1024));
  },

  async create(input: MemberInput): Promise<MemberProvisioningResult> {
    const response = await host.request({
      audience: identityAudience,
      path: basePath,
      init: { method: "POST", headers: mutationHeaders(), body: JSON.stringify(memberPayload(input)) },
    });
    return parseProvisioning(await responseJSON(response, 96 * 1024));
  },

  async resendInvitation(userId: string): Promise<{ status: "sent"; expiresAtMillis: number }> {
    const response = await host.request({
      audience: identityAudience,
      path: `${memberPath(userId)}/invitation`,
      init: { method: "POST", headers: actionHeaders() },
    });
    const value = await responseJSON(response, 16 * 1024);
    if (!isRecord(value) || !exactKeys(value, ["status", "expires_at"]) || value.status !== "sent") invalidResponse();
    return { status: "sent", expiresAtMillis: parseTimestamp(value.expires_at) };
  },

  async disableImpact(userId: string): Promise<MemberDisableImpact> {
    const response = await host.request({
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
  },

  async roleAssignments(userId: string, signal?: AbortSignal): Promise<{ items: MemberRoleAssignment[]; schemaHash: string }> {
    const response = await host.request({
      audience: identityAudience,
      path: `${memberPath(userId)}/role-assignments`,
      init: { method: "GET", headers: { Accept: "application/json" }, signal },
    });
    const value = await responseJSON(response, 512 * 1024);
    const schemaHash = response.headers.get("X-Resource-Hash");
    if (!schemaHash || schemaHash !== "empty" && !resourceHash.test(schemaHash) || !Array.isArray(value) || value.length > 1_000) invalidResponse();
    return { items: value.map((item) => parseMemberRoleAssignment(item, userId)), schemaHash };
  },

  async assignableRoles(userId: string, signal?: AbortSignal): Promise<AssignableMemberRole[]> {
    const response = await host.request({
      audience: identityAudience,
      path: `${memberPath(userId)}/assignable-roles`,
      init: { method: "GET", headers: { Accept: "application/json" }, signal },
    });
    const value = await responseJSON(response, 1024 * 1024);
    if (!Array.isArray(value) || value.length > 1_000) invalidResponse();
    return value.map(parseAssignableMemberRole);
  },

  async assignRole(userId: string, input: { roleId: string; reason: string; validUntil?: string; schemaHash: string }): Promise<void> {
    const roleId = requireIdentifier(input.roleId);
    const reason = input.reason.trim();
    if (!plainText(reason, 3, 512) || input.validUntil !== undefined && !validFutureRoleExpiry(input.validUntil)) {
      throw new ApiFailure(400, "invalid_request");
    }
    const response = await host.request({
      audience: identityAudience,
      path: `${memberPath(userId)}/role-assignments`,
      init: {
        method: "POST",
        headers: memberRoleMutationHeaders(input.schemaHash),
        body: JSON.stringify({ role_id: roleId, grant_reason: reason, ...(input.validUntil ? { valid_until: input.validUntil } : {}) }),
      },
    });
    const value = await responseJSON(response, 128 * 1024);
    const responseHash = response.headers.get("X-Resource-Hash");
    if (!isRecord(value) || !exactKeys(value, ["resource", "resource_hash"]) ||
        typeof value.resource_hash !== "string" || !resourceHash.test(value.resource_hash) || value.resource_hash !== responseHash) invalidResponse();
    const assignment = parseMemberRoleAssignment(value.resource, userId);
    if (assignment.roleId !== roleId) invalidResponse();
  },

  async revokeRole(userId: string, roleId: string, reasonValue: string): Promise<void> {
    const reason = reasonValue.trim();
    if (!plainText(reason, 3, 512)) throw new ApiFailure(400, "invalid_request");
    const response = await host.request({
      audience: identityAudience,
      path: `${memberPath(userId)}/role-assignments/${encodeURIComponent(requireIdentifier(roleId))}`,
      init: { method: "DELETE", headers: memberRoleRevocationHeaders(), body: JSON.stringify({ reason }) },
    });
    await responseNoContent(response);
  },

  async setStatus(userId: string, status: MemberStatus): Promise<void> {
    const response = await host.request({
      audience: identityAudience,
      path: `${memberPath(userId)}/${status === "active" ? "enable" : "disable"}`,
      init: { method: "POST", headers: actionHeaders() },
    });
    await responseNoContent(response);
  },

  async securityProfile(userId: string, signal?: AbortSignal): Promise<MemberSecurityProfile> {
    const response = await host.request({
      audience: identityAudience,
      path: memberSecurityPath(userId),
      init: { method: "GET", headers: { Accept: "application/json" }, signal },
    });
    return parseMemberSecurityProfile(await responseJSON(response, 256 * 1024));
  },

  async beginFactorRevocation(userId: string, factorId: string, key: string): Promise<{ state: string; expiresAt: number }> {
    const response = await host.request({
      audience: identityAudience,
      path: `${factorRevocationPath(userId, factorId)}/challenge`,
      init: { method: "POST", headers: factorRevocationHeaders(key), body: JSON.stringify({ confirmation: "revoke" }) },
    });
    const value = await responseJSON(response, 4096);
    if (!isRecord(value) || !exactKeys(value, ["state", "expires_at_ms"]) || !validFactorChallenge(value.state) ||
        !positiveInteger(value.expires_at_ms) || value.expires_at_ms <= Date.now()) invalidResponse();
    return { state: value.state, expiresAt: value.expires_at_ms };
  },

  async revokeFactor(userId: string, factorId: string, attempt: { key: string; state: string; code: string }): Promise<void> {
    if (!validFactorChallenge(attempt.state) || !/^[0-9]{6}$/.test(attempt.code)) throw new ApiFailure(400, "invalid_request");
    const response = await host.request({
      audience: identityAudience,
      path: factorRevocationPath(userId, factorId),
      init: {
        method: "POST",
        headers: factorRevocationHeaders(attempt.key),
        body: JSON.stringify({ challenge_state: attempt.state, verification_code: attempt.code, confirmation: "revoke" }),
      },
    });
    const value = await responseJSON(response, 16 * 1024);
    if (!isRecord(value) || !exactKeys(value, ["status", "factor_id"]) || value.status !== "revoked" || value.factor_id !== factorId) invalidResponse();
  },
  };
}

function memberPath(userId: string): string {
  if (!identifier.test(userId)) throw new ApiFailure(400, "invalid_request");
  return `${basePath}/${encodeURIComponent(userId)}`;
}

function memberSecurityPath(userId: string): string {
  if (!identifier.test(userId)) throw new ApiFailure(400, "invalid_request");
  return `${memberSecurityBasePath}/${encodeURIComponent(userId)}`;
}

function factorRevocationPath(userId: string, factorId: string): string {
  if (!identifier.test(factorId)) throw new ApiFailure(400, "invalid_request");
  return `${memberSecurityPath(userId)}/factors/${encodeURIComponent(factorId)}/revoke`;
}

function factorRevocationHeaders(key: string): Headers {
  if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{15,127}$/.test(key)) throw new ApiFailure(400, "invalid_request");
  return new Headers({ Accept: "application/json", "Content-Type": "application/json", "Idempotency-Key": key });
}

function validFactorChallenge(value: unknown): value is string {
  return typeof value === "string" && /^[A-Za-z0-9._:-]{16,2048}$/.test(value);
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
  const idempotencyKey = `praxis-identity_member_${crypto.randomUUID()}`;
  return new Headers({
    Accept: "application/json",
    "Content-Type": "application/json",
    "Builder-Task-ID": `member-create.${idempotencyKey}`,
    "Idempotency-Key": idempotencyKey,
    "Expected-Schema-Hash": "empty",
  });
}

function actionHeaders(): Headers {
  return new Headers({ Accept: "application/json", "Idempotency-Key": `praxis-identity_member_action_${crypto.randomUUID()}` });
}

function memberRoleMutationHeaders(schemaHash: string): Headers {
  if (schemaHash !== "empty" && !resourceHash.test(schemaHash)) throw new ApiFailure(400, "invalid_request");
  const operation = `member_role_${crypto.randomUUID()}`;
  return new Headers({
    Accept: "application/json",
    "Content-Type": "application/json",
    "Builder-Task-ID": `praxis-identity.${operation}`,
    "Idempotency-Key": operation,
    "Expected-Schema-Hash": schemaHash,
  });
}

function memberRoleRevocationHeaders(): Headers {
  const headers = actionHeaders();
  headers.set("Content-Type", "application/json");
  return headers;
}

function memberScopeContextMutationHeaders(preview: RolePreviewProof): Headers {
  const operation = preview.operation_id;
  return new Headers({
    Accept: "application/json",
    "Content-Type": "application/json",
    "Builder-Task-ID": `praxis-identity.${operation}`,
    "Idempotency-Key": operation,
    "Expected-Schema-Hash": preview.schema_hash,
  });
}

function scopeContextPayload(input: MemberScopeContextInput): Record<string, string> {
  const organizationId = requireIdentifier(input.organizationId.trim());
  const supportOrganizationId = input.supportOrganizationId?.trim();
  const managerUserId = input.managerUserId?.trim();
  if (supportOrganizationId !== undefined && supportOrganizationId !== "") requireIdentifier(supportOrganizationId);
  if (managerUserId !== undefined && managerUserId !== "") requireIdentifier(managerUserId);
  return {
    org_id: organizationId,
    ...(supportOrganizationId ? { support_org_id: supportOrganizationId } : {}),
    ...(managerUserId ? { manager_user_id: managerUserId } : {}),
  };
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
    ...(typeof value.support_org_id === "string" ? { supportOrganizationId: value.support_org_id } : {}),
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

export function parseMemberScopeContextImpact(value: unknown, userId: string): MemberScopeContextImpact {
  if (!isRecord(value) || !exactKeys(value, ["user_id", "current", "proposed", "scope_revision_will_change", "sessions_require_reauthorization", "affected_reporting_user_count"]) ||
      value.user_id !== userId || typeof value.scope_revision_will_change !== "boolean" || typeof value.sessions_require_reauthorization !== "boolean" ||
      !nonNegativeInteger(value.affected_reporting_user_count)) invalidResponse();
  return {
    userId,
    current: parseMemberScopeContext(value.current, true),
    proposed: parseMemberScopeContext(value.proposed),
    scopeRevisionWillChange: value.scope_revision_will_change,
    sessionsRequireReauthorization: value.sessions_require_reauthorization,
    affectedReportingUserCount: value.affected_reporting_user_count,
  };
}

function parseMemberScopeContext(value: unknown, allowUnassigned = false): MemberScopeContextInput {
  if (!isRecord(value) || !Object.prototype.hasOwnProperty.call(value, "org_id") || !allowedKeys(value, ["org_id", "support_org_id", "manager_user_id"]) ||
      (!validIdentifier(value.org_id) && !(allowUnassigned && value.org_id === "")) || value.support_org_id !== undefined && !validIdentifier(value.support_org_id) ||
      value.manager_user_id !== undefined && !validIdentifier(value.manager_user_id)) invalidResponse();
  return {
    organizationId: value.org_id,
    ...(typeof value.support_org_id === "string" ? { supportOrganizationId: value.support_org_id } : {}),
    ...(typeof value.manager_user_id === "string" ? { managerUserId: value.manager_user_id } : {}),
  };
}

function sameMemberScopeContext(left: MemberScopeContextInput, right: MemberScopeContextInput): boolean {
  return left.organizationId === right.organizationId &&
    (left.supportOrganizationId ?? "") === (right.supportOrganizationId ?? "") &&
    (left.managerUserId ?? "") === (right.managerUserId ?? "");
}

export function parseMemberRoleAssignment(value: unknown, userId: string): MemberRoleAssignment {
  const allowed = ["user_id", "role_id", "binding_key", "profile_id", "source", "status", "valid_from", "valid_until", "granted_by", "grant_reason", "revoked_by", "revoked_at", "revoke_reason", "created_at", "updated_at", "expires_at"] as const;
  if (!isRecord(value) || !allowedKeys(value, allowed) || value.user_id !== userId || !validIdentifier(value.role_id)) invalidResponse();
  for (const key of allowed) {
    if (key !== "user_id" && key !== "role_id" && value[key] !== undefined && !plainText(value[key], 1, 2_048)) invalidResponse();
  }
  for (const key of ["valid_from", "valid_until", "revoked_at", "created_at", "updated_at", "expires_at"] as const) {
    if (value[key] !== undefined) parseTimestamp(value[key]);
  }
  return {
    userId,
    roleId: value.role_id,
    ...(typeof value.source === "string" ? { source: value.source } : {}),
    ...(typeof value.status === "string" ? { status: value.status } : {}),
    ...(typeof value.valid_until === "string" ? { validUntil: value.valid_until } : {}),
    ...(typeof value.expires_at === "string" ? { expiresAt: value.expires_at } : {}),
    ...(typeof value.granted_by === "string" ? { grantedBy: value.granted_by } : {}),
    ...(typeof value.grant_reason === "string" ? { grantReason: value.grant_reason } : {}),
  };
}

export function parseAssignableMemberRole(value: unknown): AssignableMemberRole {
  if (!isRecord(value) || !exactKeys(value, ["id", "role_id", "scope_type", "source_owner", "key", "label", "description", "definition", "status"]) ||
      !positiveInteger(value.id) || !validIdentifier(value.role_id) || !validIdentifier(value.key) || !plainText(value.label, 1, 256) ||
      typeof value.description !== "string" || value.description.length > 2_048 || value.description.includes("\u0000") ||
      !isRecord(value.definition) || !plainText(value.status, 1, 64)) invalidResponse();
  return { roleId: value.role_id, key: value.key, label: value.label, description: value.description, status: value.status };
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

function parseOptionalTimestamp(value: unknown): number | undefined {
  return value === undefined ? undefined : parseTimestamp(value);
}

export function parseMemberSecurityProfile(value: unknown): MemberSecurityProfile {
  if (!isRecord(value) || !allowedKeys(value, ["credential", "factors", "mfa_enabled", "active_sessions", "external_account_count", "locked"]) ||
      !Object.prototype.hasOwnProperty.call(value, "factors") || !Object.prototype.hasOwnProperty.call(value, "mfa_enabled") ||
      !Object.prototype.hasOwnProperty.call(value, "active_sessions") || !Object.prototype.hasOwnProperty.call(value, "external_account_count") ||
      !Object.prototype.hasOwnProperty.call(value, "locked") || !Array.isArray(value.factors) || value.factors.length > 128 ||
      typeof value.mfa_enabled !== "boolean" || !boundedInteger(value.active_sessions, 0, 10_000) ||
      !boundedInteger(value.external_account_count, 0, 10_000) || typeof value.locked !== "boolean") invalidResponse();
  return {
    ...(value.credential === undefined ? {} : { credential: parseMemberSecurityCredential(value.credential) }),
    factors: value.factors.map(parseMemberSecurityFactor),
    mfaEnabled: value.mfa_enabled,
    activeSessions: value.active_sessions,
    externalAccountCount: value.external_account_count,
    locked: value.locked,
  };
}

function parseMemberSecurityCredential(value: unknown): MemberSecurityCredential {
  if (!isRecord(value) || !allowedKeys(value, ["password_updated_at", "last_login_at", "must_change_password"]) ||
      !Object.prototype.hasOwnProperty.call(value, "must_change_password") || typeof value.must_change_password !== "boolean") invalidResponse();
  return {
    ...(value.password_updated_at === undefined ? {} : { passwordUpdatedAtMillis: parseOptionalTimestamp(value.password_updated_at) }),
    ...(value.last_login_at === undefined ? {} : { lastLoginAtMillis: parseOptionalTimestamp(value.last_login_at) }),
    mustChangePassword: value.must_change_password,
  };
}

function parseMemberSecurityFactor(value: unknown): MemberSecurityFactor {
  if (!isRecord(value) || !allowedKeys(value, ["factor_id", "type", "label", "provider", "status", "verified_at", "last_used_at", "created_at"]) ||
      !validIdentifier(value.factor_id) || !["otp", "totp", "webauthn", "recovery", "external"].includes(String(value.type)) ||
      (value.status !== "active" && value.status !== "revoked") ||
      (value.label !== undefined && !plainText(value.label, 1, 128)) || (value.provider !== undefined && !plainText(value.provider, 1, 128))) invalidResponse();
  return {
    factorId: value.factor_id,
    type: value.type as MemberSecurityFactorType,
    ...(value.label === undefined ? {} : { label: value.label }),
    ...(value.provider === undefined ? {} : { provider: value.provider }),
    status: value.status,
    ...(value.verified_at === undefined ? {} : { verifiedAtMillis: parseOptionalTimestamp(value.verified_at) }),
    ...(value.last_used_at === undefined ? {} : { lastUsedAtMillis: parseOptionalTimestamp(value.last_used_at) }),
    ...(value.created_at === undefined ? {} : { createdAtMillis: parseOptionalTimestamp(value.created_at) }),
  };
}

function validEmail(value: unknown): value is string {
  return typeof value === "string" && value.length >= 3 && value.length <= 320 && /^[^\s<>@]+@[^\s<>@]+\.[^\s<>@]+$/.test(value);
}

function validIdentifier(value: unknown): value is string {
  return typeof value === "string" && identifier.test(value);
}

function requireIdentifier(value: string): string {
  if (!identifier.test(value)) throw new ApiFailure(400, "invalid_request");
  return value;
}

function validFutureRoleExpiry(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/.test(value)) return false;
  const timestamp = Date.parse(value);
  const now = Date.now();
  return Number.isFinite(timestamp) && timestamp > now + 5 * 60 * 1000 && timestamp < now + 366 * 24 * 60 * 60 * 1000;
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

function allowedKeys(value: Record<string, unknown>, allowed: readonly string[]): boolean {
  return Object.keys(value).every((key) => allowed.includes(key));
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function invalidResponse(): never {
  throw new ApiFailure(502, "invalid_response");
}
