// ===== 日历主题化渲染 + SVG 天气图标 =====
import { ubIcon, type IconName } from '../core/icons';
import { escapeAttr, escapeHtml } from '../core/html-escape';
import type { StyleType, WeatherCategory } from '../core/constants';
import type { CalendarCell, CalendarEvent, CalendarEventType } from '../core/calendar-core';
import type { BirthdayDayMark } from '../core/birthday';
import type { CalendarHolidayDayMark } from '../core/calendar-holidays';

// ═══════════════════════════════════════════════════════════════
// 主题 CSS 类名
// ═══════════════════════════════════════════════════════════════

export function getCalendarThemeClass(style: StyleType): string {
  return 'cal-theme-' + style;
}

// ═══════════════════════════════════════════════════════════════
// SVG 天气图标（9 种 × 内联动画）
// ═══════════════════════════════════════════════════════════════

export function getWeatherSvg(category: WeatherCategory, size: number = 20): string {
  switch (category) {
    case '晴': return svgSunny(size);
    case '多云': return svgCloudy(size);
    case '阴': return svgOvercast(size);
    case '雨': return svgRain(size);
    case '雪': return svgSnow(size);
    case '雾': return svgFog(size);
    case '沙尘': return svgDust(size);
    case '冰雹': return svgHail(size);
    case '台风': return svgTyphoon(size);
    default: return '';
  }
}

// ─── 晴：太阳旋转 + 光晕 ───
function svgSunny(s: number): string {
  return `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
<style>@keyframes sun-spin{to{transform:rotate(360deg)}}@keyframes sun-pulse{50%{opacity:.6}} .sun-core{animation:sun-spin 12s linear infinite;transform-origin:center} .sun-glow{animation:sun-pulse 2s ease-in-out infinite}</style>
<circle cx="12" cy="12" r="5" fill="#FBBF24" class="sun-core"/>
<g class="sun-glow"><line x1="12" y1="1" x2="12" y2="4" stroke="#FBBF24" stroke-width="2" stroke-linecap="round"/><line x1="12" y1="20" x2="12" y2="23" stroke="#FBBF24" stroke-width="2" stroke-linecap="round"/><line x1="1" y1="12" x2="4" y2="12" stroke="#FBBF24" stroke-width="2" stroke-linecap="round"/><line x1="20" y1="12" x2="23" y2="12" stroke="#FBBF24" stroke-width="2" stroke-linecap="round"/><line x1="4.2" y1="4.2" x2="6.3" y2="6.3" stroke="#FBBF24" stroke-width="2" stroke-linecap="round"/><line x1="17.7" y1="17.7" x2="19.8" y2="19.8" stroke="#FBBF24" stroke-width="2" stroke-linecap="round"/><line x1="4.2" y1="19.8" x2="6.3" y2="17.7" stroke="#FBBF24" stroke-width="2" stroke-linecap="round"/><line x1="17.7" y1="6.3" x2="19.8" y2="4.2" stroke="#FBBF24" stroke-width="2" stroke-linecap="round"/></g></svg>`;
}

// ─── 多云：云层漂移 + 太阳 ───
function svgCloudy(s: number): string {
  return `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
<style>@keyframes cloud-drift{50%{transform:translateX(2px)}} .cloud-body{animation:cloud-drift 3s ease-in-out infinite}</style>
<circle cx="9" cy="9" r="3.5" fill="#FBBF24" opacity=".8"/>
<g class="cloud-body"><ellipse cx="14" cy="14" rx="5.5" ry="3.5" fill="#94A3B8"/><ellipse cx="11" cy="13" rx="3.5" ry="2.5" fill="#CBD5E1"/><ellipse cx="16" cy="13" rx="3" ry="2" fill="#CBD5E1"/></g></svg>`;
}

// ─── 阴：多云层叠加 ───
function svgOvercast(s: number): string {
  return `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
<style>@keyframes overcast-move{50%{transform:translateX(3px)}} .oc1{animation:overcast-move 4s ease-in-out infinite} .oc2{animation:overcast-move 5s ease-in-out infinite reverse}</style>
<ellipse cx="11" cy="9" rx="6" ry="3.5" fill="#64748B" opacity=".7" class="oc1"/>
<ellipse cx="14" cy="13" rx="7" ry="4" fill="#475569" opacity=".85"/>
<ellipse cx="10" cy="14" rx="5" ry="3" fill="#334155" class="oc2"/></svg>`;
}

