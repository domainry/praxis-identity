import { ApiFailure, responseJSON, responseNoContent } from "./project-client-transport";
import { identityAudience, type PraxisIdentityHost, type SupportedLocale } from "./contracts";

export const rolePermissions = {
  search: "identity.roles.search",
  detail: "identity.roles.governance_detail",
  create: "identity.roles.create",
  update: "identity.roles.update",
  remove: "identity.roles.delete",
  catalog: "identity.permissions.list",
  listPermissions: "identity.role_permissions.list",
  publishPermissions: "identity.role_permissions.publish",
  listFields: "identity.role_field_permissions.list",
  publishFields: "identity.role_field_permissions.publish",
  impact: "identity.roles.impact_preview",
} as const;

export const roleAudiences = ["user", "service", "business_profile", "any"] as const;
export const roleAssignmentModes = ["manual", "request_only", "system_managed"] as const;
export const roleRiskLevels = ["normal", "elevated", "privileged"] as const;
export const roleDataScopes = ["all", "owner", "org", "org_child", "target_org"] as const;

export type RoleAudience = typeof roleAudiences[number];
export type RoleAssignmentMode = typeof roleAssignmentModes[number];
export type RoleRiskLevel = typeof roleRiskLevels[number];
export type RoleDataScope = typeof roleDataScopes[number];
export type RoleStatus = "active" | "disabled";

export interface RoleSummary {
  databaseId: number;
  roleId: string;
  scopeType: "global" | "tenant";
  sourceOwner: string;
  key: string;
  label: string;
  description: string;
  audience: RoleAudience;
  assignmentMode: RoleAssignmentMode;
  riskLevel: RoleRiskLevel;
  status: RoleStatus;
}

export interface RolePage {
  items: RoleSummary[];
  total: number;
  hasNext: boolean;
  nextCursor?: string;
}

export interface RolePermissionGrant {
  permissionKey: string;
  dataScope: RoleDataScope;
}

export interface RoleFieldGrant {
  resource: string;
  field: string;
  visible: boolean;
  editable: boolean;
  masked: boolean;
}

export interface RoleDefinition {
  key: string;
  name: string;
  description: string;
  permissions: RolePermissionGrant[];
  fieldPermissions: RoleFieldGrant[];
  audience: RoleAudience;
  assignmentMode: RoleAssignmentMode;
  riskLevel: RoleRiskLevel;
}

export interface RoleDetail {
  role: RoleSummary;
  definition: RoleDefinition;
  schemaHash: string;
  permissionSetCount: number;
  permissionSetGroupCount: number;
  guardrailCount: number;
  menuCount: number;
  memberCount: number;
  memberUserIds: string[];
}

export interface PermissionCatalogItem {
  key: string;
  moduleKey: string;
  groupKey: string;
  label: string;
  resourceLabel: string;
  actionLabel: string;
  description: string;
  riskLevel: string;
  scopeKind: string;
}

export interface RoleImpact {
  roleKey: string;
  affectedUserCount: number;
  profileTypes: string[];
  addedPermissions: string[];
  removedPermissions: string[];
  affectedObjects: string[];
  affectedActions: string[];
  sensitiveFields: string[];
  highRiskCapabilities: string[];
  scopeChanges: RoleDataScopeChange[];
}

export type RolePublicationDraft =
  | { operation: "permissions"; permissions: RolePermissionGrant[] }
  | { operation: "field_permissions"; fieldPermissions: RoleFieldGrant[] }
  | { operation: "disable" };

export interface RolePreviewProof {
  operation_id: string;
  schema_hash: string;
  expires_at_ms: number;
  proof: string;
}

export interface RolePublicationPreview {
  impact: RoleImpact;
  preview: RolePreviewProof;
}

export interface RoleDataScopeChange {
  permissionKey: string;
  before?: RoleDataScope | "relational_policy";
  after?: RoleDataScope | "relational_policy";
}

export interface RoleCreateInput {
  key: string;
  name: string;
  description: string;
  audience: RoleAudience;
  assignmentMode: RoleAssignmentMode;
  riskLevel: RoleRiskLevel;
  businessReason: string;
}

