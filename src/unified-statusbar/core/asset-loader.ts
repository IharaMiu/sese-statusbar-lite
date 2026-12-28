// ===== 外置静态资源加载器（dist/data/* 与 dist/themes/*）=====
// 配合 root index.js 设置的 window.__UB_DIST_BASE__ 按需拉取大型 JSON 与非默认主题 CSS，
// 将 dist/index.js 体积压低至极简水平，同时保持浏览器单文件入口与 JSDOM 冒烟测试兼容。

declare global {
  // 由 scripts/build.mjs 在浏览器打包时注入为 true；Node 直接测试时为 undefined
  // eslint-disable-next-line no-var
  var __UB_EXTERNAL_ASSETS__: boolean | undefined;
}

export function isExternalAssetBuild(): boolean {
  try {
    return typeof __UB_EXTERNAL_ASSETS__ !== 'undefined' && __UB_EXTERNAL_ASSETS__ === true;
  } catch {
    return false;
  }
}

export function getDistBaseUrl(): string {
  try {
    const own = (window as any)?.__UB_DIST_BASE__;
    if (typeof own === 'string' && own) return own;
  } catch { /* ignore */ }
  try {
    const parentBase = (window.parent as any)?.__UB_DIST_BASE__;
    if (typeof parentBase === 'string' && parentBase) return parentBase;
  } catch { /* cross-origin */ }
  return './dist/';
}

export function resolveDistAssetUrl(relPath: string): string {
  const clean = String(relPath || '').replace(/^\/+/, '');
  const base = getDistBaseUrl();
  try {
    return new URL(clean, base).href;
  } catch {
    return (base.endsWith('/') ? base : `${base}/`) + clean;
  }
}

export async function fetchDistJson<T = unknown>(relPath: string): Promise<T> {
  const url = resolveDistAssetUrl(relPath);
  const res = await fetch(url);
  if (!res.ok) throw new Error(`加载资源失败 ${relPath} (HTTP ${res.status})`);
  return res.json() as Promise<T>;
}

export async function fetchDistText(relPath: string): Promise<string> {
  const url = resolveDistAssetUrl(relPath);
  const res = await fetch(url);
  if (!res.ok) throw new Error(`加载资源失败 ${relPath} (HTTP ${res.status})`);
  return res.text();
}
