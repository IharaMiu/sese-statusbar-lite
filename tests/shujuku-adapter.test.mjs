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
const v41Tpl = JSON.parse(await readFile(new URL('../src/unified-statusbar/docs/色色灵感数据库模板V4.1.json', import.meta.url), 'utf8'));

test('V4.1 模板精简为 13 张表：完整保留用户 11 张基础表、{[sql]} 宏及合并后的在场角色表/人物关系表', () => {
  const sheetKeys = Object.keys(v41Tpl).filter(k => k !== 'mate');
  assert.equal(sheetKeys.length, 13);
  for (const required of [
    'sheet_global_state', 'sheet_protagonist_info', 'sheet_important_npc',
    'sheet_protagonist_skills', 'sheet_inventory', 'sheet_memo', 'sheet_factions',
    'sheet_world_map_points', 'sheet_quests', 'sheet_chronicle', 'sheet_check_suggestions',
    'sheet_chars', 'sheet_char_relations',
  ]) {
    assert.ok(v41Tpl[required], `缺少表 ${required}`);
    const parsed = adapter.parseSheetDdl(v41Tpl[required].sourceData?.ddl);
    assert.ok(parsed && parsed.tableName && parsed.columns.length >= 2, `DDL 解析失败: ${required}`);
  }
  assert.ok(v41Tpl.sheet_chars.content[0].includes('本轮监测事件'), '在场角色表缺少路线 B 本轮监测事件列');
  assert.ok(v41Tpl.sheet_chars.content[0].includes('胸部'), '在场角色表应已合并即时生理列');
  assert.ok(v41Tpl.sheet_protagonist_info.content[0].includes('本轮监测事件'), '主角信息缺少本轮监测事件列');
  assert.ok(v41Tpl.sheet_important_npc.content[0].includes('离场去处与返场预期'), '重要角色表缺少离场去处列');
  assert.ok(v41Tpl.sheet_memo.sourceData.ddl.includes('角色日记类'), '备忘录表应支持角色日记类分类');
  assert.ok(JSON.stringify(v41Tpl.sheet_check_suggestions).includes('{[sql'), '检定建议表缺失 {[sql]} 动态宏');
  for (const removed of ['sheet_nsfw_info', 'sheet_status_bar', 'sheet_tqa6vvmad', 'sheet_character_milestones', 'sheet_romance_diary', 'sheet_misc']) {
    assert.equal(v41Tpl[removed], undefined, `冗余表 ${removed} 应已移除`);
  }
});

test('双向表名与列名别名解析兼容 V4.1 合并表与旧 V3.3.4/V4.0 表名', () => {
  assert.equal(adapter.resolveSheetByLogicalName(v41Tpl, '恋爱对象表')?.sheetId, 'sheet_important_npc');
  assert.equal(adapter.resolveSheetByLogicalName(v41Tpl, '角色里程碑表')?.sheetId, 'sheet_important_npc');
  assert.equal(adapter.resolveSheetByLogicalName(v41Tpl, '人物性格偏移表')?.sheetId, 'sheet_important_npc');
  assert.equal(adapter.resolveSheetByLogicalName(v41Tpl, '即时生理反应表')?.sheetId, 'sheet_chars');
  assert.equal(adapter.resolveSheetByLogicalName(v41Tpl, '恋爱日记表')?.sheetId, 'sheet_memo');
  assert.equal(adapter.resolveSheetByLogicalName(v41Tpl, '物品表')?.sheetId, 'sheet_inventory');

  const gsHeaders = v41Tpl.sheet_global_state.content[0];
  assert.equal(adapter.resolveColumnIndex(gsHeaders, '当前详细地点', v41Tpl.sheet_global_state.sourceData.ddl), 1);
  assert.equal(adapter.resolveColumnIndex(gsHeaders, 'current_location', v41Tpl.sheet_global_state.sourceData.ddl), 1);
  assert.equal(adapter.resolveColumnIndex(gsHeaders, 'day_count', v41Tpl.sheet_global_state.sourceData.ddl), 3);

  const chHeaders = v41Tpl.sheet_chars.content[0];
  const chDdl = v41Tpl.sheet_chars.sourceData.ddl;
  assert.equal(adapter.resolveColumnIndex(chHeaders, '当前意图', chDdl), chHeaders.indexOf('下一步打算'));
  assert.equal(adapter.resolveColumnIndex(chHeaders, '衣着详情', chDdl), chHeaders.indexOf('当前穿搭'));
  assert.equal(adapter.resolveColumnIndex(chHeaders, '当前情绪', chDdl), chHeaders.indexOf('情绪'));
  assert.equal(adapter.resolveColumnIndex(chHeaders, '当前状态与动作', chDdl), chHeaders.indexOf('当前状态'));
});

