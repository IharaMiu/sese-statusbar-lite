// ===== 生理 · 孕程 · 淫纹 · era 私密开发存储层 =====
// 单聊天状态走 `story-floor-store`（随聊天楼层精准回滚，且自动在 TauriTavern 下落盘 extension.store）；
// 跨聊天开发档案模板库走 `tt-extension-store`（global/intimate.templates），原版 SillyTavern 回退 localStorage。

import { getCurrentStoryChatKey, readStoryFeature, writeStoryFeature } from '../story-floor-store';
import { isTauriTavernStoreAvailable, ttSetJson, ttTryGetJson } from '../tt-extension-store';
import { _lsGet, _lsSet } from '../config-store';
import { plainClone } from '../deep-clone';
import { createFemalePhysState } from './gestation';
import { createEraDevState } from './era-dev';
import type {
  DevTemplatePack,
  DevTemplateProfileSnapshot,
  IntimateCharacterBundle,
  IntimateStoreState,
} from './types';

export const INTIMATE_STORY_KEY = 'intimate.monitor';
export const INTIMATE_TEMPLATES_KEY = 'intimate.templates';
const LS_TEMPLATES_KEY = 'ub_intimate_templates_v1';

export function createEmptyIntimateStore(): IntimateStoreState {
  return {
    schema: 1,
    currentDay: 1,
    rngSeed: 20261228,
    characters: {},
    males: {},
    processedEvents: {},
    appliedCalibrations: {},
    recentLogs: [],
  };
}

let _memCache: IntimateStoreState | null = null;
let _memCacheChatKey: string | null = null;
let _templatesCache: DevTemplatePack[] | null = null;

function currentChatCacheKey(): string {
  try {
    return getCurrentStoryChatKey() || '';
  } catch {
    return '';
  }
}

export function loadIntimateStore(): IntimateStoreState {
  const key = currentChatCacheKey();
  const raw = readStoryFeature<Partial<IntimateStoreState> | null>(INTIMATE_STORY_KEY, null);
  if (raw && typeof raw === 'object' && raw.schema === 1) {
    _memCache = {
      schema: 1,
      currentDay: Number.isFinite(raw.currentDay) ? Number(raw.currentDay) : 1,
      rngSeed: Number.isFinite(raw.rngSeed) ? Number(raw.rngSeed) : 20261228,
      characters: raw.characters && typeof raw.characters === 'object' ? raw.characters : {},
      males: raw.males && typeof raw.males === 'object' ? raw.males : {},
      processedEvents: raw.processedEvents && typeof raw.processedEvents === 'object' ? raw.processedEvents : {},
      appliedCalibrations: raw.appliedCalibrations && typeof raw.appliedCalibrations === 'object' ? raw.appliedCalibrations : {},
      recentLogs: Array.isArray(raw.recentLogs) ? raw.recentLogs.slice(-30) : [],
    };
  } else {
    _memCache = createEmptyIntimateStore();
  }
  _memCacheChatKey = key;
  return _memCache;
}

export function peekIntimateStore(): IntimateStoreState {
  const key = currentChatCacheKey();
  if (_memCache && _memCacheChatKey === key) return _memCache;
  return loadIntimateStore();
}

export function resetIntimateStoreCache(): void {
  _memCache = null;
  _memCacheChatKey = null;
}

export function saveIntimateStore(state: IntimateStoreState): Promise<boolean> {
  state.recentLogs = state.recentLogs.slice(-30);
  _memCache = state;
  _memCacheChatKey = currentChatCacheKey();
  return writeStoryFeature(INTIMATE_STORY_KEY, state);
}

export function ensureCharacterBundle(
  state: IntimateStoreState,
  name: string,
  opts?: { isProtagonist?: boolean },
): IntimateCharacterBundle {
  const clean = name.trim();
  if (!state.characters[clean]) {
    state.characters[clean] = {
      phys: createFemalePhysState(clean, state.currentDay, { isProtagonist: opts?.isProtagonist }),
      dev: createEraDevState(clean, { isProtagonist: opts?.isProtagonist }),
    };
  }
  return state.characters[clean];
}

