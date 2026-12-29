// ===== 生理 · 孕程 · 淫纹 · era 私密开发一体化可视化调校面板 =====
import { escapeAttr, escapeHtml } from '../core/html-escape';
import { getConfig, setConfig } from '../core/config-store';
import { getToastr } from '../core/env';
import { requestWorldbookProjection } from '../core/worldbook-projection-events';
import { isHostDark } from './panel-color-mode';
import { markPopupShown } from './html-builder';
import { ensureStyleOnce } from './style-once';
import { INTIMATE_PANEL_CSS } from '../styles/intimate-panel';
import type { IntimateStoreState } from '../core/intimate-engine/types';
import {
  AWARENESS_LABELS,
  getCycleInfo,
  getPregnancyStageInfo,
  summarizeWomb,
  TATTOO_META,
  resolvePregnancyOutcome,
} from '../core/intimate-engine/gestation';
import {
  applyManualCharacterEdits,
  computeDevSummary,
  CONSENT_META,
  DEV_SPEED_MODES,
  DEV_STYLE_MODES,
  ensurePartner,
  EXP_THRESHOLDS,
  LOVE_ORDER,
  LUST_ORDER,
  ZONE_KEYS,
  ZONE_META,
} from '../core/intimate-engine/era-dev';
import {
  applyTemplateSnapshotToBundle,
  ensureCharacterBundle,
  loadDevTemplateLibrary,
  loadIntimateStore,
  saveDevTemplateLibrary,
  saveIntimateStore,
  snapshotProfileForTemplate,
} from '../core/intimate-engine/store';
import {
  aiBackfillIntimateProfile,
  buildIntimateWorldbookText,
  hydrateInitialProfileFromSheets,
  isEligibleForIntimateMonitor,
  listEligibleIntimateCharacters,
} from '../core/intimate-engine/runtime';
import {
  buildWombStageTelemetry,
  ensureIntimateWombImages,
  getWombArtSrc,
  resolveWombArtKeys,
  type IntimateSkinId,
} from '../core/intimate-engine/womb-art';
import type {
  AwarenessLevel,
  CervixStateKey,
  DevSpeedMode,
  DevStyleMode,
  DevTemplatePack,
  FertilityTrait,
  FirstTimeEntry,
  IntimateMonitorMode,
  ManualCharacterEditDraft,
  PregnancyOutcome,
  RateMode,
  TattooStyle,
  ZoneKey,
} from '../core/intimate-engine/types';

const MODAL_ID = 'ub-intimate-modal-root';
let _activeEscHandler: ((ev: KeyboardEvent) => void) | null = null;

const TATTOO_SPRITE_FIT: Record<Exclude<TattooStyle, 'none'>, ReadonlyArray<{ scale: number; ty: number }>> = {
  bloom: [
    { scale: 2.05, ty: 2 },
    { scale: 1.85, ty: 2 },
    { scale: 1.62, ty: 1 },
    { scale: 1.52, ty: 1 },
    { scale: 1.46, ty: 1 },
  ],
  fallen: [
    { scale: 1.32, ty: -6 },
    { scale: 1.28, ty: -8 },
    { scale: 1.22, ty: -8 },
    { scale: 1.16, ty: -10 },
    { scale: 1.12, ty: -12 },
  ],
  wing: [
    { scale: 1.8, ty: 2 },
    { scale: 1.7, ty: 2 },
    { scale: 1.28, ty: -2 },
    { scale: 1.16, ty: -6 },
    { scale: 1.05, ty: -10 },
  ],
  bond: [
    { scale: 1.52, ty: 2 },
    { scale: 1.32, ty: -6 },
    { scale: 1.32, ty: -6 },
    { scale: 1.2, ty: -9 },
    { scale: 1.15, ty: -12 },
  ],
};

let _pendingPersistTimer: ReturnType<typeof setTimeout> | null = null;
let _pendingPersistState: IntimateStoreState | null = null;

/** 立即提交防抖队列中的生理档案落盘与世界书投影（关窗/切卡前调用）。 */
export function flushIntimatePanelPersist(): void {
  if (_pendingPersistTimer !== null) {
    clearTimeout(_pendingPersistTimer);
    _pendingPersistTimer = null;
  }
  if (_pendingPersistState) {
    const st = _pendingPersistState;
    _pendingPersistState = null;
    void saveIntimateStore(st);
    requestWorldbookProjection('intimate-monitor', 'manual');
  }
}

function scheduleIntimatePersist(state: IntimateStoreState): void {
  _pendingPersistState = state;
  if (_pendingPersistTimer !== null) clearTimeout(_pendingPersistTimer);
  _pendingPersistTimer = setTimeout(() => {
    _pendingPersistTimer = null;
    const st = _pendingPersistState;
    _pendingPersistState = null;
    if (!st) return;
    void saveIntimateStore(st);
    requestWorldbookProjection('intimate-monitor', 'manual');
  }, 250);
}

function closeModal(): void {
  flushIntimatePanelPersist();
  if (_activeEscHandler) {
    document.removeEventListener('keydown', _activeEscHandler);
    _activeEscHandler = null;
  }
  document.getElementById(MODAL_ID)?.remove();
}

function applyIntimateThemeClass(root: HTMLElement): void {
  const cfg = getConfig();
  const themeStyle = cfg.style || 'tavern';
  const isDark = (themeStyle === 'tavern' || cfg.panelColorMode === 'tavern')
    ? isHostDark()
    : !!cfg.darkTheme;
  root.className = `ub-intimate-modal ub-intimate-theme-${themeStyle}${isDark ? ' dark' : ''}`;
  root.setAttribute('data-ub-theme', themeStyle);
}

