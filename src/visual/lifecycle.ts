import { sillyTavernContext } from '../unified-statusbar/core/env';
import { emitUbEvent, UB_EVENT } from '../unified-statusbar/core/events';

// Native event names verified in SillyTavern 06bde939/public/scripts/events.js.
// https://github.com/SillyTavern/SillyTavern/blob/06bde939fb1e9c4c8d8641d810f0a916b5bce127/public/scripts/events.js
// 视觉档案已停写世界书，仅保留消息事件监听以通知视觉面板与立绘提供器刷新缓存。
export function initVisualLifecycle(): void {
  const ctx = sillyTavernContext(), source = ctx?.eventSource, types = ctx?.eventTypes;
  if (!source?.on || !source?.off || !types) return;
  const win = window as any;
  if (win.__ub_visual_lifecycle?.source === source) return;
  win.__ub_visual_lifecycle?.dispose?.();
  const refresh = (): void => {
    emitUbEvent(UB_EVENT.storyCacheChanged);
  };
  const events = [...new Set(['MESSAGE_SWIPED', 'MESSAGE_EDITED', 'MESSAGE_UPDATED', 'MESSAGE_SWIPE_DELETED', 'MESSAGE_RECEIVED', 'GENERATION_STARTED'].map(k => types[k]).filter(e => typeof e === 'string' && e))];
  for (const event of events) source.on(event, refresh);
  const dispose = (): void => {
    for (const event of events) source.off(event, refresh);
    window.removeEventListener('beforeunload', dispose);
    if (win.__ub_visual_lifecycle?.dispose === dispose) delete win.__ub_visual_lifecycle;
  };
  win.__ub_visual_lifecycle = { source, dispose };
  window.addEventListener('beforeunload', dispose, { once: true });
}
