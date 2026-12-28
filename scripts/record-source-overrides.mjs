// 记录相对于原版基线（source-files.sha256.json）的源码改动与有意删减清单。
import { readFile, writeFile, access } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const receipt = JSON.parse(await readFile(path.join(root, 'source-files.sha256.json'), 'utf8'));

const SPECIFIC_REASONS = {
  'src/unified-statusbar/renderers/play-selector-popup.ts': '玩法管理页从统一分类表读取新增分组、统计与隐藏恢复',
  'src/unified-statusbar/core/play-library.ts': '合并世界书玩法底库及25个来源分类，保留自定义、收藏和隐藏',
  'src/unified-statusbar/core/play-worldbook.ts': '玩法选择与按选投影共用同一份合并数据，未选条目不注入',
  'src/unified-statusbar/index.ts': '移除6个精简子系统与台账接管，接入TauriTavern存储、shujuku单一代理、CoC7检定与酒馆原生主题外置加载',
  'src/unified-statusbar/panels/config-panel.ts': '移除精简子系统配置页，新增CoC7选项栏掷骰模式与酒馆原生主题选项',
  'src/unified-statusbar/core/storage-bootstrap.ts': 'TauriTavern 下优先使用原生 extension.store 并执行首次原子迁移，原版酒馆保持不变',
  'src/unified-statusbar/core/image-storage.ts': 'TauriTavern 下扩展私有图与降级路径走 extension.store Blob，正文插图优先 /api/images/upload',
  'src/unified-statusbar/core/data-manager.ts': '接入 shujuku-adapter 双向别名解析与检定建议表 diceCommand 读取',
  'src/unified-statusbar/core/config-store.ts': '新安装默认酒馆原生主题（tavern）与 CoC7 自动掷骰模式（optionsBarDiceMode）',
  'src/unified-statusbar/core/constants.ts': '新增 tavern 主题定义并升级标准数据库模板至 V4.0',
  'src/unified-statusbar/core/db-standard-template.ts': '切换 V4.0 标准模板并在浏览器构建中按需 fetch 外置 JSON',
  'src/unified-statusbar/core/achievement-catalog.ts': '浏览器构建中按需 fetch 外置成就目录 JSON',
};

const DEFAULT_REASON = '精简6个子系统及台账支持、适配TauriTavern原生存储、升级shujuku V4.0模板与酒馆原生主题重构';

const files = {};
const deleted = [];

for (const [name, baselineSha] of Object.entries(receipt.files)) {
  const abs = path.join(root, name);
  let exists = true;
  try { await access(abs); } catch { exists = false; }
  if (!exists) {
    deleted.push(name);
    continue;
  }
  const actualSha = createHash('sha256').update(await readFile(abs)).digest('hex');
  if (actualSha !== baselineSha) {
    files[name] = {
      sha256: actualSha,
      reason: SPECIFIC_REASONS[name] || DEFAULT_REASON,
    };
  }
}

deleted.sort();

await writeFile(
  path.join(root, 'source-overrides.sha256.json'),
  JSON.stringify({
    feature: 'prune-6-modules-tt-store-shujuku-v4-smart-theme',
    files,
    deleted,
  }, null, 2) + '\n',
);
console.log(`Recorded overrides: ${Object.keys(files).length} modified, ${deleted.length} deleted.`);
