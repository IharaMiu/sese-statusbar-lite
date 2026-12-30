// ===== HTML构建器 - 按风格生成完整DOM =====
import {
  getSheetByName, getCellByHeader, findRowByColumn,
  isNsfwPlayActive, listDisplayableCharacterNames, resolveActiveCharacter,
} from '../core/data-manager';
import { buildIntimateCapsuleHtml } from './intimate-capsule';
import {
  clothesNames,
  emotionConfigModern,
  StyleType,
} from '../core/constants';
import { readSelectedPlays } from '../core/play-state-store';
import { aiActivityBarHtml } from './ai-activity-bar';
import { getPlayLibrary, playCategoryColor, playCategoryLabel } from '../core/play-library';
// map-panel import removed — map is now shown in a popup via map-panel.ts:showMapPopup
import { getConfig, type StatusBarConfig } from '../core/config-store';
import { ubIcon } from '../core/icons';
import { getPlayImageList } from '../core/play-images';
import { readStoryClockRaw, getTodayDateKey } from '../core/calendar-core';
import { formatAgeCellText } from '../core/birthday';
import { buildBeyondTabButton, buildBeyondLensHtml, beyondViewActive, beyondBatchNames, beyondAvailable } from './beyond-lens';
import { loadWorldState } from '../core/world-engine/world-store';
import { buildBridgeHTML } from './bridge-statusbar';
import { buildIOSHTML } from './ios-statusbar';
import { buildTavernStatusbarHTML } from './tavern-statusbar';
import {
  buildLiteraryMasthead, buildLiteraryToolrail,
  buildLiteraryCharacterTabs, buildLiteraryProfile,
  resolvePresence, literaryIcon,
  ANCIENT_LABELS, XIANXIA_LABELS, type LiteraryTheme,
} from './literary-statusbar';
import { escapeHtml, escapeAttr, escapeHtmlAttr } from '../core/html-escape';
import { diaryPlainText } from '../core/diary-sanitizer';
import { NOVELAI_SAMPLERS, NOVELAI_SCHEDULERS, ASPECT_RATIO_OPTIONS } from '../core/portrait-config';
import type { ImageGenRecord, ImageGenRegenPatch } from '../core/image-gen';
import {
  buildPlayChipsBlock,
  buildSceneButton,
  buildWardrobeButton,
  buildWardrobeSummary,
  buildPastExpButton,
  buildPortraitBoxHtml,
  buildProtagonistPortraitBoxHtml,
  getCharProfile,
  charRelationPillHtml,
  buildWeatherIconHTML,
  buildOptionsBar,
  helpTipButton,
  getBaseCharacterAgeTextByName,
  getBaseCharacterValueByName,
} from './statusbar-parts';
export * from './statusbar-parts';

// ===== 主构建函数 =====
export function buildHTML(style: StyleType): string {
  let html: string;
  switch (style) {
    case 'tavern': html = buildTavernStatusbarHTML(); break;
    case 'ancient': html = buildAncientHTML(); break;
    case 'flirtatious': html = buildFlirtatiousHTML(); break;
    // 第十二轮：minimal 由 index.ts 的 renderMinimal 直写静态壳（无 HTML 产物）。
    // 万一被误调用：显式告警 + 回落古风壳，避免静默产出已退役的第二套实现。
    case 'minimal':
      console.warn('[ub] buildHTML(minimal) 已退役：萦绕由 renderMinimal 直写静态壳');
      html = buildAncientHTML();
      break;
    case 'sweet': html = buildSweetHTML(); break;
    case 'xianxia': html = buildXianxiaHTML(); break;
    case 'bridge': html = buildBridgeHTML(); break;
    case 'ios': html = buildIOSHTML(); break;
    default: html = buildAncientHTML(); break;
  }
  return html;
}

// ===== 古风灵感HTML =====
function buildAncientHTML(): string {
  const config = getConfig();
  const isNsfw = isNsfwPlayActive();

  let html = '';
  html += '<div class="book ub-reading-shell' + (isNsfw ? ' nsfw-border' : '') + '" id="ac-book">';
  html += aiActivityBarHtml();
  html += buildLiteraryMasthead('ancient', config);
  html += buildLiteraryToolrail('ancient', config);
  if (config.nsfwPlayEnabled) html += buildAncientPlaySection(config);
  const { names, active } = resolvePresence();
  if (names.length > 0 && active) {
    html += buildLiteraryCharacterTabs('ancient', names, active);
    if (beyondViewActive()) {
      html += buildBeyondLensHtml('ancient', loadWorldState(), getTodayDateKey() || '', beyondBatchNames());
    } else {
      const profile = getCharProfile(active);
      if (profile) html += buildLiteraryProfile('ancient', profile, config);
    }
  }
  html += buildOptionsBar('ancient');
  html += '</div>';
  return html;
}

function buildAncientPlaySection(config: StatusBarConfig): string {
  return buildLiteraryPlaySection('ancient', config);
}

// 古风/仙侠玩法折叠区共享结构（.ub-play-disclosure）。颜色取 --ub-* 语义 token，
// 不含主题字面量。折叠/帮助/指导/物件/清空 均为同级按钮，不嵌套。
const LITERARY_PLAY_LABELS: Record<LiteraryTheme, {
  placeholder: string; random: string; clear: string;
  itemUse: string; guidance: string; helpTip: string;
}> = {
  ancient: {
    placeholder: '未择', random: '天意随机', clear: '尽数拂去',
    itemUse: '物件停用', guidance: '瑟瑟指导',
    helpTip: '玩法选择完毕后，正常推进故事即可，正常效果下正文会自然体现你提到的玩法。如果效果不好，请在设置中调整玩法大全插入位置，或尝试正文中适当引导。（Gemini推荐插入角色定义前）效果受模型和预设影响，请勿强求。\n请在结束后使用一键清除功能清除玩法',
  },
  xianxia: {
    placeholder: '未参', random: '随心一指', clear: '散功清心',
    itemUse: '法宝归寂', guidance: '瑟瑟指导',
    helpTip: '选择想要参修的双修秘法，正常推进剧情即可。使用完毕后请散功清心。',
  },
};