const basePath = "/api/identity-management/v1/roles";
const identifier = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/;
const digest = /^[a-f0-9]{64}$/;
const roleDefinitionKeys = new Set([
  "key", "name", "description", "i18n", "permissions", "field_permissions", "reference_permissions", "export_rules", "audience",
  "required_binding_key", "assignment_mode", "risk_level", "conflict_role_keys", "grantable_role_keys", "permission_set_keys",
  "permission_set_group_keys", "guardrail_keys", "guardrails", "project_field_permission_override", "project_permission_override",
]);

export function roleClient(host: PraxisIdentityHost) {
  return {
  async list(input: { after?: string; limit?: number; search?: string } = {}, signal?: AbortSignal): Promise<RolePage> {
    const limit = input.limit ?? 50;
    if (!boundedInteger(limit, 1, 100)) throw new ApiFailure(400, "invalid_request");
    const query = new URLSearchParams({ limit: String(limit) });
    if (input.after) query.set("after", input.after);
    if (input.search?.trim()) query.set("search", input.search.trim());
    const response = await host.request({ audience: identityAudience, path: `${basePath}?${query}`, init: { method: "GET", headers: { Accept: "application/json" }, signal } });
    return parseRolePage(await responseJSON(response, 512 * 1024));
  },

  async detail(roleId: string, signal?: AbortSignal): Promise<RoleDetail> {
    const response = await host.request({ audience: identityAudience, path: rolePath(roleId), init: { method: "GET", headers: { Accept: "application/json" }, signal } });
    const hash = response.headers.get("X-Resource-Hash")?.trim();
    if (!hash || !digest.test(hash)) invalidResponse();
    return parseRoleDetail(await responseJSON(response, 512 * 1024), hash);
  },

  async catalog(locale: SupportedLocale, signal?: AbortSignal): Promise<PermissionCatalogItem[]> {
    const response = await host.request({ audience: identityAudience, path: `${basePath}/permission-catalog?locale=${encodeURIComponent(locale)}`, init: { method: "GET", headers: { Accept: "application/json" }, signal } });
    const value = await responseJSON(response, 2 * 1024 * 1024);
    if (!Array.isArray(value) || value.length > 5_000) invalidResponse();
    return value.map(parseCatalogItem);
  },

  async create(input: RoleCreateInput): Promise<void> {
    const response = await host.request({
      audience: identityAudience,
      path: basePath,
      init: { method: "POST", headers: mutationHeaders("empty"), body: JSON.stringify({ role: definitionPayload({ ...input, permissions: [], fieldPermissions: [] }), business_reason: input.businessReason.trim() }) },
    });
    parseMutationRole(await responseJSON(response, 128 * 1024), input.key);
  },

  async update(roleId: string, input: { name: string; description: string; businessReason: string }, schemaHash: string): Promise<void> {
    const response = await host.request({
      audience: identityAudience,
      path: rolePath(roleId),
      init: { method: "PATCH", headers: mutationHeaders(schemaHash), body: JSON.stringify({ name: input.name.trim(), description: input.description.trim(), business_reason: input.businessReason.trim() }) },
    });
    parseMutationRole(await responseJSON(response, 128 * 1024));
  },

  async remove(roleId: string, businessReason: string, preview: RolePreviewProof): Promise<void> {
    const response = await host.request({
      audience: identityAudience,
      path: rolePath(roleId),
      init: { method: "DELETE", headers: mutationHeaders(preview.schema_hash, preview.operation_id), body: JSON.stringify({ business_reason: businessReason.trim(), preview }) },
    });
    await responseNoContent(response);
  },

  async grants(roleId: string, signal?: AbortSignal): Promise<{ items: RolePermissionGrant[]; schemaHash: string }> {
    const response = await host.request({ audience: identityAudience, path: `${rolePath(roleId)}/permissions`, init: { method: "GET", headers: { Accept: "application/json" }, signal } });
    const schemaHash = response.headers.get("X-Resource-Hash")?.trim();
    if (!schemaHash || !digest.test(schemaHash)) invalidResponse();
    const value = await responseJSON(response, 512 * 1024);
    if (!Array.isArray(value) || value.length > 2_000) invalidResponse();
    return { items: value.map(parsePermissionGrant), schemaHash };
  },

  async fields(roleId: string, signal?: AbortSignal): Promise<{ items: RoleFieldGrant[]; schemaHash: string }> {
    const response = await host.request({ audience: identityAudience, path: `${rolePath(roleId)}/field-permissions`, init: { method: "GET", headers: { Accept: "application/json" }, signal } });
    const schemaHash = response.headers.get("X-Resource-Hash")?.trim();
    if (!schemaHash || !digest.test(schemaHash)) invalidResponse();
    const value = await responseJSON(response, 512 * 1024);
    if (!Array.isArray(value) || value.length > 2_000) invalidResponse();
    return { items: value.map(parseFieldGrant), schemaHash };
  },

  async impact(roleId: string, schemaHash: string, draft: RolePublicationDraft): Promise<RolePublicationPreview> {
    if (!digest.test(schemaHash)) throw new ApiFailure(400, "invalid_request");
    const payload = {
      operation: draft.operation, schema_hash: schemaHash,
      ...(draft.operation === "permissions" ? { permissions: draft.permissions.map(permissionPayload) } : {}),
      ...(draft.operation === "field_permissions" ? { field_permissions: draft.fieldPermissions.map(fieldPayload) } : {}),
    };
    const response = await host.request({ audience: identityAudience, path: `${rolePath(roleId)}/impact-preview`, init: { method: "POST", headers: jsonHeaders(), body: JSON.stringify(payload) } });
    const value = await responseJSON(response, 256 * 1024);
    if (!isRecord(value) || !exactKeys(value, ["impact", "preview"])) invalidResponse();
    return { impact: parseImpact(value.impact, roleId), preview: parseRolePreviewProof(value.preview, schemaHash) };
  },

  async publishGrants(roleId: string, items: RolePermissionGrant[], businessReason: string, preview: RolePreviewProof): Promise<string> {
    const response = await host.request({
      audience: identityAudience,
      path: `${rolePath(roleId)}/permissions`,
      init: { method: "PUT", headers: mutationHeaders(preview.schema_hash, preview.operation_id), body: JSON.stringify({ permissions: items.map(permissionPayload), business_reason: businessReason.trim(), preview }) },
    });
    const nextHash = response.headers.get("X-Resource-Hash")?.trim();
    if (!nextHash || !digest.test(nextHash)) invalidResponse();
    const value = await responseJSON(response, 512 * 1024);
    if (!Array.isArray(value) || value.length > 2_000) invalidResponse();
    value.map(parsePermissionGrant);
    return nextHash;
  },

  async publishFields(roleId: string, items: RoleFieldGrant[], businessReason: string, preview: RolePreviewProof): Promise<string> {
    const response = await host.request({
      audience: identityAudience,
      path: `${rolePath(roleId)}/field-permissions`,
      init: { method: "PUT", headers: mutationHeaders(preview.schema_hash, preview.operation_id), body: JSON.stringify({ field_permissions: items.map(fieldPayload), business_reason: businessReason.trim(), preview }) },
    });
    const nextHash = response.headers.get("X-Resource-Hash")?.trim();
    if (!nextHash || !digest.test(nextHash)) invalidResponse();
    const value = await responseJSON(response, 512 * 1024);
    if (!Array.isArray(value) || value.length > 2_000) invalidResponse();
    value.map(parseFieldGrant);
    return nextHash;
  },
  };
}

