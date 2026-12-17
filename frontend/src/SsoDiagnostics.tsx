import React, { useEffect, useRef, useState } from "react";
import type { PraxisIdentityHost } from "./contracts";
import type { SSOProvider, SSOEnterpriseDomain } from "./project-client";
import { Button, Input, Field } from "./components/ui";

const failures: Record<string, [string, string]> = {
  cancelled: ["登录窗口已关闭，测试已取消。", "Sign-in window closed. Test canceled."],
  popup: ["请允许控制台打开弹窗。", "Allow popups from the console."],
  domain: ["请确认企业域名已验证且已启用该提供方。", "Check the verified enterprise domain and enabled provider."],
  start: ["无法发起登录，请检查提供方地址及回调配置。", "Check the provider URL and callback registration."],
  callback: ["登录被拒绝、回调缺少授权码或状态不匹配。", "Login denied or missing code or mismatched state."],
  timeout: [
    "等待回调超时，请检查弹窗中的提供方错误及回调地址。",
    "Callback timed out. Check the popup and callback URL.",
  ],
  denied: ["请重新登录管理员账号并检查诊断权限。", "Check administrator session and permissions."],
  exchange: ["授权码无效或已过期，请重新测试。", "Authorization code invalid or expired. Retry login."],
  mapping: [
    "未映射到当前企业的用户，请检查账号和域名。",
    "No matching user in this tenant. Check account and domain.",
  ],
  cleanup: [
    "临时会话注销未确认，请在会话管理中检查。",
    "Check session management. Test session revocation unconfirmed.",
  ],
  network: ["连接异常，请检查网络及会话状态。", "Check connectivity and session status."],
};
export function SsoDiagnostics({
  item,
  host,
  domains,
}: {
  item: SSOProvider;
  host: PraxisIdentityHost;
  domains: SSOEnterpriseDomain[];
}) {
  const en = host.locale !== "zh-CN";
  const [domain, setDomain] = useState(domains.find((d) => d.status === "verified")?.domain ?? "");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const current = useRef<AbortController | undefined>(undefined);
  useEffect(() => () => current.current?.abort(), []);
  if (!["oidc", "saml"].includes(item.type) || !host.testSSO) return null;
  async function run() {
    const controller = new AbortController();
    current.current = controller;
    setBusy(true);
    setMessage("");
    try {
      const result = await host.testSSO!(item.key, domain.trim().toLowerCase(), controller.signal);
      if (!controller.signal.aborted)
        setMessage(
          [en ? "Login verified" : "登录验证成功", result.email, result.userId, result.role]
            .filter(Boolean)
            .join(" · "),
        );
    } catch (e) {
      if (!controller.signal.aborted)
        setMessage((failures[e instanceof Error ? e.message : "network"] ?? failures.network!)[en ? 1 : 0]);
    } finally {
      if (current.current === controller) setBusy(false);
    }
  }
  return (
    <section className="pi-detail-section">
      <Field htmlFor="probe-domain" label={en ? "Verified enterprise domain" : "已验证的企业域名"}>
        <Input id="probe-domain"
          list="sso-verified"
          value={domain}
          disabled={busy}
          onChange={(e) => {
            setMessage("");
            setDomain(e.target.value);
          }}
        />
      </Field>
      <datalist id="sso-verified">
        {domains
          .filter((d) => d.status === "verified")
          .map((d) => (
            <option key={d.domain} value={d.domain} />
          ))}
      </datalist>
      <p className="pi-muted">
        {!item.enabled
          ? en
            ? "Enable this provider first."
            : "请先启用该提供方。"
          : item.autoCreateUsers
            ? en
              ? "Real sign-in may create a member."
              : "真实登录可能自动创建成员。"
            : en
              ? "Use an existing member account."
              : "请使用已有成员账号进行真实登录。"}
      </p>
      {busy ? (
        <Button
          onClick={() => {
            current.current?.abort();
            setBusy(false);
          }}
        >
          {en ? "Cancel test" : "取消测试"}
        </Button>
      ) : (
        <Button disabled={!item.enabled || !domain.trim()} onClick={run}>
          {en ? "Test login" : "测试登录"}
        </Button>
      )}
      <p role="status">
        {busy
          ? en
            ? "Complete sign-in in the popup."
            : "请在弹窗完成登录。如弹窗报错，请核对签名、回调和成员映射。"
          : message}
      </p>
    </section>
  );
}
