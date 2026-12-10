import { ApiFailure, responseJSON, responseNoContent } from "./api";
import { identityAudience, type PraxisIdentityHost } from "./contracts";

export const serviceAccountPermissions = {
  search: "identity.users.search",
  get: "identity.users.get",
  create: "identity.users.create",
  disableImpact: "identity.users.disable_impact",
  disable: "identity.users.disable",
  enable: "identity.users.enable",
  credentialList: "identity.service_credentials.list",
  credentialCreate: "identity.service_credentials.create",
  credentialRotate: "identity.service_credentials.rotate",
  credentialRevoke: "identity.service_credentials.revoke",
  roleList: "identity.user_role_assignments.list",
  roleAssignable: "identity.user_role_assignments.assignable_roles",
  roleAssign: "identity.user_role_assignments.assign",
  roleRevoke: "identity.user_role_assignments.revoke",
  effectiveAccess: "identity.users.effective_access",
} as const;

export type ServiceAccountType = "service" | "automation";
export type ServiceAccountStatus = "active" | "disabled";

export interface ServiceAccount {
  databaseId: number;
  userId: string;
  name: string;
  email: string;
  accountType: ServiceAccountType;
  organizationId?: string;
  status: ServiceAccountStatus;
  version: number;
  createdAtMillis: number;
  updatedAtMillis: number;
}

export interface ServiceAccountPage {
  items: ServiceAccount[];
  total: number;
  hasNext: boolean;
  nextCursor?: string;
}

export interface ServiceCredentialGrant { resource: string; action: string }

export interface ServiceCredential {
  credentialId: string;
  userId: string;
  applicationKey: string;
  label: string;
  audiences: string[];
  grants: ServiceCredentialGrant[];
  expiresAtMillis: number;
  status: "active" | "revoked";
  lastUsedAtMillis?: number;
  createdAtMillis: number;
  updatedAtMillis: number;
}

export interface ServiceCredentialSecret extends ServiceCredential { token: string }

export interface ServiceRoleAssignment {
  userId: string;
  roleId: string;
  status?: string;
  source?: string;
  validUntil?: string;
  expiresAt?: string;
  grantReason?: string;
}

export interface AssignableServiceRole { roleId: string; key: string; label: string; description: string; status: string }

export interface ServiceEffectiveAccess {
  authorizationRevision?: string;
  roleKeys: string[];
  permissionKeys: string[];
  dataAccessCount: number;
  fieldAccessCount: number;
}

export interface ServiceDisableImpact {
  profileBindingCount: number;
  activeRoleCount: number;
  sessionsWillBeRevoked: boolean;
  businessFactsPreserved: boolean;
}

const basePath = "/praxis/management/service-accounts";
const identifier = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/;
const hash = /^[a-f0-9]{64}$/;
const accountRequired = ["id", "user_id", "name", "email", "account_type", "reporting_path", "status", "version", "created_at", "updated_at"] as const;
const accountOptional = ["given_name", "middle_name", "family_name", "name_prefix", "name_suffix", "native_name", "name_locale", "phone", "locale", "timezone", "org_id", "support_org_id", "manager_user_id", "worker_no", "worker_type", "work_status", "start_date", "end_date"] as const;

export class ServiceAccountClient {
  constructor(private readonly host: PraxisIdentityHost) {}

  async list(input: { type: ServiceAccountType; after?: string; search?: string; status?: ServiceAccountStatus }, signal?: AbortSignal): Promise<ServiceAccountPage> {
    const query = new URLSearchParams({ type: input.type, limit: "50" });
    if (input.after) query.set("after", input.after);
    if (input.search?.trim()) query.set("search", input.search.trim());
    if (input.status) query.set("status", input.status);
    return parseServiceAccountPage(await responseJSON(await this.request(`${basePath}?${query}`, { method: "GET", signal }), 512 * 1024));
  }

  async get(userId: string, signal?: AbortSignal): Promise<ServiceAccount> {
    return parseServiceAccount(await responseJSON(await this.request(accountPath(userId), { method: "GET", signal }), 64 * 1024));
  }

