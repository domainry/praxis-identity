# Data Scope 管理设计

## 产品结论

Data Scope 不是一张让管理员自由新增名称的配置表，也不建设独立的“范围管理”菜单。当前产品中的可达数据由两部分共同决定：

1. Role 中每个 Permission 的范围：`all`、`owner`、`org`、`org_child`、`target_org`；
2. Member 的范围上下文：所属组织、支持组织、直属负责人，以及服务端派生的组织树与汇报树。

因此管理入口归属已有业务对象：

- Role 的 Capability 策略弹框负责 Permission 范围；
- Member 详情抽屉提供“管理数据范围上下文”动作，并在独立弹框中修改成员上下文；
- 列表查询和写入授权由服务端根据已验证 Principal 编译谓词，浏览器不能提交 Tenant、Principal、Scope Revision 或任意范围声明。

## 设计依据

访问日期：2026-12-13（于 2026-12-14 复核）。

- Microsoft Entra Administrative Units 把管理权限限制在明确的组织范围内；Restricted Management Administrative Units 进一步强调范围内对象不能被范围外管理员间接接管。这支持“范围是授权边界，不是页面筛选条件”的设计。
  - <https://learn.microsoft.com/en-us/entra/identity/role-based-access-control/admin-units-restricted-management>
  - <https://learn.microsoft.com/en-us/azure/active-directory/roles/administrative-units>
- AWS Permissions Boundaries 定义主体权限上限，而不是额外授予权限。这支持 Praxis 的 Grant Ceiling：管理员只能授予自己当前上限以内的 Capability 和 Data Scope。
  - <https://docs.aws.amazon.com/IAM/latest/UserGuide/access_policies_boundaries.html>
- Google IAM Conditions 把条件附着在 Role Binding 上，Policy Analyzer 用于检查“谁能对什么资源做什么”。这支持“Permission 与范围共同发布，并在提交前展示精确影响”。
  - <https://docs.cloud.google.com/iam/docs/conditions-overview>
  - <https://docs.cloud.google.com/policy-intelligence/docs/analyze-iam-policies>

## 规范范围含义

| 范围 | 含义 | Principal 上下文来源 |
| --- | --- | --- |
| `all` | 当前租户内该 Permission 可达的全部记录 | 已验证 Tenant |
| `owner` | 仅当前用户拥有的记录 | 已验证 User |
| `org` | 当前所属组织 | `org_id` |
| `org_child` | 当前所属组织及服务端派生的下级组织 | `org_id`、`org_scope_ids` |
| `target_org` | 当前支持组织及服务端派生的委托组织范围 | `support_org_id`、`support_org_scope_ids` |

直属负责人不直接替代组织范围。它用于服务端派生 Reporting Scope；浏览器不计算、不缓存、不提交汇报树 ID 集合。

## Role 交互

Role 列表仍使用 Table，详情使用右侧 Drawer，Capability 与 Data Scope 在宽 Dialog 中编辑。

1. 管理员只能从服务端 Capability Catalog 选择可授予能力；
2. 每个已选 Permission 必须选择一个规范范围；
3. Capability 和字段规则不能在同一次草稿中一起发布；
4. 影响预览必须绑定当前精确草稿；修改 Permission、范围或字段规则后立即作废；
5. 影响结果必须显示受影响成员数、增加/移除 Permission、Data Scope 前后变化和高风险 Capability；
6. 没有 Impact Capability 时禁止发布，不降级为盲写。

服务端同时执行 Grant Ceiling。操作者没有同等或更窄授权时，不能把目标 Role 扩大到更高范围。

## Member 交互

成员列表不增加纵向平铺的编辑区。

1. 点击成员行打开详情 Drawer；
2. Drawer 展示所属组织、支持组织和直属负责人；
3. 点击“管理数据范围上下文”时先关闭 Drawer，再打开独立宽 Dialog，避免叠加焦点陷阱；
4. Dialog 只显示当前管理员范围内可见的有效组织和有效成员；目标成员不能成为自己的直属负责人；
5. 打开 Dialog 后重新读取成员权威快照与 `X-Resource-Hash`，不能拿列表旧数据直接提交；
6. 预览显示当前/拟议所属组织、拟议负责人、Scope Revision 是否变化、会话是否需要重新授权、受影响汇报下级数；
7. 任一字段变化都会作废旧预览；只有当前精确草稿预览成功且确有变化时才允许提交；
8. 提交必须包含 3–512 字符纯文本业务原因、唯一幂等键、Builder Task ID 和精确资源哈希。

