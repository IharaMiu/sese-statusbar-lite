# CHANGELOG

## 0.2.2 — 2026-12-30
- 修复：强化 V4.3 数据库模板 `global_state` 与 `world_map_points` 的地点命名规则（补充商场内独立店铺 `-` 子级正反例，禁止括号与微站位备注），在 `updateNode`/`insertNode` 中重申规范，并在 DDL 中新增禁括号 `CHECK(instr(...) = 0 ...)` 硬约束。
- 优化：增强 `db-ddl-check-parser.ts` 与 `db-template-repair.ts`，修复旧存档时自动识别禁括号 CHECK、剥离既有地点括号备注，并对规范化后冲突的 `UNIQUE` 地点行安全去重。
- 联动：已同步 `docs/色色灵感数据库模板V4.3.json`、`docs/色色灵感数据库模板V4.3-分组版.json`、`core/map-worldbook-inject.ts`、`core/map-overview-sync.ts`、`core/db-ddl-check-parser.ts`、`core/db-template-repair.ts`、`tests/shujuku-adapter.test.mjs`、`package.json`、`package-lock.json`、`manifest.json`、`README.md` 及构建产物 `dist/`。
- 兼容：旧对话需执行一次「数据库模板修复」以同步新提示词与禁括号 `CHECK` 约束；修复过程会自动清洗旧括号地点并跳过规范化后的重复 `UNIQUE` 行，避免 SQLite 约束报错。
