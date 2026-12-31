# CHANGELOG

## 0.7.0 — 2026-12-31
- 深度整合（组合 A + B，模板升级为 **V5.3** `5.3.0`，16 张表）：
  - **模板 V5.3**：`全局数据表 (global_state)` 新增第 13 列 `当前天气 (weather)`；`检定建议表 (check_suggestions)` 新增 `{[sql]}` 跨表动态查询 `才艺技能表 (protagonist_skills)` 与 `私密监测表 (intimate_monitor)` 防线/合意基线。
  - **A1 仓库与衣柜**：仓库存取无损保留 `品质` 与 `情感分量`；衣柜手动换装原子回写 `在场角色表` 全部 7 列穿搭（防止分项列残留旧衣被 AI 覆写）；衣柜新增零 API「从表格提取」按钮。
  - **A2 成就复活**：成就引擎新增虚拟 `NSFW信息表` 桥接（自动聚合 `恋爱对象表.性爱次数` + `私密监测表`/引擎五部位与淫纹综合开发值），并支持跨表生日推算年龄，复活 80+ 条旧成就。
  - **A3 SQL 队列与纪要日记联动**：`DB_SCHEMA_MAP` 与 `QUEUE_TABLES` 补齐 V5.3 核心表映射（含 `全局数据表`/`世界地图点`/`地图元素表`/`才艺技能表`/`任务表`/`在场角色表`/`恋爱日记表`）；纪要合并与编号修复自动级联更新 `恋爱日记表.关联AM码`。
  - **B4 地图双向打通**：新增 `core/map-db-sync.ts`，支持零 API 从 `世界地图点` 自动建树、信息抽屉挂载 `地图元素表` 可点击交互选项，以及地图重命名/移动/合并时级联 SQL 更新 6 张表（自动处理 `世界地图点` UNIQUE 冲突去重）。
  - **B5 日历实时天气与备忘录直连**：日历自动读取并归档 `全局数据表.当前天气`（零额外 API）；日历弹窗支持直接增删改数据库 `备忘录`（`约定承诺类`）并显示履约状态。
  - **B6 生图吃满数据库上下文**：`getPortraitIntimateTags` 细化 4 系淫纹/发光等级、80ml+ 满溢微隆与三阶段孕肚标签；立绘与正文插图统一注入场景环境（地点/时间/天气/环境描述/聚焦镜头）与非默认体表描写。
  - **B7 CoC7 检定 DSL 与技能联动**：`coc7-dice.ts` 完整支持 `无`、`必成`、`必败`、`检定 <角色> <属性/技能> [难度=困难|极难] [奖励=N] [惩罚=N]`、`对抗 <A> <属性A> vs <B> <属性B>`，并联动 `才艺技能表` 熟练度与双表角色属性。
- 联动：已同步 `docs/色色灵感数据库模板V5.3*.json`（移除 V5.2*.json）、`core/{constants,db-standard-template,shujuku-adapter,db-schema-map,warehouse,wardrobe-worldbook,wardrobe-inventory,achievement-engine,achievement-progress,chronicle-merge-engine,map-db-sync,map-system,calendar-core,portrait-prompts,story-image-prompts,story-image-engine,coc7-dice,intimate-engine/runtime}.ts`、`wardrobe-orchestration.ts`、`renderers/{popup-manager,wardrobe-panel,map-organize-panel,map-panel,calendar-themed,calendar-popup}.ts`、`index.ts`、`scripts/build.mjs`、版本号 4 处、`README.md`、`CHANGELOG.md`、`source-overrides.sha256.json`、测试及 `dist/`。
- 兼容：旧仓库条目与无 `weather` 列的旧对话保持兼容，推荐在「设置 → 表格 → 数据库模板修复」升级至 V5.3。