// ─── 雨：三条雨滴下落 ───
function svgRain(s: number): string {
  return `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
<style>@keyframes rain-drop{0%{transform:translateY(-8px);opacity:0}20%{opacity:1}100%{transform:translateY(8px);opacity:0}} .rd1{animation:rain-drop 1.2s ease-in infinite} .rd2{animation:rain-drop 1.2s ease-in .4s infinite} .rd3{animation:rain-drop 1.2s ease-in .8s infinite}</style>
<ellipse cx="12" cy="10" rx="7" ry="4" fill="#64748B" opacity=".6"/>
<ellipse cx="12" cy="13" rx="6" ry="3" fill="#475569" opacity=".75"/>
<line x1="8" y1="14" x2="6.5" y2="20" stroke="#60A5FA" stroke-width="1.5" stroke-linecap="round" class="rd1"/>
<line x1="12" y1="14" x2="10.5" y2="20" stroke="#60A5FA" stroke-width="1.5" stroke-linecap="round" class="rd2"/>
<line x1="16" y1="14" x2="14.5" y2="20" stroke="#60A5FA" stroke-width="1.5" stroke-linecap="round" class="rd3"/></svg>`;
}

// ─── 雪：雪花摇摆下落 ───
function svgSnow(s: number): string {
  return `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
<style>@keyframes snow-fall{0%{transform:translateY(-6px) rotate(0deg);opacity:0}20%{opacity:1}100%{transform:translateY(6px) rotate(180deg);opacity:0}} .sf1{animation:snow-fall 2s ease-in infinite} .sf2{animation:snow-fall 2s ease-in .7s infinite} .sf3{animation:snow-fall 2s ease-in 1.4s infinite}</style>
<ellipse cx="12" cy="10" rx="7" ry="4" fill="#64748B" opacity=".5"/>
<ellipse cx="12" cy="13" rx="6" ry="3" fill="#475569" opacity=".7"/>
<text x="7" y="21" font-size="6" fill="#E2E8F0" class="sf1">❄</text>
<text x="11.5" y="21" font-size="5" fill="#E2E8F0" class="sf2">❄</text>
<text x="16" y="21" font-size="6" fill="#E2E8F0" class="sf3">❄</text></svg>`;
}

// ─── 雾：多层波纹 ───
function svgFog(s: number): string {
  return `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
<style>@keyframes fog-wave{50%{opacity:.3}} .fw1{animation:fog-wave 2s ease-in-out infinite} .fw2{animation:fog-wave 2.5s ease-in-out .5s infinite} .fw3{animation:fog-wave 3s ease-in-out 1s infinite}</style>
<line x1="4" y1="8" x2="20" y2="8" stroke="#94A3B8" stroke-width="2.5" stroke-linecap="round" class="fw1" opacity=".5"/>
<line x1="6" y1="12" x2="18" y2="12" stroke="#94A3B8" stroke-width="2" stroke-linecap="round" class="fw2" opacity=".6"/>
<line x1="5" y1="16" x2="19" y2="16" stroke="#94A3B8" stroke-width="2.5" stroke-linecap="round" class="fw3" opacity=".5"/></svg>`;
}

// ─── 沙尘：粒子飘散 ───
function svgDust(s: number): string {
  return `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
<style>@keyframes dust-1{50%{transform:translate(3px,-2px);opacity:.4}}@keyframes dust-2{50%{transform:translate(-2px,3px);opacity:.3}} .ds1{animation:dust-1 1.5s ease-in-out infinite} .ds2{animation:dust-2 2s ease-in-out .5s infinite}</style>
<circle cx="12" cy="12" r="4" fill="#D4A574" opacity=".3"/>
<circle cx="6" cy="10" r="1.5" fill="#C4956A" class="ds1"/>
<circle cx="14" cy="7" r="1" fill="#C4956A" class="ds2"/>
<circle cx="18" cy="13" r="1.5" fill="#C4956A" class="ds1"/>
<circle cx="9" cy="16" r="1" fill="#C4956A" class="ds2"/></svg>`;
}

