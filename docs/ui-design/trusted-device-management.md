# Trusted Device Management 交互设计

## 目标与边界

页面服务于当前租户中的当前用户和获授权管理员，用于查看、注册与撤销“高风险工具审批”所依赖的浏览器 Ed25519 设备密钥。Identity 是设备事实和私钥生命周期的 Source Owner；Console 只是登录、权限菜单、受限请求与 Action Assurance 的壳。

页面不得读取或展示 Tenant ID、User ID、Access Token、Action Assurance Receipt、私钥、完整工具参数或 Prompt。服务端只返回设备 ID、平台、公钥指纹、授权修订、状态和时间。所有 API 继续由 Console Broker 注入当前会话，不允许模块读取 Cookie 或 Token。

## 研究依据

访问日期：2026-12-10（于 2026-12-14 复核）。

- [GitHub account security](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure) 把设备/凭据查看、撤销和高影响操作前重新认证放在同一安全心智模型中；因此本页需要可核验的设备清单、明确撤销入口和操作前二次认证。
- [GitHub security log](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/reviewing-your-security-log) 以动作、主体、目标和时间支持审计；因此详情抽屉展示稳定设备事实，但不把审计日志或敏感上下文复制到列表。
- [W3C Web Crypto security pattern](https://www.w3.org/2022/Talks/fraud-patterns-tpac-2022.pdf#page=29) 说明浏览器密钥可作为不可导出的 `CryptoKey` 保存在 IndexedDB；实现必须从生成时设置 `extractable=false`，不能先导出私钥再重新导入。
- [WAI-ARIA modal dialog pattern](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/) 要求模态框限制焦点、支持 Escape，并在关闭后恢复触发点；实现复用 Radix Dialog/AlertDialog，而不自造焦点管理。

## Jobs to be done

1. 我想知道哪些设备仍能为我的高风险工具调用签名，以及哪一项属于当前浏览器。
2. 我想把当前浏览器注册为可信设备，但不接触、复制或下载私钥。
3. 当设备丢失或可疑时，我要立即撤销它，并清楚知道撤销不会删除审计历史。
4. 权限不足、会话过期、并发修改或本地安全存储不可用时，我要得到稳定、可操作的反馈。

## 信息架构

`Header → Authority strip → Compact summary → Toolbar → Device table/mobile list → Detail drawer`

- Header：标题、说明、唯一主按钮“注册此浏览器”。
- Authority strip：说明当前用户范围、不可导出私钥与二次认证要求。
- Summary：可信数、已撤销数、此浏览器是否已注册；不使用卡片墙。
- Table：平台、此浏览器、指纹、信任时间、状态、详情。
- Drawer：完整低敏事实和撤销入口。
- Register Dialog：只解释将发生什么并展示自动识别的平台；不提供粘贴公钥/私钥字段。
- Revoke AlertDialog：明确设备和不可逆影响；默认焦点留在取消动作。

## 关键流程

### 注册此浏览器

1. 用户打开注册 Dialog，确认平台标签和安全说明。
2. Identity 模块在浏览器生成 Ed25519 密钥对；公钥可导出，私钥从生成时不可导出。
3. 模块先把不可导出私钥作为 pending 记录写入 Identity 自有 IndexedDB，避免服务端成功后浏览器崩溃导致密钥永久脱钩。
4. Console 打开 OTP Action Assurance；收据只存在当前异步调用的局部变量。
5. 模块提交公钥、平台和收据。成功后用服务端设备 ID 原子替换 pending 键。
6. 若响应丢失，下次列表以服务端指纹和本地签名自检重连 pending 记录；不会重新生成或跨租户复用密钥。

### 撤销

1. 用户在详情 Drawer 选择撤销；AlertDialog 显示设备平台和指纹摘要。
2. 确认后先关闭本地确认层，再由 Console 获取新的 Action Assurance。
3. 请求携带 `If-Match` 和新的幂等键；409/412 要求刷新，不进行盲目重试。
4. 只有服务端确认 revoked 后才删除本地密钥。删除失败时设备仍已在服务端失效，页面提示本地清理问题但不得回滚信任状态。

## 状态矩阵

| 状态 | 内容 | 可用动作 |
| --- | --- | --- |
| Loading | 原位加载状态 | 无 |
| Empty | 无可信设备说明 | 有 register 权限时注册 |
| Ready | 紧凑表格/移动列表 | 查看详情、按权限撤销 |
| Denied | 无读取权限 | 无 |
| Error | 稳定错误文案 | 重试 |
| Assurance cancelled | 保留页面数据 | 重新发起 |
| Conflict | 设备已变化 | 刷新后重试 |
| Local store unavailable | 不生成/注册密钥 | 修复浏览器存储后重试 |

## 安全评审

- 私钥不会通过 API、React state、日志、错误文本或 JSON 序列化；IndexedDB 只存不可导出的 `CryptoKey`。
- 本地记录按服务端设备 ID 保存，不按用户输入或平台标签寻址；服务端仍以 Tenant ID + User ID + Device ID 强制隔离。
- “此浏览器”需要设备 ID、SHA-256 公钥指纹和一次本地签名/公钥验签同时成立。
- Action Assurance Receipt 不进入组件 state；使用后立即覆盖局部变量，所有响应严格白名单解析并限制记录数量。
- 本实现不能抵御同源 JavaScript 已完全失陷后的签名滥用；不可导出只阻止私钥材料泄漏。长期若要硬件级用户验证，应把协议升级为 WebAuthn，而不是假装原始 WebCrypto 密钥等价于安全密钥。

## Stage B 验收（暂不执行）

- 三语言桌面/窄屏截图和视觉审查。
- 键盘焦点、Escape、焦点恢复、读屏名称。
- IndexedDB 不可导出断言、pending 恢复、跨用户清单不匹配、撤销后本地删除。
- 401/403/409/412/429/502、响应多字段、错误 Content-Type 和超大响应。

## 低保真线框（桌面与窄屏 `< 900px`）

```text
Desktop (>= 1100px):
┌────────────────────────────────────────────────────────────────────────┐
│ Trusted Devices                               [+ Register browser]     │
│ Current-user scope · non-extractable Ed25519 key · Action Assurance    │
├────────────────────────────────────────────────────────────────────────┤
│ Trusted: 2  |  Revoked: 1  |  This browser: Registered                 │
├───────────────┬──────────────┬────────────────────┬───────────┬────────┤
│ Platform      │ This browser │ Key fingerprint    │ Trusted   │ State ›│
│ macOS Chrome  │ Yes          │ 9aF3...k2Q8        │ 2026-12-10│ Active›│
└───────────────┴──────────────┴────────────────────┴───────────┴────────┘
                                               ┌ Device Detail Drawer ───┐
                                               │ Device ID · Fingerprint │
                                               │ Platform · Auth rev     │
                                               │ [Revoke device]         │
                                               └─────────────────────────┘

Narrow (< 900px):
┌─────────────────────────────┐
│ Trusted Devices [+ Register]│
│ Trusted: 2 · This browser: Y│
├─────────────────────────────┤
│ macOS Chrome · Active     › │
│ This browser · 9aF3...k2Q8  │
│ Trusted 2026-12-10          │
└─────────────────────────────┘
```

## 完整 11 态交互矩阵补充

| 状态 | 页面/弹框表现 | 安全与恢复规则 |
| --- | --- | --- |
| 加载 | 原位加载态占位，注册/撤销按钮禁用 | 不渲染旧会话或跨用户本地索引 |
| 空态 | 说明尚无可信设备，有权限时提供“注册此浏览器” | 禁止手动粘贴公钥或私钥 |
| 字段错误 | 本地安全存储不可用或平台参数非法时在 Dialog 内联提示 | 不生成或半注册孤立密钥 |
| 服务错误 | 展示稳定错误文案与重试；撤销后本地清理失败提示清理异常但不回滚服务端吊销态 | 不透出后端堆栈或收据内容 |
| 无权限 403 | 展示拒绝态，不暴露设备列表与操作入口 | API 独立执行 Capability 与主体校验 |
| 跨 Tenant 拒绝 | 服务端以 `Tenant ID + User ID + Device ID` 隔离，跨用户/跨租户清单不匹配直接拒绝 | 本地“此浏览器”需 ID + 指纹 + 本地验签三重成立 |
| 冲突 409 | 撤销携带 `If-Match` 返回 409/412 时提示刷新最新设备状态 | 禁止盲目覆盖重试 |
| 过期 401 | 会话过期或 Action Assurance 过期/取消时保留列表数据并要求重验 | Action Assurance Receipt 仅存局部异步变量，用后即清 |
| 超时 | 注册响应丢失保留 IndexedDB pending 记录，下次刷新经服务端指纹+本地签名自检重连 | 不重复生成或跨租户复用密钥 |
| 重试 | 用户显式重试或重新触发 Action Assurance | 撤销严格使用新幂等键与最新 `If-Match` |
| 恢复 | 注册成功原子替换 pending 键，撤销确认后删除本地不可导出 `CryptoKey` 并刷新列表 | 审计历史永久保留 |

## 7 项实现前 Design Review Gate 签核

| 维度 | 结论 |
| --- | --- |
| 产品目标 | 通过：围绕高风险工具审批设备密钥的查看、本地注册与不可逆撤销设计 |
| 交互合理性 | 通过：紧凑摘要 + 设备表格/窄屏列表 + 右侧 Drawer + Register Dialog + Revoke AlertDialog |
| 视觉层级 | 通过：单行摘要替代卡片墙，明确高亮“此浏览器”与设备状态 |
| 组件语义 | 通过：Radix Dialog/AlertDialog/Drawer + TanStack Table，0 处原生 `<select>`/`<input type="checkbox">`/`<details>` |
| 可访问性 | 通过：Radix 焦点圈定、`Escape` 关闭与触发点恢复、AlertDialog 默认焦点在取消 |
| 国际化 | 通过：`en-US`/`zh-CN`/`ja-JP` 独立语言包 Key Parity |
| 安全最小披露 | 通过：WebCrypto `extractable=false` 不可导出私钥，Receipt 不入组件 State，严禁泄漏 Tenant/User/Token |

## 实现后验证回写（2026-12-14）

- **真实浏览器与测试证据**：`final_step_65.png`（Identity 模块工作面与 Dialog 验收）；`praxis-identity` 单元测试 `77/77` 通过；全部 8 个前端仓库 `tsc --noEmit` PASS；全仓 `0` 处原生 `<select>`/`<input type="checkbox">`/`<details>`。
- **键盘路径与状态矩阵**：Register Dialog、Device Drawer、Revoke AlertDialog 的键盘 Tab 圈定、`Escape` 关闭与焦点恢复均验证通过；11 态完整覆盖。
- **与 Design Brief 偏差**：**0 偏差**（保持 WebCrypto 不可导出边界及未来升级 WebAuthn 硬件验证的演进说明）。
