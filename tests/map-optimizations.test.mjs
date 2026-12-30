import assert from 'node:assert/strict';
import test from 'node:test';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

async function loadTsModule(relPath) {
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

test('AI map organize uses map retry scope and accurate API allocation label', () => {
  const organizeSrc = fs.readFileSync(
    path.join(rootDir, 'src/unified-statusbar/core/map-organize.ts'),
    'utf8',
  );
  assert.match(organizeSrc, /withTextAiRetry\(\s*'map'/);
  assert.doesNotMatch(organizeSrc, /withTextAiRetry\(\s*'assistant'/);
  assert.match(organizeSrc, /父缀去重/);
  assert.match(organizeSrc, /同地异名/);

  const panelSrc = fs.readFileSync(
    path.join(rootDir, 'src/unified-statusbar/renderers/map-organize-panel.ts'),
    'utf8',
  );
  assert.match(panelSrc, /export function resolveMapApiPresetLabel/);
  assert.match(panelSrc, /config\.apiMode === 'custom'/);
  assert.match(panelSrc, /config\.apiMode === 'per-feature'/);
  assert.match(panelSrc, /config\.mapApiPresetId/);
  assert.doesNotMatch(panelSrc, /assistantApiPresetId/);
});

test('tavern theme defines dark SmartTheme-compatible map variables', () => {
  const mapBaseSrc = fs.readFileSync(
    path.join(rootDir, 'src/unified-statusbar/styles/map-base.ts'),
    'utf8',
  );
  const tavernBlockMatch = mapBaseSrc.match(/tavern:\s*\{([\s\S]*?)\n\s*\},/);
  assert.ok(tavernBlockMatch, 'MAP_THEME_VARS.tavern should be defined');
  const tavernBlock = tavernBlockMatch[1];
  assert.match(tavernBlock, /--map-bg/);
  assert.match(tavernBlock, /SmartTheme/);
  assert.doesNotMatch(tavernBlock, /#faf0dc/i);
});

test('map panel uses tt-blob safe image assignment helper', () => {
  const panelSrc = fs.readFileSync(
    path.join(rootDir, 'src/unified-statusbar/renderers/map-panel.ts'),
    'utf8',
  );
  assert.match(panelSrc, /function applyMapSceneImgSrc/);
  assert.match(panelSrc, /data-tt-blob-src/);
  assert.match(panelSrc, /hydrateTtBlobImageElement/);
});

test('map system integrates V4.1 location table context and dual-source characters', () => {
  const mapSysSrc = fs.readFileSync(
    path.join(rootDir, 'src/unified-statusbar/core/map-system.ts'),
    'utf8',
  );
  assert.match(mapSysSrc, /export function gatherLocationTableContext/);
  assert.match(mapSysSrc, /export function gatherMapElementsContext/);
  assert.match(mapSysSrc, /getSheetByName\('地点表'\)/);
  assert.match(mapSysSrc, /getSheetByName\('地图元素表'\)/);
  assert.match(mapSysSrc, /详细地点/);
  assert.match(mapSysSrc, /次要地区/);
  assert.match(mapSysSrc, /主要地区/);
  assert.match(mapSysSrc, /buildCombinedLocationLibraryText/);
  assert.match(mapSysSrc, /for \(const tableName of \['恋爱对象表', '重要角色表'\] as const\)/);
  assert.match(mapSysSrc, /getSheetByName\(tableName\)/);
  assert.match(mapSysSrc, /normalizeLocationSeparators/);
});

test('map renderer spreads overlapping character positions', () => {
  const rendererSrc = fs.readFileSync(
    path.join(rootDir, 'src/unified-statusbar/core/map-renderer.ts'),
    'utf8',
  );
  assert.match(rendererSrc, /function spreadOverlappingPositions/);
  assert.match(rendererSrc, /return spreadOverlappingPositions\(positions, mapSize\)/);
});

test('map worldbook inject projects explored overview when legacy misc sheet is absent', () => {
  const wbSrc = fs.readFileSync(
    path.join(rootDir, 'src/unified-statusbar/core/map-worldbook-inject.ts'),
    'utf8',
  );
  assert.match(wbSrc, /UBS-地图-已探索地点概览/);
  assert.match(wbSrc, /hasLegacyMiscSheet/);
  assert.match(wbSrc, /type: 'constant'/);
});

test('map prompts include multi-genre auto style, safe margin, shared-wall doors, and lighting continuity', () => {
  const promptsSrc = fs.readFileSync(
    path.join(rootDir, 'src/unified-statusbar/core/map-prompts.ts'),
    'utf8',
  );
  assert.match(promptsSrc, /自动适配题材/);
  assert.match(promptsSrc, /24px/);
  assert.match(promptsSrc, /公共贴合墙边/);
  assert.match(promptsSrc, /≥ 36px/);
  assert.match(promptsSrc, /<foreignObject>/);

  const sceneSrc = fs.readFileSync(
    path.join(rootDir, 'src/unified-statusbar/core/map-scene-prompts.ts'),
    'utf8',
  );
  assert.match(sceneSrc, /lighting_atmosphere 与 prompt 必须优先忠实还原该光影色温/);
});

test('location prompts use positive hierarchy guidance without prohibition entries', () => {
  for (const tplName of ['色色灵感数据库模板V5.1.json', '色色灵感数据库模板V5.1-分组版.json']) {
    const tpl = JSON.parse(
      fs.readFileSync(path.join(rootDir, 'src/unified-statusbar/docs', tplName), 'utf8'),
    );
    const note = String(tpl.sheet_global_data?.sourceData?.note || '');
    const locSection = note.split('【详细地点命名规则（正向示例）】')[1] || '';
    assert.ok(locSection, '应包含【详细地点命名规则（正向示例）】');
    assert.match(locSection, /合生汇-B1层商业区-牛New寿喜烧/);
    assert.match(locSection, /复旦大学附属中学-校门口/);
    assert.match(locSection, /望月家-主卧-卫生间/);
    assert.doesNotMatch(locSection, /禁止|严禁|勿用|不要/);
  }

  const wbSrc = fs.readFileSync(
    path.join(rootDir, 'src/unified-statusbar/core/map-worldbook-inject.ts'),
    'utf8',
  );
  assert.match(wbSrc, /写全“父级-子级”链条/);
  assert.match(wbSrc, /附属小间/);
  assert.doesNotMatch(wbSrc, /禁止|勿用/);

  const overviewSrc = fs.readFileSync(
    path.join(rootDir, 'src/unified-statusbar/core/map-overview-sync.ts'),
    'utf8',
  );
  assert.match(overviewSrc, /合生汇-B1层商业区-牛New寿喜烧/);
  assert.match(overviewSrc, /以半角“-”拼出完整链条/);
  assert.doesNotMatch(overviewSrc, /禁写|勿用/);

  const organizeSrc = fs.readFileSync(
    path.join(rootDir, 'src/unified-statusbar/core/map-organize.ts'),
    'utf8',
  );
  assert.match(organizeSrc, /重复与过度细分/);
  assert.match(organizeSrc, /括号局部站位\/临时状态备注/);
  assert.match(organizeSrc, /括号内微站位\/局部描述不同的同名空间/);
  assert.match(organizeSrc, /去掉括号内的局部站位后缀/);
  assert.match(organizeSrc, /编号、楼层、班级或分区明确不同的独立空间.*不得合并/);
  assert.match(organizeSrc, /独立附属小间/);
});

test('resolveMapLocation matches parenthetical micro-position siblings without conflating distinct numbers', async () => {
  const { resolveMapLocation } = await loadTsModule('src/unified-statusbar/core/map-location-resolver.ts');
  const makeIndex = (rootName, childName) => ({
    version: 1,
    schema: 'map_tree_index',
    defaultStyle: 'auto',
    rootNodeIds: ['n_root'],
    favorites: [],
    locationAliases: {},
    nodes: {
      n_root: {
        nodeId: 'n_root',
        name: rootName,
        parentId: null,
        childIds: ['n_child'],
        status: 'generated',
        lastStoryHash: '',
        updatedAt: 0,
        finalChild: false,
      },
      n_child: {
        nodeId: 'n_child',
        name: childName,
        parentId: 'n_root',
        childIds: [],
        status: 'generated',
        lastStoryHash: '',
        updatedAt: 0,
        finalChild: false,
      },
    },
  });

  const mallIdx = makeIndex('合生汇', 'B1层商业区（中庭二游联名快闪摊收银台旁）');
  const mallRes = resolveMapLocation(mallIdx, '合生汇-B1层商业区（中庭二游联名快闪摊排队护栏）');
  assert.equal(mallRes.kind, 'candidates');
  assert.ok(mallRes.candidates.some(c => c.nodeId === 'n_child' && c.reason === 'leaf-subset'));

  const classIdx = makeIndex('教学楼', '教室（1班）');
  const classRes = resolveMapLocation(classIdx, '教学楼-教室（2班）');
  assert.equal(classRes.kind, 'new');

  const floorIdx = makeIndex('合生汇', 'B1层商业区（中庭快闪摊）');
  const floorRes = resolveMapLocation(floorIdx, '合生汇-B2层商业区（中庭快闪摊）');
  assert.equal(floorRes.kind, 'new');

  // 中文普通词里的数字字（二游/一角）不应导致漏匹配
  const proseDigitIdx = makeIndex('合生汇', 'B1层商业区（中庭二游联名快闪摊）');
  const proseDigitRes = resolveMapLocation(proseDigitIdx, '合生汇-B1层商业区（中庭一角长椅旁）');
  assert.equal(proseDigitRes.kind, 'candidates');
  assert.ok(proseDigitRes.candidates.some(c => c.nodeId === 'n_child' && c.reason === 'leaf-subset'));

  // 多层末尾括号剥离
  const multiParenIdx = makeIndex('合生汇', 'B1层商业区（排队护栏）');
  const multiParenRes = resolveMapLocation(multiParenIdx, '合生汇-B1层商业区（中庭快闪摊）（收银台旁）');
  assert.equal(multiParenRes.kind, 'candidates');
  assert.ok(multiParenRes.candidates.some(c => c.nodeId === 'n_child' && c.reason === 'leaf-subset'));

  // 中文单位编号与字母分区不应误合并
  const cnClassIdx = makeIndex('教学楼', '教室（一班）');
  const cnClassRes = resolveMapLocation(cnClassIdx, '教学楼-教室（二班）');
  assert.equal(cnClassRes.kind, 'new');

  const zoneIdx = makeIndex('合生汇', 'B1层商业区（A区）');
  const zoneRes = resolveMapLocation(zoneIdx, '合生汇-B1层商业区（B区）');
  assert.equal(zoneRes.kind, 'new');

  // 单段根节点括号站位匹配，且不误伤普通子串包含
  const makeRootIndex = (rootName) => ({
    version: 1,
    schema: 'map_tree_index',
    defaultStyle: 'auto',
    rootNodeIds: ['n_root'],
    favorites: [],
    locationAliases: {},
    nodes: {
      n_root: {
        nodeId: 'n_root',
        name: rootName,
        parentId: null,
        childIds: [],
        status: 'generated',
        lastStoryHash: '',
        updatedAt: 0,
        finalChild: false,
      },
    },
  });

  const cafeIdx = makeRootIndex('星巴克（靠窗座位）');
  const cafeRes = resolveMapLocation(cafeIdx, '星巴克（吧台前）');
  assert.equal(cafeRes.kind, 'candidates');
  assert.ok(cafeRes.candidates.some(c => c.nodeId === 'n_root' && c.reason === 'leaf-subset'));

  const parkIdx = makeRootIndex('公园');
  const parkRes = resolveMapLocation(parkIdx, '森林公园');
  assert.equal(parkRes.kind, 'new');
});

test('map-tree-store 统一归一化斜杠/箭头层级分隔符并安全兼容中点', async () => {
  const storeMod = await loadTsModule('src/unified-statusbar/core/map-tree-store.ts');
  const parsed = storeMod.parseLocationHierarchy('合生汇/B1层商业区→牛New寿喜烧');
  assert.deepEqual(parsed.segments, ['合生汇', 'B1层商业区', '牛New寿喜烧']);
  assert.equal(parsed.fullPath, '合生汇-B1层商业区-牛New寿喜烧');

  assert.deepEqual(storeMod.parseLocationHierarchy('复旦大学附属中学·校门口').segments, ['复旦大学附属中学', '校门口']);
  assert.deepEqual(storeMod.parseLocationHierarchy('合生汇·B1层商业区·牛New寿喜烧').segments, ['合生汇', 'B1层商业区', '牛New寿喜烧']);
  assert.deepEqual(storeMod.parseLocationHierarchy('圣·米歇尔山').segments, ['圣·米歇尔山']);
  assert.deepEqual(storeMod.parseLocationHierarchy('圣·彼得堡·冬宫').segments, ['圣·彼得堡', '冬宫']);
});

test('map-system 过滤离场角色并精确匹配地图元素，map-panel 解析别名节点，归属弹窗按候选显示按钮', () => {
  const mapSysSrc = fs.readFileSync(
    path.join(rootDir, 'src/unified-statusbar/core/map-system.ts'),
    'utf8',
  );
  assert.match(mapSysSrc, /for \(const tableName of \['恋爱对象表', '重要角色表'\] as const\)/);
  assert.match(mapSysSrc, /if \(presence === '离场'\) continue;/);
  assert.match(mapSysSrc, /const isHere = presence === '在场' \|\| \(!presence && exactLocMatch\);/);
  assert.doesNotMatch(mapSysSrc, /locLower\.includes\(leafLower\)/);
  assert.match(mapSysSrc, /elemParsed\.segments\.length === 1 && elemParsed\.segments\[0\]\.toLowerCase\(\) === leafLower/);

  const panelSrc = fs.readFileSync(
    path.join(rootDir, 'src/unified-statusbar/renderers/map-panel.ts'),
    'utf8',
  );
  assert.match(panelSrc, /import \{ resolveMapLocation \} from '\.\.\/core\/map-location-resolver';/);
  assert.match(panelSrc, /async function resolveInitialMapNodeId/);
  assert.match(panelSrc, /const nodeId = await resolveInitialMapNodeId\(String\(loc\)\);/);

  const decisionSrc = fs.readFileSync(
    path.join(rootDir, 'src/unified-statusbar/core/map-location-decision.ts'),
    'utf8',
  );
  assert.match(decisionSrc, /const hasAnchor = candidates\.some\(c => c\.reason === 'chain-anchor'\);/);
  assert.match(decisionSrc, /const hasFuzzy = candidates\.some\(c => c\.reason !== 'chain-anchor'\);/);
});

test('map-organize 提示词支持商圈前缀同地异名与自底向上同名子节点合并，并接入 parse 重试', () => {
  const organizeSrc = fs.readFileSync(
    path.join(rootDir, 'src/unified-statusbar/core/map-organize.ts'),
    'utf8',
  );
  assert.doesNotMatch(organizeSrc, /若同层有重名子节点，先不要提出合并/);
  assert.match(organizeSrc, /五角场合生汇/);
  assert.match(organizeSrc, /百联ZX创趣场/);
  assert.match(organizeSrc, /百联ZX造趣场/);
  assert.match(organizeSrc, /不得当作错别字合并/);
  assert.match(organizeSrc, /自底向上拆成多步/);
  assert.match(organizeSrc, /withAiParseRetry/);
  assert.match(organizeSrc, /AI 返回缺少 changes 数组/);
});

test('map-organize 自动补全同名子节点合并并支持自底向上执行（合生汇场景）', async () => {
  const orgMod = await loadTsModule('src/unified-statusbar/core/map-organize.ts');
  const makeNode = (nodeId, name, parentId, childIds = [], status = 'pending') => ({
    nodeId, name, parentId, childIds, status, createdAt: 1, updatedAt: 1,
  });
  const index = {
    schema: 'map_tree_index',
    version: 1,
    rootNodeIds: ['wjc', 'hsh'],
    favorites: [],
    locationAliases: {},
    nodes: {
      wjc: makeNode('wjc', '五角场合生汇', null, ['wjc_b1']),
      wjc_b1: makeNode('wjc_b1', 'B1层商业区', 'wjc', ['wjc_suki']),
      wjc_suki: makeNode('wjc_suki', '牛New寿喜烧', 'wjc_b1', [], 'generated'),
      hsh: makeNode('hsh', '合生汇', null, ['hsh_b1']),
      hsh_b1: makeNode('hsh_b1', 'B1层商业区', 'hsh', ['hsh_south', 'hsh_park'], 'generated'),
      hsh_south: makeNode('hsh_south', '南侧停车场通道', 'hsh_b1', [], 'generated'),
      hsh_park: makeNode('hsh_park', '地下停车场', 'hsh_b1', [], 'generated'),
    },
  };
  const catalog = orgMod.buildMapOrganizeCatalog(index, null);

  // 1. AI 仅输出父节点 merge(合生汇, 五角场合生汇) 时，应自动补全同名子节点 merge
  const normalized = orgMod.normalizeMapOrganizeReply(
    {
      summary: '发现两处合生汇',
      changes: [{ op: 'merge', target: '合生汇', source: '五角场合生汇', reason: '同地异名' }],
      raw: '{}',
    },
    catalog,
  );
  assert.equal(normalized.suggestions.length, 2, '应自动补全 B1层商业区 子节点合并');
  const childSug = normalized.suggestions.find(s => s.target.nodeId === 'hsh_b1' && s.source?.nodeId === 'wjc_b1');
  const parentSug = normalized.suggestions.find(s => s.target.nodeId === 'hsh' && s.source?.nodeId === 'wjc');
  assert.ok(childSug, '应包含子节点 merge');
  assert.ok(parentSug, '应包含父节点 merge');

  // 2. 仅勾选父节点合并时，提示需先勾选同名子节点合并
  const planOnlyParent = orgMod.planMapOrganize(catalog, normalized, { selected: [parentSug.id] });
  const parentItem = planOnlyParent.items.find(i => i.suggestion.id === parentSug.id);
  assert.equal(parentItem.valid, false);
  assert.match(parentItem.reason || '', /需先勾选同名子节点合并：B1层商业区/);

  // 3. 同时勾选两项时（即便 AI 按先父后子顺序给出），应按自底向上执行并成功合并
  const planBoth = orgMod.planMapOrganize(catalog, normalized, { selected: [parentSug.id, childSug.id] });
  assert.equal(planBoth.steps.length, 2);
  assert.equal(planBoth.steps[0].targetNodeId, 'hsh_b1');
  assert.equal(planBoth.steps[1].targetNodeId, 'hsh');
  assert.deepEqual(planBoth.finalIndex.rootNodeIds, ['hsh']);
  const finalB1Children = planBoth.finalIndex.nodes.hsh_b1.childIds.map(id => planBoth.finalIndex.nodes[id]?.name);
  assert.ok(finalB1Children.includes('牛New寿喜烧'));
  assert.ok(finalB1Children.includes('南侧停车场通道'));
  assert.ok(finalB1Children.includes('地下停车场'));
});

test('map-organize 在先 move 后 merge 时保留按原始 source.nodeId 选定的合并来源', async () => {
  const orgMod = await loadTsModule('src/unified-statusbar/core/map-organize.ts');
  const makeNode = (nodeId, name, parentId, childIds = [], status = 'pending') => ({
    nodeId, name, parentId, childIds, status, createdAt: 1, updatedAt: 1,
  });
  const index = {
    schema: 'map_tree_index',
    version: 1,
    rootNodeIds: ['city', 'dup', 'keep'],
    favorites: [],
    locationAliases: {},
    nodes: {
      city: makeNode('city', '城区', null, []),
      dup: makeNode('dup', '旧书店', null, [], 'generated'),
      keep: makeNode('keep', '书店', null, []),
    },
  };
  const catalog = orgMod.buildMapOrganizeCatalog(index, null);
  const normalized = orgMod.normalizeMapOrganizeReply(
    {
      summary: '整理旧书店',
      changes: [
        { op: 'move', target: 'dup', parent: 'city', reason: '移入城区' },
        { op: 'merge', target: 'keep', source: 'dup', reason: '同地异名' },
      ],
      raw: '{}',
    },
    catalog,
  );
  const moveSug = normalized.suggestions.find(s => s.op === 'move');
  const mergeSug = normalized.suggestions.find(s => s.op === 'merge');
  const plan = orgMod.planMapOrganize(catalog, normalized, {
    selected: [moveSug.id, mergeSug.id],
    mergeChoices: {
      [mergeSug.id]: { descriptionSourceId: 'dup', visualSourceId: 'dup' },
    },
  });
  const mergeStep = plan.steps.find(s => s.op === 'merge');
  assert.ok(mergeStep, 'merge 步骤应存在');
  assert.notEqual(mergeStep.sourceNodeId, 'dup', 'move 后 sourceNodeId 应已重派生');
  assert.equal(mergeStep.mergeDescriptionSourceId, mergeStep.sourceNodeId);
  assert.equal(mergeStep.mergeVisualSourceId, mergeStep.sourceNodeId);
});
