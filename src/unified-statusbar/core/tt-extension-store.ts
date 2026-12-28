// ===== TauriTavern 原生扩展存储适配器（extension.store）=====
// 检测 window.__TAURITAVERN__?.api?.extension?.store：
//   - 存在时：await tt.ready 后读写原生扩展存储（高容量、随同步与备份迁移）。
//   - 不存在时：所有探测返回 null，原版 SillyTavern 存储路径保持 100% 不变。
// 约束：namespace / table / key 严格只允许 [A-Za-z0-9_.-]；持续增长的大对象拆分为多 key 分块。

import type {
  ServerFileReadResult,
  ServerFileStore,
  ServerFileWriteResult,
} from './server-file-store';

export const TT_EXTENSION_NAMESPACE = 'sese-unified-statusbar';

export const TT_SAFE_TOKEN_RE = /^[A-Za-z0-9_.-]+$/;

const CHUNK_MANIFEST_MARKER = '__ub_tt_chunked_v1__';
const CHUNK_TEXT_SIZE = 180_000; // ~180 KB per key file

export interface TauriTavernExtensionStoreApi {
  getJson<T = unknown>(req: { namespace: string; table?: string; key: string }): Promise<T>;
  tryGetJson<T = unknown>(req: { namespace: string; table?: string; key: string }): Promise<{ found: boolean; value?: T }>;
  setJson(req: { namespace: string; table?: string; key: string; value: unknown }): Promise<void>;
  updateJson?<T = unknown>(req: { namespace: string; table?: string; key: string; updater: (prev: T | undefined) => T }): Promise<T>;
  deleteJson(req: { namespace: string; table?: string; key: string }): Promise<void>;
  listKeys(req: { namespace: string; table?: string; prefix?: string }): Promise<string[] | { keys: string[] }>;
  setBlob?(req: { namespace: string; table?: string; key: string; data: Uint8Array | ArrayBuffer | Blob; contentType?: string }): Promise<void>;
  getBlob?(req: { namespace: string; table?: string; key: string }): Promise<Uint8Array | ArrayBuffer | Blob | { found?: boolean; data?: Uint8Array | ArrayBuffer | Blob; contentType?: string } | null>;
  deleteBlob?(req: { namespace: string; table?: string; key: string }): Promise<void>;
}

export interface TauriTavernHost {
  ready?: Promise<unknown>;
  api?: {
    extension?: {
      store?: TauriTavernExtensionStoreApi;
    };
  };
}

export interface ResolvedTauriTavernStore {
  tt: TauriTavernHost;
  store: TauriTavernExtensionStoreApi;
}

export function assertSafeStoreToken(value: string, label: string): string {
  const token = String(value || '');
  if (!token || token === '.' || token === '..' || token.includes('..') || !TT_SAFE_TOKEN_RE.test(token)) {
    throw new Error(`[TT-Store] 非法 ${label}: "${token}"（仅允许字母、数字、_、.、-）`);
  }
  return token;
}

/** 将任意字符串无损编码为满足 [A-Za-z0-9_.-] 的安全 token。 */
export function encodeSafeStoreToken(raw: string): string {
  const text = String(raw || '').trim();
  if (!text) return 'default';
  if (TT_SAFE_TOKEN_RE.test(text) && !text.includes('..') && text !== '.' && text.length <= 120) {
    return text;
  }
  const encoded = text.replace(/[^A-Za-z0-9_.-]/g, (ch) => {
    const hex = ch.codePointAt(0)?.toString(16) || '0';
    return `_u${hex}_`;
  }).replace(/\.{2,}/g, '_dot_');
  const trimmed = encoded.replace(/^\.+/, 'k_').slice(0, 160);
  return trimmed || 'default';
}

function resolveHostWindow(win?: Window): TauriTavernHost | null {
  const candidates: unknown[] = [];
  if (win) {
    candidates.push(win);
  } else {
    try { if (typeof window !== 'undefined') candidates.push(window); } catch (_e) { /* ignore */ }
    try { if (typeof window !== 'undefined' && window.parent && window.parent !== window) candidates.push(window.parent); } catch (_e) { /* cross-origin */ }
    try { if (typeof globalThis !== 'undefined') candidates.push(globalThis); } catch (_e) { /* ignore */ }
  }
  for (const cand of candidates) {
    try {
      const tt = (cand as Record<string, any>)?.__TAURITAVERN__ as TauriTavernHost | undefined;
      const store = tt?.api?.extension?.store;
      if (store && typeof store.tryGetJson === 'function' && typeof store.setJson === 'function') {
        return tt;
      }
    } catch (_e) { /* next */ }
  }
  return null;
}

