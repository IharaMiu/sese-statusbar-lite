// ===== 衣柜穿搭文本与协调器（停写世界书，仅服务前端展示、生图与手动换装回写数据库） =====
import {
  WARDROBE_DISPLAY_ORDER,
  selectionItemIds,
  type WardrobeActorProfile,
  type WardrobeItem,
  type WardrobeState,
} from './wardrobe-types';
import { PROTAGONIST_ACTOR_KEY } from './wardrobe-actors';
import {
  type WardrobeRosterEntry,
} from './wardrobe-roster';

export const WARDROBE_PROTAGONIST_ENTRY_NAME = 'UBS-衣柜-主角当前穿搭';
export const WARDROBE_PROTAGONIST_ENTRY_COMMENT = '主角当前穿搭';
export const WARDROBE_PROTAGONIST_ENTRY_ORDER = 8125;
export const WARDROBE_CHARACTER_ENTRY_PREFIX = 'UBS-衣柜-角色当前穿搭-';
const WARDROBE_PERSISTENCE_PARAGRAPH = '除非用户在对话中明确要求脱下、更换、损坏或丢弃，后续叙事应保持这些服饰，不要无故恢复旧穿搭或新增未列出的衣物。';

export interface WardrobeWorldbookBindings {
  primary?: string | null;
  additional?: string[];
}

export interface WardrobeWorldbookSyncResult {
  ok: boolean;
  error?: string;
  stale?: boolean;
}

export interface WardrobeWorldbookSyncOptions {
  isCurrent?: () => boolean;
}

export type WardrobeProjectionMutationResult =
  | { ok: true; value: { changed: boolean } }
  | { ok: false; error: string };

export interface WardrobeProjectionOrchestrationDeps {
  isEnabled(): boolean;
  getProjectionIdentity(): string;
  /** 名单表未暖缓存时返回 null=名单不可用；null 时本编排直接跳过（绝不能当空名单处理）。 */
  collectRoster(): readonly WardrobeRosterEntry[] | null;
  process(
    roster: readonly WardrobeRosterEntry[],
    dateKey: string,
    rng: () => number,
  ): Promise<WardrobeProjectionMutationResult>;
  getSnapshot(): WardrobeState;
  project(
    state: WardrobeState,
    roster: readonly WardrobeRosterEntry[],
    enabled: true,
    originIdentity: string,
  ): Promise<WardrobeWorldbookSyncResult>;
  disable(originIdentity: string): Promise<WardrobeWorldbookSyncResult>;
}

export interface WardrobeProjectionOrchestrationOptions {
  dateKey?: string;
  rng?: () => number;
  originIdentity?: string;
}

export interface WardrobeProjectionOrchestrationResult extends WardrobeWorldbookSyncResult {
  changed: boolean;
}

export function createWardrobePanelOpenCoordinator(
  getActivePopup: () => string | null,
) {
  let generation = 0;
  return {
    invalidate(): void {
      generation++;
    },
    async open(
      prepare: () => Promise<boolean>,
      show: () => void,
    ): Promise<boolean> {
      const requestGeneration = ++generation;
      const ready = await prepare();
      if (!ready
        || requestGeneration !== generation
        || getActivePopup() !== 'wardrobe') {
        return false;
      }
      show();
      return true;
    },
  };
}

export function createWardrobeProjectionOrchestrator(
  deps: WardrobeProjectionOrchestrationDeps,
) {
  return async function orchestrateWardrobeProjection(
    options: WardrobeProjectionOrchestrationOptions = {},
  ): Promise<WardrobeProjectionOrchestrationResult> {
    const originIdentity = options.originIdentity || deps.getProjectionIdentity();
    if (deps.getProjectionIdentity() !== originIdentity) {
      return {
        ok: false,
        stale: true,
        error: '聊天已切换，本次衣柜协调已取消',
        changed: false,
      };
    }
    if (!deps.isEnabled()) {
      return {
        ...(await deps.disable(originIdentity)),
        changed: false,
      };
    }
    const roster = deps.collectRoster();
    if (!roster) {
      // 名单表不可读（冷启动/切卡窗口）：跳过本 tick——把 null 当空名单喂给 reconcile
      // 会把全部 NPC 穿搭档案误判为「已移出名单」而持久化删除。表暖后下个 tick 自动重试。
      return { ok: true, changed: false };
    }
    const mutation = await deps.process(
      roster,
      options.dateKey || '',
      options.rng || Math.random,
    );
    if (!mutation.ok) {
      return { ok: false, error: mutation.error, changed: false };
    }
    return {
      ...(await deps.project(deps.getSnapshot(), roster, true, originIdentity)),
      changed: mutation.value.changed,
    };
  };
}

function resolvedOutfitItems(
  state: WardrobeState,
  profile: WardrobeActorProfile | undefined,
): WardrobeItem[] {
  if (!profile) return [];
  const byId = new Map(state.items.map(item => [item.id, item]));
  return selectionItemIds(profile.currentOutfit)
    .map(id => byId.get(id))
    .filter((item): item is WardrobeItem => !!item);
}

export interface PresentOutfitColumns {
  currentOutfit: string;
  top: string;
  bottom: string;
  underwear: string;
  socks: string;
  shoes: string;
  accessory: string;
}

