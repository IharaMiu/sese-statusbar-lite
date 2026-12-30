import test from 'node:test';
import assert from 'node:assert/strict';
import { build } from 'esbuild';

async function loadBundledModule(entrySource) {
  const res = await build({
    stdin: {
      contents: entrySource,
      resolveDir: process.cwd(),
      sourcefile: 'worldbook-chat-isolation-entry.ts',
      loader: 'ts',
    },
    bundle: true,
    write: false,
    format: 'esm',
    platform: 'node',
    logLevel: 'silent',
  });
  return import('data:text/javascript;base64,' + Buffer.from(res.outputFiles[0].text).toString('base64'));
}

function makeMemoryDomainStore() {
  const data = new Map();
  let rev = 0;
  return {
    revision() { return rev; },
    replay() { return Object.fromEntries(data.entries()); },
    async append(_anchor, updates, deletes) {
      for (const [k, v] of Object.entries(updates || {})) data.set(k, structuredClone(v));
      for (const k of deletes || []) data.delete(k);
      rev += 1;
      return { ok: true, confirmed: true, retryable: false };
    },
    async flush() { return true; },
    async read() { return { schema: 1, entries: [] }; },
    async write() { return true; },
    async clear() { data.clear(); rev += 1; return true; },
  };
}

function makeMemoryBundle() {
  return {
    domains: {
      core: makeMemoryDomainStore(),
      map: makeMemoryDomainStore(),
      portrait: makeMemoryDomainStore(),
      wardrobe: makeMemoryDomainStore(),
    },
  };
}

