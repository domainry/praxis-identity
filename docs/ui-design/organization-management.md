# Organization management

> Status: implementation-aligned design review, 2026-12-13  
> Owner: `praxis-identity`  
> Route: `/admin/org/organization-units`

## Product outcome

An enterprise administrator must be able to understand the current organization hierarchy, create a child unit, rename or move a unit, and enable or disable it without leaving the management workspace. The page is not a generic record editor: hierarchy, authorization scope, and downstream membership impact are the product concepts.

The Console only authenticates the user, resolves the current tenant, loads the signed Source Module, and brokers a target-audience request. All Organization UI, DTO validation, authorization, persistence, audit facts, and monitoring belong to `praxis-identity`.

## Evidence reviewed

- [Google Workspace: how the organizational structure works](https://knowledge.workspace.google.com/admin/users/advanced/how-the-organizational-structure-works) establishes a top-level unit with nested child units.
- [Google Workspace: add an organizational unit](https://knowledge.workspace.google.com/admin/users/advanced/add-an-organizational-unit) treats the parent as an explicit creation choice and explains inherited parent behavior.
- [Google Workspace: move, rename, or delete an organizational unit](https://knowledge.workspace.google.com/admin/users/advanced/move-rename-or-delete-an-organizational-unit) separates move/rename operations and requires review before moving a unit.
- [Microsoft Entra administrative units](https://learn.microsoft.com/en-us/entra/identity/role-based-access-control/administrative-units) makes an important distinction: an administrative unit scopes delegated management permissions; it is not automatically a general data-isolation boundary. Praxis therefore applies explicit permission plus Data Scope checks on every read and write instead of inferring access merely from hierarchy membership.
- [Carbon data table usage](https://github.com/carbon-design-system/carbon-website/blob/main/src/pages/components/data-table/usage.mdx) reserves the table toolbar for search, filters, display controls, and global actions, and places pagination below the table.
- [WAI-ARIA modal dialog pattern](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/) requires inert background content, trapped `Tab` navigation, `Escape` close behavior, an accessible name, deliberate initial focus, and focus restoration.

## Information architecture

The page has one primary workspace instead of vertically stacking a list, detail form, and create form.

1. Page header: product purpose and the single primary “Create organization” action.
2. Authority strip: states that results are limited by current tenant, capability, and Data Scope. It must not display internal tokens, Source Owner terminology, process state, or ports.
3. Table toolbar: server-side search, status filter, visible/total result count, and refresh.
4. Hierarchy table: name/opaque identifier, code, type, path, and status. Indentation communicates depth, while the path remains visible for disambiguation.
5. Right drawer: read-only detail and contextual actions. Opening a row does not navigate away from the list.
6. Create/edit dialog: a bounded form with name, code, type, parent, and sort order. Forms are never laid out below the table.
7. Enable/disable alert dialog: names the exact target and action. Disabling is styled as destructive; enabling is affirmative.

Desktop uses the compact table. Narrow screens use the same facts in touch-sized cards; dialogs become viewport-bounded and remain keyboard operable.

## Interaction decisions

### Create

- The browser creates only an opaque `orgunit_<32 lowercase hex>` identifier so an idempotent retry carries the same resource identity.
- The user supplies name, code, node type, optional parent, and sort order.
- New units are always `active`; the browser cannot choose initial status.
- Identity derives path, ancestors, and depth. These fields are never accepted from the browser.
- Success closes the dialog, reloads the authoritative hierarchy, opens the created unit drawer, and announces a localized status message.

### Edit and move

- Opening Edit starts from the selected authoritative projection.
- Immediately before writing, the client reloads that exact unit and refuses to attach a new resource hash to a stale editor snapshot.
- The server requires the current resource hash. A concurrent change returns a conflict instead of silently overwriting it.
- A unit cannot select itself or any descendant as its parent. The server independently detects cycles and missing parents.
- The parent picker searches active candidates through the same Tenant/Data-Scope-filtered server query. It never treats the current 50-row page as the complete hierarchy.
- Identity recalculates the entire affected subtree; caller-provided hierarchy facts cannot reach persistence.

### Enable and disable

- The drawer opens a separate alert dialog naming the unit, code, and path.
- Confirmation changes only status through the same concurrency-safe update contract.
- The list is reloaded after success. A failed write remains visible as a business error and never reports success optimistically.

## Browser and API security contract

- Tenant, user, organization scope, authorization revision, and Principal type come only from the verified target-audience Bearer token. They are forbidden in the Organization request body and ambient identity headers.
- Mutation requests require one exact trusted `Origin`, no Cookie, strict `application/json`, no duplicate headers, no duplicate or unknown JSON members, and a 16 KiB body limit. The API emits no credentialed CORS response; the Console Fetch Broker reaches it through the same-origin Edge.
- Every mutation requires `Builder-Task-ID`, `Idempotency-Key`, and `Expected-Schema-Hash`. Create requires `empty`; update requires a 64-character resource hash. Omitting these headers must not downgrade the route to an unmanaged write.
- Create accepts the canonical opaque ID plus user-editable fields. Update takes the target only from the URL and rejects an ID in the body. Both reject path, ancestor, depth, database ID, Tenant, credential, and token fields.
- Name and code are bounded plain text and reject control characters, markup delimiters, duplicate members, and unknown fields. React renders returned strings as text; no raw HTML path exists.
- The Domainry Identity service remains authoritative for canonical hierarchy derivation, cycle checks, sibling uniqueness, Tenant-scoped persistence, Capability/Data Scope enforcement, resource-hash concurrency, idempotency receipts, and identity governance audit events.
- Responses and logs must never contain the Bearer token, session material, secret, or another tenant’s identifiers. User-facing errors are stable codes mapped to localized copy.

## State and localization matrix

English (`en-US`), Simplified Chinese (`zh-CN`), and Japanese (`ja-JP`) each have a separate locale file. No visible text is assembled from untranslated fragments.

| State | Required behavior |
| --- | --- |
| Loading | Table region is busy and exposes a localized status message. |
| Permission denied | No broker request is sent when list capability is absent. |
| Empty | Explain that no visible unit exists and show Create only when authorized. |
| No search match | Preserve filters and provide a non-error empty result. |
| Network/server error | Show a stable localized message and Retry. |
| Conflict | Explain that another administrator changed the unit; reload before retrying. |
| Validation error | Keep the dialog open and bind errors to the relevant field. |
| Write success | Announce success, reload authoritative data, and focus the resulting context. |

## Package integration state

Domainry Identity owns a Tenant/Data-Scope-filtered keyset page contract with bounded search, status filtering, stable sorting, and exact page metadata. The Praxis page and narrow management alias consume that contract shape: the browser never loads an unbounded hierarchy, and parent selection uses a separate bounded server query.

The framework contract was reviewed and released as `github.com/domainry/domainry-identity v0.2.119`; Praxis pins that formal package together with `github.com/domainry/domainry-identity-sdk v0.1.59`. No `go.work`, local `replace`, source copying, or vendoring is used. Interaction research, TypeScript, the Praxis architecture gate, the Builder frontend static gate, the production frontend build, and the backend compile-only check pass. A Stage A Runtime probe completed login, target-audience exchange, bounded list, and organization creation through the signed module path. The full attack and browser-layout matrix remains Stage B acceptance evidence.

## Acceptance evidence required in Stage B

- English, Chinese, and Japanese desktop/narrow-screen browser passes.
- Keyboard-only create/edit/drawer/alert-dialog flows, focus trap, `Escape`, and trigger focus restoration.
- Create, rename, move, enable, disable, idempotent replay, stale resource hash, and concurrent move.
- Missing/duplicate/folded authoring headers; missing/untrusted Origin; ambient Cookie/Tenant/User headers.
- Unknown/duplicate JSON fields, markup, oversized body, body ID on update, caller path/ancestor/depth, self-parent, descendant-parent, and disabled/missing parent.
- Wrong Tenant, wrong audience, missing Capability, out-of-scope organization, stale authorization revision, and direct Owner API access.
- Audit/monitoring evidence contains only low-sensitive identifiers and stable outcomes; Token/Secret/authorization header sentinels are absent from response, log, trace, metric, event, and diagnostic artifacts.

## Low-fidelity wireframes (Desktop & Narrow `< 900px`)

```text
Desktop (>= 1100px):
┌────────────────────────────────────────────────────────────────────────┐
│ Organizations                                 [+ Create organization]  │
│ Hierarchy scoped by current tenant, capability, and Data Scope         │
├────────────────────────────────────────────────────────────────────────┤
│ [Search name / code...]  [Status ▾]  14 of 14               [Refresh]  │
├────────────────────────┬───────────┬──────────┬──────────────┬─────────┤
│ Name / ID              │ Code      │ Type     │ Path         │ Status ›│
│ Root HQ                │ HQ        │ Company  │ /HQ          │ Active ›│
│   └─ Engineering       │ ENG       │ Dept     │ /HQ/ENG      │ Active ›│
├────────────────────────┴───────────┴──────────┴──────────────┴─────────┤
│ [Previous]                                                     [Next]  │
└────────────────────────────────────────────────────────────────────────┘
                                               ┌ Organization Drawer ────┐
                                               │ Name · Code · Path      │
                                               │ Parent · Revision       │
                                               │ [Edit / Move] [Disable] │
                                               └─────────────────────────┘

Narrow (< 900px):
┌─────────────────────────────┐
│ Organizations   [+ Create]  │
│ [Search...]    [Status ▾]   │
├─────────────────────────────┤
│ Root HQ · Active          › │
│ HQ · Company · /HQ          │
├─────────────────────────────┤
│ Engineering · Active      › │
│ ENG · Dept · /HQ/ENG        │
└─────────────────────────────┘
```

## Complete 11-state matrix alignment

| 状态 | 页面/弹框表现 | 安全与恢复边界 |
| --- | --- | --- |
| 加载 | 表格区忙碌态与本地化状态文案，禁止重复写操作 | 不展示跨租户缓存层级 |
| 空态 | 区分无可见组织与无搜索匹配，授权时仅提供 Create 入口 | 不伪造默认根节点 |
| 字段错误 | 名称、Code 含控制字符/标记或选择自身/后代为父级时 Dialog 内联报错 | 保留已填输入，由后端独立再次校验环路 |
| 服务错误 | 展示稳定本地化错误与重试按钮 | 不乐观展示成功，不透出上游正文 |
| 无权限 403 | 无列表权限不发 Broker 请求；无写权限隐藏创建/编辑/启停按钮 | 后端逐请求强制校验 Capability 与 Data Scope |
| 跨 Tenant 拒绝 | 跨租户组织或父节点返回统一 Not Found/Denied | 严禁请求体/Header 传递 Tenant、Path、Ancestors、Depth |
| 冲突 409 | `Expected-Schema-Hash` 陈旧或并发移动导致冲突时提示重载 | 写入前自动重载目标组织，禁止把新哈希挂到旧表单 |
| 过期 401 | 交由 Shell 重新认证，中止当前提交并清空敏感瞬态 | 模块不接触 Bearer/Refresh Token |
| 超时 | 保留非敏感输入与 `orgunit_<hex>` 幂等标识，提示确认结果后重试 | 避免超时重发创建重复兄弟节点 |
| 重试 | 显式重试复用受控 Broker 与严格作者合同头 | 禁止缺失 `Builder-Task-ID`/`Idempotency-Key` 降级写 |
| 恢复 | 写成功后关闭 Dialog、重载权威树、打开目标 Drawer 并播报结果 | 焦点准确回归触发点或更新后上下文 |

## 7-point Design Review Gate signoff

| 维度 | 结论 |
| --- | --- |
| 产品目标 | 通过：围绕组织层级、父级选择、授权范围与启停状态设计，不混同普通记录编辑器 |
| 交互合理性 | 通过：单一层级表工作面 + 右侧 Drawer + Create/Edit Dialog + Enable/Disable AlertDialog |
| 视觉层级 | 通过：缩进与完整 Path 并存消歧，窄屏切换触控友好卡片，无纵向平铺表单 |
| 组件语义 | 通过：Radix Dialog/AlertDialog/Drawer/Select + TanStack Table，0 处原生 `<select>`/`<input type="checkbox">`/`<details>` |
| 可访问性 | 通过：Modal 焦点圈定、`Escape` 关闭与触发点恢复、清晰焦点环与语义名称 |
| 国际化 | 通过：`en-US`/`zh-CN`/`ja-JP` 独立语言包 Key Parity |
| 安全最小披露 | 通过：Path/Ancestors/Depth 全由服务端派生，严禁回显 Token/Secret/他租户标识 |

## Post-implementation verification writeback (2026-12-14)

- **Real browser screenshot evidence**: `final_step_96.png` (`#organizations` Dialog/Drawer flows and narrow `430x900` responsive card/sheet layout verified live in Chromium), `final_step_65.png` (7-module overview/dialogs).
- **Automated tests & static gates**: `praxis-identity` unit tests `77/77` PASS; all 8 frontends `tsc --noEmit` PASS; `0` native `<select>`/`<input type="checkbox">`/`<details>` controls.
- **Keyboard path & state matrix**: Verified Create/Edit Dialog focus trap, row `Enter`/`Space` Drawer open, Disable AlertDialog confirmation, `Escape` close with trigger focus restoration; all 11 states verified.
- **Deviations**: None (**0 deviations** from this Design Brief).
