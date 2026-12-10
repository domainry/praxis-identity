import { ApiFailure, responseJSON } from "./api";
import { identityAudience, type PraxisIdentityHost } from "./contracts";

export const organizationPermissions = {
  read: "identity.organization_units.list",
  get: "identity.organization_units.get",
  create: "identity.organization_units.create",
  update: "identity.organization_units.update",
} as const;

export const organizationNodeTypes = [
  "company",
  "division",
  "department",
  "team",
  "region",
  "store",
  "warehouse",
] as const;

export type OrganizationNodeType = typeof organizationNodeTypes[number];
export type OrganizationStatus = "active" | "disabled";

export interface OrganizationUnit {
  databaseId: number;
  organizationUnitId: string;
  code: string;
  name: string;
  nodeType: OrganizationNodeType;
  parentId?: string;
  path: string;
  ancestorIds: string[];
  depth: number;
  sortOrder: number;
  status: OrganizationStatus;
}

export interface OrganizationUnitInput {
  code: string;
  name: string;
  nodeType: OrganizationNodeType;
  parentId?: string;
  sortOrder: number;
}

const basePath = "/praxis/management/organization-units/";
const identifier = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/;
const resourceHash = /^(?:empty|[a-f0-9]{64})$/;

export class OrganizationClient {
  constructor(private readonly host: PraxisIdentityHost) {}

  async list(signal?: AbortSignal): Promise<OrganizationUnit[]> {
    const response = await this.host.request({
      audience: identityAudience,
      path: basePath,
      init: { method: "GET", headers: { Accept: "application/json" }, signal },
    });
    const value = await responseJSON(response, 512 * 1024);
    if (!Array.isArray(value) || value.length > 2_000) invalidResponse();
    return value.map(parseOrganizationUnit);
  }

  async create(input: OrganizationUnitInput): Promise<string> {
    const organizationUnitId = `orgunit_${crypto.randomUUID().replaceAll("-", "")}`;
    const operation = operationHeaders("organization-unit-create", "empty");
    const response = await this.host.request({
      audience: identityAudience,
      path: basePath,
      init: {
        method: "POST",
        headers: operation.headers,
        body: JSON.stringify(toPayload(organizationUnitId, input, "active")),
      },
    });
    validateAuthoringResponse(response, await responseJSON(response, 64 * 1024), organizationUnitId);
    return organizationUnitId;
  }

  async update(current: OrganizationUnit, input: OrganizationUnitInput & { status?: OrganizationStatus }): Promise<string> {
    const path = `${basePath}${encodeURIComponent(current.organizationUnitId)}`;
    const currentResponse = await this.host.request({
      audience: identityAudience,
      path,
      init: { method: "GET", headers: { Accept: "application/json" } },
    });
    const latest = parseOrganizationUnit(await responseJSON(currentResponse, 64 * 1024));
    if (latest.organizationUnitId !== current.organizationUnitId) invalidResponse();
    if (!sameOrganizationSnapshot(current, latest)) throw new ApiFailure(409, "resource_conflict");
    const expectedHash = currentResponse.headers.get("X-Resource-Hash")?.trim() ?? "";
    if (!resourceHash.test(expectedHash) || expectedHash === "empty") invalidResponse();
    const operation = operationHeaders("organization-unit-update", expectedHash);
    const response = await this.host.request({
      audience: identityAudience,
      path,
      init: {
        method: "PATCH",
        headers: operation.headers,
        body: JSON.stringify({
          id: latest.databaseId,
          organization_unit_id: latest.organizationUnitId,
          code: input.code,
          name: input.name,
          node_type: input.nodeType,
          ...(input.parentId ? { parent_id: input.parentId } : {}),
          path: latest.path,
          ancestor_ids: latest.ancestorIds,
          depth: latest.depth,
          sort_order: input.sortOrder,
          status: input.status ?? latest.status,
        }),
      },
    });
    validateAuthoringResponse(response, await responseJSON(response, 64 * 1024), current.organizationUnitId);
    return current.organizationUnitId;
  }
}

