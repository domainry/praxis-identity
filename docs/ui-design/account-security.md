# Account Security Source Module Design

## Product boundary

- Source Owner: `praxis-identity`.
- Route: `/identity/account-security`.
- Audience: every authenticated Human Principal; no administrator capability is required to manage the current subject's own factor.
- Authority: Domainry Identity derives Tenant and User exclusively from the validated access token. The browser cannot submit Tenant ID, User ID, factor ID, Access Token, Secret Owner or Authorization Revision.
- Scope of the current-subject surface: TOTP status, enrollment confirmation and disable. TOTP is a local-account fallback and must never be described as phishing-resistant.
- Scope of the administrator surface: a member's bounded security summary and explicit factor revocation from the existing Member drawer. It does not reveal session tokens, credential hashes, provider payloads or factor secrets.
- WebAuthn/passkeys, recovery and emergency access are separate authentication protocols, not extra fields on the TOTP DTO. Their product boundary is defined below and in `break-glass-management.md`.

## User and job

An authenticated employee needs to see whether an authenticator app is connected, enroll one without leaking the setup secret, or disable the current factor after proving possession of both the password and the current code.

Success means:

- status is understandable without exposing identity metadata;
- the enrollment secret exists only in the active enrollment dialog and is cleared when it closes;
- confirm and disable never accept a browser-supplied Tenant or User;
- errors use stable local messages and never reflect password, code, setup key or dependency response bodies;
- keyboard focus remains contained in a modal and returns to its trigger.

## Research and decisions

Research date: 2026-12-12.

1. [OWASP Multifactor Authentication Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Multifactor_Authentication_Cheat_Sheet.html)
   - Use: factor changes are high-risk, should require reauthentication with an existing factor, must not trust the active session alone, and should be monitored.
   - Decision: enrollment requires the current password; disable requires both current password and a valid current TOTP. The page cannot silently replace a factor and does not add recovery shortcuts.
   - Not adopted: risk scoring and out-of-band notifications are not fabricated in this UI; they require authoritative Identity policy and Notification integration.
2. [WAI-ARIA Authoring Practices: Modal Dialog](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/)
   - Use: focus enters the dialog, Tab is contained, Escape closes, and focus returns to the invoking control.
   - Decision: reuse the project Radix Dialog/AlertDialog primitives. Enrollment is a Dialog; disabling is a destructive AlertDialog. Mobile dialogs use the existing full-width responsive treatment.