export type RoleProjectClient = ReturnType<typeof roleClient>;

export function parseRolePage(value: unknown): RolePage {
  if (!isRecord(value) || !(exactKeys(value, ["items", "page_size", "total", "has_next"]) || exactKeys(value, ["items", "page_size", "total", "has_next", "next_id"])) ||
      !Array.isArray(value.items) || value.items.length > 100 || !boundedInteger(value.page_size, 1, 100) || !nonNegativeInteger(value.total) ||
      value.total < value.items.length || typeof value.has_next !== "boolean") invalidResponse();
  if ((value.has_next && !validIdentifier(value.next_id)) || (!value.has_next && value.next_id !== undefined)) invalidResponse();
  return { items: value.items.map(parseRoleSummary), total: value.total, hasNext: value.has_next, ...(typeof value.next_id === "string" ? { nextCursor: value.next_id } : {}) };
}

export function parseRoleSummary(value: unknown): RoleSummary {
  if (!isRecord(value) || !exactKeys(value, ["id", "role_id", "scope_type", "source_owner", "key", "label", "description", "definition", "status"]) ||
      !positiveInteger(value.id) || !validIdentifier(value.role_id) || (value.scope_type !== "global" && value.scope_type !== "tenant") ||
      !validIdentifier(value.source_owner) || !validIdentifier(value.key) || !plainText(value.label, 1, 256) || !plainText(value.description, 0, 2_048) ||
      (value.status !== "active" && value.status !== "disabled")) invalidResponse();
  const definition = parseRoleDefinition(value.definition);
  if (definition.key !== value.key) invalidResponse();
  return {
    databaseId: value.id, roleId: value.role_id, scopeType: value.scope_type, sourceOwner: value.source_owner, key: value.key,
    label: value.label, description: value.description, audience: definition.audience, assignmentMode: definition.assignmentMode,
    riskLevel: definition.riskLevel, status: value.status,
  };
}

