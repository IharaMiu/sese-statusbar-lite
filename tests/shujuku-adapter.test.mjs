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
const v41Tpl = JSON.parse(await readFile(new URL('../src/unified-statusbar/docs/色色灵感数据库模板V4.3.json', import.meta.url), 'utf8'));

test('V4.1 模板精简为 15 张表：完整保留基础表、装备表、地图元素表、{[sql]} 宏及合并后的在场角色表/人物关系表', () => {
  const sheetKeys = Object.keys(v41Tpl).filter(k => k !== 'mate');
  assert.equal(sheetKeys.length, 15);
  for (const required of [
    'sheet_global_state', 'sheet_protagonist_info', 'sheet_important_npc',
    'sheet_protagonist_skills', 'sheet_inventory', 'sheet_memo', 'sheet_factions',
    'sheet_world_map_points', 'sheet_quests', 'sheet_chronicle', 'sheet_check_suggestions',
    'sheet_chars', 'sheet_char_relations', 'sheet_equipment', 'sheet_map_elements',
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

test('V4.2 sheet_chars 包含装束简述去冗余、生理 5 项非色色免刷、姓名唯一约束与清理残留句', () => {
  const note = String(v41Tpl.sheet_chars.sourceData?.note || '');
  const updateNode = String(v41Tpl.sheet_chars.sourceData?.updateNode || '');
  const ddl = String(v41Tpl.sheet_chars.sourceData?.ddl || '');
  assert.ok(note.includes('角色动态常驻每轮必更'));
  assert.ok(note.includes('禁止逐项重复展开'));
  assert.ok(note.includes('允许在 UPDATE 中省略这 5 列'));
  assert.ok(note.includes('未变化'));
  assert.ok(updateNode.includes('允许在 UPDATE 中省略'));
  assert.ok(!updateNode.includes('射入/灌入体积'));
  assert.match(ddl, /name\s+TEXT\s+NOT\s+NULL\s+UNIQUE/i);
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

  // 2. 重要角色表不应残留已删除表 nsfw_profile 引用，且覆盖全部 V4.1 扩展列与 relations_text（无尖括号标签噪音）
  const npcText = [
    v41Tpl.sheet_important_npc.sourceData?.note,
    v41Tpl.sheet_important_npc.sourceData?.initNode,
    v41Tpl.sheet_important_npc.sourceData?.insertNode,
    v41Tpl.sheet_important_npc.sourceData?.updateNode,
  ].join('\n');
  assert.ok(!npcText.includes('nsfw_profile'), '重要角色表不应残留已删除表 nsfw_profile 引用');
  assert.ok(!/[<>]/.test(String(v41Tpl.sheet_important_npc.sourceData?.note || '')), '重要角色表 note 不应含尖括号标签噪音');
  for (const col of ['character_role', 'birthday', 'attitude_to_protagonist', 'milestones', 'personality_shift', 'away_status', 'relations_text']) {
    assert.ok(v41Tpl.sheet_important_npc.sourceData.ddl.includes(col), `重要角色表 ddl 缺少 ${col}`);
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

test('V4.2 优化项校验：版本号、全表同组、关系表主角常驻发送、任务/全局/物品/角色 CHECK 约束、路线B自包含、备忘录精简', () => {
  assert.equal(v41Tpl.mate.templateName, '色色灵感数据库模板V4.3');
  assert.equal(v41Tpl.mate.templateVersion, '4.3.0');

  for (const key of Object.keys(v41Tpl).filter(k => k.startsWith('sheet_'))) {
    assert.equal(v41Tpl[key].updateConfig?.groupId, -1, `${key} 应统一为 groupId: -1`);
  }

  const relTpl = String(v41Tpl.sheet_char_relations.updateConfig?.sendRowsSqlTemplate || '');
  assert.ok(relTpl.includes('protagonist_info'), '人物关系表主角行应常驻发送');
  assert.ok(relTpl.includes('group_concat'), '人物关系表 sendRowsSqlTemplate 应聚合输出');

  const protNote = String(v41Tpl.sheet_protagonist_info.sourceData?.note || '');
  for (const kw of ['内射=', '亲密=', '宫腔排出=']) {
    assert.ok(protNote.includes(kw), `主角信息表 note 应自包含路线B规则字段 ${kw}`);
  }

  const qDdl = String(v41Tpl.sheet_quests.sourceData?.ddl || '');
  assert.ok(qDdl.includes('CHECK(quest_type IN'), '任务表 DDL 应包含 quest_type CHECK');
  assert.ok(qDdl.includes('CHECK(status_tag IN'), '任务表 DDL 应包含 status_tag CHECK');
  assert.ok(String(v41Tpl.sheet_global_state.sourceData?.ddl || '').includes("CHECK(is_lewd IN ('是', '否'))"));
  assert.ok(String(v41Tpl.sheet_inventory.sourceData?.ddl || '').includes('CHECK(quality IN'));
  assert.ok(String(v41Tpl.sheet_inventory.sourceData?.ddl || '').includes('CHECK(equipment_status IN'));
  assert.ok(String(v41Tpl.sheet_important_npc.sourceData?.ddl || '').includes('CHECK(character_role IS NULL OR character_role IN'));

  assert.ok(!String(v41Tpl.sheet_chars.sourceData?.updateNode || '').includes("chest_state = '未变化'"));

  const memoNote = String(v41Tpl.sheet_memo.sourceData?.note || '');
  assert.ok(memoNote.length < 3000, `备忘录表 note 应精简至 3000 字内，当前 ${memoNote.length}`);
  const memoNodesLen =
    String(v41Tpl.sheet_memo.sourceData?.initNode || '').length +
    String(v41Tpl.sheet_memo.sourceData?.insertNode || '').length +
    String(v41Tpl.sheet_memo.sourceData?.updateNode || '').length;
  assert.ok(memoNodesLen < 2200, `备忘录表 init/insert/update 应精简至 2200 字内，当前 ${memoNodesLen}`);
  assert.ok(!memoNote.includes('300 token'), '备忘录表 note 不应再出现 300 token 冲突说明');
  assert.ok(!String(v41Tpl.sheet_protagonist_info.sourceData?.updateNode || '').includes('射入/灌入体积'));
});

test('V4.2 分组版模板与设置页表格管理适配校验', async () => {
  const groupedTpl = JSON.parse(await readFile(new URL('../src/unified-statusbar/docs/色色灵感数据库模板V4.3-分组版.json', import.meta.url), 'utf8'));
  assert.equal(groupedTpl.mate.templateName, '色色灵感数据库模板V4.3（分组版）');
  assert.equal(groupedTpl.mate.templateVersion, '4.3.0');

  const expectedGroup2 = new Set(['sheet_protagonist_info', 'sheet_important_npc', 'sheet_chars', 'sheet_char_relations']);
  let g1Count = 0;
  let g2Count = 0;
  for (const key of Object.keys(groupedTpl).filter(k => k.startsWith('sheet_'))) {
    const gid = groupedTpl[key].updateConfig?.groupId;
    if (expectedGroup2.has(key)) {
      assert.equal(gid, 2, `${key} 在分组版中应为 groupId: 2`);
      g2Count += 1;
    } else {
      assert.equal(gid, 1, `${key} 在分组版中应为 groupId: 1`);
      g1Count += 1;
    }
  }
  assert.equal(g2Count, 4);
  assert.equal(g1Count, 11);

  const tmSrc = await readFile(new URL('../src/unified-statusbar/core/table-manager.ts', import.meta.url), 'utf8');
  for (const key of Object.keys(v41Tpl).filter(k => k.startsWith('sheet_'))) {
    const name = v41Tpl[key].name;
    assert.ok(tmSrc.includes(`'${name}':`), `table-manager.ts 缺少 V4.2 表名 ${name}`);
  }

  const panelTablesSrc = await readFile(new URL('../src/unified-statusbar/panels/config-panel-tables.ts', import.meta.url), 'utf8');
  assert.ok(panelTablesSrc.includes("r.isClosed ? 'red' : r.groupId === 2 ? 'yellow' : 'green'"), '表格页状态灯应把 groupId=-1 视作正常而非红灯');
  assert.ok(panelTablesSrc.includes('全部 15 张表'), '设置页表格分组说明应同步为 15 张表');
  assert.ok(panelTablesSrc.includes('世界与剧情 11 表归分组 1'), '设置页分组版说明应同步为 11 张世界与剧情表');
});

test('备忘录/瑟瑟任务表/旧列名别名与 memo-goals V4.2 写入约束校验', async () => {
  assert.equal(adapter.resolveSheetByLogicalName(v41Tpl, '备忘录')?.sheetId, 'sheet_memo');
  assert.equal(adapter.resolveSheetByLogicalName(v41Tpl, '瑟瑟任务表')?.sheetId, 'sheet_quests');

  const memoHeaders = v41Tpl.sheet_memo.content[0];
  const memoDdl = v41Tpl.sheet_memo.sourceData.ddl;
  assert.equal(adapter.resolveColumnIndex(memoHeaders, '备忘标题', memoDdl), memoHeaders.indexOf('标题'));
  assert.equal(adapter.resolveColumnIndex(memoHeaders, '类型', memoDdl), memoHeaders.indexOf('分类'));
  assert.equal(adapter.resolveColumnIndex(memoHeaders, '当前状态', memoDdl), memoHeaders.indexOf('归档状态'));
  assert.equal(adapter.resolveColumnIndex(memoHeaders, '记录时间', memoDdl), memoHeaders.indexOf('记录日期'));
  assert.equal(adapter.resolveColumnIndex(memoHeaders, '详细内容', memoDdl), memoHeaders.indexOf('记录内容'));
  assert.equal(adapter.resolveColumnIndex(memoHeaders, '相关角色', memoDdl), memoHeaders.indexOf('涉及对象'));

  const qHeaders = v41Tpl.sheet_quests.content[0];
  const qDdl = v41Tpl.sheet_quests.sourceData.ddl;
  assert.equal(adapter.resolveColumnIndex(qHeaders, '完成情况', qDdl), qHeaders.indexOf('状态标签'));

  const gsHeaders = v41Tpl.sheet_global_state.content[0];
  const gsDdl = v41Tpl.sheet_global_state.sourceData.ddl;
  assert.equal(adapter.resolveColumnIndex(gsHeaders, '当前位置', gsDdl), gsHeaders.indexOf('当前详细地点'));
  assert.equal(adapter.resolveColumnIndex(gsHeaders, '所在地点(具体位置)', gsDdl), gsHeaders.indexOf('当前详细地点'));
  assert.ok(gsDdl.includes("cur_time TEXT NOT NULL CHECK(cur_time GLOB '????-??-?? ??:??')"));
  assert.ok(gsDdl.includes('current_minor_region TEXT NOT NULL'));
  assert.ok(gsDdl.includes('current_major_region TEXT NOT NULL'));

  const wmpHeaders = v41Tpl.sheet_world_map_points.content[0];
  const wmpDdl = v41Tpl.sheet_world_map_points.sourceData.ddl;
  assert.equal(adapter.resolveColumnIndex(wmpHeaders, '地点名称', wmpDdl), wmpHeaders.indexOf('详细地点'));
  assert.ok(wmpHeaders.includes('次要地区'));
  assert.ok(wmpHeaders.includes('主要地区'));
  assert.ok(wmpDdl.includes('minor_region TEXT NOT NULL'));
  assert.ok(wmpDdl.includes('major_region TEXT NOT NULL'));

  const invDdl = v41Tpl.sheet_inventory.sourceData.ddl;
  assert.ok(invDdl.includes('item_name TEXT NOT NULL UNIQUE CHECK(LENGTH(item_name) <= 10)'));
  assert.ok(invDdl.includes('item_type TEXT NOT NULL,'));
  assert.ok(invDdl.includes('quantity INTEGER NOT NULL DEFAULT 1 CHECK(quantity >= 0)'));
  assert.ok(invDdl.includes("quality TEXT NOT NULL CHECK(quality IN ('普通', '优秀', '稀有', '史诗', '传说', '神话'))"));
  assert.ok(invDdl.includes('description TEXT NOT NULL CHECK(LENGTH(description) <= 60)'));

  const meDdl = v41Tpl.sheet_map_elements.sourceData.ddl;
  const meNote = String(v41Tpl.sheet_map_elements.sourceData.note || '');
  assert.ok(meDdl.includes("element_type TEXT NOT NULL CHECK(element_type IN ('剧情物品', '威胁', '龙套', '地标'))"));
  assert.ok(meDdl.includes('element_desc TEXT NOT NULL CHECK(LENGTH(element_desc) <= 40)'));
  assert.ok(meDdl.includes("interaction_options TEXT NOT NULL CHECK(TRIM(interaction_options) <> '')"));
  assert.ok(meNote.includes('客观存在'));
  assert.ok(meNote.includes('物件/摆设'));
  assert.ok(meNote.includes('在场 NPC'));
  assert.ok(meNote.includes('不重复录入本表'));

  const npcHeaders = v41Tpl.sheet_important_npc.content[0];
  const npcDdl = v41Tpl.sheet_important_npc.sourceData.ddl;
  assert.equal(adapter.resolveColumnIndex(npcHeaders, '过往经历', npcDdl), npcHeaders.indexOf('目前经历'));

  const memoGoals = await loadTs('src/unified-statusbar/core/memo-goals.ts');
  const rec = memoGoals.buildMemoRecord({
    kind: '长期目标',
    title: '查明三号温室霜斑',
    targetDate: '2026-06-20',
    relatedChar: '',
    detail: 'a'.repeat(700),
  }, '');
  assert.equal(rec['分类'], '阶段节点类');
  assert.equal(rec['归档状态'], '未归档');
  assert.ok(rec['记录日期'] && rec['记录日期'].length > 0);
  assert.ok(rec['记录内容'].length <= 600);
});

test('V4.3 标准版与分组版同步强化地点禁括号规则与独立店铺“-”子级约束', async () => {
  const groupedTpl = JSON.parse(await readFile(new URL('../src/unified-statusbar/docs/色色灵感数据库模板V4.3-分组版.json', import.meta.url), 'utf8'));
  const noParensCheck = "CHECK(instr(current_location, '(') = 0 AND instr(current_location, ')') = 0 AND instr(current_location, '（') = 0 AND instr(current_location, '）') = 0)";
  const wmpNoParensCheck = "CHECK(instr(location_name, '(') = 0 AND instr(location_name, ')') = 0 AND instr(location_name, '（') = 0 AND instr(location_name, '）') = 0)";

  for (const tpl of [v41Tpl, groupedTpl]) {
    const gs = tpl.sheet_global_state.sourceData;
    const gsLocSection = gs.note.split('【位置更新规则】')[1]?.split('【聚焦镜头说明】')[0] || '';
    assert.ok(gsLocSection.includes('合生汇-B1层商业区-牛New寿喜烧'));
    assert.ok(gsLocSection.includes('复旦大学附属中学-校门口'));
    assert.doesNotMatch(gsLocSection, /禁止|严禁|勿用|不要/);
    assert.ok(gs.updateNode.includes('复旦大学附属中学-校门口'));
    assert.doesNotMatch(gs.updateNode, /禁止|严禁/);
    assert.ok(gs.ddl.includes(noParensCheck));

    const wmp = tpl.sheet_world_map_points.sourceData;
    assert.ok(wmp.note.includes('【详细地点命名规则】'));
    assert.ok(wmp.note.includes('合生汇-B1层商业区-牛New寿喜烧'));
    assert.ok(wmp.note.includes('复旦大学附属中学-校门口'));
    assert.doesNotMatch(wmp.note.split('【详细地点命名规则】')[1] || '', /禁止|严禁|勿用|不要/);
    assert.ok(wmp.updateNode.includes('复旦大学附属中学-校门口'));
    assert.doesNotMatch(wmp.updateNode, /禁止|严禁/);
    assert.ok(wmp.insertNode.includes('复旦大学附属中学-校门口'));
    assert.doesNotMatch(wmp.insertNode, /禁止|严禁/);
    assert.ok(wmp.ddl.includes(wmpNoParensCheck));
  }
  assert.deepEqual(v41Tpl.sheet_global_state.sourceData, groupedTpl.sheet_global_state.sourceData);
  assert.deepEqual(v41Tpl.sheet_world_map_points.sourceData, groupedTpl.sheet_world_map_points.sourceData);
});

test('db-ddl-check-parser 与 migrateContent 识别禁括号 CHECK、清洗旧括号地点并按 UNIQUE 去重', async () => {
  const parser = await loadTs('src/unified-statusbar/core/db-ddl-check-parser.ts');
  const repair = await loadTs('src/unified-statusbar/core/db-template-repair.ts');

  const gsSheet = v41Tpl.sheet_global_state;
  const gsChecks = parser.parseDdlCheckRules(gsSheet.sourceData.ddl, gsSheet.content[0]);
  assert.ok(gsChecks.noParens.includes('当前详细地点'));

  const wmpSheet = v41Tpl.sheet_world_map_points;
  const wmpChecks = parser.parseDdlCheckRules(wmpSheet.sourceData.ddl, wmpSheet.content[0]);
  assert.ok(wmpChecks.noParens.includes('详细地点'));

  const oldGlobalSheet = {
    name: '全局数据表',
    content: [
      gsSheet.content[0].slice(),
      ['1', '合生汇-B1层商业区（牛New寿喜烧靠窗卡座）', '2026-04-30 18:48', '1', '2026-04-30 18:43', '5分钟', '否', '脸部', '腿部=0,足部=0,性器=0,臀部=0,胸部=0,脸部=1,反差=0', '杨浦区', '上海市'],
    ],
  };
  const gsRes = repair.migrateContent(oldGlobalSheet, gsSheet);
  assert.equal(gsRes.content[1][1], '合生汇-B1层商业区');
  assert.equal(gsRes.checkFixes.parensStripped, 1);

  const oldWmpSheet = {
    name: '地点表',
    content: [
      wmpSheet.content[0].slice(),
      ['1', '合生汇-B1层商业区', '杨浦区', '商业区', '营业中', '杨浦区', '上海市'],
      ['2', '合生汇-B1层商业区（牛New寿喜烧靠窗卡座）', '杨浦区', '寿喜烧店', '营业中', '杨浦区', '上海市'],
    ],
  };
  const wmpRes = repair.migrateContent(oldWmpSheet, wmpSheet);
  assert.equal(wmpRes.content.length, 2, '清洗括号后重复的 UNIQUE 地点行应被跳过');
  assert.equal(wmpRes.content[1][1], '合生汇-B1层商业区');

  const groupedTpl = JSON.parse(await readFile(new URL('../src/unified-statusbar/docs/色色灵感数据库模板V4.3-分组版.json', import.meta.url), 'utf8'));
  for (const tpl of [v41Tpl, groupedTpl]) {
    for (const key of ['sheet_protagonist_info', 'sheet_important_npc', 'sheet_map_elements']) {
      const sheet = tpl[key];
      const checks = parser.parseDdlCheckRules(sheet.sourceData.ddl, sheet.content[0]);
      assert.ok(checks.noParens.includes('所在地点'), `${key} DDL 应包含 所在地点 禁括号 CHECK`);
    }
  }
});
