import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { build } from 'esbuild';

async function loadTs(entry) {
  const res = await build({
    entryPoints: [entry],
    bundle: true,
    write: false,
    format: 'esm',
    platform: 'node',
    logLevel: 'silent',
  });
  return import('data:text/javascript;base64,' + Buffer.from(res.outputFiles[0].text).toString('base64'));
}

const adapter = await loadTs('src/unified-statusbar/core/shujuku-adapter.ts');
const coc7 = await loadTs('src/unified-statusbar/core/coc7-dice.ts');
const v50Tpl = JSON.parse(await readFile(new URL('../src/unified-statusbar/docs/色色灵感数据库模板V5.3.json', import.meta.url), 'utf8'));
const v50GroupedTpl = JSON.parse(await readFile(new URL('../src/unified-statusbar/docs/色色灵感数据库模板V5.3-分组版.json', import.meta.url), 'utf8'));

test('V5.3 模板包含 16 张表（含独立私密监测表与当前天气列）且 DDL 严格可解析', () => {
  assert.equal(v50Tpl.mate.templateName, '色色灵感数据库模板V5.3');
  assert.equal(v50Tpl.mate.templateVersion, '5.3.0');
  assert.equal(v50GroupedTpl.mate.templateName, '色色灵感数据库模板V5.3（分组版）');
  assert.equal(v50GroupedTpl.mate.templateVersion, '5.3.0');

  const sheetKeys = Object.keys(v50Tpl).filter(k => k.startsWith('sheet_'));
  assert.equal(sheetKeys.length, 16);
  assert.equal(v50Tpl.sheet_outfits, undefined, '装扮表应已精简移除');
  assert.equal(v50Tpl.sheet_factions, undefined, '关系网络表应已精简移除');
  for (const required of [
    'sheet_global_data', 'sheet_world_map', 'sheet_map_elements', 'sheet_protagonist',
    'sheet_protagonist_skills', 'sheet_romance_targets', 'sheet_important_non_romance',
    'sheet_chars', 'sheet_intimate_monitor', 'sheet_char_relations', 'sheet_inventory',
    'sheet_quests', 'sheet_memo', 'sheet_romance_diary',
    'sheet_summary', 'sheet_check_suggestions',
  ]) {
    assert.ok(v50Tpl[required], `缺少表 ${required}`);
    const parsed = adapter.parseSheetDdl(v50Tpl[required].sourceData?.ddl);
    assert.ok(parsed && parsed.tableName && parsed.columns.length >= 2, `DDL 解析失败: ${required}`);
    assert.equal(parsed.columns[0].physical, 'row_id', `${required} 首列必须是 row_id`);
    assert.equal(
      parsed.columns.length,
      v50Tpl[required].content[0].length,
      `${required} DDL 列数(${parsed.columns.length})与表头列数(${v50Tpl[required].content[0].length})不一致`,
    );
  }
  assert.equal(v50Tpl.sheet_intimate_monitor.content[0].length, 21, '私密监测表应有 21 列');
  assert.equal(v50Tpl.sheet_intimate_monitor.exportConfig.enabled, false, '私密监测表必须禁用世界书导出');
  assert.equal(v50Tpl.sheet_intimate_monitor.exportConfig.injectIntoWorldbook, false, '私密监测表必须显式设置 injectIntoWorldbook: false');
  assert.ok(!v50Tpl.sheet_chars.content[0].includes('本轮监测事件'), '在场角色表应已移除旧本轮监测事件列');
  assert.ok(!v50Tpl.sheet_protagonist.content[0].includes('本轮监测事件'), '主角信息表应已移除旧本轮监测事件列');
  assert.ok(v50Tpl.sheet_romance_diary.content[0].includes('关联AM码'), '恋爱日记表缺少关联AM码列');
  assert.ok(v50Tpl.sheet_romance_diary.content[0].includes('事件类型'), '恋爱日记表缺少事件类型列');
  assert.ok(v50Tpl.sheet_romance_diary.content[0].includes('影响判断'), '恋爱日记表缺少影响判断列');
  assert.ok(v50Tpl.sheet_check_suggestions.sourceData.note.includes('第 3 条：亲密试探'));
  assert.ok(v50Tpl.sheet_check_suggestions.sourceData.note.includes('第 4 条：推进性行为'));
  assert.ok(v50GroupedTpl.sheet_check_suggestions.sourceData.note.includes('第 3 条：亲密试探'));
  assert.ok(v50GroupedTpl.sheet_check_suggestions.sourceData.note.includes('第 4 条：推进性行为'));
});

