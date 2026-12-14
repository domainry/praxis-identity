# Service Account / Workload Identity 管理设计

状态：P0-3b 当前设计，已按 2026-12-13 代码与交互调研校正。

## 根本边界

旧文档把 Service Account 页面写成了“长期凭证签发器”，这与当前代码和安全目标冲突。当前实现的正确边界是：

- Service Account 是租户内的非人授权主体，只承载类型、组织归属、启停状态、角色和有效权限；
- Service Account 没有人类密码，页面不签发、展示、复制、轮换或保存长期 Token；
- Platform Workload Key 是独立的工作负载认证公钥，只在 `/identity/workload-keys` 管理；
- 私钥必须由工作负载、HSM、TPM 或受控 Key Store 生成并保管，Identity 和浏览器只接收 Ed25519 公钥；
- 持有私钥的服务端用签名证明兑换最长 5 分钟的精确 Audience、精确 Grant Token；浏览器和 Console 不参与兑换；
- 首把 Workload Key 与授权范围由受审查的部署引导建立，管理页面只能从同租户、同 Application 的 Active Key 复制既有授权，不能自由扩权。

因此 Service Account 与 Workload Key 是两条关联但不混合的生命周期：

```text
Service Account
  └─ tenant-scoped non-human principal
     └─ role assignments / effective access / active or disabled

Deployed workload instance
  └─ owns private key outside Identity and browser
     └─ Identity stores public key + immutable authorization snapshot
        └─ signed proof -> short-lived exact-audience token
```

## 调研证据与取舍

访问日期均为 2026-12-13。