function buildLiteraryPlaySection(theme: LiteraryTheme, config: StatusBarConfig): string {
  const L = theme === 'ancient' ? ANCIENT_LABELS : XIANXIA_LABELS;
  const P = LITERARY_PLAY_LABELS[theme];
  const collapsed = config.playCollapsed;
  const expanded = !collapsed;

  // 折叠摘要：已选 N 项 / 未选择（多选翻新：按已选数组计数）
  const selectedCount = readSelectedPlays().length;
  const summary = selectedCount === 0 ? '未选择' : `已选 ${selectedCount} 项`;

  let html = '';
  html += '<section class="ub-play-disclosure" id="ac-play-section" data-ub-section="play">';
  html += '<div class="ub-play-head">';
  html += `<button class="ub-play-collapse-btn" id="ac-play-collapse-btn" type="button" aria-expanded="${expanded}" aria-controls="ac-play-body">`;
  html += `<span class="ub-play-chevron">${literaryIcon('chevron')}</span>`;
  html += `<span class="ub-play-title">${L.play}</span>`;
  html += `<span class="ub-play-summary">${summary}</span>`;
  html += `</button>`;
  html += '<div class="ub-play-head-actions">';
  if (config.showHelpTips) html += helpTipButton(P.helpTip);
  html += `<button class="ub-play-action-btn ub-lp-hint" id="ac-nsfw-guidance-btn" type="button">${P.guidance}</button>`;
  html += `<button class="ub-play-action-btn" id="ac-item-use-toggle" type="button">${P.itemUse}</button>`;
  html += `<button class="ub-play-action-btn" id="ac-play-clear-btn" type="button">${P.clear}</button>`;
  html += `</div>`;
  html += `</div>`;
  html += `<div id="ac-play-body" class="ub-play-body"${collapsed ? ' hidden' : ''}>`;
  html += '<div class="ub-play-grid">';
  html += buildPlayChipsBlock(P.placeholder === '未择' ? '未择' : '未参');
  html += '</div>';
  html += '</div>';
  html += '</section>';
  return html;
}


// ===== 瑟瑟灵感HTML =====
function buildFlirtatiousHTML(): string {
  let html = '';
  const config = getConfig();

  const currentLocation = getCellByHeader('全局数据表', 1, '当前详细地点') || '';
  const currentTime = readStoryClockRaw();
  const isNsfw = isNsfwPlayActive();
  const mainCharSheet = getSheetByName('主角信息表');
  const mainCharName = mainCharSheet && mainCharSheet.content.length > 1 ? (getCellByHeader('主角信息表', 1, '姓名') || '') : '';
  const mainCharStatus = mainCharSheet && mainCharSheet.content.length > 1 ? (getCellByHeader('主角信息表', 1, '近况') || '') : '';

  html += '<div class="book' + (isNsfw ? ' nsfw-border' : '') + '" id="ac-book">';
  html += aiActivityBarHtml();
  html += '<div class="book-head" data-ub-section="head">';
  html += '<div class="book-head-left">';
  if (currentLocation) html += '<div class="book-head-location"' + (config.mapEnabled ? ' id="ac-location-btn" style="cursor:pointer;"' : '') + '>' + escapeHtml(currentLocation) + '</div>';
  if (currentTime) html += '<div class="book-head-time" data-clickable="calendar-time" style="cursor:pointer;">' + escapeHtml(currentTime) + buildWeatherIconHTML(16) + '</div>';
  html += '</div>';
  html += '<div class="book-head-right">';
  html += buildSceneButton('flirtatious', config);
  html += '<button class="theme-btn" id="ac-theme-btn" type="button">' + (config.darkTheme ? '亮粉' : '暗夜') + '</button>';
  if (config.intimateMonitorMode !== 'off') html += '<button class="settings-btn" id="ac-intimate-btn" type="button" title="生理·孕程·淫纹·私密开发">' + ubIcon('heart') + '</button>';
  if (config.achievementEnabled) html += '<button class="settings-btn" id="ac-achievement-btn" type="button" title="成就簿">' + ubIcon('medal') + '</button>';
  if (config.dbViewerEnabled) html += '<button class="settings-btn" id="ac-database-btn" type="button" title="数据库">' + ubIcon('database') + '</button>';
  html += '<button class="settings-btn" id="ac-settings-btn" type="button" title="设置">' + ubIcon('gear') + '</button>';
  html += '</div>';
  html += '</div>';
  html += '<div class="pink-line"></div>';
  html += '<div class="book-head-main" data-ub-section="head-main">';
  html += '<div class="book-head-main-left">';
  const flirtProtagonistBox = buildProtagonistPortraitBoxHtml();
  if (flirtProtagonistBox) html += '<div class="protagonist-portrait-row">' + flirtProtagonistBox + '<div class="protagonist-info-col">';
  if (mainCharName) html += '<div class="main-char-name char-name-clickable" data-clickable="char-name">' + escapeHtml(mainCharName) + '</div>';
  if (mainCharStatus) html += '<div class="main-char-status">' + escapeHtml(mainCharStatus) + '</div>';
  if (config.intimateTrackProtagonist && mainCharName) html += buildIntimateCapsuleHtml(mainCharName);
  html += buildWardrobeSummary('flirtatious', config);
  if (flirtProtagonistBox) html += '</div></div>';
  html += '</div>';
  html += '<div class="book-head-main-right">';
  html += '<button class="item-head-btn" id="ac-item-head-btn" type="button">物品</button>';
  html += buildWardrobeButton('flirtatious', config);
  html += '<button class="item-head-btn" id="ac-mission-head-btn" type="button">任务</button>';
  html += '<button class="memo-head-btn" id="ac-memo-head-btn" type="button">备忘录</button>';
  html += '<button class="memo-head-btn" id="ac-chronicle-btn" type="button">回顾</button>';
  html += '</div>';
  html += '</div>';
  html += '<div class="book-body">';

  if (config.nsfwPlayEnabled) html += buildFlirtatiousPlaySection(config);

  const charNames = listDisplayableCharacterNames();
  if (charNames.length > 0) {
    const activeChar = resolveActiveCharacter() || charNames[0];

    html += '<div class="tabs-wrap" data-ub-section="tabs"><div class="tabs">';
    for (const name of charNames) {
      const cls = name === activeChar && !beyondViewActive() ? ' active' : '';
      html += '<button class="tab' + cls + '" data-char="' + escapeAttr(name) + '" title="' + escapeAttr(name) + '">' + escapeHtml(name) + '</button>';
    }
    html += buildBeyondTabButton('flirtatious', beyondViewActive(), beyondAvailable());
    html += '</div></div>';

    if (beyondViewActive()) {
      html += buildBeyondLensHtml('flirtatious', loadWorldState(), getTodayDateKey() || '', beyondBatchNames());
    } else {
      html += buildFlirtatiousCharPanel(activeChar || '', config);
    }
  }


  html += buildOptionsBar('flirtatious');

  html += '</div>';
  html += '</div>';

  return html;
}

