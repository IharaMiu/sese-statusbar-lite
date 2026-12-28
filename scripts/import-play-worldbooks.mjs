// 只解析世界书数据；不执行条目里的指令，不导入自动选择器。
import { readdir, readFile, writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { createHash } from 'node:crypto';
const directory = process.argv[2];
if (!directory) throw new Error('用法：node scripts/import-play-worldbooks.mjs 世界书文件夹');
// 对本批材料逐项检查后的排除清单：未成年暗示、年龄不明确的校园情境或婴儿卷入色情场景。
const excluded = {
  '01': ['1', '18', '37', '47', '65'], '02': ['6'],
  '04': ['2', '36', '52', '69', '70', '80', '90', '93', '96'],
  '05': ['12'], '06': ['4', '5'], '08': ['5'], '10': ['9'],
  '12': ['4', '6'], '14': ['1'],
  '17': ['1', '2', '3', '4', '7', '11', '12', '17'],
  '19': ['45', '69'], '25': ['73'],
};
const plays = [], categories = [], sources = [], omissions = [], duplicates = [];
const byName = new Map(); let sourceEntries = 0, selectors = 0;
const files = (await readdir(directory)).filter(f => /^\d{2}.*\.json$/.test(f)).sort();
if (files.length !== 25) throw new Error('需要人工检查：预期25份世界书');
for (const file of files) {
  const bytes = await readFile(path.join(directory, file));
  const book = JSON.parse(bytes);
  const group = file.slice(0, 2);
  const category = file.replace(/^\d{2}_/, '').replace(/\.json$/, '').replace(/\s*\(1\)$/, '').replace(/^瑟瑟[—\s]*/, '').trim().replace(/\s+/g, ' · ');
  categories.push(category);
  sources.push({ file, sha256: createHash('sha256').update(bytes).digest('hex') });
  for (const [id, entry] of Object.entries(book.entries)) {
    sourceEntries++;
    const content = String(entry.content || '');
    const name = (content.match(/^\s*<([^<>\r\n]+)>/)?.[1] || entry.comment || '').trim();
    if (id === 'sel' || /自动选择器/.test(name)) { selectors++; continue; }
    if (excluded[group]?.includes(id)) { omissions.push({ file, id }); continue; }
    if (!name || !content.trim()) throw new Error(`${file}:${id} 缺少名称或正文`);
    const source = { file, id };
    const existing = byName.get(name);
    if (existing) {
      existing.sources.push(source); duplicates.push(source); continue;
    }
    const play = { name, category, content, sources: [source] };
    byName.set(name, play); plays.push(play);
  }
}
const data = { categories, plays, sources, receipt: { sourceEntries, selectors, excluded: omissions, duplicateEntries: duplicates } };
await mkdir(new URL('../src/plays/', import.meta.url), { recursive: true });
await writeFile(new URL('../src/plays/worldbook-plays.json', import.meta.url), JSON.stringify(data, null, 2) + '\n');
console.log(JSON.stringify({ sourceEntries, selectors, excluded: omissions.length, duplicates: duplicates.length, imported: plays.length, categories: categories.length }));