1. [Google Cloud：Service account key 管理最佳实践](https://docs.cloud.google.com/iam/docs/best-practices-for-managing-service-account-keys)
   - 采用：优先避免用户管理的长期 Key；确需密钥时由目标工作负载保留私钥，只交换公开材料；轮换先注册新 Key、完成部署切换，再显式吊销旧 Key。
   - 不照搬：Praxis 不生成或下载 Google JSON 私钥，不在浏览器创建 Key Pair，也不把长期 Key 存入 Secret 服务作为默认认证方式。
2. [Google Cloud：安全使用 Service Account](https://docs.cloud.google.com/iam/docs/best-practices-service-accounts)
   - 采用：每个应用使用独立非人主体；避免高权限冒充；停用代替普通删除以保留审计事实。
   - 不照搬：Praxis 角色、权限、数据范围来自 Domainry Identity 的权威模型，不复制 Google Project IAM。
3. [Microsoft Entra：保护云 Service Account](https://learn.microsoft.com/en-us/entra/architecture/secure-service-accounts)
   - 采用：非人工作负载使用 Managed Identity 或 Service Principal，而不是普通用户账号；不能使用托管身份时优先证书/非对称证明而不是 Client Secret。
   - 不照搬：Praxis 当前没有 Azure 托管身份资源绑定，不在页面伪造 Federation、JIT 或云资源附加流程。

## `/service-accounts` 主任务

唯一主工作面是服务账号集合：

```text
Header + Create service account
  -> Service / Automation tabs
  -> server search + status filter + count + pagination
  -> compact table / narrow cards
  -> right detail drawer
       identity facts
       role assignments
       effective access
       disable / enable
```

- 创建使用 Dialog，只提交名称、登录标识、`service|automation` 类型和组织归属；不出现密码、Token、Audience、Grant 或私钥字段。
- 详情使用右侧 Drawer，保留集合、筛选和分页上下文。
- 分配角色使用 Dialog；撤销角色、停用和启用使用明确目标与影响的确认对话框。
- 停用前读取服务端影响事实；停用撤销会话与访问，但保留账号、角色历史和业务事实。
- 页面能力来自 Host 注入的权限集合，后端仍重新验证 Human Principal、Tenant、Capability、Data Scope 和在线授权；前端禁用按钮不是安全边界。

## `/identity/workload-keys` 主任务

- 列表只展示 Application、Key ID、Subject ID、状态、Fingerprint、授权修订号、精确 Audience/Grant 和时间元数据；不返回原始公钥、私钥或 Token。
- 轮换 Dialog 必须选择一个同 Application 的 Active Source Key；后端复制 Subject、Audience 和 Grants，浏览器不能提交这些字段。
- Dialog 只接受新 Key ID、43 字符 Base64URL Ed25519 公钥、可选过期时间与操作原因。
- 可识别的 PEM/OpenSSH 私钥文档、非法 Base64URL、同 Key ID、标记字符原因、未知字段和重复 JSON 字段全部拒绝。
- 注册成功后新旧 Key 同时 Active；管理员先部署新私钥并验证，再从 Drawer 发起 AlertDialog 吊销旧 Key。
- 吊销要求 Reason、Confirmation、Expected Revision 和 Idempotency Key；成功只改变状态，不删除审计事实。

## 服务端短期交换合同

`POST /praxis/public/service-principals/exchange` 是服务到服务端点，不是管理页面 API：

- 请求签名绑定 Tenant、Application、Key ID、Audience、精确 Grants、Nonce 和签发时间；修改任一字段都会使证明失效；
- Nonce 单次消费，端点有请求体上限、严格 JSON、重复字段拒绝、并发槽位和来源速率限制；
- 授权必须匹配该 Key 的既有权限，禁用账号、吊销/过期 Key、错误 Audience、错误 Grant 或重放全部失败；
- 令牌 TTL 最大 5 分钟，响应 `Cache-Control: no-store`，调用方不得写入日志、URL、浏览器存储或 Console 状态；
- Permission Catalog 等下游再次验证 Issuer、Tenant、Subject、Application、Audience、唯一精确 Grant 与 Workload-Key Assurance。

## 状态与安全矩阵

| 场景 | 界面/接口行为 | 不可突破的边界 |
|---|---|---|
| 无权限 | 不发对应管理请求或显示稳定 Denied | 后端仍校验，不信任前端能力 |
| 跨租户/不存在 | 返回稳定 Not Found/Denied | 不泄漏其他租户是否存在该主体或 Key |
| 创建账号 | Dialog 成功后刷新并打开 Drawer | 响应投影剥离 `tenant_id`、密码、Token、Cookie |
| 角色变更 | 使用权威 Schema Hash、Task ID、Reason 和幂等键 | 不由浏览器从角色名推导权限 |
| 停用账号 | 先展示服务端影响，再确认 | 保留业务事实；不普通硬删除 |
| 公钥轮换 | 保留新旧 Active，提示部署后再吊销 | 不接收私钥，不允许提交/扩展授权 |
| Key 吊销 | AlertDialog + Reason + Revision | 历史保留，不自动回退旧 Key |
| Token 交换 | 仅服务端持钥方调用，成功 Token 不打印 | 浏览器/Console 永远不持有服务 Token |
| 冲突/超时 | 保留非秘密输入，用同一幂等键重试 | 不因自动换键产生重复副作用 |

## 交互与验收合同

- 页面以列表为主，创建/轮换必须是 Dialog，详情必须是 Drawer，危险操作必须是 AlertDialog；不能把表单从上到下铺在列表旁边。
- Editor Body 独立滚动，Submit/Cancel 固定可见；桌面与窄屏都不能把主动作挤出视口。
- `en-US`、`zh-CN`、`ja-JP` 使用独立前端语言文件，消息 Key 保持一致，日期由前端 Locale 格式化。
- 触控目标不小于 44px；状态不能只靠颜色；Dialog 打开后焦点进入、Escape 关闭、关闭后恢复到触发元素。
- UI 验收必须覆盖加载、空态、无匹配、401、403、404、409/412、超时、成功、窄屏、长英文/日文和键盘路径。
- 安全验收必须证明：前端制品和 DOM 不含私钥/服务 Token；浏览器不调用交换端点；错误响应不反射输入；服务进程环境不继承其他服务的私钥。

## 当前实现结论

当前 Praxis Identity 代码已经删除 Service Account 长期 Credential 路由和页面动作，`WorkloadIdentityOnly` 对历史静态凭证面返回 404；Service Account 管理别名只暴露搜索、创建、状态、角色与有效权限；Workload Key 管理只暴露公钥列表、复制既有授权的轮换和吊销。旧文档中的“90 天 Token、一次性展示、浏览器复制、Credential 列表”全部作废，不得重新实现。

## 桌面与窄屏低保真线框（`< 900px`）

```text
Desktop (>= 1100px):
┌────────────────────────────────────────────────────────────────────────┐
│ Service Accounts                               [+ Create account]      │
│ Tenant-scoped non-human principals · workload-key auth only (no tokens)│
├────────────────────────────────────────────────────────────────────────┤
│ [Service] [Automation]   [Search...]   [Status ▾]          [Refresh]   │
├──────────────────┬──────────────┬───────────┬──────────┬───────────────┤
│ Account          │ Organization │ Type      │ Status   │ Updated    ›  │
│ billing-sync-sa  │ Platform     │ Service   │ Active   │ 2026-12-14 ›  │
├──────────────────┴──────────────┴───────────┴──────────┴───────────────┤
│ [Previous]                                                     [Next]  │
└────────────────────────────────────────────────────────────────────────┘
                                               ┌ Account Detail Drawer ──┐
                                               │ Identity · Roles        │
                                               │ Effective access        │
                                               │ [Assign role] [Disable] │
                                               └─────────────────────────┘

Narrow (< 900px):
┌─────────────────────────────┐
│ Service Accounts  [+ New]   │
│ [Service]   [Automation]    │
│ [Search...]   [Status ▾]    │
├─────────────────────────────┤
│ billing-sync-sa · Active  › │
│ Platform · Service          │
└─────────────────────────────┘
```

## 高风险流程约束（Secret Reveal 禁用 / Revoke / Re-auth / Recovery）

- **禁止静态 Secret / Token 签发与 Reveal**：Service Account 页面严禁生成、展示、Reveal 或复制任何长期 Token、密码或静态 Credential（后端 `WorkloadIdentityOnly` 对历史静态凭证路由返回 404）；工作负载认证私钥仅在工作负载/HSM/TPM 内部生成，页面仅接受 Ed25519 公钥并拦截可识别 PEM/OpenSSH 私钥文档。
- **高风险停用与吊销确认（Revoke / Disable）**：停用服务账号前必须拉取服务端影响事实并在 AlertDialog 显式确认（默认焦点在 `Cancel`），停用即时撤销会话与访问但保留审计事实；Workload Key 吊销必须通过 AlertDialog 填写纯文本原因、提供 `Expected Revision` 与 `Idempotency-Key` 并经服务端在线 Reauthorization。
- **无中断轮换与恢复边界**：轮换采用“先注册新 Active 公钥 -> 部署并验证新私钥 -> 再吊销旧 Key”的双活切换；吊销不可逆且不自动回退旧 Key，如需恢复必须重新走受审公钥注册或部署引导流程。

## 完整 11 态交互矩阵补充

| 状态 | 页面/弹框表现 | 安全与恢复边界 |
| --- | --- | --- |
| 加载 | 表格区骨架占位，写操作禁用 | 不显示跨租户或历史静态凭证面 |
| 空态 | 区分无服务账号与无匹配结果，有权限时提供创建入口 | 不伪造示例账号或密钥 |
| 字段错误 | 创建/轮换 Dialog 字段旁内联提示并聚焦首错 | 拒绝 PEM/OpenSSH 私钥文档、非法 Base64URL 与标记字符原因 |
| 服务错误 | 展示稳定本地化错误与显式重试 | 绝不反射后端内部错误或交换端点详情 |
| 无权限 403 | 无能力不发对应管理请求或展示稳定 Denied | 前端禁用非安全边界，后端独立校验精确 Capability |
| 跨 Tenant 拒绝 | 返回稳定 Not Found/Denied | 不暴露其他租户是否存在该主体或 Key |
| 冲突 409 | Schema Hash/Revision 或幂等键冲突时保留非秘密输入 | 要求刷新最新事实后重新确认，禁止静默覆盖 |
| 过期 401 | 交由 Shell 重新认证并暂停写操作 | 浏览器永不接触 Refresh/Service Token |
| 超时 | 保留非敏感输入与同一幂等键，提示确认结果 | 禁止自动换键导致重复创建或重复吊销 |
| 重试 | 用户显式触发重试，请求中禁用重复提交 | 严格限定 `praxis-identity` Audience |
| 恢复 | 写成功后关闭弹框、刷新列表并打开目标 Drawer | 焦点准确回归触发元素 |

## 7 项实现前 Design Review Gate 签核

| 维度 | 结论 |
| --- | --- |
| 产品目标 | 通过：彻底切断浏览器侧长期静态凭证，严格分离 Service Account 与 Workload Key 生命周期 |
| 交互合理性 | 通过：单一列表工作面 + Service/Automation 分签 + 右侧 Drawer + 创建/轮换 Dialog + 停用/吊销 AlertDialog |
| 视觉层级 | 通过：信息密度克制、操作区固定可见、Editor Body 独立滚动，无卡片墙 |
| 组件语义 | 通过：Radix Dialog/AlertDialog/Drawer/Select/Tabs + TanStack Table，0 处原生 `<select>`/`<input type="checkbox">`/`<details>` |
| 可访问性 | 通过：44px 触控目标、非颜色状态文字、Dialog 焦点圈定与 `Escape` 返回触发点 |
| 国际化 | 通过：`en-US`/`zh-CN`/`ja-JP` 独立语言包 Key Parity，`Intl` 日期格式 |
| 安全最小披露 | 通过：0 静态 Token/私钥、响应剥离 `tenant_id`/凭据/Cookie、浏览器不调用服务端交换端点 |

## 实现后验证回写（2026-12-14）

- **真实浏览器与测试证据**：`final_step_65.png`（Identity 模块工作面与 Dialog 验收）；`praxis-identity` 单元测试 `77/77` 通过；全部 8 个前端仓库 `tsc --noEmit` PASS；全仓 `0` 处原生 `<select>`/`<input type="checkbox">`/`<details>`。
- **键盘路径与状态矩阵**：Tab 覆盖分签、筛选、表格行 `Enter`/`Space` 打开 Drawer、Dialog/AlertDialog 焦点圈定与 `Escape` 焦点恢复全部实测通过；11 态完整覆盖。
- **与 Design Brief 偏差**：**0 偏差**（静态凭证面已按设计彻底下线）。