function buildFlirtatiousPlaySection(config: StatusBarConfig): string {
  let html = '';
  html += '<div class="play-section" id="ac-play-section" data-ub-section="play">';
  html += '<div class="play-section-head">';
  html += '<div class="play-section-left">';
  html += '<button class="play-collapse-btn" id="ac-play-collapse-btn" type="button" title="折叠">−</button>';
  html += '<div style="display:flex;align-items:center;gap:4px;"><span class="play-section-label">当前玩法</span>' + (config.showHelpTips ? helpTipButton('玩法选择完毕后，正常推进故事即可，正常效果下正文会自然体现你提到的玩法。如果效果不好，请在设置中调整玩法大全插入位置，或尝试正文中适当引导。（Gemini推荐插入角色定义前）效果受模型和预设影响，请勿强求。\n请在结束后使用一键清除功能清除玩法') : '') + '</div>' + '';
  html += '</div>';
  html += '<div class="play-section-right">';
  html += '<button class="nsfw-guidance-btn ub-lp-hint" id="ac-nsfw-guidance-btn" type="button">瑟瑟指导</button>';
  html += '<button class="item-use-toggle" id="ac-item-use-toggle" type="button">物品使用 OFF</button>';
  html += '<button class="play-clear-btn" id="ac-play-clear-btn" type="button">一键清空</button>';
  html += '</div>';
  html += '</div>';
  html += '<div class="play-grid">';
  html += buildPlayChipsBlock('未选择玩法');
  html += '</div>';
  html += '</div>';
  return html;
}

function buildFlirtatiousCharPanel(activeChar: string, config: StatusBarConfig): string {
  const profile = getCharProfile(activeChar);
  if (!profile) return '';
  const emotion = emotionConfigModern[profile.emotionRaw] ? profile.emotionRaw : '';
  const basicInfo = profile.basicInfo;
  const charRelation = profile.charRelation;
  let html = '<div class="char-panel">';
  html += '<div class="char-head">';
  html += '<div class="char-head-info">';
  html += '<div class="char-portrait-text-row">';
  html += buildPortraitBoxHtml(activeChar);
  html += '<div class="char-text-col" data-ub-section="chartext">';
  html += '<div class="char-name-row">';
  html += '<div class="char-name" id="ac-char-name">' + escapeHtml(activeChar) + '</div>';
  if (basicInfo || charRelation) html += '<div class="char-basic-info">' + (basicInfo ? escapeHtml(basicInfo) : '') + (charRelation ? charRelationPillHtml(activeChar, charRelation) : '') + '</div>';
  html += '<div class="char-name-actions">';
  if (config.investigationEnabled) html += '<button class="investigate-btn ub-lp-hint" id="ac-investigate-btn" data-name="' + escapeAttr(activeChar) + '">大调查</button>';
  if (config.interviewEnabled) html += '<button class="investigate-btn interview-btn" id="ac-interview-btn" data-name="' + escapeAttr(activeChar) + '">采访</button>';
  html += '<button class="icon-btn" id="ac-diary-btn">日记</button>';
  html += '</div>';  html += '</div>';
  html += buildIntimateCapsuleHtml(activeChar);
  if (profile.charInnerThought || emotion) {
    html += '<div class="char-inner-thought"><span class="inner-thought-text">' + escapeHtml(profile.charInnerThought || '—') + '</span>';
    if (emotion) html += '<span class="char-mood-inline" style="color:' + emotionConfigModern[emotion].color + '"><span class="mood-icon">' + ubIcon(emotionConfigModern[emotion].icon) + '</span>' + escapeHtml(emotion) + '</span>';
    html += '</div>';
  }
  html += '</div>';
  html += '</div>';
  html += '<div class="char-dynamics-card" data-ub-section="chardynamics">';
  html += '<div class="char-dynamics-head">角色动态</div>';
  html += '<div class="char-clothes-item"><span class="cl">当前状态</span><span class="cv">' + escapeHtml(profile.charCurrentStatus || '—') + '</span></div>';
  html += '<div class="char-clothes-item"><span class="cl">下一步打算</span><span class="cv">' + escapeHtml(profile.charIntention || '—') + '</span></div>';
  html += '<div class="char-clothes-item"><span class="cl">对主角态度</span><span class="cv">' + escapeHtml(profile.charAttitudeRaw || '—') + '</span></div>';
  html += '</div>';
  html += '<div class="char-train-wrap" data-ub-section="chartrain"' + (profile.hasMeterData ? '' : ' style="display:none;"') + '>';
  html += '<div class="char-train-label">' + escapeHtml(profile.meterLabel || '调教值') + '</div>';
  html += '<div class="char-train-bar">';
  html += '<div class="char-train-fill" style="width:' + profile.trainPercent + '%"></div>';
  html += '<div class="char-train-glow" style="width:' + profile.trainPercent + '%"></div>';
  html += '</div>';
  html += '<div class="char-train-value">' + profile.trainValue + '/' + profile.maxTrainValue + '</div>';
  html += '</div>';
  html += '</div>';
  html += '<div class="char-right-col"></div>';
  html += '</div>';

  const flirtActiveTab = (window as any)._activeDetailTab === 'body' ? 'body' : 'clothes';
  html += '<div class="char-section" data-ub-section="charbody">';
  html += '<div class="char-section-label-row">';
  html += '<div class="char-switch-btns" role="tablist" aria-label="角色详情">';
  html += '<button class="char-switch-btn' + (flirtActiveTab === 'clothes' ? ' active-switch' : '') + '" id="ac-switch-clothes" type="button" role="tab" aria-selected="' + (flirtActiveTab === 'clothes') + '">装束</button>';
  html += '<button class="char-switch-btn' + (flirtActiveTab === 'body' ? ' active-switch' : '') + '" id="ac-switch-body" type="button" role="tab" aria-selected="' + (flirtActiveTab === 'body') + '">生理状态</button>';
  html += '</div>';
  html += '</div>';

  html += '<div class="char-clothes-list" id="ac-clothes-list"' + (flirtActiveTab === 'body' ? ' style="display:none;"' : '') + '>';
  html += '<div class="char-clothes-item char-outfit-summary"><span class="cl">当前穿搭</span><span class="cv">' + escapeHtml(profile.currentOutfit || '未记录') + '</span></div>';
  profile.clothesEntries.forEach(([k, v]) => {
    html += '<div class="char-clothes-item"><span class="cl">' + escapeHtml(k) + '</span><span class="cv">' + escapeHtml(v) + '</span></div>';
  });
  html += '</div>';

  html += '<div class="char-body-list" id="ac-body-list"' + (flirtActiveTab === 'body' ? '' : ' style="display:none;"') + '>';
  profile.bodyEntries.forEach(([k, v]) => {
    html += '<div class="char-body-item"><span class="bl">' + escapeHtml(k) + '</span><span class="bv">' + escapeHtml(v) + '</span></div>';
  });
  html += '</div>';
  html += '</div>';
  html += '</div>';

  return html;
}


