import React from "react";
import test from "node:test";
import assert from "node:assert/strict";
import { render, fireEvent, screen } from "@testing-library/react";
import { OrganizationTree } from "./components/OrganizationTree";
import { organizationTree } from "./organizations";
import { translator } from "./i18n";
import { checkTree, checkInheritance, planMove } from "./OrganizationMove";
import type { OrganizationUnit, memberClient } from "./project-client";
function org(id: string, ...parents: string[]): OrganizationUnit {
  return {
    organizationUnitId: id,
    name: id,
    code: id,
    status: "active",
    parentId: parents.at(-1),
    ancestorIds: parents,
    depth: parents.length,
    path: "/" + [...parents, id].join("/"),
    sortOrder: 0,
    databaseId: 1,
    nodeType: "department",
  };
}
const units = [org("sales"), org("eng"), org("design", "sales"), org("web", "sales", "design")];
const next = [org("sales"), org("eng"), org("design", "eng"), org("web", "eng", "design")];
test("dragging within the tree proposes a move, external drops ignored", () => {
  const moves: string[][] = [];
  render(
    <OrganizationTree
      tree={organizationTree(units)}
      current=""
      select={() => {}}
      i18n={translator("zh-CN")}
      move={(a, b) => moves.push([a, b])}
    />,
  );
  const target = screen.getByText("eng");
  const dataTransfer = { setData() {} };
  fireEvent.drop(target, { dataTransfer });
  fireEvent.dragStart(screen.getByText("design"), { dataTransfer });
  fireEvent.dragOver(target, { dataTransfer });
  fireEvent.drop(target, { dataTransfer });
  assert.deepEqual(moves, [["design", "eng"]]);
});
test("rejects cycles and stale descendants, checks both sets of inherited permissions", async () => {
  assert.throws(() => planMove(units, "design", "web"));
  assert.throws(() => planMove(units, "design", "design"));
  const plan = planMove(units, "design", "eng");
  assert.equal(checkTree(plan, next), true);
  assert.equal(checkTree(plan, [...next.slice(0, 3), units[3]!]), false);
  const client = {
    listActiveOptions: async () => next.map((o) => ({ organizationId: o.name, userId: o.name, name: o.name })),
    effectiveAccess: async (id: string) => ({
      organizationId: id,
      path: next.find((o) => o.name === id)?.path,
      known: true,
      inherited: ["users.read"],
    }),
  } as unknown as ReturnType<typeof memberClient>;
  const details = await checkInheritance(plan, next, client, new AbortController().signal);
  assert.match(details[0]!, /sales.*移出.*users.read/);
  assert.match(details[1]!, /eng.*新增.*users.read/);
  assert.equal(details.length, 4);
});
