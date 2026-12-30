import { getConfig } from './config-store';
import { readBundledPlayData } from '../../plays/data';
import { playTypes } from './constants';
import { readSelectedPlays, type SelectedPlay } from './play-state-store';
import { getPlayLibrary } from './play-library';
import { requestWorldbookProjection } from './worldbook-projection-events';

// 保留旧条目名常量供 legacy-worldbook-entries 回收与 nsfw-guidance 过滤历史条目使用。
export const PLAY_WB_NAME = 'UBS-玩法-清单（请勿手动开启）';
export const ITEM_USE_HEAD_WB_NAME = 'UBS-玩法-物品使用（头）';
export const ITEM_USE_TAIL_WB_NAME = 'UBS-玩法-物品使用（尾）';
const MANAGED_PREFIX = 'UBS-玩法-';

export function isManagedPlayEntry(comment: string): boolean {
  return typeof comment === 'string' && comment.startsWith(MANAGED_PREFIX);
}

export interface PlayData {
  plays: Array<{ name: string; category: string; content: string }>;
  markers: { positionStart: string; positionEnd: string; itemHead: string; itemTail: string };
}

export function getPlayData(): PlayData { return readBundledPlayData(); }

const categoryOrder = new Map(playTypes.map((type, index) => [type.key, index]));
void categoryOrder;

let _playExtPromptSyncer: ((force?: boolean) => void) | null = null;
/** 由 extension-prompt-runtime 注册，避免 play-worldbook 反向依赖。 */
export function setPlayExtensionPromptSyncer(fn: ((force?: boolean) => void) | null): void {
  _playExtPromptSyncer = fn;
}

/**
 * 拼装当前已选玩法的动态提示词文本（供 setExtensionPrompt 内存槽注入，零世界书写入）。
 * 按「选择顺序」拼接各玩法写作指南；内容来源 = 内置库 + 自定义玩法（play-library）。
 */
export function buildPlayPromptText(
  selected: SelectedPlay[] = getLatestPlayWorldbookSelection(),
  data: PlayData | null = getPlayData(),
): string {
  if (!Array.isArray(selected) || selected.length === 0 || !data) return '';
  const contentByName = new Map(data.plays.map(play => [play.name, play.content]));
  for (const custom of getPlayLibrary().customPlays) contentByName.set(custom.name, custom.content);
  const body = selected.map(item => contentByName.get(item.name) || '').filter(Boolean);
  if (body.length === 0) return '';
  return [data.markers.positionStart, ...body, data.markers.positionEnd].join('\n');
}

/**
 * 拼装物品使用动态提示词文本（供 setExtensionPrompt 内存槽注入，零世界书写入）。
 */
export function buildItemUsePromptText(
  active: boolean = getLatestItemUseWorldbookActive(),
  data: PlayData | null = getPlayData(),
): string {
  if (!active || !data?.markers) return '';
  return [data.markers.itemHead, data.markers.itemTail].filter(Boolean).join('\n');
}

let latestSelected: SelectedPlay[] | null = null;
let latestItemUseActive: boolean | null = null;

export function syncPlayWorldbook(selected?: SelectedPlay[]): void {
  latestSelected = [...(selected ?? readSelectedPlays())];
  _playExtPromptSyncer?.();
  requestWorldbookProjection('play', 'data-change');
}

export function disablePlayWorldbook(): void {
  syncPlayWorldbook([]);
}

export function syncItemUseEntries(active: boolean): void {
  latestItemUseActive = active;
  _playExtPromptSyncer?.();
  requestWorldbookProjection('item-use', 'data-change');
}

export function disableItemUseEntries(): void {
  syncItemUseEntries(false);
}

export function resetPlayWorldbookCache(): void {
  latestSelected = null;
  latestItemUseActive = null;
}

export function getLatestPlayWorldbookSelection(): SelectedPlay[] {
  return latestSelected ? [...latestSelected] : readSelectedPlays();
}

export function getLatestItemUseWorldbookActive(): boolean {
  return latestItemUseActive ?? getConfig().itemUseEnabled;
}