// ===== 萦绕（minimal）=====
// 第十二轮：buildMinimalHTML / updateMinimalStaticElements 已删除——它们是萦绕的第二套 HTML 渲染实现，
// 早已无人调用（index.ts 对 minimal 走 renderMinimal 直写 index.html 静态壳，buildHTML 永不会收到 'minimal'），
// 留着只会让后人误以为萦绕还有一条 HTML 产物路径。萦绕专用构件（buildMinimalPresentChars / buildMinimalPlayGrid 等）保留。

// F41(第十一轮)：选择按钮行的字符串守卫（同文件级范式；渲染器无状态，守卫放模块级）
let _minimalSelectorHtml = '\u0000';

export function buildMinimalPresentChars(config: StatusBarConfig): string {
  const charNames = listDisplayableCharacterNames();
  if (charNames.length === 0) {
    // #char-selector-buttons 是静态元素，须在此清空，否则人物从有→0 重渲染时旧按钮残留
    if (_minimalSelectorHtml !== '') { $('#char-selector-buttons').html(''); _minimalSelectorHtml = ''; }
    return '<div class="empty-state">NO ONE AROUND</div>';
  }

  const activeChar = resolveActiveCharacter() || charNames[0];

  // 生成选择按钮
  let selectorHtml = '';
  charNames.forEach(charName => {
    const isActive = charName === activeChar && !beyondViewActive() ? 'active' : '';
    const charRowIdx = findRowByColumn('在场角色表', '姓名', charName);
    const charAge = getBaseCharacterAgeTextByName(charName, charRowIdx);
    const charIntro = getBaseCharacterValueByName(charName, charRowIdx, '一句话介绍')
      || getBaseCharacterValueByName(charName, charRowIdx, '角色定位');
    selectorHtml += '<button class="char-select-btn ' + isActive + ' name-hoverable" data-char="' + escapeHtmlAttr(charName) + '" data-age="' + escapeHtmlAttr(charAge) + '" data-intro="' + escapeHtmlAttr(charIntro) + '">' + escapeHtml(charName) + '</button>';
  });
  selectorHtml += buildBeyondTabButton('minimal', beyondViewActive(), beyondAvailable());
  if (_minimalSelectorHtml !== selectorHtml) { $('#char-selector-buttons').html(selectorHtml); _minimalSelectorHtml = selectorHtml; }

  // 生成卡片
  if (beyondViewActive()) {
    return buildBeyondLensHtml('minimal', loadWorldState(), getTodayDateKey() || '', beyondBatchNames());
  }
  return buildMinimalCharCard(activeChar || '', config);
}

