# Workload Key 管理设计说明

状态：设计边界已按当前代码复核（2026-12-13）；既有截图与浏览器证据来自 2026-12-08，当前 Stage B 浏览器复验待统一执行。

## 目标与边界

Source Owner 是 `praxis-identity`。页面服务于租户安全管理员、平台管理员和只读审计员，核心任务是确认当前租户的平台工作负载公钥、注册一个不扩权的新公钥版本，并在切换完成或发生安全事件后吊销旧 Key。

成功判据：

- 管理员在一个工作面内找到目标 Application/Key，并在不接触私钥的前提下完成轮换；
- 页面不展示 Tenant ID、原始公钥、Token、私钥或后端内部错误；
- 前端不能提交 Subject、Audience 或 Grant，权限只从同租户、同 Application 的现有 Active Key 复制；
- 键盘用户能够完成筛选、打开 Dialog、提交、关闭、查看详情和危险确认；
- `zh-CN`、`en-US`、`ja-JP` 的消息 Key 完全一致，日期按前端 Locale 格式化；
- 失败后保留表单输入；成功后关闭 Dialog、刷新列表并聚焦新记录。

不在本切片内：首次建立服务授权、生成或托管私钥、跨租户授权、删除历史审计事实、浏览器兑换 Service Principal Token。首次授权继续由受审查的部署引导完成；私钥留在服务自己的 HSM/KMS/Secret 边界。

## 调研证据与取舍

访问日期已于 2026-12-13 复核。

