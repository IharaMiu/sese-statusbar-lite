import initialCatalog from './worldbook-plays.json';
import { fetchDistJson, isExternalAssetBuild } from '../unified-statusbar/core/asset-loader';

let _catalog: { categories: string[]; plays: any[] } = initialCatalog as any;
let _loading: Promise<void> | null = null;

export const bundledPlayCategories = (_catalog.categories || []).map(key => ({ key, label: key }));
export const bundledPlayCatalog = _catalog;

export function ensureBundledPlayDataLoaded(): Promise<void> {
  if (!isExternalAssetBuild() || (_catalog.plays && _catalog.plays.length > 0)) {
    return Promise.resolve();
  }
  if (!_loading) {
    _loading = fetchDistJson<{ categories: string[]; plays: any[] }>('data/worldbook-plays.json')
      .then((loaded) => {
        if (loaded && Array.isArray(loaded.plays)) {
          _catalog = loaded;
          bundledPlayCatalog.categories = loaded.categories || bundledPlayCatalog.categories;
          bundledPlayCatalog.plays = loaded.plays;
        }
      })
      .catch((err) => {
        console.warn('[ub] 外置玩法库加载失败:', err);
      })
      .finally(() => { _loading = null; });
  }
  return _loading;
}

/** 不改宿主数据、不写用户配置；旧同名条目优先，用户自定义由原玩法库覆盖。 */
export function mergeBundledPlayData(base: any) {
  if (isExternalAssetBuild() && (!_catalog.plays || _catalog.plays.length === 0)) {
    void ensureBundledPlayDataLoaded();
  }
  const plays = Array.isArray(base?.plays) ? base.plays : [];
  const seen = new Set<string>();
  const merged = [...plays, ...(_catalog.plays || [])].filter(p => {
    const name = typeof p?.name === 'string' ? p.name.trim() : '';
    if (!name || seen.has(name)) return false;
    seen.add(name); return true;
  });
  return {
    ...base, plays: merged,
    markers: {
      positionStart: '', positionEnd: '', itemHead: '', itemTail: '',
      ...(base?.markers || {}),
    },
  };
}
export function readBundledPlayData() {
  try {
    const host = window as any;
    return mergeBundledPlayData(host.__ub_play_data || host.parent?.__ub_play_data);
  } catch { return mergeBundledPlayData(null); }
}