function buildMinimalCharCard(name: string, config: StatusBarConfig): string {
  const profile = getCharProfile(name);
  if (!profile) return '';

  const innerThought = profile.charInnerThought || '—';
  const currentOutfit = profile.currentOutfit || '未记录';
  const currentStatus = profile.charCurrentStatus || '—';
  const intention = profile.charIntention || '—';
  const emotion = emotionConfigModern[profile.emotionRaw] ? profile.emotionRaw : '';
  const relation = profile.charRelation;

  // 日记预览（兼容 V4.1 合并后的 备忘录表「角色日记类」与旧 恋爱日记表）
  const diarySheet = getSheetByName('恋爱日记表');
  const isMergedMemo = !diarySheet || diarySheet.name === '备忘录表' || diarySheet.uid === 'sheet_memo';
  let latestDiary: { row: number; time: string; content: string } | null = null;
  let diaryCount = 0;
  if (diarySheet && diarySheet.content.length > 1) {
    for (let di = 1; di < diarySheet.content.length; di++) {
      if (isMergedMemo) {
        const category = getCellByHeader('备忘录表', di, '分类') || '';
        const involved = getCellByHeader('备忘录表', di, '涉及对象') || '';
        const title = getCellByHeader('备忘录表', di, '标题') || '';
        if (category === '角色日记类' && (involved.includes(name) || title.includes(name))) {
          diaryCount++;
          latestDiary = {
            row: di,
            time: getCellByHeader('备忘录表', di, '记录日期') || '',
            content: getCellByHeader('备忘录表', di, '记录内容') || '',
          };
        }
      } else {
        const writer = getCellByHeader('恋爱日记表', di, '写作角色');
        if (writer === name) {
          diaryCount++;
          latestDiary = {
            row: di,
            time: getCellByHeader('恋爱日记表', di, '发生时间') || '',
            content: getCellByHeader('恋爱日记表', di, '日记内容') || '',
          };
        }
      }
    }
  }

  let html = '<div class="char-card">';
  html += '<div class="char-card-top-row">';
  html += buildPortraitBoxHtml(name);
  // 便签纸
  html += '<div class="sticky-note">';
  html += '<div class="sticky-note-lines"></div>';
  html += '<div class="note-top-row">';
  if (emotion) html += '<div class="note-emotion" style="color: ' + emotionConfigModern[emotion].color + ';"><span class="mood-icon" style="font-size: 18px;">' + ubIcon(emotionConfigModern[emotion].icon) + '</span>' + escapeHtml(emotion) + '</div>';
  html += '<div class="note-top-actions">';
  if (relation) html += charRelationPillHtml(name, relation);
  if (config.investigationEnabled) html += '<button class="investigate-btn ub-lp-hint" id="ac-investigate-btn" data-name="' + escapeAttr(name) + '">大调查</button>';
  if (config.interviewEnabled) html += '<button class="investigate-btn interview-btn" id="ac-interview-btn" data-name="' + escapeAttr(name) + '">采访</button>';
  html += '</div>';
  html += '</div>';
  html += '<div class="note-content">' + escapeHtml(innerThought) + '</div>';
  html += buildIntimateCapsuleHtml(name);
  html += '</div>';
  // 日记预览
  html += '<div class="diary-preview diary-preview-clickable" data-name="' + escapeAttr(name) + '">';
  html += '<div class="diary-preview-title">Diary</div>';
  if (latestDiary) {
    html += '<div class="diary-preview-content">' + escapeHtml(diaryPlainText(latestDiary.content)) + '</div>';
    if (latestDiary.time) html += '<div class="diary-preview-time">' + escapeHtml(latestDiary.time) + '</div>';
    if (diaryCount > 1) html += '<div class="diary-preview-ellipsis">...共' + diaryCount + '篇</div>';
  } else {
    html += '<div class="diary-preview-empty">暂无日记</div>';
  }
  html += '</div>';
  html += '</div>';

  // 角色动态 + 装束/生理状态 双页签
  const minActiveTab = (window as any)._activeDetailTab === 'body' ? 'body' : 'clothes';
  html += '<div class="minimal-section-label">角色动态 / DYNAMICS</div>';
  html += '<div class="info-list">';
  html += '<div class="info-row ub-content-row"><span class="info-label">当前状态</span><span class="info-value">' + escapeHtml(currentStatus) + '</span></div>';
  html += '<div class="info-row ub-content-row"><span class="info-label">下一步打算</span><span class="info-value">' + escapeHtml(intention) + '</span></div>';
  html += '<div class="info-row ub-content-row"><span class="info-label">对主角态度</span><span class="info-value">' + escapeHtml(profile.charAttitudeRaw || '—') + '</span></div>';
  html += '<div class="info-row"' + (profile.hasMeterData ? '' : ' style="display:none;"') + '>';
  html += '<span class="info-label"><span class="train-value-clickable" data-name="' + escapeAttr(name) + '">' + escapeHtml(profile.meterLabel || '调教值') + '</span></span>';
  html += '<span class="info-value"><div class="train-bar-wrap"><div class="train-bar"><div class="train-fill" style="width:' + profile.trainPercent + '%"></div></div><span class="train-value">' + profile.trainValue + '/' + profile.maxTrainValue + '</span></div></span>';
  html += '</div>';
  html += '</div>';

  html += '<div class="minimal-detail-tabs" role="tablist" aria-label="角色详情">';
  html += '<button class="minimal-detail-tab' + (minActiveTab === 'clothes' ? ' active-switch' : '') + '" id="mc-switch-clothes" type="button" role="tab" aria-selected="' + (minActiveTab === 'clothes') + '">装束</button>';
  html += '<button class="minimal-detail-tab' + (minActiveTab === 'body' ? ' active-switch' : '') + '" id="mc-switch-body" type="button" role="tab" aria-selected="' + (minActiveTab === 'body') + '">生理状态</button>';
  html += '</div>';

  html += '<div class="minimal-detail-panel" id="mc-clothes-list"' + (minActiveTab === 'body' ? ' style="display:none;"' : '') + '>';
  html += '<div class="info-row ub-content-row"><span class="info-label">当前穿搭</span><span class="info-value">' + escapeHtml(currentOutfit) + '</span></div>';
  profile.clothesEntries.forEach(([label, val]) => {
    html += '<div class="info-row ub-content-row"><span class="info-label">' + escapeHtml(label) + '</span><span class="info-value">' + escapeHtml(val) + '</span></div>';
  });
  html += '</div>';

  html += '<div class="minimal-detail-panel" id="mc-body-list"' + (minActiveTab === 'body' ? '' : ' style="display:none;"') + '>';
  profile.bodyEntries.forEach(([label, value]) => {
    html += '<div class="info-row ub-content-row"><span class="info-label">' + escapeHtml(label) + '</span><span class="info-value">' + escapeHtml(value) + '</span></div>';
  });
  html += '</div>';
  html += '</div>';

  return html;
}

export function buildMinimalPlayGrid(): string {
  return buildPlayChipsBlock('未选择玩法');
}

