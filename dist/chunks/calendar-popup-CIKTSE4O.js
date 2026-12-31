import{a as j,b as fa}from"./chunk-TZCTVOBI.js";import{a as K,c as ma,d as xa}from"./chunk-C3ASNT2S.js";import{a as N}from"./chunk-HU7DWV6M.js";import{a as ga,b as va,c as ha}from"./chunk-CA6TVJHF.js";import"./chunk-U4O5SC3T.js";import{b as pa,c as ua}from"./chunk-4U7PAMNS.js";import"./chunk-7AP3EFHZ.js";import"./chunk-SMZKNHHF.js";import"./chunk-WVRVK274.js";import"./chunk-Y5RRZRN3.js";import"./chunk-IRQNL2PP.js";import{B,D as P,La as da,Oa as sa,Pa as ba,c as k,la as A,ma as la,na as D,oa as ca}from"./chunk-JZ7ZH47U.js";import"./chunk-FRCE6KCF.js";import"./chunk-TLQG5C4U.js";import{Z as X,ba as J,ca as Q,da as Z,ga as aa,ha as ea,m as Y,n as R,s as L,sa as _,t as F,ta,ua as ra,v as W,va as ia,w as G,wa as na,x as V,xa as oa,y as U,za as z}from"./chunk-HQYK6GFD.js";import"./chunk-C4IEU6CM.js";import{h as H,lb as x,y as C}from"./chunk-PAGHQL7E.js";import{e as y}from"./chunk-S2XPWBVP.js";import"./chunk-BPAOTAJJ.js";import"./chunk-CRYZ35NE.js";import"./chunk-PU4WCAXP.js";import"./chunk-Z7OW6A7A.js";import"./chunk-EGDA7I4T.js";import"./chunk-3HOKKUOI.js";import{a as S,b as T}from"./chunk-CEC6YKAZ.js";import"./chunk-PSFJFJR5.js";import{a as w,c as q}from"./chunk-BOBZSG5M.js";var ya=`

.calendar-popup {
  width: 100%;
  max-width: 480px;
  max-height: 88vh;
  max-height: 88dvh;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  box-sizing: border-box;
  background: var(--ub-popup-bg, #fff);
  color: var(--ub-text, #111);
  border: var(--ub-popup-border, 1px solid var(--ub-divider, #e0e0e0));
  border-radius: var(--ub-popup-radius, 8px);
  box-shadow: var(--ub-popup-shadow, 0 8px 32px rgba(0,0,0,0.15));
  font-family: inherit;
  letter-spacing: 0.3px;
}

/* ═══════════════════════════════════════════════════ */
/*  头部导航栏                                        */
/* ═══════════════════════════════════════════════════ */
.cal-header {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 10px 12px;
  flex-shrink: 0;
  background: var(--ub-popup-head-bg, var(--ub-bg-card, #fafafa));
  border-bottom: var(--ub-popup-head-border, 1px solid var(--ub-divider, #e0e0e0));
  border-radius: var(--ub-popup-radius, 8px) var(--ub-popup-radius, 8px) 0 0;
}

.cal-nav-btn {
  width: 32px;
  height: 32px;
  border: 1px solid var(--ub-divider, #e0e0e0);
  background: var(--ub-bg-card, #fafafa);
  color: var(--ub-text, #111);
  border-radius: var(--ub-btn-radius, 4px);
  cursor: pointer;
  font-size: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
  flex-shrink: 0;
  padding: 0;
  line-height: 1;
}
.cal-nav-btn:hover:not(:disabled) {
  background: var(--ub-hover-bg, rgba(0,0,0,0.06));
  border-color: var(--ub-accent, #4a90d9);
  color: var(--ub-accent, #4a90d9);
}
.cal-nav-btn:disabled {
  opacity: 0.3;
  cursor: default;
}

.cal-newspaper-btn {
  width: 32px;
  height: 32px;
  border: 1px solid var(--ub-divider, #e0e0e0);
  background: var(--ub-bg-card, #fafafa);
  color: var(--ub-text-muted, #888);
  border-radius: var(--ub-btn-radius, 4px);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
  flex-shrink: 0;
  padding: 0;
  line-height: 1;
}
.cal-newspaper-btn .ub-ic {
  width: 20px;
  height: 20px;
}
.cal-newspaper-btn:hover {
  background: var(--ub-hover-bg, rgba(0,0,0,0.06));
  border-color: var(--ub-accent, #4a90d9);
  color: var(--ub-accent, #4a90d9);
}

.cal-month-label {
  flex: 1;
  text-align: center;
  font-size: 14px;
  font-weight: 600;
  letter-spacing: 2px;
  color: var(--ub-text, #111);
}

.cal-refresh-btn {
  background: transparent;
  border: 1px solid var(--ub-divider, #e0e0e0);
  color: var(--ub-text-muted, #888);
  font-size: 11px;
  cursor: pointer;
  padding: 4px 10px;
  letter-spacing: 1px;
  border-radius: var(--ub-btn-radius, 4px);
  transition: all 0.2s;
  font-family: inherit;
  white-space: nowrap;
  flex-shrink: 0;
}
.cal-refresh-btn:hover {
  border-color: var(--ub-accent, #4a90d9);
  color: var(--ub-accent, #4a90d9);
}

.cal-close-btn {
  width: 28px;
  height: 28px;
  border: 1px solid var(--ub-divider, #e0e0e0);
  background: transparent;
  color: var(--ub-text-muted, #888);
  font-size: 16px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: var(--ub-btn-radius, 4px);
  transition: all 0.2s;
  flex-shrink: 0;
  padding: 0;
  line-height: 1;
}
.cal-close-btn:hover {
  background: rgba(196,30,58,0.1);
  border-color: #c41e3a;
  color: #c41e3a;
}

/* ═══════════════════════════════════════════════════ */
/*  星期标题行                                        */
/* ═══════════════════════════════════════════════════ */
.cal-weekdays {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  padding: 8px 4px 2px;
  font-size: 10px;
  color: var(--ub-text-muted, #888);
  letter-spacing: 1px;
}
.cal-weekdays span {
  text-align: center;
}

/* ═══════════════════════════════════════════════════ */
/*  日期网格                                          */
/* ═══════════════════════════════════════════════════ */
.cal-grid {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 2px;
  padding: 4px 6px 8px;
}

.cal-day {
  aspect-ratio: 1;
  border: 1px solid transparent;
  background: transparent;
  color: var(--ub-text, #111);
  font-size: 12px;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2px;
  padding: 2px;
  border-radius: var(--ub-btn-radius, 4px);
  transition: all 0.15s;
  position: relative;
  font-family: inherit;
  min-width: 0;
}
.cal-day:hover {
  background: var(--ub-hover-bg, rgba(0,0,0,0.06));
}

.cal-day.is-outside-month {
  color: var(--ub-text-muted, #bbb);
  opacity: 0.45;
}

.cal-day.is-today {
  border-color: var(--ub-accent, #4a90d9);
  font-weight: 700;
  color: var(--ub-accent, #4a90d9);
  background: color-mix(in srgb, var(--ub-accent, #4a90d9) 10%, transparent);
}

.cal-day.is-selected:not(.is-today) {
  border-color: var(--ub-accent, #4a90d9);
  background: color-mix(in srgb, var(--ub-accent, #4a90d9) 8%, transparent);
}

/* ═══════════════════════════════════════════════════ */
/*  事件指示点                                        */
/* ═══════════════════════════════════════════════════ */
.cal-dots {
  display: flex;
  gap: 2px;
  flex-wrap: wrap;
  justify-content: center;
  max-width: 100%;
}
.cal-dot {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  flex-shrink: 0;
}
.cal-dot.world { background: var(--ub-cal-world, #4a90d9); }
.cal-dot.major { background: var(--ub-cal-major, #e8a040); }
.cal-dot.character { background: var(--ub-cal-character, #e060a0); }
.cal-dot.memo { background: var(--ub-cal-memo, #50c878); }

.cal-memo-tag {
  font-size: 7px;
  color: var(--ub-cal-memo, #50c878);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  max-width: 100%;
  line-height: 1;
}

/* 人物生日蛋糕标注：格子左下角（经期/孕期族占右上/右下；独立成类——周期系统关闭时仍显示） */
.cal-birthday-mark {
  position: absolute;
  left: 7px;
  bottom: 2px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 13px;
  color: var(--ub-cal-birthday, #845ef7);
  pointer-events: none;
  user-select: none;
  z-index: 2;
}
.cal-birthday-mark .ub-ic {
  width: 13px;
  height: 13px;
}

/* ═══════════════════════════════════════════════════ */
/*  详情卡片                                          */
/* ═══════════════════════════════════════════════════ */
.cal-detail {
  border-top: 1px solid var(--ub-divider, #e0e0e0);
  padding: 10px 12px;
  max-height: 180px;
  overflow-y: auto;
  overflow-x: hidden;
  background: var(--ub-bg-card, #fafafa);
  border-radius: 0 0 var(--ub-popup-radius, 8px) var(--ub-popup-radius, 8px);
  overscroll-behavior: contain;
}

.cal-detail-empty {
  text-align: center;
  font-size: var(--ub-ui-font-12,12px);
  color: var(--ub-text-muted, #888);
  padding: 16px 0;
  letter-spacing: 1px;
}

.cal-detail-header {
  font-size: 12px;
  font-weight: 600;
  color: var(--ub-text, #111);
  margin-bottom: 6px;
  letter-spacing: 1px;
}

.cal-detail-weather {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: var(--ub-ui-font-11,11px);
  color: var(--ub-accent, #4a90d9);
  padding: 2px 8px;
  background: color-mix(in srgb, var(--ub-accent, #4a90d9) 8%, transparent);
  border-radius: 10px;
  margin-bottom: 8px;
}

.cal-detail-event {
  padding: 6px 8px;
  margin-bottom: 4px;
  border-radius: 4px;
  background: var(--ub-hover-bg, rgba(0,0,0,0.03));
  border-left: 3px solid transparent;
  font-size: var(--ub-ui-font-11,11px);
  line-height: 1.5;
}
.cal-detail-event:last-child { margin-bottom: 0; }

.cal-detail-event-type {
  display: inline-block;
  font-size: 9px;
  padding: 1px 5px;
  border-radius: 3px;
  letter-spacing: 0.5px;
  margin-right: 6px;
  vertical-align: middle;
}
.cal-detail-event-type.world {
  background: color-mix(in srgb, var(--ub-cal-world, #4a90d9) 12%, transparent);
  color: var(--ub-cal-world, #4a90d9);
}
.cal-detail-event-type.major {
  background: color-mix(in srgb, var(--ub-cal-major, #e8a040) 12%, transparent);
  color: var(--ub-cal-major, #e8a040);
}
.cal-detail-event-type.character {
  background: color-mix(in srgb, var(--ub-cal-character, #e060a0) 12%, transparent);
  color: var(--ub-cal-character, #e060a0);
}
.cal-detail-event-type.memo {
  background: color-mix(in srgb, var(--ub-cal-memo, #50c878) 12%, transparent);
  color: var(--ub-cal-memo, #50c878);
}
.cal-detail-event-type.cycle {
  background: color-mix(in srgb, var(--ub-cal-cycle, #c0392b) 12%, transparent);
  color: var(--ub-cal-cycle, #c0392b);
}
.cal-detail-event.cal-detail-cycle {
  border-left-color: var(--ub-cal-cycle, #c0392b);
}
.cal-detail-event-type.birthday {
  background: color-mix(in srgb, var(--ub-cal-birthday, #845ef7) 12%, transparent);
  color: var(--ub-cal-birthday, #845ef7);
}
.cal-detail-event.cal-detail-birthday {
  border-left-color: var(--ub-cal-birthday, #845ef7);
}
.cal-detail-event-type.pregnancy {
  background: color-mix(in srgb, var(--ub-cal-pregnancy, #5b9f7a) 15%, transparent);
  color: var(--ub-cal-pregnancy, #5b9f7a);
}
.cal-detail-event.cal-detail-pregnancy {
  border-left-color: var(--ub-cal-pregnancy, #5b9f7a);
}

.cal-detail-event-title {
  font-weight: 500;
  color: var(--ub-text, #111);
}

.cal-detail-event-desc {
  font-size: var(--ub-ui-font-10,10px);
  color: var(--ub-text-muted, #888);
  margin-top: 2px;
}

.cal-detail-event-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 3px;
  font-size: 9px;
  color: var(--ub-text-muted, #888);
}
.cal-detail-event-meta span {
  padding: 1px 4px;
  border-radius: 2px;
  background: var(--ub-hover-bg, rgba(0,0,0,0.04));
}

/* F77：事件 meta 图标芯片（emoji → ubIcon SVG） */
.cal-meta-chips {
  gap: 5px;
}
.cal-ev-chip {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 1px 7px;
  border-radius: 99px;
  font-size: 10px;
  background: var(--ub-hover-bg, rgba(0,0,0,0.04));
  color: var(--ub-text-muted, #888);
  border: 1px solid var(--ub-divider, rgba(128,128,128,0.2));
}
.cal-ev-chip .ub-ic {
  width: 11px;
  height: 11px;
  color: var(--ub-accent, #4a90a4);
  opacity: .85;
}
/* F77：周期/孕期描述 → 天数芯片（数字 tabular 加重；距分娩 ≤3 天转危险色） */
.cal-cyc-desc {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
  align-items: baseline;
}
.cal-cyc-chip {
  display: inline-flex;
  align-items: baseline;
  gap: 3px;
  padding: 2px 8px;
  border-radius: 6px;
  background: var(--ub-hover-bg, rgba(0,0,0,0.04));
  border: 1px solid var(--ub-divider, rgba(128,128,128,0.2));
  font-size: 11px;
  color: var(--ub-text-muted, #888);
}
.cal-cyc-chip b {
  font-size: 13px;
  color: var(--ub-accent, #4a90a4);
  font-variant-numeric: tabular-nums;
}
.cal-cyc-chip i {
  font-style: normal;
  font-size: 10px;
}
.cal-cyc-chip.plain b {
  color: var(--ub-text, #333);
}
.cal-cyc-chip.dim {
  color: var(--ub-text-muted, #888);
}
.cal-cyc-chip.due b {
  color: var(--ub-warning, #8A5B14);
}
.cal-cyc-chip.due.hot b {
  color: var(--ub-danger, #A13B34);
}
.cal-cyc-bar {
  display: inline-block;
  width: 44px;
  height: 4px;
  border-radius: 2px;
  background: var(--ub-divider, rgba(128,128,128,0.2));
  overflow: hidden;
  align-self: center;
}
.cal-cyc-bar i {
  display: block;
  height: 100%;
  border-radius: 2px;
  background: var(--ub-accent, #4a90a4);
}

/* 详情滚动条 */
.cal-detail::-webkit-scrollbar { width: 4px; }
.cal-detail::-webkit-scrollbar-track { background: transparent; }
.cal-detail::-webkit-scrollbar-thumb {
  background: var(--ub-scrollbar-thumb, #ccc);
  border-radius: 2px;
}
.cal-detail::-webkit-scrollbar-thumb:hover {
  background: var(--ub-scrollbar-thumb-hover, #aaa);
}
.cal-detail { scrollbar-width: thin; scrollbar-color: var(--ub-scrollbar-thumb, #ccc) transparent; }

/* ═══════════════════════════════════════════════════ */
/*  主题专属样式 — 古风                                */
/* ═══════════════════════════════════════════════════ */
.cal-theme-ancient {
  font-family: var(--ub-font-ui);
  letter-spacing: 1px;
}
.cal-theme-ancient .cal-header {
  background: linear-gradient(180deg, #f0e6d0, #f5edd6);
  border-bottom-width: 2px;
}
.cal-theme-ancient .cal-nav-btn,
.cal-theme-ancient .cal-newspaper-btn,
.cal-theme-ancient .cal-refresh-btn,
.cal-theme-ancient .cal-close-btn {
  border-radius: 2px;
  font-family: inherit;
}
.cal-theme-ancient .cal-month-label {
  font-family: var(--ub-font-reading);
  font-weight: 600;
  font-size: 16px;
  letter-spacing: 3px;
}
.cal-theme-ancient .cal-day.is-today {
  box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--ub-accent, #b5362e) 40%, transparent),
              0 0 12px color-mix(in srgb, var(--ub-accent, #b5362e) 15%, transparent);
}
.cal-theme-ancient .cal-detail {
  background: linear-gradient(180deg, #faf4e4 0%, #f5edd6 100%);
}
.cal-theme-ancient .cal-detail-event {
  border-left-color: var(--ub-divider, #c8b898);
}
.cal-theme-ancient .cal-day {
  border-radius: 2px;
}
/* 古风装饰：月标两侧印章纹 */
.cal-theme-ancient .cal-month-label::before,
.cal-theme-ancient .cal-month-label::after {
  content: '◆';
  font-size: 6px;
  color: var(--ub-accent, #b5362e);
  vertical-align: middle;
  opacity: 0.55;
  margin: 0 6px;
}
/* 古风装饰：today 格内角印章点 */
.cal-theme-ancient .cal-day.is-today::after {
  content: '';
  position: absolute;
  top: 3px;
  right: 3px;
  width: 5px;
  height: 5px;
  background: var(--ub-accent, #b5362e);
  opacity: 0.7;
}

/* ═══════════════════════════════════════════════════ */
/*  主题专属样式 — 瑟瑟                                */
/* ═══════════════════════════════════════════════════ */
.cal-theme-flirtatious {
  font-family: 'Noto Sans SC','Noto Sans CJK SC','Source Han Sans SC','PingFang SC','Microsoft YaHei','Heiti SC','WenQuanYi Micro Hei', sans-serif;
  letter-spacing: 0.5px;
}
.cal-theme-flirtatious .cal-header {
  background: linear-gradient(180deg, #f8f2ff, #f3e4f8);
  border-bottom-color: color-mix(in srgb, var(--ub-accent, #d060a0) 30%, transparent);
}
.cal-theme-flirtatious .cal-month-label {
  font-weight: 500;
  letter-spacing: 2px;
}
.cal-theme-flirtatious .cal-nav-btn,
.cal-theme-flirtatious .cal-newspaper-btn,
.cal-theme-flirtatious .cal-refresh-btn,
.cal-theme-flirtatious .cal-close-btn {
  border-radius: 8px;
}
.cal-theme-flirtatious .cal-day {
  border-radius: 10px;
}
.cal-theme-flirtatious .cal-day.is-today {
  box-shadow: 0 0 14px color-mix(in srgb, var(--ub-accent, #d060a0) 25%, transparent),
              inset 0 0 0 1.5px var(--ub-accent, #d060a0);
}
.cal-theme-flirtatious .cal-refresh-btn:hover {
  box-shadow: 0 0 8px color-mix(in srgb, var(--ub-accent, #d060a0) 20%, transparent);
}
/* 瑟瑟装饰：today 格霓虹呼吸光环 */
.cal-theme-flirtatious .cal-day.is-today {
  animation: cal-flirt-pulse 3s ease-in-out infinite;
}
@keyframes cal-flirt-pulse {
  0%, 100% { box-shadow: 0 0 14px color-mix(in srgb, var(--ub-accent, #d060a0) 25%, transparent), inset 0 0 0 1.5px var(--ub-accent, #d060a0); }
  50% { box-shadow: 0 0 20px color-mix(in srgb, var(--ub-accent, #d060a0) 35%, transparent), inset 0 0 0 1.5px var(--ub-accent, #d060a0); }
}
/* 瑟瑟装饰：detail 顶部渐隐装饰条 */
.cal-theme-flirtatious .cal-detail::before {
  content: '';
  display: block;
  height: 3px;
  margin: 0 12px 8px;
  border-radius: 2px;
  background: linear-gradient(90deg, transparent, var(--ub-accent, #d060a0), transparent);
  opacity: 0.3;
}

/* ═══════════════════════════════════════════════════ */
/*  主题专属样式 — 萦绕                                */
/* ═══════════════════════════════════════════════════ */
.cal-theme-minimal {
  font-family: 'Inter',system-ui,-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,'Helvetica Neue',Arial, 'Noto Serif SC','Noto Serif CJK SC','Source Han Serif SC','Songti SC','STSong','SimSun','NSimSun', sans-serif;
  letter-spacing: 0.3px;
}
.cal-theme-minimal .cal-header {
  background: transparent;
  border-bottom: 0.5px solid var(--ub-divider, #e0e0e0);
}
.cal-theme-minimal .cal-nav-btn,
.cal-theme-minimal .cal-newspaper-btn,
.cal-theme-minimal .cal-refresh-btn,
.cal-theme-minimal .cal-close-btn {
  border-radius: 1px;
  border-width: 0.5px;
}
.cal-theme-minimal .cal-month-label {
  font-weight: 400;
  letter-spacing: 4px;
  text-transform: uppercase;
  font-size: 11px;
}
.cal-theme-minimal .cal-day.is-today {
  box-shadow: inset 0 -2px 0 var(--ub-accent, #111);
  border-color: transparent;
  font-weight: 600;
}
.cal-theme-minimal .cal-detail {
  background: transparent;
}
.cal-theme-minimal .cal-detail-event {
  border-left-width: 1.5px;
}
/* 萦绕装饰：月标两侧细线 */
.cal-theme-minimal .cal-month-label::before,
.cal-theme-minimal .cal-month-label::after {
  content: '';
  display: inline-block;
  width: 18px;
  height: 0.5px;
  background: var(--ub-divider, #e0e0e0);
  vertical-align: middle;
  margin: 0 8px;
}

/* ═══════════════════════════════════════════════════ */
/*  主题专属样式 — 甜恋糖果                            */
/* ═══════════════════════════════════════════════════ */
.cal-theme-sweet {
  font-family: 'Noto Sans SC','Noto Sans CJK SC','Source Han Sans SC','PingFang SC','Microsoft YaHei','Heiti SC','WenQuanYi Micro Hei', 'ZCOOL XiaoWei','Kaiti SC','STKaiti','KaiTi','楷体', sans-serif;
}
.cal-theme-sweet .cal-header {
  background: linear-gradient(135deg, #fff0f5, #ffe4ec, #f0e6ff);
  border-bottom-style: dashed;
}
.cal-theme-sweet .cal-month-label {
  font-weight: 700;
  letter-spacing: 2px;
  font-size: 15px;
}
.cal-theme-sweet .cal-nav-btn,
.cal-theme-sweet .cal-newspaper-btn,
.cal-theme-sweet .cal-refresh-btn,
.cal-theme-sweet .cal-close-btn,
.cal-theme-sweet .cal-day {
  border-radius: var(--sweet-radius-lg, 12px);
}
.cal-theme-sweet .cal-day.is-today {
  background: linear-gradient(135deg, color-mix(in srgb, var(--ub-accent, #ff8fab) 15%, transparent),
                                     color-mix(in srgb, var(--ub-cal-character, #c9a0d0) 10%, transparent));
  box-shadow: 0 2px 10px color-mix(in srgb, var(--ub-accent, #ff8fab) 20%, transparent);
  border-color: var(--ub-accent, #ff8fab);
  animation: cal-sweet-shimmer 4s ease-in-out infinite;
}
@keyframes cal-sweet-shimmer {
  0%, 100% { box-shadow: 0 2px 10px color-mix(in srgb, var(--ub-accent, #ff8fab) 20%, transparent); }
  50% { box-shadow: 0 2px 16px color-mix(in srgb, var(--ub-accent, #ff8fab) 35%, transparent); }
}
.cal-theme-sweet .cal-dot {
  border-radius: 3px;
}
/* 甜恋装饰：月标两侧星芒 */
.cal-theme-sweet .cal-month-label::before,
.cal-theme-sweet .cal-month-label::after {
  content: '✧';
  font-size: 8px;
  color: var(--ub-accent, #ff8fab);
  vertical-align: middle;
  opacity: 0.5;
  margin: 0 8px;
}
/* 甜恋装饰：detail 顶部柔光带 */
.cal-theme-sweet .cal-detail {
  border-top: 2px dashed color-mix(in srgb, var(--ub-accent, #ff8fab) 25%, transparent);
}

/* ═══════════════════════════════════════════════════ */
/*  主题专属样式 — 云海仙踪                            */
/* ═══════════════════════════════════════════════════ */
.cal-theme-xianxia {
  font-family: var(--ub-font-ui);
  letter-spacing: 1px;
}
.cal-theme-xianxia .cal-header {
  background: linear-gradient(180deg, #e8f4f0, #dcece4);
  border-bottom: 1px solid color-mix(in srgb, var(--ub-accent, #4a90a4) 25%, transparent);
}
.cal-theme-xianxia .cal-month-label {
  font-family: var(--ub-font-reading);
  font-weight: 600;
  letter-spacing: 3px;
  color: var(--ub-accent, #4a90a4);
}
.cal-theme-xianxia .cal-nav-btn,
.cal-theme-xianxia .cal-newspaper-btn,
.cal-theme-xianxia .cal-refresh-btn,
.cal-theme-xianxia .cal-close-btn {
  border-radius: 10px;
  border-color: color-mix(in srgb, var(--ub-accent, #4a90a4) 20%, transparent);
}
.cal-theme-xianxia .cal-nav-btn:hover:not(:disabled),
.cal-theme-xianxia .cal-refresh-btn:hover {
  box-shadow: 0 0 10px color-mix(in srgb, var(--ub-accent, #4a90a4) 18%, transparent);
}
.cal-theme-xianxia .cal-day.is-today {
  box-shadow: 0 0 18px color-mix(in srgb, var(--ub-accent, #4a90a4) 22%, transparent),
              0 0 0 1.5px color-mix(in srgb, var(--ub-accent, #4a90a4) 50%, transparent);
  border-radius: 8px;
}
.cal-theme-xianxia .cal-detail-event {
  border-left-color: color-mix(in srgb, var(--ub-accent, #4a90a4) 30%, transparent);
}
/* 云海装饰：月标两侧云纹 */
.cal-theme-xianxia .cal-month-label::before,
.cal-theme-xianxia .cal-month-label::after {
  content: '☁';
  font-size: 10px;
  color: var(--ub-accent, #4a90a4);
  vertical-align: middle;
  opacity: 0.4;
  margin: 0 8px;
}
/* 云海装饰：today 外层光晕扩散 */
.cal-theme-xianxia .cal-day.is-today::before {
  content: '';
  position: absolute;
  inset: -4px;
  border-radius: 12px;
  background: radial-gradient(circle, color-mix(in srgb, var(--ub-accent, #4a90a4) 10%, transparent) 0%, transparent 70%);
  pointer-events: none;
  z-index: -1;
}

/* ═══════════════════════════════════════════════════ */
/*  文字/分隔色变量桥接（全主题）                      */
/*  calendar-popup 用 --ub-text / --ub-divider / --ub-accent / --ub-hover-bg，
    但五风格仅定义了 --ub-text-muted / --ub-bg-card / --ub-popup-bg，未定义这四项，
    导致深色模式下回退到浅色硬编码默认值（#111 等）而完全看不清。
    这里按各主题已有变量做桥接，浅色与暗色都补齐。
    ★ 本层桥接只覆盖 .cal-theme-* 子树（弹窗 + 自带主题类的编辑弹窗）；
      挂在 #panelOverlay 直下、够不到 .cal-theme-* 的兄弟弹窗（长按额外要求弹窗）
      由各主题文件里同名同值的主题级变量兜底（浅/深别名块各一套），此处不再重复定义。 */
/* 古风 */
.cal-theme-ancient{--ub-text:var(--text,#2c1810);--ub-divider:var(--divider,#c8b898);--ub-accent:var(--accent,#b5362e);--ub-hover-bg:var(--ink-light,rgba(44,24,16,0.06))}
/* 瑟瑟 */
.cal-theme-flirtatious{--ub-text:var(--text,#3a2a4a);--ub-divider:var(--divider,#ecdce8);--ub-accent:var(--accent,#d060a0);--ub-hover-bg:var(--lust-bg,rgba(144,80,192,0.06))}
/* 萦绕 */
.cal-theme-minimal{--ub-text:var(--text-color,#111111);--ub-divider:var(--border-color,#e0e0e0);--ub-accent:var(--text-color,#111111);--ub-hover-bg:rgba(0,0,0,0.04)}
/* 甜恋 */
.cal-theme-sweet{--ub-text:var(--sweet-text,#5c3d4a);--ub-divider:var(--sweet-border,#f0d8e0);--ub-accent:var(--sweet-pink,#ff8fab);--ub-hover-bg:var(--sweet-pink-light,rgba(255,143,171,0.08))}
/* 云海 */
.cal-theme-xianxia{--ub-text:var(--text,#2c4a3e);--ub-divider:var(--divider,rgba(70,90,75,0.35));--ub-accent:var(--jade,#8ab8a0);--ub-hover-bg:rgba(90,144,120,0.06)}

/* ═══════════════════════════════════════════════════ */
/*  深色模式适配（全主题）                             */
/* ═══════════════════════════════════════════════════ */

/* 深色：经期事件色 #c0392b 在深色底约 3:1（临界），提亮；其余事件色已足够 */
.panel-overlay.dark,body[data-ub-dark="1"].dark-mode{--ub-cal-cycle:#e85040}
/* 古风暗色 */
.dark .cal-theme-ancient{--ub-text:var(--text,#e8dcc8);--ub-divider:var(--divider,#3a3228);--ub-accent:var(--accent,#d4564e);--ub-hover-bg:rgba(255,255,255,0.05)}
.dark .cal-theme-ancient .cal-header {
  background: linear-gradient(180deg, #1e1810, #1a1612);
}
.dark .cal-theme-ancient .cal-detail {
  background: linear-gradient(180deg, #1a1612 0%, #14100c 100%);
}

/* 瑟瑟暗色 */
.dark .cal-theme-flirtatious{--ub-text:var(--text,#e8e8ea);--ub-divider:var(--divider,#38383a);--ub-accent:var(--accent,#ff89b3);--ub-hover-bg:rgba(255,255,255,0.05)}
.dark .cal-theme-flirtatious .cal-header {
  background: linear-gradient(180deg, #2c2c2e, #242426);
}

/* 甜恋暗色 */
.dark .cal-theme-sweet{--ub-text:var(--sweet-text,#e8d8e0);--ub-divider:var(--sweet-border,rgba(255,143,171,0.2));--ub-accent:var(--sweet-pink,#ff8fab);--ub-hover-bg:rgba(255,255,255,0.05)}
.dark .cal-theme-sweet .cal-header {
  background: linear-gradient(135deg, #2a1a24, #1e1420, #1a1a2a);
}

/* 萦绕暗色 */
.dark .cal-theme-minimal{--ub-text:var(--text-color,#f0f0f0);--ub-divider:var(--border-color,#333333);--ub-accent:var(--text-color,#f0f0f0);--ub-hover-bg:rgba(255,255,255,0.06)}

/* 云海暗色 */
.dark .cal-theme-xianxia{--ub-text:var(--text,#e4ece0);--ub-divider:var(--divider,rgba(70,90,75,0.35));--ub-accent:var(--jade,#68b090);--ub-hover-bg:rgba(255,255,255,0.05)}
.dark .cal-theme-xianxia .cal-header {
  background: linear-gradient(180deg, #0a1a18, #0d1e1c);
}

/* 全局暗色覆盖（用变量回退处理） */
.dark .calendar-popup .cal-detail-event {
  background: var(--ub-hover-bg, rgba(255,255,255,0.04));
}

/* 天气图标容器（在状态栏中显示） */

/* 深空舰桥：历法与事件遥测 */
.calendar-popup.cal-theme-bridge.bridge-module-calendar{
  --ub-text:var(--bridge-text,#16222c);--ub-text-muted:var(--bridge-text-muted,#62757c);
  --ub-divider:var(--bridge-line,#91a5ad);--ub-accent:var(--bridge-signal,#0a7189);
  --ub-hover-bg:var(--bridge-panel-alt,#dde8eb);
  width:min(94%,820px);max-width:820px;border-radius:0;
  background:var(--bridge-panel,#eef3f5);border:1px solid var(--bridge-line-strong,#23758a);
  box-shadow:0 0 0 3px var(--bridge-panel,#eef3f5),0 0 0 4px var(--bridge-line,#91a5ad),0 16px 38px rgba(5,20,27,.24);
  font-family:var(--bridge-font-ui,'Microsoft YaHei','PingFang SC',sans-serif);
}
.cal-theme-bridge .cal-header{background:linear-gradient(90deg,var(--bridge-panel-alt,#dde8eb),var(--bridge-panel,#eef3f5));border-bottom:1px solid var(--bridge-line-strong,#23758a);}
.cal-theme-bridge .cal-header::after{content:'CHRONOLOGY / EVENT TELEMETRY';font:9px/1 var(--bridge-font-data,'Consolas',monospace);letter-spacing:1.2px;color:var(--bridge-text-muted,#62757c);position:absolute;left:50%;bottom:4px;transform:translateX(-50%);}
.cal-theme-bridge .cal-month-label{font-family:var(--bridge-font-data,'Consolas',monospace);letter-spacing:1.5px;}
.cal-theme-bridge .cal-nav-btn,.cal-theme-bridge .cal-newspaper-btn,.cal-theme-bridge .cal-refresh-btn,.cal-theme-bridge .cal-close-btn{min-width:34px;min-height:34px;border-radius:0;border:1px solid var(--bridge-line,#91a5ad);background:transparent;color:var(--bridge-text,#16222c);}
.cal-theme-bridge .cal-weekdays{background:var(--bridge-screen,#152b32);color:var(--bridge-screen-text,#8eeaff);font:10px/1 var(--bridge-font-data,'Consolas',monospace);letter-spacing:1px;}
.cal-theme-bridge .cal-grid{gap:1px;background:var(--bridge-line,#91a5ad);border:1px solid var(--bridge-line,#91a5ad);}
.cal-theme-bridge .cal-day{border-radius:0;border:0;background:var(--bridge-panel,#eef3f5);font-family:var(--bridge-font-data,'Consolas',monospace);aspect-ratio:1.6;}
.cal-theme-bridge .cal-day:hover{background:var(--bridge-panel-alt,#dde8eb);}
.cal-theme-bridge .cal-day.is-today{box-shadow:inset 0 0 0 2px var(--bridge-signal,#0a7189);}
.cal-theme-bridge .cal-day.is-selected{background:var(--bridge-signal,#0a7189);color:var(--bridge-signal-contrast,#fff);}
.cal-theme-bridge .cal-detail{background:var(--bridge-panel-inset,#d5e1e5);border-top:1px solid var(--bridge-line-strong,#23758a);}
.cal-theme-bridge .cal-detail-event{border-radius:0;border-left:3px solid var(--bridge-signal,#0a7189);background:var(--bridge-panel,#eef3f5);}
.cal-theme-bridge .cal-detail-event-type{border-radius:0;font-family:var(--bridge-font-data,'Consolas',monospace);}
@media(max-width:599px){.calendar-popup.cal-theme-bridge.bridge-module-calendar{width:100%;height:calc(100vh - var(--ub-ol-pad-total,80px));height:calc(100dvh - var(--ub-ol-pad-total,80px));max-width:none;max-height:none;border-left:0;border-right:0}.cal-theme-bridge .cal-header::after{display:none}.cal-theme-bridge .cal-detail{overflow-y:auto}}

/* ═══════════════════════════════════════════════════ */
/*  主题专属样式 — 灵动玻璃（iOS，token 已由主题根接管，此处仅装饰） */
/* ═══════════════════════════════════════════════════ */
.cal-theme-ios{
  font-family:var(--ios-font,-apple-system,BlinkMacSystemFont,'PingFang SC','Microsoft YaHei UI',sans-serif);
  letter-spacing:0;
  --ub-text:var(--ios-label,#1c1c1e);--ub-text-muted:var(--ios-label-2,rgba(60,60,67,.62));
  --ub-divider:var(--ios-sep,rgba(60,60,67,.12));--ub-accent:var(--ios-accent,#007aff);
  --ub-hover-bg:var(--ios-fill,rgba(120,120,128,.1));
}
.cal-theme-ios .cal-header{background:transparent;border-bottom:1px solid var(--ios-sep,rgba(60,60,67,.12));}
.cal-theme-ios .cal-month-label{font-weight:700;letter-spacing:-.2px;font-size:16px;}
.cal-theme-ios .cal-nav-btn,.cal-theme-ios .cal-newspaper-btn,.cal-theme-ios .cal-refresh-btn,.cal-theme-ios .cal-close-btn{
  min-width:32px;min-height:32px;border:none;border-radius:999px;
  background:var(--ios-fill,rgba(120,120,128,.1));color:var(--ios-label,#1c1c1e);
  font-weight:600;transition:transform .15s var(--ios-ease-spring,cubic-bezier(.32,1.18,.35,1)),background .15s;
}
.cal-theme-ios .cal-nav-btn:hover,.cal-theme-ios .cal-refresh-btn:hover,.cal-theme-ios .cal-close-btn:hover{background:var(--ios-fill-2,rgba(120,120,128,.16));}
.cal-theme-ios .cal-nav-btn:active,.cal-theme-ios .cal-refresh-btn:active,.cal-theme-ios .cal-close-btn:active{transform:scale(.9);}
.cal-theme-ios .cal-day{border-radius:999px;border:none;transition:background .15s,transform .15s var(--ios-ease-spring,cubic-bezier(.32,1.18,.35,1));}
.cal-theme-ios .cal-day:hover{background:var(--ios-fill,rgba(120,120,128,.1));}
.cal-theme-ios .cal-day.is-today{background:var(--ios-accent,#007aff);color:#fff;font-weight:600;box-shadow:none;border-color:transparent;}
.cal-theme-ios .cal-day.is-selected{box-shadow:0 0 0 2px var(--ios-accent,#007aff);}
.cal-theme-ios .cal-detail{background:var(--ios-fill,rgba(120,120,128,.08));border-top:1px solid var(--ios-sep,rgba(60,60,67,.12));}
.cal-theme-ios .cal-detail-event{border-radius:12px;border-left:3px solid var(--ios-accent,#007aff);background:var(--ios-surface-solid,#fff);}
.cal-theme-ios .cal-detail-event-type{border-radius:999px;}
.dark .cal-theme-ios{
  --ub-text:var(--ios-label,#fff);--ub-text-muted:var(--ios-label-2,rgba(235,235,245,.62));
  --ub-divider:var(--ios-sep,rgba(235,235,245,.12));--ub-accent:var(--ios-accent,#0a84ff);
  --ub-hover-bg:var(--ios-fill,rgba(120,120,128,.24));
}
.dark .cal-theme-ios .cal-detail-event{background:var(--ios-surface-solid,#1c1c1e);}

/* 按钮动画 */

/* ═══════════════════════════════════════════════════ */
/*  事件编辑入口（详情卡片内）                          */
/* ═══════════════════════════════════════════════════ */
.cal-detail-event-title { display: flex; align-items: center; gap: 4px; }
.cal-detail-event-title-text { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.cal-ev-actions { display: inline-flex; gap: 4px; flex-shrink: 0; margin-left: auto; }
.cal-ev-edit, .cal-ev-del {
  width: 20px; height: 20px; padding: 0; border: 1px solid var(--ub-divider, #e0e0e0);
  background: var(--ub-popup-bg, #fff); color: var(--ub-text, #111);
  border-radius: var(--ub-btn-radius, 4px); font-size: 10px; cursor: pointer;
  display: flex; align-items: center; justify-content: center; line-height: 1; transition: all 0.15s;
}
.cal-ev-edit:hover, .cal-ev-del:hover { border-color: var(--ub-accent, #4a90d9); color: var(--ub-accent, #4a90d9); }
.cal-ev-del.is-confirming {
  background: var(--ub-accent, #b5362e); color: #fff; border-color: var(--ub-accent, #b5362e);
  font-size: 9px; letter-spacing: 0.5px;
}
.cal-add-btn {
  width: 100%; margin-top: 6px; padding: 5px 0;
  border: 1px dashed color-mix(in srgb, var(--ub-accent, #4a90d9) 50%, var(--ub-divider, #e0e0e0));
  background: transparent; color: var(--ub-accent, #4a90d9);
  border-radius: var(--ub-btn-radius, 4px); font-size: 10px; cursor: pointer;
  letter-spacing: 1px; font-family: inherit;
}
.cal-add-btn:hover { background: color-mix(in srgb, var(--ub-accent, #4a90d9) 6%, transparent); }
.cal-chronicle-btn{width:100%;margin-top:6px;padding:6px 8px;border:1px solid color-mix(in srgb,var(--ub-accent,#4a90d9) 50%,var(--ub-divider,#e0e0e0));border-radius:var(--ub-btn-radius,4px);background:color-mix(in srgb,var(--ub-accent,#4a90d9) 8%,transparent);color:var(--ub-accent,#4a90d9);font:inherit;font-size:10px;letter-spacing:.5px;cursor:pointer}.cal-chronicle-btn:hover{background:color-mix(in srgb,var(--ub-accent,#4a90d9) 15%,transparent)}

/* ═══════════════════════════════════════════════════ */
/*  事件编辑模态弹层                                    */
/* ═══════════════════════════════════════════════════ */
.cal-edit-modal {
  position: absolute; inset: 0; z-index: 10;
  display: flex; align-items: center; justify-content: center;
  padding: 16px; box-sizing: border-box;
  background: rgba(0,0,0,0.35);
  backdrop-filter: blur(2px);
  -webkit-backdrop-filter: blur(2px);
}
.cal-edit-modal-card {
  width: 100%; max-width: 360px; max-height: 80vh; max-height: 80dvh;
  display: flex; flex-direction: column; overflow: hidden;
  background: var(--ub-popup-bg, #fff); color: var(--ub-text, #111);
  border: 1px solid var(--ub-divider, #e0e0e0);
  border-radius: var(--ub-popup-radius, 8px);
  box-shadow: 0 12px 40px rgba(0,0,0,0.28);
  font-family: inherit; letter-spacing: inherit;
}
.cal-edit-modal-title {
  display: flex; align-items: center; justify-content: space-between;
  padding: 12px 14px; font-size: 13px; font-weight: 600; letter-spacing: 1px;
  border-bottom: 1px solid var(--ub-divider, #e0e0e0);
  background: var(--ub-bg-card, #fafafa); flex-shrink: 0;
}
.cal-edit-modal-x {
  width: 24px; height: 24px; border: 1px solid var(--ub-divider, #e0e0e0);
  background: transparent; color: var(--ub-text-muted, #888); font-size: 15px;
  border-radius: var(--ub-btn-radius, 4px); cursor: pointer; display: flex; align-items: center; justify-content: center;
}
.cal-edit-modal-x:hover { color: var(--ub-accent, #4a90d9); border-color: var(--ub-accent, #4a90d9); }
.cal-edit-form {
  padding: 12px 14px; overflow-y: auto; overscroll-behavior: contain; flex: 1;
}
.cal-edit-form::-webkit-scrollbar { width: 4px; }
.cal-edit-form::-webkit-scrollbar-thumb { background: var(--ub-scrollbar-thumb, #ccc); border-radius: 2px; }
.cal-edit-row { margin-bottom: 8px; }
.cal-edit-row.is-hidden { display: none; }
.cal-edit-row label { display: block; font-size: 9px; color: var(--ub-text-muted, #888); letter-spacing: 1px; margin-bottom: 3px; }
.cal-edit-row input, .cal-edit-row textarea {
  width: 100%; box-sizing: border-box; border: 1px solid var(--ub-divider, #e0e0e0);
  background: var(--ub-popup-bg, #fff); color: var(--ub-text, #111);
  border-radius: var(--ub-btn-radius, 4px); padding: 6px 8px; font-size: var(--ub-ui-font-11,11px);
  font-family: inherit; letter-spacing: 0.5px;
}
.cal-edit-row textarea { resize: vertical; min-height: 38px; }
.cal-edit-row input:focus, .cal-edit-row textarea:focus { outline: none; border-color: var(--ub-accent, #4a90d9); }
.cal-edit-type-row { display: flex; gap: 6px; }
.cal-edit-type-btn {
  flex: 1; padding: 6px 0; border: 1px solid var(--ub-divider, #e0e0e0);
  background: var(--ub-popup-bg, #fff); color: var(--ub-text, #111);
  border-radius: var(--ub-btn-radius, 4px); font-size: 11px; cursor: pointer;
  font-family: inherit; letter-spacing: 1px; transition: all 0.15s;
}
.cal-edit-type-btn:hover { border-color: var(--ub-accent, #4a90d9); }
.cal-edit-type-btn.active {
  border-color: var(--ub-accent, #4a90d9); color: var(--ub-accent, #4a90d9);
  background: color-mix(in srgb, var(--ub-accent, #4a90d9) 8%, transparent);
}
.cal-edit-actions {
  display: flex; align-items: center; gap: 8px; padding: 10px 14px;
  border-top: 1px solid var(--ub-divider, #e0e0e0); flex-shrink: 0;
}
.cal-edit-btn {
  padding: 6px 16px; border: 1px solid var(--ub-divider, #e0e0e0);
  background: var(--ub-popup-bg, #fff); color: var(--ub-text, #111);
  border-radius: var(--ub-btn-radius, 4px); font-size: 11px; cursor: pointer;
  font-family: inherit; letter-spacing: 1px; transition: all 0.15s;
}
.cal-edit-btn:hover { border-color: var(--ub-accent, #4a90d9); color: var(--ub-accent, #4a90d9); }
.cal-edit-btn-primary {
  background: var(--ub-accent, #4a90d9); color: #fff; border-color: var(--ub-accent, #4a90d9);
}
.cal-edit-btn-primary:hover { filter: brightness(1.08); color: #fff; }
.cal-edit-btn-danger {
  color: var(--ub-accent, #b5362e); border-color: color-mix(in srgb, var(--ub-accent, #b5362e) 45%, var(--ub-divider, #e0e0e0));
}
.cal-edit-btn-danger:hover { background: var(--ub-accent, #b5362e); color: #fff; }

/* 深色模式：模态遮罩略加深 */
.dark .cal-edit-modal, .cal-edit-modal.dark { background: rgba(0,0,0,0.5); }

/* ═══════════════════════════════════════════════════ */
/*  长按刷新：额外提示词弹窗                            */
/*  （.calendar-popup 的兄弟节点，挂在 #panelOverlay 直下  */
/*    见 renderers/calendar-popup.ts 的 insertAdjacentHTML  */
/*    → 主题变量靠各主题文件的主题级 --ub-text/--ub-divider/  */
/*      --ub-accent/--ub-hover-bg，不靠 .cal-theme-* 桥接） */
/* ═══════════════════════════════════════════════════ */
.cal-extra-overlay {
  position: absolute; inset: 0; z-index: 20;
  display: flex; align-items: center; justify-content: center;
  background: rgba(0,0,0,0.45);
  padding: 16px; box-sizing: border-box;
}
.cal-extra-overlay.dark { background: rgba(0,0,0,0.6); }
.cal-extra-modal {
  width: 100%; max-width: 360px;
  background: var(--ub-popup-bg, #fff);
  color: var(--ub-text, #111);
  border: var(--ub-popup-border, 1px solid var(--ub-divider, #e0e0e0));
  border-radius: var(--ub-popup-radius, 8px);
  box-shadow: var(--ub-popup-shadow, 0 8px 32px rgba(0,0,0,0.2));
  overflow: hidden; font-family: inherit;
}
.cal-extra-title {
  padding: 10px 14px; font-size: 13px; font-weight: 600; letter-spacing: 1px;
  border-bottom: 1px solid var(--ub-divider, #e0e0e0);
}
.cal-extra-field { padding: 12px 14px; }
.cal-extra-label {
  display: block; font-size: var(--ub-ui-font-11,11px); opacity: 0.85; margin-bottom: 8px;
  line-height: 1.6;
}
.cal-extra-label b { color: var(--ub-accent, #b5362e); }
.cal-extra-textarea {
  width: 100%; min-height: 110px; resize: vertical; line-height: 1.6;
  padding: 8px 10px; box-sizing: border-box; font-size: var(--ub-ui-font-12,12px); font-family: inherit;
  background: var(--ub-popup-bg, #fff);
  color: var(--ub-text, #111);
  border: 1px solid var(--ub-divider, #e0e0e0);
  border-radius: var(--ub-btn-radius, 4px);
  outline: none; transition: border-color 0.15s;
}
.cal-extra-textarea:focus { border-color: var(--ub-accent, #4a90d9); }
.cal-extra-actions {
  display: flex; align-items: center; justify-content: flex-end; gap: 8px;
  padding: 10px 14px; border-top: 1px solid var(--ub-divider, #e0e0e0);
}

/* ═══════════════════════════════════════════════════ */
/*  PC 分栏布局（A4 左右分栏，≥768px）                  */
/* ═══════════════════════════════════════════════════ */
@media (min-width: 768px) {
  .calendar-popup {
    width: min(94%, 820px) !important;
    max-width: 820px !important;
    max-height: 86vh;
    max-height: 86dvh;
  }
  .calendar-popup[data-cal-layout="split"] {
    display: flex;
    flex-direction: column;
  }
  .cal-split {
    display: flex;
    flex: 1;
    min-height: 0;
  }
  .cal-col-cal {
    flex: 1 1 50%;
    min-width: 0;
    display: flex;
    flex-direction: column;
    border-right: 1px solid var(--ub-divider, #e0e0e0);
  }
  .cal-col-cal .cal-weekdays {
    flex-shrink: 0;
  }
  .cal-grid-wrap {
    flex: 1;
    min-height: 0;
    display: flex;
    flex-direction: column;
    justify-content: center;
    padding-bottom: 8px;
  }
  .calendar-popup[data-cal-layout="split"] .cal-grid {
    grid-auto-rows: auto;
  }
  .calendar-popup[data-cal-layout="split"] .cal-day {
    aspect-ratio: 1.05;
  }
  .cal-col-ev {
    flex: 1 1 50%;
    min-width: 0;
    display: flex;
    flex-direction: column;
  }
  .calendar-popup[data-cal-layout="split"] .cal-col-ev .cal-detail {
    max-height: none;
    flex: 1;
    min-height: 0;
    border-top: none;
    border-left: 1px solid var(--ub-divider, #e0e0e0);
    border-radius: 0;
  }
}

/* ═══ 多世界观节假日日程样式（令牌驱动，浅/深色自动适配） ═══ */
.cal-holiday-btn {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  padding: 4px 9px;
  border-radius: 6px;
  border: 1px solid var(--ub-divider, rgba(128,128,128,0.35));
  background: transparent;
  color: var(--ub-text, inherit);
  font-size: 11.5px;
  cursor: pointer;
  white-space: nowrap;
}
.cal-holiday-btn:hover {
  border-color: var(--ub-accent, #d97706);
  color: var(--ub-accent, #d97706);
}
.cal-holiday-tag {
  display: block;
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 9px;
  line-height: 1.25;
  padding: 0 3px;
  margin-top: 1px;
  border-radius: 3px;
  background: color-mix(in srgb, #e86f51 20%, transparent);
  color: #e86f51;
  font-weight: 600;
}
.cal-detail-holiday {
  border-left: 3px solid #e86f51 !important;
}
.cal-detail-event-type.holiday {
  background: color-mix(in srgb, #e86f51 22%, transparent);
  color: #e86f51;
}
.cal-holiday-card {
  width: min(560px, 94vw);
  max-height: 82vh;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.cal-holiday-bar {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
  justify-content: space-between;
}
.cal-holiday-preset-label {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: var(--ub-text, inherit);
}
.cal-holiday-preset-label select {
  padding: 4px 22px 4px 8px;
  border-radius: 6px;
  border: 1px solid var(--ub-divider, rgba(128,128,128,0.35));
  background: var(--ub-popup-bg, transparent);
  color: var(--ub-text, inherit);
  font-size: 12px;
}
.cal-holiday-list {
  flex: 1 1 auto;
  min-height: 80px;
  max-height: 290px;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding-right: 2px;
}
.cal-holiday-empty {
  padding: 16px 10px;
  text-align: center;
  font-size: 12px;
  opacity: 0.72;
  color: var(--ub-text, inherit);
}
.cal-holiday-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 7px 9px;
  border-radius: 6px;
  border: 1px solid var(--ub-divider, rgba(128,128,128,0.28));
  background: var(--ub-hover-bg, rgba(128,128,128,0.06));
}
.cal-holiday-item-main {
  flex: 1;
  min-width: 0;
}
.cal-holiday-item-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  font-size: 12.5px;
  color: var(--ub-text, inherit);
}
.cal-holiday-date {
  font-size: 11px;
  font-weight: 700;
  padding: 1px 6px;
  border-radius: 4px;
  background: color-mix(in srgb, #e86f51 20%, transparent);
  color: #e86f51;
}
.cal-holiday-meta {
  font-size: 11px;
  opacity: 0.7;
}
.cal-holiday-vibe {
  font-size: 11.5px;
  opacity: 0.82;
  margin-top: 2px;
  color: var(--ub-text, inherit);
}
.cal-holiday-del {
  flex-shrink: 0;
  padding: 4px 6px;
  border-radius: 5px;
  border: 1px solid transparent;
  background: transparent;
  color: var(--ub-text, inherit);
  opacity: 0.7;
  cursor: pointer;
}
.cal-holiday-del:hover {
  opacity: 1;
  color: #e05252;
}
.cal-holiday-form {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding-top: 8px;
  border-top: 1px solid var(--ub-divider, rgba(128,128,128,0.28));
}
.cal-holiday-form-row {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  align-items: center;
}
.cal-holiday-form input[type="text"],
.cal-holiday-form input[type="number"] {
  padding: 4px 8px;
  border-radius: 5px;
  border: 1px solid var(--ub-divider, rgba(128,128,128,0.35));
  background: var(--ub-popup-bg, transparent);
  color: var(--ub-text, inherit);
  font-size: 12px;
  box-sizing: border-box;
  height: 28px;
}
.cal-holiday-form input[name="name"] { flex: 1; min-width: 120px; }
.cal-holiday-form input[type="number"] { width: 54px; }
.cal-holiday-sep { font-size: 11.5px; opacity: 0.75; color: var(--ub-text, inherit); }
.cal-holiday-rec {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 11.5px;
  color: var(--ub-text, inherit);
  white-space: nowrap;
}
`;function I(a){da(a),a.innerHTML=""}function _a(a){try{if(B()==="tavern"){P(a,x().style==="minimal");return}let t=x().darkTheme;a.classList.toggle("dark",t),x().style==="minimal"&&(document.body.classList.toggle("dark-mode",t),t?document.body.setAttribute("data-ub-dark","1"):document.body.removeAttribute("data-ub-dark"))}catch{}}function Ma(a,t,n=0){let r=a,o=r._calEventMap?.get(t)||[],l=r._calWeatherMap?.get(t)||"",c=r._calBirthdayMarksMap?.get(t)||[],s=r._calHolidayMarksMap?.get(t)||[],d=a.querySelector(".cal-detail");d&&(d.innerHTML=D(t,o,l,r._calStyle,n,c,s))}async function Ea(a,t){let n=a,r=(n._calChronicleToken||0)+1;if(n._calChronicleToken=r,!t)return;let o=await va(t,ga([],[]));o!==null&&(n._calChronicleToken!==r||n._calSelectedKey!==t||Ma(a,t,o))}async function le(a){if(!x().calendarEnabled){y()?.info("日历功能未启用，请在设置中开启","日历提示");return}N("statusbar-calendar-style",ya);let n=document.getElementById("panelOverlay");if(!n)return;let r=aa(),o=r?R(r):null;if(!o){y()?.info("游戏日期尚未建立：让 AI 填写「当前时间」后再打开日历","日历提示");return}let l=o.year,c=o.month;await h(n,l,c,r,r,a),_a(n),ba(),n.classList.add("show"),Sa(n)}function Sa(a){a.onclick=async function(t){let n=t.target;if(t.target===a){sa()||I(a);return}if(n.id==="panelClose"||n.closest("#panelClose")){I(a);return}let r=n.closest("[data-cal-action]");if(r){let e=r.dataset.calAction,i=a;e==="prev-month"?(i._calMonth--,i._calMonth<1&&(i._calMonth=12,i._calYear--)):e==="next-month"?(i._calMonth++,i._calMonth>12&&(i._calMonth=1,i._calYear++)):e==="refresh"&&await j(r),await h(a,i._calYear,i._calMonth,i._calTodayKey,i._calSelectedKey,i._calStyle);return}let o=n.closest("[data-cal-key]");if(o){let e=o.dataset.calKey,i=a;i._calSelectedKey=e,Oa(a,e),Ma(a,e),Ea(a,e);return}let l=n.closest("[data-cal-chronicle-date]");if(l){let e=l.dataset.calChronicleDate;e&&(I(a),ha(a._calStyle,{dateKey:e}));return}if(n.closest("#calHolidayBtn")){$a(a,a._calStyle);return}if(n.closest("#calNewspaperBtn")){let e=a;import("./world-window-HDDJIKQX.js").then(i=>i.showWorldWindow(e._calStyle,()=>{h(a,e._calYear,e._calMonth,e._calTodayKey,e._calSelectedKey,e._calStyle),Sa(a)}));return}let c=n.closest("[data-cal-edit]");if(c){let e=a,i=c.dataset.calEdit,b=za(a,i);b&&e._calSelectedKey&&wa(a,e._calStyle,e._calSelectedKey,b);return}let s=n.closest("[data-cal-del]");if(s){let e=s,i=e.dataset.calDel;if(e.dataset.confirming==="1")e.dataset.confirming="",await Ta(a,i);else{e.dataset.confirming="1",e.classList.add("is-confirming");let b=e.innerHTML;e.innerHTML="确认?",setTimeout(()=>{e.dataset.confirming==="1"&&(e.dataset.confirming="",e.classList.remove("is-confirming"),e.innerHTML=b)},2500)}return}if(n.closest("[data-cal-add]")){let e=a;e._calSelectedKey&&wa(a,e._calStyle,e._calSelectedKey,void 0);return}n.closest(".calendar-popup")}}function za(a,t){let r=a._calEventMap||new Map;for(let o of r.values()){let l=o.find(c=>c.id===t);if(l)return l}}async function Ta(a,t){let n=a;t.startsWith("memo_")?await na(t):await Q(t),await _(),T(S.storyCacheChanged),await h(a,n._calYear,n._calMonth,n._calTodayKey,n._calSelectedKey,n._calStyle)}function wa(a,t,n,r){a.querySelector("[data-cal-modal]")?.remove();let o=a.querySelector(".calendar-popup");if(!o)return;o.insertAdjacentHTML("afterend",ca(n,t,r));let l=a.querySelector("[data-cal-modal]");if(!l)return;Ba(l,t);let c=r?.type||"character",s=()=>{l.remove()};l.addEventListener("click",async d=>{let e=d.target;if(e===l){s();return}let i=e.closest("[data-edit-type]");if(i){c=i.dataset.editType,l.querySelectorAll(".cal-edit-type-btn").forEach(g=>g.classList.remove("active")),i.classList.add("active"),Pa(l,c);return}let b=e.closest("[data-cal-modal-action]");if(!b)return;let p=b.dataset.calModalAction;if(p==="cancel"){s();return}if(p==="delete"&&r){l.remove(),Ta(a,r.id);return}p==="save"&&await Aa(a,l,r,c,s)})}function Ba(a,t){try{if(B()==="tavern"){P(a,x().style==="minimal");return}let n=x().darkTheme;a.classList.toggle("dark",n),x().style==="minimal"&&(document.body.classList.toggle("dark-mode",n),n?document.body.setAttribute("data-ub-dark","1"):document.body.removeAttribute("data-ub-dark"))}catch{}}function Pa(a,t){let n={"major-time":["major"],"char-time":["character","memo"],location:["world","major","character"],participants:["world","major"],"character-field":["world","character","memo"]};a.querySelectorAll("[data-field]").forEach(r=>{let o=r.dataset.field,l=n[o]?.includes(t)??!1;r.classList.toggle("is-hidden",!l)})}async function Aa(a,t,n,r,o){let l=t.querySelector("#cal-edit-title")?.value.trim()||"",c=t.querySelector("#cal-edit-date")?.value.trim()||"",s=t.querySelector("#cal-edit-desc")?.value.trim()||"",d=t.querySelector("#cal-edit-location")?.value.trim()||"",e=t.querySelector("#cal-edit-participants")?.value.trim()||"",i=t.querySelector("#cal-edit-character")?.value.trim()||"",b=t.querySelector("#cal-edit-start")?.value.trim()||"",p=t.querySelector("#cal-edit-end")?.value.trim()||"",g=t.querySelector("#cal-edit-time")?.value.trim()||"";if(!l){y()?.warning("请填写标题","日历");return}let v=ea(c);if(!v){y()?.warning("日期格式无效，如 0212-08-15（负年份如 -0500-03-12）","日历");return}let f=n?.id||(r==="memo"?"memo_":await Z(r)),u={id:f,date:v,type:r,title:l,description:s};r==="major"?(b&&(u.startTime=b),p&&(u.endTime=p)):(r==="character"||r==="memo")&&g&&(u.startTime=g),d&&(u.location=d),e&&(u.participants=e),i&&(u.character=i);let m=a;if(!(r==="memo"||f.startsWith("memo_")?await ia(u):await J(u))){y()?.error("保存失败，请稍后重试","日历");return}await _(),T(S.storyCacheChanged),m._calSelectedKey=v,o(),await h(a,m._calYear,m._calMonth,m._calTodayKey,m._calSelectedKey,m._calStyle)}function Da(){try{return typeof window<"u"&&!!window.matchMedia&&window.matchMedia("(min-width:768px)").matches}catch{return!0}}function Ka(a){let{year:t,month:n,todayKey:r,selectedKey:o,style:l,eventMap:c,weatherMap:s,isPc:d}=a,e=a.birthdayMarksMap||new Map,i=a.holidayMarksMap||new Map,b=oa(t,n,c,o,r),p=A(l),g=z(t,n-1<1?12:n-1,H),v=z(t,n+1>12?1:n+1,H),f=`${t}年${n}月`,u=`<div class="cal-header"><button class="cal-nav-btn" data-cal-action="prev-month" type="button"${g?"":" disabled"}>&lt;</button><div class="cal-month-label">${f}</div><button class="cal-nav-btn" data-cal-action="next-month" type="button"${v?"":" disabled"}>&gt;</button><span style="flex:1"></span><button class="cal-holiday-btn" id="calHolidayBtn" type="button" title="节假日日程管理">🎉 节日</button><button class="cal-newspaper-btn" id="calNewspaperBtn" type="button" title="世界演化">`+k("world-evolve")+'</button><button class="cal-refresh-btn ub-lp-hint" data-cal-action="refresh" type="button" title="短按普通刷新；长按可附加刷新要求">'+k("refresh")+' 刷新</button><button class="cal-close-btn" id="panelClose" type="button">&times;</button></div>',m='<div class="cal-grid">'+b.map(E=>la(E,l,e.get(E.key)||[],i.get(E.key)||[])).join("")+"</div>",O=o?c.get(o)||[]:[],Ha=o?e.get(o)||[]:[],Ca=o?i.get(o)||[]:[],La=o&&s.get(o)||"",$=D(o||"",O,La,l,0,Ha,Ca),M;return d?M='<div class="cal-split"><div class="cal-col-cal"><div class="cal-weekdays"><span>一</span><span>二</span><span>三</span><span>四</span><span>五</span><span>六</span><span>日</span></div><div class="cal-grid-wrap">'+m+'</div></div><div class="cal-col-ev"><div class="cal-detail">'+$+"</div></div></div>":M='<div class="cal-weekdays"><span>一</span><span>二</span><span>三</span><span>四</span><span>五</span><span>六</span><span>日</span></div>'+m+'<div class="cal-detail">'+$+"</div>",`<div class="calendar-popup ub-popup--l ${p}${l==="bridge"?" bridge-window bridge-module-calendar":""}"${d?' data-cal-layout="split"':""}>`+u+M+"</div>"}async function h(a,t,n,r,o,l){let c=await ta(t,n),s=await ra(),d=x().calendarBirthdayEnabled===!1?new Map:Y(t),e=U(t),i=Ka({year:t,month:n,todayKey:r,selectedKey:o,style:l,eventMap:c,weatherMap:s,birthdayMarksMap:d,holidayMarksMap:e,isPc:Da()});a._calYear=t,a._calMonth=n,a._calSelectedKey=o,a._calTodayKey=r,a._calStyle=l,a._calEventMap=c,a._calWeatherMap=s,a._calBirthdayMarksMap=d,a._calHolidayMarksMap=e,a.innerHTML=i,ja(a),Ea(a,o||"")}function ja(a){let t=a.querySelector(".cal-refresh-btn");t&&ua(t,{canStart:()=>!t.disabled,onLong:()=>{Ia(a,n=>{(async()=>{await j(t,n,C);let r=a;await h(a,r._calYear,r._calMonth,r._calTodayKey,r._calSelectedKey,r._calStyle)})()})}})}function ka(){let a=document.getElementById("calExtraOverlay");a&&a.remove()}function Ia(a,t){ka();let n=a.querySelector(".calendar-popup");if(!n)return;let r='<div class="cal-extra-overlay" id="calExtraOverlay"><div class="cal-extra-modal"><div class="cal-extra-title">额外要求（仅本次刷新生效）</div><div class="cal-extra-field"><label class="cal-extra-label">补充本次日历生成的额外要求（仅本次生效，不保存）。长按刷新消耗 <b>'+C+'</b> 点瑟瑟能量。</label><textarea class="cal-extra-textarea" id="calExtraInput" rows="5" placeholder="例如：&#10;· 侧重某角色的羁绊事件&#10;· 加入契合当前场景的天气/节令&#10;· 指定某种叙事风格"></textarea></div><div class="cal-extra-actions"><button class="cal-edit-btn" id="calExtraCancel" type="button">取消</button><button class="cal-edit-btn cal-edit-btn-primary" id="calExtraOk" type="button" disabled>开始生成</button></div></div></div>';n.insertAdjacentHTML("afterend",r);let o=document.getElementById("calExtraOverlay");o&&(a.classList.contains("dark")||document.body.classList.contains("dark-mode"))&&o.classList.add("dark");let l=document.getElementById("calExtraInput"),c=document.getElementById("calExtraOk"),s=document.getElementById("calExtraCancel"),d=()=>ka();l?.addEventListener("input",()=>{c&&(c.disabled=!l.value.trim())});let e=ma(K.calendar);l&&e&&(l.value=e,c&&(c.disabled=!1)),s?.addEventListener("click",d),c?.addEventListener("click",()=>{let i=(l?.value||"").trim();i&&(xa(K.calendar,i),d(),t(i))}),o?.addEventListener("click",i=>{i.stopPropagation(),i.target.id==="calExtraOverlay"&&d()}),pa(),setTimeout(()=>{l?.focus()},50)}function Oa(a,t){a.querySelectorAll(".cal-day").forEach(r=>{r.dataset.calKey===t?r.classList.add("is-selected"):r.classList.remove("is-selected")})}function $a(a,t){document.getElementById("calHolidayModal")?.remove();let n=A(t),r=document.createElement("div");r.id="calHolidayModal",r.className=`cal-edit-modal cal-holiday-modal ${n}`;let o=a,l=async()=>{await X(),await h(a,o._calYear,o._calMonth,o._calTodayKey,o._calSelectedKey,o._calStyle)},c=()=>{let s=F(),d=Object.keys(L).map(i=>`<option value="${i}"${s.preset===i?" selected":""}>${w(L[i])}</option>`).join(""),e=s.items.length===0?'<div class="cal-holiday-empty">当前未启用节假日。可选择上方世界观预设，或点击「AI 定制本世界年历」自动生成。</div>':s.items.map(i=>{let b=i.durationDays>1?` · ${i.durationDays}天`:"",p=i.recurring?"":` · ${i.year||""}年一次`;return`<div class="cal-holiday-item">
          <div class="cal-holiday-item-main">
            <div class="cal-holiday-item-head">
              <span class="cal-holiday-date">${i.month}月${i.day}日</span>
              <b>${w(i.name)}</b>
              <span class="cal-holiday-meta">${w(b+p)}</span>
            </div>
            ${i.vibe?`<div class="cal-holiday-vibe">${w(i.vibe)}</div>`:""}
          </div>
          <button type="button" class="cal-holiday-del" data-hol-del="${q(i.id)}" title="删除">${k("trash")}</button>
        </div>`}).join("");r.innerHTML=`<div class="cal-edit-modal-card cal-holiday-card">
      <div class="cal-edit-modal-title">
        <span>🎉 节假日日程管理</span>
        <button class="cal-edit-modal-x" data-hol-close="1" type="button">${k("close")}</button>
      </div>
      <div class="cal-holiday-bar">
        <label class="cal-holiday-preset-label">世界观预设
          <select id="calHolidayPreset">${d}</select>
        </label>
        <button type="button" class="cal-edit-btn cal-edit-btn-primary" id="calHolidayAiBtn">✨ AI 定制本世界年历</button>
      </div>
      <div class="cal-holiday-list">${e}</div>
      <form class="cal-holiday-form" id="calHolidayAddForm">
        <div class="cal-holiday-form-row">
          <input type="text" name="name" placeholder="节日名称（必填）" maxlength="24" required />
          <input type="number" name="month" min="1" max="12" value="1" title="月" />
          <span class="cal-holiday-sep">月</span>
          <input type="number" name="day" min="1" max="31" value="1" title="日" />
          <span class="cal-holiday-sep">日</span>
          <input type="number" name="durationDays" min="1" max="30" value="1" title="持续天数" />
          <span class="cal-holiday-sep">天</span>
        </div>
        <div class="cal-holiday-form-row">
          <input type="text" name="vibe" placeholder="氛围与习俗简述（可选，将注入世界书）" maxlength="60" style="flex:1;" />
          <label class="cal-holiday-rec"><input type="checkbox" name="recurring" checked /> 每年循环</label>
          <button type="submit" class="cal-edit-btn cal-edit-btn-primary">＋ 添加</button>
        </div>
      </form>
    </div>`};c(),a.appendChild(r),r.addEventListener("click",async s=>{s.stopPropagation();let d=s.target;if(d===r||d.closest("[data-hol-close]")){r.remove();return}let e=d.closest("[data-hol-del]");if(e){let b=e.getAttribute("data-hol-del")||"";b&&(await V(b),c(),await l());return}let i=d.closest("#calHolidayAiBtn");if(i){let b=await fa(i);b&&b.length>0&&(c(),await l())}}),r.addEventListener("change",async s=>{s.stopPropagation();let d=s.target;d.id==="calHolidayPreset"&&(await W(d.value),c(),await l())}),r.addEventListener("submit",async s=>{s.preventDefault(),s.stopPropagation();let d=s.target;if(d.id!=="calHolidayAddForm")return;let e=new FormData(d),i=String(e.get("name")||"").trim();if(!i)return;let b=Number(e.get("month")||1),p=Number(e.get("day")||1),g=Number(e.get("durationDays")||1),v=d.querySelector('input[name="recurring"]')?.checked!==!1,f=String(e.get("vibe")||"").trim();await G({id:`custom_${Date.now()}`,name:i,month:b,day:p,durationDays:g,recurring:v,...v?{}:{year:o._calYear||void 0},vibe:f}),c(),await l()})}export{Ka as buildCalendarPopupHTML,Da as isPcViewport,le as showCalendarPopup};