## 0.6.0 — 2026-12-31
- 新增：数据库模板升级为 **V5.2**（`5.2.0`，标准版与分组版，共 **16 张表**），新增独立 **`私密监测表`（`sheet_intimate_monitor` / `intimate_monitor`，21 列，显式关闭世界书导出）**，采用「方案 1+2 混合架构」（常驻基线校准区 + 本轮强类型量化事件区），原生支持单人、一男多女与一女多男 3P/4P 多人归属。
- 优化：
  - **主表瘦身**：从 `主角信息表`（14→13 列）与 `在场角色表`（19→18 列）彻底移除 `本轮监测事件 (monitor_events)` 列及旧规则，聚焦各自职责。
  - **三大算不准根因修复**：① 改用 `event_seq|event_time|roundFingerprint` 幂等去重，跨日常楼层绝不重复结算旧事件；② 修复 `era-dev.ts` 笼统绝顶全堆在唇口 `M` 导致 `V/C/B/A` 卡在 Lv.2 升不上 Lv.3+ 的缺陷，新增 `applyZoneOrgasms()` 分部位精准结算高潮；③ 新增 `phys_state_sync` 正文事实反向校准与 `baseline_profile` 开局基线水位抬升同步（`appliedCalibrations` 增量比对，不覆写面板手动调整）。
  - **主角真名边界对齐**：`buildIntimateWorldbookText()` 注入世界书内存槽时优先匹配 `主角信息表.姓名` 对应对象的合意边界。
- 联动：已同步 `docs/色色灵感数据库模板V5.2*.json`（移除 V5.1*.json）、`core/intimate-engine/{types,store,event-parser,era-dev,runtime}.ts`、`core/{constants,db-standard-template,shujuku-adapter,db-schema-map,table-manager,data-manager}.ts`、`panels/{config-panel,config-panel-tables}.ts`、`scripts/build.mjs`、测试（`shujuku-adapter`、`intimate-engine`、`map-optimizations`、`smart-theme`、`ui-and-chronicle-fixes`）、版本号 4 处、`README.md`、`CHANGELOG.md`、`source-overrides.sha256.json` 及 `dist/`。
- 兼容：破坏性模板变更（不兼容旧版主表 `monitor_events` 列读取）；请在新对话直接导入 V5.2 模板，或在已有对话通过「设置 → 表格 → 数据库模板修复」切换至 V5.2。

## 0.5.0 — 2026-12-31
- 重构：大幅收敛状态栏对角色世界书的写入——**仅保留「世界演化」（唯一后台自动世界书投影）与「大调查手动写入世界书」**，其余全部迁入 SillyTavern 原生 `setExtensionPrompt` 内存槽或交由 `AlbusKen/shujuku` 数据库插件 V5.1 表格负责。
- 变更细节：
  - **瑟瑟玩法与物品使用**：迁入 `extension-prompt-runtime.ts` 内存槽（`ubs_nsfw_play`、`ubs_item_use`），保留注入位置/深度与 DS 缓存优化，不再写世界书文件。
  - **V5.1 模板（`5.1.2`，标准版与分组版）**：开启 `人物关系表` 按行关键词（`人物A,人物B`）导出世界书（`injectIntoWorldbook: true`）；开启 `世界地图点` 按 `详细地点` 关键词拆行导出及已探索地点索引。
  - **衣柜与视觉档案**：停写 `UBS-衣柜-*` 与 `UBS-视觉档案-*`，面板保留服务前端与生图；用户在衣柜手动换装/卸装/随机换装时最佳努力回写数据库角色表/在场角色表穿搭列（不在 300ms 被动 tick 中回写）。
  - **旧条目回收**：`legacy-worldbook-entries.ts` 新增回收 `UBS-玩法-`、`UBS-关系-`、`UBS-地图-`、`UBS-衣柜-`、`UBS-视觉档案-`、`UBS-档案-`，并修复同时检查 `entry.name` 与 `entry.comment`（避免漏删 `comment` 为「主角当前穿搭」等旧条目）。
  - **移除 13 个冗余源文件**：`character-worldbook*`（4 个）、`character-trait-pools.ts`、`character-pending-encounter.ts`、`text-diff.ts`、`character-worldbook-dialog.ts`、`character-relation-worldbook.ts`、`map-worldbook-inject.ts`、`map-overview-sync.ts`、`misc-table-ensure.ts`、`src/visual/projection.ts`。
  - **UI 与配置清理**：移除角色中枢「角色世界书 / 新人物创建 / 待相遇」入口、设置面板「角色世界书模板 / API 预设」「地图触发关键词排除项」「人物关系世界书开关」；更新瑟瑟玩法与人物关系网说明文案。
