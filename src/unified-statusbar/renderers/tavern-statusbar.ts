// ===== 酒馆原生主题（tavern / SmartTheme）阅读优先布局渲染器 =====
// 结构对齐古风/仙侠（literary-statusbar）的高密度阅读体验：
//   A. 身份栏（主角立绘 + 姓名/状态/穿搭摘要/生理胶囊/属性 + 元信息 + 系统按钮）
//   B. 高频工具栏（物品/衣柜/任务/备忘/纪要）
//   C. 在场角色页签（双源读取：在场角色表 + 重要角色表回退，含「镜头之外」）
//   D. 角色档案（立绘头像 + 姓名/上下文操作/情绪/关系/生理胶囊 + 内心想法引用 + 核心状态 + 衣着/体况切换）
//   E. 互动玩法折叠区（多选玩法筹码 + 瑟瑟指导 + 物品使用开关 + 清空）
//   F. CoC7 检定与行动建议选项栏
import { escapeAttr, escapeHtml } from '../core/html-escape';
import { findRowByColumn, getCellByHeader, listDisplayableCharacterNames, resolveActiveCharacter } from '../core/data-manager';
import { getConfig } from '../core/config-store';
import { ubIcon } from '../core/icons';
import { clothesNames, emotionConfigModern } from '../core/constants';
import { readStoryClockRaw, getTodayDateKey } from '../core/calendar-core';
import { readCharAgeText } from '../core/birthday';
import { readSelectedPlays } from '../core/play-state-store';
import { loadWorldState } from '../core/world-engine/world-store';
import { itemBadgeHTML, missionBadgeHTML, memoBadgeHTML } from './notification-badge';
import {
  buildOptionsBar,
  buildPastExpButton,
  buildPlayChipsBlock,
  buildPortraitBoxHtml,
  buildProtagonistPortraitBoxHtml,
  buildSceneButton,
  buildWardrobeSummary,
  buildWeatherIconHTML,
  charRelationPillHtml,
  helpTipButton,
} from './statusbar-parts';
import {
  beyondAvailable,
  beyondBatchNames,
  beyondViewActive,
  buildBeyondLensHtml,
  buildBeyondTabButton,
} from './beyond-lens';
import { buildIntimateCapsuleHtml } from './intimate-capsule';

/**
 * 监听酒馆宿主的 SmartTheme 样式与暗色 class 变更，实时把最新 `--SmartTheme*`
 * 同步到状态栏容器，无需重建 DOM。
 */
export function initTavernSmartThemeSync(doc: Document = document): () => void {
  const hostDoc = (() => {
    try { return (window.parent && window.parent.document) || doc; } catch { return doc; }
  })();
  const syncVars = (): void => {
    try {
      const wrapper = doc.getElementById('ac-statusbar-wrapper');
      if (!wrapper) return;
      const cs = (hostDoc.defaultView || window).getComputedStyle(hostDoc.documentElement);
      const vars = [
        '--SmartThemeBodyColor',
        '--SmartThemeBlurTintColor',
        '--SmartThemeChatTintColor',
        '--SmartThemeBorderColor',
        '--SmartThemeQuoteColor',
        '--SmartThemeEmColor',
        '--SmartThemeFontFamily',
        '--SmartThemeShadowColor',
      ];
      for (const name of vars) {
        const val = cs.getPropertyValue(name).trim();
        if (val) wrapper.style.setProperty(name, val);
      }
    } catch { /* ignore cross-origin or non-DOM */ }
  };

  syncVars();
  if (typeof MutationObserver === 'undefined' || !hostDoc.documentElement) {
    return () => undefined;
  }
  const observer = new MutationObserver(() => syncVars());
  observer.observe(hostDoc.documentElement, { attributes: true, attributeFilter: ['style', 'class', 'data-theme'] });
  if (hostDoc.body) {
    observer.observe(hostDoc.body, { attributes: true, attributeFilter: ['style', 'class', 'data-theme'] });
  }
  return () => observer.disconnect();
}

function kvRow(label: string, value: string | null | undefined): string {
  const v = String(value || '').trim();
  if (!v) return '';
  return `<div class="ub-tavern-kv-row"><span class="ub-tavern-kv-label">${escapeHtml(label)}</span><span class="ub-tavern-kv-val">${escapeHtml(v)}</span></div>`;
}

function extractRelationWord(attitudeRaw: string): string {
  const raw = String(attitudeRaw || '').trim();
  if (!raw) return '';
  const m = raw.match(/关系[:：]\s*([^；;|。\n]+)/);
  if (m && m[1]) return m[1].trim();
  return raw.split(/[；;|。\n]/)[0].trim().slice(0, 12);
}

