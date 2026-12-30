# 瑟瑟灵感状态栏 (`sese-statusbar-lite`)

<p align="center">
  <strong>面向 SillyTavern 与 TauriTavern 的轻量一体化 RPG 状态栏与交互工作台扩展</strong>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/version-0.4.0-blue" alt="Version">
  <img src="https://img.shields.io/badge/license-GPL--3.0--or--later-green" alt="License">
  <img src="https://img.shields.io/badge/SillyTavern-%3E%3D1.13.0-orange" alt="SillyTavern">
  <img src="https://img.shields.io/badge/TauriTavern-%3E%3D2.4.0-purple" alt="TauriTavern">
  <img src="https://img.shields.io/badge/bundle-0.51%20MB-informational" alt="Bundle Size">
</p>

集 **V5.1 15 表统一数据库**、**CoC7 `1d100` 检定选项栏**、**零串档动静分离注入**、**8 套视觉主题**、**原生生理/孕程/淫纹/era 开发引擎**、**多世界观日历与交互式地图**、**人物关系网**、**视觉档案与立绘/插图/衣柜** 于一体的原生酒馆扩展。开箱即用，同时兼容原版网页 **SillyTavern** 与桌面/移动端 **TauriTavern**。

---

## ✨ 核心亮点

- **跨对话零串档 · 动静分离注入**：高频常驻状态走 SillyTavern 原生 `setExtensionPrompt` 内存槽，绿灯关键词层走 `chatKey` 追踪 + `GENERATION_AFTER_COMMANDS` 发送前阻塞守卫，杜绝同一张角色卡切对话/新建对话时的上下文串档。
- **V5.1 15 表统一架构 + CoC7 检定**：以恋爱特化表为基底缝合 `SQL_v4.4` 与 V3.3.4 插件核心列（精简移除冗余 `装扮表` 与 `关系网络表`，保留独立 `恋爱对象表`、`恋爱日记表`、`地图元素表` 等 15 张表），完整适配 [`AlbusKen/shujuku`](https://github.com/AlbusKen/shujuku.git) SQL 模式，保留 `{[sql]}` 动态宏与双向表名/列名别名映射；选项栏原生支持 CoC7 `1d100` 三档掷骰模式。
- **零额外 API 生理与私密开发引擎（路线 B）**：复用数据库每轮填表结果，零额外 API 调用、零正文尾标、楼层 + 指纹双保险幂等去重；内置 28 天周期、5 日子宫精液池衰减、淫纹加成与五部位双轨开发。
- **8 套精致前端主题 & 酒馆原生联动**：内置默认 `tavern`（酒馆原生 SmartTheme）Bento 主题及古风、修仙、魅惑、甜恋、极简、舰桥、iOS 共 8 套主题，支持原生通知皮肤与昼夜/跟随酒馆配色。
- **TauriTavern 原生适配**：自动探测 `extension.store` 实现原子迁移、大对象自动分块与 `tt-blob://` 私有图片存储，原版 SillyTavern 行为 100% 保持不变。
- **轻量首屏与按需加载**：主包 `2.86 MB`，外置玩法库 / 成就库 / 数据库模板与压缩主题 CSS 按需加载；生理面板、日历与地图大段样式仅在首次开窗时惰性注入，AI 流式输出期零无谓开销。

---

## 🧭 功能全景

### 1. 8 套前端主题与视觉定制

| 主题 ID | 名称 | 风格特点 |
| :--- | :--- | :--- |
| `tavern` | **酒馆原生**（默认） | Bento 卡片布局，实时联动宿主 `--SmartTheme*` 变量，与酒馆外观浑然一体 |
| `ancient` | 古风 | 素绢朱印纸韵风格 |
| `xianxia` | 修仙 | 月白青玉清雅风格 |
| `flirtatious` | 魅惑 | 暗夜霓虹暧昧氛围 |
| `sweet` | 甜恋 | 柔和糖果恋爱风 |
| `minimal` | 萦绕 | 极简情报档案风（独立日间/夜间切换） |
| `bridge` | 舰桥 | 科幻战术终端风格 |
| `ios` | iOS | 现代毛玻璃卡片交互 |

- 通知系统同步支持 `tavern` 原生皮肤。
- 弹窗配色支持「跟随插件」与「跟随酒馆」双模式，并彻底隔离宿主 `body.dark-mode` 类名污染，浅色主题下弹窗不串色。

---

### 2. V4.1 13 表统一数据库与 CoC7 检定

内置 **V4.1 13 表精简统一模板**（`dist/data/db-template-v4.json`），全面兼容 [`AlbusKen/shujuku`](https://github.com/AlbusKen/shujuku.git) SQL 模式与旧版 V3.3.4 / V4.0 表名和列名别名：

| 表名 | 物理表名 | 用途说明 |
| :--- | :--- | :--- |
| 全局数据表 | `global_state` | 当前地点、时间、天数、聚焦镜头与日/色双轨门控 |
| 主角信息 | `protagonist_info` | 主角姓名、外貌、实时衣着、属性、状态、资源、生日、身份与监测事件 |
| 重要角色表 | `important_npc` | 统一收拢恋爱对象与重要配角档案、态度（两段格式）、性格偏移、里程碑与离场去向 |
| 在场角色表 | `present_characters` | 在场 NPC 实时动态、装束 7 项、生理 5 项与路线 B `monitor_events` |
| 人物关系表 | `character_relations` | 成对人物关系（含主角关系行），支持世界书 `A×B` 与触发注入 |
| 备忘录表 | `memo` | 秘密线索、阶段节点、大事件、多子项成果、约定承诺与 `角色日记类` 六大分类 |
| 纪要表 | `chronicle` | 轮次剧情纪要、概览、重要对话与 `AM0001` 递增索引 |
| 检定建议表 | `check_suggestions` | 固定 1–5 行行动建议与 CoC7 DSL 命令（内置 `{[sql]}` 动态角色属性清单） |
| 重要物品表 | `inventory` | 物品持有、数量、品质、归属与装备状态 |
| 技能表 | `protagonist_skills` | 主角已习得技能与阶段效果 |
| 任务表 | `quests` | 主线 / 支线 / 日常任务进度与状态 |
| 势力表 | `factions` | 世界观势力描述、领袖、关系与驻地 |
| 地点表 | `world_map_points` | 重要地点描述、所属区域与现状 |

- **CoC7 检定选项栏**：自动解析角色基础/特有属性，支持 **自动掷骰 / 附带命令 / 仅文本** 三档模式。
- **数据库总览面板**：支持搜索高亮、排序、行/单元格锁定、人物迁移与纪要合并；长表预览卡自动收敛为最多 6 个非标题字段（搜索命中优先），避免长条目裁切并点击直达完整详情编辑。

---

### 3. 原生生理 · 孕程 · 淫纹 · era 私密开发引擎（路线 B）

无需额外 API，也无需在正文尾部输出状态标签——引擎自动读取 `shujuku` 每轮填表中的 `本轮监测事件 (monitor_events)`，按 `楼层:FNV-1a指纹` 幂等去重并随聊天楼层精准回滚：

- **生理与孕程系统**：28 天周期推演、5 日子宫精液池衰减曲线、显式毫升数（`ml`）记录、宫腔排出与排出顺序（`排出顺序=先排出`）、紧急避孕药真实服药判定、多男方生物学父亲加权与知情隔离、分娩/暂离/中止结局。
- **淫纹与双轨开发**：4 款淫纹样式（开花 / 堕落 / 圣翼 / 隶属）`Lv.0–5` 加成；`M / B / C / V / A` 五部位双轨开发、宫口开发、精液中毒与初体验铭牌。
- **边界与保护**：按对象隔离 7 键合意边界、肉体印记覆写提示与 Anti-Godmod 主角保护。
- **词表与手动改档**：完整支持 v2.14.0 词表（`口部清洁/清洁`、`阴道续/后庭续`、`宫腔排出=少量/大量/排空`、`排出顺序=先排出`）；面板支持直接手动改档、跨聊天开发档案模板库导入/导出，以及**当前正文注入预览（`setExtensionPrompt`）**。
- **落盘优化**：面板连续点击自动 250ms 防抖合并落盘与投影，关窗或切卡时立即 flush。

---

### 4. 跨对话零串档 · 动静分离注入架构

为彻底解决同一张角色卡新建/切换对话时动态条目相互污染的问题，扩展将提示词拆分为两层管理：

1. **高频常驻动态层（蓝灯 → `setExtensionPrompt` 内存槽）**
   - `ubs_intimate_monitor`：当前在场女性/可孕角色生理体感与六维 era 引导。
   - `ubs_calendar_today`：今日日期、天气、角色生日、今日节假日与今日事件。
   - `ubs_calendar_future`：临近 7 天节假日预告与未来事件。
   - 带 `(value, position, depth)` 签名去重，切聊或无数据时瞬间置空 `""`；升级后首次刷新自动回收主世界书中遗留的旧静态条目（`UBS-生理孕程与私密开发`、`UBS-日历-*`）。
2. **关键词扫描触发层（绿灯 → 角色卡主世界书）**
   - 保留人物关系（`A×B` `and_any` 与触发）、地图节点、衣柜、视觉档案、世界演化等绿灯条目以利用酒馆原生扫描。
   - 维护 `lastProjectedChatKey`，配合 `STATUSBAR_STORAGE_READY_EVENT` 即时重刷与 `GENERATION_AFTER_COMMANDS` 发送前异步阻塞守卫，确保刚切对话立刻发送也不会携带旧对话残留。

---

### 5. 多世界观日历、地图、关系网与世界演化

- **多世界观日历与节假日**：内置 **现代都市 / 中式古风 / 西幻奇幻 / 玄幻修仙** 4 套预设包，支持 AI 一键定制本世界年历、手动增删改、跨年/一次性节日展开与角色生日提醒；纯算术 `getDaysInMonth` 兼容 0–99 架空短年份与远未来纪年。
- **交互式地图**：节点缩放拖拽、重叠角色自动散开、多风格场景生图与地图世界书概览注入。
- **人物关系网**：保留并展示含主角的成对关系行，缺前缀时支持从自然语言态度/简介自动推断关系标签；世界书投影同步注入「相互看法 / 起因备注 / 关系状态」。
- **世界演化窗口 / 大调查 / 大采访 / 成就系统**：大调查与大采访支持五主题档案卡片及独立 **HTML / PNG** 离线导出（导出阶段自动将 `tt-blob://` 图片内联为 `data:` URL）。

---

### 6. 视觉档案、立绘、衣柜与玩法库

- **独立视觉档案**：按楼层精准回滚人物外观与穿搭快照，支持 AI 分析建议与世界书按名触发。
- **立绘与正文自动插图**：支持 NovelAI / OpenAI 兼容 / ComfyUI；自动联动淫纹与显怀动态标签；全屏三槽滑动灯箱与楼层重新生成按钮。
- **衣柜与仓库总览图**：多角色穿搭管理、预设切换、仓库分组及静物陈列总览图生成。
- **瑟瑟玩法大全**：内置 **693 条**（25 个来源分类）玩法库，支持分类隐藏/恢复、收藏与消息接收后自动清空；仅在开启玩法功能时于浏览器空闲期预热。

---

## 📦 安装与快速开始

### 前置依赖
1. **SillyTavern `>= 1.13.0`** 或 **TauriTavern `>= 2.4.0`**
2. **[酒馆助手 (JS-Slash-Runner)](https://gitlab.com/novi028/JS-Slash-Runner)**
3. **数据库插件**（推荐 **[AlbusKen/shujuku](https://github.com/AlbusKen/shujuku.git)** 并启用 SQL 模式）

### 安装步骤
1. 在酒馆「**扩展 → 安装扩展**」中输入本仓库地址完成安装，刷新页面。
   > 若此前安装过同名旧脚本或旧版本扩展，请先停用以免重复注入。
2. 进入任意角色聊天，点击状态栏右上角 **⚙** 配置 API 预设与功能开关。
3. **导入数据库模板**：
   - **新开存档**：导入内置 **V4.1 13 表精简统一模板**（`dist/data/db-template-v4.json`）。
   - **已有存档**：通过「设置 → 表格 → 数据库模板修复」无损升级。

---

## 📱 TauriTavern 原生适配

扩展在运行时自动探测 `window.__TAURITAVERN__?.api?.extension?.store`：

- **首次原子迁移**：自动将 `localStorage` 与旧文件数据迁移至原生扩展存储，校验写回成功后才清理旧键，失败自动保留等待下次重试。
- **大对象分块与 Blob 图库**：超过 180 KB 的对象自动分块持久化；私有图片（立绘 / 衣柜 / 地图场景）优先写入原生 Blob（`tt-blob://`）并由安全属性 helper 渲染。
- **低开销观察器与内存回收**：`tt-blob://` 观察器仅在 TauriTavern 环境下挂载，且自动跳过聊天流文本突变；内置 120 张 LRU `ObjectURL` 上限，删除图片与淘汰缓存时同步 `revokeObjectURL`。
- **零侵入兼容**：在原版网页 SillyTavern 中自动回退到原生路径，行为 100% 不变。

---

## 🛠️ 本地开发与构建

环境要求：**Node.js `>= 22.12.0`**

```bash
# 安装开发依赖
npm install

# 构建生产产物（dist/index.js、压缩后的 dist/themes/*.css 与外置 dist/data/*）
npm run build

# 运行单元测试（node:test）
npm test

# 更新源码改动校验回执（修改 src/ 后执行）
node scripts/record-source-overrides.mjs

# 发布前完整性检查（清单、依赖、产物与校验回执）
npm run check
```

### 目录结构速览

```text
.
├── manifest.json                 # SillyTavern 扩展清单
├── index.js                      # 扩展加载入口
├── dist/                         # 构建产物（可直接使用）
│   ├── index.js                  # 主包（2.86 MB，含首屏核心与默认 tavern 主题）
│   ├── statusbar.html            # 状态栏 HTML 模板
│   ├── themes/*.css              # 7 套外置压缩主题样式（按需加载）
│   └── data/*.json               # 外置玩法库、成就库、V4.1 模板与宫腔图配置
├── scripts/                      # 构建、校验与回执脚本
├── src/
│   ├── unified-statusbar/        # 核心业务、引擎、渲染器、样式与 V4.1 模板
│   ├── visual/                   # 独立视觉档案模块
│   └── plays/                    # 瑟瑟玩法大全数据
└── tests/                        # 自动化单元测试（76 项）
```

---

## 📄 开源协议与致谢

本项目基于 **[GNU General Public License v3.0 or later (GPL-3.0-or-later)](LICENSE)** 开源。

原始源码来源、版权归属及精简重构审计说明请参阅 **[SOURCE_NOTICE.md](SOURCE_NOTICE.md)**。
