// ===== TauriTavern 首次运行数据原子迁移（localStorage / IndexedDB / usb_* → extension.store）=====
// 铁律：写入 extension.store 并通过 tryGetJson 读回验证成功后，才删除旧 localStorage / IndexedDB 数据；
// 任何一项写入或校验失败时保留全部旧数据，不标记 migration.v1，下次启动自动安全重试。

import {
  encodeSafeStoreToken,
  getTauriTavernStore,
  ttSetJson,
  ttTryGetJson,
  type TauriTavernExtensionStoreApi,
} from './tt-extension-store';
import { GLOBAL_STORAGE_NAMESPACES } from './storage-namespaces';
import type { ServerFileStore } from './server-file-store';

export const TT_MIGRATION_MARKER_KEY = 'migration.v1';

const LEGACY_LS_MIGRATION_MAP: Array<{ lsKey: string; table: string; key: string; parseJson?: boolean }> = [
  { lsKey: 'statusbar-config', table: 'global', key: 'legacy.statusbar-config', parseJson: true },
  { lsKey: 'ub_achievements_v1', table: 'global', key: 'legacy.achievements', parseJson: true },
  { lsKey: 'ub_api_key_secret_v1', table: 'global', key: 'secrets', parseJson: true },
  { lsKey: 'ub_chronicle_merge_session_v1', table: 'global', key: 'chronicle-merge.state', parseJson: true },
  { lsKey: 'ub_pending_story_deletion_tx_v1', table: 'global', key: 'pending-tx', parseJson: true },
  { lsKey: 'ub_extra_investigation', table: 'global', key: 'extra-prompts.investigation', parseJson: false },
  { lsKey: 'ub_extra_nsfw_guidance', table: 'global', key: 'extra-prompts.nsfw-guidance', parseJson: false },
  { lsKey: 'ub_extra_calendar', table: 'global', key: 'extra-prompts.calendar', parseJson: false },
  { lsKey: 'ub_extra_map_refresh', table: 'global', key: 'extra-prompts.map-refresh', parseJson: false },
  { lsKey: 'ub_extra_map_lib_gen', table: 'global', key: 'extra-prompts.map-lib-gen', parseJson: false },
  { lsKey: 'ub_extra_interview', table: 'global', key: 'extra-prompts.interview', parseJson: false },
];

export interface TauriTavernMigrationReport {
  ran: boolean;
  skippedReason?: 'not-tt' | 'already-migrated';
  migratedLocalStorageKeys: string[];
  migratedServerFiles: string[];
  migratedIdbKeys: string[];
  errors: string[];
}

export interface TauriTavernMigrationOptions {
  win?: Window;
  localStorageRef?: Pick<Storage, 'getItem' | 'removeItem' | 'length' | 'key'>;
  legacyServerFiles?: ServerFileStore;
  legacyIdbEntries?: Array<{ key: string; value: unknown; remove?: () => Promise<void> | void }>;
}

function defaultLocalStorage(win?: Window): Pick<Storage, 'getItem' | 'removeItem' | 'length' | 'key'> | null {
  try {
    const ls = (win as any)?.localStorage ?? (typeof localStorage !== 'undefined' ? localStorage : null);
    return ls && typeof ls.getItem === 'function' ? ls : null;
  } catch {
    return null;
  }
}

async function writeAndVerify(
  table: string,
  key: string,
  value: unknown,
  win?: Window,
): Promise<boolean> {
  const ok = await ttSetJson(table, key, value, win);
  if (!ok) return false;
  const verify = await ttTryGetJson(table, key, win);
  return verify.found === true;
}

