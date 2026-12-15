# Praxis Identity 前端设计契约

## Identity

Praxis Identity 模块的视觉承诺是“安静、可核验的身份安全工作面”：管理员在高密度环境中能快速分辨权限边界、状态和下一步，又不会把敏感凭据误当普通配置。

证据来自用户提供的 Enterprise Console 参考图、`praxis-console/frontend/DESIGN.md`、现有 Shadcn/Tailwind 技术基线，以及 `docs/ui-design/` 下的功能调研。属性是克制、精确、可信、任务优先；非目标是深蓝后台模板、卡片墙、霓虹安全面板、重阴影、大面积渐变、过度圆角、纵向堆叠多个管理区块和页面内联新增表单。

## Color roles

- Canvas `#F5F6F8`；Surface `#FFFFFF`；Muted surface `#F8F9FB`。
- Primary text `#17191C`；Secondary `#60656F`；Tertiary `#8A9099`。
- Divider `#E2E5E9`；Strong divider `#CBD0D7`。
- Action `#2457D6`；Hover `#1E49B5`；Selection `#EAF0FF`；Focus `#7EA2FF`。
- Success `#137A50`；Warning `#A15C08`；Danger `#B6362E`；Information `#3267B8`。

Action 蓝只用于主动作、链接、选中和焦点；状态色必须同时配文字或图标。危险红不能用于普通装饰。图表若后续加入，先使用 Action/Information/Success/Warning 的离散序列，不在 Workload Key 列表中为状态制造图表。

## Typography

- UI：`Inter, -apple-system, BlinkMacSystemFont, "SF Pro Text", "PingFang SC", "Hiragino Sans", "Yu Gothic UI", "Microsoft YaHei", sans-serif`。
- ID、Fingerprint、时间与数字：`"SFMono-Regular", "Cascadia Code", ui-monospace, monospace`，启用 tabular figures。
- 页面标题 24/32/650；区块标题 16/24/600；正文 14/22/400；Label 13/20/550；Metadata 12/18/500。
- 中英日均允许自然换行；Identifier 使用 `overflow-wrap:anywhere`，不能用截断后的 `title` 属性藏完整敏感值。

## Geometry and rhythm

- 间距：4、8、12、16、20、24、32、40。
- 桌面控件 38px，紧凑工具 34px，移动触控至少 44px。
- Input/Button 7px；Panel/Dialog 10px；真正 Badge 才用 999px。
- 默认 1px 边界；阴影只属于 Dialog、Drawer、Popover。
- 图标 16/18/20px，1.75–2px 线宽；无装饰插画。

## Layout and responsiveness

- 模块只渲染 Shell 内容区，不复制左侧导航或顶栏；默认最大宽度 1540px，内容 gutter 28px。
- 管理页依次展示标题与主要操作、筛选工具栏、表格或列表。范围说明由标题旁的帮助按钮展开，提交风险仍在确认步骤提示。窄屏按字段排布，服务端搜索应提供提交和清空操作。长表使用有界滚动和固定表头，短表与空状态按内容收缩。
- 桌面 Drawer 420–480px；`<900px` 时表格字段化、Drawer 全高、Toolbar 重排；不缩小桌面表格。
- 模块从 Shell 读取 Locale 与受限 Fetch Broker，不读取 Cookie、LocalStorage、Refresh Token、Service Token 或 Runtime Principal。

## Component contracts

- Tailwind CSS is the build-time styling engine. Preflight stays disabled and utilities are composed into the module-owned `.pi-*` semantic classes so an independently loaded Source Owner module cannot reset or pollute Console.
- 每页最多一个 Primary Button。轮换等新增操作必须用 Dialog；详情使用 Drawer；吊销使用 AlertDialog。
- Input 有持久 Label、说明与字段错误。Private Key/PEM 永不作为输入类型或展示值。
- Table 使用 TanStack Table，支持列显示；服务端 Cursor 是分页权威，前端不遍历记录伪造总量。
- Panel 只标识真实语义边界，不允许父子同时使用背景、边框、圆角和阴影。
- Badge 只表达状态；Filter 不做成 Badge；Tab、Button 和 Filter 保持不同形态。
- Loading/Empty/Error/Denied/Conflict/Success 在同一内容区域切换，减少布局跳动；后端错误只映射稳定 Code。
- 可信设备页只展示当前租户、当前用户的低敏公钥元数据；注册以 Dialog 解释影响，撤销以 AlertDialog 二次确认，明细进入 Drawer。
- 可信设备私钥归 Identity Source Owner 管理，保存为 IndexedDB 中不可导出的 `CryptoKey`。Console 只提供瞬时 Action Assurance，不持有、枚举或展示设备私钥。
- “此浏览器”只能由服务端设备 ID/指纹与本地密钥对完成签名自检后得出，不能依赖可伪造的平台字符串。注册、撤销都必须先获得短时二次认证收据，收据不进入状态、日志或持久化存储。

## Motion and accessibility

- 反馈 120–180ms，只做透明度和短位移；Reduced Motion 时取消位移。
- 可见 Focus 环至少 3px；正文满足 WCAG AA；状态不只靠颜色。
- Dialog/AlertDialog/Drawer 使用 Radix 原语保证 focus trap、Escape、aria-modal、关闭后焦点恢复。
