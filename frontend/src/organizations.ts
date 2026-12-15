import type { OrganizationUnit } from "./project-client";
import type { Choice } from "./choice";

export function organizationTree(units: OrganizationUnit[]) {
  const byId = new Map(units.map(unit => [unit.organizationUnitId, unit]));
  const children = new Map<string, OrganizationUnit[]>();
  for (const unit of units) {
    const parent = unit.parentId && byId.has(unit.parentId) ? unit.parentId : "";
    if (!children.has(parent)) children.set(parent, []);
    children.get(parent)!.push(unit);
  }
  for (const group of children.values()) group.sort((a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name));
  const nodes: { unit: OrganizationUnit; path: string; parents: string[] }[] = [];
  const visit = (parent: string, parents: string[], names: string[]) => {
    for (const unit of children.get(parent) ?? []) {
      const next = [...names, unit.name];
      nodes.push({ unit, path: next.join(" / "), parents });
      visit(unit.organizationUnitId, [...parents, unit.organizationUnitId], next);
    }
  };
  visit("", [], []);
  const paths = new Map(nodes.map(({ unit, path }) => [unit.organizationUnitId, path]));
  return { byId, children, nodes, paths };
}

export function organizationChoices(units: OrganizationUnit[], editing?: OrganizationUnit): Choice[] {
  return organizationTree(units).nodes.flatMap(({ unit, path, parents }) => {
    const id = unit.organizationUnitId;
    if (editing && (id === editing.organizationUnitId || parents.includes(editing.organizationUnitId) ||
        unit.ancestorIds.includes(editing.organizationUnitId))) return [];
    if (unit.status !== "active" && id !== editing?.parentId) return [];
    return [{ value: id, label: unit.name, detail: parents.length ? path + " · " + unit.code : unit.code,
      meta: { depth: String(parents.length) } }];
  });
}