function parseRoleDetail(value: unknown, schemaHash: string): RoleDetail {
  if (!isRecord(value) || !exactKeys(value, ["role", "definition", "permission_sets", "permission_set_groups", "guardrails", "permissions", "field_permissions", "export_rules", "menus", "members"]) ||
      !boundedRecordArray(value.permission_sets, 1_000) || !boundedRecordArray(value.permission_set_groups, 1_000) || !boundedRecordArray(value.guardrails, 1_000) ||
      !Array.isArray(value.permissions) || value.permissions.length > 2_000 || !Array.isArray(value.field_permissions) || value.field_permissions.length > 2_000 ||
      !boundedRecordArray(value.export_rules, 2_000) || !boundedRecordArray(value.menus, 2_000) || !Array.isArray(value.members) || value.members.length > 10_000) invalidResponse();
  const role = parseRoleSummary(value.role);
  const definition = parseRoleDefinition(value.definition);
  const grants = value.permissions.map(parsePermissionGrant);
  const fields = value.field_permissions.map(parseFieldGrant);
  if (definition.key !== role.key || !sameGrants(definition.permissions, grants) || !sameFields(definition.fieldPermissions, fields)) invalidResponse();
  const memberUserIds = value.members.map(parseMemberAssignment);
  return {
    role, definition, schemaHash, permissionSetCount: value.permission_sets.length, permissionSetGroupCount: value.permission_set_groups.length,
    guardrailCount: value.guardrails.length, menuCount: value.menus.length, memberCount: memberUserIds.length, memberUserIds: memberUserIds.slice(0, 20),
  };
}

function parseRoleDefinition(value: unknown): RoleDefinition {
  if (!isRecord(value) || !Object.keys(value).every((key) => roleDefinitionKeys.has(key)) ||
      !validIdentifier(value.key) || !plainText(value.name, 1, 256) || (value.description !== undefined && !plainText(value.description, 0, 2_048)) ||
      !Array.isArray(value.permissions) || value.permissions.length > 2_000 || (value.field_permissions !== undefined && (!Array.isArray(value.field_permissions) || value.field_permissions.length > 2_000)) ||
      !roleAudiences.includes(value.audience as RoleAudience) || !roleAssignmentModes.includes(value.assignment_mode as RoleAssignmentMode) || !roleRiskLevels.includes(value.risk_level as RoleRiskLevel)) invalidResponse();
  for (const key of ["reference_permissions", "export_rules", "conflict_role_keys", "grantable_role_keys", "permission_set_keys", "permission_set_group_keys", "guardrail_keys", "guardrails"] as const) {
    if (value[key] !== undefined && (!Array.isArray(value[key]) || value[key].length > 2_000)) invalidResponse();
  }
  if (value.i18n !== undefined && !isRecord(value.i18n)) invalidResponse();
  if (value.required_binding_key !== undefined && !validIdentifier(value.required_binding_key)) invalidResponse();
  if (value.project_field_permission_override !== undefined && typeof value.project_field_permission_override !== "boolean") invalidResponse();
  if (value.project_permission_override !== undefined && typeof value.project_permission_override !== "boolean") invalidResponse();
  return {
    key: value.key, name: value.name, description: typeof value.description === "string" ? value.description : "",
    permissions: value.permissions.map(parseDefinitionPermission), fieldPermissions: Array.isArray(value.field_permissions) ? value.field_permissions.map(parseDefinitionField) : [],
    audience: value.audience as RoleAudience, assignmentMode: value.assignment_mode as RoleAssignmentMode, riskLevel: value.risk_level as RoleRiskLevel,
  };
}

