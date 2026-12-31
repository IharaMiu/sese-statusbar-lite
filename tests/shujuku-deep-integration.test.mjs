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

const v53 = JSON.parse(await readFile(new URL('../src/unified-statusbar/docs/色色灵感数据库模板V5.3.json', import.meta.url), 'utf8'));
const adapter = await loadTs('src/unified-statusbar/core/shujuku-adapter.ts');
const schemaMap = await loadTs('src/unified-statusbar/core/db-schema-map.ts');
const coc7 = await loadTs('src/unified-statusbar/core/coc7-dice.ts');
const chronicleMerge = await loadTs('src/unified-statusbar/core/chronicle-merge-engine.ts');
const wardrobeWb = await loadTs('src/unified-statusbar/core/wardrobe-worldbook.ts');
const mapDbSync = await loadTs('src/unified-statusbar/core/map-db-sync.ts');

test('V5.3 模板新增 全局数据表.当前天气 与 检定建议表跨表 SQL 宏', () => {
  assert.equal(v53.mate.templateVersion, '5.3.0');
  const gsHeaders = v53.sheet_global_data.content[0];
  assert.equal(gsHeaders.length, 13);
  assert.equal(gsHeaders[12], '当前天气');
  const gsDdl = adapter.parseSheetDdl(v53.sheet_global_data.sourceData.ddl);
  assert.ok(gsDdl.columns.some(c => c.physical === 'weather' && c.logical === '当前天气'));
  assert.ok(v53.sheet_check_suggestions.sourceData.note.includes('protagonist_skills'));
  assert.ok(v53.sheet_check_suggestions.sourceData.note.includes('intimate_monitor'));
  assert.equal(schemaMap.hasDbSchemaMapping('任务表'), true);
  assert.equal(schemaMap.hasDbSchemaMapping('才艺技能表'), true);
  assert.equal(schemaMap.hasDbSchemaMapping('全局数据表'), true);
  assert.equal(schemaMap.hasDbSchemaMapping('恋爱日记表'), true);
  assert.equal(schemaMap.DB_SCHEMA_MAP['全局数据表'].columns['当前天气'], 'weather');
  assert.equal(schemaMap.DB_SCHEMA_MAP['恋爱日记表'].columns['关联AM码'], 'related_am_code');
});

test('A1: buildActorPresentOutfitColumns 正确拆分 7 列穿搭用于原子回写', () => {
  const state = {
    items: [
      { id: '1', name: '白衬衫', category: '上装', description: '' },
      { id: '2', name: '格纹短裙', category: '下装', description: '' },
      { id: '3', name: '蕾丝文胸', category: '文胸', description: '' },
      { id: '4', name: '白棉内裤', category: '内裤', description: '' },
      { id: '5', name: '过膝黑丝', category: '袜类', description: '' },
      { id: '6', name: '乐福鞋', category: '鞋靴', description: '' },
      { id: '7', name: '银叶胸针', category: '配饰', description: '' },
    ],
    outfits: [],
    actorProfiles: {},
  };
  const profile = {
    actorKey: 'npc:陆时时',
    displayName: '陆时时',
    currentOutfit: {
      slots: {
        上装: '1',
        下装: '2',
        文胸: '3',
        内裤: '4',
        袜类: '5',
        鞋靴: '6',
      },
      accessories: ['7'],
    },
  };
  const cols = wardrobeWb.buildActorPresentOutfitColumns(state, profile);
  assert.equal(cols.top, '白衬衫');
  assert.equal(cols.bottom, '格纹短裙');
  assert.equal(cols.underwear, '蕾丝文胸、白棉内裤');
  assert.equal(cols.socks, '过膝黑丝');
  assert.equal(cols.shoes, '乐福鞋');
  assert.equal(cols.accessory, '银叶胸针');
});

test('A3: 纪要合并重排时 buildAmRemapForSession 与 remapAmCodesInCell 准确级联重写 AM 码', () => {
  const rows = [
    { row_id: 1, code_index: 'AM0001', time_span: 't1', summary: '', chronicle_text: '', key_dialogue: '' },
    { row_id: 2, code_index: 'AM0002', time_span: 't2', summary: '', chronicle_text: '', key_dialogue: '' },
    { row_id: 3, code_index: 'AM0003', time_span: 't3', summary: '', chronicle_text: '', key_dialogue: '' },
    { row_id: 4, code_index: 'AM0004', time_span: 't4', summary: '', chronicle_text: '', key_dialogue: '' },
    { row_id: 5, code_index: 'AM0005', time_span: 't5', summary: '', chronicle_text: '', key_dialogue: '' },
  ];
  const session = {
    startRow: 2,
    endRow: 4,
    segmentSize: 3,
    maxRetries: 1,
    aborted: false,
    startedAt: 0,
    segments: [
      {
        index: 0,
        startRow: 2,
        endRow: 4,
        amRange: 'AM0002~AM0004',
        origEntries: [rows[1], rows[2], rows[3]],
        status: 'success',
        retries: 0,
        maxRetries: 1,
        merged: { summary: 's', chronicle_text: 'c', key_dialogue: 'k', time_span: 't2 ~ t4' },
      },
    ],
  };
  const remap = chronicleMerge.buildAmRemapForSession(rows, session);
  assert.equal(remap.get('AM0003'), 'AM0002');
  assert.equal(remap.get('AM0004'), 'AM0002');
  assert.equal(remap.get('AM0005'), 'AM0003');
  assert.equal(chronicleMerge.remapAmCodesInCell('AM0002, AM0003', remap), 'AM0002');
  assert.equal(chronicleMerge.remapAmCodesInCell('AM0005', remap), 'AM0003');
});

