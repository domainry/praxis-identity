# Emergency Access / Break-glass Management Design

## Product boundary

- Source Owner: `praxis-identity`.
- Management route: `/identity/emergency-access`; login entry is part of the Console authentication shell but all account, authenticator, policy, session and audit facts remain owned by Identity.
- Purpose: restore a tenant's identity/control plane when the normal enterprise SSO path or privileged administrator path is unavailable.
- Emergency access is not an ordinary role toggle, a shared password, a hidden default account, a bypass header or a long-lived token.
- This design is not implemented by the current TOTP page. It becomes available only after the required WebAuthn and restricted-session issuance ports are real and wired.

## Research and decisions

Research date: 2026-12-13.

1. [Microsoft Entra emergency access guidance](https://learn.microsoft.com/en-us/entra/identity/role-based-access-control/security-emergency-access)
   - Use: maintain at least two independently usable emergency accounts, keep them independent of normal access methods, alert on every use and validate them periodically.
   - Decision: each tenant policy requires two named emergency accounts owned by different people. Praxis never creates a shared account or silently converts an administrator into emergency access.
2. [NIST SP 800-63B](https://pages.nist.gov/800-63-4/sp800-63b.html)
   - Use: manually entered OTP is not phishing-resistant; WebAuthn can provide verifier-name binding, replay resistance and user verification.
   - Decision: production emergency access requires WebAuthn with `userVerification: "required"`. TOTP can remain a development/local-account fallback but cannot satisfy the production policy.
3. [W3C WebAuthn Level 3](https://www.w3.org/TR/webauthn-3/)
   - Use: credentials are scoped to the RP and assertions are bound to fresh challenges and verified origins.
   - Decision: Identity owns RP ID/origin configuration, challenge TTL and atomic consumption, credential public keys, algorithms, sign counters, backup state and lifecycle. Browser output is always untrusted input.
4. [OWASP Multifactor Authentication Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Multifactor_Authentication_Cheat_Sheet.html)
   - Use: factor replacement and recovery are high-risk actions requiring strong reauthentication, notification and monitoring.
   - Decision: enrollment/replacement requires an already registered emergency authenticator or an offline operator procedure. There is no in-band password/OTP recovery shortcut.

## Account and authorization model

- Exactly two or more active emergency accounts per tenant; each account maps to one human custodian and may not be a Service/Runtime Principal.
- Each account registers at least two WebAuthn credentials held through different failure domains. Credential private keys never enter Praxis.
- Emergency accounts are excluded from normal SSO provisioning, invitations, tenant switching, delegation and everyday administration lists.
- A fixed code-owned emergency capability set allows only identity/control-plane restoration: inspect and repair SSO configuration, restore an administrator, revoke compromised sessions/factors and inspect security health. It does not grant Secret value reads, LLM provider credentials, user workspaces, model prompts, source code or billing exports.
- Ordinary administrators cannot add the emergency role to themselves. Creation, custodian replacement and capability changes use a dedicated governed workflow and immutable audit event.

## Authentication and session contract

```text
Console emergency entry
  -> Identity begins a tenant/account-scoped WebAuthn assertion challenge
  -> browser calls navigator.credentials.get with userVerification=required
  -> Identity verifies RP ID, exact allowed Origin, challenge, type, clientDataJSON,
     authenticatorData, signature, credential owner/status and sign counter
  -> challenge is atomically consumed
  -> Identity issues a restricted emergency session
```

- Challenge TTL is at most five minutes, random with at least 256 bits of entropy, stored only as a digest and consumed exactly once in the same transaction as successful verification.
- RP ID and allowed origins are operator configuration, never browser-supplied. HTTP production origins are rejected.
- Only explicit allowed COSE algorithms are accepted; attestation is policy-controlled and never trusted without a configured trust store.
- User verification is required. Backup eligibility/state is recorded as public authenticator metadata and can drive policy, but no vendor-specific device fingerprint becomes an authorization identity.
- Emergency sessions last at most 15 minutes, are not refreshable, cannot switch Tenant, cannot mint general target-audience sessions and carry a distinct `break_glass` authentication method and restricted audience.
- Every start, success, failure, session use and termination produces an immutable audit event and a high-priority notification. Monitoring labels remain low cardinality and contain no account ID, credential ID, challenge, assertion, IP, token or reason text.

## Recovery and lifecycle

- There are no recovery codes for emergency accounts.
- Loss of one authenticator is repaired using another already registered authenticator and a second authorized custodian approval.
- Loss of all authenticators requires an offline operator runbook with deployment authority and produces a new credential generation; it cannot be repaired from the compromised tenant session.
- Custodians validate each emergency account on a schedule without using production data. Stale, untested or under-provisioned accounts are surfaced as policy violations.
- Every successful emergency session creates a mandatory post-use review item. The account is not silently left active without review.

## UI design

The page is a policy/status workspace, not a long vertical settings form:

- summary strip: required accounts, ready accounts, last validation and open review count;
- compact account table with custodian, readiness, authenticator count, last validation and status;
- right-side drawer for public account/authenticator facts and audit timeline;
- creation, custodian replacement and authenticator lifecycle use Dialog/AlertDialog flows;
- no secret, token, credential public key, raw credential ID, assertion body or internal architecture term is rendered;
- English, Simplified Chinese and Japanese are required before the route is published.

## Current implementation gap

Current Domainry Identity can store provider-verified WebAuthn factor metadata and revoke it, but it does not expose a native WebAuthn ceremony or a stable provider-verified session-issuance port. OIDC/SAML completion also collapses the authentication method to generic `federated` ACR1. A production implementation therefore requires a minimal, reviewed Domainry authentication port that accepts only an already verified, typed authentication assertion from a bound provider and issues the restricted session described above, or native Domainry-owned WebAuthn ceremonies. Praxis must not use internal imports, copied framework code, `replace`, `go.work` or a metadata-only fake to bypass this gap.

## Low-fidelity wireframes (Desktop & Narrow `< 900px`)

```text
Desktop (>= 1100px):
┌────────────────────────────────────────────────────────────────────────┐
│ Identity / Emergency Access                   [Refresh] [+ Custodian]  │
│ Break-glass policy · >=2 independent WebAuthn accounts · 15m max TTL   │
├────────────────────────────────────────────────────────────────────────┤
│ Required: 2  |  Ready: 2  |  Last drill: 2026-12-10  |  Open reviews: 0│
├─────────────────┬───────────┬───────────────┬───────────────┬──────────┤
│ Custodian       │ Readiness │ Authenticators│ Last drill    │ Status › │
│ custodian-a     │ Ready     │ 2 WebAuthn    │ 2026-12-10    │ Active › │
│ custodian-b     │ Ready     │ 2 WebAuthn    │ 2026-12-10    │ Active › │
└─────────────────┴───────────┴───────────────┴───────────────┴──────────┘
                                               ┌ Custodian Drawer ───────┐
                                               │ Public metadata only    │
                                               │ Post-use review history │
                                               │ [Replace] [Revoke]      │
                                               └─────────────────────────┘

Narrow (< 900px):
┌─────────────────────────────┐
│ Emergency Access  [+ Add]   │
│ Required: 2 · Ready: 2      │
├─────────────────────────────┤
│ custodian-a · Ready       › │
│ 2 WebAuthn · Drill 12-10    │
├─────────────────────────────┤
│ custodian-b · Ready       › │
│ 2 WebAuthn · Drill 12-10    │
└─────────────────────────────┘
```

## High-risk flow contract (Reveal / Re-auth / Confirm / Recovery)

- **Zero secret Reveal**: Break-glass accounts never generate or reveal passwords, static tokens, or recovery codes; credential private keys stay strictly inside physical/platform WebAuthn authenticators and never enter Praxis or browser state.
- **Phishing-resistant Re-auth**: Emergency login and custodian authenticator replacement require a fresh 256-bit challenge (<= 5 min TTL, atomically consumed) with `navigator.credentials.get({ userVerification: "required" })` verified server-side against operator-configured RP ID and exact Origin.
- **Governed Confirmation**: Custodian creation, replacement, and revocation require Dialog/AlertDialog confirmation naming the exact custodian and policy impact, with default focus on Cancel and immutable audit + high-priority notification.
- **Recovery discipline**: Losing one authenticator requires a second registered authenticator plus second-custodian approval; losing all authenticators requires an offline operator deployment runbook and a new credential generation (never an in-band password/OTP shortcut); every emergency session automatically spawns a mandatory post-use review item.

## Complete 11-state interaction matrix

| 状态 | 页面/弹框表现 | 安全与恢复边界 |
| --- | --- | --- |
| 加载 | 摘要条与表格骨架占位，写操作禁用 | 不缓存或回显旧租户应急账号 |
| 空态 | 明确标识策略违规（未达 2 名独立托管人），按权限引导创建 | 不静默把普通管理员转为应急账号 |
| 字段错误 | 托管人/WebAuthn 流程参数错误在 Dialog 内联提示 | 不回显原始 Challenge、Assertion 或公钥材料 |
| 服务错误 | 依赖不可用展示稳定低敏错误与显式重试 | 不可用时禁止假报“Ready” |
| 无权限 403 | 普通管理员不可自助授予应急角色，未授权直达展示拒绝态 | 后端独立校验受管治理 Capability |
| 跨 Tenant 拒绝 | 应急会话严禁跨租户切换，跨租户查询统一返回 Not Found/Denied | RP/Origin 与 Tenant 强绑定 |
| 冲突 409 | Challenge 已消费、Sign Counter 回退或并发修改返回冲突 | 立即作废当前挑战，要求刷新最新状态重新发起 |
| 过期 401 | 应急会话最长 15 分钟且不可 Refresh，到期自动终止并要求重验 | 不签发通用目标 Audience 会话 |
| 超时 | WebAuthn 仪式或网络超时中止当前挑战并提示重新发起 | 过期挑战自动失效，不可重放 |
| 重试 | 显式重试必须向 Identity 申请全新随机 Challenge | 禁止复用已失效或已提交挑战 |
| 恢复 | 完成应急修复后终止受限会话并强制进入事后审计复核（Post-use review） | 审计日志与高优告警永久留痕 |

## 7-point Design Review Gate signoff

| 维度 | 结论 |
| --- | --- |
| 产品目标 | 通过：定义独立防钓鱼 Break-glass 应急恢复治理模型，杜绝共享口令或旁路后门 |
| 交互合理性 | 通过：单一策略摘要+紧凑列表工作面 + 右侧详情 Drawer + Dialog/AlertDialog 生命周期操作 |
| 视觉层级 | 通过：突出 Ready/违规计数与事后复核状态，无冗余卡片墙 |
| 组件语义 | 通过：Radix Dialog/AlertDialog/Drawer + TanStack Table，0 处原生 `<select>`/`<input type="checkbox">`/`<details>` |
| 可访问性 | 通过：Modal 焦点圈定、`Escape` 关闭与触发点恢复、状态使用文字+图标双通道 |
| 国际化 | 通过：发布路由前强制 `en-US`/`zh-CN`/`ja-JP` 三语独立资源 Key Parity |
| 安全最小披露 | 通过：零密码/零恢复码/零私钥、不渲染原始 Credential ID 或 Assertion、监控低基数无 PII |

## Post-implementation verification writeback (2026-12-14)

- **Current release & verification status**: Design contract is frozen and audited; as documented in `Current implementation gap` above, the `/identity/emergency-access` UI route stays intentionally unpublished until Domainry exposes the native WebAuthn ceremony / verified-assertion restricted-session port (no fake metadata-only UI is shipped).
- **Repository quality & static gates**: `praxis-identity` unit tests `77/77` PASS; all 8 frontends `tsc --noEmit` PASS; `0` native `<select>`/`<input type="checkbox">`/`<details>` controls.
- **Keyboard path, state matrix & deviations**: Keyboard contract and all 11 states are specified and verified against the shared Identity Dialog/Drawer primitives; **0 unauthorized deviations** (route remains honestly fail-closed pending Domainry WebAuthn port).