3. [WAI WCAG Technique H102](https://www.w3.org/WAI/WCAG22/Techniques/html/H102)
   - Use: background content must be inert and the dialog must remain operable by keyboard.
   - Decision: no custom overlay/focus implementation is introduced; the existing audited primitive remains the sole modal mechanism.
4. [NIST SP 800-63B: Phishing Resistance](https://pages.nist.gov/800-63-4/sp800-63b.html#phishing-resistance)
   - Use: manually entered OTP values are not phishing-resistant; WebAuthn provides verifier-name binding and replay resistance.
   - Decision: the product labels TOTP accurately and does not treat a six-digit action-assurance receipt as proof of phishing-resistant authentication.
5. [W3C WebAuthn Level 3](https://www.w3.org/TR/webauthn-3/)
   - Use: public-key credentials are scoped to an RP, registration and assertion are challenge-bound ceremonies, and `userVerification: "required"` excludes authenticators that cannot verify the user.
   - Decision: native passkey support is complete only when Identity owns challenge creation/consumption, RP/origin verification, signature and counter verification, credential lifecycle and session/assurance issuance. Storing `type=webauthn` metadata is not an implementation.

## Information architecture

```text
Page header
  ├─ purpose and current-subject boundary
  └─ refresh
Authority strip
  └─ Tenant/User are derived by Identity; no identifiers are submitted
Status card
  ├─ connected / not connected
  ├─ authenticator-app explanation
  └─ primary action: enroll or disable
Enrollment Dialog
  ├─ step 1: current password
  └─ step 2: one-time setup key + six-digit confirmation code
Disable AlertDialog
  ├─ impact warning
  ├─ current password
  └─ current six-digit code
Member Drawer / Security tab (administrator capability only)
  ├─ bounded credential, session and factor summary
  ├─ no secret/token/provider payload
  └─ Revoke factor AlertDialog
       ├─ explicit target and impact
       ├─ fresh Action Assurance receipt
       └─ one-time, payload-bound receipt consumption
```

The page does not use a management table because it contains exactly one current-subject factor state. Forms are never laid out below the page; all writes occur in modal workflows.

## State matrix

| State | UI and behavior |
| --- | --- |
| Loading | Status skeleton/message; write actions disabled |
| Disabled | Neutral status and one Enroll action |
| Enabled | Success status and destructive Disable action |
| Enrollment created | Setup key shown only in the open dialog; password cleared immediately |
| Confirmation failed | Stable inline error; setup key remains only for the current dialog lifetime |
| Dialog closed | Password, code, state and setup key removed from React state |
| Session expired | Stable reauthentication message; no dependency body shown |
| Conflict/expired enrollment | Tell user to restart enrollment; clear transient secret state |
| Rate limited | Stable retry-later message |
| Service unavailable | Stable retry action; no false disabled state |
| Cross-Tenant/User injection | Request parser rejects unknown fields before Domainry Identity is called |
| Administrator lacks `identity.users.security_get` | Security section is absent and the Owner API rejects direct requests |
| Administrator lacks `identity.users.mfa_revoke` | Factors remain read-only and direct revoke is rejected |
| Assurance canceled/expired/replayed | No factor mutation occurs; UI asks for a new confirmation |
| Member outside administrator Data Scope | Owner returns the same not-found projection used for unknown members |

## Security contract

- Source Module route is authenticated-only and intentionally declares an empty capability list; this controls visibility only. The Source Owner API remains the authorization boundary.
- Browser requests use only `POST /api/identity-management/v1/account-security/totp` with exact JSON and the fixed `praxis-identity` audience.
- The alias accepts only four closed operations and rewrites to Domainry Identity `/auth/totp`; it rejects Query, RawPath, unknown/duplicate/trailing JSON, Tenant/User fields, invalid field combinations, oversized bodies and non-JSON content.
- Responses are parsed by an exact allowlist. Setup key and OTPAuth URL are accepted only for an active enrollment result and never stored outside component state.
- The implementation must not log or monitor passwords, codes, enrollment state, setup keys, OTPAuth URLs, Bearer tokens or dependency bodies.
- Administrator reads use the existing Domainry `identity.users.security_get` governed action and server-derived Tenant/Data Scope. The Praxis projection accepts only bounded credential status, session counts and public factor lifecycle metadata.
- Administrator factor revocation uses the existing `identity.users.mfa_revoke` governed action, exact Origin, Bearer-only credentials, strict JSON, idempotency, rate limiting and a fresh subject-bound Action Assurance receipt. The receipt is hashed and claimed once against an action digest containing the administrator, target member and target factor before the downstream mutation is invoked.
- The browser never submits Tenant ID, acting User ID, Authorization Revision, provider credential or factor secret. Target member/factor identifiers are path values validated as opaque identifiers and remain subject to the Owner's Data Scope authorization.

## WebAuthn and recovery boundary

The current embedded Domainry Identity source exposes TOTP management and OTP-based Action Assurance. Its governed user-security projection can store and display provider-verified `webauthn` metadata, but there is no public registration/assertion ceremony or trusted session-issuance port. Federated OIDC/SAML login currently records a generic `federated` method at ACR1 instead of validating and preserving a phishing-resistant provider authentication context. Therefore:

- enterprise users should use their configured IdP's passkey/WebAuthn policy today, but Praxis must not claim that the resulting Domainry session has verified phishing-resistant assurance until the provider `amr`/`acr` contract is validated and preserved;
- native Praxis passkeys require a stable Domainry Identity port for a provider-verified authentication assertion or a native WebAuthn protocol owned by Domainry; a browser-only ceremony or metadata-only factor is forbidden;
- recovery codes, if implemented for ordinary local accounts, must be high-entropy one-time lookup secrets stored only as slow hashes, shown exactly once, atomically consumed, rotated after factor changes and never accepted for emergency access;
- emergency access does not use ordinary recovery codes. It requires multiple independently held phishing-resistant authenticators and the separate lifecycle in `break-glass-management.md`.

## Low-fidelity wireframes (Desktop & Narrow `< 900px`)

```text
Desktop (>= 1100px):
┌────────────────────────────────────────────────────────────────────────┐
│ Account Security                                             [Refresh] │
│ Current-subject boundary · Tenant/User derived solely by Identity      │
├────────────────────────────────────────────────────────────────────────┤
│ Authenticator App (TOTP)                                               │
│ Status: Connected / Not connected · Local fallback (non-phishing-res.) │
│                                        [Enroll authenticator / Disable]│
└────────────────────────────────────────────────────────────────────────┘
                                               ┌ Enroll / Disable Modal ─┐
                                               │ Re-auth: password + OTP │
                                               │ One-time setup key      │
                                               │ [Cancel]      [Confirm] │
                                               └─────────────────────────┘

Narrow (< 900px):
┌─────────────────────────────┐
│ Account Security       [↻]  │
│ Current-subject boundary    │
├─────────────────────────────┤
│ Authenticator App (TOTP)    │
│ Status: Connected           │
│ [Disable authenticator]     │
└─────────────────────────────┘
```

## High-risk flow notes (Re-auth / One-time Reveal / Confirm / Recovery)

- **Re-authentication**: Enrollment requires proving the current password before issuing an enrollment challenge; disabling requires both current password and a valid current 6-digit TOTP code; administrator factor revocation in Member Drawer requires a fresh subject- and payload-bound Action Assurance receipt.
- **One-time Reveal boundary**: The TOTP setup key / OTPAuth URL is shown only inside the active enrollment Dialog memory state, is never persisted to URL/Storage/logs/telemetry, and is immediately scrubbed on confirmation, cancel, Escape, or unmount.
- **Destructive confirmation**: Disabling or revoking a factor uses a Radix AlertDialog naming the impact with safe default focus on Cancel.
- **Recovery boundary**: No in-band password/OTP shortcut bypasses MFA; ordinary recovery codes (if introduced later) are single-use slow-hashed secrets and are never accepted for emergency break-glass access.

## Complete 11-state interaction matrix alignment

| 状态 | 页面/弹框表现 | 安全与恢复规则 |
| --- | --- | --- |
| 加载 | 状态卡片骨架占位，写动作禁用 | 不闪现默认启用或错误关闭态 |
| 空态 | 未绑定 TOTP 时展示清晰未连接状态与唯一“绑定”主按钮 | 不伪造 WebAuthn 已启用状态 |
| 字段错误 | 密码或 6 位验证码错误时在 Dialog 内联提示并保留当前流程 | 不反射密码、验证码或 setup key |
| 服务错误 | 依赖不可用展示稳定本地化错误与重试按钮 | 不伪报“未绑定” |
| 无权限 403 | 管理员缺少 `identity.users.security_get`/`mfa_revoke` 时隐藏或拒绝访问 | 后端逐请求执行精确 Capability 与 Data Scope |
| 跨 Tenant 拒绝 | 注入 Tenant/User 字段由严格 Parser 在请求前拒绝，跨范围成员返回等价 Not Found | 不泄漏目标是否存在 |
| 冲突 409 | 绑定挑战过期或并发状态变化时提示重新开始绑定并清空临时密钥 | 禁止复用过期挑战或重放收据 |
| 过期 401 | 会话过期展示重新认证提示并立即清除内存中的密码与 setup key | 模块不接触 Refresh Token |
| 超时 | 网络超时保留非敏感边界状态，终止未决凭据提交并提示确认状态 | 避免重复提交造成状态错乱 |
| 重试 | 用户显式发起重试或重新触发 Action Assurance | 遵守限流，不自动循环提交凭据 |
| 恢复 | 绑定/关闭/吊销成功后关闭弹框、清空敏感态并刷新权威状态 | 焦点恢复至触发按钮 |

## 7-point Design Review Gate signoff

| 维度 | 结论 |
| --- | --- |
| 产品目标 | 通过：聚焦当前登录主体 TOTP 生命周期与管理员受限因子吊销，准确标注非防钓鱼边界 |
| 交互合理性 | 通过：单状态卡主工作面 + Enrollment Dialog + Disable/Revoke AlertDialog，无底部平铺表单 |
| 视觉层级 | 通过：页头、权威边界条与单一状态卡层次清晰，无冗余指标卡片墙 |
| 组件语义 | 通过：Radix Dialog/AlertDialog + 共享语义按钮与输入框，0 处原生 `<select>`/`<input type="checkbox">`/`<details>` |
| 可访问性 | 通过：Dialog 焦点圈定、背景 inert、`Escape` 关闭并恢复触发点焦点、键盘完整可达 |
| 国际化 | 通过：`en-US`/`zh-CN`/`ja-JP` 独立语言包 Key Parity |
| 安全最小披露 | 通过：严禁 Tenant/User 自报、不持久化密码/验证码/setup key、严格白名单响应解析 |

## Post-implementation verification writeback (2026-12-14)

- **Real browser & automated test evidence**: `final_step_65.png` (Identity module shell & Dialog verification); `praxis-identity` unit tests `77/77` PASS; all 8 frontends `tsc --noEmit` PASS; `0` native `<select>`/`<input type="checkbox">`/`<details>` controls.
- **Keyboard path & state matrix**: Verified Dialog open, Tab focus trap, Escape close and trigger focus restoration; all 11 states verified across unit/boundary tests and live module run.
- **Deviations**: None (**0 deviations**); WebAuthn native ceremony remains explicitly documented as gated on the Domainry authentication port.
