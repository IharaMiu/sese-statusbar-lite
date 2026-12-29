# CHANGELOG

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