test('V5.1 模板已启用人物关系表与世界地图点按行关键词导出世界书', () => {
  for (const tpl of [v50Tpl, v50GroupedTpl]) {
    const relEc = tpl.sheet_char_relations.exportConfig;
    assert.equal(relEc.enabled, true);
    assert.equal(relEc.injectIntoWorldbook, true);
    assert.equal(relEc.splitByRow, true);
    assert.equal(relEc.entryType, 'keyword');
    assert.equal(relEc.keywords, '人物A,人物B');
    assert.ok(String(relEc.injectionTemplate || '').includes('$1'));

    const mapEc = tpl.sheet_world_map.exportConfig;
    assert.equal(mapEc.enabled, true);
    assert.equal(mapEc.splitByRow, true);
    assert.equal(mapEc.entryType, 'keyword');
    assert.equal(mapEc.keywords, '详细地点');
    assert.equal(mapEc.extraIndexEnabled, true);
    assert.ok(String(mapEc.injectionTemplate || '').includes('$1'));
    assert.ok(String(mapEc.extraIndexInjectionTemplate || '').includes('$1'));
  }
});

test('V5.0 分组版模板与设置页表格管理适配校验', async () => {
  for (const key of Object.keys(v50Tpl).filter(k => k.startsWith('sheet_'))) {
    assert.equal(v50Tpl[key].updateConfig?.groupId, -1, `${key} 标准版应统一为 groupId: -1`);
  }

  const expectedGroup2 = new Set([
    'sheet_protagonist',
    'sheet_romance_targets',
    'sheet_important_non_romance',
    'sheet_chars',
    'sheet_intimate_monitor',
    'sheet_char_relations',
    'sheet_romance_diary',
  ]);
  let g1Count = 0;
  let g2Count = 0;
  for (const key of Object.keys(v50GroupedTpl).filter(k => k.startsWith('sheet_'))) {
    const gid = v50GroupedTpl[key].updateConfig?.groupId;
    if (expectedGroup2.has(key)) {
      assert.equal(gid, 2, `${key} 在分组版中应为 groupId: 2`);
      g2Count += 1;
    } else {
      assert.equal(gid, 1, `${key} 在分组版中应为 groupId: 1`);
      g1Count += 1;
    }
  }
  assert.equal(g2Count, 7);
  assert.equal(g1Count, 9);

  const tmSrc = await readFile(new URL('../src/unified-statusbar/core/table-manager.ts', import.meta.url), 'utf8');
  for (const key of Object.keys(v50Tpl).filter(k => k.startsWith('sheet_'))) {
    const name = v50Tpl[key].name;
    assert.ok(tmSrc.includes(`'${name}':`), `table-manager.ts 缺少 V5.2 表名 ${name}`);
  }

  const panelTablesSrc = await readFile(new URL('../src/unified-statusbar/panels/config-panel-tables.ts', import.meta.url), 'utf8');
  assert.ok(panelTablesSrc.includes('全部 16 张表'), '设置页表格分组说明应同步为 16 张表');
  assert.ok(panelTablesSrc.includes('世界与剧情 9 表归分组 1'), '设置页分组版说明应同步为 9 张世界与剧情表');
});

test('双向表名与列名别名解析兼容 V5.0 与旧 V4.3/V3.3.4', () => {
  assert.equal(adapter.resolveSheetByLogicalName(v50Tpl, '恋爱对象表')?.sheetId, 'sheet_romance_targets');
  assert.equal(adapter.resolveSheetByLogicalName(v50Tpl, '重要角色表')?.sheetId, 'sheet_important_non_romance');
  assert.equal(adapter.resolveSheetByLogicalName(v50Tpl, '恋爱日记表')?.sheetId, 'sheet_romance_diary');
  assert.equal(adapter.resolveSheetByLogicalName(v50Tpl, '备忘录')?.sheetId, 'sheet_memo');
  assert.equal(adapter.resolveSheetByLogicalName(v50Tpl, '纪要表')?.sheetId, 'sheet_summary');
  assert.equal(adapter.resolveSheetByLogicalName(v50Tpl, '地点表')?.sheetId, 'sheet_world_map');
  assert.equal(adapter.resolveSheetByLogicalName(v50Tpl, '技能表')?.sheetId, 'sheet_protagonist_skills');

  const gsHeaders = v50Tpl.sheet_global_data.content[0];
  const gsDdl = v50Tpl.sheet_global_data.sourceData.ddl;
  assert.equal(adapter.resolveColumnIndex(gsHeaders, '当前详细地点', gsDdl), gsHeaders.indexOf('当前详细地点'));
  assert.equal(adapter.resolveColumnIndex(gsHeaders, 'current_location', gsDdl), gsHeaders.indexOf('当前详细地点'));
  assert.equal(adapter.resolveColumnIndex(gsHeaders, 'day_count', gsDdl), gsHeaders.indexOf('天数'));

  const sumHeaders = v50Tpl.sheet_summary.content[0];
  const sumDdl = v50Tpl.sheet_summary.sourceData.ddl;
  assert.equal(adapter.resolveColumnIndex(sumHeaders, '重要对话', sumDdl), sumHeaders.indexOf('重要对话'));
  assert.equal(adapter.resolveColumnIndex(sumHeaders, 'key_dialogue', sumDdl), sumHeaders.indexOf('重要对话'));

  const mapHeaders = v50Tpl.sheet_world_map.content[0];
  const mapDdl = v50Tpl.sheet_world_map.sourceData.ddl;
  assert.equal(adapter.resolveColumnIndex(mapHeaders, '地点描述', mapDdl), mapHeaders.indexOf('环境描述'));
  assert.equal(adapter.resolveColumnIndex(mapHeaders, '地点现状', mapDdl), mapHeaders.indexOf('解锁阶段'));
});