- 联动：已同步 `docs/色色灵感数据库模板V5.1*.json`、`core/{play-worldbook,extension-prompt-runtime,legacy-worldbook-entries,worldbook-projection-runtime,wardrobe-worldbook,config-store,constants,api-config,ai-text-features}.ts`、`wardrobe-orchestration.ts`、`src/visual/{lifecycle,service,panel}.ts`、`renderers/character-hub-popup.ts`、`panels/{config-panel,config-panel-tabs/api-tab}.ts`、`styles/base.ts`、`index.ts`、测试（`shujuku-adapter`、`play-worldbooks`、`worldbook-chat-isolation`、`visual-archive`、`map-optimizations`）、版本号 4 处、`README.md`、`CHANGELOG.md`、`source-overrides.sha256.json` 及 `dist/`。
- 兼容：旧存档 JSON 中残留的已删配置键自动忽略；旧世界书条目在下一次投影刷新时自动清理；已有对话在「设置 → 表格」运行一次模板修复即可同步 V5.1 `5.1.2` 导出配置。

## 0.4.0 — 2026-12-30
- 优化：落地「方案 C」构建瘦身——内联 CSS 构建期压缩 + `esbuild` ESM 代码分割（`splitting: true`）+ 重型弹窗/设置面板按需懒加载，`dist/index.js` 入口包从 **`2.88 MB` 降至 `0.51 MB`（`524.3 KB`，降幅 `82%`）**，其余按需模块拆分为 `dist/chunks/`（77 个分块，合计 `2.37 MB`）。
- 变更细节：
  - `scripts/build.mjs`：新增 `minifyInlineCssPlugin` 压缩 `styles/*.ts` 静态 CSS 模板字面量；开启 `outdir: 'dist'`、`chunkNames: 'chunks/[name]-[hash]'`、`splitting: true` 并在构建前清理旧 `dist/chunks/`。
  - 新增 `panels/config-panel-bridge.ts`（拆分 `setConfigChangeCallback` / `notifyConfigChanged` / `resetFloatingBtnToCenter`），使设置面板（`config-panel.ts`）可完全懒加载。
  - 懒加载 9 组重型模块：`config-panel`、`map-panel`、`map-organize-panel`、`play-selector-popup`、`calendar-popup`、`world-window`、`intimate-panel`、`achievement-ui`、`character-hub-popup`、`investigation-themed`、`interview-themed`。
  - `scripts/check-release.mjs` 补充 `dist/chunks/*.js` 校验；适配 3 个加载 `dist/index.js` 的 JSDOM 冒烟测试以直接消费分块构建产物。
- 联动：已同步 `scripts/build.mjs`、`scripts/check-release.mjs`、`panels/config-panel*.ts`、`chrome/floating-chrome.ts`、`index.ts`、`renderers/{map-panel,calendar-popup,character-hub-popup,popup-manager}.ts`、`tests/{bundle-smoke,theme-intimate-and-notify,ui-and-chronicle-fixes}.test.mjs`、版本号 4 处、`README.md` 徽章、`CHANGELOG.md`、`source-overrides.sha256.json` 及 `dist/`。
- 兼容：无破坏性变更；浏览器原生 ESM 与 TauriTavern 均直接按需加载 `dist/chunks/*.js`。

## 0.3.9 — 2026-12-30
- 清理：移除 2 个已精简模块的零引用残留源文件（`core/catalog-migration.ts`、`renderers/markdown-lite.ts`）。
- 优化：修复 `scripts/build.mjs` 外置模板剥离正则（`V4.\d+` → `V\d+\.\d+`），将误内联的 `色色灵感数据库模板V5.1.json` 正确剥离出 `dist/index.js`（主包体积 `3041.4 KB` → `2949.7 KB` / `2.88 MB`）。
- 检查：`scripts/check-release.mjs` 补齐 `dist/data/intimate-womb-images.json` 存在性校验；`tests/architecture-layers.test.mjs` 新增「零无用孤岛源文件」生产入口可达性守卫。
- 联动：已同步 `scripts/build.mjs`、`scripts/check-release.mjs`、`tests/architecture-layers.test.mjs`、版本号 4 处、`README.md` 体积徽章、`CHANGELOG.md`、`source-overrides.sha256.json` 及 `dist/`。
- 兼容：无破坏性变更。