  async create(input: { name: string; email: string; accountType: ServiceAccountType; organizationId: string }): Promise<ServiceAccount> {
    const userId = `${input.accountType === "service" ? "svc" : "auto"}_${crypto.randomUUID().replaceAll("-", "")}`;
    const value = await responseJSON(await this.request(basePath, {
      method: "POST", headers: mutationHeaders("service_account_create"),
      body: JSON.stringify({ user_id: userId, name: input.name.trim(), email: input.email.trim().toLocaleLowerCase("en-US"), account_type: input.accountType, org_id: input.organizationId, status: "active" }),
    }), 96 * 1024);
    return parseServiceAccount(value);
  }

  async disableImpact(userId: string): Promise<ServiceDisableImpact> {
    const value = await responseJSON(await this.request(`${accountPath(userId)}/disable-impact`, { method: "GET" }), 128 * 1024);
    if (!isRecord(value) || !exactKeys(value, ["user_id", "profile_bindings", "active_entitlement_role_ids", "sessions_will_be_revoked", "business_facts_preserved"]) ||
        value.user_id !== userId || !boundedRecordArray(value.profile_bindings, 1_000) || !identifierArray(value.active_entitlement_role_ids, 1_000) ||
        typeof value.sessions_will_be_revoked !== "boolean" || typeof value.business_facts_preserved !== "boolean") invalidResponse();
    return { profileBindingCount: value.profile_bindings.length, activeRoleCount: value.active_entitlement_role_ids.length, sessionsWillBeRevoked: value.sessions_will_be_revoked, businessFactsPreserved: value.business_facts_preserved };
  }

  async setStatus(userId: string, status: ServiceAccountStatus): Promise<void> {
    await responseNoContent(await this.request(`${accountPath(userId)}/${status === "active" ? "enable" : "disable"}`, { method: "POST", headers: actionHeaders("service_account_status") }));
  }

  async credentials(userId: string): Promise<ServiceCredential[]> {
    const value = await responseJSON(await this.request(`${accountPath(userId)}/credentials`, { method: "GET" }), 512 * 1024);
    if (!Array.isArray(value) || value.length > 256) invalidResponse();
    return value.map(parseServiceCredential);
  }

  async createCredential(userId: string, input: { label: string; audiences: string[]; grants: ServiceCredentialGrant[]; expiresAt: string }): Promise<ServiceCredentialSecret> {
    const value = await responseJSON(await this.request(`${accountPath(userId)}/credentials`, {
      method: "POST", headers: mutationHeaders("service_credential_create"),
      body: JSON.stringify({ application_key: userId, label: input.label.trim(), audiences: input.audiences, grants: input.grants, expires_at: input.expiresAt }),
    }), 128 * 1024);
    return parseServiceCredentialSecret(value);
  }

  async rotateCredential(userId: string, credentialId: string): Promise<ServiceCredentialSecret> {
    const value = await responseJSON(await this.request(`${accountPath(userId)}/credentials/${encodeIdentifier(credentialId)}/rotate`, { method: "POST", headers: actionHeaders("service_credential_rotate") }), 128 * 1024);
    return parseServiceCredentialSecret(value);
  }

  async revokeCredential(userId: string, credentialId: string): Promise<void> {
    await responseNoContent(await this.request(`${accountPath(userId)}/credentials/${encodeIdentifier(credentialId)}`, { method: "DELETE", headers: actionHeaders("service_credential_revoke") }));
  }

  async roleAssignments(userId: string): Promise<{ items: ServiceRoleAssignment[]; schemaHash: string }> {
    const response = await this.request(`${accountPath(userId)}/role-assignments`, { method: "GET" });
    const value = await responseJSON(response, 512 * 1024);
    const schemaHash = response.headers.get("X-Resource-Hash");
    if (!schemaHash || schemaHash !== "empty" && !hash.test(schemaHash) || !Array.isArray(value) || value.length > 1_000) invalidResponse();
    return { items: value.map((item) => parseRoleAssignment(item, userId)), schemaHash };
  }