test('跨对话零串档：动静分离双层注入、旧条目回收与切换回恢复', async () => {
  const bundles = {
    'chat-A': makeMemoryBundle(),
    'chat-B': makeMemoryBundle(),
  };
  let activeChatKey = 'chat-A';

  const tablesByChat = {
    'chat-A': {
      sheet_global_state: {
        name: '全局数据表',
        content: [['row_id', '当前时间', '天数'], [1, '2026-06-15 10:00', '12']],
      },
      sheet_char_relations: {
        name: '人物关系表',
        content: [
          ['row_id', '人物A', '人物B', '关系类型', '相互看法', '起因备注', '关系状态'],
          [1, '苏晚晴', '林知夏', '挚友', '互相信任', '同寝三年', '亲近'],
        ],
      },
    },
    'chat-B': {
      sheet_global_state: {
        name: '全局数据表',
        content: [['row_id', '当前时间', '天数'], [1, '2026-01-01 09:00', '1']],
      },
      sheet_char_relations: {
        name: '人物关系表',
        content: [['row_id', '人物A', '人物B', '关系类型', '相互看法', '起因备注', '关系状态']],
      },
    },
  };

  // 主世界书初始包含用户无关条目 + 升级前遗留的旧静态蓝灯与已迁出/移除的 UBS-* 条目
  let worldbookEntries = [
    { name: '用户自定义设定', comment: '用户自定义设定', enabled: true, content: '保留内容', strategy: { type: 'constant', keys: [] } },
    { name: 'UBS-生理孕程与私密开发', comment: 'UBS-生理孕程与私密开发', enabled: true, content: '旧静态生理条目', strategy: { type: 'constant', keys: [] } },
    { name: 'UBS-日历-今日', comment: 'UBS-日历-今日', enabled: true, content: '旧静态日历今日', strategy: { type: 'constant', keys: [] } },
    { name: 'UBS-日历-未发生', comment: 'UBS-日历-未发生', enabled: true, content: '旧静态日历未发生', strategy: { type: 'constant', keys: [] } },
    { name: 'UBS-日历-已发生', comment: 'UBS-日历-已发生', enabled: true, content: '旧静态日历已发生', strategy: { type: 'constant', keys: [] } },
    { name: 'UBS-玩法-清单（请勿手动开启）', comment: 'UBS-玩法-清单（请勿手动开启）', enabled: true, content: '旧玩法条目', strategy: { type: 'constant', keys: [] } },
    { name: 'UBS-关系-abc123', comment: 'UBS-关系-苏晚晴×林知夏', enabled: true, content: '旧关系条目', strategy: { type: 'selective', keys: ['苏晚晴'] } },
    { name: 'UBS-地图-已探索地点概览', comment: 'UBS-地图-已探索地点概览', enabled: true, content: '旧地图概览', strategy: { type: 'constant', keys: [] } },
    { name: 'UBS-衣柜-主角当前穿搭', comment: '主角当前穿搭', enabled: true, content: '旧主角穿搭', strategy: { type: 'constant', keys: [] } },
    { name: 'UBS-衣柜-角色当前穿搭-xyz', comment: '苏晚晴当前穿搭', enabled: true, content: '旧角色穿搭', strategy: { type: 'selective', keys: ['苏晚晴'] } },
    { name: 'UBS-视觉档案-xyz', comment: '苏晚晴视觉档案', enabled: true, content: '旧视觉档案', strategy: { type: 'selective', keys: ['苏晚晴'] } },
    { name: 'UBS-档案-苏晚晴', comment: 'UBS-档案-苏晚晴', enabled: true, content: '旧角色档案', strategy: { type: 'selective', keys: ['苏晚晴'] } },
  ];

  const promptCalls = [];
  const promptState = new Map();

  const stContext = {
    get chatId() { return activeChatKey; },
    get chat_metadata() { return { file_name: activeChatKey }; },
    chat: [{ mes: '开场白', is_user: false, extra: {} }],
    setExtensionPrompt(key, value, position, depth, scan, role) {
      promptCalls.push({ key, value, position, depth, scan, role });
      promptState.set(key, value);
    },
  };

  const th = {
    getCharWorldbookNames: () => ({ primary: 'main-wb', additional: [] }),
    getWorldbookNames: () => ['main-wb'],
    getWorldbook: async () => structuredClone(worldbookEntries),
    replaceWorldbook: async (_name, next) => { worldbookEntries = structuredClone(next); },
    getLastMessageId: () => 0,
    generateRaw: async () => '',
  };

  globalThis.window = globalThis;
  globalThis.parent = globalThis;
  globalThis.SillyTavern = { getContext: () => stContext };
  globalThis.TavernHelper = th;
  globalThis.AutoCardUpdaterAPI = {
    exportTableAsJson: () => structuredClone(tablesByChat[activeChatKey]),
  };
  globalThis.localStorage = {
    _data: new Map(),
    getItem(k) { return this._data.get(k) ?? null; },
    setItem(k, v) { this._data.set(k, String(v)); },
    removeItem(k) { this._data.delete(k); },
  };

  const mod = await loadBundledModule(`
    export { setConfig } from './src/unified-statusbar/core/config-store';
    export { invalidateCache } from './src/unified-statusbar/core/data-manager';
    export {
      EXT_PROMPT_KEY_INTIMATE,
      EXT_PROMPT_KEY_CALENDAR_TODAY,
      EXT_PROMPT_KEY_CALENDAR_FUTURE,
      EXT_PROMPT_KEY_PLAY,
      EXT_PROMPT_KEY_ITEM_USE,
      syncAllDynamicExtensionPrompts,
      getDynamicExtensionPromptSnapshot,
    } from './src/unified-statusbar/core/extension-prompt-runtime';
    export { syncPlayWorldbook } from './src/unified-statusbar/core/play-worldbook';
    export { saveWorldState } from './src/unified-statusbar/core/world-engine/world-store';
    export {
      initializeWorldbookProjectionRuntime,
      advanceWorldbookProjectionScope,
      refreshAllWorldbookProjections,
      ensureWorldbookProjectedForGeneration,
      getLastProjectedChatKey,
    } from './src/unified-statusbar/core/worldbook-projection-runtime';
    export {
      resetIntimateStoreCache,
      saveIntimateStore,
    } from './src/unified-statusbar/core/intimate-engine/store';
    export { createFemalePhysState, recordCreampie } from './src/unified-statusbar/core/intimate-engine/gestation';
    export { createEraDevState } from './src/unified-statusbar/core/intimate-engine/era-dev';
    export {
      configureStoryStorage,
      writeStoryFeature,
      flushStoryWrites,
      initStoryFloorStore,
    } from './src/unified-statusbar/core/story-floor-store';
  `);

  globalThis.__ub_play_data = {
    plays: [{ name: '测试玩法', category: '体位', content: '玩法指南正文' }],
    markers: { positionStart: '<play>', positionEnd: '</play>', itemHead: '', itemTail: '' },
  };
  mod.setConfig({
    intimateMonitorMode: 'on',
    calendarEnabled: true,
    calendarBirthdayEnabled: false,
    wardrobeEnabled: false,
    mapEnabled: false,
    worldEnabled: true,
    nsfwPlayEnabled: true,
    itemUseEnabled: false,
    dsCacheOptimize: false,
  });
  mod.initStoryFloorStore();
  mod.initializeWorldbookProjectionRuntime();

  const switchChat = async (key) => {
    activeChatKey = key;
    mod.configureStoryStorage(bundles[key], key);
    mod.invalidateCache();
    mod.resetIntimateStoreCache();
    mod.advanceWorldbookProjectionScope();
  };

  // 1. 写入对话 A 数据（生理孕程 + 今日节日 + 未来事件）
  await switchChat('chat-A');
  const physA = mod.createFemalePhysState('苏晚晴', 12, { isProtagonist: false });
  physA.present = true;
  physA.trait = '易孕';
  physA.markStyle = 'bloom';
  physA.markLevel = 2;
  mod.recordCreampie(physA, 11, { source: '主角', count: 1, amount: '大量', thick: true });
  physA.pregnancy = {
    conceivedDay: 2,
    father: '主角',
    awareness: 'suspecting',
    candidateFathers: { '主角': 1 },
  };
  const devA = mod.createEraDevState('苏晚晴', { isProtagonist: false });
  devA.loveLevel = 2;
  devA.lustLevel = 1;
  devA.zones.V.level = 2;
  await mod.saveIntimateStore({
    schema: 1,
    currentDay: 12,
    rngSeed: 12345,
    characters: {
      '苏晚晴': { phys: physA, dev: devA },
    },
    males: {},
    processedEvents: {},
    recentLogs: [],
  });
  await mod.writeStoryFeature('calendar', {
    schema: 1,
    past: { weather: '', calendar: '', newspaper: '' },
    future: {
      weather: '2026-06-15 晴：微风和煦',
      calendar: '- id: ev_1\n  date: 2026-06-18\n  type: world\n  title: 夏日祭典\n  description: 烟花大会',
      newspaper: '',
    },
  });
  await mod.writeStoryFeature('calendar.holidays', {
    schema: 1,
    preset: 'custom',
    items: [
      { id: 'h1', name: '学院建校日', month: 6, day: 15, durationDays: 1, recurring: true, vibe: '校园张灯结彩。' },
    ],
  });

  mod.syncPlayWorldbook([{ name: '测试玩法', category: '体位' }]);
  await mod.saveWorldState({
    version: 1,
    lastEvolveDateKey: '2026-06-15',
    frontDigest: '学院举办夏日祭典筹备会。',
    profiles: {
      '苏晚晴': {
        name: '苏晚晴',
        activity: '整理祭典名单',
        plans: '晚上去找主角商量摊位',
        hiddenGoal: '',
        updatedAt: '2026-06-15',
      },
    },
    rumors: [],
    pendingIntrusions: [],
  });

  // 在对话 A 触发 GENERATION_AFTER_COMMANDS 守卫
  await mod.ensureWorldbookProjectedForGeneration();
  assert.equal(mod.getLastProjectedChatKey(), 'chat-A');

  const snapA = mod.getDynamicExtensionPromptSnapshot();
  assert.match(snapA[mod.EXT_PROMPT_KEY_INTIMATE], /苏晚晴/);
  assert.match(snapA[mod.EXT_PROMPT_KEY_CALENDAR_TODAY], /学院建校日/);
  assert.match(snapA[mod.EXT_PROMPT_KEY_CALENDAR_FUTURE], /夏日祭典/);
  assert.match(snapA[mod.EXT_PROMPT_KEY_PLAY], /玩法指南正文/);

  // 确认全部旧静态/已迁出/已移除 UBS-* 条目均已回收、世界演化绿灯条目已写入、用户条目保留
  assert.ok(worldbookEntries.some(e => e.name === '用户自定义设定'));
  for (const prefix of ['UBS-生理孕程与私密开发', 'UBS-日历-', 'UBS-玩法-', 'UBS-关系-', 'UBS-地图-', 'UBS-衣柜-', 'UBS-视觉档案-', 'UBS-档案-']) {
    assert.ok(!worldbookEntries.some(e => String(e.name || '').startsWith(prefix) || String(e.comment || '').startsWith(prefix)), `应已回收 ${prefix}`);
  }
  assert.ok(!worldbookEntries.some(e => e.comment === '主角当前穿搭'));
  assert.ok(worldbookEntries.some(e => String(e.name || '').startsWith('UBS-世界演化-角色动态-')));

  // 签名去重：无变化再次调用不重复写 setExtensionPrompt
  const callsAfterA = promptCalls.length;
  mod.syncAllDynamicExtensionPrompts();
  assert.equal(promptCalls.length, callsAfterA);

  // 2. 切换到新建空对话 B
  await switchChat('chat-B');
  assert.equal(mod.getLastProjectedChatKey(), null);

  // 立即同步常驻槽 -> 全部瞬间清空
  mod.syncAllDynamicExtensionPrompts();
  const snapB = mod.getDynamicExtensionPromptSnapshot();
  assert.equal(snapB[mod.EXT_PROMPT_KEY_INTIMATE], '');
  assert.equal(snapB[mod.EXT_PROMPT_KEY_CALENDAR_FUTURE], '');
  assert.equal(promptState.get(mod.EXT_PROMPT_KEY_INTIMATE), '');
  assert.equal(promptState.get(mod.EXT_PROMPT_KEY_CALENDAR_FUTURE), '');

  // GENERATION_AFTER_COMMANDS 守卫阻塞等待绿灯世界书洗净
  await mod.ensureWorldbookProjectedForGeneration();
  assert.equal(mod.getLastProjectedChatKey(), 'chat-B');
  assert.ok(worldbookEntries.some(e => e.name === '用户自定义设定'));
  assert.ok(!worldbookEntries.some(e => String(e.name || '').startsWith('UBS-世界演化-')));

  // 3. 切回对话 A -> 两个层级完整恢复
  await switchChat('chat-A');
  await mod.ensureWorldbookProjectedForGeneration();

  const snapARestored = mod.getDynamicExtensionPromptSnapshot();
  assert.match(snapARestored[mod.EXT_PROMPT_KEY_INTIMATE], /苏晚晴/);
  assert.match(snapARestored[mod.EXT_PROMPT_KEY_CALENDAR_TODAY], /学院建校日/);
  assert.match(snapARestored[mod.EXT_PROMPT_KEY_CALENDAR_FUTURE], /夏日祭典/);
  assert.match(snapARestored[mod.EXT_PROMPT_KEY_PLAY], /玩法指南正文/);
  assert.ok(worldbookEntries.some(e => String(e.name || '').startsWith('UBS-世界演化-角色动态-')));
});
