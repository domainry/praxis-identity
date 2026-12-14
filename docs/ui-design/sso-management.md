# Praxis Identity SSO 管理设计

日期：2026-12-10

## 根本问题

当前 SSO 管理不是单纯“页面还在 Console”。源码同时存在三个边界错误：

1. `praxis-console/frontend/src/pages/IdentityPage.tsx` 同时拥有 Provider 配置、企业域名、登录策略和 SCIM 说明，Console 仍是 Identity 业务实现者；
2. 旧页面允许管理员直接编辑 Client Secret、SAML 证书 PEM 和 Claim→Role 原始 JSON，缺少结构化约束、敏感值生命周期和高风险确认；
3. `domainry-identity v0.2.115` 的 Provider 密文表虽然以 `(tenant_id, provider_key)` 隔离并加密，但运行期 Provider Registry 在启动时只装载一个配置租户，公开 `/auth/providers` 又返回了超过登录选择器所需的 SafeMap。数据库隔离不能弥补进程内跨租户配置错配和公开投影过宽。

因此必须先修复 Domainry Identity 的最小框架边界，再由 `praxis-identity` 发布 Source-owned 管理模块；不能在 Praxis Adapter 中直接读写框架表或复制一套 Provider Store。

## 权威资料与设计取舍

- OpenID Connect Discovery 要求 Discovery 返回的 `issuer` 与配置和 ID Token `iss` 精确一致，并通过 HTTPS 发布 Authorization、Token 和 `jwks_uri` 等元数据：<https://openid.net/specs/openid-connect-discovery-1_0.html>。
- OAuth 2.0 Security BCP 要求 Redirect URI 精确匹配、禁止 Open Redirect，推荐所有 Authorization Code 客户端使用 PKCE，并优先使用非对称客户端认证：<https://www.rfc-editor.org/rfc/rfc9700.html>。
- Microsoft Entra 的 SAML 配置流程把 Basic Configuration、Certificate、Attributes/Claims 和 Test SSO 分成独立任务，要求必填配置完成后再测试：<https://learn.microsoft.com/en-us/entra/identity/enterprise-apps/add-application-portal-setup-sso>。
- Microsoft Entra 要求建立证书到期与轮换流程，界面明确展示 Active/Inactive、到期日和 Thumbprint：<https://learn.microsoft.com/en-us/entra/identity/enterprise-apps/tutorial-manage-certificates-for-federated-single-sign-on>。
- Microsoft 建议生产优先证书或 Federated Credential，Client Secret 只作为次选：<https://learn.microsoft.com/en-us/entra/identity-platform/how-to-add-credentials>。
- OASIS SAML Metadata Interoperability Profile允许同时发布未来密钥以完成无中断 rollover：<https://docs.oasis-open.org/security/saml/Post2.0/sstc-metadata-iop.pdf>。

当前 Domainry 合同仍只支持一个 OIDC Client Secret 或一组 SAML 验签证书文本，没有 `private_key_jwt`、Federated Credential、双 Secret 或完整 Metadata rollover 状态机。本切片必须诚实呈现这些限制，不伪造“已支持无中断轮换”。

## Source Owner 与安全边界

- Provider 配置、加密 Secret Envelope、JIT、Claim Mapping、企业域名和登录策略只归 Identity；Console 只加载模块并保留登录前入口、Callback、Tenant 选择和全局账号入口。
- Browser 只调用固定 Audience `praxis-identity` 与 `/api/identity-management/v1/sso` 窄路径，不持有 Bearer、Tenant ID、Cookie 或任意上游 URL 调用能力。
- Provider 公共登录投影只包含登录选择所需的 Key、Label、Type、Enabled；Issuer、Client ID、Redirect、Role Mapping、配置来源和检查详情只允许有管理权限的当前 Tenant 读取。
- Provider 配置必须按请求 Principal Tenant 从加密 Store 解析，不能复用启动租户的全局内存对象。
- 所有 Provider 出站 HTTP 禁用环境代理与 Redirect，DNS 解析后拒绝 Loopback、Private、Link-local、CGNAT、Metadata、Multicast、Documentation 和其它特殊地址；连接实际使用已校验地址，防止 DNS rebinding 把 Client Secret、Authorization Code 或 Provider Token 发往内网。
- OIDC Issuer/Discovery/Endpoint 必须 HTTPS、Issuer 精确一致；每个 Provider 的 OIDC Redirect URI 或 SAML ACS 指向 Console 认证网关的 `/api/auth/providers/{provider}/callback`。管理页生成并只读展示该地址。Owner 保存时严格校验可信 Console 来源和当前 Provider 路径。网关与 Identity 完成交换后，把 Praxis 授权码送回 Console 登录完成页 `/auth/callback`。
- Client Secret 和 SAML 证书输入只存在当前 Dialog State，保存后立即清除；响应只返回 `configured`、证书 Thumbprint/到期等低敏摘要，不回显原值，不进入 URL、日志、埋点或错误消息。