test('B4: rewriteLocationPathByChanges 支持精确与子路径前缀替换', () => {
  const changes = [{ oldPath: '五角场合生汇', newPath: '合生汇', mode: 'merge' }];
  assert.equal(mapDbSync.rewriteLocationPathByChanges('五角场合生汇', changes), '合生汇');
  assert.equal(mapDbSync.rewriteLocationPathByChanges('五角场合生汇-B1层', changes), '合生汇-B1层');
  assert.equal(mapDbSync.rewriteLocationPathByChanges('望月家-主卧', changes), null);
});

test('B7: CoC7 引擎完整支持 无 / 必成 / 必败 / 才艺技能检定 / 对抗检定 DSL', () => {
  assert.equal(coc7.parseSkillProficiencyValue('精通'), 75);
  assert.equal(coc7.parseSkillProficiencyValue('Lv.4'), 78);
  assert.equal(coc7.parseSkillProficiencyValue('68%'), 68);
  const skills = coc7.parseSkillRowsToAttributeMap([{ name: '摄影', proficiency: '精通' }]);
  assert.equal(skills['摄影'], 75);

  // '无' 在任何模式下都不附加尾巴
  assert.deepEqual(coc7.formatOptionWithDice('继续散步', '无', 'append-command', skills), {
    text: '继续散步',
    rollResult: null,
  });

  // 必成 / 必败
  const mustOk = coc7.formatOptionWithDice('打开未锁的门', '必成', 'auto-roll', skills);
  assert.ok(mustOk.text.includes('[检定：必成]'));
  const mustFail = coc7.formatOptionWithDice('徒手拆大楼', '必败', 'auto-roll', skills);
  assert.ok(mustFail.text.includes('[检定：必败]'));

  // 才艺技能检定（固定 rng 返回 0.1 -> roll=10，原值 75 困难阈值 37 -> 困难成功）
  const skillCheck = coc7.rollCoc7Check('检定 <user> 摄影 难度=困难', skills, () => 0.1);
  assert.ok(skillCheck);
  assert.equal(skillCheck.target, 37);
  assert.ok(skillCheck.summaryText.includes('困难成功'));

  // 对抗检定
  const actors = {
    '<user>': { '魅力': 70 },
    '陆时时': { '理智': 40 },
  };
  let calls = 0;
  const seq = [0.2, 0.0, 0.9]; // A roll=20 (困难成功), B roll=91 (失败)
  const opposed = coc7.rollCoc7Check('对抗 <user> 魅力 vs 陆时时 理智', actors['<user>'], () => seq[calls++] ?? 0.5, actors);
  assert.ok(opposed);
  assert.ok(opposed.summaryText.includes('对抗成功'));
});

test('B6: 源码断言 4 系淫纹精细化 Tag 与场景基线注入逻辑已就位', async () => {
  const runtimeSrc = await readFile(new URL('../src/unified-statusbar/core/intimate-engine/runtime.ts', import.meta.url), 'utf8');
  assert.ok(runtimeSrc.includes('pink floral pubic tattoo'));
  assert.ok(runtimeSrc.includes('purple spade thorn womb tattoo'));
  assert.ok(runtimeSrc.includes('golden winged womb crest'));
  assert.ok(runtimeSrc.includes('crimson heart-lock womb tattoo'));
  assert.ok(runtimeSrc.includes('slightly bloated lower abdomen'));
  assert.ok(runtimeSrc.includes('export function buildPortraitIntimateSummary'));

  const portraitSrc = await readFile(new URL('../src/unified-statusbar/core/portrait-prompts.ts', import.meta.url), 'utf8');
  assert.ok(portraitSrc.includes('【场景环境与镜头参考】'));
  assert.ok(portraitSrc.includes('【体表与私密可见特征】'));

  const storyImgSrc = await readFile(new URL('../src/unified-statusbar/core/story-image-engine.ts', import.meta.url), 'utf8');
  assert.ok(storyImgSrc.includes('## 当前场景基线'));
  assert.ok(storyImgSrc.includes('buildPortraitIntimateSummary'));
});