  async assignableRoles(userId: string): Promise<AssignableServiceRole[]> {
    const value = await responseJSON(await this.request(`${accountPath(userId)}/assignable-roles`, { method: "GET" }), 1024 * 1024);
    if (!Array.isArray(value) || value.length > 1_000) invalidResponse();
    return value.map(parseAssignableRole);
  }

  async assignRole(userId: string, input: { roleId: string; reason: string; validUntil?: string; schemaHash: string }): Promise<void> {
    const response = await this.request(`${accountPath(userId)}/role-assignments`, {
      method: "POST", headers: roleMutationHeaders(input.schemaHash),
      body: JSON.stringify({ role_id: input.roleId, grant_reason: input.reason.trim(), ...(input.validUntil ? { valid_until: input.validUntil } : {}) }),
    });
    await responseJSON(response, 128 * 1024);
  }

  async revokeRole(userId: string, roleId: string, reason: string): Promise<void> {
    await responseNoContent(await this.request(`${accountPath(userId)}/role-assignments/${encodeIdentifier(roleId)}`, {
      method: "DELETE", headers: mutationHeaders("service_role_revoke"), body: JSON.stringify({ reason: reason.trim() }),
    }));
  }

  async effectiveAccess(userId: string): Promise<ServiceEffectiveAccess> {
    const value = await responseJSON(await this.request(`${accountPath(userId)}/effective-access`, { method: "GET" }), 2 * 1024 * 1024);
    if (!isRecord(value) || !allowedKeys(value, ["user_id", "known", "authorization_revision", "org_id", "support_org_id", "support_org_scope_ids", "organization_path", "business_profiles", "role_assignments", "role_keys", "permission_set_keys", "permission_set_group_keys", "guardrail_keys", "permissions", "data_access", "field_access", "reference_permissions", "export_rules", "menus"]) ||
        value.user_id !== userId || value.known !== true || !identifierArray(value.role_keys, 2_000) || !boundedRecordArray(value.permissions, 10_000) || !boundedRecordArray(value.data_access, 10_000) || !boundedRecordArray(value.field_access, 10_000)) invalidResponse();
    const permissionKeys = value.permissions.map((permission) => {
      if (!isRecord(permission) || !validIdentifier(permission.key)) invalidResponse();
      return permission.key;
    });
    if (value.authorization_revision !== undefined && !plainText(value.authorization_revision, 1, 256)) invalidResponse();
    return { ...(typeof value.authorization_revision === "string" ? { authorizationRevision: value.authorization_revision } : {}), roleKeys: value.role_keys, permissionKeys, dataAccessCount: value.data_access.length, fieldAccessCount: value.field_access.length };
  }

  private request(path: string, init: RequestInit): Promise<Response> {
    return this.host.request({ audience: identityAudience, path, init: { ...init, headers: init.headers ?? { Accept: "application/json" } } });
  }
}

function accountPath(userId: string): string { return `${basePath}/${encodeIdentifier(userId)}`; }
function encodeIdentifier(value: string): string { if (!identifier.test(value)) throw new ApiFailure(400, "invalid_request"); return encodeURIComponent(value); }
function mutationHeaders(prefix: string, schemaHash?: string): Headers { const headers = actionHeaders(prefix); headers.set("Content-Type", "application/json"); if (schemaHash) { if (!hash.test(schemaHash)) throw new ApiFailure(400, "invalid_request"); headers.set("Expected-Schema-Hash", schemaHash); } return headers; }
function actionHeaders(prefix: string): Headers { return new Headers({ Accept: "application/json", "Idempotency-Key": `praxis-identity_${prefix}_${crypto.randomUUID()}` }); }
function roleMutationHeaders(schemaHash: string): Headers { if (schemaHash !== "empty" && !hash.test(schemaHash)) throw new ApiFailure(400, "invalid_request"); const operation = `service_role_${crypto.randomUUID()}`; return new Headers({ Accept: "application/json", "Content-Type": "application/json", "Builder-Task-ID": `praxis-identity.${operation}`, "Idempotency-Key": operation, "Expected-Schema-Hash": schemaHash }); }

