import React, { useEffect, useMemo, useState } from "react";
import type { PraxisIdentityHost } from "./contracts";
import { organizationClient, memberClient, memberPermissions, type OrganizationUnit } from "./project-client";
import { Dialog, DialogContent, Button } from "./components/ui";

export function planMove(units: OrganizationUnit[], from: string, to: string) {
  const nodes = new Map(units.map((o) => [o.organizationUnitId, o]));
  const source = nodes.get(from),
    target = nodes.get(to);
  if (!source || source.status !== "active" || (to && target?.status !== "active"))
    throw Error("请选择在用组织。");
  if (from === to || target?.ancestorIds.includes(from)) throw Error("不能移动到自身或下级组织。");
  if ((source.parentId ?? "") === to) throw Error("上级组织没有变化。");
  const subtree = units.filter((o) => o === source || o.ancestorIds.includes(from));
  const nextParents = target ? [...target.ancestorIds, to] : [];
  const changed = new Set([
    ...source.ancestorIds.filter((k) => !nextParents.includes(k)),
    ...nextParents.filter((k) => !source.ancestorIds.includes(k)),
  ]);
  const expected = subtree.map((o) => {
    const parents = [...nextParents, ...o.ancestorIds.slice(source.ancestorIds.length)];
    const path = "/" + [...parents, o.organizationUnitId].join("/");
    if (parents.length > 64 || path.length > 2048) throw Error("移动后超过组织层级或路径限制。");
    return { id: o.organizationUnitId, parents, path };
  });
  return { source, target, changed, expected, nextParents };
}
type Plan = ReturnType<typeof planMove>;
export function checkTree(plan: Plan, units: OrganizationUnit[]) {
  const nodes = new Map(units.map((o) => [o.organizationUnitId, o]));
  return plan.expected.every(({ id, parents, path }) => {
    const o = nodes.get(id);
    return (
      !!o &&
      o.parentId === parents.at(-1) &&
      o.depth === parents.length &&
      o.path === path &&
      JSON.stringify(o.ancestorIds) === JSON.stringify(parents)
    );
  });
}
async function allUnits(client: ReturnType<typeof organizationClient>, signal: AbortSignal) {
  const items: OrganizationUnit[] = [],
    seen = new Set<string>();
  let afterId: string | undefined;
  for (;;) {
    const page = await client.list({ afterId, pageSize: 200 }, signal);
    items.push(...page.items);
    if (!page.hasNext) return items;
    afterId = page.nextId;
    if (!afterId || seen.has(afterId)) throw Error("组织树分页异常");
    seen.add(afterId);
  }
}
export async function checkInheritance(
  plan: Plan,
  units: OrganizationUnit[],
  members: ReturnType<typeof memberClient>,
  signal: AbortSignal,
) {
  const affected = new Set([...plan.expected.map((v) => v.id), ...plan.changed]);
  const people = (await members.listActiveOptions(signal)).filter(
    (m) => affected.has(m.organizationId ?? "") || affected.has(m.supportOrganizationId ?? ""),
  );
  const details: string[] = [];
  for (const user of people) {
    signal.throwIfAborted();
    try {
      const access = await members.effectiveAccess(user.userId, signal);
      const org = units.find((o) => o.organizationUnitId === user.organizationId);
      if (!org || access.organizationId !== org.organizationUnitId || access.path !== org.path || !access.known) {
        details.push(user.name + " · 有效组织路径或权限未确认");
        continue;
      }
      const direction = plan.changed.has(org.organizationUnitId)
        ? plan.nextParents.includes(org.organizationUnitId)
          ? "新增下级范围"
          : "移出下级范围"
        : "当前下级范围";
      details.push(user.name + " · " + direction + " · " + (access.inherited.join("、") || "无下级组织权限"));
    } catch {
      details.push(user.name + " · 无法核对权限");
    }
  }
  return details;
}
type Props = {
  host: PraxisIdentityHost;
  units: OrganizationUnit[];
  from: string;
  to: string;
  close(refresh: boolean): void;
};
export function OrganizationMove({ host, units, from, to, close }: Props) {
  const preview = useMemo(() => {
    try {
      return { plan: planMove(units, from, to) };
    } catch (e) {
      return { error: (e as Error).message };
    }
  }, [units, from, to]);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState("");
  const [details, setDetails] = useState<string[]>([]);
  const controller = React.useRef<AbortController | undefined>(undefined);
  useEffect(() => () => controller.current?.abort(), []);
  const plan = preview.plan;
  async function save() {
    if (!plan || busy) return;
    const ctrl = new AbortController();
    controller.current = ctrl;
    setBusy(true);
    let written = false;
    try {
      const client = organizationClient(host);
      const fresh = planMove(await allUnits(client, ctrl.signal), from, to);
      if (
        JSON.stringify(fresh.expected) !== JSON.stringify(plan.expected) ||
        fresh.target?.name !== plan.target?.name
      )
        throw Error();
      const o = plan.source;
      ctrl.signal.throwIfAborted();
      await client.update(o, {
        code: o.code,
        name: o.name,
        nodeType: o.nodeType,
        parentId: to || undefined,
        sortOrder: o.sortOrder,
      });
      written = true;
      const after = await allUnits(client, ctrl.signal);
      if (!checkTree(plan, after)) {
        setResult("已保存，但组织树回读与预期不一致。请刷新核对。");
        return;
      }
      const prefix = "已保存并核对 " + plan.expected.length + " 个组织。";
      if (
        !host.hasCapability(memberPermissions.search) ||
        !host.hasCapability(memberPermissions.effectiveAccess)
      ) {
        setResult(prefix + "缺少成员或有效权限读取权限，未核对继承范围。");
        return;
      }
      const checked = await checkInheritance(plan, after, memberClient(host), ctrl.signal);
      setResult(prefix + (checked.length ? "以下为可见在用成员的核对结果。" : "没有可见的相关在用成员。"));
      setDetails(checked);
    } catch {
      setResult(
        written
          ? "已保存，组织树或权限核对失败，请刷新查看。"
          : "移动未确认，请检查组织是否被修改、层级限制及权限。",
      );
    } finally {
      setBusy(false);
    }
  }
  const dismiss = () => {
    if (!busy) close(!!result);
  };
  return (
    <Dialog
      open
      onOpenChange={(v) => {
        if (!v) dismiss();
      }}
    >
      <DialogContent title="调整组织层级" closeLabel="关闭">
        {plan ? (
          <>
            <p>
              将 {plan.source.name} 及其下级共 {plan.expected.length} 个组织移动到 {plan.target?.name ?? "顶层"}。
            </p>
            <p>
              拥有下级组织权限的成员可见范围可能变化。涉及的上级组织为{" "}
              {[...plan.changed]
                .map((id) => units.find((o) => o.organizationUnitId === id)?.name ?? id)
                .join("、") || "无"}
              。
            </p>
          </>
        ) : (
          <p role="alert">{preview.error}</p>
        )}
        {result && <p role="status">{result}</p>}
        <div style={{ maxHeight: "35vh", overflowY: "auto", overflowWrap: "anywhere" }}>
          {details.map((v, i) => (
            <p key={i}>{v}</p>
          ))}
        </div>
        <div className="pi-dialog-actions">
          <Button disabled={busy} onClick={dismiss}>
            关闭
          </Button>
          {plan && !result && (
            <Button variant="primary" disabled={busy} onClick={save}>
              {busy ? "正在保存并核对…" : "确认移动"}
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
