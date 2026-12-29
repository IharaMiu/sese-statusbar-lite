# AGENTS.md — 项目协作规范（sese-statusbar-lite）

面向 SillyTavern / TauriTavern 的状态栏扩展。本文件约束所有 AI Agent 与协作者的改动流程。
核心原则：**任何功能改动都必须做「联动检查」并「升级版本号」，缺一不可。**

## 1. 常用命令

| 命令 | 作用 |
| :--- | :--- |
| `npm run build` | 构建，生成 `dist/`（含 `dist/data/*.json`、`dist/themes/*.css`） |
| `npm test` | 运行 `tests/*.test.mjs` |
| `npm run check` | 发布检查（版本一致性、构建产物完整性） |

提交前必须依次通过：`npm run build` → `npm test` → `npm run check`。

## 2. 目录速览

- `src/unified-statusbar/`：主体（`core/` 逻辑、`panels/` 设置面板、`renderers/` 前端弹窗与渲染、`styles/` 主题样式、`docs/` 内置模板 JSON）
- `src/plays/`：世界书玩法数据
- `src/visual/`：视觉档案
- `dist/`：构建产物（不要手改，由 build 生成）
- `runtime/`、`index.js`、`manifest.json`：扩展入口与加载
- `tests/`、`scripts/`：测试与构建/检查脚本

## 3. 联动检查（强制）

每次功能改动前，先梳理「该功能被哪些地方引用/展示/配置」；改完后逐项核对，**不允许只改一处**。
在最终回复中必须列出：已检查的联动点、已同步修改的文件、确认无需修改的项及理由。

### 3.1 检查三个层面

1. **前端**：状态栏界面、弹窗、渲染器（`renderers/`）、主题样式（`styles/`，8 套主题均需考虑：tavern/ancient/xianxia/flirtatious/sweet/minimal/bridge/ios）、浮窗与通知。
2. **设置**：配置面板（`panels/config-panel.ts`、`config-panel-tables.ts`、`config-panel-tabs/*`、`storage-migration-panel.ts`）中对应的选项、默认值、说明文案、导入导出、重置逻辑。
3. **其他功能**：数据层与关联模块，如数据库模板、表名/列名别名映射、导入兼容、模板修复、存档导出、成就、世界书注入、日历/地图/人物关系、TauriTavern 存储迁移等。

### 3.2 常见联动清单（改左边必查右边）

| 改动内容 | 必须同步检查 |
| :--- | :--- |
| 数据库模板（表/列/规则） | `docs/色色灵感数据库模板V4.3*.json`（含分组版）、`core/db-standard-template.ts`、`core/db-schema-map.ts`、`core/db-import-compat.ts`、`core/db-template-repair.ts`、`renderers/db-template-repair-popup.ts`、`panels/config-panel-tables.ts`（设置里的表格）、`dist/data/db-template-v4*.json`、检定建议表 `{[sql]}` 宏、总览面板、相关测试（如 `shujuku-adapter.test.mjs`） |
| 表格列增删/改名 | 模板、别名映射、设置中的表格列与表头、前端各渲染器读取该列处、导出/迁移、旧版本兼容别名 |
| 主题/样式 | 8 套主题 + `bridge`/`ios` 等独立样式、弹窗跟随插件/酒馆配色两种模式、深浅色 |
| 设置项（新增/改名/改默认值） | 配置读取处、默认配置、设置面板 UI、导入导出/迁移、README 说明 |
| 玩法/成就数据 | `src/plays/*`、成就目录与引擎、玩法管理弹窗、`dist/data/*.json`、对应测试 |
| 视觉档案/立绘/插图/衣柜 | `src/visual/*`、`wardrobe-orchestration.ts`、对应设置标签页、`visual-archive.test.mjs` |
| 亲密/生理/孕程引擎 | `core/intimate-engine/*`、`renderers/intimate-panel.ts`、`styles/intimate-panel.ts`、模板中的相关列、设置项 |
| 存储/迁移 | 普通 SillyTavern 与 TauriTavern（`tt-*`）两条路径、`storage-migration-panel.ts` |

> 示例：修改了表格模板，但设置中的表格没有同步 —— 这属于**违规遗漏**。

### 3.3 如何查找引用