// ===== 🍰 甜恋糖果HTML =====
function buildSweetHTML(): string {
  let html = '';
  const config = getConfig();

  const currentLocation = getCellByHeader('全局数据表', 1, '当前详细地点') || '';
  const currentTime = readStoryClockRaw();
  const isNsfw = isNsfwPlayActive();
  const mainCharSheet = getSheetByName('主角信息表');
  const mainCharName = mainCharSheet && mainCharSheet.content.length > 1 ? (getCellByHeader('主角信息表', 1, '姓名') || '') : '';
  const mainCharStatus = mainCharSheet && mainCharSheet.content.length > 1 ? (getCellByHeader('主角信息表', 1, '近况') || '') : '';

  html += '<div class="book' + (isNsfw ? ' nsfw-border' : '') + '" id="ac-book">';
  html += aiActivityBarHtml();

  html += '<div class="book-head" style="display:flex;flex-direction:column;align-items:stretch;gap:4px;" data-ub-section="head">';
  const sweetProtagonistBox = buildProtagonistPortraitBoxHtml();
  if (sweetProtagonistBox) html += '<div class="protagonist-portrait-row">' + sweetProtagonistBox + '<div style="display:flex;flex-direction:column;gap:4px;min-width:0;">';
  // Row 1: name | location | time 紧贴排列
  html += '<div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">';
  if (mainCharName) html += '<span class="main-char-name char-name-clickable" data-clickable="char-name" style="margin:0;">✨ ' + escapeHtml(mainCharName) + ' ✨</span>';
  if (currentLocation) html += '<span class="bubble-tag pink" style="font-size:11px;' + (config.mapEnabled ? 'cursor:pointer;' : '') + '"' + (config.mapEnabled ? ' id="ac-location-btn"' : '') + '>📍 ' + escapeHtml(currentLocation) + '</span>';
  if (currentTime) html += '<span class="bubble-tag mint" data-clickable="calendar-time" style="font-size:11px;cursor:pointer;">🕐 ' + escapeHtml(currentTime) + buildWeatherIconHTML(16) + '</span>';
  html += '</div>';
  // Row 2: status
  if (mainCharStatus) html += '<div><span class="bubble-tag peach" style="font-size:11px;">💫 ' + escapeHtml(mainCharStatus) + '</span></div>';
  if (config.intimateTrackProtagonist && mainCharName) html += buildIntimateCapsuleHtml(mainCharName);
  html += buildWardrobeSummary('sweet', config);
  if (sweetProtagonistBox) html += '</div></div>';
  // Row 3: buttons right-aligned
  html += '<div style="display:flex;justify-content:flex-end;align-items:center;gap:4px;flex-wrap:wrap;">';
  html += '<button class="candy-btn lav" id="ac-item-head-btn" type="button" style="font-size:11px;padding:3px 8px;">🎒 背包</button>';
  html += buildWardrobeButton('sweet', config);
  html += '<button class="candy-btn mint" id="ac-mission-head-btn" type="button" style="font-size:11px;padding:3px 8px;">📋 任务</button>';
  html += '<button class="candy-btn peach" id="ac-memo-head-btn" type="button" style="font-size:11px;padding:3px 8px;">📝 备忘录</button>';
  html += '<button class="candy-btn mint" id="ac-chronicle-btn" type="button" style="font-size:11px;padding:3px 8px;">📖 回顾</button>';
  html += buildSceneButton('sweet', config);
  html += '<button class="theme-btn" id="ac-theme-btn" type="button">' + (config.darkTheme ? '☀️' : '🌙') + '</button>';
  if (config.intimateMonitorMode !== 'off') html += '<button class="settings-btn" id="ac-intimate-btn" type="button" title="生理·孕程·淫纹·私密开发">💗</button>';
  if (config.achievementEnabled) html += '<button class="settings-btn" id="ac-achievement-btn" type="button" title="成就簿">🏅</button>';
  if (config.dbViewerEnabled) html += '<button class="settings-btn" id="ac-database-btn" type="button" title="数据库">🗄</button>';
  html += '<button class="settings-btn" id="ac-settings-btn" type="button" title="设置">⚙</button>';
  html += '</div>';
  html += '</div>';

  html += '<div class="pink-line">💕 💖 💗 💝 💕</div>';

  html += '<div class="book-body">';

  const charNames = listDisplayableCharacterNames();
  if (charNames.length > 0) {
    const activeChar = resolveActiveCharacter() || charNames[0];

    html += '<div class="tabs-wrap" data-ub-section="tabs"><div class="tabs">';
    for (const name of charNames) {
      const cls = name === activeChar && !beyondViewActive() ? ' active' : '';
      html += '<button class="tab' + cls + '" data-char="' + escapeAttr(name) + '" title="' + escapeAttr(name) + '">' + escapeHtml(name) + '</button>';
    }
    html += buildBeyondTabButton('sweet', beyondViewActive(), beyondAvailable());
    html += '</div></div>';

    if (beyondViewActive()) {
      html += buildBeyondLensHtml('sweet', loadWorldState(), getTodayDateKey() || '', beyondBatchNames());
    } else {
      html += buildSweetCharPanel(activeChar || '', config);
    }
  }

  if (config.nsfwPlayEnabled) html += buildSweetPlaySection(config);


  html += buildOptionsBar('sweet');

  html += '</div>';
  html += '</div>';

  return html;
}

