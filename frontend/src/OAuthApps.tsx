import React, { useState, useEffect } from "react";
import { Copy, Plus, BookOpen } from "lucide-react";
import {
  Button,
  Checkbox,
  Dialog,
  DialogContent,
  Field,
  Input,
} from "./components/ui";
import { identityAudience, type PraxisIdentityHost } from "./contracts";
import {
  ApiFailure,
  memberClient,
  memberPermissions,
  responseJSON,
  type RoleSummary,
} from "./project-client";

type Settings = {
  name: string;
  description: string;
  redirect_uri: string;
  scope: string;
  members: string[];
  roles: string[];
};
type App = Settings & {
  client_id: string;
  revision: number;
  enabled: boolean;
  system?: boolean;
};
type Log = { at: string; actor: string; action: string };
type List = { origin: string; items: App[] };
const path = "/api/identity-management/v1/sso/oauth-apps";
const blank: Settings = {
  name: "",
  description: "",
  redirect_uri: "",
  scope: "profile email",
  members: [],
  roles: [],
};
const labels = {
  create: "创建应用",
  edit: "编辑应用",
  rotate: "轮换密钥",
  enable: "启用",
  disable: "停用",
  delete: "删除应用",
  allow: "允许登录",
  deny: "拒绝登录",
};
type Action = Exclude<keyof typeof labels, "allow" | "deny">;
type Mode = Action | "docs" | "details" | "secret" | "logs";
function errorText(e: unknown) {
  if (e instanceof ApiFailure) {
    if (e.status === 409) return "应用状态已变化，请刷新后重试。";
    if (e.status === 400)
      return "请检查应用名称、回调地址和访问范围，最多可选 100 个成员或角色。";
    if (e.status === 403) return "当前账号无权管理 OAuth 应用。";
    if (e.status === 404) return "当前环境未启用 OAuth 应用服务。";
  }
  return "请求未完成，请刷新后核对应用状态。";
}
function CopyValue({ label, value }: { label: string; value: string }) {
  const [text, set] = useState("复制");
  return (
    <div className="pi-oauth-value">
      <strong>{label}</strong>
      <div>
        <code dir="ltr">{value}</code>
        <Button
          type="button"
          variant="ghost"
          aria-label={"复制 " + label}
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(value);
              set("已复制");
            } catch {
              set("请手动复制");
            }
          }}
        >
          <Copy size={15} />
          {text}
        </Button>
      </div>
    </div>
  );
}
function Guide({ origin, app }: { origin: string; app?: App }) {
  const callback =
    app?.redirect_uri || "https://app.example.com/oauth/callback";
  const scope = app?.scope || "profile email";
  const params = new URLSearchParams({
    client_id: app?.client_id || "CLIENT_ID",
    response_type: "code",
    redirect_uri: callback,
    scope,
    state: "RANDOM_STATE",
    code_challenge: "S256_CHALLENGE",
    code_challenge_method: "S256",
  });
  return (
    <div className="pi-form pi-oauth-guide">
      <p>
        适用于能在服务端保管密钥的 Web 应用。使用 OAuth 2.0 授权码模式和
        PKCE（S256）。不签发 ID Token 或刷新令牌。
      </p>
      <h3>1　配置应用</h3>
      <p>
        创建应用后立即保存 Client
        Secret。仅在服务端使用。回调地址必须完全一致，生产环境使用
        HTTPS，不含查询参数或片段。
      </p>
      {app && <CopyValue label="Client ID" value={app.client_id} />}
      <CopyValue label="回调地址示例 / Redirect URI" value={callback} />
      <CopyValue label="授权地址 / GET" value={origin + "/oauth2/authorize"} />
      <CopyValue label="令牌地址 / POST" value={origin + "/oauth2/token"} />
      <CopyValue label="用户信息 / GET" value={origin + "/oauth2/userinfo"} />
      <CopyValue label="Scope" value={scope} />
      <h3>2　跳转到授权页</h3>
      <p>
        每次登录生成独立的随机 state 和 code_verifier（32 字节随机数分别做
        Base64URL 编码，去掉填充），保存在服务端会话。将 verifier 的 SHA-256
        摘要做相同编码得到 S256_CHALLENGE。替换示例中的占位符再跳转。请求 5
        分钟内有效。
      </p>
      <CopyValue
        label="授权请求示例"
        value={origin + "/oauth2/authorize?" + params}
      />
      <h3>3　校验回调并换取令牌</h3>
      <p>
        校验并一次性消费 state。用户拒绝时返回 error=access_denied。成功时在 60
        秒内用 code 换取令牌。用 HTTP Basic 传递 Client ID 和 Client
        Secret，表单值须进行 URL 编码。
      </p>
      <CopyValue
        label="application/x-www-form-urlencoded"
        value={new URLSearchParams({
          grant_type: "authorization_code",
          code: "CODE",
          redirect_uri: callback,
          code_verifier: "VERIFIER",
        }).toString()}
      />
      <h3>4　获取身份并建立本地会话</h3>
      <p>
        在 120 秒内请求用户信息，将 Authorization 请求头设为 Bearer
        ACCESS_TOKEN。使用服务地址和 sub 关联本地用户。profile 返回
        sub、name，允许邮箱时还返回 email、login。令牌仅用于读取用户信息。
      </p>
      <p>
        invalid_client 请核对密钥及应用状态。invalid_grant
        请重新登录，检查授权码是否已用或过期、verifier 是否一致。
      </p>
    </div>
  );
}
export function OAuthApps({
  host,
  roles,
}: {
  host: PraxisIdentityHost;
  roles: RoleSummary[];
}) {
  const [list, setList] = useState<List>();
  const [mode, show] = useState<Mode>();
  const [app, pick] = useState<App>();
  const [draft, set] = useState<Settings>(blank);
  const [restricted, limit] = useState(false);
  const [members, options] = useState<
    { userId: string; name: string; email: string }[]
  >([]);
  const [search, query] = useState("");
  const [secret, save] = useState("");
  const [logs, history] = useState<Log[]>();
  const [error, fail] = useState("");
  const [busy, lock] = useState(false);
  const [notice, tell] = useState("");
  const [version, reload] = useState(0);
  const [memberError, warn] = useState(false);
  useEffect(() => {
    const ctrl = new AbortController();
    const id = mode === "logs" ? app?.client_id : undefined;
    const url = id ? path + "?client_id=" + encodeURIComponent(id) : path;
    host
      .request({
        audience: identityAudience,
        path: url,
        init: { signal: ctrl.signal },
      })
      .then((r) => responseJSON(r, 2 * 1024 * 1024))
      .then((data) => {
        if (ctrl.signal.aborted) return;
        if (id) history(data as Log[]);
        else setList(data as List);
      })
      .catch((e) => {
        if (!ctrl.signal.aborted) fail(errorText(e));
      });
    return () => ctrl.abort();
  }, [host, version, mode === "logs", app?.client_id]);
  useEffect(() => {
    if (
      !restricted ||
      !(mode === "create" || mode === "edit") ||
      !host.hasCapability(memberPermissions.search)
    )
      return;
    const ctrl = new AbortController();
    warn(false);
    memberClient(host)
      .listActiveOptions(ctrl.signal)
      .then((m) => {
        if (!ctrl.signal.aborted) options(m);
      })
      .catch(() => {
        if (!ctrl.signal.aborted) warn(true);
      });
    return () => ctrl.abort();
  }, [host, restricted, mode]);
  function open(next: Mode, a?: App) {
    fail("");
    tell("");
    save("");
    query("");
    history(undefined);
    pick(a);
    set(
      a
        ? {
            name: a.name,
            description: a.description,
            redirect_uri: a.redirect_uri,
            scope: a.scope,
            members: a.members || [],
            roles: a.roles || [],
          }
        : blank,
    );
    limit(!!(a?.members?.length || a?.roles?.length));
    show(next);
  }
  function close() {
    if (!busy) {
      show(undefined);
      fail("");
      save("");
    }
  }
  async function submit(action: Action) {
    if (busy) return;
    lock(true);
    fail("");
    try {
      const settings =
        action === "create" || action === "edit"
          ? {
              ...draft,
              members: restricted ? draft.members : [],
              roles: restricted ? draft.roles : [],
            }
          : undefined;
      const result = (await responseJSON(
        await host.request({
          audience: identityAudience,
          path,
          init: {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "Idempotency-Key": "praxis-identity_oauth_" + crypto.randomUUID(),
            },
            body: JSON.stringify({
              action,
              client_id: app?.client_id,
              revision: app?.revision,
              ...settings,
            }),
          },
        }),
      )) as { client_id: string; client_secret: string };
      if (result.client_secret) {
        save(result.client_secret);
        pick({
          ...draft,
          client_id: result.client_id,
          enabled: true,
          revision: 0,
        });
        show("secret");
      } else {
        show(undefined);
        tell(labels[action] + "成功");
      }
      reload((v) => v + 1);
    } catch (e) {
      fail(errorText(e));
    } finally {
      lock(false);
    }
  }
  function choice(kind: "roles" | "members", value: string, label: string) {
    const checked = draft[kind].includes(value);
    return (
      <label key={value}>
        <Checkbox
          checked={checked}
          onChange={() =>
            set({
              ...draft,
              [kind]: checked
                ? draft[kind].filter((v) => v !== value)
                : [...draft[kind], value],
            })
          }
        />
        {label}
      </label>
    );
  }
  const title =
    mode === "details"
      ? app?.name
      : mode === "docs"
        ? "OAuth 接入文档"
        : mode === "secret"
          ? "保存应用凭据"
          : mode === "logs"
            ? "授权与操作记录"
            : mode
              ? labels[mode]
              : "";
  const errorBox = error && (
    <div role="alert" className="pi-inline-error">
      {error}
    </div>
  );
  return (
    <>
      <div className="pi-sso-section-heading">
        <div>
          <h2>OAuth 应用</h2>
          <p>让成员使用 Praxis 企业账号登录自建系统。</p>
        </div>
        <div className="pi-oauth-actions">
          <Button disabled={!list} onClick={() => open("docs")}>
            <BookOpen size={16} />
            接入文档
          </Button>
          <Button
            variant="primary"
            disabled={!list}
            onClick={() => open("create")}
          >
            <Plus size={16} />
            创建应用
          </Button>
        </div>
      </div>
      {!mode && errorBox}
      {notice && (
        <div role="status" className="pi-notice pi-notice--success">
          {notice}
        </div>
      )}
      {!list && !error && <p className="pi-oauth-empty">正在加载应用…</p>}
      {list &&
        (!list.items.length ? (
          <p className="pi-oauth-empty">
            暂无应用。创建应用后即可获取登录凭据。
          </p>
        ) : (
          <div className="pi-table-region">
            <table className="pi-table">
              <thead>
                <tr>
                  {[
                    "应用名称",
                    "Client ID",
                    "回调地址",
                    "授权范围",
                    "状态",
                    "操作",
                  ].map((v) => (
                    <th key={v}>{v}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {list.items.map((a) => (
                  <tr key={a.client_id}>
                    <td>
                      <strong>{a.name}</strong>
                      {a.system && " · 系统内置"}
                    </td>
                    <td>
                      <code>{a.client_id}</code>
                    </td>
                    <td>
                      <span className="pi-oauth-url" title={a.redirect_uri}>
                        {a.redirect_uri}
                      </span>
                    </td>
                    <td>{a.scope}</td>
                    <td>{a.enabled ? "已启用" : "已停用"}</td>
                    <td>
                      <Button
                        variant="ghost"
                        onClick={() => open("details", a)}
                      >
                        管理
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ))}
      <Dialog
        open={!!mode}
        onOpenChange={(v) => {
          if (!v) close();
        }}
      >
        <DialogContent
          title={title || ""}
          closeLabel="关闭"
          kind={mode === "docs" || mode === "logs" ? "wide" : "dialog"}
        >
          {errorBox}
          {mode === "docs" && list && <Guide origin={list.origin} app={app} />}
          {mode === "secret" && app && (
            <>
              <p>
                密钥仅显示一次。请立即保存到服务端密钥管理系统，关闭后无法再次查看。
              </p>
              <CopyValue label="Client ID" value={app.client_id} />
              <CopyValue label="Client Secret" value={secret} />
              <div className="pi-dialog-actions">
                <Button variant="primary" onClick={close}>
                  我已保存
                </Button>
              </div>
            </>
          )}
          {mode === "details" && app && (
            <>
              <p>
                {app.description || "使用企业账号登录"} ·{" "}
                {app.enabled ? "已启用" : "已停用"}
              </p>
              <CopyValue label="Client ID" value={app.client_id} />
              <CopyValue label="回调地址" value={app.redirect_uri} />
              <CopyValue label="Scope" value={app.scope} />
              <p>
                {app.system
                  ? "系统内置应用由部署配置管理，访问需满足预设权限。"
                  : restricted
                    ? "允许 " +
                      draft.members.length +
                      " 名成员及 " +
                      draft.roles.length +
                      " 个角色登录"
                    : "允许当前企业全体成员登录"}
              </p>
              <div className="pi-oauth-actions">
                <Button onClick={() => open("docs", app)}>接入文档</Button>
                <Button onClick={() => open("logs", app)}>授权记录</Button>
              </div>
              {!app.system && (
                <div className="pi-dialog-actions">
                  <Button onClick={() => open("edit", app)}>编辑</Button>
                  <Button onClick={() => open("rotate", app)}>轮换密钥</Button>
                  <Button
                    onClick={() =>
                      open(app.enabled ? "disable" : "enable", app)
                    }
                  >
                    {app.enabled ? "停用" : "启用"}
                  </Button>
                  {!app.enabled && (
                    <Button
                      variant="danger"
                      onClick={() => open("delete", app)}
                    >
                      删除应用
                    </Button>
                  )}
                </div>
              )}
            </>
          )}
          {mode === "logs" && (
            <>
              <p>{app?.name} · 最近 100 条记录</p>
              {!logs ? (
                "正在加载…"
              ) : !logs.length ? (
                "暂无记录"
              ) : (
                <div className="pi-table-region">
                  <table className="pi-table">
                    <thead>
                      <tr>
                        <th>时间</th>
                        <th>用户 ID</th>
                        <th>操作</th>
                      </tr>
                    </thead>
                    <tbody>
                      {logs.map((l, i) => (
                        <tr key={i}>
                          <td>{new Date(l.at).toLocaleString()}</td>
                          <td>{l.actor}</td>
                          <td>{labels[l.action as keyof typeof labels]}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </>
          )}
          {(mode === "create" || mode === "edit") && (
            <form
              className="pi-form"
              onSubmit={(e) => {
                e.preventDefault();
                void submit(mode);
              }}
            >
              <Field label="应用名称" htmlFor="oa-name">
                <Input
                  required
                  id="oa-name"
                  maxLength={60}
                  placeholder="例如，内部工单系统"
                  value={draft.name}
                  onChange={(e) => set({ ...draft, name: e.target.value })}
                />
              </Field>
              <Field label="应用描述（选填）" htmlFor="oa-desc">
                <Input
                  id="oa-desc"
                  maxLength={300}
                  value={draft.description}
                  onChange={(e) =>
                    set({ ...draft, description: e.target.value })
                  }
                />
              </Field>
              <Field
                label="回调地址"
                htmlFor="oa-redirect"
                help="使用 HTTPS，不含查询参数和片段。本地调试可用 http://127.0.0.1 或 http://localhost。"
              >
                <Input
                  required
                  type="url"
                  id="oa-redirect"
                  maxLength={2048}
                  placeholder="https://app.example.com/oauth/callback"
                  value={draft.redirect_uri}
                  onChange={(e) =>
                    set({ ...draft, redirect_uri: e.target.value })
                  }
                />
              </Field>
              <div className="pi-oauth-checks">
                <strong>授权范围</strong>
                <span>用户标识和姓名（必选）</span>
                <label>
                  <Checkbox
                    checked={draft.scope === "profile email"}
                    onChange={(e) =>
                      set({
                        ...draft,
                        scope: e.target.checked ? "profile email" : "profile",
                      })
                    }
                  />
                  邮箱地址
                </label>
                <strong>允许登录的成员</strong>
                <label>
                  <Checkbox
                    checked={restricted}
                    onChange={(e) => limit(e.target.checked)}
                  />
                  仅指定成员或角色
                </label>
                {!restricted ? (
                  "当前企业全体成员均可登录。"
                ) : (
                  <>
                    <span>
                      满足任意一项即可登录。已选{" "}
                      {draft.roles.length + draft.members.length} 项，最多 100
                      项。
                    </span>
                    <div className="pi-oauth-options">
                      {roles.map((r) => choice("roles", r.roleId, r.label))}
                      {draft.roles
                        .filter((id) => !roles.some((r) => r.roleId === id))
                        .map((id) => choice("roles", id, id))}
                    </div>
                    <Input
                      aria-label="查找成员"
                      placeholder="按姓名或邮箱查找成员"
                      value={search}
                      onChange={(e) => query(e.target.value)}
                    />
                    {memberError && <span>成员列表读取失败，请稍后重试。</span>}
                    <div className="pi-oauth-options">
                      {draft.members
                        .filter((id) => !members.some((m) => m.userId === id))
                        .map((id) => choice("members", id, id))}
                      {members
                        .filter((m) =>
                          (m.name + " " + m.email)
                            .toLowerCase()
                            .includes(search.toLowerCase()),
                        )
                        .map((m) =>
                          choice("members", m.userId, m.name + " · " + m.email),
                        )}
                    </div>
                  </>
                )}
              </div>
              {mode === "edit" && (
                <p>保存后，已签发的授权码和访问令牌立即失效。</p>
              )}
              <div className="pi-dialog-actions">
                <Button type="button" onClick={close}>
                  取消
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  disabled={
                    busy ||
                    !draft.name.trim() ||
                    !draft.redirect_uri ||
                    (restricted &&
                      ((!draft.members.length && !draft.roles.length) ||
                        draft.members.length + draft.roles.length > 100))
                  }
                >
                  {mode === "create" ? "创建应用" : "保存"}
                </Button>
              </div>
            </form>
          )}
          {(mode === "enable" ||
            mode === "disable" ||
            mode === "delete" ||
            mode === "rotate") && (
            <>
              <p>
                确认{labels[mode]}「{app?.name}」？
                {mode === "rotate"
                  ? "旧密钥、授权码和访问令牌立即失效，请同步更新应用服务端配置。"
                  : mode === "disable"
                    ? "应用将无法登录，已签发的授权码和令牌立即失效。"
                    : mode === "delete"
                      ? "删除后无法恢复。"
                      : "符合访问范围的成员将可登录。"}
              </p>
              <div className="pi-dialog-actions">
                <Button onClick={close}>取消</Button>
                <Button
                  variant={mode === "enable" ? "primary" : "danger"}
                  disabled={busy}
                  onClick={() => void submit(mode)}
                >
                  确认{labels[mode]}
                </Button>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