- 改动前用 `rg` 搜索表名、列名、设置键名、函数名、CSS 类名，确认所有引用点。
- 重命名/删除时，保留旧名别名兼容（参见 `db-schema-map.ts`、`db-import-compat.ts`），并检查旧存档。
- 改了 `src/` 下被构建复制的 JSON，需重新 `npm run build`，确保 `dist/data/` 同步。

## 4. 版本号规则（强制）

**每一次功能改动（含修复、优化、样式、数据模板变更）都必须调整版本号。** 遵循 SemVer，当前为预发布格式 `X.Y.Z-alpha.N`：

| 改动类型 | 升级方式 |
| :--- | :--- |
| 小修复 / 小优化 / 模板微调 / 样式调整 | 递增预发布号：`0.2.0-alpha.4` → `0.2.0-alpha.5` |
| 新功能 / 较大改动 | 递增次版本并重置预发布号：`0.2.0-alpha.N` → `0.3.0-alpha.1` |
| 不兼容变更（存档/模板结构破坏性修改） | 递增主版本或次版本，并在说明里写明迁移方式 |

### 4.1 必须同步修改的版本位置（保持完全一致）

1. `package.json` → `version`
2. `package-lock.json` → 顶部 `version` 与 `packages[""].version`
3. `manifest.json` → `version`
4. `README.md` → 顶部版本徽章 `version-X.Y.Z--alpha.N-blue`（连字符需写成 `--`）
5. 其他出现旧版本号的地方：先 `rg "旧版本号" --glob "!node_modules"` 确认无遗漏

`npm run check` 会校验 `manifest.json` 与 `package.json` 一致；其余位置需人工核对。

### 4.2 流程

1. 先升版本号，再改代码（或在同一次改动中完成），不得遗漏。
2. 若改动了 `source-files.sha256.json` 所记录基线的源码，按需运行 `node scripts/record-source-overrides.mjs` 更新 `source-overrides.sha256.json`。
3. 重新 `npm run build`，确保 `dist/` 中的版本信息与产物最新。

## 5. 变更日志（CHANGELOG）

- 根目录维护 `CHANGELOG.md`（不存在则创建），**每次升版本都必须新增一条**，新版本在最上方。
- 格式：

```md
## X.Y.Z-alpha.N — YYYY-MM-DD
- 新增/修复/优化：一句话描述
- 联动：已同步的文件/模块（前端 / 设置 / 其他）
- 兼容：是否涉及存档/模板迁移（无则写「无」）
```

## 6. 提交与分支规范

- 提交信息：`类型: 描述 (vX.Y.Z-alpha.N)`，类型取 `feat` / `fix` / `style` / `refactor` / `data` / `docs` / `test` / `chore`。
- 一次提交只做一件事；版本号、CHANGELOG 与对应代码放在**同一个提交**。
- 新功能或大改动使用独立分支（`feat/xxx`、`fix/xxx`），不直接在主分支做实验性改动。
- 未经用户明确要求，不执行 `git push`、`git reset --hard`、强制推送等破坏性操作。

## 7. 测试要求

- 改了功能就补/改对应测试（`tests/*.test.mjs`）；修 bug 先写能复现的用例再修。
- 模板、别名映射、迁移、导入兼容类改动**必须**有回归测试。
- 新增主题或面板需通过 `scripts/check-visual-browser.mjs` / `bundle-smoke.test.mjs` 等已有冒烟检查。
- 不得为了通过测试而删除或弱化断言；如需修改断言，要在回复中说明原因。

## 8. 数据兼容与迁移

- 改动存档、设置、模板结构时，必须提供迁移逻辑，并兼容旧存档与旧模板（保留旧表名/列名别名）。
- 新增设置项必须有默认值，缺省时行为与旧版一致。
- 破坏性变更需在 CHANGELOG 写明迁移方式与回滚办法，并升级次版本或主版本。
- 迁移要幂等（重复执行结果一致），并且失败时不得丢失原数据。

## 9. 双端兼容（SillyTavern / TauriTavern）

- 每项改动都要考虑网页版 SillyTavern 与 TauriTavern 两种环境，分别确认：
  - 存储：`extension.store`、`tt-blob://` 仅 TauriTavern 可用，网页版必须有回退路径。
  - 桌面与移动端的布局、触控、浮窗拖拽。