test('单一代理回调防重复注册 + computeFastSheetsDigest 快速摘要检测变化', () => {
  let registrations = 0;
  let registeredFn = null;
  const api = { registerTableUpdateCallback(cb) { registrations += 1; registeredFn = cb; } };
  const host = {};
  const calls = [];
  adapter.registerSingleShujukuUpdateCallback(api, () => calls.push('first'), host);
  adapter.registerSingleShujukuUpdateCallback(api, () => calls.push('second'), host);
  assert.equal(registrations, 1);
  registeredFn({});
  assert.deepEqual(calls, ['second']);

  const d1 = adapter.computeFastSheetsDigest({ sheet_a: { content: [['row_id', 'v'], ['1', 'hello']] } });
  const d2 = adapter.computeFastSheetsDigest({ sheet_a: { content: [['row_id', 'v'], ['1', 'hello']] } });
  const d3 = adapter.computeFastSheetsDigest({ sheet_a: { content: [['row_id', 'v'], ['1', 'world']] } });
  assert.equal(d1, d2);
  assert.notEqual(d1, d3);
});

test('CoC7 1d100 检定引擎正确解析属性、评级与三种输出模式', () => {
  const attrs = coc7.parseAttributeMap('力量:60 / 侦查 75 / 魅惑=40');
  assert.equal(attrs['侦查'], 75);
  assert.equal(coc7.evaluateCoc7Grade(1, 50), '大成功');
  assert.equal(coc7.evaluateCoc7Grade(10, 50), '极难成功');
  assert.equal(coc7.evaluateCoc7Grade(25, 50), '困难成功');
  assert.equal(coc7.evaluateCoc7Grade(50, 50), '普通成功');
  assert.equal(coc7.evaluateCoc7Grade(80, 50), '失败');
  assert.equal(coc7.evaluateCoc7Grade(97, 40), '大失败');
  assert.equal(coc7.evaluateCoc7Grade(100, 80), '大失败');

  const rAuto = coc7.formatOptionWithDice('仔细检查房间角落', '1d100<={侦查} # 侦查', 'auto-roll', attrs, () => 0.04);
  assert.ok(rAuto.text.includes('1d100=5/75 → 极难成功'));
  assert.equal(coc7.formatOptionWithDice('仔细检查房间角落', '1d100<=60 # 侦查', 'append-command').text, '仔细检查房间角落 (1d100<=60 # 侦查)');
  assert.equal(coc7.formatOptionWithDice('仔细检查房间角落', '1d100<=60 # 侦查', 'text-only').text, '仔细检查房间角落');
});

