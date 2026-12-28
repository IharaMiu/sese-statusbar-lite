import { STANDARD_RECURSION } from '../unified-statusbar/core/constants';
import { dsCachePos, registerManagedWbEntry } from '../unified-statusbar/core/wb-position';
import { fnv1a36 } from '../unified-statusbar/core/stable-hash';
import { isStoryStorageReady } from '../unified-statusbar/core/story-floor-store';
import { wardrobeStore } from '../unified-statusbar/core/wardrobe-store';
import { buildVisualContext, type VisualArchive } from './model';
import { getCurrentVisualArchive } from './service';
import type { WardrobeState } from '../unified-statusbar/core/wardrobe-types';

const PREFIX = 'UBS-视觉档案-';
const POSITION = { type: 'before_character_definition', role: 'system', depth: 2, order: 8127 } as const;
const managed = (entry: any): boolean => typeof entry?.name === 'string' && entry.name.startsWith(PREFIX);
registerManagedWbEntry({ match: managed, origPos: () => POSITION });

// 酒馆助手读回时会补齐 strategy 等默认属性，只比较本模块负责的字段。
function sameOwnedValue(actual: any, expected: any): boolean {
  if (Array.isArray(expected)) return Array.isArray(actual) && actual.length === expected.length && expected.every((v, i) => sameOwnedValue(actual[i], v));
  if (expected && typeof expected === 'object') return !!actual && Object.entries(expected).every(([k, v]) => sameOwnedValue(actual[k], v));
  return actual === expected;
}

export function reconcileVisualEntries(entries: any[], archive: VisualArchive, wardrobe: WardrobeState): boolean {
  const desired = Object.values(archive.records).filter(r => r.enabled).map(r => {
    const content = buildVisualContext(r, wardrobe);
    if (!content) return null;
    return { name: `${PREFIX}${fnv1a36(r.actorKey)}`, comment: `${r.name}视觉档案`, enabled: true, content,
      strategy: r.actorKey === 'protagonist' ? { type: 'constant', keys: [] } : { type: 'selective', keys: [r.name] },
      position: dsCachePos(POSITION), recursion: STANDARD_RECURSION, addMemo: true, triggers: [] };
  }).filter(Boolean);
  const existing = entries.filter(managed);
  if (existing.length === desired.length && desired.every((e, i) => sameOwnedValue(existing[i], e))) return false;
  // 保留本功能旧 uid，其余条目连同未知字段原样保留。
  const byName = new Map(existing.map(e => [e.name, e]));
  const result = entries.filter(e => !managed(e));
  for (const entry of desired) { const old = byName.get(entry!.name); result.push({ ...old, ...entry, ...(old?.uid != null ? { uid: old.uid } : {}) }); }
  entries.splice(0, entries.length, ...result);
  return true;
}
export function reconcileCurrentVisualEntries(entries: any[]): boolean {
  if (!isStoryStorageReady()) return false;
  return reconcileVisualEntries(entries, getCurrentVisualArchive(), wardrobeStore.load());
}
