import React, { useEffect, useRef, useState } from "react";
import { Button, Checkbox, Dialog, DialogContent, Field, Input, Select, SelectOption } from "./components/ui";
import {
  ApiFailure,
  type AssignableMemberRole,
  type memberClient,
  type Member,
  type OrganizationUnit,
} from "./project-client";
import { organizationChoices } from "./organizations";
type Client = ReturnType<typeof memberClient>;
type Access = Awaited<ReturnType<Client["effectiveAccess"]>>;
type Action = "move" | "assign" | "disable";
type Props = {
  client: Client;
  initialSearch: string;
  organizations: OrganizationUnit[];
  move: boolean;
  assign: boolean;
  disable: boolean;
  onClose(changed: boolean): void;
};
type Review = { member: Member; description: string; apply?: () => Promise<string>; result?: string };
const labels = { move: "调整组织", assign: "赋予角色", disable: "停用账号" };
function displayAccess(access: Access) {
  return (
    (access.known ? "有效角色 " : "已分配角色（未生效） ") +
    (access.roles.join("、") || "无") +
    " · 权限 " +
    access.permissions.length +
    " 项" +
    (access.permissions.length ? " · " + access.permissions.join("、") : "")
  );
}
function failure(error: unknown) {
  if (error instanceof ApiFailure)
    return error.status === 403
      ? "无权限"
      : error.status === 409 || error.status === 412
        ? "数据已更改，请重新预览"
        : "请求失败 HTTP " + error.status;
  return "网络或响应异常";
}