/** 按 V5.3 在场角色表 7 列结构聚合角色当前穿戴（供手动换装后原子回写数据库，避免分项列残留旧衣被 AI 覆写）。 */
export function buildActorPresentOutfitColumns(
  state: WardrobeState,
  profile: WardrobeActorProfile | undefined,
): PresentOutfitColumns {
  const items = resolvedOutfitItems(state, profile);
  const joinBy = (cats: ReadonlyArray<WardrobeItem['category']>): string => {
    const names = items.filter(it => cats.includes(it.category)).map(it => it.name.trim()).filter(Boolean);
    return names.length ? names.join('、') : '无';
  };
  const top = joinBy(['上装', '外套', '连体服']);
  const bottomRaw = joinBy(['下装']);
  const hasOnePiece = items.some(it => it.category === '连体服');
  const bottom = bottomRaw !== '无' ? bottomRaw : (hasOnePiece ? '（连体）' : '无');
  const underwear = joinBy(['文胸', '内裤']);
  const socks = joinBy(['袜类']);
  const shoes = joinBy(['鞋靴']);
  const accessory = joinBy(['头饰', '配饰']);
  const currentOutfit = buildActorOutfitItems(state, profile) || '无';
  return { currentOutfit, top, bottom, underwear, socks, shoes, accessory };
}

export function buildActorOutfitContent(
  state: WardrobeState,
  profile: WardrobeActorProfile,
): string {
  const items = resolvedOutfitItems(state, profile);
  if (items.length === 0) return '';
  const lines = [
    `【${profile.actorKey === PROTAGONIST_ACTOR_KEY ? '主角' : profile.displayName}当前穿搭｜持续事实】`,
    WARDROBE_PERSISTENCE_PARAGRAPH,
  ];
  for (const category of WARDROBE_DISPLAY_ORDER) {
    const group = items.filter(item => item.category === category);
    if (group.length === 0) continue;
    if (category === '配饰') {
      lines.push('配饰：', ...group.map(item => `· ${item.name}——${item.description}`));
    } else {
      const item = group[0];
      lines.push(`${category}：${item.name}——${item.description}`);
    }
  }
  return lines.join('\n');
}

/** 构造适合写入数据库角色表/在场角色表穿搭列的紧凑摘要（名称 + 简述）。 */
export function buildActorOutfitItems(
  state: WardrobeState,
  profile: WardrobeActorProfile | undefined,
): string {
  const items = resolvedOutfitItems(state, profile);
  if (items.length === 0) return '';
  return items
    .map(item => {
      const desc = String(item.description || '').trim();
      return desc ? `${item.name}（${desc}）` : item.name;
    })
    .join('、');
}

function protagonistProfile(state: WardrobeState): WardrobeActorProfile | undefined {
  return state.actorProfiles?.[PROTAGONIST_ACTOR_KEY];
}

export function buildProtagonistOutfitContent(state: WardrobeState): string {
  const profile = protagonistProfile(state);
  return profile ? buildActorOutfitContent(state, profile) : '';
}

export function buildProtagonistOutfitItems(state: WardrobeState): string {
  const items = resolvedOutfitItems(state, protagonistProfile(state));
  if (items.length === 0) return '';
  const singles = items.filter(item => item.category !== '配饰').map(item => item.name);
  const accessories = items.filter(item => item.category === '配饰').map(item => item.name);
  return [...singles, ...accessories].join('、');
}

export function buildProtagonistOutfitSummary(state: WardrobeState): string {
  const items = buildProtagonistOutfitItems(state);
  return items ? `当前穿搭：${items}` : '当前穿搭：未设置';
}

export function createWardrobeProjectionCoordinator(
  getCurrentChatKey: () => string,
) {
  let tail: Promise<void> = Promise.resolve();
  return function coordinateWardrobeProjection(
    originChatKey: string,
    project: (
      isCurrent: () => boolean,
    ) => Promise<WardrobeWorldbookSyncResult>,
  ): Promise<WardrobeWorldbookSyncResult> {
    const expectedChatKey = String(originChatKey || '');
    const isCurrent = (): boolean => getCurrentChatKey() === expectedChatKey;
    const run = tail.catch(() => undefined).then(() => (
      isCurrent()
        ? project(isCurrent)
        : {
          ok: false,
          stale: true,
          error: '聊天已切换，本次衣柜协调已取消',
        }
    ));
    tail = run.then(() => undefined, () => undefined);
    return run;
  };
}

/** 衣柜不再写入角色世界书（由数据库角色表/在场角色表负责正文注入，手动换装回写数据库）。 */
export async function syncWardrobeWorldbook(
  _state?: WardrobeState,
  _roster?: readonly WardrobeRosterEntry[],
  _enabled?: boolean,
  _options?: WardrobeWorldbookSyncOptions,
): Promise<WardrobeWorldbookSyncResult> {
  return { ok: true };
}

export function disableWardrobeWorldbook(
  _options?: WardrobeWorldbookSyncOptions,
): Promise<WardrobeWorldbookSyncResult> {
  return Promise.resolve({ ok: true });
}
