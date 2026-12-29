// ===== SillyTavern 图片落盘共享边界 =====

import { padNumber } from './number';
import { escapeAttr } from './html-escape';
import {
  encodeSafeStoreToken,
  isTauriTavernStoreAvailable,
  ttDeleteBlob,
  ttGetBlob,
  ttSetBlob,
} from './tt-extension-store';

export const TT_BLOB_SCHEME = 'tt-blob://';

const MAX_BLOB_OBJECT_URLS = 120;
const blobObjectUrlCache = new Map<string, string>();
const blobResolveInflight = new Map<string, Promise<string>>();
let ttBlobObserverInstalled = false;

function touchBlobCache(key: string, url: string): void {
  if (blobObjectUrlCache.has(key)) blobObjectUrlCache.delete(key);
  blobObjectUrlCache.set(key, url);
}

function pruneBlobObjectUrlCache(): void {
  if (blobObjectUrlCache.size <= MAX_BLOB_OBJECT_URLS) return;
  const activeKeys = new Set<string>();
  if (typeof document !== 'undefined') {
    document.querySelectorAll('img[data-tt-blob-src]').forEach((el) => {
      const key = (el.getAttribute('data-tt-blob-src') || '').trim();
      if (key) activeKeys.add(key);
    });
  }
  for (const [key, url] of blobObjectUrlCache) {
    if (blobObjectUrlCache.size <= MAX_BLOB_OBJECT_URLS) break;
    if (activeKeys.has(key)) continue;
    try { URL.revokeObjectURL(url); } catch { /* ignore */ }
    blobObjectUrlCache.delete(key);
  }
}

export function isTtBlobImagePath(value: unknown): value is string {
  if (typeof value !== 'string') return false;
  const trimmed = value.trim();
  if (!trimmed.startsWith(TT_BLOB_SCHEME)) return false;
  const key = trimmed.slice(TT_BLOB_SCHEME.length);
  return /^[A-Za-z0-9_.-]+$/.test(key) && !key.includes('..');
}