export async function runTauriTavernFirstRunMigration(
  options: TauriTavernMigrationOptions = {},
): Promise<TauriTavernMigrationReport> {
  const report: TauriTavernMigrationReport = {
    ran: false,
    migratedLocalStorageKeys: [],
    migratedServerFiles: [],
    migratedIdbKeys: [],
    errors: [],
  };

  const resolved = await getTauriTavernStore(options.win);
  if (!resolved) {
    report.skippedReason = 'not-tt';
    return report;
  }

  const marker = await ttTryGetJson<{ done?: boolean }>('global', TT_MIGRATION_MARKER_KEY, options.win);
  if (marker.found && marker.value?.done === true) {
    report.skippedReason = 'already-migrated';
    return report;
  }

  report.ran = true;
  const ls = options.localStorageRef ?? defaultLocalStorage(options.win);

  // 1. 迁移 localStorage 持久化键（先写后验，验证成功再删除旧键）
  if (ls) {
    for (const item of LEGACY_LS_MIGRATION_MAP) {
      let raw: string | null = null;
      try { raw = ls.getItem(item.lsKey); } catch { raw = null; }
      if (raw === null || raw === '') continue;
      let payload: unknown = raw;
      if (item.parseJson) {
        try { payload = JSON.parse(raw); } catch { payload = raw; }
      }
      try {
        const verified = await writeAndVerify(item.table, item.key, payload, options.win);
        if (!verified) {
          report.errors.push(`校验失败：localStorage:${item.lsKey}`);
          continue;
        }
        try { ls.removeItem(item.lsKey); } catch { /* ignore */ }
        report.migratedLocalStorageKeys.push(item.lsKey);
      } catch (err) {
        report.errors.push(`迁移失败 localStorage:${item.lsKey}: ${err instanceof Error ? err.message : String(err)}`);
      }
    }
  }

  // 2. 迁移可选的旧版 IndexedDB 持久化条目（调用方注入或宿主已有库）
  if (Array.isArray(options.legacyIdbEntries)) {
    for (const entry of options.legacyIdbEntries) {
      const safeKey = `legacy.idb.${encodeSafeStoreToken(entry.key)}`;
      try {
        const verified = await writeAndVerify('global', safeKey, entry.value, options.win);
        if (!verified) {
          report.errors.push(`校验失败：idb:${entry.key}`);
          continue;
        }
        if (typeof entry.remove === 'function') await entry.remove();
        report.migratedIdbKeys.push(entry.key);
      } catch (err) {
        report.errors.push(`迁移失败 idb:${entry.key}: ${err instanceof Error ? err.message : String(err)}`);
      }
    }
  }

  // 3. 迁移可读的旧 /user/files/usb_global_*.json（若当前 TT 侧尚无对应数据）
  if (options.legacyServerFiles) {
    const candidates = [
      ...GLOBAL_STORAGE_NAMESPACES.map((ns) => ({ filename: `usb_global_${ns}.json`, key: ns })),
      { filename: 'usb_storage_global_index.json', key: 'storage.index' },
    ];
    for (const cand of candidates) {
      try {
        const existing = await ttTryGetJson('global', cand.key, options.win);
        if (existing.found) continue; // 目标已有数据，不覆盖
        const read = await options.legacyServerFiles.readJson(cand.filename);
        if (!read.found || read.value === undefined) continue;
        const verified = await writeAndVerify('global', cand.key, read.value, options.win);
        if (!verified) {
          report.errors.push(`校验失败：file:${cand.filename}`);
          continue;
        }
        report.migratedServerFiles.push(cand.filename);
      } catch (err) {
        // 旧 /user/files/ 在部分 TT 环境下可能不可达，记录但不阻断
        report.errors.push(`迁移文件异常 ${cand.filename}: ${err instanceof Error ? err.message : String(err)}`);
      }
    }
  }

  // 4. 仅在零错误时写入迁移完成标记；否则保留未标记状态以便下次重试
  if (report.errors.length === 0) {
    await ttSetJson('global', TT_MIGRATION_MARKER_KEY, {
      schema: 1,
      done: true,
      migratedAt: Date.now(),
      migratedLocalStorageKeys: report.migratedLocalStorageKeys,
      migratedServerFiles: report.migratedServerFiles,
      migratedIdbKeys: report.migratedIdbKeys,
    }, options.win);
  }

  return report;
}

export type { TauriTavernExtensionStoreApi };
