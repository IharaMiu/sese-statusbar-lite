import assert from 'node:assert/strict';
import test from 'node:test';
import { build } from 'esbuild';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

async function loadModule(relPath) {
  const result = await build({
    entryPoints: [path.join(rootDir, relPath)],
    bundle: true,
    platform: 'node',
    format: 'esm',
    write: false,
    logLevel: 'silent',
  });
  const code = result.outputFiles[0].text;
  return import(`data:text/javascript;base64,${Buffer.from(code).toString('base64')}`);
}

const holidays = await loadModule('src/unified-statusbar/core/calendar-holidays.ts');

test('内置 4 套世界观节假日预设完整有效', () => {
  for (const key of ['modern', 'ancient', 'fantasy', 'xianxia']) {
    const list = holidays.HOLIDAY_PRESETS[key];
    assert.ok(Array.isArray(list) && list.length >= 6, `${key} should have >= 6 holidays`);
    for (const h of list) {
      assert.ok(h.name && h.month >= 1 && h.month <= 12 && h.day >= 1 && h.day <= 31);
      assert.ok(h.durationDays >= 1 && h.durationDays <= 30);
    }
  }
});

test('getHolidayCalendarAnnotations 支持单日、多日跨年及一次性年份过滤', () => {
  const items = [
    { id: 'h1', name: '跨年庆典', month: 12, day: 30, durationDays: 4, recurring: true, vibe: '守岁迎新' },
    { id: 'h2', name: '大比盛会', month: 5, day: 10, durationDays: 1, recurring: false, year: 2026, vibe: '五年一度' },
  ];
  const m2026 = holidays.getHolidayCalendarAnnotations(2026, items);
  assert.equal(m2026.get('2026-01-01')?.[0]?.dayIndex, 3, '跨年延续到 2026-01-01 应为第 3 天');
  assert.equal(m2026.get('2026-01-02')?.[0]?.dayIndex, 4, '跨年延续到 2026-01-02 应为第 4 天');
  assert.equal(m2026.get('2026-05-10')?.[0]?.name, '大比盛会');

  const m2027 = holidays.getHolidayCalendarAnnotations(2027, items);
  assert.equal(m2027.get('2027-05-10'), undefined, '非循环节日不应在 2027 年出现');
});

test('buildTodayHolidayLine 与 buildUpcomingHolidaysLine 正确输出今日与临近预告', () => {
  const items = [
    { id: 'q1', name: '上元灯节', month: 1, day: 15, durationDays: 2, recurring: true, vibe: '张灯结彩放花灯' },
  ];
  assert.match(holidays.buildTodayHolidayLine('2026-01-15', items), /今日节日：【上元灯节】（第1\/2天）——张灯结彩放花灯/);
  assert.match(holidays.buildUpcomingHolidaysLine('2026-01-12', items, 7), /临近节日：距【上元灯节】还有 3 天（01-15，张灯结彩放花灯）/);
  assert.equal(holidays.buildUpcomingHolidaysLine('2026-01-01', items, 7), '');
});

test('parseHolidayAiJson 容错解析标签/代码块并清洗越界字段', () => {
  const raw = '好的：\n<holidays>\n[{"name":"灵潮祭","month":15,"day":0,"durationDays":99,"vibe":"灵气沸腾"},{"name":"","month":1,"day":1}]\n</holidays>';
  const parsed = holidays.parseHolidayAiJson(raw);
  assert.equal(parsed.length, 1);
  assert.equal(parsed[0].name, '灵潮祭');
  assert.equal(parsed[0].month, 12);
  assert.equal(parsed[0].day, 1);
  assert.equal(parsed[0].durationDays, 30);
  assert.equal(parsed[0].recurring, true);

  const fenced = '```json\n[{"name":"星辉夜","month":7,"day":7,"vibe":"星光璀璨"}]\n```';
  const parsed2 = holidays.parseHolidayAiJson(fenced);
  assert.equal(parsed2.length, 1);
  assert.equal(parsed2[0].name, '星辉夜');
});