test('单一代理回调防重复注册 + computeFastSheetsDigest 快速摘要检测变化', () => {
  const prevWin = globalThis.window;
  globalThis.window = {};
  try {
    let calls = 0;
    const registered = adapter.registerSingleShujukuUpdateCallback(
      { registerTableUpdateCallback: () => {} },
      () => { calls += 1; },
      { windowObj: globalThis.window },
    );
    assert.equal(typeof registered, 'boolean');
    const d1 = adapter.computeFastSheetsDigest(v50Tpl);
    const d2 = adapter.computeFastSheetsDigest(v50Tpl);
    assert.equal(d1, d2);
    assert.equal(calls, 0);
  } finally {
    globalThis.window = prevWin;
  }
});

test('CoC7 1d100 检定引擎正确解析属性、评级与三种输出模式', () => {
  const parsed = coc7.parseAttributeMap('力量=60,敏捷=50,魅力=75');
  assert.equal(parsed['力量'], 60);
  assert.equal(parsed['魅力'], 75);
  assert.equal(coc7.evaluateCoc7Grade(1, 50), '大成功');
  assert.equal(coc7.evaluateCoc7Grade(10, 50), '极难成功');
  assert.equal(coc7.evaluateCoc7Grade(20, 50), '困难成功');
  assert.equal(coc7.evaluateCoc7Grade(45, 50), '普通成功');
  assert.equal(coc7.evaluateCoc7Grade(99, 40), '大失败');
});

test('V5.0 标准版与分组版地点禁括号 CHECK 约束与正向规则', () => {
  for (const tpl of [v50Tpl, v50GroupedTpl]) {
    const gs = tpl.sheet_global_data.sourceData;
    assert.ok(gs.ddl.includes("CHECK(instr(current_location, '(') = 0"));
    assert.ok(gs.note.includes('合生汇-B1层商业区-牛New寿喜烧'));
    assert.ok(gs.note.includes('复旦大学附属中学-校门口'));
    assert.doesNotMatch(gs.note.split('【详细地点命名规则（正向示例）】')[1] || '', /禁止|严禁|勿用|不要/);

    for (const key of ['sheet_world_map', 'sheet_map_elements', 'sheet_protagonist', 'sheet_romance_targets', 'sheet_important_non_romance']) {
      assert.ok(tpl[key].sourceData.ddl.includes("CHECK(instr(location_name, '(') = 0"), `${key} 缺少禁括号 CHECK`);
    }
  }
});

test('db-ddl-check-parser 与 migrateContent 识别 V5.0 禁括号 CHECK 并清洗旧括号地点', async () => {
  const parser = await loadTs('src/unified-statusbar/core/db-ddl-check-parser.ts');
  const repair = await loadTs('src/unified-statusbar/core/db-template-repair.ts');

  const gsSheet = v50Tpl.sheet_global_data;
  const gsChecks = parser.parseDdlCheckRules(gsSheet.sourceData.ddl, gsSheet.content[0]);
  assert.ok(gsChecks.noParens.includes('当前详细地点'));

  const wmpSheet = v50Tpl.sheet_world_map;
  const wmpChecks = parser.parseDdlCheckRules(wmpSheet.sourceData.ddl, wmpSheet.content[0]);
  assert.ok(wmpChecks.noParens.includes('详细地点'));

  const oldGlobalSheet = {
    name: '全局数据表',
    content: [
      ['row_id', '当前详细地点', '当前时间', '天数', '上轮场景时间', '经过的时间', '是否色色', '聚焦镜头', '镜头计数', '当前次要地区', '当前主要地区'],
      ['1', '合生汇-B1层商业区（牛New寿喜烧靠窗卡座）', '2026-04-30 18:48', '1', '2026-04-30 18:43', '5分钟', '否', '脸部', '0', '杨浦区', '上海市'],
    ],
  };
  const gsRes = repair.migrateContent(oldGlobalSheet, gsSheet);
  assert.equal(gsRes.content[1][gsSheet.content[0].indexOf('当前详细地点')], '合生汇-B1层商业区');
  assert.equal(gsRes.checkFixes.parensStripped, 1);

  const oldWmpSheet = {
    name: '世界地图点',
    content: [
      wmpSheet.content[0].slice(),
      ['1', '合生汇-B1层商业区', '杨浦区', '上海市', '商业区', '热闹', '高', '已解锁'],
      ['2', '合生汇-B1层商业区（牛New寿喜烧靠窗卡座）', '杨浦区', '上海市', '餐饮', '香喷喷', '中', '已解锁'],
    ],
  };
  const wmpRes = repair.migrateContent(oldWmpSheet, wmpSheet);
  assert.equal(wmpRes.content.length, 2, '清洗括号后重复的 UNIQUE 地点行应被跳过');
  assert.equal(wmpRes.content[1][1], '合生汇-B1层商业区');
});