/** V4.3 合并列 `性别/年龄` 与 V5.1 独立列 `性别` + `生日` 双口径格式化（如 `女/17`）。 */
function formatGenderAge(tableName: string, rowIndex: number, todayKey: string | null): string {
  const combined = String(getCellByHeader(tableName, rowIndex, '性别/年龄') || '').trim();
  if (combined && (combined.includes('/') || /\d/.test(combined))) return combined;
  const gender = String(getCellByHeader(tableName, rowIndex, '性别') || combined || '').trim();
  const ageNum = String(readCharAgeText(tableName, rowIndex, todayKey) || '').replace(/岁$/u, '').trim();
  if (gender && ageNum) return `${gender}/${ageNum}`;
  return gender || ageNum;
}

/** 渲染「酒馆原生（SmartTheme）」阅读优先状态栏 HTML。 */
export function buildTavernStatusbarHTML(): string {
  const config = getConfig();

  // 1. 全局状态
  const location = getCellByHeader('全局数据表', 1, '所在地点(具体位置)') || '未知地点';
  const curTime = readStoryClockRaw() || getCellByHeader('全局数据表', 1, '当前时间') || '';
  const dayCount = getCellByHeader('全局数据表', 1, '天数') || '';
  const focusShot = getCellByHeader('全局数据表', 1, '聚焦镜头') || '';

  // 2. 主角信息
  const todayKey = getTodayDateKey();
  const pNameRaw = String(getCellByHeader('主角信息', 1, '姓名') || '').trim();
  const pName = pNameRaw || '主角';
  const pGenderAge = formatGenderAge('主角信息', 1, todayKey);
  const pStatus = getCellByHeader('主角信息', 1, '自身状态') || '';

  // 3. 在场角色列表（双源读取：优先在场角色表，回退重要角色表；排除主角本人）
  const charNames = listDisplayableCharacterNames();
  const activeChar = resolveActiveCharacter() || charNames[0] || null;
  const activeCharsRow = activeChar ? findRowByColumn('在场角色表', '姓名', activeChar) : -1;
  const activeLoveRow = activeChar ? findRowByColumn('恋爱对象表', '姓名', activeChar) : -1;
  const activeImpRow = activeChar ? findRowByColumn('重要角色表', '姓名', activeChar) : -1;
  const activeNpcTable = activeLoveRow > 0 ? '恋爱对象表' : '重要角色表';
  const activeNpcRow = activeLoveRow > 0 ? activeLoveRow : activeImpRow;

  let html = '<div class="ub-tavern-root"><div class="ub-tavern-shell">';

  // ===== A. Masthead（身份栏：主角立绘 + 身份 + 元信息 + 系统按钮）=====
  const protagonistBox = buildProtagonistPortraitBoxHtml();
  html += `<div class="ub-tavern-masthead${protagonistBox ? ' has-portrait' : ''}">`;
  if (protagonistBox) html += protagonistBox;
  html += '<div class="ub-tavern-masthead-main">';

  html += '<div class="ub-tavern-identity-row">';
  html += `<div class="ub-tavern-protag-title"><span class="ub-tavern-protag-name" data-clickable="char-name" title="查看主角档案">${escapeHtml(pName)}</span>${pGenderAge ? `<span class="ub-tavern-protag-sub">${escapeHtml(pGenderAge)}</span>` : ''}</div>`;
  html += '<div class="ub-tavern-sys-actions">';
  html += buildSceneButton('tavern', config);
  if (config.intimateMonitorMode !== 'off') html += `<button class="ub-tavern-btn" id="ac-intimate-btn" type="button" title="生理周期·孕程·淫纹·era开发面板">${ubIcon('heart')} 生理/开发</button>`;
  if (config.achievementEnabled) html += `<button class="ub-tavern-btn" id="ac-achievement-btn" type="button" title="成就簿">${ubIcon('medal')} 成就</button>`;
  if (config.dbViewerEnabled) html += `<button class="ub-tavern-btn" id="ac-database-btn" type="button" title="数据库">${ubIcon('database')} 数据库</button>`;
  html += `<button class="ub-tavern-btn" id="ac-settings-btn" type="button" title="设置">${ubIcon('gear')} 设置</button>`;
  html += '</div>';
  html += '</div>';

  if (pStatus) html += `<div class="ub-tavern-status-line">${escapeHtml(pStatus)}</div>`;
  if (config.intimateTrackProtagonist) html += buildIntimateCapsuleHtml(pName);
  html += buildWardrobeSummary('tavern', config);

  // Meta pills
  html += '<div class="ub-tavern-meta-group">';
  html += `<span class="ub-tavern-pill clickable" id="ac-location-btn" title="查看地图">${ubIcon('map')} ${escapeHtml(location)}</span>`;
  if (curTime) html += `<span class="ub-tavern-pill clickable" id="ac-calendar-btn" data-clickable="calendar-time" title="查看日历">${ubIcon('calendar')} ${escapeHtml(curTime)}</span>`;
  if (dayCount) html += `<span class="ub-tavern-pill ub-tavern-pill--accent">第 ${escapeHtml(dayCount)} 天</span>`;
  if (focusShot) html += `<span class="ub-tavern-pill" title="当前聚焦镜头">${ubIcon('compass')} ${escapeHtml(focusShot)}</span>`;
  const weatherHtml = config.calendarEnabled ? buildWeatherIconHTML(14) : '';
  if (weatherHtml) html += weatherHtml;
  html += '</div>';

  html += '</div></div>'; // end masthead

  // ===== B. 高频工具栏 =====
  html += '<div class="ub-tavern-toolrail">';
  html += `<button class="ub-tavern-btn" id="ac-item-head-btn" type="button">${ubIcon('bag')} 物品${itemBadgeHTML('tavern')}</button>`;
  if (config.wardrobeEnabled) html += `<button class="ub-tavern-btn" id="ac-wardrobe-btn" type="button">${ubIcon('dress')} 衣柜</button>`;
  html += `<button class="ub-tavern-btn" id="ac-mission-head-btn" type="button">${ubIcon('flag')} 任务${missionBadgeHTML('tavern')}</button>`;
  html += `<button class="ub-tavern-btn" id="ac-memo-head-btn" type="button">${ubIcon('memo')} 备忘${memoBadgeHTML('tavern')}</button>`;
  html += `<button class="ub-tavern-btn" id="ac-chronicle-btn" type="button">${ubIcon('book')} 纪要</button>`;
  html += '</div>';

  // ===== C. 角色页签（含镜头之外）=====
  const showBeyondTab = beyondAvailable();
  if (charNames.length > 0 || showBeyondTab) {
    html += '<div class="ub-tavern-tabs" role="tablist" aria-label="在场角色">';
    for (const name of charNames) {
      const isActive = name === activeChar && !beyondViewActive();
      html += `<button class="ub-tavern-char-tab tab${isActive ? ' active' : ''}" type="button" data-char="${escapeAttr(name)}">${escapeHtml(name)}</button>`;
    }
    if (showBeyondTab) {
      html += buildBeyondTabButton('tavern', beyondViewActive(), true);
    }
    html += '</div>';
  }

  // ===== D. 角色档案卡片（对齐古风/仙侠结构，含立绘、操作按钮、衣着/体况切换）=====
  html += '<div class="ub-tavern-card ub-tavern-profile">';
  if (beyondViewActive()) {
    html += buildBeyondLensHtml('tavern', loadWorldState(), curTime, beyondBatchNames());
  } else if (activeChar && (activeCharsRow > 0 || activeNpcRow > 0)) {
    const emotionRaw = activeCharsRow > 0 ? String(getCellByHeader('在场角色表', activeCharsRow, '情绪') || '').trim() : '';
    const emoInfo = emotionRaw ? emotionConfigModern[emotionRaw] : undefined;
    const innerThought = activeCharsRow > 0 ? String(getCellByHeader('在场角色表', activeCharsRow, '内心想法') || '').trim() : '';
    const currentStatus = activeCharsRow > 0 ? String(getCellByHeader('在场角色表', activeCharsRow, '当前状态') || '').trim() : '';
    const nextPlan = activeCharsRow > 0 ? String(getCellByHeader('在场角色表', activeCharsRow, '下一步打算') || '').trim() : '';
    const currentOutfit = activeCharsRow > 0 ? String(getCellByHeader('在场角色表', activeCharsRow, '当前穿搭') || '').trim() : '';
    const npcRole = activeNpcRow > 0 ? String(getCellByHeader(activeNpcTable, activeNpcRow, '角色定位') || '').trim() : '';
    const npcAttitude = activeNpcRow > 0 ? String(getCellByHeader(activeNpcTable, activeNpcRow, '对主角态度') || '').trim() : '';
    const npcGenderAge = activeNpcRow > 0 ? formatGenderAge(activeNpcTable, activeNpcRow, todayKey) : '';
    const relWord = extractRelationWord(npcAttitude);

    // 顶部：立绘头像 + 姓名/操作/情绪/简介/生理胶囊
    html += '<div class="ub-tavern-profile-top">';
    html += buildPortraitBoxHtml(activeChar);
    html += '<div class="ub-tavern-profile-head">';

    html += '<div class="ub-tavern-name-row">';
    html += `<span class="ub-tavern-char-name" id="ac-char-name" title="查看 ${escapeAttr(activeChar)} 完整档案">${escapeHtml(activeChar)}</span>`;
    html += '<div class="ub-ctx-actions">';
    if (config.investigationEnabled) {
      html += `<button class="ub-ctx-btn ub-lp-hint" id="ac-investigate-btn" type="button" data-name="${escapeAttr(activeChar)}">${ubIcon('search')} 调查</button>`;
    }
    if (config.interviewEnabled) {
      html += `<button class="ub-ctx-btn interview-btn" id="ac-interview-btn" type="button" data-name="${escapeAttr(activeChar)}">${ubIcon('mic')} 采访</button>`;
    }
    html += `<button class="ub-ctx-btn" id="ac-diary-btn" type="button">${ubIcon('journal')} 日记</button>`;
    html += '</div>';
    html += '</div>';

    // 情绪 + 关系 + 定位
    const metaBadges: string[] = [];
    if (emotionRaw) {
      const iconHtml = emoInfo ? `<span class="mood-icon" style="color:${emoInfo.color}">${ubIcon(emoInfo.icon)}</span> ` : '';
      metaBadges.push(`<span class="ub-tavern-emotion">${iconHtml}${escapeHtml(emotionRaw)}</span>`);
    }
    if (relWord) metaBadges.push(charRelationPillHtml(activeChar, relWord));
    if (npcRole) metaBadges.push(`<span class="ub-tavern-tag">${escapeHtml(npcRole)}</span>`);
    if (npcGenderAge) metaBadges.push(`<span class="ub-tavern-tag">${escapeHtml(npcGenderAge)}</span>`);
    if (metaBadges.length > 0) {
      html += `<div class="ub-tavern-profile-badges">${metaBadges.join('')}</div>`;
    }

    html += buildIntimateCapsuleHtml(activeChar);
    html += '</div>'; // end profile-head
    html += '</div>'; // end profile-top

    // 角色动态（图三同款分区标题 + 描边表格卡片）
    html += '<div class="ub-tavern-section-label">角色动态</div>';
    html += '<div class="ub-tavern-table-card ub-tavern-dynamics">';
    if (activeCharsRow > 0) {
      html += `<div class="ub-tavern-detail-row"><span class="ub-tavern-detail-label">当前状态</span><span class="ub-tavern-detail-value">${escapeHtml(currentStatus || '—')}</span></div>`;
      html += `<div class="ub-tavern-detail-row"><span class="ub-tavern-detail-label">下一步打算</span><span class="ub-tavern-detail-value">${escapeHtml(nextPlan || '—')}</span></div>`;
      html += `<div class="ub-tavern-detail-row"><span class="ub-tavern-detail-label">对主角态度</span><span class="ub-tavern-detail-value">${escapeHtml(npcAttitude || '—')}</span></div>`;
      html += `<div class="ub-tavern-detail-row"><span class="ub-tavern-detail-label">内心想法</span><span class="ub-tavern-detail-value">${escapeHtml(innerThought || '—')}</span></div>`;
    } else if (activeNpcRow > 0) {
      html += `<div class="ub-tavern-detail-row"><span class="ub-tavern-detail-label">对主角态度</span><span class="ub-tavern-detail-value">${escapeHtml(npcAttitude || '—')}</span></div>`;
      const npcFallbackRows: Array<[string, string | null | undefined]> = [
        ['在场状态', getCellByHeader(activeNpcTable, activeNpcRow, '在场状态')],
        ['所在地点', getCellByHeader(activeNpcTable, activeNpcRow, '所在地点')],
        ['职业/境界', getCellByHeader(activeNpcTable, activeNpcRow, '职业/境界')],
        ['基础属性', getCellByHeader(activeNpcTable, activeNpcRow, '基础属性')],
        ['目前经历', getCellByHeader(activeNpcTable, activeNpcRow, '目前经历')],
        ['交互选项', getCellByHeader(activeNpcTable, activeNpcRow, '交互选项')],
      ];
      for (const [k, rawVal] of npcFallbackRows) {
        const v = String(rawVal || '').trim();
        if (v) {
          html += `<div class="ub-tavern-detail-row"><span class="ub-tavern-detail-label">${escapeHtml(k)}</span><span class="ub-tavern-detail-value">${escapeHtml(v)}</span></div>`;
        }
      }
    }
    html += '</div>';

    // 装束 / 生理状态 双等宽切换标签 + 常驻词条卡片（图一、图二）
    const npcOutfit = activeNpcRow > 0 ? String(getCellByHeader(activeNpcTable, activeNpcRow, '当前衣着/装扮') || '').trim() : '';

    const activeTab = (window as any)._activeDetailTab === 'body' ? 'body' : 'clothes';
    html += '<div class="ub-tavern-detail-tabs" role="tablist" aria-label="角色详情">';
    html += `<button class="ub-tavern-detail-tab${activeTab === 'clothes' ? ' active-switch' : ''}" id="ac-switch-clothes" type="button" role="tab" aria-selected="${activeTab === 'clothes'}">装束</button>`;
    html += `<button class="ub-tavern-detail-tab${activeTab === 'body' ? ' active-switch' : ''}" id="ac-switch-body" type="button" role="tab" aria-selected="${activeTab === 'body'}">生理状态</button>`;
    html += '</div>';

    html += `<div class="ub-tavern-table-card ub-tavern-detail-list" id="ac-clothes-list"${activeTab === 'body' ? ' style="display:none;"' : ''}>`;
    html += `<div class="ub-tavern-detail-row"><span class="ub-tavern-detail-label">当前穿搭</span><span class="ub-tavern-detail-value">${escapeHtml(currentOutfit || npcOutfit || '未记录')}</span></div>`;
    for (const cn of clothesNames) {
      const val = activeCharsRow > 0 ? String(getCellByHeader('在场角色表', activeCharsRow, cn) || '').trim() : '';
      html += `<div class="ub-tavern-detail-row"><span class="ub-tavern-detail-label">${escapeHtml(cn)}</span><span class="ub-tavern-detail-value">${escapeHtml(val || '无')}</span></div>`;
    }
    html += '</div>';

    html += `<div class="ub-tavern-table-card ub-tavern-detail-list" id="ac-body-list"${activeTab === 'body' ? '' : ' style="display:none;"'}>`;
    for (const col of ['胸部', '下体', '口穴', '菊穴', '其他部位']) {
      const rawVal = activeCharsRow > 0 ? String(getCellByHeader('在场角色表', activeCharsRow, col) || '').trim() : '';
      const displayVal = rawVal && rawVal !== '-' ? rawVal : (col === '其他部位' ? '正常' : '未变化');
      html += `<div class="ub-tavern-detail-row"><span class="ub-tavern-detail-label">${escapeHtml(col)}</span><span class="ub-tavern-detail-value">${escapeHtml(displayVal)}</span></div>`;
    }
    html += '</div>';
  } else {
    html += '<div class="ub-tavern-kv"><span class="ub-tavern-kv-label">当前暂无在场角色</span></div>';
  }
  html += '</div>'; // end profile card

  // ===== E. 互动玩法折叠区（对齐古风/仙侠 .ub-play-disclosure）=====
  const collapsed = config.playCollapsed;
  const selectedCount = readSelectedPlays().length;
  const playSummary = selectedCount === 0 ? '未选择' : `已选 ${selectedCount} 项`;
  const playHelpTip = '玩法选择完毕后，正常推进故事即可，正文会自然体现你提到的玩法。效果不好可在设置中调整玩法大全插入位置。使用完毕后请清空。';

  html += '<section class="ub-play-disclosure" id="ac-play-section">';
  html += '<div class="ub-play-head">';
  html += `<button class="ub-play-collapse-btn" id="ac-play-collapse-btn" type="button" aria-expanded="${!collapsed}" aria-controls="ac-play-body">`;
  html += '<span class="ub-play-chevron" aria-hidden="true">▸</span>';
  html += '<span class="ub-play-title">互动玩法</span>';
  html += `<span class="ub-play-summary">${playSummary}</span>`;
  html += '</button>';
  html += '<div class="ub-play-head-actions">';
  if (config.showHelpTips) html += helpTipButton(playHelpTip);
  html += '<button class="ub-play-action-btn ub-lp-hint" id="ac-nsfw-guidance-btn" type="button">瑟瑟指导</button>';
  html += '<button class="ub-play-action-btn" id="ac-item-use-toggle" type="button">物品使用</button>';
  html += '<button class="ub-play-action-btn" id="ac-play-clear-btn" type="button">清空</button>';
  html += '</div></div>';
  html += `<div id="ac-play-body" class="ub-play-body"${collapsed ? ' hidden' : ''}>`;
  html += '<div class="ub-play-grid">';
  html += buildPlayChipsBlock('未选择');
  html += '</div></div>';
  html += '</section>';

  // ===== F. CoC7 检定与行动建议选项栏 =====
  html += buildOptionsBar('tavern');

  html += '</div></div>';
  return html;
}