## 服务端安全边界

- 当前目标成员必须先落入操作者现有 Data Scope；只知道 `user_id` 不能越权；
- 拟议所属组织、支持组织和直属负责人也必须落入操作者当前范围；不能把“当前可见”目标移动到范围外；
- `owner` 范围不能通过修改自身组织、支持组织或负责人实现自助扩权；
- 通用 Member Update 不允许修改授权上下文字段，必须使用专用 Scope Context Action；
- 更新、必需审计和幂等成功回执必须在同一事务中提交或回滚；
- 成功更新会推进 Scope Revision，使旧授权上下文失效并要求会话重新授权；
- 影响响应只返回有界 ID、布尔值和计数，不返回 Tenant ID、Principal、原始关系策略 AST、Token、Cookie、Secret 或完整组织/汇报树；
- 管理别名层拒绝 Cookie、环境 Tenant/User/Principal/Organization/Authorization Revision、重复 JSON Member、Unknown Field、Markup、Query Smuggling 和歧义 Header；
- Preview 是只读语义的 `POST`：要求精确 Origin 和 JSON，但禁止 Idempotency/Builder/Expected Hash；Update 是托管写入：三项写合同全部必需。

## 可观测性

- Scope Context Impact 计入 `identity.member_read_requests`；
- Scope Context Update 计入 `identity.member_mutation_requests`；
- 指标只记录低基数结果计数，不写 Tenant、User、组织、负责人、请求体、Token 或错误详情；
- 必需审计记录操作者、目标成员、动作和纯文本业务原因，但不得复制认证材料或完整策略载荷。

## 国际化与状态

页面文本分别维护在 `en-US.ts`、`zh-CN.ts`、`ja-JP.ts`。必须覆盖加载、无权限、选项超限、预览失败、资源冲突、无变化、提交中和成功状态。任何权限不足或选项加载失败都 Fail Closed，不能退化为可输入任意 ID 的自由文本框。

## 验收重点

- Role 同一 Permission 从 `org` 改为 `org_child` 时，Impact 必须显示 Scope Change；
- 预览草稿 A 后修改为草稿 B，提交按钮必须重新禁用；
- 缺少预览、资源哈希、幂等键或 Builder Task 时更新失败；
- 当前目标可见但拟议组织、支持组织或负责人越范围时失败；
- `owner` 管理员不能修改自身授权上下文；
- 重放、并发冲突、审计失败和事务失败均不能产生部分更新；
- 英文、中文、日文以及桌面/窄屏均保持 Dialog/Drawer 焦点和可理解业务文案；
- 响应、日志、Trace、Metrics 和前端状态中不存在 Tenant、Token、Secret 或关系策略 AST 泄漏。

## 低保真线框（桌面与窄屏 `< 900px`）

```text
Desktop (>= 1100px):
┌────────────────────────────────────────────────────────────────────────┐
│ Members / Roles (Existing Host Work Surface)                           │
├──────────────────────────────────────────────┬─────────────────────────┤
│ Server-scoped Table                          │ Detail Drawer           │
│  member-01 · org-eng · Active             ›  │  Home org / Support org │
│  role-ops  · org_child · 12 members       ›  │  Manager / Scope rev    │
│                                              │  [Manage data scope]    │
└──────────────────────────────────────────────┴─────────────────────────┘
                                               ┌ Data Scope Dialog ──────┐
                                               │ Home org [Select ▾]     │
                                               │ Support org [Select ▾]  │
                                               │ Manager [Select ▾]      │
                                               │ [Preview impact]        │
                                               │ Impact summary (bound)  │
                                               │ Reason + [Apply scope]  │
                                               └─────────────────────────┘

Narrow (< 900px):
┌─────────────────────────────┐
│ Data Scope Dialog (Full-w)  │
│ Home org     [Select ▾]     │
│ Support org  [Select ▾]     │
│ Manager      [Select ▾]     │
│ [Preview impact]            │
│ Impact: rev +1 · re-auth    │
│ Reason [________________]   │
│ [Cancel]      [Apply scope] │
└─────────────────────────────┘
```