export async function prepareMember(
  client: Client,
  member: Member,
  action: Action,
  target: string,
  reason: string,
  role?: AssignableMemberRole,
): Promise<Review> {
  const id = member.userId;
  const snapshot = await client.get(id);
  if (snapshot.userId !== id || snapshot.status !== "active" || snapshot.version !== member.version)
    return { member, description: "状态或版本已变化，请刷新" };
  const before = await client.effectiveAccess(id);
  let write: () => Promise<unknown>;
  let description: string;
  if (action === "move") {
    const { member: current, schemaHash } = await client.scopeContextSnapshot(id);
    if (current.version !== member.version || !target || current.organizationId === target)
      return { member, description: "版本变化或已在目标组织" };
    const input = {
      organizationId: target,
      supportOrganizationId: current.supportOrganizationId,
      managerUserId: current.managerUserId,
    };
    const { impact, preview } = await client.previewScopeContext(id, input, schemaHash);
    description =
      "影响汇报成员 " +
      impact.affectedReportingUserCount +
      " 人" +
      (impact.sessionsRequireReauthorization ? "，需要重新授权" : "");
    write = () => client.updateScopeContext(id, { ...input, preview, businessReason: reason });
  } else if (action === "assign") {
    if (
      !role ||
      role.roleId !== target ||
      !(await client.assignableRoles(id)).some((v) => v.roleId === target && v.key === role.key)
    )
      return { member, description: "该角色不可分配" };
    const current = await client.roleAssignments(id);
    if (before.roles.includes(role.key)) return { member, description: "该角色已生效" };
    description = "新增角色 " + role.label + "，长期有效";
    write = () => client.assignRole(id, { roleId: target, reason, schemaHash: current.schemaHash });
  } else {
    const impact = await client.disableImpact(id);
    description =
      "影响 " +
      impact.activeRoleCount +
      " 个角色、" +
      impact.profileBindingCount +
      " 个配置绑定" +
      (impact.sessionsWillBeRevoked ? "，会话将注销" : "");
    write = async () => {
      const fresh = await client.disableImpact(id);
      if (JSON.stringify(fresh) !== JSON.stringify(impact)) throw new ApiFailure(409, "impact_changed");
      await client.setStatus(id, "disabled");
    };
  }
  return {
    member,
    description: description + " · 当前" + displayAccess(before),
    apply: async () => {
      let applied = false;
      try {
        const latest = await client.get(id);
        if (latest.userId !== id || latest.version !== snapshot.version || latest.status !== "active")
          return "未提交，成员状态或版本已变化";
        await write();
        applied = true;
        const final = await client.get(id);
        const after = await client.effectiveAccess(id);
        const verified =
          final.userId === id &&
          (action === "disable"
            ? final.status === "disabled" && !after.known && !after.permissions.length
            : final.status === "active" &&
              (action === "move"
                ? final.organizationId === target && after.organizationId === target
                : after.known && after.roles.includes(role!.key)));
        return (verified ? "已核对" : "已提交，核对不一致") + " · " + displayAccess(after);
      } catch (e) {
        return (applied ? "已提交，核对失败" : "操作未确认") + " · " + failure(e);
      }
    },
  };
}
export function BatchMembers({
  client,
  initialSearch,
  organizations,
  move,
  assign,
  disable,
  onClose,
}: Props) {
  const [affected, pick] = useState<Member[]>([]);
  const [query, search] = useState(initialSearch);
  const [cursors, setCursors] = useState<string[]>([]);
  const [page, setPage] = useState<Awaited<ReturnType<Client["list"]>>>();
  const [listError, setListError] = useState("");
  const [onlySelected, setOnlySelected] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    setPage(undefined);
    setListError("");
    const timer = setTimeout(
      () => {
        void client
          .list({ search: query, status: "active", limit: 20, after: cursors.at(-1) }, controller.signal)
          .then((result) => {
            if (!controller.signal.aborted) setPage(result);
          })
          .catch((e) => {
            if (!controller.signal.aborted) setListError(failure(e));
          });
      },
      query ? 250 : 0,
    );
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [client, query, cursors]);
  const [action, change] = useState<Action>(move ? "move" : assign ? "assign" : "disable");
  const [target, setTarget] = useState("");
  const [roles, setRoles] = useState<AssignableMemberRole[]>([]);
  const [reason, setReason] = useState("");
  const [reviews, setReviews] = useState<Review[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, finish] = useState(false);
  const live = useRef(true);
  useEffect(() => {
    live.current = true;
    return () => {
      live.current = false;
    };
  }, []);
  const first = affected[0]?.userId;
  useEffect(() => {
    setRoles([]);
    setError("");
    if (!first || action !== "assign") return;
    const controller = new AbortController();
    void client
      .assignableRoles(first, controller.signal)
      .then((list) => {
        if (!controller.signal.aborted) setRoles(list);
      })
      .catch((e) => {
        if (!controller.signal.aborted) setError(failure(e));
      });
    return () => controller.abort();
  }, [first, client, action]);
  const visible = onlySelected ? affected : (page?.items ?? []);
  const selected = new Set(affected.map((m) => m.userId));
  const checked = visible.filter((m) => selected.has(m.userId)).length;
  function toggle(rows: Member[], add: boolean) {
    const ids = new Set(rows.map((m) => m.userId));
    pick(
      add
        ? [...affected, ...rows.filter((m) => !selected.has(m.userId))]
        : affected.filter((m) => !ids.has(m.userId)),
    );
    if (action === "assign") setTarget("");
  }
  const frozen = busy || !!reviews.length;

  async function preview() {
    setBusy(true);
    const result: Review[] = [];
    for (const member of affected) {
      if (!live.current) break;
      try {
        result.push(
          await prepareMember(
            client,
            member,
            action,
            target,
            reason.trim(),
            roles.find((v) => v.roleId === target),
          ),
        );
      } catch (e) {
        result.push({ member, description: failure(e) });
      }
    }
    setReviews(result);
    setBusy(false);
  }
  async function run() {
    setBusy(true);
    const rows = [...reviews];
    for (const [i, row] of rows.entries()) {
      if (!live.current) break;
      if (row.apply) {
        const result = await row.apply();
        rows[i] = { member: row.member, description: row.description, result };
        setReviews([...rows]);
      }
    }
    finish(true);
    setBusy(false);
  }
  const total = reviews.filter((r) => r.apply).length;
  const close = () => {
    if (!busy) onClose(done);
  };
  return (
    <Dialog
      open
      onOpenChange={(v) => {
        if (!v) close();
      }}
    >
      <DialogContent
        kind="wide"
        title="批量管理成员"
        closeLabel="关闭"
        description="可跨页选择在用成员。确认后仅对通过预览的成员执行操作。"
      >
        <div className="pi-form">
          <Field label="操作" htmlFor="bulk-action">
            <Select
              id="bulk-action"
              value={action}
              disabled={frozen}
              onChange={(e) => {
                change(e.target.value as Action);
                setTarget("");
              }}
            >
              {move && <SelectOption value="move">调整组织</SelectOption>}
              {assign && <SelectOption value="assign">赋予角色</SelectOption>}
              {disable && <SelectOption value="disable">停用账号</SelectOption>}
            </Select>
          </Field>
          {!frozen && (
            <section className="pi-bulk-picker" aria-label="选择在用成员">
              <div className="pi-bulk-bar">
                <Input
                  type="search"
                  aria-label="搜索在用成员"
                  placeholder="搜索姓名、邮箱或工号"
                  maxLength={256}
                  disabled={onlySelected}
                  value={query}
                  onChange={(e) => {
                    search(e.target.value);
                    setCursors([]);
                  }}
                />
                <Button type="button" onClick={() => setOnlySelected(!onlySelected)}>
                  {onlySelected ? "返回列表" : `查看已选 (${affected.length})`}
                </Button>
              </div>
              <div className="pi-bulk-bar">
                <label>
                  <Checkbox
                    disabled={!visible.length}
                    checked={!!visible.length && checked === visible.length}
                    indeterminate={checked > 0 && checked < visible.length}
                    onChange={(e) => toggle(visible, e.target.checked)}
                  />
                  {onlySelected ? "全部已选" : "全选本页"} ({visible.length})
                </label>
                <Button
                  type="button"
                  variant="ghost"
                  disabled={!affected.length}
                  onClick={() => toggle(affected, false)}
                >
                  清空已选
                </Button>
              </div>
              <div className="pi-bulk-list" key={JSON.stringify([query, cursors.length, onlySelected])}>
                {visible.map((m) => (
                  <label key={m.userId}>
                    <Checkbox
                      checked={selected.has(m.userId)}
                      onChange={(e) => toggle([m], e.target.checked)}
                    />
                    <span>
                      {m.name}
                      <small>{m.email}</small>
                    </span>
                  </label>
                ))}
                {!visible.length &&
                  (onlySelected ? (
                    "还未选择成员"
                  ) : listError ? (
                    <div role="alert">
                      {listError} <Button onClick={() => setCursors([...cursors])}>重试</Button>
                    </div>
                  ) : page ? (
                    "没有匹配的在用成员"
                  ) : (
                    "正在加载…"
                  ))}
              </div>
              {!onlySelected && (cursors.length > 0 || page?.hasNext) && (
                <div className="pi-bulk-bar">
                  <Button disabled={!cursors.length} onClick={() => setCursors(cursors.slice(0, -1))}>
                    上一页
                  </Button>
                  第 {cursors.length + 1} 页
                  <Button
                    disabled={!page?.hasNext || !page.nextCursor}
                    onClick={() => page?.nextCursor && setCursors([...cursors, page.nextCursor])}
                  >
                    下一页
                  </Button>
                </div>
              )}
            </section>
          )}
          {action === "move" && (
            <Field label="目标组织" htmlFor="bulk-org">
              {frozen ? (
                <p>{organizations.find((o) => o.organizationUnitId === target)?.name}</p>
              ) : (
                <praxis-choice
                  config={{
                    inputId: "bulk-org",
                    label: "目标组织",
                    options: organizationChoices(organizations),
                    value: target,
                    onPick: setTarget,
                  }}
                />
              )}
            </Field>
          )}
          {action === "assign" && (
            <Field label="角色（首位成员可选范围，预览时逐人核对）" htmlFor="bulk-role">
              <Select
                disabled={frozen}
                id="bulk-role"
                value={target}
                onChange={(e) => setTarget(e.target.value)}
              >
                <SelectOption value="">请选择角色</SelectOption>
                {roles.map((r) => (
                  <SelectOption key={r.roleId} value={r.roleId}>
                    {r.label} · {r.key}
                  </SelectOption>
                ))}
              </Select>
            </Field>
          )}
          {action !== "disable" && (
            <Field label="变更原因（至少三个字符）" htmlFor="bulk-reason">
              <Input
                id="bulk-reason"
                disabled={frozen}
                maxLength={512}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
              />
            </Field>
          )}
          {error && <p role="alert">{error}</p>}
          <div style={{ maxHeight: "34vh", overflowY: "auto", overflowWrap: "anywhere" }}>
            {reviews.map((row) => (
              <section key={row.member.userId}>
                <strong>
                  {row.member.name} · {row.member.email}
                </strong>
                <details>
                  <summary>{row.description.split(" · 当前")[0]}</summary>
                  {row.description}
                </details>
                <p>{row.result ?? (row.apply ? "待确认" : "跳过")}</p>
              </section>
            ))}
          </div>
          <div className="pi-dialog-actions">
            <Button disabled={busy} onClick={close}>
              关闭
            </Button>
            {!done &&
              (reviews.length ? (
                <>
                  <Button disabled={busy} onClick={() => setReviews([])}>
                    重新选择
                  </Button>
                  <Button disabled={busy || !total} onClick={run}>
                    确认{labels[action]} ({total})
                  </Button>
                </>
              ) : (
                <Button
                  disabled={
                    busy ||
                    !affected.length ||
                    (action !== "disable" && (!target || reason.trim().length < 3))
                  }
                  onClick={preview}
                >
                  预览影响 ({affected.length})
                </Button>
              ))}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