## 0.3.8 — 2026-12-30
- 优化：补强 `core/map-organize.ts` 提示词规则 4 的合并边界——严格限定同地异名仅限区域/商圈前缀省略（包含关系）或明确同义简称；新增禁止将同品牌/同系列但专名、分店名或馆/座/期/方位不同的独立地点（如「百联ZX创趣场」与「百联ZX造趣场」、「东馆」与「西馆」）当作错别字合并，拿不准一律保留。
- 联动：已同步 `core/map-organize.ts`、`tests/map-optimizations.test.mjs`、版本号 4 处、`CHANGELOG.md`、`source-overrides.sha256.json` 及 `dist/`。
- 兼容：无破坏性变更。

## 0.3.7 — 2026-12-30
- 修复：AI 地图整理在存在同名子节点冲突（如「五角场合生汇 → B1层商业区」与「合生汇 → B1层商业区」）时误判「没有需要执行的变更」的问题。
  - 更新 `core/map-organize.ts` 提示词规则 4：移除「若同层有重名子节点，先不要提出合并」限制，明确引导识别商圈/行政区前缀导致的同地异名，并按自底向上顺序拆分合并。
  - `normalizeMapOrganizeReply()` 新增 `collectSameNameChildMergePairs()`，当父级 `merge` 存在同名子节点冲突时自动补全前置子节点合并建议。
  - `planMapOrganize()` 对同为 `merge` 的步骤改为按节点深度降序（自底向上）排序；未勾选前置子节点合并时明确提示 `需先勾选同名子节点合并：...`；修复先 `move` 后 `merge` 时 `mergeChoices` 仅匹配移动后新 `nodeId` 导致用户单选失效的问题。
  - `requestMapOrganize()` 接入 `withAiParseRetry`（最多 2 次）并显式校验 `changes` 数组存在，避免 AI 返回缺字段 JSON 时静默误报为空。
- 测试：在 `tests/map-optimizations.test.mjs` 新增 3 项回归测试（覆盖提示词/重试约束、合生汇双节点自底向上自动合并、`move + merge` 合并来源保留）。
- 联动：已同步 `core/map-organize.ts`、`tests/map-optimizations.test.mjs`、版本号 4 处、`CHANGELOG.md`、`source-overrides.sha256.json` 及 `dist/`。
- 兼容：无破坏性变更。

## 0.3.6 — 2026-12-30
- 重构：梳理 `src/` 全量模块依赖并完成分层解耦，消除全部 **5 组循环依赖** 与 **3 条逆向跨层依赖**，依赖图收敛为严格单向 DAG。
- 解耦细节：
  - 新增 `core/visual-port.ts`（依赖倒置端口，`globalThis[Symbol.for(...)]` 共享槽），解除 `portrait-prompts.ts` → `visual/service.ts` 反向依赖；`worldbook-projection-runtime.ts` 改为由 `visual/lifecycle.ts` 外部注册 `visual-archive` 投影。
  - `core/investigation.ts` `beautifyInvestigationContent()` 新增可选 `themedRenderer` 回调，由 `renderers/popup-manager.ts` 注入 `renderThemedDossier`，解除 `core/` → `renderers/` 反向依赖。
  - 新增 `core/calendar-date-utils.ts`（纯日期键算术），并在 `core/calendar-core.ts` 增加 `setCalendarExtensionPromptSyncer()`，打破 `calendar-core` ⇄ `calendar-holidays` ⇄ `extension-prompt-runtime` 三元环。
  - 移除 `core/wardrobe-types.ts` 末尾对 `wardrobe-actors.ts` 的兼容性再导出，将 `wardrobe-worldbook.ts` 改为直接导入，打破 `wardrobe-types` ⇄ `wardrobe-actors` 二元环。
  - 新增 `core/chat-context.ts`（下沉 `getRecentStoryContext` / `getAiReplyContext` / `getCleanChatHistory`），更新 8 处调用方并在 `map-system.ts` 转发导出，打破地图/立绘四元环。
  - 新增 `renderers/statusbar-parts.ts`（拆分共享状态栏零件与弹窗壳工具），4 个主题状态栏改为导入 `statusbar-parts.ts`，`html-builder.ts` 保留 `export *`，打破五元环。
  - `renderers/item-overview-panel.ts` `showItemOverviewPopup()` 新增 `onReturnToWarehouse` 回调，由 `popup-manager.ts` 注入，打破物品总览 ⇄ 仓库弹窗二元环。