function sameOrganizationSnapshot(left: OrganizationUnit, right: OrganizationUnit): boolean {
  return left.databaseId === right.databaseId &&
    left.organizationUnitId === right.organizationUnitId &&
    left.code === right.code &&
    left.name === right.name &&
    left.nodeType === right.nodeType &&
    left.parentId === right.parentId &&
    left.path === right.path &&
    left.depth === right.depth &&
    left.sortOrder === right.sortOrder &&
    left.status === right.status &&
    left.ancestorIds.length === right.ancestorIds.length &&
    left.ancestorIds.every((value, index) => value === right.ancestorIds[index]);
}

function operationHeaders(owner: string, expectedHash: string): { headers: Headers } {
  const idempotencyKey = `praxis-identity_${owner}_${crypto.randomUUID()}`;
  return {
    headers: new Headers({
      Accept: "application/json",
      "Content-Type": "application/json",
      "Builder-Task-ID": `${owner}.${idempotencyKey}`,
      "Idempotency-Key": idempotencyKey,
      "Expected-Schema-Hash": expectedHash,
    }),
  };
}

function toPayload(organizationUnitId: string, input: OrganizationUnitInput, status: OrganizationStatus): Record<string, unknown> {
  return {
    organization_unit_id: organizationUnitId,
    code: input.code,
    name: input.name,
    node_type: input.nodeType,
    ...(input.parentId ? { parent_id: input.parentId } : {}),
    ancestor_ids: [],
    depth: 0,
    sort_order: input.sortOrder,
    status,
  };
}

function validateAuthoringResponse(response: Response, value: unknown, expectedOrganizationUnitId: string): void {
  const headerHash = response.headers.get("X-Resource-Hash")?.trim() ?? "";
  if (!resourceHash.test(headerHash) || headerHash === "empty") invalidResponse();
  if (isRecord(value) && exactKeys(value, ["resource", "resource_hash"])) {
    if (value.resource_hash !== headerHash || !isRecord(value.resource) || value.resource.organization_unit_id !== expectedOrganizationUnitId) invalidResponse();
    return;
  }
  if (!isRecord(value) || value.organization_unit_id !== expectedOrganizationUnitId) invalidResponse();
}

export function parseOrganizationUnit(value: unknown): OrganizationUnit {
  if (!isRecord(value)) invalidResponse();
  const parentPresent = Object.prototype.hasOwnProperty.call(value, "parent_id");
  const expected = ["id", "organization_unit_id", "code", "name", "node_type", ...(parentPresent ? ["parent_id"] : []), "path", "ancestor_ids", "depth", "sort_order", "status"];
  if (
    !exactKeys(value, expected) ||
    !nonNegativeInteger(value.id) ||
    !validIdentifier(value.organization_unit_id) ||
    !boundedPlainText(value.code, 1, 128) ||
    !boundedPlainText(value.name, 1, 256) ||
    !organizationNodeTypes.includes(value.node_type as OrganizationNodeType) ||
    (parentPresent && value.parent_id !== null && !validIdentifier(value.parent_id)) ||
    !boundedPlainText(value.path, 1, 2_048) ||
    !Array.isArray(value.ancestor_ids) || value.ancestor_ids.length > 64 || !value.ancestor_ids.every(validIdentifier) ||
    !nonNegativeInteger(value.depth) || value.depth > 64 ||
    !boundedInteger(value.sort_order, -1_000_000, 1_000_000) ||
    (value.status !== "active" && value.status !== "disabled")
  ) invalidResponse();
  return {
    databaseId: value.id,
    organizationUnitId: value.organization_unit_id,
    code: value.code,
    name: value.name,
    nodeType: value.node_type as OrganizationNodeType,
    ...(typeof value.parent_id === "string" ? { parentId: value.parent_id } : {}),
    path: value.path,
    ancestorIds: [...value.ancestor_ids],
    depth: value.depth,
    sortOrder: value.sort_order,
    status: value.status,
  };
}

function validIdentifier(value: unknown): value is string {
  return typeof value === "string" && identifier.test(value);
}

function boundedPlainText(value: unknown, minimum: number, maximum: number): value is string {
  return typeof value === "string" && value.length >= minimum && value.length <= maximum && !/[\u0000\r\n<>]/.test(value);
}

function nonNegativeInteger(value: unknown): value is number {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= 0;
}

function boundedInteger(value: unknown, minimum: number, maximum: number): value is number {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= minimum && value <= maximum;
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
