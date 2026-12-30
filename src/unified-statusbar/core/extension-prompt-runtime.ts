// ===== 原生扩展提示注入运行时（动静分离 · 常驻高频动态层） =====
// 将原写死在角色卡主世界书中的高频蓝灯条目迁出到 SillyTavern 官方 setExtensionPrompt 内存槽：
//   - ubs_intimate_monitor (原 UBS-生理孕程与私密开发)
//   - ubs_calendar_today   (原 UBS-日历-今日)
//   - ubs_calendar_future  (原 UBS-日历-未发生)
// 兼容原版 SillyTavern 与 TauriTavern；无 setExtensionPrompt 环境（单测等）静默记入内存快照 Map。

import { getConfig } from './config-store';
import { sillyTavernContext } from './env';
import { isRefillMode } from './refill-mode';
import { getCurrentStoryChatKey } from './story-floor-store';
import { buildIntimateWorldbookText } from './intimate-engine/runtime';
import { buildCalendarFuturePromptText, buildCalendarTodayPromptText, setCalendarExtensionPromptSyncer } from './calendar-core';

export const EXT_PROMPT_KEY_INTIMATE = 'ubs_intimate_monitor';
export const EXT_PROMPT_KEY_CALENDAR_TODAY = 'ubs_calendar_today';
export const EXT_PROMPT_KEY_CALENDAR_FUTURE = 'ubs_calendar_future';

export const EXT_PROMPT_POSITION_BEFORE_PROMPT = 0;
export const EXT_PROMPT_POSITION_IN_CHAT = 1;
export const EXT_PROMPT_ROLE_SYSTEM = 0;

interface SlotMeta {
  value: string;
  position: number;
  depth: number;
}

const _slotCache = new Map<string, SlotMeta>();
let _lastChatKey: string | null = null;

function writeExtensionPrompt(
  key: string,
  value: string,
  position: number,
  depth: number,
  force = false,
): void {
  const prev = _slotCache.get(key);
  if (!force && prev && prev.value === value && prev.position === position && prev.depth === depth) {
    return;
  }
  _slotCache.set(key, { value, position, depth });
  try {
    const ctx = sillyTavernContext();
    if (ctx && typeof ctx.setExtensionPrompt === 'function') {
      ctx.setExtensionPrompt(key, value, position, depth, false, EXT_PROMPT_ROLE_SYSTEM);
    }
  } catch (_e) {
    /* 宿主异常时保持内存快照不抛错 */
  }
}

function resolveChatKey(): string | null {
  try {
    const key = getCurrentStoryChatKey();
    return key ? String(key) : null;
  } catch {
    return null;
  }
}

function handleChatSwitchForceFlag(curChatKey: string | null): boolean {
  if (_lastChatKey !== curChatKey) {
    _lastChatKey = curChatKey;
    return true;
  }
  return false;
}

export function syncIntimateExtensionPrompt(force = false): void {
  const cfg = getConfig();
  const chatKey = resolveChatKey();
  const pos = EXT_PROMPT_POSITION_IN_CHAT;
  const depth = cfg.dsCacheOptimize ? 0 : 1;
  const disabled = !chatKey || isRefillMode() || cfg.intimateMonitorMode === 'off' || cfg.intimateMonitorMode === 'record_only';
  const value = disabled ? '' : buildIntimateWorldbookText();
  writeExtensionPrompt(EXT_PROMPT_KEY_INTIMATE, value, pos, depth, force);
}

export function syncCalendarExtensionPrompts(force = false): void {
  const cfg = getConfig();
  const chatKey = resolveChatKey();
  const disabled = !chatKey || isRefillMode() || cfg.calendarEnabled === false;

  const todayValue = disabled ? '' : buildCalendarTodayPromptText();
  writeExtensionPrompt(
    EXT_PROMPT_KEY_CALENDAR_TODAY,
    todayValue,
    EXT_PROMPT_POSITION_IN_CHAT,
    0,
    force,
  );

  const futureValue = disabled ? '' : buildCalendarFuturePromptText();
  const futurePos = cfg.dsCacheOptimize
    ? EXT_PROMPT_POSITION_IN_CHAT
    : EXT_PROMPT_POSITION_BEFORE_PROMPT;
  writeExtensionPrompt(
    EXT_PROMPT_KEY_CALENDAR_FUTURE,
    futureValue,
    futurePos,
    0,
    force,
  );
}

setCalendarExtensionPromptSyncer(syncCalendarExtensionPrompts);

export function syncAllDynamicExtensionPrompts(): void {
  const force = handleChatSwitchForceFlag(resolveChatKey());
  syncIntimateExtensionPrompt(force);
  syncCalendarExtensionPrompts(force);
}

export function clearAllDynamicExtensionPrompts(): void {
  const cfg = getConfig();
  _lastChatKey = null;
  writeExtensionPrompt(
    EXT_PROMPT_KEY_INTIMATE,
    '',
    EXT_PROMPT_POSITION_IN_CHAT,
    cfg.dsCacheOptimize ? 0 : 1,
    true,
  );
  writeExtensionPrompt(
    EXT_PROMPT_KEY_CALENDAR_TODAY,
    '',
    EXT_PROMPT_POSITION_IN_CHAT,
    0,
    true,
  );
  writeExtensionPrompt(
    EXT_PROMPT_KEY_CALENDAR_FUTURE,
    '',
    cfg.dsCacheOptimize ? EXT_PROMPT_POSITION_IN_CHAT : EXT_PROMPT_POSITION_BEFORE_PROMPT,
    0,
    true,
  );
}

/** 供单测与 UI 预览读取当前 3 个动态槽位的注入文本快照。 */
export function getDynamicExtensionPromptSnapshot(): Record<string, string> {
  return {
    [EXT_PROMPT_KEY_INTIMATE]: _slotCache.get(EXT_PROMPT_KEY_INTIMATE)?.value ?? '',
    [EXT_PROMPT_KEY_CALENDAR_TODAY]: _slotCache.get(EXT_PROMPT_KEY_CALENDAR_TODAY)?.value ?? '',
    [EXT_PROMPT_KEY_CALENDAR_FUTURE]: _slotCache.get(EXT_PROMPT_KEY_CALENDAR_FUTURE)?.value ?? '',
  };
}
