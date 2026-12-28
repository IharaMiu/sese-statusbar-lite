// ===== 可重建临时缓存（IndexedDB：ub_ephemeral_cache_v1）=====
// 存放可随时重新生成的缓存与恢复诊断日志，避免占用 localStorage 5MB 配额。
// 提供内存镜像层：同步读零延迟，异步写穿 IndexedDB；无 IndexedDB 环境自动降级为内存 Map。

const IDB_NAME = 'ub_ephemeral_cache_v1';
const IDB_STORE = 'kv';
const IDB_VERSION = 1;

const memoryMirror = new Map<string, string>();
let dbPromise: Promise<IDBDatabase | null> | null = null;
let hydrated = false;

function hasIndexedDb(): boolean {
  try {
    return typeof indexedDB !== 'undefined' && indexedDB !== null && typeof indexedDB.open === 'function';
  } catch {
    return false;
  }
}

function openCacheDb(): Promise<IDBDatabase | null> {
  if (!hasIndexedDb()) return Promise.resolve(null);
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve) => {
    try {
      const req = indexedDB.open(IDB_NAME, IDB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(IDB_STORE)) {
          db.createObjectStore(IDB_STORE);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
  return dbPromise;
}

/** 启动期将 IndexedDB 临时缓存预热到内存镜像，便于同步接口读取。 */
export async function hydrateEphemeralCache(): Promise<void> {
  if (hydrated) return;
  hydrated = true;
  const db = await openCacheDb();
  if (!db) return;
  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, 'readonly');
      const store = tx.objectStore(IDB_STORE);
      const req = store.openCursor();
      req.onsuccess = () => {
        const cursor = req.result;
        if (cursor) {
          if (typeof cursor.key === 'string' && typeof cursor.value === 'string') {
            if (!memoryMirror.has(cursor.key)) memoryMirror.set(cursor.key, cursor.value);
          }
          cursor.continue();
        } else {
          resolve();
        }
      };
      req.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

export function ephemeralCacheGetSync(key: string): string | null {
  return memoryMirror.has(key) ? memoryMirror.get(key)! : null;
}

export function ephemeralCacheSet(key: string, value: string): void {
  memoryMirror.set(key, value);
  void openCacheDb().then((db) => {
    if (!db) return;
    try {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      tx.objectStore(IDB_STORE).put(value, key);
    } catch { /* ignore */ }
  });
}

export function ephemeralCacheRemove(key: string): void {
  memoryMirror.delete(key);
  void openCacheDb().then((db) => {
    if (!db) return;
    try {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      tx.objectStore(IDB_STORE).delete(key);
    } catch { /* ignore */ }
  });
}

export function createEphemeralRecoveryStorage(): {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
} {
  return {
    getItem: (key) => ephemeralCacheGetSync(key),
    setItem: (key, value) => ephemeralCacheSet(key, value),
    removeItem: (key) => ephemeralCacheRemove(key),
  };
}
