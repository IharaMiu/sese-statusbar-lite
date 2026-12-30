// ===== 设置面板轻量桥（自 config-panel.ts 拆分，支持设置面板按需懒加载） =====
import { getToastr } from '../core/env';

let _onConfigChanged: (() => void) | null = null;

export function setConfigChangeCallback(cb: () => void): void {
  _onConfigChanged = cb;
}

export function hasConfigChangeCallback(): boolean {
  return _onConfigChanged !== null;
}

/** 供非面板入口（如状态栏内配色切换按钮）在 setConfig 后触发与面板等同的全量重渲染链。 */
export function notifyConfigChanged(): void {
  if (_onConfigChanged) _onConfigChanged();
}

/** 重置悬浮按钮位置到屏幕正中间（防拖到看不见的地方找不到）。 */
export function resetFloatingBtnToCenter(): void {
  try {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    let resetCount = 0;
    const gearBtn = document.getElementById('ac-persistent-settings');
    if (gearBtn) {
      const gx = Math.round(vw / 2 - 22);
      const gy = Math.round(vh / 2 - 22);
      try { localStorage.setItem('statusbar-gear-pos', JSON.stringify({ x: gx, y: gy })); } catch (_e) { /* ignore */ }
      gearBtn.style.left = gx + 'px';
      gearBtn.style.top = gy + 'px';
      gearBtn.style.right = 'auto';
      gearBtn.style.bottom = 'auto';
      resetCount++;
    }
    const ftBtn = document.getElementById('ac-fixed-toggle');
    if (ftBtn) {
      const rect = ftBtn.getBoundingClientRect();
      const bw = rect ? rect.width : 40;
      const bh = rect ? rect.height : 40;
      const cx = Math.round(vw / 2 - bw / 2);
      const cy = Math.round(vh / 2 - bh / 2);
      try { localStorage.setItem('statusbar-fixed-btn-pos', JSON.stringify({ x: cx, y: cy })); } catch (_e) { /* ignore */ }
      ftBtn.style.left = cx + 'px';
      ftBtn.style.top = cy + 'px';
      ftBtn.style.right = 'auto';
      ftBtn.style.bottom = 'auto';
      resetCount++;
    }
    if (resetCount > 0) getToastr()?.success('悬浮按钮已重置到屏幕正中间', '悬浮按钮');
    else getToastr()?.error('未找到可重置的悬浮按钮', '悬浮按钮');
  } catch (_e) {
    getToastr()?.error('重置失败', '悬浮按钮');
  }
}