export function parseServiceAccountPage(value: unknown): ServiceAccountPage {
  if (!isRecord(value) || !(exactKeys(value, ["items", "page_size", "total", "has_next"]) || exactKeys(value, ["items", "page_size", "total", "has_next", "next_id"])) ||
      !Array.isArray(value.items) || value.items.length > 100 || !boundedInteger(value.page_size, 1, 100) || !nonNegativeInteger(value.total) || value.total < value.items.length || typeof value.has_next !== "boolean") invalidResponse();
  if (value.has_next && !validIdentifier(value.next_id) || !value.has_next && value.next_id !== undefined) invalidResponse();
  return { items: value.items.map(parseServiceAccount), total: value.total, hasNext: value.has_next, ...(typeof value.next_id === "string" ? { nextCursor: value.next_id } : {}) };
}

export function parseServiceAccount(value: unknown): ServiceAccount {
  if (!isRecord(value) || !accountRequired.every((key) => Object.prototype.hasOwnProperty.call(value, key)) || !allowedKeys(value, [...accountRequired, ...accountOptional]) ||
      !positiveInteger(value.id) || !validIdentifier(value.user_id) || !plainText(value.name, 1, 256) || !validEmail(value.email) ||
      (value.account_type !== "service" && value.account_type !== "automation") || !plainText(value.reporting_path, 1, 2_048) ||
      (value.status !== "active" && value.status !== "disabled") || !positiveInteger(value.version)) invalidResponse();
  if (value.org_id !== undefined && !validIdentifier(value.org_id)) invalidResponse();
  return { databaseId: value.id, userId: value.user_id, name: value.name, email: value.email, accountType: value.account_type, ...(typeof value.org_id === "string" ? { organizationId: value.org_id } : {}), status: value.status, version: value.version, createdAtMillis: parseTimestamp(value.created_at), updatedAtMillis: parseTimestamp(value.updated_at) };
}

function parseServiceCredential(value: unknown): ServiceCredential {
  if (!isRecord(value) || !allowedKeys(value, ["credential_id", "user_id", "application_key", "label", "audiences", "grants", "expires_at", "status", "last_used_at", "created_at", "updated_at"]) ||
      !validIdentifier(value.credential_id) || !validIdentifier(value.user_id) || value.application_key !== value.user_id || !plainText(value.label, 1, 120) ||
      !identifierArray(value.audiences, 16) || value.audiences.length < 1 || !Array.isArray(value.grants) || value.grants.length < 1 || value.grants.length > 64 ||
      (value.status !== "active" && value.status !== "revoked")) invalidResponse();
  const grants = value.grants.map(parseGrant);
  return { credentialId: value.credential_id, userId: value.user_id, applicationKey: value.application_key, label: value.label, audiences: value.audiences, grants, expiresAtMillis: parseTimestamp(value.expires_at), status: value.status, ...(value.last_used_at === undefined ? {} : { lastUsedAtMillis: parseTimestamp(value.last_used_at) }), createdAtMillis: parseTimestamp(value.created_at), updatedAtMillis: parseTimestamp(value.updated_at) };
}

function parseServiceCredentialSecret(value: unknown): ServiceCredentialSecret {
  if (!isRecord(value) || typeof value.token !== "string" || value.token.length < 16 || value.token.length > 1_024 || /[\u0000\r\n]/.test(value.token)) invalidResponse();
  const token = value.token;
  const credential = parseServiceCredential(Object.fromEntries(Object.entries(value).filter(([key]) => key !== "token")));
  return { ...credential, token };
}

