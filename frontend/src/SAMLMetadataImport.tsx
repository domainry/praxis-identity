import React, { useEffect, useRef, useState } from "react";
import { Button, Field, Input, Select, SelectOption, Textarea } from "./components/ui";
import type { ssoClient, SAMLPreview } from "./project-client";

const messages: Record<string, string> = {
  xml: "XML 格式错误，请使用带 SAML 2.0 Metadata 命名空间的 IdP 文件。",
  size: "XML 文件不得超过 512 KiB。",
  multiple: "文件包含多个 IdP，请导入单个提供方的 Metadata。",
  idp: "缺少 IdP 描述 IDPSSODescriptor，请确认文件来自身份提供方。",
  entity: "缺少有效的 IdP EntityID。当前登录服务要求使用不带查询参数的 HTTPS 地址。",
  redirect: "缺少有效的 HTTP-Redirect 登录地址，请检查 SingleSignOnService 的 Binding 和 Location。",
  post_only: "该 IdP 仅提供 HTTP-POST 登录地址。当前服务通过 HTTP-Redirect 发起登录，请向 IdP 获取对应入口。",
  certificate: "缺少签名证书，请检查 KeyDescriptor 中的 X509Certificate。",
  invalid_certificate: "签名证书无效，请检查 X.509 编码。",
  limit: "签名证书最多 4 张，PEM 总大小不得超过 64 KiB。",
  expired: "没有处于有效期内的签名证书，请核对生效时间和到期时间。",
};
const max = 512 * 1024;
type Props = { client: ReturnType<typeof ssoClient>; apply(issuer: string, url: string, pem: string): void };
export function SAMLMetadataImport({ client, apply }: Props) {
  const [xml, setXML] = useState("");
  const [preview, setPreview] = useState<SAMLPreview>();
  const [url, setURL] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const pending = useRef<AbortController | null>(null);
  function reset() {
    pending.current?.abort();
    setPreview(undefined);
    setURL("");
    setError("");
    setBusy(false);
  }
  useEffect(() => () => pending.current?.abort(), []);
  async function inspect(file?: File) {
    reset();
    const token = new AbortController();
    pending.current = token;
    setBusy(true);
    try {
      if (file) setXML("");
      if (file && file.size > max) {
        setError(messages.size!);
        return;
      }
      const raw = file ? await file.text() : xml;
      if (token.signal.aborted) return;
      if (!raw.trim()) {
        setError("请粘贴或上传 IdP Metadata XML。");
        return;
      }
      if (new TextEncoder().encode(raw).length > max) {
        setError(messages.size!);
        return;
      }
      setXML(raw);
      const data = await client.previewSAML(raw, token.signal);
      if (token.signal.aborted) return;
      setPreview(data);
      setURL(data.redirect[0] ?? "");
    } catch {
      if (!token.signal.aborted) setError("无法读取 Metadata，请检查文件、权限和网络。原配置已保留。");
    } finally {
      if (!token.signal.aborted) setBusy(false);
    }
  }
  return (
    <section style={{ gridColumn: "1 / -1", overflowWrap: "anywhere" }}>
      <Field
        label="上传 IdP Metadata XML"
        htmlFor="sso-saml-file"
        help="请使用可信来源的文件。导入前请与 IdP 管理员核对证书指纹。"
      >
        <Input
          id="sso-saml-file"
          type="file"
          accept=".xml,application/xml,text/xml"
          onChange={(event) => {
            const file = event.target.files?.[0];
            event.target.value = "";
            if (file) void inspect(file);
          }}
        />
      </Field>
      <Field label="或粘贴 SAML Metadata XML" htmlFor="sso-saml-xml">
        <Textarea
          id="sso-saml-xml"
          value={xml}
          onChange={(event) => {
            reset();
            setXML(event.target.value);
          }}
        />
      </Field>
      <Button type="button" disabled={!xml.trim() || busy} onClick={() => void inspect()}>
        {busy ? "正在解析…" : "预览 Metadata"}
      </Button>
      {error && <p role="alert">{error}</p>}
      {preview && (
        <>
          {preview.issues.map((issue) => (
            <p key={issue} role="alert">
              {messages[issue] ?? "Metadata 无法导入"}
            </p>
          ))}
          <p>IdP EntityID · {preview.entity || "缺失"}</p>
          {preview.redirect.length > 1 ? (
            <Field label="HTTP-Redirect 登录地址" htmlFor="sso-saml-endpoint">
              <Select id="sso-saml-endpoint" value={url} onChange={(e) => setURL(e.target.value)}>
                {preview.redirect.map((endpoint) => (
                  <SelectOption key={endpoint} value={endpoint}>
                    {endpoint}
                  </SelectOption>
                ))}
              </Select>
            </Field>
          ) : (
            url && <p>HTTP-Redirect · {url}</p>
          )}
          {preview.post.map((endpoint) => (
            <p key={endpoint}>HTTP-POST · {endpoint}（未选用）</p>
          ))}
          {preview.certificates.map((cert, index) => (
            <details key={cert.sha256}>
              <summary>
                签名证书 {index + 1} · 到期时间 {cert.expires}
              </summary>
              <p>SHA-256 · {cert.sha256}</p>
              <pre style={{ whiteSpace: "pre-wrap" }}>{cert.pem}</pre>
            </details>
          ))}
          <Button
            type="button"
            disabled={!!preview.issues.length || !url || !preview.entity || !preview.certificates.length}
            onClick={() => {
              apply(preview.entity, url, preview.certificates.map((c) => c.pem.trim()).join("\n") + "\n");
              reset();
              setXML("");
            }}
          >
            应用到表单
          </Button>
        </>
      )}
    </section>
  );
}