function buildSweetCharPanel(activeChar: string, config: StatusBarConfig): string {
  const profile = getCharProfile(activeChar);
  if (!profile) return '';
  const emotion = emotionConfigModern[profile.emotionRaw] ? profile.emotionRaw : '';
  const basicInfo = profile.basicInfo;
  const charRelation = profile.charRelation;

  let html = '<div class="char-panel"><div class="love-card">';

  html += '<div class="char-head">';
  html += '<div class="char-head-info">';
  html += '<div class="char-portrait-text-row">';
  html += buildPortraitBoxHtml(activeChar);
  html += '<div class="char-text-col" data-ub-section="chartext">';
  html += '<div class="char-name-row">';
  html += '<div class="char-name" id="ac-char-name">' + escapeHtml(activeChar) + '</div>';
  if (basicInfo) html += '<span class="char-basic-info">📎 ' + escapeHtml(basicInfo) + '</span>';
  if (charRelation) html += charRelationPillHtml(activeChar, charRelation);
  html += '<div class="char-name-actions">';
  if (config.investigationEnabled) html += '<button class="investigate-btn ub-lp-hint" id="ac-investigate-btn" data-name="' + escapeAttr(activeChar) + '">🔍 大调查</button>';
  if (config.interviewEnabled) html += '<button class="investigate-btn interview-btn" id="ac-interview-btn" data-name="' + escapeAttr(activeChar) + '">💌 采访</button>';
  html += '<button class="icon-btn" id="ac-diary-btn">📔 恋爱日记</button>';
  html += '</div></div>';
  html += buildIntimateCapsuleHtml(activeChar);
  if (profile.charInnerThought) {
    html += '<div class="char-inner-thought"><span class="inner-thought-text">' + escapeHtml(profile.charInnerThought) + '</span></div>';
  }
  html += '</div></div></div>';
  html += '<div class="char-right-col" data-ub-section="charmood">';
  if (emotion) {
    const emoColor = emotionConfigModern[emotion]?.color || 'var(--sweet-pink-deep)';
    html += '<span class="char-mood-right" style="color:' + emoColor + '; background:var(--sweet-pink-light);font-size:11px;padding:2px 8px;"><span class="mood-icon">' + ubIcon(emotionConfigModern[emotion].icon) + '</span>' + escapeHtml(emotion) + '中</span>';
  }
  html += '</div></div>';

  html += '<div class="char-dynamics-card" data-ub-section="chardynamics">';
  html += '<div class="char-dynamics-head">角色动态</div>';
  html += '<div class="char-clothes-item" data-ub-section="charstatus"><span class="cl">💫 当前状态</span><span class="cv">' + escapeHtml(profile.charCurrentStatus || '—') + '</span></div>';
  html += '<div class="char-clothes-item" data-ub-section="charintent"><span class="cl">🎯 打算</span><span class="cv">' + escapeHtml(profile.charIntention || '—') + '</span></div>';
  html += '<div class="char-clothes-item" data-ub-section="charattitude"><span class="cl">💬 态度</span><span class="cv">' + escapeHtml(profile.charAttitudeRaw || '—') + '</span></div>';
  html += '</div>';

  html += '<div class="char-train-wrap" data-ub-section="chartrain"' + (profile.hasMeterData ? '' : ' style="display:none;"') + '>';
  html += '<span class="char-train-label">💗 ' + escapeHtml(profile.meterLabel || '开发度') + '</span>';
  html += '<div class="char-train-bar">';
  html += '<div class="char-train-fill" style="width:' + profile.trainPercent + '%"></div>';
  html += '<div class="char-train-glow" style="width:' + profile.trainPercent + '%"></div>';
  html += '</div>';
  html += '<span class="char-train-value">💕 ' + profile.trainValue + ' / ' + profile.maxTrainValue + '</span>';
  html += '</div>';

  const sweetActiveTab = (window as any)._activeDetailTab === 'body' ? 'body' : 'clothes';
  html += '<div class="char-section" data-ub-section="charbody">';
  html += '<div class="char-section-label-row">';
  html += '<div class="char-switch-btns" role="tablist" aria-label="角色详情">';
  html += '<button class="char-switch-btn' + (sweetActiveTab === 'clothes' ? ' active-switch' : '') + '" id="ac-switch-clothes" type="button" role="tab" aria-selected="' + (sweetActiveTab === 'clothes') + '">👗 装束</button>';
  html += '<button class="char-switch-btn' + (sweetActiveTab === 'body' ? ' active-switch' : '') + '" id="ac-switch-body" type="button" role="tab" aria-selected="' + (sweetActiveTab === 'body') + '">💓 生理状态</button>';
  html += '</div></div>';

  html += '<div class="char-clothes-list" id="ac-clothes-list"' + (sweetActiveTab === 'body' ? ' style="display:none;"' : '') + '>';
  html += '<div class="char-clothes-item char-outfit-summary"><span class="cl">✨ 穿搭</span><span class="cv">' + escapeHtml(profile.currentOutfit || '未记录') + '</span></div>';
  const clothesEmoji: Record<string, string> = { '上装': '👔', '下装': '👗', '内衣/内裤': '👙', '袜子': '🧦', '鞋子': '👞', '饰品': '💍' };
  profile.clothesEntries.forEach(([k, v]) => {
    html += '<div class="char-clothes-item"><span class="cl">' + (clothesEmoji[k] || '👗') + ' ' + escapeHtml(k) + '</span><span class="cv">' + escapeHtml(v) + '</span></div>';
  });
  html += '</div>';

  html += '<div class="char-body-list" id="ac-body-list"' + (sweetActiveTab === 'body' ? '' : ' style="display:none;"') + '>';
  const bodyEmoji: Record<string, string> = { '胸部': '🍒', '下体': '🌺', '口穴': '💋', '菊穴': '🍑', '其他部位': '💫' };
  profile.bodyEntries.forEach(([k, v]) => {
    html += '<div class="char-body-item"><span class="bl">' + (bodyEmoji[k] || '💓') + ' ' + escapeHtml(k) + '</span><span class="bv">' + escapeHtml(v) + '</span></div>';
  });
  html += '</div></div>';

  html += '</div></div>';
  return html;
}

function buildSweetPlaySection(config: StatusBarConfig): string {
  let html = '';
  html += '<div class="play-section" id="ac-play-section" data-ub-section="play">';
  html += '<div class="play-section-head">';
  html += '<div class="play-section-left">';
  html += '<button class="play-collapse-btn" id="ac-play-collapse-btn" type="button" title="折叠">−</button>';
  html += '<div style="display:flex;align-items:center;gap:4px;"><span class="play-section-label">🍰 今日甜点菜单</span>' + (config.showHelpTips ? helpTipButton('玩法选择完毕后，正常推进故事即可，正常效果下正文会自然体现你提到的玩法。如果效果不好，请在设置中调整玩法大全插入位置，或尝试正文中适当引导。（Gemini推荐插入角色定义前）效果受模型和预设影响，请勿强求。\n请在结束后使用一键清除功能清除玩法') : '') + '</div>' + '';
  html += '</div>';
  html += '<div class="play-section-right">';
  html += '<button class="nsfw-guidance-btn ub-lp-hint" id="ac-nsfw-guidance-btn" type="button">瑟瑟指导</button>';
  html += '<button class="item-use-toggle" id="ac-item-use-toggle" type="button">🎒 物品使用 OFF</button>';
  html += '<button class="play-clear-btn" id="ac-play-clear-btn" type="button">🔄 清空菜单</button>';
  html += '</div></div>';
  html += '<div class="play-grid">';
  html += buildPlayChipsBlock('未选择 ✨');
  html += '</div></div>';
  return html;
}


