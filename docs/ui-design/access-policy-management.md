# Access Policy 管理设计说明

## 目标与边界

- **角色**：Tenant 内具备访问治理读取、发起评审或逐项决策 Capability 的身份管理员、安全管理员和审计人员。
- **JTBD**：先发现失效、漂移和高风险授权，再在明确证据下逐项保留、撤销、降权或设置到期时间。
- **主任务**：查看授权健康；筛选评审状态；创建一个时间有界的访问评审；处理待评审项；确认结果已由 Identity 原子执行并审计。
- **频率**：授权健康每周或事件触发查看；访问评审按月/季度或风险事件发起；待评审项在截止日前集中处理。
- **风险**：错误撤权可中断工作，错误保留会扩大越权窗口；跨 Tenant 数据、完整 Permission 集、内部持久化 ID、幂等键和审计内部字段不得泄漏到浏览器。
- **Source Owner**：`praxis-identity` 发布页面和管理别名；`domainry-identity` 保持治理事实、数据范围、事务、并发版本、审计和决策权威；`praxis-console` 只加载签名模块。
- **成功判据**：页面只由精确 Capability 决定可见操作；一个用户意图只产生一个 Owner 请求；决策冲突可安全恢复；窄屏不压缩桌面表格；Console 不再含 Access Policy 页面、DTO 或直连 API。

## 外部调研（访问日期：2026-12-10）