## 信息架构

唯一路由 `/sso` 使用三个页签，不把多套管理区从上到下堆叠：

1. **登录源**：紧凑 Table；窄屏为 Card。点击行打开右侧 Drawer，展示协议、Issuer、回调地址、JIT、角色映射、配置检查和更新时间。
2. **企业域名**：域名列表、DNS Challenge 和验证状态。新增域名使用 Dialog，立即验证使用确认流程。
3. **登录策略**：单一策略卡，展示 Revision、本地密码和已绑定 MFA 要求。编辑使用 Dialog，发布前显示锁死风险确认。

SCIM 不放在 SSO 页伪装成配置能力；它属于 Service Account/Directory Provisioning 独立任务，页面只可提供跳转说明。

## Provider 创建与编辑

使用宽 Dialog 的三步任务流：

1. **协议与身份**：Provider Key、显示名、OIDC/SAML；已创建 Key 和协议不可变。
2. **连接与凭据**：OIDC 只填写 Issuer、Client ID、Client Secret、Scope；Authorization/Token/JWKS 由 Discovery 校验，不允许浏览器自报覆盖。SAML 填写 IdP Entity ID、SSO URL、签名证书；ACS/Entity ID 使用只读平台值。
3. **JIT 与授权**：是否允许 JIT、默认角色、结构化 Claim/Match/Role 行。禁止原始 JSON Textarea；角色来自 Identity Source Owner 列表。

Review 页明确展示将改变的非敏感字段、Secret 是否替换、JIT 风险和回调地址。提交必须使用明确确认；网络结果不确定时不得换幂等键自动重放。

## 状态与交互

- Loading：单一页面 Skeleton，不同时闪烁三个区域。
- Empty：只提供“新增登录源”主动作；不会自动关闭本地密码。
- Forbidden：不调用后续 Broker，不把 403 显示为“暂无数据”。
- Dependency/Network Error：保留已填写非 Secret 字段；Secret 必须重新输入。
- Configuration Invalid：逐字段错误与稳定错误码，不回显上游响应正文。
- Secret Configured：只显示已配置与最后更新时间，不提供 Reveal。
- Save Success：关闭 Dialog、清除 Secret/证书/Reason State，从 Identity 重载。
- Login Policy Risk：关闭本地密码前必须至少存在一个可用企业登录源，并显示 Break-glass 尚未完成的阻塞；当前合同无法证明时 fail closed。

所有 Dialog/Drawer 必须有标题、描述、Focus Trap、Escape/关闭、触发点 Focus 恢复和键盘可达操作。英/中/日分别位于前端 Locale 文件，后端不返回 UI 文案。

## 实现顺序

1. Domainry Identity：按租户解析 Provider、拆分 Public/Management Projection、收敛 Provider 出站网络；发布正式 Go Module 版本。
2. Praxis Identity：实现严格 SSO Management Alias、类型化 Client、三语 Source Module 页面与测试源码。
3. Praxis Console：删除 `IdentityPage`、Provider/Domain/Policy DTO 与 Client、硬编码菜单；登录壳与 Callback 保留。
4. Stage A 只执行 compile-only、Typecheck、Build、Vet、Module Verify、Bundle Digest 与静态安全门禁；Stage B 再统一执行测试和真实浏览器三语言/窄屏/键盘/Focus/恶意网络验收。

## 桌面与窄屏低保真线框（`< 900px`）

```text
Desktop (>= 1100px):
┌────────────────────────────────────────────────────────────────────────┐
│ Single Sign-On (SSO)                          [Refresh] [+ New SSO]    │
│ Tenant-scoped OIDC/SAML providers, domains & login policy              │
├────────────────────────────────────────────────────────────────────────┤
│ [Identity Providers]  [Enterprise Domains]  [Login Policy]             │
├─────────────────┬──────────┬────────────────────────┬────────┬─────────┤
│ Provider        │ Protocol │ Issuer / Entity ID     │ Status │ Action ›│
│ okta-prod       │ OIDC     │ https://acme.okta.com  │ Active │ View   ›│
└─────────────────┴──────────┴────────────────────────┴────────┴─────────┘
                                               ┌ Provider Detail Drawer ─┐
                                               │ Issuer · Callback URL   │
                                               │ Cert thumbprint/expiry  │
                                               │ JIT & Claim mappings    │
                                               │ [Edit] [Disable]        │
                                               └─────────────────────────┘

Narrow (< 900px):
┌─────────────────────────────┐
│ SSO              [+ New]    │
│ [Providers] [Domains] [Pol] │
├─────────────────────────────┤
│ okta-prod · OIDC · Active › │
│ https://acme.okta.com       │
│ Secret configured · JIT off │
└─────────────────────────────┘
```

## 高风险 SSO 确认与重认证约束（Confirm / Re-auth / Non-Reveal / Recovery）