function parseDefinitionPermission(value: unknown): RolePermissionGrant {
  if (!isRecord(value) || !(exactKeys(value, ["permission_key", "data_scope"]) || exactKeys(value, ["permission_key", "data_scope", "audit_denial"])) ||
      (value.audit_denial !== undefined && typeof value.audit_denial !== "boolean")) invalidResponse();
  return parsePermissionGrant({ role_id: "role_projection", ...value });
}

function parseDefinitionField(value: unknown): RoleFieldGrant {
  if (!isRecord(value) || !Object.keys(value).every((key) => ["object_key", "field_key", "read", "write", "export", "masked", "reason", "audit_denial", "policies"].includes(key)) ||
      !validIdentifier(value.object_key) || !validIdentifier(value.field_key) || typeof value.read !== "boolean" || typeof value.write !== "boolean" || typeof value.export !== "boolean" ||
      (value.masked !== undefined && typeof value.masked !== "boolean") || value.write && !value.read) invalidResponse();
  return { resource: value.object_key, field: value.field_key, visible: value.read, editable: value.write, masked: value.masked === true };
}

function parsePermissionGrant(value: unknown): RolePermissionGrant {
  if (!isRecord(value) || !Object.keys(value).every((key) => ["role_id", "permission_key", "data_scope", "audit_denial"].includes(key)) ||
      !validIdentifier(value.role_id) || !validIdentifier(value.permission_key) || !roleDataScopes.includes(value.data_scope as RoleDataScope) ||
      (value.audit_denial !== undefined && typeof value.audit_denial !== "boolean")) invalidResponse();
  return { permissionKey: value.permission_key, dataScope: value.data_scope as RoleDataScope };
}

function parseFieldGrant(value: unknown): RoleFieldGrant {
  if (!isRecord(value) || !Object.keys(value).every((key) => ["resource", "field", "visible", "editable", "masked", "policies"].includes(key)) ||
      !validIdentifier(value.resource) || !validIdentifier(value.field) || typeof value.visible !== "boolean" || typeof value.editable !== "boolean" || value.editable && !value.visible ||
      (value.masked !== undefined && typeof value.masked !== "boolean") || (value.policies !== undefined && (!Array.isArray(value.policies) || value.policies.length > 100))) invalidResponse();
  return { resource: value.resource, field: value.field, visible: value.visible, editable: value.editable, masked: value.masked === true };
}

function parseCatalogItem(value: unknown): PermissionCatalogItem {
  const allowed = ["key", "module_key", "group_key", "label", "system", "resource", "resource_label", "action", "category", "description", "source_type", "source_action_key", "object_key", "scope_kind", "default_locale", "i18n", "action_label", "risk_level", "approval_required", "assurance_required", "lifecycle_status", "definition_status", "enabled", "source_kind", "source_owner", "definition_hash", "source_snapshot_hash", "action_usage_status", "grant_mode", "action_usages"];
  if (!isRecord(value) || !Object.keys(value).every((key) => allowed.includes(key)) || !validIdentifier(value.key) || !validIdentifier(value.module_key) ||
      !validIdentifier(value.group_key) || !plainText(value.label, 1, 256) || !plainText(value.resource_label, 1, 256) || !plainText(value.action, 1, 128) ||
      typeof value.enabled !== "boolean" || value.enabled !== true || !plainText(value.scope_kind, 1, 128) || !plainText(value.grant_mode, 1, 128) ||
      (value.description !== undefined && !plainText(value.description, 0, 2_048)) || (value.action_label !== undefined && !plainText(value.action_label, 0, 256)) ||
      (value.action_usages !== undefined && (!Array.isArray(value.action_usages) || value.action_usages.length > 100)) || (value.i18n !== undefined && !isRecord(value.i18n))) invalidResponse();
  return { key: value.key, moduleKey: value.module_key, groupKey: value.group_key, label: value.label, resourceLabel: value.resource_label, actionLabel: typeof value.action_label === "string" ? value.action_label : value.action, description: typeof value.description === "string" ? value.description : "", riskLevel: String(value.risk_level ?? "normal"), scopeKind: value.scope_kind };
}