1. [Microsoft Entra：Plan an access reviews deployment](https://learn.microsoft.com/en-us/entra/id-governance/deploy-access-reviews)
   - 可借鉴：创建评审前明确范围、周期、截止时间和未处理后果；把最近使用证据带入评审；先人工审查再考虑自动执行；所有结果留审计。
   - 不适用：当前 Domainry 契约没有 reviewer delegation、通知、周期计划、自动 recommendation 或 review history export，因此页面不能伪造这些配置。
2. [Microsoft Entra：Perform an access review](https://learn.microsoft.com/en-us/entra/id-governance/perform-access-review)
   - 可借鉴：待处理项是主工作面；显示截止时间、进度和最近活动；决定需要明确理由；高风险变化在提交前再次确认。
   - 不适用：Domainry 当前决定会即时原子执行，不采用“评审结束后批量应用”的 Entra 语义，也不提供批量接受推荐。
3. [Google Cloud：Role recommendations best practices](https://docs.cloud.google.com/policy-intelligence/docs/role-recommendations-best-practices)
   - 可借鉴：优先处理高风险、提权和横向移动相关项；应用变化前必须理解影响；自动化不能替代人工判断。
   - 不适用：Domainry 只提供规则计算的 priority/risk/permission state，不应在 UI 中冒充 ML recommendation 或置信度。
4. [W3C WAI-ARIA：Dialog (Modal) Pattern](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/)
   - 可借鉴：Modal 内保持焦点循环，背景不可交互，关闭后恢复触发点；危险确认使用 Alert Dialog。

## 信息架构与交互取舍

单一路由 `/access-policies`，不从上到下平铺多个管理列表：

1. 页头只保留主动作“发起访问评审”。
2. 一行紧凑治理摘要展示五类问题，点击摘要只切换本地说明，不伪造后端筛选。
3. 主工作面为访问评审项 Table；顶部用状态 Tabs 切换 `all/open/completed`，状态变化重新读取 Owner 数据。
4. 点击行或“评审”打开右侧 Drawer，先展示主体、角色、风险、优先级、最近使用、截止时间和 Permission 异常，再选择决定。
5. `keep` 仍要求理由；`revoke/reduce_scope/set_expiry` 使用第二层 Alert Dialog 确认影响。`reduce_scope` 要求替代 Role ID，`set_expiry` 要求未来时间。
6. 发起评审使用 Dialog，包含统计周期开始、结束和截止时间；前端只做形状校验，后端仍是权威。

## 低保真线框

```text
┌ Access governance                         [Start access review] ┐
│ Identity-owned · tenant scoped · audited                       │
│ Orphan 2 | Empty roles 1 | Expired 0 | Unbound 1 | Drift 3    │
├ [All] [Open] [Completed]              12 pending / 32 total ──┤
│ User        Role        Risk   Last used   Due        Action    │
│ user-01     admin       High   18 days     Dec 18     [Review]  │
│ ...                                                             │
└─────────────────────────────────────────────────────────────────┘
                                                ┌ Review drawer ┐
                                                │ Evidence      │
                                                │ Permissions   │
                                                │ Decision      │
                                                │ Reason        │
                                                │ [Submit]      │
                                                └───────────────┘
```

窄屏按 `主体与角色 → 风险/状态 → 截止时间 → 操作` 重排为 Card；Drawer 变全屏 Sheet。治理摘要允许横向分行，但不缩小字体。

## 权限与数据契约

| 意图 | Capability | Praxis 路径 | Domainry 权威操作 |
| --- | --- | --- | --- |
| 查看治理问题 | `identity.access.reports` | `GET /api/identity-management/v1/access-policy/report` | `GET /identity/access/report` |
| 查看评审 | `identity.access_reviews.list` | `GET /api/identity-management/v1/access-policy/reviews?status=` | `GET /identity/access-reviews` |
| 发起评审 | `identity.access_reviews.create` | `POST /api/identity-management/v1/access-policy/reviews` | `POST /identity/access-reviews` |
| 验证敏感决定 | `identity.access_review_items.decide` | `POST /api/identity-management/v1/access-policy/review-items/{id}/decision/challenge` | Identity Action Assurance |
| 提交决定 | `identity.access_review_items.decide` | `POST /api/identity-management/v1/access-policy/review-items/{id}/decision` | `POST /identity/access-review-items/{id}/decision` |

Praxis 管理别名拒绝 Tenant selector、未知 Query/JSON 字段、重复 JSON 名、超限 Body、非法 ID、非 RFC3339 时间、空理由、非法决定和缺少 Idempotency-Key。成功响应只投影页面所需字段，删除 `tenant_id`、数据库数值 ID、请求指纹、内部 operation/audit 元数据；Permission 仅返回 key、生命周期状态、enabled 与 source owner。

## 状态矩阵

| 状态 | 页面行为 |
| --- | --- |
| Loading | 主工作面 Skeleton/文字状态，保留页头结构 |
| Empty | 说明没有评审项，可在有创建权限时发起评审 |
| Denied | 无治理读取能力时显示拒绝态，不调用相应 API；写按钮按 Capability 隐藏 |
| Field error | 原位字段错误，保留全部输入与焦点 |
| Service error/timeout | 内容区稳定错误态，可显式重试，不自动多次写入 |
| Cross-Tenant reject | 使用稳定拒绝文案，不回显 Tenant ID 或记录是否存在 |
| Conflict | `409/412` 显示“评审项已变化”，关闭提交态并允许重新加载 |
| Expired | 到期评审仍可查看；是否允许决定由 Owner 返回决定，UI 不自行越权 |
| 验证敏感决定 | 确认弹框先显示对象和影响，确认后在同一弹框输入一次性验证码。操作内容冻结，取消清空验证码；验证码错误可重试，挑战过期可重新发起。提交成功后关闭弹框，版本冲突回到详情。 |
| Success | 创建后切换到 Open；决定后用响应中的 authoritative item 更新/重读列表并显示审计反馈 |

## Design Review Gate

- **产品目标**：通过，访问项而非指标卡成为主工作面。
- **交互合理性**：通过，新增在 Dialog，详情/决策在 Drawer，危险决定二次确认。
- **视觉层级**：通过，治理摘要为辅助层，Table/窄屏 Card 为主层。
- **组件语义**：通过，使用共享 Button/Input/Select/Textarea/Tabs/Dialog/AlertDialog/Table。
- **可访问性**：通过，Radix 管理焦点；状态同时使用文字；表单有持久 Label 和错误关联。
- **国际化**：通过，所有文案进入 `en-US/zh-CN/ja-JP` 独立文件，日期由当前 Locale 的 `Intl.DateTimeFormat` 输出。
- **安全最小披露**：通过，浏览器投影不含 Tenant、凭据、Token、原始授权对象或内部审计元数据。

2026-12-13 补充验证设计。按 NIST 的一次性验证原则，把挑战绑定到当前租户、操作者、授权版本、目标项和完整决定。按 Radix 的受控弹框模式保留验证错误反馈和键盘焦点，成功后才关闭当前确认步骤。验证码和挑战状态只在当前页面内存使用，提交后清掉验证码。网络失败时保留决定和幂等键，重新验证即可安全重试。参考 [NIST SP 800-63B-4](https://pages.nist.gov/800-63-4/sp800-63b.html) 与 [Radix Alert Dialog](https://www.radix-ui.com/primitives/docs/components/alert-dialog)。

## 实现与 Stage A 证据

- Owner 页面：`frontend/src/AccessPoliciesPage.tsx`；统一浏览器边界：`frontend/src/project-client.ts`，Access Policy 严格解析分片为 `frontend/src/project-client-access-policy.ts`；Go 管理别名：`backend/internal/httpapi/identitymodule/access_policy_alias.go`。
- Console 重复页面、DTO 和 Identity 直连请求已删除；Console 只消费当前签名的 `praxis-identity` Source Module 清单、导航和挂载导出。
- 写操作只接受 `application/json`、精确字段、受限 Body、合法 ID/RFC3339/理由/版本；危险决定额外绑定同一操作理由和显式确认；幂等键只由 Header 注入。
- 响应经 Go 白名单投影和浏览器严格解析双层收口；Tenant、数据库 ID、reviewer、operation、request fingerprint、idempotency key 以及未知字段不会进入页面状态。
- 已通过：Identity 前端 typecheck/production build、Go `go test -run '^$' ./...` 仅编译、`go vet ./...`、Console production build、`git diff --check`。
- 已写但按三层改造 Stage A 约束尚未执行：Go alias 测试、浏览器边界测试、页面组件测试。真实 Runtime 交互与全量测试留到 Stage B 一次执行，不能把本节误读为运行态验收已完成。
- Builder 前端静态门禁的历史阻塞已在 2026-12-10 收敛：Members/Organizations/Roles/SSO/ServiceAccounts/WorkloadKeys 页面统一使用共享控件，只从函数式 `project-client.ts` 取能力；旧 class client、分散公开 API 入口和 11px 可见文字已移除。Access Policy 继续使用同一统一入口和私有严格解析分片。

### 窄屏低保真线框（`< 900px`）

```text
┌─────────────────────────────┐
│ Access governance [+ Review]│
│ Orphan 2 · Empty 1 · Drift 3│
│ [All]   [Open]  [Completed] │
├─────────────────────────────┤
│ user-01 · admin · High    › │
│ Last used 18d · Due Dec 18  │
│                    [Review] │
└─────────────────────────────┘
```

### 11 态交互矩阵补充与 2026-12-14 验证回写

- **11 态完整对齐**：`加载`（主工作面骨架）、`空态`（说明无评审项并按权限提供发起入口）、`字段错误`（原位字段报错保留输入与焦点）、`服务错误`（稳定错误态+显式重试，不自动多次写入）、`无权限 403`（无能力展示拒绝态并隐藏写按钮）、`跨 Tenant 拒绝`（稳定拒绝文案，不回显 Tenant 或存在性）、`冲突 409`（`409/412` 提示评审项已变化并重载）、`过期 401`（会话或验证挑战过期引导重新认证/重发挑战）、`超时`（保留决定草稿与幂等键，重新验证后安全重试）、`重试`（显式受控重试防重复提交）、`恢复`（提交成功后关闭弹框、清空验证码、更新权威列表并播报审计回执）。
- **2026-12-14 实机与测试证据**：`final_step_65.png`（Identity 模块工作面与 Dialog/AlertDialog 验证）；`praxis-identity` 单元测试 `77/77` 通过；全部 8 个前端仓库 `tsc --noEmit` PASS；全仓 `0` 处原生 `<select>`/`<input type="checkbox">`/`<details>`；键盘操作评审 Drawer、发起评审 Dialog 与敏感决定二次验证 AlertDialog 及 `Escape` 焦点恢复验证通过；相对 Design Brief **0 偏差**。
