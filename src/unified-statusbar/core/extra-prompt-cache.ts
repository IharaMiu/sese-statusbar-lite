import { _lsGet, _lsSet } from './config-store';
import {
  encodeSafeStoreToken,
  isTauriTavernStoreAvailable,
  ttSetJson,
  ttTryGetJson,
} from './tt-extension-store';

// 长按额外提示词缓存：每个长按入口全局一份最近确认输入，长按打开时预填复用。
// 大采访配置弹窗非长按入口，亦复用此机制（打开预填上次确认的额外要求）。
// TauriTavern 下走 extension.store（global/extra-prompts.*），原版酒馆保持 localStorage 不变。
export const EXTRA_PROMPT_CACHE_KEYS = {
  investigation: 'ub_extra_investigation',
  nsfwGuidance: 'ub_extra_nsfw_guidance',
  calendar: 'ub_extra_calendar',
  mapRefresh: 'ub_extra_map_refresh',
  mapLibGen: 'ub_extra_map_lib_gen',
  interview: 'ub_extra_interview',
} as const;

const ttCacheMirror = new Map<string, string>();
let ttHydrated = false;

function toTtKey(lsKey: string): string {
  const short = lsKey.replace(/^ub_extra_/, '').replace(/_/g, '-');
  return `extra-prompts.${encodeSafeStoreToken(short)}`;
}

/** 启动期在 TauriTavern 下将长按提示词缓存预热到内存镜像。 */
export async function hydrateExtraPromptCache(): Promise<void> {
  if (ttHydrated || !isTauriTavernStoreAvailable()) return;
  ttHydrated = true;
  await Promise.all(Object.values(EXTRA_PROMPT_CACHE_KEYS).map(async (lsKey) => {
    try {
      const res = await ttTryGetJson<string>('global', toTtKey(lsKey));
      if (res.found && typeof res.value === 'string' && res.value.trim()) {
        ttCacheMirror.set(lsKey, res.value.trim());
      }
    } catch { /* ignore */ }
  }));
}

export function readExtraPromptCache(key: string): string {
  if (isTauriTavernStoreAvailable()) {
    const cached = ttCacheMirror.get(key);
    if (cached) return cached;
  }
  return (_lsGet(key) || '').trim();
}

export function writeExtraPromptCache(key: string, value: string): void {
  const v = (value || '').trim();
  if (!v) return;
  if (isTauriTavernStoreAvailable()) {
    ttCacheMirror.set(key, v);
    void ttSetJson('global', toTtKey(key), v).catch(() => { /* ignore */ });
    return;
  }
  _lsSet(key, v);
}