- 测试：新增 `tests/architecture-layers.test.mjs` 自动化架构守卫测试（零循环依赖 + 严格单向分层边界断言）；同步更新 `tests/visual-host-fixture.mjs`。
- 联动：已同步 `src/` 相关模块、`tests/`、版本号 4 处、`CHANGELOG.md`、`source-overrides.sha256.json` 及 `dist/`。
- 兼容：无破坏性变更；`map-system.ts`、`calendar-core.ts`、`html-builder.ts` 均保留原有导出转发。

## 0.3.5 — 2026-12-30
- 优化：V5.1 模板（`5.1.1`，标准版与分组版）`检定建议表`（`sheet_check_suggestions`）第 3 条改为「亲密试探」、第 4 条改为「推进性行为」，并同步更新 `initNode` / `updateNode` 说明与 SQL 示例。
- 联动：已同步 `docs/色色灵感数据库模板V5.1*.json`、`tests/shujuku-adapter.test.mjs`、版本号 4 处、`CHANGELOG.md`、`source-overrides.sha256.json` 及 `dist/`。
- 兼容：无结构变更；旧对话执行一次「数据库模板修复」即可同步新提示词。

## 0.3.4 — 2026-12-30
- 修复：`data-manager.ts` 的 `RENDER_SIGNATURE_TABLES` 补齐 `重要角色表`/`人物关系表`/`任务表`/`纪要表`，且 `buildTableDataSignature()` 改为通过 `getSheetByName()` 按别名解析并去重，避免 V5.1 表格数据变更时脏检查漏刷新状态栏与徽章。
- 修复：`html-builder.ts` `getCharProfile()` 的 `fallbackStatus` 同步兼容 `恋爱对象表` 与 `重要角色表`（含 `一句话介绍` 回退），确保非酒馆主题在角色未写入 `在场角色表` 时仍正常显示基础动态。
- 优化：`memo-goals.ts` `buildMemoRecord()` 针对 V5.1 备忘录结构补齐 `'重要程度': '普通'`，并将 `'当前状态'` 设为 `'进行中'` 以匹配状态语义高亮。
- 联动：已同步 `core/data-manager.ts`、`renderers/html-builder.ts`、`core/memo-goals.ts`、`tests/ui-and-chronicle-fixes.test.mjs`、版本号 4 处、`CHANGELOG.md`、`source-overrides.sha256.json` 及 `dist/`。
- 兼容：无结构变更。

## 0.3.3 — 2026-12-30
- 修复：`tavern-statusbar.ts` 新增 `formatGenderAge` 双口径格式化，在 V5.1 独立列 `性别` + `生日` 下自动推算并显示 `男/17`、`女/17`（同时兼容 V4.3 合并列 `性别/年龄`）。
- 修复：`db-schema-map.ts` 静态兜底映射同步对齐 V5.1 物理表名与列名（`protagonist_info`/`inventory`/`memo`/`romance_targets`/`important_non_romance`/`protagonist_skills`）。
- 测试：在 `tests/ui-and-chronicle-fixes.test.mjs` 新增完整 V5.1 填充数据的端到端 JSDOM 回归测试（验证性别/年龄推算、纪要缓存回退、备忘删除按钮、日记详情 `AM0001`、物品/任务/角色中枢/生理面板渲染及零 `console.error`）。
- 联动：已同步 `renderers/tavern-statusbar.ts`、`core/db-schema-map.ts`、`tests/ui-and-chronicle-fixes.test.mjs`、版本号 4 处、`CHANGELOG.md`、`source-overrides.sha256.json` 及 `dist/`。
- 兼容：无结构变更。

