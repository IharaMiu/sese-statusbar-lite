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

const migMod = await loadTs('src/unified-statusbar/core/tt-storage-migration.ts');

function makeMemoryLocalStorage(initial = {}) {
  const map = new Map(Object.entries(initial));
  return {
    map,
    get length() { return map.size; },
    key(i) { return [...map.keys()][i] ?? null; },
    getItem(k) { return map.has(k) ? map.get(k) : null; },
    removeItem(k) { map.delete(k); },
  };
}

function makeMockTtWin({ failOnKey = null } = {}) {
  const db = new Map();
  const store = {
    async tryGetJson({ namespace, table = 'default', key }) {
      const k = `${namespace}::${table}::${key}`;
      return db.has(k) ? { found: true, value: structuredClone(db.get(k)) } : { found: false };
    },
    async setJson({ namespace, table = 'default', key, value }) {
      if (failOnKey && key === failOnKey) throw new Error('simulated disk full');
      db.set(`${namespace}::${table}::${key}`, structuredClone(value));
    },
    async deleteJson({ namespace, table = 'default', key }) {
      db.delete(`${namespace}::${table}::${key}`);
    },
    async listKeys() { return []; },
  };
  return {
    win: { __TAURITAVERN__: { ready: Promise.resolve(), api: { extension: { store } } } },
    db,
  };
}

test('首次迁移将 localStorage 与旧文件写入 extension.store、校验后删除旧键，并标记幂等完成', async () => {
  const { win, db } = makeMockTtWin();
  const ls = makeMemoryLocalStorage({
    'statusbar-config': JSON.stringify({ style: 'ios' }),
    'ub_extra_investigation': '额外调查要求',
    'statusbar-gear-pos': JSON.stringify({ x: 10, y: 20 }), // 设备本地 UI 状态，不应迁移或删除
  });
  const legacyServerFiles = {
    async readJson(name) {
      if (name === 'usb_global_preferences.json') return { found: true, value: { schema: 2, data: { style: 'ancient' } } };
      return { found: false };
    },
  };

  const report = await migMod.runTauriTavernFirstRunMigration({ win, localStorageRef: ls, legacyServerFiles });
  assert.equal(report.ran, true);
  assert.deepEqual(report.errors, []);
  assert(report.migratedLocalStorageKeys.includes('statusbar-config'));
  assert(report.migratedLocalStorageKeys.includes('ub_extra_investigation'));
  assert(report.migratedServerFiles.includes('usb_global_preferences.json'));

  // 已迁移键从 localStorage 删除；本机 UI 状态保留
  assert.equal(ls.getItem('statusbar-config'), null);
  assert.equal(ls.getItem('ub_extra_investigation'), null);
  assert.ok(ls.getItem('statusbar-gear-pos'));

  // 写入标记已落盘，二次运行直接跳过
  assert.equal(db.get('sese-unified-statusbar::global::migration.v1')?.done, true);
  const second = await migMod.runTauriTavernFirstRunMigration({ win, localStorageRef: ls, legacyServerFiles });
  assert.equal(second.ran, false);
  assert.equal(second.skippedReason, 'already-migrated');
});

test('若任意一项写入失败，保留该旧数据且不标记 migration.v1 以便下次重试', async () => {
  const { win, db } = makeMockTtWin({ failOnKey: 'secrets' });
  const ls = makeMemoryLocalStorage({
    'ub_api_key_secret_v1': JSON.stringify({ key: 'secret-123' }),
  });

  const report = await migMod.runTauriTavernFirstRunMigration({ win, localStorageRef: ls });
  assert.equal(report.ran, true);
  assert.equal(report.errors.length, 1);
  // 旧数据未被误删
  assert.equal(ls.getItem('ub_api_key_secret_v1'), JSON.stringify({ key: 'secret-123' }));
  // 未标记完成
  assert.equal(db.has('sese-unified-statusbar::global::migration.v1'), false);
});