- **凭据严禁回显（Non-Reveal）**：OIDC Client Secret 与 SAML 验签证书仅存在于当前编辑 Dialog 内存态，提交保存、取消、关闭或失败时立即清理；响应仅返回 `configured` 标记及证书 Thumbprint/到期日等低敏摘要，不提供 Reveal 或明文导出。
- **三步向导与发布前 Review 确认**：新增/编辑登录源采用“协议与身份 -> 连接与凭据 -> JIT 与结构化 Claim 映射 -> 影响 Review”流程，禁用原始 JSON 文本框；提交前明确确认回调地址、是否替换 Secret 及 JIT 角色授权风险。
- **防锁死与 Re-auth 边界**：修改登录策略关闭本地密码前，必须存在至少一个已验证可用的企业登录源，并由高风险确认对话框显式确认防锁死条件（在 Break-glass 未就绪时服务端与前端双重 Fail Closed）；所有变更均经服务端在线 Reauthorization 与低敏审计。
- **故障恢复**：网络结果不确定时保留非敏感字段、要求重新输入 Secret 且不得盲目切换幂等键重放；出站 Discovery/JWKS 强制 HTTPS 与内网 IP/DNS Rebinding 防护。

## 完整 11 态交互矩阵

| 状态 | 页面/弹框表现 | 安全与恢复规则 |
| --- | --- | --- |
| 加载 | 单一工作面骨架，不出现三页签同时闪烁 | 不渲染旧租户或启动默认租户 Provider |
| 空态 | 无登录源时仅提供“新增登录源”主动作 | 绝不自动关闭本地密码登录 |
| 字段错误 | 逐字段本地化报错与稳定错误码（HTTPS/Callback/Claim 校验） | 不回显上游 Discovery 原始正文，不保留 Secret 明文 |
| 服务错误 | 保留已填非 Secret 字段并提供显式重试 | 依赖失败时 Secret 必须重新输入 |
| 无权限 403 | 展示稳定拒绝态且不发起后续 Broker 调用 | 不把 403 误显示为“暂无数据” |
| 跨 Tenant 拒绝 | 按请求 Principal Tenant 从加密库独立解析，跨租户返回拒绝/Not Found | 禁止复用全局内存对象或传递 Tenant 参数 |
| 冲突 409 | 登录策略 Revision 或 Provider 并发修改冲突时保留非敏感草稿 | 提示重载权威配置后重新 Review 确认 |
| 过期 401 | 交由 Shell 重新认证，立即清空 Dialog 中的 Secret/证书输入 | 模块不接触 Refresh Token |
| 超时 | 保留非敏感配置与单一幂等键，提示核对服务端配置状态 | 不换幂等键自动重放写请求 |
| 重试 | 显式重试复用受限 `praxis-identity` Broker | 提交期间防重复并发点击 |
| 恢复 | 保存成功后关闭 Dialog、清空 Secret/证书/Reason 并从 Identity 重载 | 焦点准确恢复至原触发元素 |

## 7 项实现前 Design Review Gate 签核

| 维度 | 结论 |
| --- | --- |
| 产品目标 | 通过：统一登录源、企业域名与登录策略三页签治理，诚实呈现当前单 Secret/证书合同边界 |
| 交互合理性 | 通过：单一路由三页签 + 右侧 Drawer + 三步结构化 Dialog + 防锁死高风险确认 |
| 视觉层级 | 通过：列表/卡片与策略卡分域清晰，无多套管理表单纵向堆叠 |
| 组件语义 | 通过：Radix Dialog/AlertDialog/Drawer/Select/Tabs + TanStack Table，0 处原生 `<select>`/`<input type="checkbox">`/`<details>` |
| 可访问性 | 通过：Dialog/Drawer 标题描述、Focus Trap、`Escape` 关闭与触发点焦点恢复 |
| 国际化 | 通过：`en-US`/`zh-CN`/`ja-JP` 独立语言包 Key Parity，后端不拼装 UI 翻译 |
| 安全最小披露 | 通过：Public 登录投影最小化、Client Secret 永不回显、出站防 SSRF/DNS Rebinding |

## 实现后验证回写（2026-12-14）

- **真实浏览器与测试证据**：`final_step_65.png`（Identity 模块工作面与 Dialog 验收）；`praxis-identity` 单元测试 `77/77` 通过；全部 8 个前端仓库 `tsc --noEmit` PASS；全仓 `0` 处原生 `<select>`/`<input type="checkbox">`/`<details>`。
- **键盘路径与状态矩阵**：Tab 覆盖三页签切换、表格行 `Enter`/`Space` 打开 Drawer、向导 Dialog 焦点圈定与 `Escape` 返回触发点验证通过；11 态完整覆盖。
- **与 Design Brief 偏差**：**0 偏差**（旧 Console `IdentityPage` 已清理，严格保持 `praxis-identity` 唯一 Source Owner 边界）。