/** 同步检测当前宿主是否提供 TauriTavern 原生扩展存储。 */
export function isTauriTavernStoreAvailable(win?: Window): boolean {
  return resolveHostWindow(win) !== null;
}

/** 异步获取已就绪的 TauriTavern 扩展存储实例；非 TT 环境返回 null。 */
export async function getTauriTavernStore(win?: Window): Promise<ResolvedTauriTavernStore | null> {
  const tt = resolveHostWindow(win);
  const store = tt?.api?.extension?.store;
  if (!tt || !store) return null;
  if (tt.ready && typeof (tt.ready as Promise<unknown>).then === 'function') {
    await tt.ready;
  }
  return { tt, store };
}

function normalizeListKeysResult(raw: string[] | { keys: string[] } | null | undefined): string[] {
  if (Array.isArray(raw)) return raw.filter((k): k is string => typeof k === 'string');
  if (raw && typeof raw === 'object' && Array.isArray(raw.keys)) {
    return raw.keys.filter((k): k is string => typeof k === 'string');
  }
  return [];
}

/** 将逻辑文件名（含可选 `/user/files/` 前缀）映射为 extension.store 的 `{ table, key }`。 */
export function routeFilenameToStoreKey(filenameOrPath: string): { table: string; key: string } {
  const stripped = String(filenameOrPath || '')
    .trim()
    .replace(/^\/user\/files\//, '')
    .replace(/\.json$/i, '');

  if (stripped.startsWith('usb_global_')) {
    return { table: 'global', key: assertSafeStoreToken(stripped.slice('usb_global_'.length), 'global key') };
  }
  if (stripped === 'usb_storage_global_index') {
    return { table: 'global', key: 'storage.index' };
  }
  if (stripped.startsWith('usb_backup_') || stripped.startsWith('usb_backups_')) {
    const rest = stripped.replace(/^usb_backups?_/, '');
    return { table: 'backups', key: assertSafeStoreToken(rest, 'backup key') };
  }
  if (stripped.startsWith('usb_story_') || stripped.startsWith('usb_portraits_')) {
    const rest = stripped.replace(/^usb_/, '').replace(/_/g, '.');
    return { table: 'story', key: assertSafeStoreToken(rest, 'story key') };
  }
  return { table: 'global', key: encodeSafeStoreToken(stripped) };
}

interface ChunkedManifest {
  [CHUNK_MANIFEST_MARKER]: true;
  chunks: number;
  totalLength: number;
}

function isChunkedManifest(value: unknown): value is ChunkedManifest {
  return Boolean(
    value
    && typeof value === 'object'
    && (value as Record<string, unknown>)[CHUNK_MANIFEST_MARKER] === true
    && typeof (value as Record<string, unknown>).chunks === 'number',
  );
}

async function readJsonWithChunks<T>(
  store: TauriTavernExtensionStoreApi,
  namespace: string,
  table: string,
  key: string,
): Promise<{ found: boolean; value?: T }> {
  const res = await store.tryGetJson<unknown>({ namespace, table, key });
  if (!res || !res.found) return { found: false };
  if (!isChunkedManifest(res.value)) {
    return { found: true, value: res.value as T };
  }
  const manifest = res.value;
  const parts: string[] = [];
  for (let i = 0; i < manifest.chunks; i += 1) {
    const chunkRes = await store.tryGetJson<string>({ namespace, table, key: `${key}.chunk.${i}` });
    if (!chunkRes || !chunkRes.found || typeof chunkRes.value !== 'string') {
      throw new Error(`分块 ${key}.chunk.${i} 缺失或损坏`);
    }
    parts.push(chunkRes.value);
  }
  return { found: true, value: JSON.parse(parts.join('')) as T };
}

async function cleanupTrailingChunks(
  store: TauriTavernExtensionStoreApi,
  namespace: string,
  table: string,
  key: string,
  keepCount: number,
): Promise<void> {
  if (typeof store.listKeys !== 'function' || typeof store.deleteJson !== 'function') return;
  try {
    const prefix = `${key}.chunk.`;
    const existing = normalizeListKeysResult(await store.listKeys({ namespace, table, prefix }));
    for (const k of existing) {
      if (!k.startsWith(prefix)) continue;
      const idx = Number(k.slice(prefix.length));
      if (!Number.isInteger(idx) || idx >= keepCount) {
        await store.deleteJson({ namespace, table, key: k });
      }
    }
  } catch (_e) { /* best-effort cleanup */ }
}

async function writeJsonWithChunks(
  store: TauriTavernExtensionStoreApi,
  namespace: string,
  table: string,
  key: string,
  value: unknown,
): Promise<void> {
  const serialized = JSON.stringify(value);
  if (typeof serialized !== 'string' || serialized.length <= CHUNK_TEXT_SIZE) {
    await store.setJson({ namespace, table, key, value });
    await cleanupTrailingChunks(store, namespace, table, key, 0);
    return;
  }
  const chunks: string[] = [];
  for (let offset = 0; offset < serialized.length; offset += CHUNK_TEXT_SIZE) {
    chunks.push(serialized.slice(offset, offset + CHUNK_TEXT_SIZE));
  }
  for (let i = 0; i < chunks.length; i += 1) {
    await store.setJson({ namespace, table, key: `${key}.chunk.${i}`, value: chunks[i] });
  }
  const manifest: ChunkedManifest = {
    [CHUNK_MANIFEST_MARKER]: true,
    chunks: chunks.length,
    totalLength: serialized.length,
  };
  await store.setJson({ namespace, table, key, value: manifest });
  await cleanupTrailingChunks(store, namespace, table, key, chunks.length);
}

/** 创建基于 TauriTavern extension.store 的 ServerFileStore 适配器。 */
export function createTauriTavernFileStore(options: {
  win?: Window;
  namespace?: string;
} = {}): ServerFileStore {
  const namespace = assertSafeStoreToken(options.namespace || TT_EXTENSION_NAMESPACE, 'namespace');

  const resolve = async (): Promise<TauriTavernExtensionStoreApi> => {
    const resolved = await getTauriTavernStore(options.win);
    if (!resolved) throw new Error('TauriTavern extension.store 不可用');
    return resolved.store;
  };

  return {
    async readJson<T>(filename: string): Promise<ServerFileReadResult<T>> {
      try {
        const store = await resolve();
        const { table, key } = routeFilenameToStoreKey(filename);
        const result = await readJsonWithChunks<T>(store, namespace, table, key);
        if (!result.found) return { found: false };
        return { found: true, value: result.value };
      } catch (error) {
        return { found: false, error: error instanceof Error ? error.message : String(error) };
      }
    },

    async uploadJson(filename: string, value: unknown): Promise<ServerFileWriteResult> {
      try {
        const store = await resolve();
        const { table, key } = routeFilenameToStoreKey(filename);
        await writeJsonWithChunks(store, namespace, table, key, value);
        return { ok: true, path: `/user/files/${filename}` };
      } catch (error) {
        return { ok: false, error: error instanceof Error ? error.message : String(error) };
      }
    },

    async verify(paths: string[]): Promise<Record<string, boolean>> {
      const out: Record<string, boolean> = {};
      if (!paths.length) return out;
      try {
        const store = await resolve();
        const byTable = new Map<string, Set<string>>();
        for (const p of paths) {
          const { table, key } = routeFilenameToStoreKey(p);
          if (!byTable.has(table)) {
            const listed = normalizeListKeysResult(await store.listKeys({ namespace, table }));
            byTable.set(table, new Set(listed));
          }
          out[p] = byTable.get(table)!.has(key);
        }
      } catch (_e) {
        for (const p of paths) out[p] = false;
      }
      return out;
    },

    async delete(path: string): Promise<{ ok: boolean; error?: string }> {
      try {
        const store = await resolve();
        const { table, key } = routeFilenameToStoreKey(path);
        await store.deleteJson({ namespace, table, key });
        await cleanupTrailingChunks(store, namespace, table, key, 0);
        return { ok: true };
      } catch (error) {
        return { ok: false, error: error instanceof Error ? error.message : String(error) };
      }
    },
  };
}

// ===== 直接 JSON / Blob 读写工具（供偏好、长按缓存、迁移、私有图片等模块使用） =====

export async function ttTryGetJson<T = unknown>(
  table: string,
  key: string,
  win?: Window,
): Promise<{ found: boolean; value?: T }> {
  const resolved = await getTauriTavernStore(win);
  if (!resolved) return { found: false };
  const safeTable = assertSafeStoreToken(table, 'table');
  const safeKey = assertSafeStoreToken(key, 'key');
  return readJsonWithChunks<T>(resolved.store, TT_EXTENSION_NAMESPACE, safeTable, safeKey);
}

export async function ttSetJson(
  table: string,
  key: string,
  value: unknown,
  win?: Window,
): Promise<boolean> {
  const resolved = await getTauriTavernStore(win);
  if (!resolved) return false;
  const safeTable = assertSafeStoreToken(table, 'table');
  const safeKey = assertSafeStoreToken(key, 'key');
  await writeJsonWithChunks(resolved.store, TT_EXTENSION_NAMESPACE, safeTable, safeKey, value);
  return true;
}

export async function ttDeleteJson(table: string, key: string, win?: Window): Promise<boolean> {
  const resolved = await getTauriTavernStore(win);
  if (!resolved) return false;
  const safeTable = assertSafeStoreToken(table, 'table');
  const safeKey = assertSafeStoreToken(key, 'key');
  await resolved.store.deleteJson({ namespace: TT_EXTENSION_NAMESPACE, table: safeTable, key: safeKey });
  await cleanupTrailingChunks(resolved.store, TT_EXTENSION_NAMESPACE, safeTable, safeKey, 0);
  return true;
}

export async function ttListKeys(table: string, prefix?: string, win?: Window): Promise<string[]> {
  const resolved = await getTauriTavernStore(win);
  if (!resolved) return [];
  const safeTable = assertSafeStoreToken(table, 'table');
  const raw = await resolved.store.listKeys({
    namespace: TT_EXTENSION_NAMESPACE,
    table: safeTable,
    ...(prefix ? { prefix } : {}),
  });
  return normalizeListKeysResult(raw);
}

export async function ttSetBlob(
  key: string,
  data: Uint8Array,
  contentType: string,
  win?: Window,
): Promise<boolean> {
  const resolved = await getTauriTavernStore(win);
  if (!resolved || typeof resolved.store.setBlob !== 'function') return false;
  const safeKey = assertSafeStoreToken(key, 'blob key');
  await resolved.store.setBlob({
    namespace: TT_EXTENSION_NAMESPACE,
    table: 'blobs',
    key: safeKey,
    data,
    contentType,
  });
  return true;
}

export async function ttGetBlob(
  key: string,
  win?: Window,
): Promise<{ data: Uint8Array; contentType: string } | null> {
  const resolved = await getTauriTavernStore(win);
  if (!resolved || typeof resolved.store.getBlob !== 'function') return null;
  const safeKey = assertSafeStoreToken(key, 'blob key');
  const raw = await resolved.store.getBlob({
    namespace: TT_EXTENSION_NAMESPACE,
    table: 'blobs',
    key: safeKey,
  });
  if (!raw) return null;
  if (raw instanceof Uint8Array) return { data: raw, contentType: 'application/octet-stream' };
  if (raw instanceof ArrayBuffer) return { data: new Uint8Array(raw), contentType: 'application/octet-stream' };
  if (typeof Blob !== 'undefined' && raw instanceof Blob) {
    const buf = await raw.arrayBuffer();
    return { data: new Uint8Array(buf), contentType: raw.type || 'application/octet-stream' };
  }
  if (typeof raw === 'object' && 'data' in raw) {
    if (raw.found === false || !raw.data) return null;
    const d = raw.data;
    const ct = typeof raw.contentType === 'string' && raw.contentType ? raw.contentType : 'application/octet-stream';
    if (d instanceof Uint8Array) return { data: d, contentType: ct };
    if (d instanceof ArrayBuffer) return { data: new Uint8Array(d), contentType: ct };
    if (typeof Blob !== 'undefined' && d instanceof Blob) {
      return { data: new Uint8Array(await d.arrayBuffer()), contentType: d.type || ct };
    }
  }
  return null;
}

export async function ttDeleteBlob(key: string, win?: Window): Promise<boolean> {
  const resolved = await getTauriTavernStore(win);
  if (!resolved) return false;
  const safeKey = assertSafeStoreToken(key, 'blob key');
  if (typeof resolved.store.deleteBlob === 'function') {
    await resolved.store.deleteBlob({ namespace: TT_EXTENSION_NAMESPACE, table: 'blobs', key: safeKey });
    return true;
  }
  if (typeof resolved.store.deleteJson === 'function') {
    await resolved.store.deleteJson({ namespace: TT_EXTENSION_NAMESPACE, table: 'blobs', key: safeKey });
    return true;
  }
  return false;
}