function base64ToUint8Array(base64: string): Uint8Array {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

/** 同步读取已缓存的可展示 URL；`tt-blob://` 未缓存时返回空字符串，普通路径原样返回。 */
export function getCachedDisplayImageUrl(path: string): string {
  const trimmed = String(path || '').trim();
  if (!isTtBlobImagePath(trimmed)) return trimmed;
  const cached = blobObjectUrlCache.get(trimmed);
  if (cached) touchBlobCache(trimmed, cached);
  return cached || '';
}

/** 生成 `<img>` 的 src 属性片段：普通路径输出 `src="..."`；`tt-blob://` 未缓存时不输出无效 `src`，防止浏览器报协议错误或触发 `onerror` 自毁。 */
export function buildDisplayImageSrcAttrs(path: string): string {
  const trimmed = String(path || '').trim();
  if (!isTtBlobImagePath(trimmed)) return `src="${escapeAttr(trimmed)}"`;
  const cached = blobObjectUrlCache.get(trimmed);
  return cached
    ? `src="${escapeAttr(cached)}" data-tt-blob-src="${escapeAttr(trimmed)}"`
    : `data-tt-blob-src="${escapeAttr(trimmed)}"`;
}

/** 将 `tt-blob://<key>` 解析为可展示的 ObjectURL（带内存缓存与并发去重）；普通路径原样返回。 */
export async function resolveDisplayImageUrl(path: string): Promise<string> {
  const trimmed = String(path || '').trim();
  if (!isTtBlobImagePath(trimmed)) return trimmed;
  const cached = blobObjectUrlCache.get(trimmed);
  if (cached) {
    touchBlobCache(trimmed, cached);
    return cached;
  }
  const pending = blobResolveInflight.get(trimmed);
  if (pending) return pending;
  const task = (async () => {
    try {
      const key = trimmed.slice(TT_BLOB_SCHEME.length);
      const blob = await ttGetBlob(key);
      if (!blob) return '';
      const bytes = blob.data instanceof Uint8Array ? blob.data : new Uint8Array(blob.data);
      const url = URL.createObjectURL(new Blob([bytes.slice().buffer], { type: blob.contentType || 'image/png' }));
      touchBlobCache(trimmed, url);
      pruneBlobObjectUrlCache();
      return url;
    } catch (_e) {
      return '';
    } finally {
      blobResolveInflight.delete(trimmed);
    }
  })();
  blobResolveInflight.set(trimmed, task);
  return task;
}

/** 将单个 `<img src="tt-blob://...">` 或 `img[data-tt-blob-src^="tt-blob://"]` 异步水合为真实 ObjectURL。 */
export function hydrateTtBlobImageElement(img: HTMLImageElement): void {
  const attrSrc = (img.getAttribute('src') || '').trim();
  const dataSrc = (img.getAttribute('data-tt-blob-src') || '').trim();
  const raw = isTtBlobImagePath(attrSrc) ? attrSrc : (isTtBlobImagePath(dataSrc) ? dataSrc : '');
  if (!raw) return;

  if (dataSrc !== raw) {
    img.setAttribute('data-tt-blob-src', raw);
  }
  const cached = blobObjectUrlCache.get(raw);
  if (cached) {
    if (img.getAttribute('src') !== cached) {
      img.setAttribute('src', cached);
    }
    const parentEl = img.parentElement;
    if (parentEl && (parentEl.style.opacity === '0.3' || parentEl.style.opacity === '.3')) {
      parentEl.style.opacity = '';
    }
    return;
  }
  // 未命中缓存时先移除无效协议 src，避免浏览器报 protocol 错误并误触发 onerror
  if (isTtBlobImagePath(attrSrc)) {
    img.removeAttribute('src');
  }
  void resolveDisplayImageUrl(raw).then((resolved) => {
    if (!resolved) return;
    if (!img.isConnected) return;
    if (img.getAttribute('data-tt-blob-src') !== raw) return;
    img.setAttribute('src', resolved);
    const parentEl = img.parentElement;
    if (parentEl && (parentEl.style.opacity === '0.3' || parentEl.style.opacity === '.3')) {
      parentEl.style.opacity = '';
    }
  });
}

function hydrateTtBlobImagesInNode(node: Node): void {
  if (node instanceof HTMLImageElement) {
    hydrateTtBlobImageElement(node);
    return;
  }
  if (node instanceof Element || node instanceof Document) {
    const imgs = node.querySelectorAll('img[src^="tt-blob://"], img[data-tt-blob-src^="tt-blob://"]');
    imgs.forEach((el) => hydrateTtBlobImageElement(el as HTMLImageElement));
  }
}

function isInsideStreamingChat(node: Node): boolean {
  const el = node instanceof Element ? node : node.parentElement;
  if (!el || typeof el.closest !== 'function') return false;
  if (!el.closest('#chat')) return false;
  return !el.closest('#ac-statusbar-wrapper, #ac-content, .minimal-container, .panel-overlay, .nsfw-overlay, .settings-overlay');
}

/** 安装全局 `tt-blob://` 图片自动解析观察器（幂等），让所有同步渲染模板里的 `<img>` 自动显示 TT Blob。 */
export function installTtBlobImageObserver(root?: Document | HTMLElement): () => void {
  if (typeof window === 'undefined' || typeof document === 'undefined' || typeof MutationObserver === 'undefined') {
    return () => {};
  }
  // 原版网页 SillyTavern（非 TauriTavern）不挂载全局 MutationObserver，避免 AI 流式输出期无效扫描
  if (!root && !isTauriTavernStoreAvailable()) {
    return () => {};
  }
  const target = root || document.body || document.documentElement;
  if (!target) return () => {};
  if (!root && ttBlobObserverInstalled) {
    hydrateTtBlobImagesInNode(document);
    return () => {};
  }
  if (!root) ttBlobObserverInstalled = true;

  hydrateTtBlobImagesInNode(target);

  const observer = new MutationObserver((mutations) => {
    for (const m of mutations) {
      if (m.type === 'attributes') {
        if (m.target instanceof HTMLImageElement) {
          hydrateTtBlobImageElement(m.target);
        }
      } else if (m.type === 'childList') {
        const streamingChat = isInsideStreamingChat(m.target);
        m.addedNodes.forEach((n) => {
          if (!(n instanceof Element)) return;
          if (streamingChat && !(n instanceof HTMLImageElement)) return;
          hydrateTtBlobImagesInNode(n);
        });
      }
    }
  });
  observer.observe(target, {
    subtree: true,
    childList: true,
    attributes: true,
    attributeFilter: ['src', 'data-tt-blob-src'],
  });
  return () => {
    observer.disconnect();
    if (!root) ttBlobObserverInstalled = false;
  };
}

export interface ImageStorageResult {
  path: string | null;
  error?: string;
}

export type DeleteStoredImageResult =
  | { ok: true }
  | { ok: false; error: string };

export interface ImageStorageDeps {
  fetchFn: typeof fetch;
  getRequestHeaders: () => Record<string, string>;
  getCharName: () => string;
  now: () => Date;
}

export interface ImageStorage {
  uploadGeneratedImage(dataUrl: string, namespace: string, filenameStem: string): Promise<ImageStorageResult>;
  deleteStoredImage(path: string): Promise<DeleteStoredImageResult>;
}

function getSillyTavernContext(): any {
  let st: any = null;
  try {
    st = (window as any).SillyTavern
      || (window.parent as any).SillyTavern
      || (window as any).TavernHelper?.SillyTavern
      || (window.parent as any).TavernHelper?.SillyTavern;
  } catch (_e) { /* cross-origin or non-browser */ }
  if (!st) return null;
  if (typeof st.getContext === 'function') {
    try { return st.getContext(); } catch (_e) { /* fall through */ }
  }
  return st;
}

function defaultRequestHeaders(): Record<string, string> {
  const st = getSillyTavernContext();
  if (st && typeof st.getRequestHeaders === 'function') return st.getRequestHeaders();
  throw new Error('无法访问 SillyTavern 请求头（getRequestHeaders）');
}

function defaultCharName(): string {
  try {
    const parentSt = typeof parent !== 'undefined' ? (parent as any).SillyTavern : null;
    const windowSt = typeof window !== 'undefined' ? (window as any).SillyTavern : null;
    const st = parentSt || windowSt;
    if (st && typeof st.name2 === 'function') return st.name2() || 'unified-statusbar';
    if (st && typeof st.name2 === 'string') return st.name2 || 'unified-statusbar';
  } catch (_e) { /* ignore */ }
  return 'unified-statusbar';
}

function sanitizeFilenamePart(value: string, fallback: string): string {
  const cleaned = String(value || '')
    .replace(/[\/\\:*?"<>|\u0000-\u001f]/g, '_')
    .trim()
    .replace(/\s+/g, '_')
    .slice(0, 80);
  return cleaned || fallback;
}

function filenameTimestamp(date: Date): string {
  return `${date.getFullYear()}-${padNumber(date.getMonth() + 1)}-${padNumber(date.getDate())}`
    + `@${padNumber(date.getHours())}h${padNumber(date.getMinutes())}m${padNumber(date.getSeconds())}s`
    + `${padNumber(date.getMilliseconds(), 3)}ms`;
}

export function isSafeStoredImagePath(value: unknown): value is string {
  if (isTtBlobImagePath(value)) return true;
  if (typeof value !== 'string') return false;
  const path = value.trim();
  if (!path || path.length > 2048 || /[\u0000-\u001f]/.test(path)) return false;
  if (/^(?:data|javascript|file|https?):/i.test(path)) return false;
  const withoutQuery = path.split(/[?#]/, 1)[0].replace(/\\/g, '/');
  if (withoutQuery.split('/').some(segment => segment === '..')) return false;
  return true;
}

const STATUSBAR_IMAGE_PREFIX = 'user/images/unified-statusbar/';

/** Exact ownership boundary for files this plugin is allowed to delete. */
export function isOwnedStatusbarImagePath(value: unknown): value is string {
  if (isTtBlobImagePath(value)) return true;
  if (typeof value !== 'string' || value !== value.trim()) return false;
  // SillyTavern 的 clientRelativePath 返回带前导 '/' 的路径（'/user/images/...'），此处兼容
  const normalized = value.startsWith('/') ? value.slice(1) : value;
  if (!normalized.startsWith(STATUSBAR_IMAGE_PREFIX) || normalized.length > 2048) return false;
  if (/[\\?#\u0000-\u001f]/.test(normalized)) return false;
  const basename = normalized.slice(STATUSBAR_IMAGE_PREFIX.length);
  if (!basename || basename === '.' || basename === '..' || basename.includes('/')) return false;
  return true;
}

/** Map rollback GC may delete only its own map-scene_* files. */
export function isOwnedMapSceneImagePath(value: unknown): value is string {
  if (isTtBlobImagePath(value)) return value.trim().slice(TT_BLOB_SCHEME.length).startsWith('map-scene_');
  if (!isOwnedStatusbarImagePath(value)) return false;
  const normalized = typeof value === 'string' && value.startsWith('/') ? value.slice(1) : value as string;
  const basename = normalized.slice(STATUSBAR_IMAGE_PREFIX.length);
  // scene stem 已剔非 ASCII，但时间戳含 @（与 story-image 同根因，@ 必须放行否则 GC 永远拒收）
  return /^map-scene_[A-Za-z0-9_.@-]+$/.test(basename);
}

/** Story-image gallery may delete only its own story-image_* files. */
export function isOwnedStoryImagePath(value: unknown): value is string {
  if (isTtBlobImagePath(value)) return value.trim().slice(TT_BLOB_SCHEME.length).startsWith('story-image_');
  if (!isOwnedStatusbarImagePath(value)) return false;
  const normalized = typeof value === 'string' && value.startsWith('/') ? value.slice(1) : value as string;
  const basename = normalized.slice(STATUSBAR_IMAGE_PREFIX.length);
  // 文件名真实字符集：引擎 stem（\w + CJK 一-鿿 + -）+ 时间戳（数字 + - + @ + hms）+ 扩展名。
  // ★@ 与 CJK 必须放行：filenameTimestamp 含 @、角色卡名保留 CJK——旧版 [A-Za-z0-9_.-] 全部拒收，
  //   导致刷新后图库 sanitize 清空列表、正文点击路径校验失败（文件其实在磁盘上）。
  return /^story-image_[\w.@\u4e00-\u9fff-]+$/.test(basename);
}

function defaultDeps(): ImageStorageDeps {
  return {
    fetchFn: (input, init) => fetch(input, init),
    getRequestHeaders: defaultRequestHeaders,
    getCharName: defaultCharName,
    now: () => new Date(),
  };
}

export function createImageStorage(overrides: Partial<ImageStorageDeps> = {}): ImageStorage {
  const deps: ImageStorageDeps = { ...defaultDeps(), ...overrides };
  const requestHeaders = (): Record<string, string> => {
    const headers = deps.getRequestHeaders();
    if (!headers || typeof headers !== 'object') {
      throw new Error('无法获取 SillyTavern 请求头');
    }
    return headers;
  };

  return {
    async uploadGeneratedImage(
      dataUrl: string,
      namespace: string,
      filenameStem: string,
    ): Promise<ImageStorageResult> {
      const match = String(dataUrl || '').match(/^data:image\/([a-zA-Z0-9+.-]+);base64,([A-Za-z0-9+/=\s]+)$/);
      if (!match) return { path: null, error: '图片数据格式错误（需要 data:image/...;base64,...）' };
      const format = match[1].toLocaleLowerCase() === 'jpeg' ? 'jpg' : match[1].toLocaleLowerCase();
      const base64 = match[2].replace(/\s/g, '');
      if (!base64) return { path: null, error: '图片数据为空' };
      const filename = [
        sanitizeFilenamePart(namespace, 'image'),
        namespace === 'map-scene'
          ? sanitizeFilenamePart(filenameStem, 'scene').replace(/[^A-Za-z0-9_.-]/g, '_')
          : sanitizeFilenamePart(filenameStem, 'generated'),
        filenameTimestamp(deps.now()),
      ].join('_') + `.${format}`;

      const saveToTtBlob = async (): Promise<ImageStorageResult> => {
        try {
          const blobKey = encodeSafeStoreToken(`${sanitizeFilenamePart(namespace, 'image')}_${sanitizeFilenamePart(filenameStem, 'generated')}_${Date.now()}.${format}`);
          const bytes = base64ToUint8Array(base64);
          const mime = format === 'jpg' ? 'image/jpeg' : `image/${format}`;
          const ok = await ttSetBlob(blobKey, bytes, mime);
          if (!ok) return { path: null, error: 'TauriTavern setBlob 不可用' };
          return { path: `${TT_BLOB_SCHEME}${blobKey}` };
        } catch (err: any) {
          return { path: null, error: err?.message || String(err) };
        }
      };

      // 决策 #3：在 TauriTavern 下，正文插图（story-image）仍优先走 /api/images/upload 以保证聊天正文 <img> 原生渲染；
      // 扩展私有资产（立绘/衣柜/地图场景）或上传失败降级时写入 extension.store Blob。
      if (isTauriTavernStoreAvailable() && namespace !== 'story-image') {
        const blobRes = await saveToTtBlob();
        if (blobRes.path) return blobRes;
      }

      let headers: Record<string, string>;
      try {
        headers = requestHeaders();
      } catch (error: any) {
        if (isTauriTavernStoreAvailable()) return saveToTtBlob();
        return { path: null, error: error?.message || '无法获取 SillyTavern 请求头' };
      }
      try {
        const response = await deps.fetchFn('/api/images/upload', {
          method: 'POST',
          headers,
          body: JSON.stringify({
            image: base64,
            format,
            ch_name: 'unified-statusbar',
            filename,
          }),
        });
        if (!response.ok) {
          if (isTauriTavernStoreAvailable()) {
            const fallback = await saveToTtBlob();
            if (fallback.path) return fallback;
          }
          const body = await response.text().catch(() => '');
          return { path: null, error: `HTTP ${response.status}${body ? `: ${body.slice(0, 200)}` : ''}` };
        }
        const payload = await response.json().catch(() => null) as any;
        if (!payload || !isOwnedStatusbarImagePath(payload.path)) {
          return { path: null, error: '响应未包含有效的图片 path 字段' };
        }
        return { path: payload.path.trim() };
      } catch (error: any) {
        if (isTauriTavernStoreAvailable()) {
          const fallback = await saveToTtBlob();
          if (fallback.path) return fallback;
        }
        return { path: null, error: error?.message || String(error) };
      }
    },

    async deleteStoredImage(path: string): Promise<DeleteStoredImageResult> {
      if (isTtBlobImagePath(path)) {
        const trimmed = path.trim();
        const cached = blobObjectUrlCache.get(trimmed);
        if (cached) {
          try { URL.revokeObjectURL(cached); } catch { /* ignore */ }
          blobObjectUrlCache.delete(trimmed);
        }
        const ok = await ttDeleteBlob(trimmed.slice(TT_BLOB_SCHEME.length));
        return ok ? { ok: true } : { ok: false, error: '删除 TT Blob 失败' };
      }
      if (!isOwnedStatusbarImagePath(path)) return { ok: false, error: '图片路径不属于状态栏固定目录，已拒绝删除' };
      let headers: Record<string, string>;
      try {
        headers = requestHeaders();
      } catch (error: any) {
        return { ok: false, error: error?.message || '无法获取 SillyTavern 请求头' };
      }
      try {
        const response = await deps.fetchFn('/api/images/delete', {
          method: 'POST',
          headers,
          body: JSON.stringify({ path: path.trim() }),
        });
        if (response.status === 404) return { ok: true };
        if (!response.ok) {
          const body = await response.text().catch(() => '');
          return { ok: false, error: `HTTP ${response.status}${body ? `: ${body.slice(0, 200)}` : ''}` };
        }
        return { ok: true };
      } catch (error: any) {
        return { ok: false, error: error?.message || String(error) };
      }
    },
  };
}

export const imageStorage = createImageStorage();

export function uploadGeneratedImage(
  dataUrl: string,
  namespace: string,
  filenameStem: string,
): Promise<ImageStorageResult> {
  return imageStorage.uploadGeneratedImage(dataUrl, namespace, filenameStem);
}

export function deleteStoredImage(path: string): Promise<DeleteStoredImageResult> {
  return imageStorage.deleteStoredImage(path);
}
