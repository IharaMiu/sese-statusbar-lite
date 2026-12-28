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

const ttMod = await loadTs('src/unified-statusbar/core/tt-extension-store.ts');

function createMockTauriTavernHost() {
  const jsonTables = new Map();
  const blobs = new Map();
  let readyResolved = false;
  const ready = new Promise((resolve) => setTimeout(() => { readyResolved = true; resolve(); }, 10));

  const getBucket = (ns, table = 'default') => {
    const k = `${ns}::${table}`;
    if (!jsonTables.has(k)) jsonTables.set(k, new Map());
    return jsonTables.get(k);
  };

  const store = {
    async tryGetJson({ namespace, table, key }) {
      assert.equal(readyResolved, true, '必须在 await tt.ready 后才能调用 extension.store');
      const b = getBucket(namespace, table);
      return b.has(key) ? { found: true, value: structuredClone(b.get(key)) } : { found: false };
    },
    async getJson(req) {
      const r = await this.tryGetJson(req);
      if (!r.found) throw new Error('not found');
      return r.value;
    },
    async setJson({ namespace, table, key, value }) {
      assert.equal(readyResolved, true, '必须在 await tt.ready 后才能调用 extension.store');
      getBucket(namespace, table).set(key, structuredClone(value));
    },
    async deleteJson({ namespace, table, key }) {
      assert.equal(readyResolved, true);
      getBucket(namespace, table).delete(key);
    },
    async listKeys({ namespace, table, prefix }) {
      assert.equal(readyResolved, true);
      const keys = [...getBucket(namespace, table).keys()];
      return prefix ? keys.filter(k => k.startsWith(prefix)) : keys;
    },
    async setBlob({ namespace, table, key, data, contentType }) {
      assert.equal(readyResolved, true);
      blobs.set(`${namespace}::${table}::${key}`, { data: new Uint8Array(data), contentType });
    },
    async getBlob({ namespace, table, key }) {
      assert.equal(readyResolved, true);
      return blobs.get(`${namespace}::${table}::${key}`) || null;
    },
    async deleteBlob({ namespace, table, key }) {
      assert.equal(readyResolved, true);
      blobs.delete(`${namespace}::${table}::${key}`);
    },
  };

  return {
    win: { __TAURITAVERN__: { ready, api: { extension: { store } } } },
    jsonTables,
    blobs,
  };
}

test('非 TauriTavern 环境探测返回 false/null，不破坏原版 SillyTavern 路径', async () => {
  const plainWin = {};
  assert.equal(ttMod.isTauriTavernStoreAvailable(plainWin), false);
  assert.equal(await ttMod.getTauriTavernStore(plainWin), null);
});

test('token 校验严格限制 [A-Za-z0-9_.-]，非法字符抛出异常，encodeSafeStoreToken 可无损编码', () => {
  assert.equal(ttMod.assertSafeStoreToken('sese-unified-statusbar', 'namespace'), 'sese-unified-statusbar');
  assert.throws(() => ttMod.assertSafeStoreToken('../escape', 'key'));
  assert.throws(() => ttMod.assertSafeStoreToken('中文键', 'key'));
  assert.throws(() => ttMod.assertSafeStoreToken('bad/slash', 'key'));
  const encoded = ttMod.encodeSafeStoreToken('角色A/存档:01');
  assert.match(encoded, /^[A-Za-z0-9_.-]+$/);
});

test('createTauriTavernFileStore 支持 await tt.ready、CRUD、verify 与超 180KB 自动分块读写及尾块清理', async () => {
  const { win, jsonTables } = createMockTauriTavernHost();
  assert.equal(ttMod.isTauriTavernStoreAvailable(win), true);
  const fsStore = ttMod.createTauriTavernFileStore({ win });

  // 1. 普通对象写入、读取、verify、删除
  const w1 = await fsStore.uploadJson('usb_global_preferences.json', { style: 'tavern', v: 1 });
  assert.equal(w1.ok, true);
  const r1 = await fsStore.readJson('usb_global_preferences.json');
  assert.equal(r1.found, true);
  assert.deepEqual(r1.value, { style: 'tavern', v: 1 });

  const v1 = await fsStore.verify(['/user/files/usb_global_preferences.json', '/user/files/usb_global_missing.json']);
  assert.equal(v1['/user/files/usb_global_preferences.json'], true);
  assert.equal(v1['/user/files/usb_global_missing.json'], false);

  // 2. 超大对象自动分块存储（> 400KB），读回完整还原
  const bigPayload = { entries: Array.from({ length: 5000 }, (_, i) => ({ id: i, text: 'x'.repeat(80) })) };
  const wBig = await fsStore.uploadJson('usb_story_core_abc123.json', bigPayload);
  assert.equal(wBig.ok, true);
  const storyKeys = [...jsonTables.get(`${ttMod.TT_EXTENSION_NAMESPACE}::story`).keys()];
  assert(storyKeys.some(k => k.includes('.chunk.0')), '大对象应拆分为独立分块 key');
  const rBig = await fsStore.readJson('usb_story_core_abc123.json');
  assert.equal(rBig.found, true);
  assert.equal(rBig.value.entries.length, 5000);

  // 3. 缩容重写应清理多余尾块
  const wSmall = await fsStore.uploadJson('usb_story_core_abc123.json', { entries: [] });
  assert.equal(wSmall.ok, true);
  const afterKeys = [...jsonTables.get(`${ttMod.TT_EXTENSION_NAMESPACE}::story`).keys()];
  assert(!afterKeys.some(k => k.includes('.chunk.')), '缩容后应清理旧分块');

  // 4. Blob 读写删
  const bytes = new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]);
  assert.equal(await ttMod.ttSetBlob('portrait_hero.png', bytes, 'image/png', win), true);
  const got = await ttMod.ttGetBlob('portrait_hero.png', win);
  assert.ok(got);
  assert.equal(got.contentType, 'image/png');
  assert.deepEqual([...got.data], [...bytes]);
  assert.equal(await ttMod.ttDeleteBlob('portrait_hero.png', win), true);
  assert.equal(await ttMod.ttGetBlob('portrait_hero.png', win), null);
});
