import { ApiFailure, responseJSON } from "./project-client-transport";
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

export interface OrganizationListQuery {
  afterId?: string;
  pageSize?: number;
  search?: string;
  status?: OrganizationStatus;
}

export interface OrganizationPage {
  items: OrganizationUnit[];
  pageSize: number;
  total: number;
  hasNext: boolean;
  nextId?: string;
}

const basePath = "/api/identity-management/v1/organization-units/";
const identifier = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/;
const resourceHash = /^(?:empty|[a-f0-9]{64})$/;

export function organizationClient(host: PraxisIdentityHost) {
  const list = async (query: OrganizationListQuery = {}, signal?: AbortSignal): Promise<OrganizationPage> => {
    const parameters = organizationListParameters(query);
    const response = await host.request({
      audience: identityAudience,
      path: parameters.size === 0 ? basePath : `${basePath}?${parameters.toString()}`,
      init: { method: "GET", headers: { Accept: "application/json" }, signal },
    });
    const value = await responseJSON(response, 512 * 1024);
    return parseOrganizationPage(value);
  };
  return {
    list,

    async listActiveOptions(signal?: AbortSignal): Promise<OrganizationUnit[]> {
      const items: OrganizationUnit[] = [];
      let afterId: string | undefined;
      const seen = new Set<string>();
      do {
        const page = await list({ ...(afterId ? { afterId } : {}), pageSize: 200, status: "active" }, signal);
        items.push(...page.items);
        if (!page.hasNext) return items.sort((left, right) => left.path.localeCompare(right.path));
        if (!page.nextId || seen.has(page.nextId)) throw new ApiFailure(502, "invalid_response");
        seen.add(page.nextId);
        afterId = page.nextId;
      } while (!signal?.aborted);
      throw new DOMException("The operation was aborted", "AbortError");
    },

    async create(input: OrganizationUnitInput): Promise<OrganizationUnit> {
      const organizationUnitId = `orgunit_${crypto.randomUUID().replaceAll("-", "")}`;
      const operation = operationHeaders("organization-unit-create", "empty");
      const response = await host.request({
        audience: identityAudience,
        path: basePath,
        init: {
          method: "POST",
          headers: operation.headers,
          body: JSON.stringify(toCreatePayload(organizationUnitId, input)),
        },
      });
      return validateAuthoringResponse(response, await responseJSON(response, 64 * 1024), organizationUnitId);
    },

    async update(current: OrganizationUnit, input: OrganizationUnitInput & { status?: OrganizationStatus }): Promise<OrganizationUnit> {
      const path = `${basePath}${encodeURIComponent(current.organizationUnitId)}`;
      const currentResponse = await host.request({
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
      const response = await host.request({
        audience: identityAudience,
        path,
        init: {
          method: "PATCH",
          headers: operation.headers,
          body: JSON.stringify({
            code: input.code,
            name: input.name,
            node_type: input.nodeType,
            ...(input.parentId ? { parent_id: input.parentId } : {}),
            sort_order: input.sortOrder,
            status: input.status ?? latest.status,
          }),
        },
      });
      return validateAuthoringResponse(response, await responseJSON(response, 64 * 1024), current.organizationUnitId);
    },
  };
}

function organizationListParameters(query: OrganizationListQuery): URLSearchParams {
  const parameters = new URLSearchParams();
  if (query.afterId !== undefined) {
    if (!/^[1-9][0-9]{0,18}$/.test(query.afterId)) throw new ApiFailure(400, "invalid_query");
    parameters.set("after_id", query.afterId);
  }
  const pageSize = query.pageSize ?? 50;
  if (!Number.isSafeInteger(pageSize) || pageSize < 1 || pageSize > 200) throw new ApiFailure(400, "invalid_query");
  parameters.set("page_size", String(pageSize));
  const search = query.search?.trim() ?? "";
  if (search) {
    if (!boundedPlainText(search, 1, 256)) throw new ApiFailure(400, "invalid_query");
    parameters.set("search", search);
  }
  if (query.status) parameters.set("filters", JSON.stringify({ status: query.status }));
  return parameters;
}

function parseOrganizationPage(value: unknown): OrganizationPage {
  if (!isRecord(value)) invalidResponse();
  const nextPresent = Object.prototype.hasOwnProperty.call(value, "next_id");
  const expected = ["items", "page_size", "total", "has_next", ...(nextPresent ? ["next_id"] : [])];
  if (
    !exactKeys(value, expected) ||
    !Array.isArray(value.items) ||
    !boundedInteger(value.page_size, 1, 200) ||
    !nonNegativeInteger(value.total) ||
    typeof value.has_next !== "boolean" ||
    value.items.length > value.page_size || value.items.length > value.total ||
    (value.has_next && (!nextPresent || typeof value.next_id !== "string" || !/^[1-9][0-9]{0,18}$/.test(value.next_id))) ||
    (!value.has_next && nextPresent)
  ) invalidResponse();
  const items = value.items.map(parseOrganizationUnit);
  if (value.has_next && (items.length === 0 || value.next_id !== String(items[items.length - 1]?.databaseId))) invalidResponse();
  return {
    items,
    pageSize: value.page_size,
    total: value.total,
    hasNext: value.has_next,
    ...(value.has_next ? { nextId: value.next_id as string } : {}),
  };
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

function toCreatePayload(organizationUnitId: string, input: OrganizationUnitInput): Record<string, unknown> {
  return {
    organization_unit_id: organizationUnitId,
    code: input.code,
    name: input.name,
    node_type: input.nodeType,
    ...(input.parentId ? { parent_id: input.parentId } : {}),
    sort_order: input.sortOrder,
  };
}

function validateAuthoringResponse(response: Response, value: unknown, expectedOrganizationUnitId: string): OrganizationUnit {
  const headerHash = response.headers.get("X-Resource-Hash")?.trim() ?? "";
  if (!resourceHash.test(headerHash) || headerHash === "empty") invalidResponse();
  if (!isRecord(value) || !exactKeys(value, ["resource", "resource_hash"]) || value.resource_hash !== headerHash || !isRecord(value.resource)) invalidResponse();
  const resource = value.resource;
  const parentPresent = Object.prototype.hasOwnProperty.call(resource, "parent_id");
  const expected = ["id", "organization_unit_id", "code", "name", "node_type", ...(parentPresent ? ["parent_id"] : []), "path", "ancestor_ids", "depth", "sort_order", "status"];
  if (
    !exactKeys(resource, expected) ||
    !nonNegativeInteger(resource.id) ||
    !validIdentifier(resource.organization_unit_id) || resource.organization_unit_id !== expectedOrganizationUnitId ||
    !boundedPlainText(resource.code, 1, 128) || !boundedPlainText(resource.name, 1, 256) ||
    !organizationNodeTypes.includes(resource.node_type as OrganizationNodeType) ||
    (parentPresent && resource.parent_id !== null && !validIdentifier(resource.parent_id)) ||
    typeof resource.path !== "string" || resource.path.length > 2_048 || /[\u0000\r\n<>]/.test(resource.path) ||
    !Array.isArray(resource.ancestor_ids) || resource.ancestor_ids.length > 64 || !resource.ancestor_ids.every(validIdentifier) ||
    !nonNegativeInteger(resource.depth) || resource.depth > 64 ||
    !boundedInteger(resource.sort_order, -1_000_000, 1_000_000) ||
    (resource.status !== "active" && resource.status !== "disabled")
  ) invalidResponse();
  return parseOrganizationUnit(resource);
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