// ─── 冰雹：小圆点下落弹跳 ───
function svgHail(s: number): string {
  return `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
<style>@keyframes hail-bounce{0%{transform:translateY(-6px);opacity:0}30%{transform:translateY(0);opacity:1}60%{transform:translateY(-2px)}100%{transform:translateY(6px);opacity:0}} .hb1{animation:hail-bounce 1s ease-in infinite} .hb2{animation:hail-bounce 1s ease-in .35s infinite} .hb3{animation:hail-bounce 1s ease-in .7s infinite}</style>
<ellipse cx="12" cy="10" rx="7" ry="4" fill="#64748B" opacity=".55"/>
<ellipse cx="12" cy="13" rx="6" ry="3" fill="#475569" opacity=".7"/>
<circle cx="7" cy="17" r="2" fill="#E2E8F0" class="hb1"/>
<circle cx="12" cy="17" r="2.5" fill="#E2E8F0" class="hb2"/>
<circle cx="17" cy="17" r="2" fill="#E2E8F0" class="hb3"/></svg>`;
}

// ─── 台风：螺旋线旋转 ───
function svgTyphoon(s: number): string {
  return `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
<style>@keyframes typhoon-spin{to{transform:rotate(360deg)}} .ty-spin{animation:typhoon-spin 3s linear infinite;transform-origin:12px 12px}</style>
<g class="ty-spin"><path d="M12 4 Q18 8 18 14 Q18 20 12 20 Q6 20 6 14 Q6 8 12 8" stroke="#64748B" stroke-width="1.5" fill="none" opacity=".7"/><path d="M12 7 Q15 10 15 14 Q15 17 12 17" stroke="#94A3B8" stroke-width="1.5" fill="none" opacity=".5"/></g></svg>`;
}

// ═══════════════════════════════════════════════════════════════
// 主题化日历格子 HTML
// ═══════════════════════════════════════════════════════════════

export function buildCalendarCellHTML(
  cell: CalendarCell,
  _style: StyleType,
  birthdayMarks: BirthdayDayMark[] = [],
  holidayMarks: CalendarHolidayDayMark[] = [],
): string {
  const classes: string[] = ['cal-day'];
  if (cell.isCurrentMonth) classes.push('is-current-month');
  if (!cell.isCurrentMonth) classes.push('is-outside-month');
  if (cell.isToday) classes.push('is-today');
  if (cell.isSelected) classes.push('is-selected');
  if (cell.hasContent) classes.push('has-content');

  let dotsHtml = '';
  if (cell.events.length > 0) {
    const types = new Set(cell.events.map(e => e.type));
    dotsHtml = '<span class="cal-dots">' +
      Array.from(types).map(t => `<span class="cal-dot ${t}"></span>`).join('') +
      '</span>';
  }

  let memoTags = '';
  const memos = cell.events.filter(e => e.type === 'memo').slice(0, 2);
  if (memos.length > 0) {
    memoTags = memos.map(m => `<span class="cal-memo-tag">${escapeHtml(m.title.slice(0, 4))}</span>`).join('');
  }

  if (holidayMarks.length > 0) {
    const h = holidayMarks[0];
    const extra = holidayMarks.length > 1 ? ` 等${holidayMarks.length}个` : '';
    memoTags += `<span class="cal-holiday-tag" title="${escapeAttr(`节日：${h.name}${h.vibe ? ' — ' + h.vibe : ''}${extra}`)}">${escapeHtml(h.name.slice(0, 4))}</span>`;
  }

  let badgeHtml = '';
  if (birthdayMarks.length > 0) {
    const uniqueNames = Array.from(new Set(birthdayMarks.map(mark => mark.charName)));
    const names = uniqueNames.slice(0, 5);
    const etc = uniqueNames.length > names.length ? ' 等' : '';
    badgeHtml += `<span class="cal-birthday-mark" title="${escapeAttr(`生日：${names.join('、')}${etc}`)}">${ubIcon('cake')}</span>`;
  }

  return `<button class="${classes.join(' ')}" data-cal-key="${cell.key}" type="button">${cell.day}${dotsHtml}${memoTags}${badgeHtml}</button>`;
}

// ═══════════════════════════════════════════════════════════════
// 主题化详情卡片 HTML
// ═══════════════════════════════════════════════════════════════