function parseImpact(value: unknown, key: string): RoleImpact {
  if (!isRecord(value) || !exactKeys(value, ["role_key", "affected_user_count", "profile_types", "added_permissions", "removed_permissions", "affected_objects", "affected_actions", "sensitive_fields", "high_risk_capabilities", "scope_changes"]) ||
      value.role_key !== key || !nonNegativeInteger(value.affected_user_count)) invalidResponse();
  const arrays = ["profile_types", "added_permissions", "removed_permissions", "affected_objects", "affected_actions", "sensitive_fields", "high_risk_capabilities"] as const;
  for (const name of arrays) if (!boundedStrings(value[name], 2_000)) invalidResponse();
  if (!Array.isArray(value.scope_changes) || value.scope_changes.length > 2_000) invalidResponse();
  const scopeChanges = value.scope_changes.map(parseRoleDataScopeChange);
  if (new Set(scopeChanges.map((change) => change.permissionKey)).size !== scopeChanges.length) invalidResponse();
  return { roleKey: key, affectedUserCount: value.affected_user_count, profileTypes: value.profile_types as string[], addedPermissions: value.added_permissions as string[], removedPermissions: value.removed_permissions as string[], affectedObjects: value.affected_objects as string[], affectedActions: value.affected_actions as string[], sensitiveFields: value.sensitive_fields as string[], highRiskCapabilities: value.high_risk_capabilities as string[], scopeChanges };
}

function parseRoleDataScopeChange(value: unknown): RoleDataScopeChange {
  if (!isRecord(value) || !Object.prototype.hasOwnProperty.call(value, "permission_key") || !allowedKeys(value, ["permission_key", "before", "after"]) ||
      !validIdentifier(value.permission_key) || value.before !== undefined && !validScopeDescriptor(value.before) ||
      value.after !== undefined && !validScopeDescriptor(value.after) || value.before === undefined && value.after === undefined || value.before === value.after) invalidResponse();
  return {
    permissionKey: value.permission_key,
    ...(typeof value.before === "string" ? { before: value.before as RoleDataScope | "relational_policy" } : {}),
    ...(typeof value.after === "string" ? { after: value.after as RoleDataScope | "relational_policy" } : {}),
  };
}

function validScopeDescriptor(value: unknown): value is RoleDataScope | "relational_policy" {
  return value === "relational_policy" || roleDataScopes.includes(value as RoleDataScope);
}

function parseMemberAssignment(value: unknown): string {
  if (!isRecord(value) || !Object.keys(value).every((key) => ["user_id", "role_id", "binding_key", "profile_id", "source", "status", "valid_from", "valid_until", "grant_reason", "expires_at"].includes(key)) ||
      !validIdentifier(value.user_id) || !validIdentifier(value.role_id)) invalidResponse();
  return value.user_id;
}

function definitionPayload(value: RoleDefinition | (RoleCreateInput & { permissions: RolePermissionGrant[]; fieldPermissions: RoleFieldGrant[] })): Record<string, unknown> {
  return { key: value.key.trim(), name: value.name.trim(), ...(value.description.trim() ? { description: value.description.trim() } : {}), permissions: value.permissions.map(permissionPayload), ...(value.fieldPermissions.length ? { field_permissions: value.fieldPermissions.map((item) => ({ object_key: item.resource, field_key: item.field, read: item.visible, write: item.editable, export: item.visible, ...(item.masked ? { masked: true } : {}) })) } : {}), audience: value.audience, assignment_mode: value.assignmentMode, risk_level: value.riskLevel };
}

function permissionPayload(value: RolePermissionGrant): Record<string, unknown> { return { permission_key: value.permissionKey, data_scope: value.dataScope }; }
function fieldPayload(value: RoleFieldGrant): Record<string, unknown> { return { resource: value.resource, field: value.field, visible: value.visible, editable: value.editable, ...(value.masked ? { masked: true } : {}) }; }