test('V4.1 所有表的 DDL 符合 shujuku 严格校验（无注释内逗号、row_id 首列、列数与注释严格匹配表头）', () => {
  for (const key of Object.keys(v41Tpl).filter(k => k.startsWith('sheet_'))) {
    const sheet = v41Tpl[key];
    const headers = sheet.content[0];
    const ddl = String(sheet.sourceData?.ddl || '');
    const lines = ddl.split(/\r?\n/);
    const badCommaLines = lines.filter(l => /--.*,\s*$/.test(l));
    assert.deepEqual(badCommaLines, [], `${key} DDL 存在位于 -- 注释内的逗号`);

    const match = ddl.match(/\([^\r\n]*\r?\n([\s\S]*?)\r?\n\s*\)/);
    assert.ok(match, `${key} DDL 无法匹配列定义体`);
    const colLines = match[1]
      .split(/\r?\n/)
      .map(l => l.trim())
      .filter(l => l && !/^(PRIMARY|UNIQUE|CHECK|FOREIGN|CONSTRAINT)\s*(\(|KEY|\s)/i.test(l));
    assert.equal(colLines.length, headers.length, `${key} DDL 列数与表头不一致`);
    assert.match(colLines[0], /^row_id\s+INTEGER\s+PRIMARY\s+KEY\b/i, `${key} 首列必须是 row_id INTEGER PRIMARY KEY`);

    colLines.forEach((line, idx) => {
      const commentMatch = line.match(/--\s*(.*)$/);
      const comment = commentMatch ? commentMatch[1].trim() : '';
      if (idx === 0) {
        assert.ok(comment === 'row_id' || comment === '行号', `${key} row_id 注释异常: ${comment}`);
      } else {
        assert.equal(comment, headers[idx], `${key} 第 ${idx + 1} 列注释「${comment}」未严格匹配表头「${headers[idx]}」`);
      }
    });
  }
});

test('V4.1 sheet_chars 包含角色动态、装束 7 项与生理状态 5 项常驻每回合更新规范', () => {
  const note = String(v41Tpl.sheet_chars.sourceData?.note || '');
  const updateNode = String(v41Tpl.sheet_chars.sourceData?.updateNode || '');
  assert.ok(note.includes('角色动态常驻每轮必更'));
  assert.ok(note.includes('装束 7 项常驻每轮更新'));
  assert.ok(note.includes('生理状态 5 项常驻每轮更新'));
  assert.ok(note.includes('未变化'));
  assert.ok(!note.includes('日常轮保持留空或原样'));
  assert.ok(updateNode.includes('未变化'));
});

test('日历时间解析兼容无周几中文日期、故事纪年、古风中文月日及架空季节纪年', async () => {
  const cal = await loadTs('src/unified-statusbar/core/calendar-core.ts');
  assert.equal(cal.parseCurrentTimeToDateTime('2026年6月15日 09:50')?.dateKey, '2026-06-15');
  assert.equal(cal.parseCurrentTimeToDateTime('星元纪500年12月12日 09:00')?.dateKey, '0500-12-12');
  assert.equal(cal.parseCurrentTimeToDateTime('嘉靖十年九月初九 09:00')?.dateKey, '0010-09-09');
  assert.equal(cal.parseCurrentTimeToDateTime('2026/06/15 10:00 星期一')?.dateKey, '2026-06-15');
  assert.equal(cal.deriveFallbackDateKeyFromClock('滕纳普尔历468年·暑假第一天 09:50'), '0468-07-01');
  assert.equal(cal.deriveFallbackDateKeyFromClock('滕纳普尔历468年·暑假', '3'), '0468-07-03');
  assert.equal(cal.deriveFallbackDateKeyFromClock(''), null);
  assert.equal(cal.deriveFallbackDateKeyFromClock('未知时间'), null);
});

test('intimateBackfill 已注册进重试作用域与默认配置', async () => {
  const constants = await loadTs('src/unified-statusbar/core/constants.ts');
  const configStore = await loadTs('src/unified-statusbar/core/config-store.ts');
  assert.ok(constants.AI_RETRY_SCOPE_KEYS.includes('intimateBackfill'));
  assert.equal(constants.AI_RETRY_SCOPE_LABELS.intimateBackfill, '生理开发补档');
  assert.equal(configStore.getConfig().intimateBackfillApiPresetId, '');
});

test('跨主题旧列名别名与 minimal 静态壳生理监测按钮就绪', async () => {
  const pHeaders = v41Tpl.sheet_protagonist_info.content[0];
  const pDdl = v41Tpl.sheet_protagonist_info.sourceData.ddl;
  assert.equal(adapter.resolveColumnIndex(pHeaders, '近况', pDdl), pHeaders.indexOf('自身状态'));
  assert.equal(adapter.resolveColumnIndex(pHeaders, '身份背景', pDdl), pHeaders.indexOf('身份背景'));
  assert.equal(adapter.resolveColumnIndex(pHeaders, '身份', pDdl), pHeaders.indexOf('职业/境界'));
  const npcHeaders = v41Tpl.sheet_important_npc.content[0];
  const npcDdl = v41Tpl.sheet_important_npc.sourceData.ddl;
  assert.equal(adapter.resolveColumnIndex(npcHeaders, '一句话介绍', npcDdl), npcHeaders.indexOf('人物简介'));
  const indexHtml = await readFile(new URL('../src/unified-statusbar/index.html', import.meta.url), 'utf8');
  assert.ok(indexHtml.includes('id="ac-intimate-btn-minimal"'));
  assert.ok(indexHtml.includes('id="sys-protagonist-intimate"'));
});

test('V4.1 模板提示词、SQL 宏与关键字段更新规范自洽（含主角与扩展列）', () => {
  // 1. 所有含 sendRowsSqlTemplate 的表，其 FROM <table> 必须与自身 DDL 物理表名一致
  for (const key of Object.keys(v41Tpl).filter(k => k.startsWith('sheet_'))) {
    const sheet = v41Tpl[key];
    const tpl = String(sheet.updateConfig?.sendRowsSqlTemplate || '');
    if (!tpl) continue;
    const parsed = adapter.parseSheetDdl(sheet.sourceData?.ddl);
    assert.ok(parsed?.tableName, `${key} 缺少 DDL 表名`);
    assert.ok(
      tpl.includes(`FROM ${parsed.tableName}`),
      `${key} sendRowsSqlTemplate 未引用 DDL 物理表名 ${parsed.tableName}`,
    );
  }
  const relTpl = String(v41Tpl.sheet_char_relations.updateConfig?.sendRowsSqlTemplate || '');
  assert.ok(!relTpl.includes('renwuguanxibiao'), '人物关系表 SQL 宏不应残留旧表名 renwuguanxibiao');
  assert.ok(!relTpl.includes('current_status'), '人物关系表 SQL 宏不应残留旧列名 current_status');
  assert.ok(relTpl.includes('relation_status'), '人物关系表 SQL 宏应使用 DDL 列名 relation_status');

  // 2. 重要角色表不应残留已删除列/表引用，且覆盖全部 V4.1 扩展列
  const npcText = [
    v41Tpl.sheet_important_npc.sourceData?.note,
    v41Tpl.sheet_important_npc.sourceData?.initNode,
    v41Tpl.sheet_important_npc.sourceData?.insertNode,
    v41Tpl.sheet_important_npc.sourceData?.updateNode,
  ].join('\n');
  assert.ok(!npcText.includes('relations_text'), '重要角色表不应残留不存在的列 relations_text');
  assert.ok(!npcText.includes('nsfw_profile'), '重要角色表不应残留已删除表 nsfw_profile 引用');
  for (const col of ['character_role', 'birthday', 'attitude_to_protagonist', 'milestones', 'personality_shift', 'away_status']) {
    assert.ok(v41Tpl.sheet_important_npc.sourceData.note.includes(col), `重要角色表 note 缺少 ${col}`);
    assert.ok(v41Tpl.sheet_important_npc.sourceData.initNode.includes(col), `重要角色表 initNode 缺少 ${col}`);
    assert.ok(v41Tpl.sheet_important_npc.sourceData.updateNode.includes(col), `重要角色表 updateNode 缺少 ${col}`);
  }

  // 3. 主角信息表 initNode/updateNode 覆盖 location_name/birthday/identity_text/monitor_events
  for (const col of ['location_name', 'birthday', 'identity_text', 'monitor_events']) {
    assert.ok(v41Tpl.sheet_protagonist_info.sourceData.initNode.includes(col), `主角信息表 initNode 缺少 ${col}`);
    assert.ok(v41Tpl.sheet_protagonist_info.sourceData.updateNode.includes(col), `主角信息表 updateNode 缺少 ${col}`);
  }

  // 4. 备忘录表 note 包含角色日记类与 appointed_time，且不含互斥的“五类”限制
  const memoNote = String(v41Tpl.sheet_memo.sourceData?.note || '');
  assert.ok(memoNote.includes('角色日记类'), '备忘录表 note 应包含 角色日记类');
  assert.ok(memoNote.includes('appointed_time'), '备忘录表 note 应包含 appointed_time');
  assert.ok(!memoNote.includes('必须从以下五类中选择'), '备忘录表 note 不应限制为五类');
  assert.ok(
    !memoNote.includes("category 仅允许 ('秘密线索类','阶段节点类','大事件类','多子项成果类','约定承诺类')"),
    '备忘录表 note 强约束应包含 角色日记类',
  );
});
