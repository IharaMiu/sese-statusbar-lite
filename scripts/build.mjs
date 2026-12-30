import { build, transform } from 'esbuild';
import { readFile, writeFile, mkdir, copyFile, rm } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = fileURLToPath(new URL('../', import.meta.url));
const pkg = JSON.parse(await readFile(path.join(root, 'package.json'), 'utf8'));

const distDir = path.join(root, 'dist');
const dataDir = path.join(distDir, 'data');
const themesDir = path.join(distDir, 'themes');
await mkdir(dataDir, { recursive: true });
await mkdir(themesDir, { recursive: true });
await rm(path.join(distDir, 'chunks'), { recursive: true, force: true });

// 1. 导出外置大型静态 JSON 到 dist/data/（从 dist/index.js 剥离以大幅降低首屏加载体积）
const EXTERNAL_THEMES = ['ancient', 'flirtatious', 'minimal', 'sweet', 'xianxia', 'bridge', 'ios'];
if (pkg.sourceModule === 'unified-statusbar') {
  await copyFile(
    path.join(root, 'src/plays/worldbook-plays.json'),
    path.join(dataDir, 'worldbook-plays.json'),
  );
  await copyFile(
    path.join(root, 'src/unified-statusbar/achievements/achievements.json'),
    path.join(dataDir, 'achievements.json'),
  );
  await copyFile(
    path.join(root, 'src/unified-statusbar/docs/色色灵感数据库模板V5.1.json'),
    path.join(dataDir, 'db-template-v4.json'),
  );
  await copyFile(
    path.join(root, 'src/unified-statusbar/docs/色色灵感数据库模板V5.1-分组版.json'),
    path.join(dataDir, 'db-template-v4-grouped.json'),
  );
  await copyFile(
    path.join(root, 'src/unified-statusbar/docs/intimate-womb-images.json'),
    path.join(dataDir, 'intimate-womb-images.json'),
  );

  // 2. 提取 7 个非默认主题 CSS 到 dist/themes/<style>.css（tavern 主题保留内联确保零闪烁首屏）
  for (const style of EXTERNAL_THEMES) {
    const res = await build({
      absWorkingDir: root,
      entryPoints: [`src/unified-statusbar/styles/${style}.ts`],
      bundle: true,
      write: false,
      format: 'cjs',
      platform: 'node',
      target: 'es2022',
      charset: 'utf8',
    });
    const code = res.outputFiles[0].text;
    const mod = { exports: {} };
    const fn = new Function('exports', 'module', code);
    fn(mod.exports, mod);
    const cssText = mod.exports[`${style}CSS`];
    if (typeof cssText !== 'string') {
      throw new Error(`无法提取主题样式 ${style}CSS`);
    }
    const minRes = await transform(cssText, { loader: 'css', minify: true });
    await writeFile(path.join(themesDir, `${style}.css`), minRes.code, 'utf8');
  }
}

// 3. esbuild 插件：打包浏览器产物时将已外置的 JSON / 主题样式替换为轻量占位，由运行时 fetch 按需加载
const externalAssetsPlugin = {
  name: 'ub-external-assets',
  setup(b) {
    b.onResolve({ filter: /worldbook-plays\.json$/ }, (args) => ({
      path: args.path,
      namespace: 'ub-stub-plays',
    }));
    b.onLoad({ filter: /.*/, namespace: 'ub-stub-plays' }, () => ({
      contents: JSON.stringify({ categories: ['体位', '多人体位', '侍奉', '场景', '附加玩法'], plays: [] }),
      loader: 'json',
    }));

    b.onResolve({ filter: /achievements\.json$/ }, (args) => ({
      path: args.path,
      namespace: 'ub-stub-empty-json',
    }));
    b.onResolve({ filter: /色色灵感数据库模板V\d+\.\d+\.json$/ }, (args) => ({
      path: args.path,
      namespace: 'ub-stub-empty-json',
    }));
    b.onLoad({ filter: /.*/, namespace: 'ub-stub-empty-json' }, () => ({
      contents: '{}',
      loader: 'json',
    }));

    const themeRe = new RegExp(`[/\\\\]styles[/\\\\](${EXTERNAL_THEMES.join('|')})(?:\\.ts)?$`);
    b.onResolve({ filter: /^\.\/styles\/(ancient|flirtatious|minimal|sweet|xianxia|bridge|ios)$/ }, (args) => ({
      path: args.path.replace('./styles/', ''),
      namespace: 'ub-stub-theme',
    }));
    b.onResolve({ filter: themeRe }, (args) => {
      const m = args.path.match(themeRe);
      return { path: m ? m[1] : 'unknown', namespace: 'ub-stub-theme' };
    });
    b.onLoad({ filter: /.*/, namespace: 'ub-stub-theme' }, (args) => ({
      contents: `export const ${args.path}CSS = '';`,
      loader: 'js',
    }));
  },
};

// 4. esbuild 插件：压缩 styles/*.ts 中不含插值的静态 CSS 模板字面量（去掉大量注释与空白）
const externalThemeSet = new Set(EXTERNAL_THEMES);
const minifyInlineCssPlugin = {
  name: 'ub-minify-inline-css',
  setup(b) {
    b.onLoad({ filter: /[/\\]styles[/\\][^/\\]+\.ts$/ }, async (args) => {
      const base = path.basename(args.path, '.ts');
      if (externalThemeSet.has(base)) return null;
      const src = await readFile(args.path, 'utf8');
      const re = /(export\s+const\s+\w+\s*=\s*)`([^`$]*)`(\s*;)/g;
      const replacements = [];
      let m;
      while ((m = re.exec(src)) !== null) {
        const rawCss = m[2];
        if (!rawCss.includes('{') || !rawCss.includes(':')) continue;
        // 跳过含转义字符的特殊模板串，避免破坏反斜杠语义
        if (rawCss.includes('\\')) continue;
        try {
          const min = await transform(rawCss, { loader: 'css', minify: true });
          replacements.push({
            start: m.index,
            end: m.index + m[0].length,
            text: `${m[1]}${JSON.stringify(min.code)}${m[3]}`,
          });
        } catch {
          // 非纯 CSS 文本跳过，保持原样
        }
      }
      if (replacements.length === 0) return null;
      let out = '';
      let cursor = 0;
      for (const rep of replacements) {
        out += src.slice(cursor, rep.start) + rep.text;
        cursor = rep.end;
      }
      out += src.slice(cursor);
      return { contents: out, loader: 'ts', resolveDir: path.dirname(args.path) };
    });
  },
};

await build({
  absWorkingDir: root,
  entryPoints: [`src/${pkg.sourceModule}/index.ts`],
  outdir: 'dist',
  entryNames: 'index',
  chunkNames: 'chunks/[name]-[hash]',
  splitting: true,
  bundle: true,
  format: 'esm',
  platform: 'browser',
  target: 'es2022',
  charset: 'utf8',
  minify: true,
  legalComments: 'eof',
  logLevel: 'info',
  define: {
    __UB_EXTERNAL_ASSETS__: 'true',
  },
  plugins: pkg.sourceModule === 'unified-statusbar'
    ? [externalAssetsPlugin, minifyInlineCssPlugin]
    : [],
});

if (pkg.sourceModule === 'unified-statusbar') {
  const html = await readFile(path.join(root, 'src/unified-statusbar/index.html'), 'utf8');
  const body = html.match(/<body\b[^>]*>([\s\S]*?)<\/body>/i)?.[1];
  if (!body || !body.includes('id="ac-content"')) throw new Error('状态栏 HTML 模板缺失');
  await writeFile(path.join(distDir, 'statusbar.html'), body.trim() + '\n');
}
