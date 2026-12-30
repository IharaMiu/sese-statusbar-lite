import assert from 'node:assert/strict';
import { readFile, stat, readdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { build } from 'esbuild';
import { createHash } from 'node:crypto';

const root = fileURLToPath(new URL('../', import.meta.url));
const readJson = async name => JSON.parse(await readFile(path.join(root, name), 'utf8'));
const manifest = await readJson('manifest.json');
const pkg = await readJson('package.json');
assert.equal(manifest.version, pkg.version);
assert.equal(new URL(manifest.homePage).hostname, 'github.com');
assert.equal(new URL(manifest.homePage).pathname.split('/').filter(Boolean).at(-1), pkg.name);
assert.equal(manifest.js, 'index.js');
assert.match(manifest.version, /^\d+\.\d+\.\d+(?:-[\w.-]+)?$/);
for (const name of ['index.js', 'runtime/extension.js', 'runtime/config.js', 'dist/index.js', 'SOURCE_NOTICE.md', 'README.md']) {
  assert((await stat(path.join(root, name))).isFile(), `${name} 缺失`);
}
if (pkg.sourceModule === 'unified-statusbar') {
  assert((await readFile(path.join(root, 'dist/statusbar.html'), 'utf8')).includes('id="ac-content"'));
  for (const rel of [
    'dist/data/worldbook-plays.json',
    'dist/data/achievements.json',
    'dist/data/db-template-v4.json',
    'dist/data/db-template-v4-grouped.json',
    'dist/data/intimate-womb-images.json',
    'dist/themes/ancient.css',
    'dist/themes/flirtatious.css',
    'dist/themes/minimal.css',
    'dist/themes/sweet.css',
    'dist/themes/xianxia.css',
    'dist/themes/bridge.css',
    'dist/themes/ios.css',
  ]) {
    assert((await stat(path.join(root, rel))).isFile(), `外置构建产物缺失：${rel}`);
  }
  const chunkFiles = (await readdir(path.join(root, 'dist/chunks'))).filter(f => f.endsWith('.js'));
  assert(chunkFiles.length > 0, 'dist/chunks/ 缺少懒加载分块产物');
}
// 验证浏览器入口的所有本地静态依赖都能解析；不执行任何酒馆业务代码。
await build({ absWorkingDir: root, entryPoints: ['index.js'], bundle: true, write: false, platform: 'browser', format: 'esm', logLevel: 'silent' });
const dist = await readFile(path.join(root, 'dist/index.js'), 'utf8');
assert(dist.length > 1000, '构建产物为空');
assert(!dist.includes('D:\\酒馆知识库'), '产物包含本机绝对路径');
const receipt = await readJson('source-files.sha256.json');
// 原版指纹保留；明确列出的功能改动与有意删减使用独立回执，不能重写原版指纹来掩盖差异。
const overrides = await readJson('source-overrides.sha256.json').catch(error => {
  if (error.code === 'ENOENT') return { files: {}, deleted: [] };
  throw error;
});
const deletedSet = new Set(Array.isArray(overrides.deleted) ? overrides.deleted : []);
for (const name of deletedSet) {
  assert(Object.hasOwn(receipt.files, name), `删减回执不是原版文件：${name}`);
  let exists = false;
  try { await stat(path.join(root, name)); exists = true; } catch { exists = false; }
  assert.equal(exists, false, `已声明删减的原版文件仍存在于磁盘：${name}`);
}
for (const [name, entry] of Object.entries(overrides.files || {})) {
  assert(Object.hasOwn(receipt.files, name), `改动回执不是原版文件：${name}`);
  assert(!deletedSet.has(name), `文件同时出现在改动与删减回执中：${name}`);
  assert(typeof entry.reason === 'string' && entry.reason.trim(), `改动回执缺少原因：${name}`);
  assert.match(entry.sha256, /^[a-f0-9]{64}$/);
  assert.notEqual(entry.sha256, receipt.files[name], `无需列出的源码改动：${name}`);
}
for (const [name, expected] of Object.entries(receipt.files)) {
  assert(name.startsWith('src/') && !name.includes('..'), '源码校验路径不安全');
  if (deletedSet.has(name)) continue;
  const actual = createHash('sha256').update(await readFile(path.join(root, name))).digest('hex');
  assert.equal(actual, overrides.files?.[name]?.sha256 || expected, `源码与原版/改动回执不符：${name}`);
}
console.log(`${pkg.name}: 清单、入口依赖、构建产物检查通过（不代表真机验收）。`);