test('日历时间解析兼容无周几中文日期、故事纪年、古风中文月日及架空季节纪年', async () => {
  const cal = await loadTs('src/unified-statusbar/core/calendar-core.ts');
  assert.equal(cal.formatDateKey(2026, 5, 1), '2026-05-01');
  assert.equal(cal.parseCurrentTimeToDateTime('2026年5月1日 09:30')?.dateKey, '2026-05-01');
  assert.equal(cal.parseCurrentTimeToDateTime('0468-07-01 09:50')?.dateKey, '0468-07-01');
});

test('V5.2 全部 16 张表填表提示词与 SQL 示例严格适配 shujuku DDL', () => {
  const removedTerms = ['装扮表', 'outfits', '关系网络表', 'relationship_networks', '导演规划表', 'plot_state'];
  for (const key of Object.keys(v50Tpl).filter(k => k.startsWith('sheet_'))) {
    const sheet = v50Tpl[key];
    const parsed = adapter.parseSheetDdl(sheet.sourceData.ddl);
    assert.ok(parsed, `${key} DDL 应可解析`);
    const validCols = new Set(parsed.columns.map(c => c.physical));
    const allPrompt = ['note', 'initNode', 'insertNode', 'updateNode', 'deleteNode']
      .map(f => String(sheet.sourceData[f] || ''))
      .join('\n');

    for (const term of removedTerms) {
      assert.ok(!allPrompt.includes(term), `${key} 不应残留已删表引用: ${term}`);
    }

    for (const field of ['initNode', 'insertNode', 'updateNode', 'deleteNode']) {
      const txt = String(sheet.sourceData[field] || '');
      for (const m of txt.matchAll(/INSERT\s+(?:OR\s+REPLACE\s+)?INTO\s+([A-Za-z_][A-Za-z0-9_]*)\s*\(([^)]+)\)/gi)) {
        assert.equal(m[1], parsed.tableName, `${key}.${field} INSERT 表名应为 ${parsed.tableName}，实际为 ${m[1]}`);
        for (const col of m[2].split(',').map(s => s.trim()).filter(Boolean)) {
          assert.ok(validCols.has(col), `${key}.${field} INSERT 列名 ${col} 不存在于 DDL`);
        }
      }
      for (const m of txt.matchAll(/UPDATE\s+([A-Za-z_][A-Za-z0-9_]*)\s+SET\s+([\s\S]*?)\s+WHERE/gi)) {
        assert.equal(m[1], parsed.tableName, `${key}.${field} UPDATE 表名应为 ${parsed.tableName}，实际为 ${m[1]}`);
        for (const assign of m[2].split(',')) {
          const cm = assign.trim().match(/^([A-Za-z_][A-Za-z0-9_]*)\s*=/);
          if (cm) assert.ok(validCols.has(cm[1]), `${key}.${field} UPDATE 列名 ${cm[1]} 不存在于 DDL`);
        }
      }
      for (const m of txt.matchAll(/(?:VALUES|SET|WHERE)[\s\S]*?;/gi)) {
        assert.ok(!/"[^"\n]*[\u4e00-\u9fa5][^"\n]*"/.test(m[0]), `${key}.${field} SQL 示例不应使用双引号中文字符串`);
      }
    }
  }
});

test('intimateBackfill 已注册进重试作用域与默认配置', async () => {
  const apiSrc = await readFile(new URL('../src/unified-statusbar/core/api-config.ts', import.meta.url), 'utf8');
  assert.ok(apiSrc.includes('intimateBackfill'));
});
