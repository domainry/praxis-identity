import React, { useEffect, useMemo, useState } from "react";
import { Check, Copy, RefreshCw } from "lucide-react";
import type { PraxisIdentityHost } from "./contracts";
import { ssoClient, serviceAccountClient, type ServiceAccount } from "./project-client";
import { Button, Input, Select, SelectOption, Field } from "./components/ui";

type Action = "issue" | "rotate" | "revoke";
const labels = { issue: "签发", rotate: "轮换", revoke: "撤销" };
export function DirectoryPanel({ host }: { host: PraxisIdentityHost }) {
  const client = useMemo(() => ssoClient(host), [host]);
  const [owners, setOwners] = useState<ServiceAccount[]>([]);
  const [account, setAccount] = useState("");
  const [data, setData] = useState<Awaited<ReturnType<typeof client.directory>>>();
  const [refresh, reload] = useState(0);
  const [token, setToken] = useState("");
  const [failure, setFailure] = useState("");
  const [busy, setBusy] = useState(false);
  const [confirm, ask] = useState<{ action: Action; id?: string }>();
  const [copyState, setCopyState] = useState<"idle" | "copied" | "failed">("idle");
  useEffect(() => {
    if (copyState !== "copied") return;
    const timer = setTimeout(() => setCopyState("idle"), 2000);
    return () => clearTimeout(timer);
  }, [copyState]);
  const endpoint = window.location.origin + "/scim/v2";
  useEffect(() => {
    const ctrl = new AbortController();
    const service = serviceAccountClient(host);
    async function load() {
      const result: ServiceAccount[] = [],
        seen = new Set<string>();
      let after: string | undefined;
      do {
        const page = await service.list({ type: "service", status: "active", limit: 100, after }, ctrl.signal);
        result.push(...page.items);
        if (!page.hasNext) break;
        after = page.nextCursor;
        if (!after || seen.has(after)) throw Error();
        seen.add(after);
      } while (!ctrl.signal.aborted);
      if (!ctrl.signal.aborted) setOwners(result);
    }
    void load().catch(() => {
      if (!ctrl.signal.aborted) setFailure("读取服务账号失败，请检查成员查询权限。");
    });
    return () => ctrl.abort();
  }, [host, refresh]);
  useEffect(() => {
    if (!account) return;
    const ctrl = new AbortController();
    setData(undefined);
    void client
      .directory(account, ctrl.signal)
      .then((v) => {
        if (!ctrl.signal.aborted) setData(v);
      })
      .catch(() => {
        if (!ctrl.signal.aborted) setFailure("读取同步记录失败，请检查服务账号和目录管理权限。");
      });
    return () => ctrl.abort();
  }, [client, account, refresh]);
  useEffect(() => {
    if (!token) return;
    const timer = setTimeout(() => setToken(""), 60000);
    return () => clearTimeout(timer);
  }, [token]);
  async function apply() {
    if (!confirm || busy) return;
    setBusy(true);
    setToken("");
    setFailure("");
    try {
      setToken(await client.changeDirectory(account, confirm.action, confirm.id));
      reload((n) => n + 1);
    } catch {
      setFailure("操作未确认。请刷新核对 Token 状态和管理权限。");
    } finally {
      ask(undefined);
      setBusy(false);
    }
  }
  return (
    <section className="pi-sso-directory">
      <header>
        <h2>SCIM 2.0 企业通讯录</h2>
        <p>同步目录组、成员及部门字段。目录组独立于企业权限组织树。请先创建专用服务账号。</p>
      </header>
      <div className="pi-directory-controls">
        <div className="pi-directory-row">
          <Field label="SCIM 地址" htmlFor="directory-endpoint">
            <Input id="directory-endpoint" readOnly value={endpoint} onFocus={(event) => event.currentTarget.select()} />
          </Field>
          <Button
            type="button"
            aria-label="复制 SCIM 地址"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(endpoint);
                setCopyState("copied");
              } catch {
                setCopyState("failed");
              }
            }}
          >
            {copyState === "copied" ? <Check size={16} /> : <Copy size={16} />}
            <span aria-live="polite">{copyState === "copied" ? "已复制" : "复制地址"}</span>
          </Button>
        </div>
        <div className="pi-directory-row">
          <Field label="目录服务账号" htmlFor="directory-account">
            <Select
              id="directory-account"
              disabled={busy}
              value={account}
              onChange={(e) => {
                setToken("");
                ask(undefined);
                setData(undefined);
                setFailure("");
                setAccount(e.target.value);
              }}
            >
              <SelectOption value="">请选择服务账号</SelectOption>
              {owners.map((o) => (
                <SelectOption key={o.userId} value={o.userId}>
                  {o.name} · {o.email}
                </SelectOption>
              ))}
            </Select>
          </Field>
          <Button
            disabled={busy}
            onClick={() => {
              ask(undefined);
              setFailure("");
              reload((n) => n + 1);
            }}
          >
            <RefreshCw size={16} /> 刷新同步日志
          </Button>
        </div>
      </div>
      {copyState === "failed" && <p role="alert">复制失败，请选中 SCIM 地址后手动复制。</p>}
      {failure && <p role="alert">{failure}</p>}
      {token && (
        <div role="status">
          请立即保存 Token，仅显示一次，60 秒后隐藏。
          <pre style={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>{token}</pre>
          <Button onClick={() => setToken("")}>隐藏</Button>
        </div>
      )}
      {data && (
        <>
          <Button disabled={busy || !!confirm} onClick={() => ask({ action: "issue" })}>
            签发 Token
          </Button>
          {data.keys.map((k) => (
            <div key={k.id}>
              <code>{k.id.slice(-8)}</code> · {k.status} · 到期 {new Date(k.expires).toLocaleString()} · 最近使用{" "}
              {k.last ? new Date(k.last).toLocaleString() : "暂无"}
              {k.status === "active" &&
                (["rotate", "revoke"] as const).map((action) => (
                  <Button key={action} disabled={busy || !!confirm} onClick={() => ask({ action, id: k.id })}>
                    {labels[action]}
                  </Button>
                ))}
            </div>
          ))}
          {confirm && (
            <div role="alert">
              {labels[confirm.action]} {confirm.id?.slice(-8)} Token？
              {confirm.action === "issue"
                ? "有效期三个月，可读写本企业目录。"
                : "旧 Token 立即失效。轮换保留原到期时间。"}
              <Button disabled={busy} onClick={() => ask(undefined)}>
                取消
              </Button>
              <Button disabled={busy} onClick={apply}>
                确认{labels[confirm.action]}
              </Button>
            </div>
          )}
          <h4>当前实例最近的同步请求</h4>
          <small>仅显示本实例启动后签发的 Token 的记录，每枚最多 50 条，重启后清空。</small>
          {!data.events.length && <p>暂无记录</p>}
          {data.events.slice(0, 50).map((e, i) => (
            <p key={i}>
              {new Date(e.at).toLocaleString()} · {e.method} {e.resource} · HTTP {e.status}
            </p>
          ))}
        </>
      )}
    </section>
  );
}