## 0.3.2 — 2026-12-30
- 优化：数据库模板精简升级为 **V5.1**（`5.1.0`，标准版与分组版，共 **15 张表**），移除冗余的 `装扮表` 与 `关系网络表`，保留 `才艺技能表` 及全部 14 张前端强联动核心表。
- 修复：全面审查并重写全部 15 张表填表提示词与 SQL 示例以严格适配 `AlbusKen/shujuku` SQLite 插件——修复 `map_elements` 错误列名 `interaction_options` → `interact_options`、修复 `memo` 错误列名 `due_time` → `record_time`/`appointed_time`、修复 `chronicle` 多余列 `day_count`、修复 `romance_targets`/`important_non_romance`/`protagonist_info` 残留旧列（`age`/`current_thought`/`past_experience`/`relation_text`）、补齐 `global_state` 11 列 SQL 示例，并将全部 SQL 字符串字面量统一为 SQLite 标准单引号。
- 联动：已同步 `docs/色色灵感数据库模板V5.1*.json`、`core/constants.ts`、`core/db-standard-template.ts`、`scripts/build.mjs`、`core/table-manager.ts`、`panels/config-panel-tables.ts`、`tests/shujuku-adapter.test.mjs`、`tests/map-optimizations.test.mjs`、`tests/smart-theme.test.mjs`、版本号 4 处、`README.md`、`source-overrides.sha256.json` 及 `dist/`。
- 兼容：保留旧版 V5.0/V4.3/V3.3.4 别名映射；旧对话执行「数据库模板修复」即可升级至 V5.1。

## 0.3.1 — 2026-12-30
- 修复：`shujuku-adapter.ts` 补充 V5.0 `世界地图点` 列名别名（`地点描述` ↔ `环境描述`、`地点现状` ↔ `解锁阶段`），确保地图生图能完整读取地点环境上下文。
- 修复：`map-system.ts` 的 `gatherCharacters` 改为同时扫描 `恋爱对象表` 与 `重要角色表`（按 sheet 引用去重兼容 V4.3 单表存档），避免漏判恋爱对象的在场/离场状态。
- 联动：已同步 `core/shujuku-adapter.ts`、`core/map-system.ts`、`tests/shujuku-adapter.test.mjs`、`tests/map-optimizations.test.mjs`、版本号 4 处、`CHANGELOG.md`、`source-overrides.sha256.json` 及 `dist/`。
- 兼容：无结构变更，保留 V5.0 全部 17 张表。

## 0.3.0 — 2026-12-30
- 修复：酒馆原生主题（`tavern`）手机端角色立绘改为左侧竖向/方形完整显示（`88×112`），全主题 `.portrait-box img` 增加 `object-position: top center` 优先保留头部构图。
- 修复：`data-manager.ts` 的 `queryLogicalTableRows` / `queryLogicalTablePage` 新增 `getSheetByName` 内存缓存回退，解决 `纪要`（剧情回顾）在 `queryTableRows` 不可用、异常或表/列名映射差异时长期空白的问题。
- 修复：补全 `tavern` 与 `bridge` 主题下 `.item-discard-btn`（备忘录删除按钮等）的完整主题化危险态样式，并统一 `showMemoDetail` 删除按钮类名。
- 优化：移除 8 套主题状态栏上杂乱的「往事」按钮入口，统一收敛为「日记」单功能记录；角色中枢入口同步改为「角色日记 / 翻阅全部日记」，日记列表/详情新增展示 V5.0 的 `事件类型`、`影响判断`、`关联AM码` 列并兼容 V4.x 旧存档。
- 修复：生理面板胎内监测舞台（`.ub-intimate-unified-stage`）重构桌面端与手机端响应式定位，小腹图、子宫截面图、游动围卵子图与淫纹徽章在手机端合理重叠排布，不再被裁切。
- 破坏性更新：数据库模板完全重置为 **V5.0**（标准版与分组版，共 17 张表）：以 `恋爱特化表v7.3.json` 为基底，缝合 `SQL_v4.4.json` 与 `色色灵感数据库模板V3.3.4.json` / 插件核心监测列，保留地点正向命名规则与禁括号 `CHECK` 约束；同步更新 `constants.ts`、`db-standard-template.ts`、`scripts/build.mjs`、`shujuku-adapter.ts`、`table-manager.ts`、`config-panel-tables.ts`、`db-template-repair.ts` 及双表角色读取逻辑。
- 联动：已同步前端渲染与 8 套主题、设置表格标签页、模板修复与别名映射、版本号 4 处、README、CHANGELOG、测试与构建产物 `dist/`。
- 兼容：保留 V4.3 / V3.3.4 表名与列名别名兼容及日记表向后回退；旧对话升级至 V5.0 模板时建议通过「设置 → 表格 → 数据库模板修复」迁移（或先备份存档）。