export function buildDetailCardHTML(
  dateKey: string,
  events: CalendarEvent[],
  weatherDesc: string,
  _style: StyleType,
  chronicleCount = 0,
  birthdayMarks: BirthdayDayMark[] = [],
  holidayMarks: CalendarHolidayDayMark[] = [],
): string {
  let html = '<div class="cal-detail-header">';
  html += `<span class="cal-detail-date">${dateKey}</span>`;
  if (weatherDesc) {
    html += `<span class="cal-detail-weather">${escapeHtml(weatherDesc)}</span>`;
  }
  html += '</div>';

  if (events.length === 0 && birthdayMarks.length === 0 && holidayMarks.length === 0) {
    html += '<div class="cal-detail-empty">该日暂无事件</div>';
  } else {
    html += '<div class="cal-detail-events">';
    for (const hm of holidayMarks) {
      const span = hm.durationDays > 1 ? ` · 第${hm.dayIndex}/${hm.durationDays}天` : '';
      html += `<div class="cal-detail-event cal-detail-holiday"><div class="cal-detail-event-title"><span class="cal-detail-event-type holiday">节日</span><span class="cal-detail-event-title-text">${escapeHtml(hm.name)}${escapeHtml(span)}</span></div>${hm.vibe ? `<div class="cal-detail-event-desc">${escapeHtml(hm.vibe)}</div>` : ''}</div>`;
    }
    for (const ev of events) {
      html += '<div class="cal-detail-event">';
      const isMemo = ev.type === 'memo';
      const actionsHtml = isMemo
        ? ''
        : `<span class="cal-ev-actions">` +
          `<button class="cal-ev-edit" data-cal-edit="${ev.id}" type="button" title="编辑">${ubIcon('pencil')}</button>` +
          `<button class="cal-ev-del" data-cal-del="${ev.id}" type="button" title="删除">${ubIcon('trash')}</button>` +
          `</span>`;
      html += `<div class="cal-detail-event-title"><span class="cal-detail-event-type ${ev.type}">${eventTypeLabel(ev.type)}</span><span class="cal-detail-event-title-text">${escapeHtml(ev.title)}</span>${actionsHtml}</div>`;
      if (ev.description) html += `<div class="cal-detail-event-desc">${escapeHtml(ev.description)}</div>`;
      const metaChips: Array<[IconName, string]> = [];
      if (ev.location) metaChips.push(['pin', ev.location]);
      if (ev.character) metaChips.push(['user', ev.character]);
      if (ev.participants) metaChips.push(['clover', ev.participants]);
      if (ev.startTime) metaChips.push(['clock', ev.startTime + (ev.endTime ? '~' + ev.endTime : '')]);
      if (ev.status) metaChips.push(['flag', ev.status]);
      if (ev.result) metaChips.push(['check', ev.result]);
      if (metaChips.length > 0) html += `<div class="cal-detail-event-meta cal-meta-chips">${metaChips.map(([icon, text]) => `<span class="cal-ev-chip">${ubIcon(icon)}${escapeHtml(text)}</span>`).join('')}</div>`;
      html += '</div>';
    }
    // 人物生日（重要角色表/恋爱对象表「生日」列）：蛋糕标记对应的独立条目
    for (const mark of birthdayMarks) {
      const ageText = mark.ageAt == null ? '' : ` · 满${mark.ageAt}岁生日`;
      html += `<div class="cal-detail-event cal-detail-birthday"><div class="cal-detail-event-title"><span class="cal-detail-event-type birthday">生日</span>${escapeHtml(mark.charName)}${escapeHtml(ageText)}</div></div>`;
    }
    html += '</div>';
  }

  // 新增事件入口：选中某天时始终显示（即便该日只有 memo 或为空），memo 不可编辑故单独入口
  if (dateKey) {
    if (chronicleCount > 0) {
      html += `<button class="cal-chronicle-btn" data-cal-chronicle-date="${dateKey}" type="button">查看当日剧情回顾（${chronicleCount}）</button>`;
    }
    html += `<button class="cal-add-btn" data-cal-add="1" type="button">＋ 新增事件</button>`;
  }

  return html;
}

function eventTypeLabel(type: string): string {
  switch (type) {
    case 'world': return '世界';
    case 'major': return '大型';
    case 'character': return '角色';
    case 'memo': return '备忘';
    default: return type;
  }
}

// ═══════════════════════════════════════════════════════════════
// 事件编辑模态表单
// ═══════════════════════════════════════════════════════════════

/** 字段在哪些类型下显示（world/major/character）；不在此列表的类型该字段隐藏 */
const FIELD_SHOW_TYPES: Record<string, readonly CalendarEventType[]> = {
  'major-time': ['major'],
  'char-time': ['character'],
  'location': ['world', 'major', 'character'],
  'participants': ['world', 'major'],
  'character-field': ['world', 'character'],
};


