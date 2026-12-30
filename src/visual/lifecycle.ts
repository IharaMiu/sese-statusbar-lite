import { sillyTavernContext } from '../unified-statusbar/core/env';
import { emitUbEvent, UB_EVENT } from '../unified-statusbar/core/events';
import { registerExternalWorldbookProjection, requestExternalWorldbookProjectionAsync } from '../unified-statusbar/core/worldbook-projection-runtime';
import { isStoryStorageReady } from '../unified-statusbar/core/story-floor-store';
import { reconcileCurrentVisualEntries } from './projection';

function ensureVisualProjectionRegistered(): void {
  registerExternalWorldbookProjection({
    id: 'visual-archive',
    // 禁用人物档案后也要运行撤场；存储未就绪由 reconcile 内部守卫。
    isEnabled: () => true,
    reconcile: reconcileCurrentVisualEntries,
  });
}

ensureVisualProjectionRegistered();

// Native event names verified in SillyTavern 06bde939/public/scripts/events.js.
// https://github.com/SillyTavern/SillyTavern/blob/06bde939fb1e9c4c8d8641d810f0a916b5bce127/public/scripts/events.js
// Callback ignores payload; installed eventTypes + on/off are capability-checked.
export function initVisualLifecycle(): void {
  ensureVisualProjectionRegistered();
  const ctx = sillyTavernContext(), source = ctx?.eventSource, types = ctx?.eventTypes;
  if (!source?.on || !source?.off || !types) return;
  const win = window as any;
  if (win.__ub_visual_lifecycle?.source === source) return;
  win.__ub_visual_lifecycle?.dispose?.();
  const refresh = async (): Promise<void> => {
    emitUbEvent(UB_EVENT.storyCacheChanged);
    if (isStoryStorageReady()) await requestExternalWorldbookProjectionAsync('visual-archive', 'data-change');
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