- 使用环境专属 API 前先做探测（参见 `core/env.ts`），不得假设其存在。
- 最低版本：SillyTavern ≥ 1.13.0、TauriTavern ≥ 2.4.0（以 `manifest.json` 与 README 为准）。

## 10. 性能与体积红线

- 主包（`dist/index.js`）目前约 2.86 MB，**不得明显增大**；README 徽章体积变化较大时需同步更新。
- 大型静态数据（玩法库、成就、数据库模板、图片数据）放 `dist/data/`，按需加载，不得内联进首屏包。
- 大面板样式惰性注入；AI 流式输出期间不得新增高频同步计算或 DOM 重排。
- 新增依赖需说明理由；优先使用已有工具函数（先查 `core/`），避免重复实现。

## 11. 编码与乱码

- 所有文件统一 **UTF-8**；PowerShell 读写文件时显式指定 `-Encoding utf8`，避免把中文写成乱码。
- 终端显示乱码不一定代表文件损坏，修改前先用编辑器/工具确认真实内容，不要凭乱码输出覆盖文件。
- 修改完成后抽查含中文的文件（`package.json` 的 description、`manifest.json` 的 display_name、README）确认未出现乱码。

## 12. 代码风格

- TypeScript 严格类型，避免 `any`，对外数据（聊天变量、导入 JSON）需做校验。
- CSS 类名使用项目前缀，不污染宿主页面；不覆盖宿主全局样式，不依赖宿主 `body.dark-mode` 等类名。
- 文案、图标、颜色走统一入口（`core/icons.ts`、`styles/`），不要在渲染器里硬编码。
- 保持文件职责单一，新增文件放入对应目录。

## 13. 安全与隐私

- 不写入、不打印、不提交 API Key、Token 等敏感信息。
- 不向外部服务发送用户聊天内容或档案，除非用户已在设置中显式启用。
- 渲染用户/AI 文本前必须转义（使用 `core/html-escape.ts`），防止 XSS。
- 日志不得包含完整聊天正文。

## 14. 文档同步

- 功能、设置项、主题、数据库表有变化时，同步更新：`README.md`、`src/README.md`、`src/unified-statusbar/README.md`，以及 README 中的表格/列表/徽章。
- 设置项的说明文案、README 描述、实际行为三者必须一致。

## 15. 来源合规

- 本项目基于原版拆解，基线记录在 `source-files.sha256.json`；有意改动登记在 `source-overrides.sha256.json`。
- 修改基线内文件后运行 `node scripts/record-source-overrides.mjs`，并确保改动原因清晰。
- 保留 `LICENSE`（GPL-3.0-or-later）与 `SOURCE_NOTICE.md`，引入外部代码/数据需标注来源。

## 16. Agent 行为约束

- 不确定需求时先询问，不擅自扩大范围；不顺手重构无关代码。
- 不手改 `dist/`；不修改、不提交 `node_modules`；不删除用户的模板、存档等数据文件（如根目录上级的 `.json` / `.md` 参考资料）。
- 改动尽量小而聚焦，保留无关的已有修改。
- 最终回复先给结论，再列：改动内容、联动检查结果、新版本号、测试结果；未能运行的检查要如实说明。

## 17. 改动完成清单（提交/回复前逐项勾选）

- [ ] 已识别该功能在 前端 / 设置 / 其他功能 中的全部关联点
- [ ] 前端渲染与全部主题已同步
- [ ] 设置面板（选项、表格、默认值、说明、导入导出）已同步
- [ ] 数据模板、别名映射、导入兼容、修复逻辑已同步
- [ ] 存档/设置迁移与旧版兼容已处理
- [ ] 网页 SillyTavern 与 TauriTavern 两端均已考虑
- [ ] 版本号已升级，且 package.json / package-lock.json / manifest.json / README 徽章一致
- [ ] CHANGELOG 已新增对应条目
- [ ] README 及相关文档已同步
- [ ] 测试已补充/更新，`npm run build`、`npm test`、`npm run check` 全部通过
- [ ] 无乱码、无敏感信息、主包体积无明显增长
- [ ] 最终回复中说明：改了什么、联动检查了哪些、新版本号是多少