function formatMonthDay(dateKey: string): string {
  const m = String(dateKey || '').trim().match(/^(-?\d+)-(\d{1,2})-(\d{1,2})$/);
  if (!m) return String(dateKey || '').trim();
  return `${Number(m[2])}月${Number(m[3])}日`;
}

export function buildEventEditModalHTML(
  dateKey: string,
  style: StyleType,
  event?: CalendarEvent,
): string {
  const isEdit = !!event;
  const type: CalendarEventType = event?.type || 'character';
  const themeClass = getCalendarThemeClass(style);
  const dateLabel = formatMonthDay(dateKey);
  const titleText = isEdit ? `编辑事件 · ${dateLabel}` : `新增事件 · ${dateLabel}`;

  const typeBtns = (['world', 'major', 'character'] as const).map(t =>
    `<button class="cal-edit-type-btn${t === type ? ' active' : ''}" data-edit-type="${t}" type="button">${eventTypeLabel(t)}</button>`,
  ).join('');

  const rows: string[] = [];
  rows.push(`<div class="cal-edit-row"><label>类型</label><div class="cal-edit-type-row">${typeBtns}</div></div>`);
  rows.push(`<div class="cal-edit-row"><label>标题</label><input id="cal-edit-title" type="text" value="${escapeAttr(event?.title)}" placeholder="必填" /></div>`);
  rows.push(`<div class="cal-edit-row"><label>日期</label><input id="cal-edit-date" type="text" value="${escapeAttr(event?.date || dateKey)}" placeholder="如 0212-08-15（负年份如 -0500-03-12）" /></div>`);
  rows.push(`<div class="cal-edit-row" data-field="major-time"><label>开始时间</label><input id="cal-edit-start" type="text" value="${escapeAttr(event?.startTime)}" placeholder="如 18:00" /></div>`);
  rows.push(`<div class="cal-edit-row" data-field="major-time"><label>结束时间</label><input id="cal-edit-end" type="text" value="${escapeAttr(event?.endTime)}" placeholder="可选" /></div>`);
  rows.push(`<div class="cal-edit-row" data-field="char-time"><label>时间</label><input id="cal-edit-time" type="text" value="${escapeAttr(event?.startTime)}" placeholder="如 19:00" /></div>`);
  rows.push(`<div class="cal-edit-row"><label>描述</label><textarea id="cal-edit-desc" placeholder="可选">${escapeAttr(event?.description)}</textarea></div>`);
  rows.push(`<div class="cal-edit-row" data-field="location"><label>地点</label><input id="cal-edit-location" type="text" value="${escapeAttr(event?.location)}" placeholder="可选" /></div>`);
  rows.push(`<div class="cal-edit-row" data-field="participants"><label>参与者</label><input id="cal-edit-participants" type="text" value="${escapeAttr(event?.participants)}" placeholder="可选" /></div>`);
  rows.push(`<div class="cal-edit-row" data-field="character-field"><label>角色</label><input id="cal-edit-character" type="text" value="${escapeAttr(event?.character)}" placeholder="可选" /></div>`);

  // 初始可见性：按当前 type 显隐
  const visibleTypes = (field: string): boolean => FIELD_SHOW_TYPES[field]?.includes(type) ?? false;
  const rowsHtml = rows.map(r => {
    const m = r.match(/data-field="([^"]+)"/);
    if (m && !visibleTypes(m[1])) return r.replace('<div class="cal-edit-row"', '<div class="cal-edit-row is-hidden"');
    return r;
  }).join('');

  const deleteBtn = isEdit
    ? `<button class="cal-edit-btn cal-edit-btn-danger" data-cal-modal-action="delete" type="button">删除</button>`
    : '';

  return `<div class="cal-edit-modal ${themeClass}" data-cal-modal>
    <div class="cal-edit-modal-card">
      <div class="cal-edit-modal-title">
        <span>${titleText}</span>
        <button class="cal-edit-modal-x" data-cal-modal-action="cancel" type="button">${ubIcon('close')}</button>
      </div>
      <div class="cal-edit-form">${rowsHtml}</div>
      <div class="cal-edit-actions">
        ${deleteBtn}
        <span style="flex:1"></span>
        <button class="cal-edit-btn" data-cal-modal-action="cancel" type="button">取消</button>
        <button class="cal-edit-btn cal-edit-btn-primary" data-cal-modal-action="save" type="button">保存</button>
      </div>
    </div>
  </div>`;
}
