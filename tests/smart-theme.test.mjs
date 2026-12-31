import test from 'node:test';
import assert from 'node:assert/strict';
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

const constants = await loadTs('src/unified-statusbar/core/constants.ts');
const tavernStyle = await loadTs('src/unified-statusbar/styles/tavern.ts');

test('STYLE_LABELS 包含酒馆原生（tavern）主题且位于首位', () => {
  assert.equal(constants.STYLE_LABELS.tavern, '酒馆原生');
  assert.equal(Object.keys(constants.STYLE_LABELS)[0], 'tavern');
  assert.equal(constants.DB_TEMPLATE_FILE, '色色灵感数据库模板V5.3.json');
  assert.equal(constants.DB_TEMPLATE_VERSION, 'V5.3');
});

test('tavernCSS 完整桥接 SillyTavern SmartTheme 变量并支持选项栏 CoC7 徽标样式', () => {
  const css = tavernStyle.tavernCSS;
  for (const token of [
    '--SmartThemeBodyColor',
    '--SmartThemeBlurTintColor',
    '--SmartThemeChatTintColor',
    '--SmartThemeBorderColor',
    '--SmartThemeQuoteColor',
    '--SmartThemeEmColor',
    '--SmartThemeFontFamily',
    '--SmartThemeShadowColor',
  ]) {
    assert.ok(css.includes(token), `tavernCSS 缺少 SmartTheme 变量：${token}`);
  }
  assert.ok(css.includes('.ub-tavern-bento'), '缺少 Bento 布局样式');
  assert.ok(css.includes('.option-dice-badge'), '缺少 CoC7 骰子徽标样式');
});
