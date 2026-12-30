import { getCurrentStoryChatKey, isStoryStorageReady, readStoryFeature, writeStoryFeatures } from '../unified-statusbar/core/story-floor-store';
import { wardrobeStore, withWardrobeMutationLock, WARDROBE_PROFILES_STORY_KEY } from '../unified-statusbar/core/wardrobe-store';
import { requestWorldbookProjection } from '../unified-statusbar/core/worldbook-projection-events';
import { sillyTavernContext } from '../unified-statusbar/core/env';
import { fnv1a36 } from '../unified-statusbar/core/stable-hash';
import { isRefillMode } from '../unified-statusbar/core/refill-mode';
import { registerVisualPortraitProvider } from '../unified-statusbar/core/visual-port';
import {
  applyVisualEdits,
  blankRecord,
  buildVisualContext,
  emptyArchive,
  normalizeArchive,
  planVisualItemChange,
  text,
  validActor,
  VISUAL_KEY,
  visualOrigin,
  isVisualHistoryCompatible,
  currentContextRecord,
  type VisualArchive,
  type VisualEdit,
  type VisualItem,
  type VisualRecord,
  type VisualStyle,
  type VisualContextOptions,
} from './model';

export function getVisualArchive(): VisualArchive {
  return normalizeArchive(readStoryFeature(VISUAL_KEY, emptyArchive()));
}

export function visualStorageReady(): boolean {
  return isStoryStorageReady();
}

export function getVisualRecord(actorKey: string, name: string): VisualRecord {
  return getVisualArchive().records[actorKey] || blankRecord(actorKey, name);
}

export function originalAvsIsActive(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return !!((window as any).__AVS_V4_BRIDGE__?.runtime || (window.parent as any)?.__AVS_V4_BRIDGE__?.runtime || (window as any).__AVS_V4_RUNTIME__);
  } catch {
    return false;
  }
}

export function visualLifecycleAvailable(): boolean {
  const ctx = sillyTavernContext();
  return typeof ctx?.eventSource?.on === 'function' && typeof ctx?.eventSource?.off === 'function'
    && ['MESSAGE_SWIPED', 'MESSAGE_EDITED', 'MESSAGE_UPDATED', 'GENERATION_STARTED'].every(k => typeof ctx?.eventTypes?.[k] === 'string');
}

export function visualRecordIsCurrent(record: VisualRecord): boolean {
  return isVisualHistoryCompatible(record, sillyTavernContext()?.chat || []);
}

export function getCurrentVisualArchive(): VisualArchive {
  const archive = getVisualArchive();
  const originalActive = originalAvsIsActive();
  const chat = sillyTavernContext()?.chat || [];
  for (const [key, record] of Object.entries(archive.records)) {
    if (originalActive || !visualRecordIsCurrent(record)) record.enabled = false;
    archive.records[key] = currentContextRecord(record, chat);
  }
  return archive;
}

export function visualScope(actorKey: string): string {
  const chat = sillyTavernContext()?.chat || [];
  const history = chat.map((m: any) => [m.id ?? m.send_date ?? '', m.swipe_id ?? 0, Array.isArray(m.swipes) ? m.swipes[m.swipe_id || 0] : m.mes, !!m.is_user]);
  const wardrobe = wardrobeStore.load();
  return JSON.stringify(['standalone', getCurrentStoryChatKey(), fnv1a36(JSON.stringify(history)), getVisualArchive().records[actorKey] || null, wardrobe.actorProfiles[actorKey] || null, wardrobe.items]);
}

export function assertVisualScope(actorKey: string, expected: string): void {
  if (!visualStorageReady()) throw new Error('聊天存储尚未就绪，请稍后再试');
  if (isRefillMode()) throw new Error('重填期间暂停外观写入，请先结束重填');
  if (visualScope(actorKey) !== expected) throw new Error('聊天、楼层或人物记录已变化，请重新打开外观详情；本次草稿未保存');
}

export interface VisualSaveDraft {
  actorKey: string;
  name: string;
  scope: string;
  edits: VisualEdit[];
  enabled: boolean;
  style: VisualStyle;
}

export async function saveVisualDraft(draft: VisualSaveDraft): Promise<void> {
  if (!validActor(draft.actorKey) || !text(draft.name, 120)) throw new Error('人物身份无效');
  if (draft.enabled && originalAvsIsActive()) throw new Error('旧 AVS Core 正在运行。请先停用旧 Core 并刷新，再启用融合档案，避免两套外观提示同时生效');
  if (draft.enabled && !visualLifecycleAvailable()) throw new Error('酒馆未提供外观所需的回复切换事件，暂时只能保存关闭的档案');
  const owner = getCurrentStoryChatKey();
  await withWardrobeMutationLock(owner, async () => {
    assertVisualScope(draft.actorKey, draft.scope);
    const archive = getVisualArchive();
    let base = archive.records[draft.actorKey] || blankRecord(draft.actorKey, draft.name);
    if (!visualRecordIsCurrent(base)) base = blankRecord(draft.actorKey, draft.name);
    const floor = (sillyTavernContext()?.chat?.length || 0) - 1;
    const next = applyVisualEdits(base, draft.edits, floor);
    next.name = text(draft.name, 120);
    next.enabled = draft.enabled;
    next.style = draft.style === 'avs' ? 'avs' : 'universal';
    next.origin = visualOrigin(sillyTavernContext()?.chat || []);
    archive.records[draft.actorKey] = next;
    if (!await writeStoryFeatures({ [VISUAL_KEY]: archive })) throw new Error('外观档案保存尚未确认，请检查存储状态后重新打开核对');
    if (getCurrentStoryChatKey() !== owner) return;
    requestWorldbookProjection('visual-archive', 'data-change');
  });
}

export async function saveVisualItem(actorKey: string, name: string, scope: string, item: VisualItem): Promise<void> {
  if (!validActor(actorKey)) throw new Error('人物身份无效');
  const owner = getCurrentStoryChatKey();
  await withWardrobeMutationLock(owner, async () => {
    assertVisualScope(actorKey, scope);
    const archive = getVisualArchive(), wardrobe = wardrobeStore.load();
    const base = archive.records[actorKey] || blankRecord(actorKey, name);
    if (!visualRecordIsCurrent(base)) throw new Error('此档案属于另一条回复，请先按当前回复重新整理并保存外观详情');
    const next = planVisualItemChange(base, wardrobe, item);
    next.record.origin = visualOrigin(sillyTavernContext()?.chat || []);
    archive.records[actorKey] = next.record;
    if (!await writeStoryFeatures({ [VISUAL_KEY]: archive, [WARDROBE_PROFILES_STORY_KEY]: next.profiles })) {
      throw new Error('物品状态保存尚未确认，请检查存储状态后重新打开核对');
    }
    if (getCurrentStoryChatKey() !== owner) return;
    wardrobeStore.adoptExternal({ ...wardrobe, actorProfiles: next.profiles });
    requestWorldbookProjection('wardrobe', 'data-change');
    requestWorldbookProjection('visual-archive', 'data-change');
  });
}

export function visualPortraitContext(actorKey: string, _name: string, options: VisualContextOptions = {}): string {
  const record = getCurrentVisualArchive().records[actorKey];
  return buildVisualContext(record, wardrobeStore.load(), options);
}

export function visualOwnsClothing(actorKey: string): boolean {
  return !!getCurrentVisualArchive().records[actorKey]?.enabled && !!wardrobeStore.load().actorProfiles[actorKey];
}

registerVisualPortraitProvider({
  getPortraitContext: visualPortraitContext,
  ownsClothing: visualOwnsClothing,
});
