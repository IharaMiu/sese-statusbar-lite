import assert from 'node:assert/strict';
import test from 'node:test';
import fs from 'node:fs';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
import jquery from 'jquery';
import { JSDOM, VirtualConsole } from 'jsdom';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ALL_STYLES = ['tavern', 'ancient', 'flirtatious', 'minimal', 'sweet', 'xianxia', 'bridge', 'ios'];

test('config-store and config-panel support tavern notifyEffect', () => {
  const cfgSrc = fs.readFileSync(
    path.join(rootDir, 'src/unified-statusbar/core/config-store.ts'),
    'utf8',
  );
  assert.match(cfgSrc, /export type NotifyEffect = 'tavern' \| 'porcelain' \| 'inkglass' \| 'auto' \| 'original'/);
  assert.match(cfgSrc, /cfg\.notifyEffect === 'tavern'/);

  const panelSrc = fs.readFileSync(
    path.join(rootDir, 'src/unified-statusbar/panels/config-panel.ts'),
    'utf8',
  );
  assert.match(panelSrc, /<option value="tavern"/);
  assert.match(panelSrc, /酒馆原生（跟随酒馆主题）/);
  assert.match(panelSrc, /v !== 'tavern' && v !== 'porcelain'/);
});

test('notify-base defines THEME_RING.tavern, ub-skin-tavern, and keeps zero runtime imports', () => {
  const notifySrc = fs.readFileSync(
    path.join(rootDir, 'src/unified-statusbar/styles/notify-base.ts'),
    'utf8',
  );
  assert.match(notifySrc, /tavern:\s*\{\s*rs:\s*'var\(--SmartThemeQuoteColor/);
  assert.match(notifySrc, /#toast-container\.ub-notify-container\.ub-skin-tavern/);
  assert.match(notifySrc, /#toast-container\.ub-notify-container\.ub-skin-tavern\.ub-host-light/);
  assert.match(notifySrc, /export type NotifyEffectMode = 'tavern' \| 'porcelain' \| 'inkglass' \| 'auto' \| 'original'/);
  assert.match(notifySrc, /function _probeHostDark\(\)/);
  // Zero runtime imports contract (only `import { type ... }`)
  const imports = notifySrc.match(/^import\s.+$/gm) || [];
  for (const imp of imports) {
    assert.match(imp, /^import\s+\{\s*type\s+/, `notify-base must stay type-only imports: ${imp}`);
  }

  const achNotifySrc = fs.readFileSync(
    path.join(rootDir, 'src/unified-statusbar/renderers/achievement-notify.ts'),
    'utf8',
  );
  assert.match(achNotifySrc, /\.ub-an-theme-tavern \.ub-an-card/);
  assert.match(achNotifySrc, /'ub-an-theme-tavern'/);

  const achUiSrc = fs.readFileSync(
    path.join(rootDir, 'src/unified-statusbar/renderers/achievement-ui.ts'),
    'utf8',
  );
  assert.match(achUiSrc, /\.ach-popup\.ach-theme-tavern/);
});

test('INTIMATE_PANEL_CSS covers all 8 frontend themes (light + dark) and host control shield', () => {
  const cssSrc = fs.readFileSync(
    path.join(rootDir, 'src/unified-statusbar/styles/intimate-panel.ts'),
    'utf8',
  );
  assert.match(cssSrc, /\.ub-intimate-modal button\s*\{/);
  assert.match(cssSrc, /\.ub-intimate-modal select\s*\{/);
  for (const style of ALL_STYLES) {
    assert.match(cssSrc, new RegExp(`\\.ub-intimate-modal\\.ub-intimate-theme-${style}\\s*\\{`), `missing light theme for ${style}`);
    assert.match(cssSrc, new RegExp(`\\.ub-intimate-modal\\.ub-intimate-theme-${style}\\.dark\\s*\\{`), `missing dark theme for ${style}`);
  }
  const panelSrc = fs.readFileSync(
    path.join(rootDir, 'src/unified-statusbar/renderers/intimate-panel.ts'),
    'utf8',
  );
  assert.match(panelSrc, /function applyIntimateThemeClass/);
  assert.match(panelSrc, /ub-intimate-theme-\$\{themeStyle\}/);
  assert.match(panelSrc, /markPopupShown\(\)/);
  assert.match(panelSrc, /mousedownOnBackdrop/);
});

test('all 8 frontend themes cover detail tab persistence, tavern rules, and host CSS shield', () => {
  const baseSrc = fs.readFileSync(
    path.join(rootDir, 'src/unified-statusbar/styles/base.ts'),
    'utf8',
  );
  assert.match(baseSrc, /:where\(#ac-statusbar-wrapper\) button/);
  assert.match(baseSrc, /\.ub-hl-tavern/);

  const beyondSrc = fs.readFileSync(
    path.join(rootDir, 'src/unified-statusbar/styles/beyond-lens-base.ts'),
    'utf8',
  );
  assert.match(beyondSrc, /\.beyond-theme-tavern/);

  const decisionSrc = fs.readFileSync(
    path.join(rootDir, 'src/unified-statusbar/styles/decision-base.ts'),
    'utf8',
  );
  assert.match(decisionSrc, /\.ub-decision-theme-tavern/);
  assert.match(decisionSrc, /\.ub-decision-theme-ios/);

  const indexSrc = fs.readFileSync(
    path.join(rootDir, 'src/unified-statusbar/index.ts'),
    'utf8',
  );
  assert.match(indexSrc, /function syncWrapperThemeClasses/);
  assert.match(indexSrc, /async function ensureThemeCSSLoaded/);
  assert.match(indexSrc, /_activeDetailTab = 'body'/);
  assert.match(indexSrc, /attr\('aria-selected', 'true'\)/);
  assert.match(indexSrc, /#mc-switch-body/);

  for (const rel of [
    'src/unified-statusbar/renderers/tavern-statusbar.ts',
    'src/unified-statusbar/renderers/literary-statusbar.ts',
    'src/unified-statusbar/renderers/bridge-statusbar.ts',
    'src/unified-statusbar/renderers/ios-statusbar.ts',
    'src/unified-statusbar/renderers/html-builder.ts',
  ]) {
    const src = fs.readFileSync(path.join(rootDir, rel), 'utf8');
    assert.match(src, /_activeDetailTab === 'body'/, `${rel} should read _activeDetailTab`);
  }
});

test('real bundle cycles cleanly through all styles including minimal and back with zero ReferenceErrors', async () => {
  const errors = [];
  const vc = new VirtualConsole();
  vc.on('jsdomError', (e) => {
    if (!String(e.message).includes('Could not parse CSS stylesheet')) errors.push(e.stack || e.message);
  });
  const dom = new JSDOM('<!doctype html><body><div id="extensions_settings"></div><div id="sheld"><div id="chat"></div></div><form id="send_form"></form></body>', {
    url: 'http://localhost:8000', runScripts: 'outside-only', pretendToBeVisual: true, virtualConsole: vc,
  });
  const win = dom.window;
  win.addEventListener('error', (e) => errors.push(String(e.error || e.message)));
  win.addEventListener('unhandledrejection', (e) => errors.push(String(e.reason)));

  const tpl = JSON.parse(await readFile(path.join(rootDir, 'dist/data/db-template-v4.json'), 'utf8'));
  const pushByHeaders = (sheet, values) => {
    const headers = sheet.content[0] || [];
    sheet.content.push(headers.map((h) => values[h] ?? ''));
  };
  for (const [k, s] of Object.entries(tpl)) {
    if (!k.startsWith('sheet_') || !Array.isArray(s.content)) continue;
    if (s.name === '全局数据表') {
      pushByHeaders(s, { row_id: '1', '当前详细地点': '伊原公寓-卧室', '当前时间': '滕纳普尔历468年·暑假第一天 09:50', '天数': '1', '聚焦镜头': '卧室', '是否色色': '否' });
    }
    if (s.name === '主角信息') {
      pushByHeaders(s, { row_id: '1', '姓名': '伊原', '性别/年龄': '男/20', '自身状态': '清晨赖床中' });
    }
    if (s.name === '在场角色表') {
      pushByHeaders(s, { row_id: '1', '姓名': '莉莉娅', '情绪': '愉悦', '当前状态': '侧躺事后余韵', '下一步打算': '休息', '内心想法': '小腿有点酸', '当前穿搭': '白色吊带睡裙', '上装': '吊带', '下体': '湿润' });
    }
    if (s.name === '重要角色表') {
      pushByHeaders(s, { row_id: '1', '姓名': '莉莉娅', '性别/年龄': '女/19', '角色定位': '恋人', '对主角态度': '亲密依恋', '在场状态': '在场', '所在地点': '伊原公寓-卧室', '当前衣着/装扮': '吊带睡裙' });
    }
  }
  win.AutoCardUpdaterAPI = { exportTableAsJson: () => tpl, registerTableUpdateCallback: () => {} };
  const events = new Map();
  win.SillyTavern = { getContext: () => ({
    chat: [{}], chatId: 'test-chat', characterId: 0, groupId: null, characters: [{ name: '莉莉娅' }], chatMetadata: {},
    extensionSettings: {}, eventSource: { on(n, f){ if(!events.has(n)) events.set(n,new Set()); events.get(n).add(f); }, off(){}, once(){} },
    eventTypes: new Proxy({}, { get: (_, n) => n }),
    getRequestHeaders: () => ({}), saveSettingsDebounced(){}, async saveMetadata(){}, name1: '伊原', name2: '莉莉娅',
  })};
  win.$ = win.jQuery = jquery(win);
  win.TextEncoder = TextEncoder;
  win.TextDecoder = TextDecoder;
  win.structuredClone = structuredClone;
  win.toastr = Object.fromEntries(['info', 'warning', 'error', 'success', 'clear', 'remove'].map(n => [n, () => win.$('<div>')]));
  win.matchMedia = () => ({ matches: true, addEventListener() {}, removeEventListener() {} });
  win.ResizeObserver = class { observe() {} unobserve() {} disconnect() {} };
  win.IntersectionObserver = class { observe() {} unobserve() {} disconnect() {} };
  win.TavernHelper = {
    generateRaw: async () => '', generate: async () => '', injectPrompts() {}, uninjectPrompts() {}, stopGenerationById() {},
    getWorldbook: async () => [], replaceWorldbook: async () => {}, getWorldbookNames: () => [],
    getCharWorldbookNames: () => ({ primary: null, additional: [] }), getTavernRegexes: () => [], replaceTavernRegexes: async () => {},
    getVariables: () => ({}), getAllVariables: () => ({}), getCurrentCharacterName: () => '莉莉娅', getLastMessageId: () => 0,
    getChatMessages: () => [], substitudeMacros: v => v,
  };
  win.__UB_DIST_BASE__ = 'http://localhost:8000/dist/';
  win.fetch = async (input) => {
    const url = new URL(String(input), win.location.href);
    if (url.pathname.startsWith('/dist/')) {
      const raw = await readFile(path.join(rootDir, url.pathname.replace(/^\/+/, '')), 'utf8');
      return { ok: true, status: 200, json: async () => JSON.parse(raw), text: async () => raw };
    }
    return { ok: false, status: 404, json: async () => ({}), text: async () => '' };
  };

  try {
    const wrapper = win.document.createElement('div');
    wrapper.id = 'ac-statusbar-wrapper';
    wrapper.innerHTML = await readFile(path.join(rootDir, 'dist/statusbar.html'), 'utf8');
    win.document.body.append(wrapper);
    const built = await build({
      absWorkingDir: rootDir,
      entryPoints: ['dist/index.js'],
      bundle: true,
      write: false,
      format: 'iife',
      platform: 'browser',
      target: 'es2022',
      logLevel: 'silent',
    });
    win.eval(built.outputFiles[0].text);
    await new Promise(r => setTimeout(r, 350));

    win.document.getElementById('ac-persistent-settings').click();
    await new Promise(r => setTimeout(r, 80));
    const sel = win.document.getElementById('styleSelector');
    assert.ok(sel, 'styleSelector should exist');

    for (const val of ['literary', 'flirtatious', 'sweet', 'bridge', 'ios', 'minimal', 'literary', 'tavern']) {
      sel.value = val;
      sel.dispatchEvent(new win.Event('change', { bubbles: true }));
      const ac = win.document.getElementById('ac-content');
      const mc = win.document.querySelector('.minimal-container');
      const deadline = Date.now() + 1500;
      while (Date.now() < deadline && (ac.classList.contains('ub-theme-switching') || mc.classList.contains('ub-theme-switching'))) {
        await new Promise(r => setTimeout(r, 25));
      }
      assert.equal(ac.classList.contains('ub-theme-switching'), false, `${val}: #ac-content stuck in ub-theme-switching`);
      assert.equal(mc.classList.contains('ub-theme-switching'), false, `${val}: .minimal-container stuck in ub-theme-switching`);
      if (val === 'minimal') {
        assert.equal(ac.style.display, 'none', 'minimal should hide #ac-content');
        assert.equal(mc.style.display, '', 'minimal should show .minimal-container');
        assert.match(win.document.getElementById('sys-location').textContent || '', /伊原公寓/, 'minimal location should render');
        assert.match(win.document.getElementById('present-chars-container').innerHTML, /莉莉娅|侧躺事后余韵/, 'minimal present char card should render');
        assert.match(win.document.getElementById('present-chars-container').innerHTML, /角色动态/, 'minimal dynamics section should render');
      } else {
        assert.equal(mc.style.display, 'none', `${val} should hide .minimal-container`);
        assert.equal(ac.style.display, '', `${val} should show #ac-content`);
        assert.ok(ac.innerHTML.length > 500, `${val} should render non-empty #ac-content`);
        assert.match(ac.innerHTML, /莉莉娅/, `${val} should render active character`);
      }
    }
    assert.deepEqual(errors, [], `unexpected runtime errors: ${errors.join('\n')}`);
  } finally {
    win.close();
  }
});

test('sweet and bridge CSS do not bind theme dark variables to host body.dark-mode', () => {
  const sweetCss = fs.readFileSync(path.join(rootDir, 'dist/themes/sweet.css'), 'utf8');
  const bridgeCss = fs.readFileSync(path.join(rootDir, 'dist/themes/bridge.css'), 'utf8');

  assert.doesNotMatch(sweetCss, /body\.dark-mode\s*\{[^}]*--sweet-(?:bg|card|text|border)/);
  assert.match(sweetCss, /\.statusbar-wrapper\.style-sweet\.dark/);
  assert.match(sweetCss, /#ac-content\.dark/);
  assert.match(sweetCss, /\.panel-overlay\.dark/);

  assert.doesNotMatch(bridgeCss, /body\.dark-mode[\s,]*[^{]*\{[^}]*--bridge-(?:bg|panel|text|line)/);
  assert.match(bridgeCss, /\.statusbar-wrapper\.style-bridge\.dark/);
  assert.match(bridgeCss, /#ac-content\.dark/);
  assert.match(bridgeCss, /\.panel-overlay\.dark/);
});

test('character relation graph preserves protagonist edges, infers natural language attitude, and uses tt-blob safe avatars', () => {
  const relModel = fs.readFileSync(path.join(rootDir, 'src/unified-statusbar/core/character-relation-model.ts'), 'utf8');
  assert.doesNotMatch(relModel, /\.filter\(relation => !protagonistName \|\| \(relation\.charA !== protagonistName && relation\.charB !== protagonistName\)\)/);
  assert.match(relModel, /function inferProtagonistRelationLabel/);

  const relPopup = fs.readFileSync(path.join(rootDir, 'src/unified-statusbar/renderers/character-relation-graph-popup.ts'), 'utf8');
  assert.match(relPopup, /resolveDisplayImageUrl/);
  assert.match(relPopup, /buildDisplayImageSrcAttrs/);
  assert.match(relPopup, /getCachedDisplayImageUrl/);
});

test('db-viewer cards fix long-entry clipping and avoid bare .dark-mode selectors across all themes', () => {
  const baseSrc = fs.readFileSync(path.join(rootDir, 'src/unified-statusbar/styles/base.ts'), 'utf8');
  assert.match(baseSrc, /\.db-cards\{[^}]*align-items:flex-start/);
  assert.match(baseSrc, /\.db-card\{[^}]*min-width:0/);
  assert.doesNotMatch(baseSrc, /(^|[,}\s])\.dark-mode\s+\.db-card(?![\w-])/m);
  for (const theme of ['ancient', 'flirtatious', 'minimal', 'sweet', 'xianxia', 'bridge', 'ios']) {
    const css = fs.readFileSync(path.join(rootDir, `dist/themes/${theme}.css`), 'utf8');
    assert.match(css, /\.db-cards\{[^}]*align-items:flex-start/, `${theme} missing align-items:flex-start on .db-cards`);
    assert.match(css, /\.db-card\{[^}]*min-width:0/, `${theme} missing min-width:0 on .db-card`);
    assert.doesNotMatch(css, /(^|[,}\s])\.dark-mode\s+\./m, `${theme} has bare .dark-mode selector`);
  }
});
