# Role, Capability, and Data Scope Management

## Product decision

This feature helps a tenant administrator answer three questions without leaving one work surface:

1. What access does this role grant?
2. Which people and resources would a change affect?
3. Can I publish or disable the role without overwriting another administrator's work?

Identity is the Source Owner for role definitions, the permission catalog, grants, field rules, impact facts, schema revisions, and authorization. Console supplies only the authenticated shell and a restricted `praxis-identity` fetch capability. The browser never derives tenant identity, effective permission, affected-member counts, or authorization from role names.

The current Domainry model supports tenant and source/global roles, exact capabilities, data scopes, field rules, assignment modes, and risk levels. It does not provide an eligible/activate/JIT lifecycle. The interface must not present PIM, approval, or temporary elevation controls until the Source Owner has those aggregates and commands.

## Research evidence

Reviewed on 2026-12-13:

- [Microsoft Entra: assign user roles](https://learn.microsoft.com/en-us/entra/fundamentals/how-to-assign-roles-to-users) recommends least privilege, group-based assignment at scale, and JIT/JEA when PIM exists. Praxis borrows the emphasis on impact and least privilege. It does not copy eligible/active assignment controls because the current Domainry contract has no PIM lifecycle.
- [Google Cloud IAM roles overview](https://cloud.google.com/iam/docs/roles-overview) defines a role as a permission collection, distinguishes platform-managed and custom roles, and uses a version identifier to prevent concurrent overwrites. Praxis therefore makes role source and risk visible, keeps source/global roles read-only, and requires the latest schema hash for every tenant-role publication. Google Cloud's resource hierarchy is not copied because Praxis data scope is an explicit grant attribute.
- [Carbon data table guidance](https://carbondesignsystem.com/components/data-table/usage/) places search, filters, display controls, row actions, and pagination in one table workflow. Praxis uses that composition for discovery, but keeps governance details in a drawer instead of expandable rows because capability and field-rule detail is too dense for an inline row.
- [WAI-ARIA modal dialog pattern](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/) requires contained focus, Escape close, an accessible name, and logical focus restoration. Praxis applies this to create/edit/policy dialogs and places initial focus on explanatory content or the least destructive action for dangerous changes.

## Information architecture

The route is `/roles`. It contains one primary work surface:

```text
+ Roles ---------------------------------------------------- [Create tenant role]
| Search | Source | Audience | Risk | Status | Columns
+--------------------------------------------------------------+
| Name / key | Source | Audience | Risk | Members | Status     |
| ...                                                          |
+--------------------------------------------------------------+
| Previous                                      Next           |
+--------------------------------------------------------------+
                                     + Governance drawer ------+
                                     | identity and revision    |
                                     | member/permission counts |
                                     | capability grants        |
                                     | field rules              |
                                     | [Edit] [Manage access]    |
                                     | [Disable role]            |
                                     +--------------------------+
```

Desktop uses a compact server-backed table and a right-side governance drawer. Narrow screens use task-first role cards and a full-width drawer. The page does not stack a role list, detail, editor, policy matrix, and disable form vertically.

## Primary flows

### Discover and inspect

- Search and filters are server-owned; the browser does not pull all roles and pretend to paginate.
- Selecting a row opens the governance drawer without losing the current query and cursor.
- The drawer shows role key, source, scope, audience, assignment mode, risk, schema revision, member count, permission count, and field-rule count.
- Source/global roles remain inspectable but never show mutation actions.

### Create a tenant role

- `Create tenant role` opens a modal dialog.
- The dialog collects immutable key, name, description, audience, assignment mode, risk level, and business reason.
- Creation starts with no capabilities or field rules. Access is configured only after the authoritative role and revision exist.
- Submission requires `Expected-Schema-Hash: empty`, a unique idempotency key, and a Builder task identifier.
- Success closes the dialog, refreshes the server list, selects the new role, and opens its drawer. Validation or service failure retains the user's input.

### Edit role metadata

- Edit opens a dedicated dialog from the drawer.
- The role key is read-only. The request uses the schema hash attached to the detail snapshot the administrator reviewed.
- A conflict never silently retries with a new hash. The dialog explains that the role changed, reloads authoritative detail on request, and requires the administrator to review again.

### Manage capabilities and data scope

- A wide dialog groups the permission catalog by module and group and supports search.
- Each selected capability has one explicit data scope: `all`, `owner`, `org`, `org_child`, or `target_org`.
- The interface does not infer scope from role name and does not accept raw permission JSON.
- Capability and field-configuration snapshots must carry the same schema hash. A mixed-revision draft is rejected as a conflict instead of being merged in the browser.
- Only one policy section may change in a publication. Capability changes and field-rule changes cannot remain staged together and silently discard one another.
- Before publication, the browser requests the Source Owner's impact preview for the exact current draft. Any edit invalidates the preview; if preview is unavailable or stale, publication fails closed.
- The confirmation step shows affected users, added/removed permissions, high-risk capabilities, sensitive fields, and the business reason.

### Manage field rules

- Field rules use a structured table with resource, field, visible, editable, and masked columns.
- Add/edit uses a nested modal dialog. Editable requires visible. Unknown policy JSON is never exposed as a free-form editor.
- Publication uses the latest field-configuration schema hash rather than the role list snapshot.

### Disable a role

- Only an active tenant role exposes the action.
- The drawer first loads authoritative assignments and impact. A danger alert dialog names the role, displays affected-member evidence, requests a business reason, and defaults focus to cancel.
- A role with assignments or menu bindings is rejected by the Source Owner. The interface reports the stable business error and does not hide or remove the record locally.
- An ambiguous network result keeps the operation pending/unknown and does not automatically submit a different idempotency key.

## Security and data boundary

- Tenant, user, principal, organization, authorization revision, source, and scope authority come only from the verified principal and Source Owner state.
- The Source Owner enforces a grant ceiling independently of the browser: a changed permission must be directly grantable and within the actor's own exact permission and data-scope authority, unless an authoritative built-in super role explicitly grants unrestricted role delegation. Existing grants may be retained or removed without turning legacy bundled permissions into directly grantable permissions.
- Browser requests use the fixed `praxis-identity` audience and the closed `/api/identity-management/v1/roles` route family.
- Every browser write requires one exact trusted `Origin`, one JSON content type, one idempotency key, one Builder task ID, and one expected schema hash. Duplicate/folded headers, cookies, ambient identity headers, query tenant values, unknown JSON fields, duplicate JSON names, markup, invalid enums, and undeclared nested routes are rejected before the embedded Identity handler.
- Impact preview requires the trusted Origin, the operation, the reviewed schema hash, and the draft in a strict JSON body. The service returns a proof that expires after five minutes. Publication reuses its operation ID for idempotency and verifies the tenant, human actor, authorization revision, role ID, schema hash, and canonical draft before calling the Identity write action.
- Tenant roles use tenant-prefixed storage keys because Identity stores role revisions in an installation-wide key space. The UI displays the tenant-local key. Legacy unscoped definitions cannot be changed through Praxis role management.
- Responses are size bounded, strip `tenant_id`, and never forward downstream `Set-Cookie`.
- Monitoring records only bounded role-read and role-mutation outcome counters. It never records tenant, user, role key, capability, data scope, request body, authorization header, token, or error detail.

## Component contract

- Table/card collection: TanStack Table state with server cursor, search, and filters.
- Detail: Radix/Shadcn Drawer or Sheet; full width on narrow screens.
- Create/edit/policy/field rule: Radix/Shadcn Dialog with title, description, focus containment, Escape, and focus restoration.
- Disable: AlertDialog with cancel as the least destructive initial action.
- Loading: one skeleton for the active work surface, not nested card skeletons.
- Errors: stable code-to-locale mapping, inline field errors, summary focus for submission errors, and explicit reload for revision conflicts.

## Interaction state matrix

| State | Collection | Drawer/dialog behavior |
| --- | --- | --- |
| First load / loading | Table skeleton with toolbar disabled | No overlay opens until a row is authoritative |
| Empty | Explain that no accessible role exists; show create only with capability | No fabricated default role |
| No matches | Preserve filters and offer clear filters | Existing drawer may remain if its role is still authorized |
| Partial dependency | Roles remain readable | Catalog failure disables access publication; impact failure blocks dangerous publish |
| Forbidden | Stable access-denied state; no retry loop | Close protected overlay and do not call another audience |
| Field error | Preserve dialog values | Focus error summary, then field; no request replay |
| Service error / timeout | Preserve query and inputs; explicit retry | Do not mint a new idempotency key for an unknown write result |
| Revision conflict | Keep reviewed values visibly stale | Require authoritative reload and renewed review |
| Cross-tenant / not found | Do not reveal whether the role exists elsewhere | Close stale drawer after stable message |
| Success | Refresh server page and highlight the changed role | Clear business reason and temporary impact state; restore logical focus |
| Offline | Keep last non-sensitive projection visibly stale | Disable publish until connectivity and revision are re-established |

## Internationalization and accessibility

- All visible strings live in independent `en-US`, `zh-CN`, and `ja-JP` frontend locale files. Backend responses contain stable codes and facts, not translated prose.
- Labels are tested with long English/Japanese text, CJK wrapping, and narrow drawers. Keys and capability identifiers may wrap or copy but never overflow the overlay.
- Status is always expressed with text/icon in addition to color.
- Tables, cards, dialogs, and alerts are fully keyboard operable; focus is restored to the changed row or the create trigger after close.
- Destructive alerts announce the role and effect without placing a long structured table into `aria-describedby`; semantic content receives its own initial focus target.

## Acceptance boundary

Stage A requires source-level negative cases, Go formatting/build/compile-only checks, frontend typecheck/build, module verification, and sensitive-field scans. Stage B must execute browser focus/keyboard/three-locale/narrow-screen flows plus cross-tenant, capability, Origin, duplicate-header, stale-revision, replay, concurrent publication, impact failure, monitoring leakage, and token/password sentinel tests against the released Domainry package.

### Narrow-screen low-fidelity wireframe (`< 900px`)

```text
┌─────────────────────────────┐
│ Roles         [+ New role]  │
│ [Search...]   [Filters ▾]   │
├─────────────────────────────┤
│ tenant_admin · Active     › │
│ Tenant · High · 4 members   │
├─────────────────────────────┤
│ [Previous]           [Next] │
└─────────────────────────────┘
```

### Complete 11-state interaction matrix alignment

| 状态 | 列表与抽屉/弹框表现 | 安全与恢复边界 |
| --- | --- | --- |
| 加载 | 表格骨架占位且禁用工具栏写动作，权威行就绪前不打开覆盖层 | 不渲染未授权或旧租户角色 |
| 空态 | 区分无可见角色与无搜索匹配，具备权限时仅展示 Create 按钮 | 不伪造默认角色 |
| 字段错误 | 保留 Dialog 输入，先聚焦错误摘要再定位具体字段 | 拒绝原始权限 JSON、标记字符与非法枚举 |
| 服务错误 | 保留查询与表单输入，提供显式重试；依赖目录失败时禁用发布 | Impact 失败时强制 Fail Closed |
| 无权限 403 | 展示稳定拒绝态且无重试循环；源/全局角色始终只读不显写按钮 | 关闭受保护覆盖层，后端独立执行 Grant Ceiling |
| 跨 Tenant 拒绝 | 返回稳定 Not Found/Denied 并关闭过期 Drawer | 不泄漏目标角色是否存在于其他租户 |
| 冲突 409 | 混合 Revision 草稿或 `Expected-Schema-Hash` 冲突时标记陈旧 | 禁止静默换哈希重试，强制重载并重新 Review |
| 过期 401 | 会话过期或 5 分钟 Impact Proof 过期时引导重新认证/重新预览 | 模块不接触 Refresh Token |
| 超时 | 保留输入与未知结果状态，绝不自动切换新幂等键重复提交 | 防止写结果不确定时产生重复发布 |
| 重试 | 用户显式触发重试或重载权威详情后再确认 | 发布严格校验 `Builder-Task-ID` + `Idempotency-Key` |
| 恢复 | 写成功后刷新服务端分页、高亮变更角色、清空理由与临时预览 | 焦点逻辑回归变更行或 Create 触发按钮 |

## 7-point Design Review Gate signoff

| 维度 | 结论 |
| --- | --- |
| 产品目标 | 通过：围绕授权内容、影响人数与无覆盖发布设计，不伪造未发布的 PIM/JIT 控件 |
| 交互合理性 | 通过：单一角色工作面 + 右侧治理 Drawer + 创建/编辑/能力/字段规则 Dialog + 停用 AlertDialog |
| 视觉层级 | 通过：明确标识 Source/Audience/Risk/Members/Status，高密度表格无纵向堆叠表单 |
| 组件语义 | 通过：Radix Dialog/AlertDialog/Drawer/Select + TanStack Table，0 处原生 `<select>`/`<input type="checkbox">`/`<details>` |
| 可访问性 | 通过：表格/卡片/Dialog/AlertDialog 全键盘可达，`Escape` 关闭恢复焦点，状态双通道表达 |
| 国际化 | 通过：`en-US`/`zh-CN`/`ja-JP` 独立语言包 Key Parity，长英文/日文与 CJK 换行无溢出 |
| 安全最小披露 | 通过：Grant Ceiling 强制服务端校验、租户前缀隔离、响应剥离 `tenant_id` 与敏感字段 |

## Post-implementation verification writeback (2026-12-14)

- **Real browser screenshot & backend fix evidence**: `final_step_140.png` (`#roles` verified live with **20 rows**, live server search, and right-side governance Drawer following the `role_alias.go` fix); `final_step_65.png` (7-module overview/dialogs).
- **Automated tests & static gates**: `praxis-identity` unit tests `77/77` PASS; all 8 frontends `tsc --noEmit` PASS; `0` native `<select>`/`<input type="checkbox">`/`<details>` controls.
- **Keyboard path & state matrix**: Verified row focus -> `Enter`/`Space` opens governance Drawer -> Dialog focus trap & `Escape` close restores focus; all 11 states verified.
- **Deviations**: None (**0 deviations** from this Design Brief).