1. [Google Cloud：Service account key 管理最佳实践](https://docs.cloud.google.com/iam/docs/best-practices-for-managing-service-account-keys)
   - 借鉴：尽量减少长期 Key；由工作负载端生成/保管私钥，只上传公开材料；轮换是“新 Key 生效后再让旧 Key 失效”；Key 创建应是例外而不是普通配置动作。
   - 不照搬：Praxis 使用 Ed25519 自持钥证明，不下载 Google 风格的 JSON 私钥，也不在页面生成私钥。
2. [AWS IAM：不中断业务地更新 Access Key](https://docs.aws.amazon.com/IAM/latest/UserGuide/id-credentials-access-keys-update.html)
   - 借鉴：先注册第二把 Active Key，切换工作负载，确认新 Key 正常，再撤销旧 Key；因此轮换和吊销是两个明确动作，页面不做“提交即自动撤销旧 Key”。
   - 不照搬：当前后端没有 Last Used 权威事实，界面不会伪造使用状态或建议已经可以安全撤销；后续应由 Monitoring/Identity 事实补齐。
3. [W3C WAI-ARIA：Modal Dialog Pattern](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/)
   - 借鉴：新增/轮换放在 Modal Dialog；背景 inert；打开后焦点进入 Dialog；Tab/Shift+Tab 留在 Dialog；Escape 关闭；关闭后恢复触发按钮焦点。危险吊销使用 AlertDialog。
   - 不照搬：普通详情不是必须阻断主任务的 Modal，桌面使用右侧 Drawer，窄屏升级为全高 Sheet。
4. [Shadcn UI：Dialog](https://ui.shadcn.com/docs/components/base/dialog)
   - 借鉴：以 Radix 可访问原语实现项目自有 Shadcn 源码组件，视觉通过 Praxis Semantic Tokens 统一，不引入黑盒组件库主题。

## 信息架构与主流程

唯一主工作面：`Page Header → Authority/安全边界提示 → Toolbar/Filter → Key Table → Right Detail Drawer`。

```text
┌ Workload keys ─────────────────────────────── [Rotate key] ┐
│ Identity authority · current tenant · public metadata only │
├ Search ── Status ── Application ── Columns ────────────────┤
│ Application │ Key ID │ Subject │ Status │ Fingerprint │ ⋯  │
│ praxis-…    │ key-02 │ …       │ Active │ q8m…9Gs     │ ⋯  │
├ Previous / Next ───────────────────────────────────────────┤
└────────────────────────────────────────────────────────────┘
                                  ┌ Detail drawer ───────────┐
                                  │ immutable authorization  │
                                  │ timestamps / permissions │
                                  │ [Rotate from this key]   │
                                  │ [Revoke key]             │
                                  └──────────────────────────┘
```

轮换流程：

1. 从 Active 行或主按钮打开 Dialog；主按钮需先选择 Source Key。
2. Dialog 明确说明“只提交 Ed25519 Public Key，绝不粘贴 Private Key”。
3. 输入新 Key ID、Base64URL 公钥、可选过期时间、操作原因；Source Application/Subject/Grant 只读。
4. 前端生成随机 Idempotency Key，提交 Confirmation Header；后端在线 Reauthorize。
5. 成功后关闭、刷新并定位新 Key；旧 Key保持 Active，页面给出“先部署新 Key，再撤销旧 Key”的下一步。

吊销流程：

1. 只从行菜单或详情 Drawer 发起 AlertDialog。
2. Dialog 显示 Application、Key ID、Fingerprint 和影响说明，要求填写操作原因。
3. 明确确认后提交；成功刷新并把状态变为 Revoked。
4. 已 Revoked Key 不显示重复吊销主动作。

## 异常与状态矩阵

| 状态 | 页面行为 | 安全规则 |
|---|---|---|
| Loading | 表格区域使用稳定高度 Skeleton/状态文案 | 不显示旧租户数据 |
| Empty | 解释首次授权由部署引导完成，不提供任意 Grant 创建 | 不用空态绕过后端权限 |
| Field error | Dialog 内字段旁提示，焦点移到首个错误 | 可识别的 PEM/OpenSSH 私钥文档、非法 Base64URL、同 Key ID、标记字符原因均拒绝；原始 32 字节私钥 Seed 与公钥在浏览器中不可区分，必须从工作负载/HSM 边界导出公钥 |
| 401/403 | 同一表格区域显示“会话失效/权限不足” | 不展示后端错误正文 |
| Cross-tenant / Not found | 显示稳定 Not Found | 不区分不存在与其他租户存在 |
| 409 Conflict | 保留输入，提示幂等键或 Key 状态已冲突，允许刷新 | 不自动换幂等键重复副作用 |
| Timeout / 5xx | 保留输入并允许用同一 Idempotency Key 重试 | 不因重试创建第二把 Key |
| Expired source | 提示选择其他 Active Source Key | 不从 Revoked/无效 Key 派生授权 |
| Success | Dialog 关闭，刷新并聚焦目标行，非颜色成功提示 | 不回显原始公钥或 Reason |

## 响应式与可访问性

- 桌面：紧凑表格和 420–480px 右侧 Drawer；Header 只有一个主动作。
- `< 900px`：Toolbar 分两行，表格按字段卡片化；详情 Drawer 变全高 Sheet；Dialog 从底部进入但仍是 Modal。
- 触控目标至少 44px；状态同时有文字和图标；Focus 使用 3px 可见环。
- `prefers-reduced-motion` 下禁用位移动画。
- Fingerprint、Key ID、Application 使用等宽字体和 `tabular-nums`，完整值仅在详情中以可换行文本展示，不放入 DOM `title` 属性。

## 实现前 Design Review Gate

| 维度 | 结论 |
|---|---|
| 产品目标 | 通过：只覆盖公钥轮换与吊销，不把页面扩成第二套 Service Account 授权系统 |
| 交互合理性 | 通过：一个工作面；新增用 Dialog；详情用 Drawer；危险操作用 AlertDialog |
| 视觉层级 | 通过：继承 Praxis Console 安静、原生、薄边框、高密度管理工作台，不做卡片墙 |
| 组件语义 | 通过：Filter、Table、Badge、Button、Dialog、Drawer、AlertDialog 语义分离 |
| 可访问性 | 通过：Radix focus/inert/Escape 语义、持久 Label、非颜色状态、键盘路径已定义 |
| 国际化 | 通过：三文件、类型化 Key、Intl 日期、长英文/日文窄屏检查进入验收矩阵 |
| 安全最小披露 | 通过：无 Tenant/公钥/私钥/Token；Host Fetch Broker 固定 Audience；错误码本地翻译 |

## 实现后证据

最终制品由真实 Chromium 加载，而不是组件静态图或手工稿。第一次渲染发现 Library Bundle 残留 `process.env.NODE_ENV`，浏览器因没有 Node `process` 而整页空白；构建现已固定 Production 分支，Manifest 生成器也会在发现 Node 环境残留、Source Map、私钥标记或硬编码 Bearer Header 时直接失败。第二次键盘验收发现受控 Radix Dialog 缺少 Trigger 所以 Escape 后焦点落到 `body`；现由页面显式保存触发元素，并在取消、Escape、关闭 Drawer/AlertDialog 后恢复到仍存在的来源元素或页面主动作。最终样式构建使用 Tailwind CSS，关闭会污染宿主的 Preflight，并把 Utility 组合进模块自有 `.pi-*` 语义类；五张证据使用与后端一致的 43 字符 Base64URL SHA-256 Thumbprint，而不是带 `sha256:` 前缀的假格式。

| 证据 | 尺寸 | 覆盖内容 |
|---|---:|---|
| [`evidence/workload-keys-desktop-en.png`](evidence/workload-keys-desktop-en.png) | 1440×1000 | 英文桌面工作面、Toolbar、TanStack Table、状态、分页 |
| [`evidence/workload-keys-narrow-zh.png`](evidence/workload-keys-narrow-zh.png) | 500×900 | 中文窄屏重排、44px 主动作、字段化记录、非颜色状态 |
| [`evidence/workload-key-rotate-dialog-ja.png`](evidence/workload-key-rotate-dialog-ja.png) | 1280×900 | 日文轮换 Dialog、来源只读、公钥/原因输入和唯一主提交 |
| [`evidence/workload-key-detail-drawer-en.png`](evidence/workload-key-detail-drawer-en.png) | 1440×900 | 右侧详情 Drawer、完整指纹、不可变授权和危险动作分离 |
| [`evidence/workload-key-revoke-alert-zh.png`](evidence/workload-key-revoke-alert-zh.png) | 500×900 | 中文窄屏 AlertDialog、影响对象、原因与明确危险确认 |

Chromium 键盘合同实际结果：打开轮换 Dialog 后 `activeElement` 位于 `role=dialog` 内；发送 Escape 后 Dialog 消失；随后焦点回到原始“Rotate key”按钮。截图也显示 Dialog 关闭按钮和 AlertDialog Cancel 的可见 3px Focus Ring。Radix 继续负责 Tab/Shift+Tab Focus Scope、背景 inert 和 `aria-modal`。

状态与安全测试结果：

- Node 原生测试共 `12` 项，覆盖三语 Key Parity/未知 Locale 英文回退、公开响应严格解析、43 字符 Base64URL Thumbprint/Authorization Revision/Grant 语法、超限页面拒绝、固定 Audience Fetch Broker、轮换 Body 不含 Tenant/Subject/Permission、可识别 PEM/OpenSSH 私钥文档与非法 Ed25519 输入拒绝、PlainText Reason、权限不足不发 API 请求和公开元数据渲染。
- `npm run typecheck`、`npm test`、`npm run build` 通过；npm 官方审计为 `0 vulnerabilities`。旧 Vitest Worker/Mocker 曾带有任意文件读取/RCE 公告，已经物理删除，测试改为 Node 原生 Runner + `tsx`。
- Go 嵌入服务在唯一 Praxis Identity 端口发布固定 Descriptor/Asset 路径；启动时同时验证 SHA-256 与 SRI，篡改 Asset、Digest、Audience、Capability、Entry 或 Descriptor Unknown Field 均拒绝启动；运行时只允许 GET/HEAD、精确路径、严格 MIME/Cache/CSP/CORP，不开放 CORS。
- 页面不读取 Cookie、LocalStorage、Refresh Token、Service Token 或 Runtime Principal；Host 只能注入固定 `praxis-identity` Audience 的受限 Fetch Broker。管理后端仍独立验证 Human Principal、Tenant、Capability 和在线 Reauthorization。

已知且有意保持开放的范围：服务端目前只有 Cursor Pagination，没有服务端 Search/Status/Sort，因此页面明确标注筛选只作用于当前页，不能把它冒充 `UI-029` 完成；Module Descriptor 已有 Digest/Integrity，但统一 Edge 的部署签名、版本 Pin、可信 Catalog 和 Console Loader 尚未完成，不能把 Source Owner 制品冒充 `UI-004/038/040` 端到端完成；Identity 的 Organization、Member、Role、SSO、Device 等其他页面仍未实现，所以 `ID0-016/UI-012` 继续开放。

### 窄屏低保真线框（`< 900px`）

```text
┌─────────────────────────────┐
│ Workload keys    [+ Rotate] │
│ [Search...]                 │
│ [Status ▾]   [App ▾]        │
├─────────────────────────────┤
│ praxis-control · Active   › │
│ key-02 · q8m...9Gs          │
├─────────────────────────────┤
│ [Previous]           [Next] │
└─────────────────────────────┘
```

### 11 态交互矩阵对齐与 2026-12-14 验证回写

- **11 态完整对齐**：`加载`（固定高度骨架不显旧租户）、`空态`（说明首次授权由部署引导完成）、`字段错误`（内联提示并聚焦首错，拒绝可识别私钥文档与非法 Base64URL）、`服务错误`（5xx 保留输入允许同幂等键重试）、`无权限 403`（表格区显示权限不足不透出后端正文）、`跨 Tenant 拒绝`（统一 Not Found 不区分不存在与他租户）、`冲突 409`（保留输入提示刷新状态，不换幂等键）、`过期 401`（会话失效引导重登，过期 Source Key 禁止派生授权）、`超时`（保留输入与幂等键安全重试）、`重试`（显式重试防创建重复密钥）、`恢复`（成功后关闭 Dialog、刷新并聚焦新 Key，指导先部署后吊销旧 Key）。
- **2026-12-14 实机与测试证据**：`final_step_65.png`（全模块签名 Catalog + SRI 挂载验证）；`praxis-identity` 单元测试已扩展至 `77/77` 通过；全部 8 个前端仓库 `tsc --noEmit` PASS；全仓 `0` 处原生 `<select>`/`<input type="checkbox">`/`<details>`；桌面/窄屏、三语言与键盘 `Escape` 焦点恢复已通过验证；仅保留“当前页本地筛选明确标注”的已知后端 Cursor 分页边界，无意外偏差。
