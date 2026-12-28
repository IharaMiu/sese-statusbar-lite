// ===== 角色卡内紧凑状态胶囊（直显周期/孕周/精液余量/淫纹/era 开发度，点击直达调校面板） =====
import { escapeAttr, escapeHtml } from '../core/html-escape';
import { getConfig } from '../core/config-store';
import { peekIntimateStore } from '../core/intimate-engine/store';
import { getCycleInfo, getPregnancyStageInfo, summarizeWomb, TATTOO_META } from '../core/intimate-engine/gestation';
import { computeDevSummary } from '../core/intimate-engine/era-dev';
import { isEligibleForIntimateMonitor } from '../core/intimate-engine/runtime';

export function buildIntimateCapsuleHtml(charName: string | null | undefined): string {
  const cfg = getConfig();
  if (cfg.intimateMonitorMode === 'off') return '';
  const name = String(charName || '').trim();
  if (!name) return '';

  const state = peekIntimateStore();
  const bundle = state.characters[name];
  if (!bundle || bundle.phys.gender !== 'female' || !isEligibleForIntimateMonitor(name)) return '';

  const pills: string[] = [];
  const attrName = escapeAttr(name);

  if (bundle.phys.pregnancy) {
    const info = getPregnancyStageInfo(bundle.phys, state.currentDay);
    const label = info ? `孕 ${info.week} 周 · ${info.stageName}` : '妊娠中';
    pills.push(`<button type="button" class="ub-intimate-capsule ub-intimate-capsule--preg" data-intimate-char="${attrName}" title="点击打开生理与开发调校面板">${escapeHtml(label)}</button>`);
  } else {
    const cycle = getCycleInfo(bundle.phys, state.currentDay);
    if (!cycle.isNoCycle) {
      const cls = cycle.phase === '排卵期' ? 'ub-intimate-capsule--ovul' : cycle.phase === '经期' ? 'ub-intimate-capsule--period' : '';
      const womb = summarizeWomb(bundle.phys, state.currentDay);
      const dropHint = womb.totalVolumeMl >= 0.4 ? ` · 💧${womb.totalVolumeMl}ml` : '';
      pills.push(`<button type="button" class="ub-intimate-capsule ${cls}" data-intimate-char="${attrName}" title="点击查看 28 天周期与精液池">${escapeHtml(`${cycle.phase} D${cycle.cycleDay}${dropHint}`)}</button>`);
    } else {
      pills.push(`<button type="button" class="ub-intimate-capsule" data-intimate-char="${attrName}" title="点击查看生理档案">${escapeHtml(bundle.phys.trait)}</button>`);
    }
  }

  if (bundle.phys.markStyle !== 'none' && bundle.phys.markLevel > 0) {
    const meta = TATTOO_META[bundle.phys.markStyle];
    pills.push(`<button type="button" class="ub-intimate-capsule ub-intimate-capsule--tattoo" data-intimate-char="${attrName}" title="${escapeAttr(meta.effectDesc)}">${escapeHtml(`${meta.label} Lv.${bundle.phys.markLevel}`)}</button>`);
  }

  if (cfg.intimateMonitorMode !== 'phys_only') {
    const sum = computeDevSummary(bundle.dev);
    pills.push(`<button type="button" class="ub-intimate-capsule ub-intimate-capsule--era" data-intimate-char="${attrName}" title="点击查看五部位开发与合意边界">${escapeHtml(`${sum.loveLabel}·${sum.lustLabel} | ${sum.zoneBadge}`)}</button>`);
  }

  if (!pills.length) return '';
  return `<div class="ub-intimate-capsules">${pills.join('')}</div>`;
}