export function showIntimateMonitorPopup(initialCharName?: string, onUpdated?: () => void): void {
  ensureStyleOnce('ub-intimate-panel-css', INTIMATE_PANEL_CSS);
  closeModal();
  const state = loadIntimateStore();
  const eligible = listEligibleIntimateCharacters();
  let hydratedAny = false;
  for (const item of eligible) {
    const isNew = !state.characters[item.name];
    const bundle = ensureCharacterBundle(state, item.name, { isProtagonist: item.isProtagonist });
    if (isNew) {
      hydrateInitialProfileFromSheets(bundle, item.name, item.isProtagonist, state.currentDay);
      hydratedAny = true;
    } else if (bundle.phys.gender !== 'female') {
      bundle.phys.gender = 'female';
      hydratedAny = true;
    }
  }
  const eligibleNames = eligible.map(e => e.name);
  if (hydratedAny) void saveIntimateStore(state);

  let selected = (initialCharName && eligibleNames.includes(initialCharName))
    ? initialCharName
    : (eligibleNames[0] || '');
  let skinId: IntimateSkinId = (() => {
    try {
      return localStorage.getItem('ub-intimate-skin') === 'moe' ? 'moe' : 'classic';
    } catch {
      return 'classic';
    }
  })();
  let capacityMl: 6 | 100 = (() => {
    try {
      return localStorage.getItem('ub-intimate-capacity') === '100' ? 100 : 6;
    } catch {
      return 6;
    }
  })();
  let editMode = false;

  const root = document.createElement('div');
  root.id = MODAL_ID;
  applyIntimateThemeClass(root);
  document.body.appendChild(root);
  markPopupShown();

  _activeEscHandler = (ev: KeyboardEvent) => {
    if (ev.key !== 'Escape') return;
    const ae = document.activeElement as HTMLElement | null;
    if (ae && (ae.tagName === 'INPUT' || ae.tagName === 'TEXTAREA' || ae.tagName === 'SELECT' || ae.isContentEditable)) return;
    closeModal();
  };
  document.addEventListener('keydown', _activeEscHandler);

  let mousedownOnBackdrop = false;
  root.addEventListener('mousedown', (ev) => {
    mousedownOnBackdrop = ev.target === root;
  }, true);

  const notify = (): void => {
    scheduleIntimatePersist(state);
    onUpdated?.();
  };

  const render = async (): Promise<void> => {
    try {
    applyIntimateThemeClass(root);
    const cfg = getConfig();
    const allNames = Object.keys(state.characters).filter(n =>
      state.characters[n]?.phys?.gender === 'female' && isEligibleForIntimateMonitor(n)
    );
    if (!selected || !allNames.includes(selected)) selected = allNames[0] || '';
    const bundle = selected ? state.characters[selected] : null;
    const templates = await loadDevTemplateLibrary();
    const artPack = await ensureIntimateWombImages();

    let bodyHtml = '';
    if (!bundle) {
      bodyHtml = '<div class="ub-intimate-section">当前暂无符合准入条件的女性或可怀孕角色（纯男性及未标明性别的角色已自动过滤）。请在角色表中确认性别/属性后重试。</div>';
    } else if (editMode) {
      const cycle = getCycleInfo(bundle.phys, state.currentDay);
      const womb = summarizeWomb(bundle.phys, state.currentDay);
      const preg = bundle.phys.pregnancy;
      const pp = bundle.phys.postpartum;
      const pregInfo = getPregnancyStageInfo(bundle.phys, state.currentDay);
      const physMode: 'cycle' | 'pregnant' | 'postpartum' = preg ? 'pregnant' : pp ? 'postpartum' : 'cycle';
      const curCycleDay = cycle.isNoCycle ? 1 : cycle.cycleDay;
      const curPregWeek = pregInfo ? pregInfo.week : 8;
      const curPpDays = pp ? Math.max(1, Math.min(56, state.currentDay - pp.endedDay + 1)) : 7;
      const indActive = bundle.phys.ovulationInducerUntilDay !== null && state.currentDay <= bundle.phys.ovulationInducerUntilDay;
      const impActive = bundle.phys.implantationBoostUntilDay !== null && state.currentDay <= bundle.phys.implantationBoostUntilDay;
      const firstSlots: FirstTimeEntry['slot'][] = ['初吻', '初口', '初夜', '初后庭'];
      const ftMap = new Map(bundle.dev.firstTimes.map(f => [f.slot, f]));

      bodyHtml += `
      <form class="ub-intimate-edit-form" data-act="edit-form" onsubmit="return false;">
        <div class="ub-intimate-section">
          <div class="ub-intimate-section-title"><span>① 生理状态与周期 / 孕程（${escapeHtml(selected)}）</span></div>
          <div class="ub-intimate-edit-grid">
            <label class="ub-intimate-edit-row">
              <span>当前状态</span>
              <select name="physMode">
                <option value="cycle"${physMode === 'cycle' ? ' selected' : ''}>正常周期</option>
                <option value="pregnant"${physMode === 'pregnant' ? ' selected' : ''}>妊娠中</option>
                <option value="postpartum"${physMode === 'postpartum' ? ' selected' : ''}>产后期</option>
              </select>
            </label>
            <label class="ub-intimate-edit-row">
              <span>受孕体质</span>
              <select name="trait">
                ${(['普通', '易孕', '难孕', '未初潮', '不孕'] as FertilityTrait[]).map(t => `<option value="${t}"${bundle.phys.trait === t ? ' selected' : ''}>${t}</option>`).join('')}
              </select>
            </label>
            <label class="ub-intimate-edit-row">
              <span>宫口状态</span>
              <select name="cervixState">
                <option value="closed"${bundle.phys.cervixState === 'closed' ? ' selected' : ''}>闭合</option>
                <option value="softened"${bundle.phys.cervixState === 'softened' ? ' selected' : ''}>微张松软</option>
                <option value="descended"${bundle.phys.cervixState === 'descended' ? ' selected' : ''}>子宫下沉</option>
              </select>
            </label>
            <label class="ub-intimate-edit-row">
              <span>周期顺延(天)</span>
              <input type="number" name="pillShiftDays" min="0" max="14" value="${bundle.phys.pillShiftDays || 0}">
            </label>
          </div>
          <div class="ub-intimate-edit-grid" data-mode-block="cycle"${physMode === 'cycle' ? '' : ' style="display:none;"'}>
            <label class="ub-intimate-edit-row">
              <span>周期第几天(1-28)</span>
              <input type="number" name="cycleDay" min="1" max="28" value="${curCycleDay}">
            </label>
          </div>
          <div class="ub-intimate-edit-grid" data-mode-block="pregnant"${physMode === 'pregnant' ? '' : ' style="display:none;"'}>
            <label class="ub-intimate-edit-row">
              <span>当前孕周(1-40)</span>
              <input type="number" name="pregWeek" min="1" max="40" value="${curPregWeek}">
            </label>
            <label class="ub-intimate-edit-row">
              <span>生物学父亲</span>
              <input type="text" name="pregFather" value="${escapeAttr(preg?.father || '主角')}">
            </label>
            <label class="ub-intimate-edit-row">
              <span>孕情知情</span>
              <select name="pregAwareness">
                ${(['unaware', 'suspecting', 'confirmed'] as AwarenessLevel[]).map(a => `<option value="${a}"${(preg?.awareness || 'unaware') === a ? ' selected' : ''}>${AWARENESS_LABELS[a]}</option>`).join('')}
              </select>
            </label>
            <label class="ub-intimate-edit-check"><input type="checkbox" name="pregTwins"${preg?.twins ? ' checked' : ''}> 双胞胎</label>
          </div>
          <div class="ub-intimate-edit-grid" data-mode-block="postpartum"${physMode === 'postpartum' ? '' : ' style="display:none;"'}>
            <label class="ub-intimate-edit-row">
              <span>产后第几天(1-56)</span>
              <input type="number" name="postpartumDays" min="1" max="56" value="${curPpDays}">
            </label>
            <label class="ub-intimate-edit-row">
              <span>结局类型</span>
              <select name="postpartumOutcome">
                ${(['分娩', '分娩暂离', '妊娠中止'] as PregnancyOutcome[]).map(o => `<option value="${o}"${(pp?.outcome || '分娩') === o ? ' selected' : ''}>${o}</option>`).join('')}
              </select>
            </label>
            <label class="ub-intimate-edit-row">
              <span>子女数</span>
              <input type="number" name="postpartumChildren" min="0" max="4" value="${pp?.children ?? 1}">
            </label>
            <label class="ub-intimate-edit-row">
              <span>生父</span>
              <input type="text" name="postpartumFather" value="${escapeAttr(pp?.father || '主角')}">
            </label>
          </div>
          <div class="ub-intimate-edit-checks">
            <label class="ub-intimate-edit-check"><input type="checkbox" name="protectionActive"${bundle.phys.protectionActive ? ' checked' : ''}> 防护生效</label>
            <label class="ub-intimate-edit-check"><input type="checkbox" name="ovulationInducer"${indActive ? ' checked' : ''}> 排卵诱发中</label>
            <label class="ub-intimate-edit-check"><input type="checkbox" name="dualOvulation"${bundle.phys.dualOvulation ? ' checked' : ''}> 双排卵</label>
            <label class="ub-intimate-edit-check"><input type="checkbox" name="implantationBoost"${impActive ? ' checked' : ''}> 着床稳定加成</label>
          </div>
        </div>

        <div class="ub-intimate-section">
          <div class="ub-intimate-section-title">
            <span>② 宫腔精液池（等比缩放）与淫纹</span>
            <button type="button" data-act="edit-drain-zero">一键排空（设 0）</button>
          </div>
          <div class="ub-intimate-edit-grid">
            <label class="ub-intimate-edit-row">
              <span>留存总量(ml)</span>
              <input type="number" name="wombMl" step="0.1" min="0" max="2000" value="${womb.totalVolumeMl}">
            </label>
            <label class="ub-intimate-edit-row">
              <span>补记来源</span>
              <input type="text" name="wombSource" value="${escapeAttr(womb.dominantSource || '手动补记')}" placeholder="新增部分记此来源">
            </label>
            <label class="ub-intimate-edit-row">
              <span>淫纹样式</span>
              <select name="markStyle">
                ${(Object.keys(TATTOO_META) as TattooStyle[]).map(k => `<option value="${k}"${bundle.phys.markStyle === k ? ' selected' : ''}>${TATTOO_META[k].label}</option>`).join('')}
              </select>
            </label>
            <label class="ub-intimate-edit-row">
              <span>淫纹等级</span>
              <select name="markLevel">
                ${[0, 1, 2, 3, 4, 5].map(l => `<option value="${l}"${bundle.phys.markLevel === l ? ' selected' : ''}>Lv.${l}</option>`).join('')}
              </select>
            </label>
          </div>
        </div>

        ${cfg.intimateMonitorMode !== 'phys_only' ? `
        <div class="ub-intimate-section">
          <div class="ub-intimate-section-title"><span>③ era 五部位开发等级与绝顶数</span></div>
          <div class="ub-intimate-edit-grid ub-intimate-edit-zones">
            ${ZONE_KEYS.map(k => {
              const z = bundle.dev.zones[k];
              return `<div class="ub-intimate-edit-zone">
                <span class="ub-intimate-edit-zone-name">${escapeHtml(ZONE_META[k].name)}</span>
                <select name="zoneLv_${k}">
                  ${[0, 1, 2, 3, 4, 5].map(l => `<option value="${l}"${z.level === l ? ' selected' : ''}>Lv.${l}</option>`).join('')}
                </select>
                <label class="ub-intimate-edit-inline">绝顶<input type="number" name="zoneOrg_${k}" min="0" max="9999" value="${z.orgasms}"></label>
              </div>`;
            }).join('')}
          </div>
          <div class="ub-intimate-edit-grid">
            <label class="ub-intimate-edit-row">
              <span>宫口开发</span>
              <select name="wombDevLevel">
                ${[0, 1, 2, 3].map(l => `<option value="${l}"${bundle.dev.wombDev.level === l ? ' selected' : ''}>Lv.${l}</option>`).join('')}
              </select>
            </label>
            <label class="ub-intimate-edit-row">
              <span>精液中毒</span>
              <select name="semenAddictLevel">
                ${[0, 1, 2, 3, 4, 5].map(l => `<option value="${l}"${bundle.dev.semenAddictLevel === l ? ' selected' : ''}>Lv.${l}</option>`).join('')}
              </select>
            </label>
            <label class="ub-intimate-edit-row">
              <span>恋爱阶段</span>
              <select name="loveLevel">
                ${LOVE_ORDER.map((lbl, i) => `<option value="${i}"${bundle.dev.loveLevel === i ? ' selected' : ''}>${lbl}</option>`).join('')}
              </select>
            </label>
            <label class="ub-intimate-edit-row">
              <span>爱欲阶段</span>
              <select name="lustLevel">
                ${LUST_ORDER.map((lbl, i) => `<option value="${i}"${bundle.dev.lustLevel === i ? ' selected' : ''}>${lbl}</option>`).join('')}
              </select>
            </label>
            <label class="ub-intimate-edit-row">
              <span>反发等级</span>
              <select name="resentment">
                ${[0, 1, 2, 3].map(l => `<option value="${l}"${bundle.dev.resentment === l ? ' selected' : ''}>Lv.${l}</option>`).join('')}
              </select>
            </label>
            <label class="ub-intimate-edit-row">
              <span>心理防线</span>
              <select name="defense">
                <option value="high"${bundle.dev.defense === 'high' ? ' selected' : ''}>高</option>
                <option value="mid"${bundle.dev.defense === 'mid' ? ' selected' : ''}>中</option>
                <option value="low"${bundle.dev.defense === 'low' ? ' selected' : ''}>低</option>
              </select>
            </label>
          </div>
          <div class="ub-intimate-edit-checks">
            <label class="ub-intimate-edit-check"><input type="checkbox" name="shy"${bundle.dev.shy ? ' checked' : ''}> 易羞</label>
            <label class="ub-intimate-edit-check"><input type="checkbox" name="sensoryResist"${bundle.dev.sensoryResist ? ' checked' : ''}> 感官抗拒</label>
            <label class="ub-intimate-edit-row" style="flex:1;min-width:200px;">
              <span>先天体质</span>
              <input type="text" name="innateTraits" value="${escapeAttr(bundle.dev.innateTraits.join('、'))}" placeholder="逗号或顿号分隔">
            </label>
          </div>
        </div>

        <div class="ub-intimate-section">
          <div class="ub-intimate-section-title"><span>④ 累计统计与初体验铭牌（留空清除）</span></div>
          <div class="ub-intimate-edit-grid">
            <label class="ub-intimate-edit-row"><span>亲密回合</span><input type="number" name="cntSexTurns" min="0" max="99999" value="${bundle.dev.counts.sexTurns}"></label>
            <label class="ub-intimate-edit-row"><span>内射次数</span><input type="number" name="cntCreampies" min="0" max="99999" value="${bundle.dev.counts.creampies}"></label>
            <label class="ub-intimate-edit-row"><span>精饮次数</span><input type="number" name="cntDrinks" min="0" max="99999" value="${bundle.dev.counts.drinks}"></label>
            <label class="ub-intimate-edit-row"><span>总绝顶数</span><input type="number" name="cntOrgasms" min="0" max="99999" value="${bundle.dev.counts.orgasms}"></label>
          </div>
          <div class="ub-intimate-edit-grid ub-intimate-edit-firsts">
            ${firstSlots.map(slot => {
              const rec = ftMap.get(slot);
              return `<div class="ub-intimate-edit-first-row">
                <span>${slot}</span>
                <input type="text" name="ftPartner_${slot}" value="${escapeAttr(rec?.partner || '')}" placeholder="对象">
                <input type="text" name="ftNote_${slot}" value="${escapeAttr(rec?.note || '')}" placeholder="备注">
              </div>`;
            }).join('')}
          </div>
        </div>` : ''}

        <div class="ub-intimate-edit-actions">
          <button type="button" data-act="edit-cancel">取消</button>
          <button type="button" class="ub-intimate-btn-primary" data-act="edit-save">保存修改</button>
        </div>
      </form>`;
    } else {
      const cycle = getCycleInfo(bundle.phys, state.currentDay);
      const womb = summarizeWomb(bundle.phys, state.currentDay);
      const preg = bundle.phys.pregnancy;
      const pregInfo = getPregnancyStageInfo(bundle.phys, state.currentDay);
      const sum = computeDevSummary(bundle.dev);
      const partnerName = Object.keys(bundle.dev.partners)[0] || '主角';
      const partner = ensurePartner(bundle.dev, partnerName);

      // 0. 三环总览卡（敏感度 / 阴道状态 / 胎内）
      const maxLv = Math.max(...ZONE_KEYS.map(k => bundle.dev.zones[k].level));
      const totalOrgasms = ZONE_KEYS.reduce((acc, k) => acc + bundle.dev.zones[k].orgasms, 0);
      const sensLabel = ['未开发', '初萌', '渐敏', '十分敏感', '极度敏感', '绝顶体质'][Math.min(5, maxLv)];
      const vLv = bundle.dev.zones.V.level;
      const aLv = bundle.dev.zones.A.level;
      const vLabel = (bundle.dev.imprintPrevPartner && vLv >= 3)
        ? '深处铭记'
        : ['紧致未开', '初尝禁果', '渐渐适应', '熟稔贴合', '深处铭记', '彻底开发'][Math.min(5, vLv)];
      const aLabel = ['未开', '初开', '适应', '熟稔', '深开发', '彻底开发'][Math.min(5, aLv)];

      let wombRingMain = '空空如也';
      let wombRingSub = cycle.isNoCycle ? bundle.phys.trait : `${cycle.phase} · D${cycle.cycleDay}`;
      if (preg && pregInfo) {
        if (pregInfo.week <= 2) {
          wombRingMain = '已受精♥';
          wombRingSub = '着床酝酿中';
        } else {
          wombRingMain = `孕 ${pregInfo.week} 周`;
          wombRingSub = pregInfo.stageName;
        }
      } else if (womb.totalVolumeMl >= 0.4) {
        wombRingMain = `留存 ${womb.totalVolumeMl}ml`;
        wombRingSub = `有效活力 ${womb.effectiveVitality}`;
      }

      bodyHtml += `
      <div class="ub-intimate-rings">
        <div class="ub-intimate-ring-card">
          <div class="ub-intimate-ring-title">敏感度</div>
          <div class="ub-intimate-ring-circle"><span>${escapeHtml(sensLabel)}</span></div>
          <div class="ub-intimate-ring-sub">最高 Lv${maxLv} · 绝顶 ${totalOrgasms}</div>
        </div>
        <div class="ub-intimate-ring-card">
          <div class="ub-intimate-ring-title">阴道状态</div>
          <div class="ub-intimate-ring-circle"><span>${escapeHtml(vLabel)}</span></div>
          <div class="ub-intimate-ring-sub">肛状态 · ${escapeHtml(aLabel)}</div>
        </div>
        <div class="ub-intimate-ring-card">
          <div class="ub-intimate-ring-title">胎内</div>
          <div class="ub-intimate-ring-circle${preg ? ' is-preg' : womb.totalVolumeMl >= 0.4 ? ' is-filled' : ''}"><span>${escapeHtml(wombRingMain)}</span></div>
          <div class="ub-intimate-ring-sub">${escapeHtml(wombRingSub)}</div>
        </div>
      </div>`;

      // 1. 生理与 28 天周期条
      let stripHtml = '';
      for (let d = 1; d <= 28; d += 1) {
        const cls = d <= 7 ? 'period' : d <= 13 ? 'follicular' : d <= 18 ? 'ovulation' : 'luteal';
        const isToday = !cycle.isNoCycle && cycle.cycleDay === d;
        stripHtml += `<div class="ub-intimate-day ${cls}${isToday ? ' today' : ''}">${d}</div>`;
      }

      // 原插件一体式监测框（小腹孕肚 + 胎内截面叠图 + 淫纹徽章 + 实时描述 + 4 格统计）
      const artKeys = resolveWombArtKeys(bundle, state.currentDay, capacityMl);
      const telemetry = buildWombStageTelemetry(bundle, state.currentDay, capacityMl);
      const bellySrc = getWombArtSrc(artPack, skinId, artKeys.bellyKey);
      const cutawaySrc = getWombArtSrc(artPack, skinId, artKeys.cutawayKey);
      const subframeSrc = getWombArtSrc(artPack, skinId, artKeys.subframeKey);
      const tattooSrc = getWombArtSrc(artPack, skinId, artKeys.tattooKey);
      const fillBarPct = Math.min(100, telemetry.fillPercent);
      const unifiedCardHtml = `
        <div class="ub-intimate-unified-card">
          <div class="ub-intimate-unified-stage">
            <div class="ub-intimate-art-pair">
              ${bellySrc ? `<img class="ub-intimate-belly-img" src="${bellySrc}" alt="小腹/孕肚图" draggable="false">` : ''}
              ${cutawaySrc ? `<img class="ub-intimate-cutaway-img" src="${cutawaySrc}" alt="胎内截面图" draggable="false">` : ''}
              ${subframeSrc ? `<img class="ub-intimate-subframe" src="${subframeSrc}" alt="游动围卵" draggable="false">` : ''}
            </div>
            ${telemetry.stamp ? `<span class="ub-intimate-stage-stamp">${escapeHtml(telemetry.stamp)}</span>` : ''}
            ${telemetry.sfx ? `<span class="ub-intimate-stage-sfx">${escapeHtml(telemetry.sfx)}</span>` : ''}
            ${tattooSrc && bundle.phys.markLevel > 0 ? (() => {
              const col = Math.max(0, Math.min(4, bundle.phys.markLevel - 1));
              const isHot = telemetry.cervixBadge.includes('潮热');
              const bgPos = `${col * 25}% ${isHot ? 100 : 0}%`;
              const fit = bundle.phys.markStyle !== 'none'
                ? TATTOO_SPRITE_FIT[bundle.phys.markStyle][col]
                : { scale: 1.2, ty: 0 };
              return `<div class="ub-intimate-tattoo-badge"><div class="ub-intimate-tattoo-ring"><div class="ub-intimate-tattoo-sprite" style="background-image:url('${tattooSrc}');background-position:${bgPos};transform:translateY(${fit.ty}%) scale(${fit.scale});transform-origin:center;" role="img" aria-label="淫纹"></div></div><span>${escapeHtml(`${TATTOO_META[bundle.phys.markStyle].label} Lv${bundle.phys.markLevel}`)}</span></div>`;
            })() : ''}
          </div>
          <div class="ub-intimate-stage-meta">
            <div class="ub-intimate-stage-row">
              <span class="ub-intimate-stage-title">${escapeHtml(telemetry.phaseTitle)}</span>
              <span class="ub-intimate-stage-hot">${escapeHtml(telemetry.cervixBadge)}</span>
            </div>
            <div class="ub-intimate-stage-row ub-intimate-stage-sub">
              <span><b>${womb.totalVolumeMl} / ${capacityMl} ml</b> · <b>${telemetry.fillPercent}%</b></span>
              <span>活性余 ${telemetry.maxRemainDays} 日</span>
            </div>
            <div class="ub-intimate-fill-track"><div class="ub-intimate-fill-bar" style="width:${fillBarPct}%"></div></div>
          </div>
          <div class="ub-intimate-commentary">${escapeHtml(telemetry.commentary)}</div>
          <div class="ub-intimate-stats-4">
            <div class="ub-intimate-stat-cell"><span>当前留存</span><b>${womb.totalVolumeMl} ml</b></div>
            <div class="ub-intimate-stat-cell"><span>内射次数</span><b>${bundle.dev.counts.creampies}</b></div>
            <div class="ub-intimate-stat-cell"><span>最近来源</span><b>${escapeHtml(telemetry.lastSource)}</b></div>
            <div class="ub-intimate-stat-cell"><span>孕育记录</span><b>${bundle.phys.archive.length}</b></div>
          </div>
          ${womb.bySource.length ? '<div style="display:flex;flex-direction:column;gap:3px;padding-top:2px;">' + womb.bySource.map(s =>
            `<div class="ub-intimate-bar-row"><div class="ub-intimate-bar-head"><span>${escapeHtml(s.source)}</span><span>${s.volumeMl}ml · 占比 ${Math.round(s.share * 100)}%</span></div><div class="ub-intimate-bar-track"><div class="ub-intimate-bar-fill" style="width:${Math.round(s.share * 100)}%"></div></div></div>`
          ).join('') + '</div>' : ''}
        </div>`;

      bodyHtml += `
      <div class="ub-intimate-section">
        <div class="ub-intimate-section-title">
          <span>生理周期与孕程 · 第 ${state.currentDay} 天</span>
          <span>
            体质：<select data-act="trait">
              ${(['普通', '易孕', '难孕', '未初潮', '不孕'] as FertilityTrait[]).map(t => `<option value="${t}"${bundle.phys.trait === t ? ' selected' : ''}>${t}</option>`).join('')}
            </select>
            <button type="button" data-act="ai-backfill">AI 补档</button>
          </span>
        </div>
        ${preg && pregInfo ? `
          <div class="ub-intimate-plaque">
            <b>妊娠中 · 孕 ${pregInfo.week} 周（${escapeHtml(pregInfo.stageName)}）</b> · 生物学父亲：${escapeHtml(preg.father)}
            ${preg.twins ? ' · 双胞胎' : ''}
            <div style="margin-top:6px;display:flex;gap:6px;flex-wrap:wrap;align-items:center;">
              知情：<select data-act="awareness">
                ${(['unaware', 'suspecting', 'confirmed'] as AwarenessLevel[]).map(a => `<option value="${a}"${preg.awareness === a ? ' selected' : ''}>${AWARENESS_LABELS[a]}</option>`).join('')}
              </select>
              <button type="button" data-act="outcome" data-val="分娩">结算分娩</button>
              <button type="button" data-act="outcome" data-val="分娩暂离">母婴暂离</button>
              <button type="button" data-act="outcome" data-val="妊娠中止">妊娠中止</button>
            </div>
          </div>
        ` : `
          <div class="ub-intimate-strip">${stripHtml}</div>
          <div style="font-size:11px;opacity:.85;">
            当前：<b>${cycle.isNoCycle ? escapeHtml(bundle.phys.trait) : `${escapeHtml(cycle.phase)}（第 ${cycle.cycleDay}/28 天 · 距下次经期 ${cycle.daysUntilNextPeriod} 天）`}</b>
            ${bundle.phys.pillNote ? ` · ${escapeHtml(bundle.phys.pillNote)}` : ''}
          </div>
        `}
        ${unifiedCardHtml}
      </div>`;

      // 2. 淫纹系统
      bodyHtml += `
      <div class="ub-intimate-section">
        <div class="ub-intimate-section-title"><span>淫纹系统（Lv.0 ~ Lv.5）</span></div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;font-size:12px;">
          样式：<select data-act="tattoo-style">
            ${(Object.keys(TATTOO_META) as TattooStyle[]).map(k => `<option value="${k}"${bundle.phys.markStyle === k ? ' selected' : ''}>${TATTOO_META[k].label}</option>`).join('')}
          </select>
          等级：<select data-act="tattoo-level">
            ${[0, 1, 2, 3, 4, 5].map(l => `<option value="${l}"${bundle.phys.markLevel === l ? ' selected' : ''}>Lv.${l}</option>`).join('')}
          </select>
          <span style="opacity:.75;font-size:11px;">${escapeHtml(TATTOO_META[bundle.phys.markStyle].effectDesc)}</span>
        </div>
      </div>`;

      // 3. era 五部位开发与合意边界
      if (cfg.intimateMonitorMode !== 'phys_only') {
        bodyHtml += `
        <div class="ub-intimate-section">
          <div class="ub-intimate-section-title">
            <span>era 私密开发档案 · ${escapeHtml(sum.loveLabel)} × ${escapeHtml(sum.lustLabel)}</span>
            <span style="font-size:11px;font-weight:400;">宫口：${escapeHtml(sum.wombLabel)} · 精液中毒 Lv.${bundle.dev.semenAddictLevel}</span>
          </div>
          <div class="ub-intimate-grid">
            ${ZONE_KEYS.map(k => {
              const z = bundle.dev.zones[k];
              const nextReq = EXP_THRESHOLDS[Math.min(5, z.level + 1)];
              const pct = Math.min(100, Math.round((z.exp / Math.max(1, nextReq)) * 100));
              return `<div class="ub-intimate-bar-row">
                <div class="ub-intimate-bar-head"><span>${escapeHtml(ZONE_META[k].name)} Lv.${z.level}</span><span>${z.exp.toFixed(1)}/${nextReq} · 绝顶${z.orgasms}</span></div>
                <div class="ub-intimate-bar-track"><div class="ub-intimate-bar-fill" style="width:${pct}%"></div></div>
              </div>`;
            }).join('')}
          </div>
          <div style="font-size:11.5px;margin-top:4px;">对「${escapeHtml(partner.name)}」合意边界（点击切换）：</div>
          <div class="ub-intimate-chips">
            ${CONSENT_META.map(m => `<button type="button" class="ub-intimate-chip${partner.consents[m.key] ? ' on' : ''}" data-act="consent" data-partner="${escapeAttr(partner.name)}" data-key="${m.key}">${partner.consents[m.key] ? '✓ ' : ''}${escapeHtml(m.label)}</button>`).join('')}
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;font-size:11px;opacity:.85;">
            <span>恋爱：${LOVE_ORDER[bundle.dev.loveLevel]}</span>
            <span>爱欲：${LUST_ORDER[bundle.dev.lustLevel]}</span>
            <span>防线：${bundle.dev.defense === 'high' ? '高' : bundle.dev.defense === 'low' ? '低' : '中'}</span>
            ${bundle.dev.innateTraits.length ? `<span>先天体质：${escapeHtml(bundle.dev.innateTraits.join('、'))}</span>` : ''}
          </div>
          ${bundle.dev.firstTimes.length ? `<div class="ub-intimate-plaque">初体验铭牌：${bundle.dev.firstTimes.map(f => `${escapeHtml(f.slot)}·${escapeHtml(f.partner)}${f.note ? `（${escapeHtml(f.note)}）` : ''}`).join(' ｜ ')}</div>` : ''}
          ${bundle.dev.imprintPrevPartner ? `<div class="ub-intimate-plaque">肉体印记覆写：${escapeHtml(bundle.dev.imprintPrevPartner)} → ${escapeHtml(bundle.dev.imprintCurrentPartner)}（${bundle.dev.imprintCoverPct}%）</div>` : ''}
        </div>`;
      }

      // 3.5 当前正文注入预览（setExtensionPrompt: ubs_intimate_monitor）
      const previewText = buildIntimateWorldbookText();
      bodyHtml += `
      <details class="ub-intimate-section" style="padding:8px 12px;">
        <summary style="cursor:pointer;font-size:12px;font-weight:600;user-select:none;">查看当前正文注入预览（setExtensionPrompt）</summary>
        ${previewText
          ? `<pre style="margin:8px 0 0;white-space:pre-wrap;word-break:break-word;font-size:11px;line-height:1.5;max-height:220px;overflow:auto;padding:8px;border-radius:6px;background:rgba(128,128,128,0.1);">${escapeHtml(previewText)}</pre>`
          : '<div style="margin-top:6px;font-size:11px;opacity:.7;">当前无在场女性角色或处于仅记录/关闭模式，未向正文注入内容</div>'}
      </details>`;

      // 4. 开发档案模板库
      bodyHtml += `
      <div class="ub-intimate-section">
        <div class="ub-intimate-section-title">
          <span>开发档案模板库（跨聊天复用）</span>
          <span style="display:flex;gap:5px;">
            <button type="button" data-act="tpl-save">存为模板</button>
            <button type="button" data-act="tpl-export">导出 JSON</button>
          </span>
        </div>
        ${templates.length ? `<div class="ub-intimate-chips">${templates.map((t, i) => `<button type="button" data-act="tpl-apply" data-idx="${i}">套用：${escapeHtml(t.title)}</button>`).join('')}</div>` : '<div style="font-size:11px;opacity:.65;">暂无已保存模板。</div>'}
      </div>`;
    }

    root.innerHTML = `
      <div class="ub-intimate-dialog" role="dialog" aria-label="生理孕程与私密开发面板">
        <div class="ub-intimate-head">
          <div class="ub-intimate-title">生理 · 孕程 · 淫纹 · 私密开发监测面板</div>
          <button type="button" class="ub-intimate-close" data-act="close">&times;</button>
        </div>
        <div class="ub-intimate-toolbar">
          <select data-act="select-char">
            ${allNames.map(n => `<option value="${escapeAttr(n)}"${n === selected ? ' selected' : ''}>${escapeHtml(n)}</option>`).join('')}
          </select>
          <select data-act="mode" title="运行模式">
            ${([['on', '完整·引导开'], ['reference', '完整·仅参考'], ['record_only', '仅记录'], ['phys_only', '纯生理'], ['off', '关闭']] as Array<[IntimateMonitorMode, string]>).map(([v, l]) => `<option value="${v}"${cfg.intimateMonitorMode === v ? ' selected' : ''}>${l}</option>`).join('')}
          </select>
          <select data-act="rate" title="受孕倍率">
            ${([['realistic', '写实0.5×'], ['standard', '标准1.0×'], ['erotic', '色气1.5×']] as Array<[RateMode, string]>).map(([v, l]) => `<option value="${v}"${cfg.intimateRateMode === v ? ' selected' : ''}>${l}</option>`).join('')}
          </select>
          <select data-act="speed" title="开发速度">
            ${(Object.keys(DEV_SPEED_MODES) as DevSpeedMode[]).map(k => `<option value="${k}"${cfg.intimateDevSpeed === k ? ' selected' : ''}>${DEV_SPEED_MODES[k].label}</option>`).join('')}
          </select>
          <select data-act="style" title="引导文风">
            ${(Object.keys(DEV_STYLE_MODES) as DevStyleMode[]).map(k => `<option value="${k}"${cfg.intimateDevStyle === k ? ' selected' : ''}>文风：${DEV_STYLE_MODES[k].label}</option>`).join('')}
          </select>
          <select data-act="skin" title="图集画风">
            <option value="classic"${skinId === 'classic' ? ' selected' : ''}>画风：经典</option>
            <option value="moe"${skinId === 'moe' ? ' selected' : ''}>画风：萌系</option>
          </select>
          <select data-act="capacity" title="宫腔容量基准">
            <option value="6"${capacityMl === 6 ? ' selected' : ''}>容量：6ml</option>
            <option value="100"${capacityMl === 100 ? ' selected' : ''}>容量：100ml</option>
          </select>
          ${bundle ? `<button type="button" data-act="toggle-edit" class="${editMode ? 'active' : ''}">${editMode ? '✓ 返回监测' : '✎ 编辑数据'}</button>` : ''}
        </div>
        <div class="ub-intimate-body">${bodyHtml}</div>
      </div>`;
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      console.error('[intimate-panel] 渲染失败:', err);
      root.innerHTML = `
        <div class="ub-intimate-dialog" role="dialog" aria-label="生理孕程与私密开发面板">
          <div class="ub-intimate-head">
            <div class="ub-intimate-title">生理 · 孕程 · 淫纹 · 私密开发监测面板</div>
            <button type="button" class="ub-intimate-close" data-act="close">&times;</button>
          </div>
          <div class="ub-intimate-body">
            <div class="ub-intimate-section">面板渲染异常：${escapeHtml(msg)}</div>
          </div>
        </div>`;
    }
  };

  root.addEventListener('click', async (ev) => {
    const target = ev.target as HTMLElement | null;
    if (!target) return;
    if (target === root) {
      if (mousedownOnBackdrop) closeModal();
      mousedownOnBackdrop = false;
      return;
    }
    const btn = target.closest('[data-act]') as HTMLElement | null;
    if (!btn) return;
    const act = btn.getAttribute('data-act');
    if (act === 'close') { closeModal(); return; }
    const bundle = selected ? state.characters[selected] : null;
    if (!bundle) return;

    if (act === 'toggle-edit') {
      editMode = !editMode;
      void render();
      return;
    }
    if (act === 'edit-cancel') {
      editMode = false;
      void render();
      return;
    }
    if (act === 'edit-drain-zero') {
      const mlInput = root.querySelector('input[name="wombMl"]') as HTMLInputElement | null;
      if (mlInput) mlInput.value = '0';
      return;
    }
    if (act === 'edit-save') {
      const form = root.querySelector('form[data-act="edit-form"]') as HTMLFormElement | null;
      if (!form) return;
      const val = (name: string): string => (form.querySelector(`[name="${name}"]`) as HTMLInputElement | HTMLSelectElement | null)?.value ?? '';
      const num = (name: string, fallback = 0): number => {
        const n = Number(val(name));
        return Number.isFinite(n) ? n : fallback;
      };
      const chk = (name: string): boolean => !!(form.querySelector(`input[name="${name}"]`) as HTMLInputElement | null)?.checked;

      const draft: ManualCharacterEditDraft = {
        physMode: (val('physMode') as ManualCharacterEditDraft['physMode']) || 'cycle',
        cycleDay: num('cycleDay', 1),
        pregWeek: num('pregWeek', 1),
        pregFather: val('pregFather'),
        pregAwareness: (val('pregAwareness') as AwarenessLevel) || 'unaware',
        pregTwins: chk('pregTwins'),
        postpartumDays: num('postpartumDays', 1),
        postpartumOutcome: (val('postpartumOutcome') as PregnancyOutcome) || '分娩',
        postpartumChildren: num('postpartumChildren', 1),
        postpartumFather: val('postpartumFather'),
        trait: (val('trait') as FertilityTrait) || '普通',
        pillShiftDays: num('pillShiftDays', 0),
        protectionActive: chk('protectionActive'),
        cervixState: (val('cervixState') as CervixStateKey) || 'closed',
        ovulationInducer: chk('ovulationInducer'),
        dualOvulation: chk('dualOvulation'),
        implantationBoost: chk('implantationBoost'),
        markStyle: (val('markStyle') as TattooStyle) || 'none',
        markLevel: num('markLevel', 0),
        wombMl: num('wombMl', 0),
        wombSource: val('wombSource'),
      };

      if (getConfig().intimateMonitorMode !== 'phys_only') {
        const zones = {} as Record<ZoneKey, { level: number; orgasms: number }>;
        for (const k of ZONE_KEYS) {
          zones[k] = {
            level: num(`zoneLv_${k}`, 0),
            orgasms: num(`zoneOrg_${k}`, 0),
          };
        }
        const firstSlots: FirstTimeEntry['slot'][] = ['初吻', '初口', '初夜', '初后庭'];
        draft.dev = {
          zones,
          wombDevLevel: num('wombDevLevel', 0),
          semenAddictLevel: num('semenAddictLevel', 0),
          loveLevel: num('loveLevel', 0),
          lustLevel: num('lustLevel', 0),
          resentment: num('resentment', 0),
          defense: (val('defense') as ManualCharacterEditDraft['dev'] extends { defense: infer D } ? D : never) || 'mid',
          shy: chk('shy'),
          sensoryResist: chk('sensoryResist'),
          innateTraits: val('innateTraits').split(/[,，、\/]+/).map(s => s.trim()).filter(Boolean),
          counts: {
            sexTurns: num('cntSexTurns', 0),
            creampies: num('cntCreampies', 0),
            drinks: num('cntDrinks', 0),
            orgasms: num('cntOrgasms', 0),
          },
          firstTimes: firstSlots.map(slot => ({
            slot,
            partner: val(`ftPartner_${slot}`),
            note: val(`ftNote_${slot}`),
          })),
        };
      }

      applyManualCharacterEdits(bundle, state.currentDay, draft, getConfig().intimateDevSpeed);
      editMode = false;
      notify();
      getToastr()?.success(`已保存「${selected}」的角色数据`, '生理监测');
      void render();
      return;
    }

    if (act === 'consent') {
      const pName = btn.getAttribute('data-partner') || '主角';
      const key = btn.getAttribute('data-key') as keyof typeof bundle.dev.partners[string]['consents'];
      const p = ensurePartner(bundle.dev, pName);
      p.consents[key] = !p.consents[key];
      notify();
      void render();
    } else if (act === 'outcome' && bundle.phys.pregnancy) {
      const val = btn.getAttribute('data-val') as '分娩' | '分娩暂离' | '妊娠中止';
      resolvePregnancyOutcome(bundle.phys, state.currentDay, val);
      notify();
      void render();
    } else if (act === 'ai-backfill') {
      getToastr()?.info(`正在为「${selected}」补录初始生理/开发档案…`, '生理监测');
      const r = await aiBackfillIntimateProfile(selected);
      if (r.ok) {
        getToastr()?.success(`「${selected}」补档完成`, '生理监测');
        Object.assign(state, loadIntimateStore());
        onUpdated?.();
        void render();
      } else {
        getToastr()?.error(r.error || '补档失败', '生理监测');
      }
    } else if (act === 'tpl-save') {
      const list = await loadDevTemplateLibrary();
      const pack: DevTemplatePack = {
        id: `tpl-${Date.now()}`,
        title: `${selected} · ${new Date().toLocaleDateString()}`,
        sourceCard: selected,
        createdAt: Date.now(),
        profiles: [snapshotProfileForTemplate(bundle)],
      };
      await saveDevTemplateLibrary([...list, pack]);
      getToastr()?.success(`已保存模板：${pack.title}`, '开发模板库');
      void render();
    } else if (act === 'tpl-apply') {
      const idx = Number(btn.getAttribute('data-idx'));
      const list = await loadDevTemplateLibrary();
      const pack = list[idx];
      if (pack?.profiles?.[0]) {
        applyTemplateSnapshotToBundle(bundle, pack.profiles[0]);
        notify();
        getToastr()?.success(`已套用模板：${pack.title}`, '开发模板库');
        void render();
      }
    } else if (act === 'tpl-export') {
      const list = await loadDevTemplateLibrary();
      const blob = new Blob([JSON.stringify(list, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'intimate-dev-templates.json';
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    }
  });

  root.addEventListener('change', (ev) => {
    const el = ev.target as HTMLSelectElement | null;
    if (!el) return;
    const act = el.getAttribute('data-act');
    if (el.getAttribute('name') === 'physMode') {
      const form = el.closest('form[data-act="edit-form"]');
      if (form) {
        form.querySelectorAll('[data-mode-block]').forEach((block) => {
          const b = block as HTMLElement;
          b.style.display = b.getAttribute('data-mode-block') === el.value ? '' : 'none';
        });
      }
      return;
    }
    if (el.closest('form[data-act="edit-form"]')) return;
    if (act === 'select-char') { selected = el.value; editMode = false; void render(); return; }
    if (act === 'mode') { setConfig('intimateMonitorMode', el.value as IntimateMonitorMode); notify(); void render(); return; }
    if (act === 'rate') { setConfig('intimateRateMode', el.value as RateMode); notify(); void render(); return; }
    if (act === 'speed') { setConfig('intimateDevSpeed', el.value as DevSpeedMode); notify(); void render(); return; }
    if (act === 'style') { setConfig('intimateDevStyle', el.value as DevStyleMode); notify(); void render(); return; }
    if (act === 'skin') {
      skinId = el.value === 'moe' ? 'moe' : 'classic';
      try { localStorage.setItem('ub-intimate-skin', skinId); } catch { /* ignore */ }
      void render();
      return;
    }
    if (act === 'capacity') {
      capacityMl = el.value === '100' ? 100 : 6;
      try { localStorage.setItem('ub-intimate-capacity', String(capacityMl)); } catch { /* ignore */ }
      void render();
      return;
    }
    const bundle = selected ? state.characters[selected] : null;
    if (!bundle) return;
    if (act === 'trait') { bundle.phys.trait = el.value as FertilityTrait; notify(); void render(); }
    else if (act === 'awareness' && bundle.phys.pregnancy) { bundle.phys.pregnancy.awareness = el.value as AwarenessLevel; notify(); void render(); }
    else if (act === 'tattoo-style') {
      bundle.phys.markStyle = el.value as TattooStyle;
      if (bundle.phys.markStyle === 'none') bundle.phys.markLevel = 0;
      else if (bundle.phys.markLevel === 0) bundle.phys.markLevel = 1;
      notify(); void render();
    } else if (act === 'tattoo-level') {
      bundle.phys.markLevel = Number(el.value);
      notify(); void render();
    }
  });

  void render();
}
