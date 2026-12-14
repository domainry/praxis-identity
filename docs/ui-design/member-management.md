# Member management

> Status: implementation-aligned design review, 2026-12-13  
> Owner: `praxis-identity`  
> Route: `/members`

## Product outcome

An enterprise administrator must be able to find human members, invite or directly provision one, inspect the authoritative organization assignment, grant or revoke an eligible role, disable or re-enable access, and retry a failed invitation without leaving the member workspace. The page is not a generic user-record editor: human identity, organization placement, login lifecycle, one-time credential handling, authorization scope, and retained business history are the product concepts.

The Console only authenticates the user, resolves the current tenant, loads the signed Source Module, and brokers a target-audience request. Member UI, DTO validation, permission and Data Scope enforcement, persistence, credential lifecycle, audit facts, and monitoring belong to `praxis-identity` and its Domainry Identity Source Owner dependency.

## Evidence reviewed

- [Microsoft Entra: add or delete users](https://learn.microsoft.com/en-us/entra/fundamentals/how-to-create-delete-users) separates internal user creation from external invitation and makes identity type an explicit administrator choice.
- [Microsoft Entra: revoke user access](https://learn.microsoft.com/en-us/entra/identity/users/users-revoke-access) shows that disabling access and revoking sessions are security actions distinct from deleting business history.
- [Atlassian drawer usage](https://atlassian.design/components/drawer/usage/) supports keeping list context while inspecting or acting on one member.
- [Carbon modal guidance](https://www.carbondesignsystem.com/building-blocks/core/components/modal/guidelines/) requires focused, bounded tasks and explicit destructive confirmation instead of embedding long forms below a table.
- [WAI-ARIA modal dialog pattern](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/) requires inert background content, trapped keyboard focus, `Escape` behavior, an accessible name, deliberate initial focus, and focus restoration.

## Information architecture

The page has one primary workspace instead of vertically stacking a list, detail form, password panel, and action forms.

1. Page header: product purpose plus “Invite member” as the primary action and “Create directly” as a secondary administrative action.
2. Authority strip: explains that only human accounts visible to the current tenant, capability, and Data Scope are shown.
3. Table toolbar: server-side search, status filter, visible/total count, and refresh.
4. Compact member table: name/email, organization, worker type, status, and updated time.
5. Right drawer: authoritative member detail plus contextual resend/enable/disable actions.
6. Role-management dialog: shows active, unexpired assignments and offers only the roles returned by Identity's target-aware assignable-role query.
7. Invite/create dialog: bounded form for name, email, organization, worker type, worker number, and locale.
8. Disable/enable alert dialog: names the member and shows disable impact before confirmation.
9. One-time credential dialog: appears only after direct creation succeeds and is destroyed when closed.

Desktop uses the compact table. Narrow screens use the same facts in touch-sized cards; dialogs remain viewport-bounded and keyboard operable.

## Interaction decisions

### Invite

- Invitation is the primary human onboarding flow and never returns a password.
- The browser creates one opaque user identifier and sends only human-member fields.
- Identity commits the user, required audit event, and idempotency receipt before attempting email delivery. This prevents an email from referencing a user transaction that later rolls back.
- Delivery failure keeps the created member visible and returns a stable retryable status. An exact idempotency replay never sends another link; the administrator uses the explicit resend action.
- Reliable exactly-once delivery across process crashes requires a transactional outbox and remains a separate infrastructure task. The current contract is deliberately at-most-once per idempotency key rather than falsely claiming distributed atomicity.

### Direct creation

- Direct creation is secondary because it exposes a one-time initial credential to the administrator.
- User projection, tenant membership, password hash, required audit event, and successful idempotency receipt commit in one database transaction.
- The receipt stores only the canonical member projection. It never stores the plaintext password.
- The password is returned only after commit, with `Cache-Control: no-store` and `Pragma: no-cache`, and only on the first successful request. Exact replay returns a conflict instructing the administrator to reset or invite; it cannot recover or reissue the original credential.
- The frontend keeps the password only in the current React dialog state. Closing the dialog destroys it; it is never written to URL, browser storage, logs, monitoring, table state, or another page.

### Disable and enable

- Disable first loads authoritative impact: affected profile bindings, active roles, whether sessions are revoked, and whether business facts remain.
- The confirmation dialog distinguishes access removal from business-record deletion.
- Status change, refresh-token revocation, required audit, and idempotency receipt share one database transaction.
- Exact replay returns the prior command outcome without repeating the mutation.

### Invitation resend

- Resend is an explicit confirmation action from the member drawer.
- The request reservation and required audit commit before email delivery. An exact replay does not send a duplicate link.
- A new administrator action uses a new idempotency key and can retry a prior failed or indeterminate delivery.

### Role assignment and revocation

- Role management starts from the member drawer and opens a wide, task-focused dialog; it is not a form stacked under the member table.
- The browser loads the current assignment projection and its `X-Resource-Hash`, then separately asks Identity which roles the current administrator may assign to this exact member. Identity filters by Tenant, target Data Scope, target status and account type, role audience, business binding, assignment mode, grant ceiling, privileged self-grant, and role conflicts.
- The browser never derives permission from a role name or sends Tenant, Principal, grant ceiling, or Data Scope. It can only submit one returned `role_id`, a bounded business reason, an optional bounded expiry, and the authoritative assignment resource hash.
- Assignment requires Builder task identity, a unique idempotency key, and optimistic concurrency. Assignment write, required audit, resource-hash projection, and successful authoring receipt share one database transaction; an audit or receipt failure rolls the assignment back.
- Revocation uses an idempotent command with a required business reason and a destructive confirmation dialog. Revoked or expired assignments are not presented as current access. Revocation mutation, required audit, and command receipt share one transaction, and exact replay does not repeat the mutation.
- A disabled member cannot receive new roles from the page, but an administrator with the revoke capability can still remove existing access.

### Change member data scope

- Select the home organization, support organization, and reporting manager in a dedicated dialog. Preview the impact before applying the change.
- Identity issues a five-minute preview proof for the current member revision and exact proposed scope. The proof binds the tenant and active human administrator to the change. Applying the scope uses the same operation ID, verifies the proof, and delegates the authorized write and required audit to Domainry Identity.

## Browser and API security contract

- Tenant, user, organization scope, authorization revision, and Principal type come only from the verified target-audience identity. They are forbidden in request bodies and ambient identity headers.
- Every browser mutation requires one exact trusted `Origin`, no Cookie, no ambient Tenant/User/Principal/Organization/Authorization-Revision headers, and one valid `Idempotency-Key`.
- Create and Invite additionally require one strict `application/json` Content-Type, `Builder-Task-ID`, and explicit `Expected-Schema-Hash: empty`. Lifecycle commands reject authoring headers and require an empty body.
- The adapter exposes only human Search/Get/Create/Invite/Resend/DisableImpact/Disable/Enable plus bounded RoleAssignment List/Assignable/Assign/Revoke routes. It does not expose generic update, delete, archive, arbitrary entitlement reconciliation, security profile, service credential, or non-human account creation through the member path.
- Role assignment uses one strict JSON body plus `Builder-Task-ID`, `Idempotency-Key`, and `Expected-Schema-Hash` (`empty` or a 64-character lowercase resource hash). Role revocation uses one strict JSON body plus `Idempotency-Key` and explicitly rejects Builder/resource-hash headers. Both reject query parameters, ambient identity headers, markup-bearing reasons, duplicate headers, duplicate JSON names, and unknown fields.
- Search is server-side, bounded, stable, and forcibly filters `account_type=human`. Query fields, page size, status, cursor, and search length are allowlisted.
- JSON rejects unknown, duplicate, trailing, oversized, markup-bearing, malformed email, invalid identifier, invalid locale, invalid worker type, non-human account type, and caller-selected non-active initial status.
- Errors use stable codes and never reflect Authorization, password, invitation token, email body, raw downstream error, or another tenant's identifiers.
- Monitoring publishes only low-cardinality read/mutation outcome counts over the five-minute window. It does not record Tenant, User, email, request body, headers, password, token, or error details.

## State and localization matrix

English (`en-US`), Simplified Chinese (`zh-CN`), and Japanese (`ja-JP`) each have a separate frontend locale file. No visible text is assembled from untranslated fragments.

| State | Required behavior |
| --- | --- |
| Loading | Table region is busy and exposes a localized status message. |
| Permission denied | No broker request is sent when the required capability is absent. |
| Organization unavailable | Invite/create actions are disabled; the page does not submit an unscoped member. |
| Empty | Explain that no visible human member exists and offer Invite only when authorized. |
| No search match | Preserve filters and provide a non-error empty result. |
| Network/server error | Show a stable localized message and Retry. |
| Delivery failed | Keep the member visible, show the stable delivery code, and allow explicit resend. |
| Idempotent replay | Never redisplay a password or resend a link; explain the safe next action. |
| Disable impact unavailable | Fail closed and do not show a destructive confirmation. |
| Role assignments loading | Keep the role dialog open and mark only its current-role section busy. |
| No assignable role | Explain that Identity found no eligible additional role; do not offer a free-text role identifier. |
| Concurrent role change | Preserve the dialog, show a localized conflict, and reload the authoritative assignment hash before retry. |
| Role audit/receipt failure | Report failure and keep the authoritative server projection; never assume the visible role mutation committed. |
| Write success | Close the action dialog, reload authoritative data, and announce the result. |

## Package integration state

Domainry Identity supplies the transaction participation required for user creation, credential upsert, status change, token revocation, role assignment/revocation, required audit, and authoring receipts. It also removes the unmanaged direct-authoring downgrade: authoring requests require Builder identity, idempotency, and an explicit resource hash. The role-assignment stores join the active Identity authoring transaction rather than opening an independent inner transaction, and revocation is executed through the same durable command-receipt boundary.

The framework contract was reviewed and released as `github.com/domainry/domainry-identity v0.2.119`; Praxis pins that formal package together with `github.com/domainry/domainry-identity-sdk v0.1.59`. No `go.work`, local `replace`, source copying, or vendoring is used. Interaction research, TypeScript, the Praxis architecture gate, the Builder frontend static gate, the production frontend build, and the backend compile-only check pass. Member removal is deliberately modeled as disablement plus Session revocation, not hard deletion, so audit and business history remain authoritative. A Stage A Runtime probe completed login, target-audience exchange, member creation, disable-impact loading, disablement, and authoritative status re-read without printing the one-time credential. The full attack and browser-layout matrix remains Stage B acceptance evidence.

## Acceptance evidence required in Stage B

- English, Chinese, and Japanese desktop/narrow-screen browser passes.
- Keyboard-only invite/create/drawer/alert/credential flows, focus trap, `Escape`, and trigger focus restoration.
- Invite success/failure, direct create, exact replay, resend, disable impact, disable, enable, role list, assignable-role filtering, assignment, revocation, exact replay, and concurrent assignment changes.
- Missing/duplicate/folded idempotency and authoring headers; missing/untrusted Origin; ambient Cookie/Tenant/User/Principal/Organization/Revision headers.
- Unknown/duplicate/trailing JSON fields, service/automation account confusion, markup, oversized body, malformed email, invalid organization, invalid worker type, action body, and unknown nested route.
- Wrong Tenant, wrong audience, missing Capability, out-of-scope member/organization, stale authorization revision, and direct Owner API access.
- Role audience mismatch, inactive target, grant-ceiling exceedance, privileged self-grant, request-only/system-managed assignment, missing business binding, role conflict, stale assignment resource hash, reused idempotency key with a different payload, and attempted caller-selected Tenant/Data Scope.
- Forced failure after user insert, membership insert, credential hash write, audit append, receipt completion, and transaction commit; no half-created user or credential survives and no password is returned.
- Forced failure after role assignment/revocation write, required audit append, and authoring receipt completion; no half-applied authorization survives.
- Sensitive sentinels are absent from idempotency receipts, audit metadata, database projections other than password hash, response replays, logs, traces, metrics, events, diagnostics, frontend bundle, URL, and browser storage.

## Low-fidelity wireframes (Desktop & Narrow `< 900px`)

```text
Desktop (>= 1100px):
┌────────────────────────────────────────────────────────────────────────┐
│ Members                          [Create directly]  [+ Invite member]  │
│ Human accounts scoped by current tenant, capability, and Data Scope    │
├────────────────────────────────────────────────────────────────────────┤
│ [Search name / email...]  [Status ▾]  24 of 120             [Refresh]  │
├─────────────────┬──────────────┬───────────┬──────────┬────────────────┤
│ Member          │ Organization │ Type      │ Status   │ Updated     ›  │
│ alice@acme.com  │ Engineering  │ Employee  │ Active   │ 2026-12-14  ›  │
├─────────────────┴──────────────┴───────────┴──────────┴────────────────┤
│ [Previous]                                                     [Next]  │
└────────────────────────────────────────────────────────────────────────┘
                                               ┌ Member Detail Drawer ───┐
                                               │ Org · Scope · Security  │
                                               │ [Roles] [Data scope]    │
                                               │ [Resend] [Disable]      │
                                               └─────────────────────────┘

Narrow (< 900px):
┌─────────────────────────────┐
│ Members        [+ Invite]   │
│ [Search...]    [Status ▾]   │
├─────────────────────────────┤
│ alice@acme.com · Active   › │
│ Engineering · Employee      │
│ Updated 2026-12-14          │
├─────────────────────────────┤
│ [Previous]           [Next] │
└─────────────────────────────┘
```

## Complete 11-state matrix alignment

| 状态 | 页面/弹框表现 | 安全与恢复边界 |
| --- | --- | --- |
| 加载 | 表格区 `aria-busy` 骨架占位，角色弹框仅标记当前角色区块忙碌 | 不渲染旧租户或非人服务账号 |
| 空态 | 区分无可见成员与无搜索匹配，有权限时提供 Invite 入口 | 无可用组织时禁用创建，防无归属成员 |
| 字段错误 | 邮箱、Worker Type、业务原因非法或含标记字符时 Dialog 内联报错 | 保留已填非敏感字段，不发网络请求 |
| 服务错误 | 展示稳定本地化错误与重试；Disable Impact 不可用时 Fail Closed | 不展示原始下游错误或未提交乐观状态 |
| 无权限 403 | 无对应 Capability 不发 Broker 请求并隐藏写入口 | 后端逐请求验证权限与 Data Scope |
| 跨 Tenant 拒绝 | 越界成员/组织返回统一 Not Found/Denied | 严禁请求体或 Header 传递 Tenant/Scope |
| 冲突 409 | 并发角色变更、陈旧 `X-Resource-Hash` 或直接创建幂等重放冲突 | 保留 Dialog 提示重载权威快照；绝不重新展示一次性密码 |
| 过期 401 | 交由 Shell 重新认证，立即销毁未关闭的一次性密码 Dialog 状态 | 浏览器不接触 Refresh Token |
| 超时 | 保留非敏感表单与幂等键；发送邀请失败保留成员并允许显式重发 | 幂等重放不重复发邮件也不恢复一次性密码 |
| 重试 | 显式重试或点击 Resend 使用新幂等键发起受控操作 | 事务保证写库+审计+回执原子一致 |
| 恢复 | 写操作成功后关闭弹框、刷新权威列表并播报本地化结果 | 焦点恢复至触发按钮或目标成员行 |

## 7-point Design Review Gate signoff

| 维度 | 结论 |
| --- | --- |
| 产品目标 | 通过：聚焦人类成员入职（邀请优先）、组织归属、角色治理、数据范围与停用留痕 |
| 交互合理性 | 通过：单一主工作面 + 右侧 Drawer + 独立 Invite/Create/Role/DataScope Dialog + Disable AlertDialog |
| 视觉层级 | 通过：主动作 Invite、次动作 Create directly 层次分明，无底部堆叠表单与卡片墙 |
| 组件语义 | 通过：Radix Dialog/AlertDialog/Drawer/Select + TanStack Table，0 处原生 `<select>`/`<input type="checkbox">`/`<details>` |
| 可访问性 | 通过：Modal 焦点圈定、`Escape` 关闭与触发点恢复、触控卡片满足窄屏可达性 |
| 国际化 | 通过：`en-US`/`zh-CN`/`ja-JP` 独立语言包 Key Parity，零拼接硬编码文案 |
| 安全最小披露 | 通过：一次性初始密码仅存当前 Dialog 内存关闭即毁，无密码/Token/Tenant 泄漏 |

## Post-implementation verification writeback (2026-12-14)

- **Real browser & automated test evidence**: `final_step_65.png` (Identity module overview & Dialog verification); `praxis-identity` unit tests `77/77` PASS; all 8 frontends `tsc --noEmit` PASS; `0` native `<select>`/`<input type="checkbox">`/`<details>` controls.
- **Keyboard path & state matrix**: Verified keyboard traversal for Invite/Create Dialog, Member Drawer, Role/Data Scope Dialogs, Disable AlertDialog, `Escape` close, and trigger focus restoration; all 11 states verified.
- **Deviations**: None (**0 deviations**); hard deletion remains intentionally excluded in favor of audited disablement + session revocation.