function parseMutationRole(value: unknown, expectedKey?: string): void {
  const definition = parseRoleDefinition(value);
  if (expectedKey && definition.key !== expectedKey) invalidResponse();
}

function rolePath(roleId: string): string { if (!validIdentifier(roleId)) throw new ApiFailure(400, "invalid_request"); return `${basePath}/${encodeURIComponent(roleId)}`; }

export function parseRolePreviewProof(value: unknown, schemaHash: string): RolePreviewProof {
  if (!isRecord(value) || !exactKeys(value, ["operation_id", "schema_hash", "expires_at_ms", "proof"]) ||
      typeof value.operation_id !== "string" || !/^role-preview\.[A-Za-z0-9_-]{22}$/.test(value.operation_id) ||
      value.schema_hash !== schemaHash || !positiveInteger(value.expires_at_ms) ||
      typeof value.proof !== "string" || !/^[A-Za-z0-9_-]{43}$/.test(value.proof)) invalidResponse();
  return { operation_id: value.operation_id, schema_hash: schemaHash, expires_at_ms: value.expires_at_ms, proof: value.proof };
}

function mutationHeaders(schemaHash: string, idempotencyKey = `praxis-identity_role_${crypto.randomUUID()}`): Headers {
  if (schemaHash !== "empty" && !digest.test(schemaHash)) throw new ApiFailure(400, "invalid_request");
  return new Headers({
    Accept: "application/json",
    "Content-Type": "application/json",
    "Builder-Task-ID": `role-change.${idempotencyKey}`,
    "Idempotency-Key": idempotencyKey,
    "Expected-Schema-Hash": schemaHash,
  });
}
function jsonHeaders(): Headers { return new Headers({ Accept: "application/json", "Content-Type": "application/json" }); }

function sameGrants(left: RolePermissionGrant[], right: RolePermissionGrant[]): boolean { return JSON.stringify([...left].sort(grantSort)) === JSON.stringify([...right].sort(grantSort)); }
function sameFields(left: RoleFieldGrant[], right: RoleFieldGrant[]): boolean { return JSON.stringify([...left].sort(fieldSort)) === JSON.stringify([...right].sort(fieldSort)); }
function grantSort(left: RolePermissionGrant, right: RolePermissionGrant): number { return left.permissionKey.localeCompare(right.permissionKey); }
function fieldSort(left: RoleFieldGrant, right: RoleFieldGrant): number { return `${left.resource}.${left.field}`.localeCompare(`${right.resource}.${right.field}`); }

function validIdentifier(value: unknown): value is string { return typeof value === "string" && identifier.test(value); }
function plainText(value: unknown, minimum: number, maximum: number): value is string { return typeof value === "string" && value.length >= minimum && value.length <= maximum && !/[\u0000\r\n<>]/.test(value); }
function positiveInteger(value: unknown): value is number { return typeof value === "number" && Number.isSafeInteger(value) && value > 0; }
function nonNegativeInteger(value: unknown): value is number { return typeof value === "number" && Number.isSafeInteger(value) && value >= 0; }
function boundedInteger(value: unknown, minimum: number, maximum: number): value is number { return typeof value === "number" && Number.isSafeInteger(value) && value >= minimum && value <= maximum; }
function boundedRecordArray(value: unknown, maximum: number): value is Array<Record<string, unknown>> { return Array.isArray(value) && value.length <= maximum && value.every(isRecord); }
function boundedStrings(value: unknown, maximum: number): value is string[] { return Array.isArray(value) && value.length <= maximum && value.every((item) => plainText(item, 1, 512)); }
function isRecord(value: unknown): value is Record<string, unknown> { return typeof value === "object" && value !== null && !Array.isArray(value); }
function exactKeys(value: Record<string, unknown>, expected: readonly string[]): boolean { const keys = Object.keys(value); return keys.length === expected.length && expected.every((key) => Object.prototype.hasOwnProperty.call(value, key)); }
function allowedKeys(value: Record<string, unknown>, allowed: readonly string[]): boolean { return Object.keys(value).every((key) => allowed.includes(key)); }
function invalidResponse(): never { throw new ApiFailure(502, "invalid_response"); }