function parseGrant(value: unknown): ServiceCredentialGrant { if (!isRecord(value) || !exactKeys(value, ["resource", "action"]) || !validIdentifier(value.resource) || !validIdentifier(value.action)) invalidResponse(); return { resource: value.resource, action: value.action }; }

function parseRoleAssignment(value: unknown, userId: string): ServiceRoleAssignment {
  const allowed = ["user_id", "role_id", "binding_key", "profile_id", "source", "status", "valid_from", "valid_until", "granted_by", "grant_reason", "revoked_by", "revoked_at", "revoke_reason", "created_at", "updated_at", "expires_at"];
  if (!isRecord(value) || !allowedKeys(value, allowed) || value.user_id !== userId || !validIdentifier(value.role_id)) invalidResponse();
  for (const key of allowed.filter((key) => key !== "user_id" && key !== "role_id")) if (value[key] !== undefined && !plainText(value[key], 1, 2_048)) invalidResponse();
  return { userId, roleId: value.role_id, ...(typeof value.status === "string" ? { status: value.status } : {}), ...(typeof value.source === "string" ? { source: value.source } : {}), ...(typeof value.valid_until === "string" ? { validUntil: value.valid_until } : {}), ...(typeof value.expires_at === "string" ? { expiresAt: value.expires_at } : {}), ...(typeof value.grant_reason === "string" ? { grantReason: value.grant_reason } : {}) };
}

function parseAssignableRole(value: unknown): AssignableServiceRole {
  if (!isRecord(value) || !exactKeys(value, ["id", "role_id", "scope_type", "source_owner", "key", "label", "description", "definition", "status"]) ||
      !positiveInteger(value.id) || !validIdentifier(value.role_id) || !validIdentifier(value.key) || !plainText(value.label, 1, 256) || typeof value.description !== "string" || value.description.length > 2_048 || !isRecord(value.definition) || !plainText(value.status, 1, 64)) invalidResponse();
  return { roleId: value.role_id, key: value.key, label: value.label, description: value.description, status: value.status };
}

function parseTimestamp(value: unknown): number { if (typeof value !== "string" || value.length < 1 || value.length > 64) invalidResponse(); const parsed = Date.parse(value); if (!Number.isFinite(parsed)) invalidResponse(); return parsed; }
function validEmail(value: unknown): value is string { return typeof value === "string" && value.length >= 3 && value.length <= 320 && /^[^\s<>@]+@[^\s<>@]+\.[^\s<>@]+$/.test(value); }
function validIdentifier(value: unknown): value is string { return typeof value === "string" && identifier.test(value); }
function plainText(value: unknown, minimum: number, maximum: number): value is string { return typeof value === "string" && value.length >= minimum && value.length <= maximum && !/[\u0000\r\n<>]/.test(value); }
function positiveInteger(value: unknown): value is number { return typeof value === "number" && Number.isSafeInteger(value) && value > 0; }
function nonNegativeInteger(value: unknown): value is number { return typeof value === "number" && Number.isSafeInteger(value) && value >= 0; }
function boundedInteger(value: unknown, minimum: number, maximum: number): value is number { return typeof value === "number" && Number.isSafeInteger(value) && value >= minimum && value <= maximum; }
function boundedRecordArray(value: unknown, maximum: number): value is Array<Record<string, unknown>> { return Array.isArray(value) && value.length <= maximum && value.every(isRecord); }
function identifierArray(value: unknown, maximum: number): value is string[] { return Array.isArray(value) && value.length <= maximum && value.every(validIdentifier); }
function exactKeys(value: Record<string, unknown>, expected: readonly string[]): boolean { return Object.keys(value).length === expected.length && expected.every((key) => Object.prototype.hasOwnProperty.call(value, key)); }
function allowedKeys(value: Record<string, unknown>, allowed: readonly string[]): boolean { return Object.keys(value).every((key) => allowed.includes(key)); }
function isRecord(value: unknown): value is Record<string, unknown> { return typeof value === "object" && value !== null && !Array.isArray(value); }
function invalidResponse(): never { throw new ApiFailure(502, "invalid_response"); }