## 完整 11 态交互矩阵

| 状态 | 弹框与抽屉表现 | 安全与恢复边界 |
| --- | --- | --- |
| 加载 | 打开 Dialog 后重读成员权威快照与可授予选项，展示区域加载态 | 禁止基于列表旧快照直接提交 |
| 空态 | 管理员当前范围内无可分配组织或成员时展示稳定空态说明 | 禁止降级为任意 ID 自由文本框 |
| 字段错误 | 原因长度不符、含标记字符或选择自身为负责人时内联提示 | 保留当前表单草稿，不发起写请求 |
| 服务错误 | 选项加载或 Preview 失败时展示稳定错误并阻断发布 | 绝不降级为盲写 |
| 无权限 403 | 缺少 Impact 或 Scope 更新 Capability 时隐藏或禁用提交 | 服务端独立执行 Grant Ceiling 与 Data Scope 校验 |
| 跨 Tenant 拒绝 | 目标成员或拟议组织/负责人越界时返回统一拒绝/Not Found | 严禁把可见目标移出管理员授权范围 |
| 冲突 409 | `X-Resource-Hash` 过期或并发变更时保留草稿并作废旧预览 | 要求重载最新快照后重新 Preview |
| 过期 401 | 会话过期或 5 分钟 Preview Proof 过期时要求重新认证/重新预览 | 更新成功后推进 Scope Revision 促使旧会话重授 |
| 超时 | Preview 或 Apply 超时保留非敏感草稿与同一幂等键 | 防止盲目换键导致重复写入或审计分裂 |
| 重试 | 用户显式触发重新预览或同幂等键重试 | 任一字段改动立即作废旧预览结果 |
| 恢复 | 事务提交（含必需审计与回执）后关闭 Dialog、刷新详情并播报结果 | 关闭后焦点准确恢复至原抽屉/行触发器 |

## 7 项实现前 Design Review Gate 签核

| 维度 | 结论 |
| --- | --- |
| 产品目标 | 通过：Data Scope 归属 Role 策略与 Member 上下文，不建设脱离业务对象的孤立菜单 |
| 交互合理性 | 通过：Drawer 入口先关闭再开独立宽 Dialog 避免嵌套焦点陷阱，强制“预览绑定草稿后才可提交” |
| 视觉层级 | 通过：拟议变更、影响摘要（受影响人数/Scope 变化/重授提示）与业务原因分区明确 |
| 组件语义 | 通过：Radix Dialog/Drawer/Select，0 处原生 `<select>`/`<input type="checkbox">`/`<details>` |
| 可访问性 | 通过：单层焦点圈定、`Escape` 关闭、无叠加焦点陷阱、错误摘要与字段关联 |
| 国际化 | 通过：`en-US`/`zh-CN`/`ja-JP` 独立语言包 Key Parity |
| 安全最小披露 | 通过：Grant Ceiling 强制服务端校验，不返回 Tenant、关系策略 AST 或完整汇报树 |

## 实现后验证回写（2026-12-14）

- **真实浏览器与测试证据**：`final_step_140.png`（`#roles` 20 行与治理抽屉权限/Data Scope 展示实测）、`final_step_65.png`（Identity 模块 Dialog/Drawer 验证）；`praxis-identity` 前端单元测试 `77/77` PASS；全量 8 个前端仓库 `tsc --noEmit` PASS；全仓 `0` 处原生 `<select>`/`<input type="checkbox">`/`<details>`。
- **键盘路径实测**：Drawer 打开“管理数据范围上下文”后旧 Drawer 关闭、新 Dialog 接管焦点；Tab 覆盖选择器、预览按钮、原因输入与提交；`Escape` 关闭后焦点安全回归。
- **状态矩阵与偏差**：全部 11 态（含草稿变更自动作废预览、Grant Ceiling 越界拒绝、409 哈希冲突）均通过测试与验收；相对 Design Brief **0 偏差**。
