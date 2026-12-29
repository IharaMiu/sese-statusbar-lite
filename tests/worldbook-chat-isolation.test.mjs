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

  // 主世界书初始包含用户无关条目 + 升级前遗留的旧静态蓝灯条目
  let worldbookEntries = [
    { name: '用户自定义设定', comment: '用户自定义设定', enabled: true, content: '保留内容', strategy: { type: 'constant', keys: [] } },
    { name: 'UBS-生理孕程与私密开发', comment: 'UBS-生理孕程与私密开发', enabled: true, content: '旧静态生理条目', strategy: { type: 'constant', keys: [] } },
    { name: 'UBS-日历-今日', comment: 'UBS-日历-今日', enabled: true, content: '旧静态日历今日', strategy: { type: 'constant', keys: [] } },
    { name: 'UBS-日历-未发生', comment: 'UBS-日历-未发生', enabled: true, content: '旧静态日历未发生', strategy: { type: 'constant', keys: [] } },
    { name: 'UBS-日历-已发生', comment: 'UBS-日历-已发生', enabled: true, content: '旧静态日历已发生', strategy: { type: 'constant', keys: [] } },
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
      syncAllDynamicExtensionPrompts,
      getDynamicExtensionPromptSnapshot,
    } from './src/unified-statusbar/core/extension-prompt-runtime';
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

  mod.setConfig({
    intimateMonitorMode: 'on',
    calendarEnabled: true,
    calendarBirthdayEnabled: false,
    charRelationWorldbook: true,
    wardrobeEnabled: false,
    mapEnabled: false,
    worldEnabled: false,
    nsfwPlayEnabled: false,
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

  // 在对话 A 触发 GENERATION_AFTER_COMMANDS 守卫
  await mod.ensureWorldbookProjectedForGeneration();
  assert.equal(mod.getLastProjectedChatKey(), 'chat-A');

  const snapA = mod.getDynamicExtensionPromptSnapshot();
  assert.match(snapA[mod.EXT_PROMPT_KEY_INTIMATE], /苏晚晴/);
  assert.match(snapA[mod.EXT_PROMPT_KEY_CALENDAR_TODAY], /学院建校日/);
  assert.match(snapA[mod.EXT_PROMPT_KEY_CALENDAR_FUTURE], /夏日祭典/);

  // 确认旧静态蓝灯条目已回收、绿灯关系条目已写入、用户条目保留
  assert.ok(worldbookEntries.some(e => e.name === '用户自定义设定'));
  assert.ok(!worldbookEntries.some(e => e.comment === 'UBS-生理孕程与私密开发'));
  assert.ok(!worldbookEntries.some(e => String(e.name || e.comment).startsWith('UBS-日历-')));
  assert.ok(worldbookEntries.some(e => String(e.name || '').startsWith('UBS-关系-')));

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
  assert.ok(!worldbookEntries.some(e => String(e.name || '').startsWith('UBS-关系-')));

  // 3. 切回对话 A -> 两个层级完整恢复
  await switchChat('chat-A');
  await mod.ensureWorldbookProjectedForGeneration();

  const snapARestored = mod.getDynamicExtensionPromptSnapshot();
  assert.match(snapARestored[mod.EXT_PROMPT_KEY_INTIMATE], /苏晚晴/);
  assert.match(snapARestored[mod.EXT_PROMPT_KEY_CALENDAR_TODAY], /学院建校日/);
  assert.match(snapARestored[mod.EXT_PROMPT_KEY_CALENDAR_FUTURE], /夏日祭典/);
  assert.ok(worldbookEntries.some(e => String(e.name || '').startsWith('UBS-关系-')));
});