// ===== 仙侠·云海仙踪 HTML =====
function buildXianxiaHTML(): string {
  const config = getConfig();
  const isNsfw = isNsfwPlayActive();

  let html = '';
  html += '<div class="book ub-reading-shell' + (isNsfw ? ' nsfw-border' : '') + '" id="ac-book">';
  html += aiActivityBarHtml();
  html += buildLiteraryMasthead('xianxia', config);
  html += buildLiteraryToolrail('xianxia', config);
  if (config.nsfwPlayEnabled) html += buildXianxiaPlaySection(config);
  const { names, active } = resolvePresence();
  if (names.length > 0 && active) {
    html += buildLiteraryCharacterTabs('xianxia', names, active);
    if (beyondViewActive()) {
      html += buildBeyondLensHtml('xianxia', loadWorldState(), getTodayDateKey() || '', beyondBatchNames());
    } else {
      const profile = getCharProfile(active);
      if (profile) html += buildLiteraryProfile('xianxia', profile, config);
    }
  }
  html += buildOptionsBar('xianxia');
  html += '</div>';
  return html;
}

function buildXianxiaPlaySection(config: StatusBarConfig): string {
  return buildLiteraryPlaySection('xianxia', config);
}

// ===== 生图参数微调块（重新生图：立绘编辑弹窗/插图详情弹窗共用）=====
// 字段随档案供应商条件渲染，prefill=档案现值；seed 留空=新随机（同 seed 在 NAI/ComfyUI 几乎必然复刻原图）。
// 改过的提示词/参数仅本次重绘生效（随新档案落盘为实际发送形态），不回写全局设置。
function genParamsOptions(list: Array<{ id: string; name: string }>, current: string | undefined): string {
  const cur = String(current || '');
  const items = list.some((o) => o.id === cur) || !cur
    ? list
    : [{ id: cur, name: cur }, ...list];
  return items.map((o) => `<option value="${escapeAttr(o.id)}"${o.id === cur ? ' selected' : ''}>${escapeHtml(o.name)}</option>`).join('');
}

/** 参数微调 HTML（p=字段 id 前缀，如 'pe'/'sd'）。无档案/unknown（不可重绘）返回只读占位说明。 */
export function genParamsEditHtml(gen: ImageGenRecord | undefined, p: string): string {
  if (!gen || gen.provider === 'unknown') {
    return '<div class="gen-params-note">未记录完整生图档案，不支持重新生图</div>';
  }
  const v = gen.params || {};
  const num = (id: string, val: number | undefined, extra = ''): string =>
    `<input type="number" id="${p}${id}" value="${val ?? ''}" ${extra}>`;
  if (gen.provider === 'openai') {
    const cur = v.aspectRatio || 'auto';
    const opts = ASPECT_RATIO_OPTIONS.map((r) => `<option value="${escapeAttr(r)}"${r === cur ? ' selected' : ''}>${escapeHtml(r)}</option>`).join('');
    return `<div class="gen-params-grid"><label>比例<select id="${p}Aspect">${opts}</select></label></div>`
      + '<div class="gen-params-note">OpenAI 兼容端无 seed，重新生图必为新图</div>';
  }
  if (gen.provider === 'comfyui') {
    return '<div class="gen-params-grid">'
      + `<label>宽${num('Width', v.width, 'min="64"')}</label>`
      + `<label>高${num('Height', v.height, 'min="64"')}</label>`
      + `<label>seed${num('Seed', undefined, 'placeholder="留空=新随机"')}</label>`
      + `<label>步数${num('Steps', v.steps, 'min="1"')}</label>`
      + `<label>CFG${num('Cfg', v.cfg, 'step="0.5" min="1"')}</label>`
      + `<label>采样器<input type="text" id="${p}Sampler" value="${escapeAttr(v.sampler || '')}" placeholder="留空=工作流原值"></label>`
      + `<label>调度器<input type="text" id="${p}Scheduler" value="${escapeAttr(v.scheduler || '')}" placeholder="留空=工作流原值"></label>`
      + '</div><div class="gen-params-note">按存档工作流重绘，改过的参数写入工作流对应节点</div>';
  }
  // novelai
  return '<div class="gen-params-grid">'
    + `<label>宽${num('Width', v.width, 'min="64"')}</label>`
    + `<label>高${num('Height', v.height, 'min="64"')}</label>`
    + `<label>seed${num('Seed', undefined, 'placeholder="留空=新随机"')}</label>`
    + `<label>步数${num('Steps', v.steps, 'min="1"')}</label>`
    + `<label>CFG${num('Cfg', v.cfg, 'step="0.5" min="1"')}</label>`
    + `<label>rescale${num('Rescale', v.cfgRescale, 'step="0.1" min="0" max="1"')}</label>`
    + `<label>采样器<select id="${p}Sampler">${genParamsOptions(NOVELAI_SAMPLERS, v.sampler)}</select></label>`
    + `<label>调度器<select id="${p}Scheduler">${genParamsOptions(NOVELAI_SCHEDULERS, v.scheduler)}</select></label>`
    + '</div><div class="gen-params-note">仅本次重新生图生效，不影响全局设置；seed 留空=新随机</div>';
}

/** 读取参数微调块当前值（空/非法=不覆盖，重绘沿用档案原值；seed 空=新随机）。 */
export function readGenParamsPatch(p: string): NonNullable<ImageGenRegenPatch['params']> {
  const num = (id: string): number | undefined => {
    const el = document.getElementById(p + id) as HTMLInputElement | null;
    if (!el) return undefined;
    const t = String(el.value || '').trim();
    if (!t) return undefined;
    const n = Number(t);
    return Number.isFinite(n) ? n : undefined;
  };
  const str = (id: string): string | undefined => {
    const el = document.getElementById(p + id) as HTMLInputElement | HTMLSelectElement | null;
    if (!el) return undefined;
    return String(el.value || '').trim() || undefined;
  };
  const out: NonNullable<ImageGenRegenPatch['params']> = {};
  const width = num('Width'); if (width !== undefined) out.width = width;
  const height = num('Height'); if (height !== undefined) out.height = height;
  const seed = num('Seed'); if (seed !== undefined) out.seed = seed;
  const steps = num('Steps'); if (steps !== undefined) out.steps = steps;
  const cfg = num('Cfg'); if (cfg !== undefined) out.cfg = cfg;
  const cfgRescale = num('Rescale'); if (cfgRescale !== undefined) out.cfgRescale = cfgRescale;
  const sampler = str('Sampler'); if (sampler) out.sampler = sampler;
  const scheduler = str('Scheduler'); if (scheduler) out.scheduler = scheduler;
  const aspect = str('Aspect'); if (aspect) out.aspectRatio = aspect;
  return out;
}
