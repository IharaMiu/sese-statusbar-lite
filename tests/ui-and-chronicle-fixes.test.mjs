import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
const root = new URL('../', import.meta.url);

test('手机端 tavern 立绘保持左侧完整竖向显示，portrait-base 优先保留顶部构图', async () => {
  const tavernCss = await readFile(new URL('src/unified-statusbar/styles/tavern.ts', root), 'utf8');
  assert.match(tavernCss, /\.ub-tavern-profile-top\s*\{\s*flex-direction:\s*row;/);
  assert.match(tavernCss, /\.ub-tavern-profile-top\s+\.portrait-box\s*\{\s*width:\s*88px;\s*height:\s*112px;/);
  assert.doesNotMatch(tavernCss, /flex-basis:\s*160px/);

  const portraitCss = await readFile(new URL('src/unified-statusbar/styles/portrait-base.ts', root), 'utf8');
  assert.match(portraitCss, /object-position:\s*top center;/);
});

test('备忘录删除按钮在 tavern 与 bridge 主题具备完整柔和危险态样式', async () => {
  const tavernCss = await readFile(new URL('src/unified-statusbar/styles/tavern.ts', root), 'utf8');
  assert.match(tavernCss, /\.item-discard-btn\{[^}]*background:color-mix/);
  const bridgeCss = await readFile(new URL('src/unified-statusbar/styles/bridge.ts', root), 'utf8');
  assert.match(bridgeCss, /\.item-discard-btn\{[^}]*background:var\(--bridge-danger-soft\)/);
  const popupMgr = await readFile(new URL('src/unified-statusbar/renderers/popup-manager.ts', root), 'utf8');
  assert.match(popupMgr, /isMinimal \? 'btn-line item-discard-btn' : 'item-discard-btn'/);
});

test('全部状态栏主题移除独立「往事」按钮并保留「日记」入口', async () => {
  for (const file of [
    'src/unified-statusbar/renderers/tavern-statusbar.ts',
    'src/unified-statusbar/renderers/literary-statusbar.ts',
    'src/unified-statusbar/renderers/bridge-statusbar.ts',
    'src/unified-statusbar/renderers/ios-statusbar.ts',
  ]) {
    const src = await readFile(new URL(file, root), 'utf8');
    assert.doesNotMatch(src, /buildPastExpButton\(/, `${file} 不应再渲染往事按钮`);
    assert.match(src, /id="ac-diary-btn"/, `${file} 应保留日记按钮`);
  }
  const htmlBuilder = await readFile(new URL('src/unified-statusbar/renderers/html-builder.ts', root), 'utf8');
  assert.doesNotMatch(htmlBuilder, /html \+= buildPastExpButton\(/, 'html-builder 不应再输出往事按钮');
  assert.match(htmlBuilder, /id="ac-diary-btn"/);
});

test('生理面板手机端采用合理重叠绝对定位，不再裁切子图', async () => {
  const css = await readFile(new URL('src/unified-statusbar/styles/intimate-panel.ts', root), 'utf8');
  const mobileBlock = css.split('@media (max-width: 540px)')[1] || '';
  assert.match(mobileBlock, /\.ub-intimate-belly-img\s*\{[^}]*position:\s*absolute;/);
  assert.match(mobileBlock, /\.ub-intimate-cutaway-img\s*\{[^}]*position:\s*absolute;/);
  assert.match(mobileBlock, /\.ub-intimate-subframe\s*\{[^}]*position:\s*absolute;/);
  assert.match(mobileBlock, /\.ub-intimate-tattoo-ring\s*\{[^}]*width:\s*64px;/);
});

test('queryLogicalTablePage 与 queryLogicalTableRows 具备 getSheetByName 内存缓存回退', async () => {
  const dm = await readFile(new URL('src/unified-statusbar/core/data-manager.ts', root), 'utf8');
  assert.match(dm, /function querySheetCacheFallback\(/);
  assert.match(dm, /hasCachedSheetRows\(tableName\)/);
});

test('端到端 JSDOM 实测：V5.2 完整数据下性别/年龄推算、纪要缓存回退、日记/备忘/角色中枢/生理面板零报错渲染', async () => {
  const { transform } = await import('esbuild');
  const { default: jquery } = await import('jquery');
  const { JSDOM } = await import('jsdom');

  const v51 = JSON.parse(await readFile(new URL('src/unified-statusbar/docs/色色灵感数据库模板V5.3.json', root), 'utf8'));
  v51.sheet_global_data.content.push(['1', '全局状态', '复旦书馨公寓-主卧', '杨浦区', '上海市', '2026-05-01 09:00', '30分钟', '2026-05-01 09:30', '2', '否', '腰腹', '1', '晴：晨光微风']);
  v51.sheet_world_map.content.push(['1', '复旦书馨公寓-主卧', '杨浦区', '上海市', '室内', '阳光透过薄纱窗帘洒在床头', '核心', '已解锁']);
  v51.sheet_protagonist.content.push(['1', '伊原', '男', '2008-06-15', '清爽短发', '高中生', '精神恢复', '复旦书馨公寓-主卧', '居家T恤', '力量=55,智力=70,魅力=68', '', '手机', '']);
  v51.sheet_romance_targets.content.push(['1', '陆时时', '女', '2009-02-10', '青梅竹马女友', '长直发', '白衬衫百褶裙', '软糯娇气', '关系:情侣；满心依恋', '力量=40,魅力=85', '', '复旦书馨公寓-主卧', '在场', '伊原:情侣', '伊原', '2', '递牛奶']);
  v51.sheet_chars.content.push(['1', '陆时时', '坐在主卧床头刷手机', '好困……等热牛奶', '刷班群消息', '白衬衫百褶裙', '白衬衫', '百褶裙', '白色蕾丝', '过膝袜', '无', '蝴蝶结', '开心', '未变化', '未变化', '未变化', '未变化', '正常']);
  v51.sheet_intimate_monitor.content.push(['1', '陆时时', '普通', '排卵期:D14', '无', '无', '防线:低;易羞;易湿', '非处;M1/B1/C1/V1/A0/宫0/精0;爱:恋慕/欲:初尝贪欢;初夜:伊原·夏夜初尝;合意:伊原:接吻/亲密/无套', '0', '', '', '0', '0', '0', '0', '0', '0', '', '', '', '']);
  v51.sheet_inventory.content.push(['1', '热牛奶', '食物', '1', '日常关怀', '普通', '温热的牛奶']);
  v51.sheet_quests.content.push(['1', '梅奔外拍', '主线', '高', '完成拍摄', '30%', '进行中', '陆时时', '合照', '下午外拍']);
  v51.sheet_memo.content.push(['1', '梅奔正片之约', '约定承诺类', '陆时时', '下午外廊拍正片', '未归档', '2026-04-30 21:05', '2026-05-01 18:00', '重要', '']);
  v51.sheet_romance_diary.content.push(['1', '陆时时', '伊原', 'AM0001', '今天醒来看到他在身边，心里软乎乎的。', '2026-05-01 09:20', '日常互动', '正面']);
  v51.sheet_summary.content.push(['1', 'AM0001', '2026-05-01 09:00 ~ 2026-05-01 09:30', '晨间苏醒与早餐准备', '伊原在主卧醒来后准备去厨房热牛奶。', '陆时时：牛奶热温一点呀。']);
  v51.sheet_check_suggestions.content.push(['1', '端着热牛奶坐到床边递给她', '无']);

  const dom = new JSDOM('<!doctype html><body><div id="extensions_settings"></div><div id="extensions_settings2"></div><div id="sheld"><div id="chat"></div></div><form id="send_form"></form></body>', {
    url: 'http://localhost:8000', runScripts: 'outside-only', pretendToBeVisual: true,
  });
  const win = dom.window;
  const events = new Map();
  const eventSource = {
    on(n, fn) { if (!events.has(n)) events.set(n, new Set()); events.get(n).add(fn); },
    off(n, fn) { events.get(n)?.delete(fn); },
    once(n, fn) { const cb = (...a) => { this.off(n, cb); fn(...a); }; this.on(n, cb); },
  };
  const context = {
    chat: [{ mes: '测试正文', is_user: false }], chatId: 'audit-v51', characterId: 0, groupId: null,
    characters: [{ name: '陆时时' }], chatMetadata: {}, extensionSettings: {}, eventSource,
    eventTypes: new Proxy({}, { get: (_, name) => name }),
    getRequestHeaders: () => ({}), saveSettingsDebounced() {}, async saveMetadata() {}, name1: '伊原', name2: '陆时时',
  };
  const errs = [];
  win.SillyTavern = { getContext: () => context };
  // 故意不提供 queryTableRows，验证纪要缓存回退真实链路
  win.AutoCardUpdaterAPI = { exportTableAsJson: () => v51, registerTableUpdateCallback: () => {} };
  win.$ = win.jQuery = jquery(win);
  win.TextEncoder = TextEncoder;
  win.TextDecoder = TextDecoder;
  win.structuredClone = structuredClone;
  win.console.error = (...a) => errs.push(a.join(' '));
  win.toastr = Object.fromEntries(['info', 'warning', 'error', 'success', 'clear', 'remove'].map(n => [n, (m) => { if (n === 'error') errs.push('TOASTR:' + m); return win.$('<div>'); }]));
  win.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
  win.ResizeObserver = class { observe() {} unobserve() {} disconnect() {} };
  win.IntersectionObserver = class { observe() {} unobserve() {} disconnect() {} };
  win.TavernHelper = {
    injectPrompts() {}, uninjectPrompts() {}, getWorldbook: async () => [], replaceWorldbook: async () => {},
    getWorldbookNames: () => [], getCharWorldbookNames: () => ({ primary: null, additional: [] }),
    getTavernRegexes: () => [], replaceTavernRegexes: async () => {}, getVariables: () => ({}), getAllVariables: () => ({}),
    getCurrentCharacterName: () => '陆时时', getLastMessageId: () => 0, getChatMessages: () => [], substitudeMacros: v => v,
  };
  win.__UB_DIST_BASE__ = 'http://localhost:8000/dist/';
  win.fetch = async (input) => {
    const url = new URL(String(input), win.location.href);
    if (url.pathname.startsWith('/dist/')) {
      const raw = await readFile(new URL('.' + url.pathname, root), 'utf8');
      return { ok: true, status: 200, json: async () => JSON.parse(raw), text: async () => raw };
    }
    return { ok: false, status: 404, json: async () => ({}), text: async () => '' };
  };

  try {
    const wrap = win.document.createElement('div');
    wrap.id = 'ac-statusbar-wrapper';
    wrap.innerHTML = await readFile(new URL('dist/statusbar.html', root), 'utf8');
    win.document.body.append(wrap);
    const built = await build({
      absWorkingDir: fileURLToPath(root),
      entryPoints: ['dist/index.js'],
      bundle: true,
      write: false,
      format: 'iife',
      platform: 'browser',
      target: 'es2022',
      logLevel: 'silent',
    });
    win.eval(built.outputFiles[0].text);
    await new Promise(r => setTimeout(r, 420));

    const sb = win.document.getElementById('ac-statusbar-wrapper');
    assert.ok(sb, '状态栏应挂载');
    assert.ok(sb.querySelector('#ac-diary-btn'), '应保留日记按钮');
    assert.equal(sb.querySelector('#ac-past-exp-btn'), null, '不应再渲染往事按钮');
    assert.equal(sb.querySelector('.ub-tavern-protag-sub')?.textContent, '男/17', '主角应自动推算并显示 性别/年龄');
    const npcTags = Array.from(sb.querySelectorAll('.ub-tavern-tag')).map(e => e.textContent);
    assert.ok(npcTags.includes('女/17'), `恋爱对象徽章应包含 女/17，实际为 ${JSON.stringify(npcTags)}`);

    sb.querySelector('#ac-chronicle-btn')?.click();
    await new Promise(r => setTimeout(r, 120));
    assert.equal(win.document.querySelectorAll('.chronicle-timeline-entry').length, 1, '无 queryTableRows 时纪要应通过缓存回退渲染出 1 条');

    sb.querySelector('#ac-memo-head-btn')?.click();
    await new Promise(r => setTimeout(r, 60));
    win.document.querySelector('.memo-list-item')?.click();
    await new Promise(r => setTimeout(r, 60));
    assert.equal(win.document.querySelector('#memoDeleteBtn')?.className, 'item-discard-btn');

    sb.querySelector('#ac-diary-btn')?.click();
    await new Promise(r => setTimeout(r, 60));
    assert.equal(win.document.querySelectorAll('.diary-list-item').length, 1);
    win.document.querySelector('.diary-list-item')?.click();
    await new Promise(r => setTimeout(r, 60));
    assert.ok(win.document.querySelector('.diary-notebook'));
    assert.ok(win.document.querySelector('.diary-detail-popup')?.textContent?.includes('AM0001'));

    sb.querySelector('#ac-item-head-btn')?.click();
    await new Promise(r => setTimeout(r, 40));
    assert.equal(win.document.querySelectorAll('.item-list-item').length, 1);

    sb.querySelector('#ac-mission-head-btn')?.click();
    await new Promise(r => setTimeout(r, 40));
    assert.equal(win.document.querySelectorAll('.mission-list-item').length, 1);

    sb.querySelector('#ac-char-name')?.click();
    await new Promise(r => setTimeout(r, 60));
    assert.ok(win.document.querySelector('.char-hub-popup')?.textContent?.includes('角色日记'));

    sb.querySelector('#ac-intimate-btn')?.click();
    await new Promise(r => setTimeout(r, 80));
    assert.ok(win.document.querySelector('.ub-intimate-modal'));

    assert.deepEqual(errs, [], '端到端渲染期间不应产生 console.error 或错误提示');
  } finally {
    await win.__SL_DISPOSE__?.();
    win.close();
  }
});

test('V4.014 对标检查：渲染签名覆盖 V5.1 新表名且去重，memo-goals 写入匹配 V5.1 备忘录列', async () => {
  const dm = await readFile(new URL('src/unified-statusbar/core/data-manager.ts', root), 'utf8');
  for (const name of ['重要角色表', '人物关系表', '任务表', '纪要表']) {
    assert.ok(dm.includes(`'${name}'`), `RENDER_SIGNATURE_TABLES 应包含 ${name}`);
  }
  assert.match(dm, /const sheet = getSheetByName\(tableName\);/);
  assert.match(dm, /if \(seenSheets\.has\(sheet\)\) continue;/);

  const hb = await readFile(new URL('src/unified-statusbar/renderers/statusbar-parts.ts', root), 'utf8');
  assert.match(hb, /const fallbackTable = loverRowIdx !== -1 \? '恋爱对象表' : '重要角色表';/);

  const mg = await readFile(new URL('src/unified-statusbar/core/memo-goals.ts', root), 'utf8');
  assert.match(mg, /'当前状态': '进行中'/);
  assert.match(mg, /'重要程度': '普通'/);
});
