// ===== 生理 · 孕程 · 淫纹 · era 私密开发一体化可视化调校面板 =====
import { escapeAttr, escapeHtml } from '../core/html-escape';
import { getConfig, setConfig } from '../core/config-store';
import { getToastr } from '../core/env';
import { requestWorldbookProjection } from '../core/worldbook-projection-events';
import { isHostDark } from './panel-color-mode';
import { markPopupShown } from './html-builder';
import {
  AWARENESS_LABELS,
  getCycleInfo,
  getPregnancyStageInfo,
  summarizeWomb,
  TATTOO_META,
  resolvePregnancyOutcome,
} from '../core/intimate-engine/gestation';
import {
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
  DevSpeedMode,
  DevStyleMode,
  DevTemplatePack,
  FertilityTrait,
  IntimateMonitorMode,
  RateMode,
  TattooStyle,
} from '../core/intimate-engine/types';

const MODAL_ID = 'ub-intimate-modal-root';
let _activeEscHandler: ((ev: KeyboardEvent) => void) | null = null;

function closeModal(): void {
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
    void saveIntimateStore(state);
    requestWorldbookProjection('intimate-monitor', 'manual');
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
      const tattooSrc = getWombArtSrc(artPack, skinId, artKeys.tattooKey);
      const fillBarPct = Math.min(100, telemetry.fillPercent);
      const unifiedCardHtml = `
        <div class="ub-intimate-unified-card">
          <div class="ub-intimate-unified-stage">
            <div class="ub-intimate-art-pair">
              ${bellySrc ? `<img class="ub-intimate-belly-img" src="${bellySrc}" alt="小腹/孕肚图" draggable="false">` : ''}
              ${cutawaySrc ? `<img class="ub-intimate-cutaway-img" src="${cutawaySrc}" alt="胎内截面图" draggable="false">` : ''}
            </div>
            ${telemetry.stamp ? `<span class="ub-intimate-stage-stamp">${escapeHtml(telemetry.stamp)}</span>` : ''}
            ${telemetry.sfx ? `<span class="ub-intimate-stage-sfx">${escapeHtml(telemetry.sfx)}</span>` : ''}
            ${tattooSrc && bundle.phys.markLevel > 0 ? (() => {
              const col = Math.max(0, Math.min(4, bundle.phys.markLevel - 1));
              const isHot = telemetry.cervixBadge.includes('潮热');
              const bgPos = `${col * 25}% ${isHot ? 100 : 0}%`;
              return `<div class="ub-intimate-tattoo-badge"><div class="ub-intimate-tattoo-ring"><div class="ub-intimate-tattoo-sprite" style="background-image:url('${tattooSrc}');background-position:${bgPos};" role="img" aria-label="淫纹"></div></div><span>${escapeHtml(`${TATTOO_META[bundle.phys.markStyle].label} Lv${bundle.phys.markLevel}`)}</span></div>`;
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
    if (act === 'select-char') { selected = el.value; void render(); return; }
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
