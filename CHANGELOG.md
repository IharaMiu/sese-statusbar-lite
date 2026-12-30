# CHANGELOG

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