## 0.2.4 — 2026-12-30
- 优化：`map-tree-store.ts` 的 `normalizeLocationPath` 安全兼容中点 `·`/`・` 分隔层级（自动保护“圣·米歇尔山”“圣·彼得堡”等单字前/后缀专名）。
- 优化：V4.3 模板（标准版与分组版）及地图层级树注入文案中的地点规则全面改为正向引导与示例，移除负面“禁止/严禁/勿用/不要”条目；底层 DDL 禁括号 `CHECK` 约束继续保留兜底。
- 联动：已同步 `core/map-tree-store.ts`、`docs/色色灵感数据库模板V4.3.json`、`docs/色色灵感数据库模板V4.3-分组版.json`、`core/map-worldbook-inject.ts`、`core/map-overview-sync.ts`、`tests/shujuku-adapter.test.mjs`、`tests/map-optimizations.test.mjs`、版本号 4 处、`source-overrides.sha256.json` 及 `dist/`。
- 兼容：无结构变更；旧对话执行一次「数据库模板修复」即可同步新提示词。

## 0.2.3 — 2026-12-30
- 修复：`map-system.ts` `gatherCharacters` 显式跳过「离场」重要角色，避免已离场但地点未改的角色被画进当前地图。
- 修复：`map-system.ts` `gatherMapElementsContext` 改为规范化完整路径或单段叶节点精确匹配，避免子店铺元素串入父级地图。
- 修复：`map-panel.ts` 首次打开与重置时通过 `resolveMapLocation` 解析别名/软锁定节点 ID，避免面包屑与历史栈压入无效幽灵节点。
- 优化：`map-tree-store.ts` 统一 `SEP_RE` 层级分隔符（支持 `/`/`／`/`>`/`＞`/`→`）；`map-location-decision.ts` 按候选类型条件显示操作按钮；V4.3 模板（标准版与分组版）为 `protagonist_info`、`important_npc`、`map_elements` 的 `location_name` 同步补齐禁括号 `CHECK` 约束。
- 联动：已同步 `core/map-tree-store.ts`、`core/map-system.ts`、`core/map-location-decision.ts`、`renderers/map-panel.ts`、`docs/色色灵感数据库模板V4.3*.json`、`tests/map-optimizations.test.mjs`、`tests/shujuku-adapter.test.mjs`、版本号 4 处、`source-overrides.sha256.json` 及 `dist/`。
- 兼容：旧存档执行「数据库模板修复」时会自动识别 `noParens` 并清洗各表 `location_name` 中的旧括号备注。

## 0.2.2 — 2026-12-30
- 修复：强化 V4.3 数据库模板 `global_state` 与 `world_map_points` 的地点命名规则（补充商场内独立店铺 `-` 子级正反例，禁止括号与微站位备注），在 `updateNode`/`insertNode` 中重申规范，并在 DDL 中新增禁括号 `CHECK(instr(...) = 0 ...)` 硬约束。
- 优化：增强 `db-ddl-check-parser.ts` 与 `db-template-repair.ts`，修复旧存档时自动识别禁括号 CHECK、剥离既有地点括号备注，并对规范化后冲突的 `UNIQUE` 地点行安全去重。
- 联动：已同步 `docs/色色灵感数据库模板V4.3.json`、`docs/色色灵感数据库模板V4.3-分组版.json`、`core/map-worldbook-inject.ts`、`core/map-overview-sync.ts`、`core/db-ddl-check-parser.ts`、`core/db-template-repair.ts`、`tests/shujuku-adapter.test.mjs`、`package.json`、`package-lock.json`、`manifest.json`、`README.md` 及构建产物 `dist/`。
- 兼容：旧对话需执行一次「数据库模板修复」以同步新提示词与禁括号 `CHECK` 约束；修复过程会自动清洗旧括号地点并跳过规范化后的重复 `UNIQUE` 行，避免 SQLite 约束报错。