export function appendIntimateLog(state: IntimateStoreState, char: string, text: string): void {
  state.recentLogs.push({ day: state.currentDay, char, text });
  if (state.recentLogs.length > 30) state.recentLogs.splice(0, state.recentLogs.length - 30);
}

// ===== 确定性伪随机生成器（跟随楼层状态可回滚） =====
export function nextDeterministicRand(state: IntimateStoreState): number {
  state.rngSeed = (Math.imul(state.rngSeed || 1, 1664525) + 1013904223) >>> 0;
  return state.rngSeed / 4294967296;
}

// ===== 开发档案模板库（全局持久化，支持导入/导出与同卡开局套用） =====
export function snapshotProfileForTemplate(bundle: IntimateCharacterBundle): DevTemplateProfileSnapshot {
  const primaryPartner = Object.values(bundle.dev.partners)[0];
  return plainClone({
    name: bundle.phys.name,
    defense: bundle.dev.defense,
    shy: bundle.dev.shy,
    sensoryResist: bundle.dev.sensoryResist,
    innateTraits: bundle.dev.innateTraits,
    trait: bundle.phys.trait,
    markStyle: bundle.phys.markStyle,
    markLevel: bundle.phys.markLevel,
    zones: bundle.dev.zones,
    wombDev: bundle.dev.wombDev,
    loveLevel: bundle.dev.loveLevel,
    lustLevel: bundle.dev.lustLevel,
    consents: primaryPartner ? primaryPartner.consents : {
      kiss: false, sex: false, raw: false, dangerRaw: false, drink: false, anal: false, publicPlay: false,
    },
    firstTimes: bundle.dev.firstTimes,
  });
}

export function applyTemplateSnapshotToBundle(
  bundle: IntimateCharacterBundle,
  snap: DevTemplateProfileSnapshot,
  partnerName = '主角',
): void {
  bundle.dev.defense = snap.defense;
  bundle.dev.shy = snap.shy;
  bundle.dev.sensoryResist = snap.sensoryResist;
  bundle.dev.innateTraits = [...(snap.innateTraits || [])];
  bundle.phys.trait = snap.trait;
  bundle.phys.markStyle = snap.markStyle;
  bundle.phys.markLevel = snap.markLevel;
  bundle.dev.zones = plainClone(snap.zones);
  bundle.dev.wombDev = plainClone(snap.wombDev);
  bundle.dev.loveLevel = snap.loveLevel;
  bundle.dev.lustLevel = snap.lustLevel;
  bundle.dev.firstTimes = plainClone(snap.firstTimes || []);
  const p = bundle.dev.partners[partnerName] || (bundle.dev.partners[partnerName] = {
    name: partnerName, turns: 0, vaginalMl: 0, totalSemen: 0, consents: { ...snap.consents }, lastDay: null,
  });
  p.consents = { ...snap.consents };
}

export async function loadDevTemplateLibrary(): Promise<DevTemplatePack[]> {
  if (_templatesCache) return _templatesCache;
  if (isTauriTavernStoreAvailable()) {
    try {
      const res = await ttTryGetJson<DevTemplatePack[]>('global', INTIMATE_TEMPLATES_KEY);
      _templatesCache = res.found && Array.isArray(res.value) ? res.value : [];
      return _templatesCache;
    } catch { /* fall through */ }
  }
  try {
    const raw = _lsGet(LS_TEMPLATES_KEY);
    _templatesCache = raw ? (JSON.parse(raw) as DevTemplatePack[]) : [];
  } catch {
    _templatesCache = [];
  }
  return _templatesCache;
}

export async function saveDevTemplateLibrary(packs: DevTemplatePack[]): Promise<void> {
  _templatesCache = packs;
  if (isTauriTavernStoreAvailable()) {
    try {
      await ttSetJson('global', INTIMATE_TEMPLATES_KEY, packs);
      return;
    } catch { /* fall through */ }
  }
  _lsSet(LS_TEMPLATES_KEY, JSON.stringify(packs));
}
