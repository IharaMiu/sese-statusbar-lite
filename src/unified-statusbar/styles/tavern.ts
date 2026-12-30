// ===== 酒馆原生主题（SmartTheme 原生融合 · 现代 Bento 布局）=====
import { SMART_THEME_TOKENS_CSS } from './tokens';
import { baseCSS } from './base';

export const tavernCSS = SMART_THEME_TOKENS_CSS + /* css */ `
/* ===== 完整语义与旧变量桥接（状态栏 / 弹窗 / 设置 / 人物中枢 / 纪要 / 数据库 / 衣柜 / 日历） ===== */
:root,
#ac-statusbar-wrapper.style-tavern,
.ub-tavern-root,
.settings-overlay,
.panel-overlay,
.nsfw-overlay,
.char-hub-popup,
.chronicle-reader-popup,
.db-viewer-popup,
.db-row-detail-popup,
.db-confirm-popup {
  /* 实底/高不透明弹窗背景：防止 TauriTavern 的 --SmartThemeBlurTintColor 低 alpha 导致弹窗透明 */
  --ub-popup-solid-fallback: #1e2028;
  --ub-surface: color-mix(in srgb, var(--SmartThemeBlurTintColor, #1e2028) 92%, #181a20);
  --ub-surface-elevated: color-mix(in srgb, var(--SmartThemeChatTintColor, #262934) 94%, #1e2028);
  --ub-surface-subtle: rgba(128, 128, 128, 0.12);
  --ub-border: var(--SmartThemeBorderColor, rgba(255, 255, 255, 0.16));
  --ub-text: var(--SmartThemeBodyColor, #e8eaed);
  --ub-text-muted: var(--SmartThemeEmColor, rgba(220, 224, 232, 0.72));
  --ub-accent: var(--SmartThemeQuoteColor, #e09f5a);
  --ub-shadow: var(--SmartThemeShadowColor, rgba(0, 0, 0, 0.45));
  --ub-font: var(--SmartThemeFontFamily, system-ui, -apple-system, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif);

  /* 旧变量全量桥接 */
  --bg: var(--ub-surface);
  --bg-color: var(--ub-surface);
  --card: var(--ub-surface-elevated);
  --card-bg: var(--ub-surface-elevated);
  --card-light: var(--ub-surface-elevated);
  --panel-bg: color-mix(in srgb, var(--SmartThemeChatTintColor, #262934) 88%, #16181f);
  --text: var(--ub-text);
  --text-color: var(--ub-text);
  --text-muted: var(--ub-text-muted);
  --secondary-text: var(--ub-text-muted);
  --accent: var(--ub-accent);
  --accent-ink: #1a1816;
  --divider: var(--ub-border);
  --divider-light: rgba(255, 255, 255, 0.1);
  --border-color: var(--ub-border);
  --card-border: var(--ub-border);
  --tag-border: var(--ub-border);
  --btn-hover-bg: var(--ub-accent);
  --btn-hover-text: #1a1816;
  --lust: #e87a9e;
  --lust-glow: rgba(232, 122, 158, 0.16);
  --lust-border-soft: rgba(232, 122, 158, 0.34);
  --lust-bg-faint: rgba(232, 122, 158, 0.08);
  --lust-bg-hover: rgba(232, 122, 158, 0.16);

  /* 弹窗 / 滚动条 / 立绘 / 语义色 */
  --ub-overlay-bg: rgba(0, 0, 0, 0.56);
  --ub-bg-card: var(--ub-surface-elevated);
  --ub-divider: var(--ub-border);
  --ub-hover-bg: rgba(255, 255, 255, 0.08);
  --ub-popup-radius: 12px;
  --ub-popup-shadow: 0 12px 36px rgba(0, 0, 0, 0.45);
  --ub-popup-border: 1px solid var(--ub-border);
  --ub-popup-bg: #1e2028;
  --ub-popup-bg: color-mix(in srgb, var(--SmartThemeBlurTintColor, #1e2028) 94%, #181a20);
  --ub-popup-head-bg: #232630;
  --ub-popup-head-bg: color-mix(in srgb, var(--SmartThemeChatTintColor, #232630) 96%, #181a20);
  --ub-popup-head-border: 1px solid var(--ub-border);
  --ub-scrollbar-thumb: rgba(255, 255, 255, 0.22);
  --ub-scrollbar-thumb-hover: rgba(255, 255, 255, 0.38);
  --ub-btn-radius: 6px;
  --ub-toggle-width: 44px;
  --ub-toggle-height: 24px;
  --ub-toggle-knob: 20px;
  --ub-ft-ring-start: var(--SmartThemeQuoteColor, #e09f5a);
  --ub-ft-ring-end: color-mix(in srgb, var(--SmartThemeQuoteColor, #e09f5a) 68%, #c87838);
  --ub-ft-ring-glow: rgba(224, 159, 90, 0.28);
  --portrait-bg: var(--ub-surface-elevated);
  --portrait-border: var(--ub-border);
  --portrait-empty-color: var(--ub-text-muted);
  --portrait-radius: 8px;
  --ub-success: #77B18C;
  --ub-warning: #D7AC5C;
  --ub-danger: #E4776D;
}

#ac-statusbar-wrapper.style-tavern,
.ub-tavern-root,
.settings-overlay,
.panel-overlay,
.nsfw-overlay {
  font-family: var(--ub-font);
  color: var(--ub-text);
}

/* 浅色宿主弹窗兜底（当酒馆为浅色模式且未挂 .dark） */
.settings-overlay:not(.dark),
.panel-overlay:not(.dark),
.nsfw-overlay:not(.dark) {
  --ub-popup-bg: color-mix(in srgb, var(--SmartThemeBlurTintColor, #f7f6f2) 94%, #ffffff);
  --ub-popup-head-bg: color-mix(in srgb, var(--SmartThemeChatTintColor, #efede7) 95%, #ffffff);
  --ub-surface: var(--ub-popup-bg);
  --ub-surface-elevated: var(--ub-popup-head-bg);
  --bg: var(--ub-popup-bg);
  --bg-color: var(--ub-popup-bg);
  --card: var(--ub-popup-head-bg);
  --card-bg: var(--ub-popup-head-bg);
  --card-light: var(--ub-popup-head-bg);
  --panel-bg: color-mix(in srgb, var(--SmartThemeChatTintColor, #ebe8e0) 90%, #f4f2ec);
  --text: var(--SmartThemeBodyColor, #1f1f23);
  --text-color: var(--text);
  --ub-text: var(--text);
  --text-muted: var(--SmartThemeEmColor, #5a5a63);
  --secondary-text: var(--text-muted);
  --ub-text-muted: var(--text-muted);
  --ub-border: var(--SmartThemeBorderColor, rgba(0, 0, 0, 0.14));
  --divider: var(--ub-border);
  --border-color: var(--ub-border);
  --card-border: var(--ub-border);
  --tag-border: var(--ub-border);
  --ub-hover-bg: rgba(0, 0, 0, 0.06);
  --ub-scrollbar-thumb: rgba(0, 0, 0, 0.22);
  --ub-scrollbar-thumb-hover: rgba(0, 0, 0, 0.36);
  --ub-success: #3F6A52;
  --ub-warning: #8A5B14;
  --ub-danger: #A13B34;
}

.ub-tavern-shell {
  background: var(--ub-surface);
  border: 1px solid var(--ub-border);
  border-radius: var(--ub-radius-lg);
  box-shadow: 0 8px 28px var(--ub-shadow);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  padding: 12px 14px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  color: var(--ub-text);
  font-family: var(--ub-font);
  box-sizing: border-box;
}

.ub-tavern-header {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding-bottom: 8px;
  border-bottom: 1px solid var(--ub-border);
}

.ub-tavern-meta-group {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  min-width: 0;
}

.ub-tavern-pill {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  padding: 4px 10px;
  width: auto;
  min-width: max-content;
  height: auto;
  min-height: 28px;
  border-radius: 999px;
  background: var(--ub-surface-elevated);
  border: 1px solid var(--ub-border);
  font-size: 12px;
  line-height: 1.25;
  color: var(--ub-text);
  cursor: default;
  white-space: nowrap;
  flex-shrink: 0;
  box-sizing: border-box;
}

.ub-tavern-pill.clickable {
  cursor: pointer;
  transition: border-color .15s ease, transform .12s ease;
}

.ub-tavern-pill.clickable:hover {
  border-color: var(--ub-accent);
  transform: translateY(-1px);
}

.ub-tavern-pill--accent {
  border-color: var(--ub-accent);
  color: var(--ub-accent);
  font-weight: 600;
}

.ub-tavern-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
}

.ub-tavern-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  padding: 4px 10px;
  width: auto;
  min-width: max-content;
  height: auto;
  min-height: 28px;
  border-radius: var(--ub-radius-sm);
  border: 1px solid var(--ub-border);
  background: var(--ub-surface-elevated);
  color: var(--ub-text);
  font-size: 12px;
  line-height: 1.25;
  font-family: inherit;
  cursor: pointer;
  white-space: nowrap;
  flex-shrink: 0;
  box-sizing: border-box;
  transition: border-color .15s ease, background .15s ease, color .15s ease;
}

.ub-tavern-btn:hover {
  border-color: var(--ub-accent);
  color: var(--ub-accent);
}

.ub-tavern-btn .ub-ic,
.ub-tavern-pill .ub-ic {
  width: 14px;
  height: 14px;
  flex: 0 0 auto;
}

.ub-tavern-bento {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 10px;
}

.ub-tavern-card {
  background: var(--ub-surface-elevated);
  border: 1px solid var(--ub-border);
  border-radius: var(--ub-radius-md);
  padding: 10px 12px;
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
}

.ub-tavern-card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  font-size: 12.5px;
  font-weight: 600;
  color: var(--ub-accent);
}

.ub-tavern-card-head [data-clickable="char-name"],
.ub-tavern-card-head #ac-char-name {
  cursor: pointer;
  transition: opacity .15s ease;
}

.ub-tavern-card-head [data-clickable="char-name"]:hover,
.ub-tavern-card-head #ac-char-name:hover {
  opacity: 0.8;
  text-decoration: underline;
}

.ub-tavern-kv {
  display: flex;
  flex-direction: column;
  gap: 4px;
  font-size: calc(12px * var(--ub-content-font-scale, 1));
  line-height: 1.5;
}

.ub-tavern-kv-row {
  display: flex;
  gap: 6px;
  align-items: baseline;
}

.ub-tavern-kv-label {
  flex: 0 0 auto;
  color: var(--ub-text-muted);
  font-size: 11px;
}

.ub-tavern-kv-val {
  flex: 1 1 auto;
  min-width: 0;
  word-break: break-word;
  color: var(--ub-text);
}

.ub-tavern-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 4px;
}

.ub-tavern-char-tab {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 4px 10px;
  width: auto;
  min-width: max-content;
  height: auto;
  min-height: 28px;
  line-height: 1.25;
  border-radius: 999px;
  border: 1px solid var(--ub-border);
  background: var(--ub-surface-subtle);
  color: var(--ub-text);
  font-size: 12px;
  font-family: inherit;
  cursor: pointer;
  white-space: nowrap;
  flex-shrink: 0;
  box-sizing: border-box;
  transition: all .15s ease;
}

.ub-tavern-char-tab.active {
  border-color: var(--ub-accent);
  background: var(--ub-surface-elevated);
  color: var(--ub-accent);
  font-weight: 600;
}

/* ===== 徽章（通知数量） ===== */
.ub-badge-tavern {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 16px;
  height: 16px;
  padding: 0 4px;
  border-radius: 999px;
  background: var(--ub-accent);
  color: #1a1816;
  font-size: 10px;
  font-weight: 700;
  line-height: 1;
  margin-left: 2px;
}

/* ===== 身份栏（学习古风/仙侠阅读优先布局：主角立绘 + 身份 + 操作 + 元信息） ===== */
.ub-tavern-masthead {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding-bottom: 10px;
  border-bottom: 1px solid var(--ub-border);
}

.ub-tavern-masthead .portrait-box {
  flex: 0 0 68px;
  width: 68px;
  height: 68px;
  border-radius: var(--ub-radius-md);
}

.ub-tavern-masthead-main {
  flex: 1 1 auto;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 7px;
}

.ub-tavern-identity-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.ub-tavern-protag-title {
  display: flex;
  align-items: baseline;
  gap: 8px;
  min-width: 0;
}

.ub-tavern-protag-name {
  font-size: 16px;
  font-weight: 700;
  color: var(--ub-accent);
  cursor: pointer;
}

.ub-tavern-protag-name:hover {
  text-decoration: underline;
  opacity: 0.85;
}

.ub-tavern-protag-sub {
  font-size: 11.5px;
  color: var(--ub-text-muted);
}

.ub-tavern-sys-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
}

.ub-tavern-status-line {
  font-size: 12px;
  color: var(--ub-text-muted);
  line-height: 1.45;
}

.ub-tavern-protag-kv {
  display: flex;
  flex-wrap: wrap;
  gap: 4px 12px;
}

.ub-tavern-root .wardrobe-protagonist-summary {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  max-width: 100%;
  padding: 3px 9px;
  border-radius: var(--ub-radius-sm);
  border: 1px solid var(--ub-border);
  background: var(--ub-surface-subtle);
  color: var(--ub-text-muted);
  font-size: 11px;
  cursor: pointer;
}

.ub-tavern-root .scene-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 4px 10px;
  min-height: 28px;
  border-radius: var(--ub-radius-sm);
  border: 1px solid var(--ub-border);
  background: var(--ub-surface-elevated);
  color: var(--ub-text);
  font-size: 12px;
  white-space: nowrap;
  flex-shrink: 0;
  cursor: pointer;
}

.ub-tavern-root .scene-btn.scene-active-nsfw {
  border-color: var(--lust);
  color: var(--lust);
}

.ub-tavern-toolrail {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
}

/* ===== 角色档案卡（立绘头像 + 姓名/操作 + 内心想法 + 衣着/体况切换） ===== */
.ub-tavern-profile {
  gap: 10px;
}

.ub-tavern-profile-top {
  display: flex;
  align-items: flex-start;
  gap: 12px;
}

.ub-tavern-profile-top .portrait-box {
  flex: 0 0 92px;
  width: 92px;
  height: 116px;
  border-radius: var(--ub-radius-md);
}

.ub-tavern-profile-head {
  flex: 1 1 auto;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 7px;
}

.ub-tavern-name-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.ub-tavern-char-name {
  font-size: 15px;
  font-weight: 700;
  color: var(--ub-accent);
  cursor: pointer;
}

.ub-tavern-char-name:hover {
  text-decoration: underline;
  opacity: 0.85;
}

.ub-ctx-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 5px;
}

.ub-ctx-btn {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 3px 8px;
  width: auto;
  min-width: max-content;
  min-height: 25px;
  border-radius: var(--ub-radius-sm);
  border: 1px solid var(--ub-border);
  background: var(--ub-surface);
  color: var(--ub-text);
  font-size: 11.5px;
  font-family: inherit;
  white-space: nowrap;
  flex-shrink: 0;
  cursor: pointer;
  transition: border-color .15s ease, color .15s ease;
}

.ub-ctx-btn:hover {
  border-color: var(--ub-accent);
  color: var(--ub-accent);
}

.ub-ctx-btn .ub-ic {
  width: 13px;
  height: 13px;
  flex: 0 0 auto;
}

.ub-tavern-profile-badges {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
}

.ub-tavern-emotion,
.ub-tavern-tag {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 2px 8px;
  border-radius: 999px;
  border: 1px solid var(--ub-border);
  background: var(--ub-surface);
  font-size: 11px;
  color: var(--ub-text);
}

.ub-tavern-thought {
  margin: 0;
  padding: 8px 11px;
  border-left: 3px solid var(--ub-accent);
  background: var(--ub-surface-subtle);
  border-radius: 0 var(--ub-radius-sm) var(--ub-radius-sm) 0;
  font-size: 12px;
  line-height: 1.55;
  color: var(--ub-text);
  font-style: italic;
}

.ub-tavern-section-label {
  font-size: 12px;
  font-weight: 700;
  color: var(--ub-text-muted);
  margin: 2px 0 -4px;
  letter-spacing: 0.02em;
}

.ub-tavern-detail-tabs {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
  border-bottom: none;
  padding-bottom: 0;
  margin-top: 2px;
}

.ub-tavern-detail-tab {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  min-height: 30px;
  padding: 6px 12px;
  border-radius: 7px;
  border: 1px solid var(--ub-border);
  background: var(--ub-surface-subtle);
  color: var(--ub-text-muted);
  font-size: 12px;
  font-weight: 600;
  font-family: inherit;
  cursor: pointer;
  white-space: nowrap;
  transition: background .15s ease, color .15s ease, border-color .15s ease;
}

.ub-tavern-detail-tab.active-switch {
  background: #ebdca8;
  border-color: #ebdca8;
  color: #262118;
  font-weight: 700;
}

.ub-tavern-root:not(.dark) .ub-tavern-detail-tab.active-switch {
  color: #262118;
}

.ub-tavern-table-card,
.ub-tavern-detail-list {
  display: flex;
  flex-direction: column;
  gap: 0;
  border: 1px solid var(--ub-border);
  border-radius: 10px;
  background: var(--ub-surface-subtle);
  overflow: hidden;
}

.ub-tavern-detail-row {
  display: flex;
  gap: 14px;
  align-items: baseline;
  padding: 9px 14px;
  border-bottom: 1px solid var(--ub-border);
  font-size: calc(12px * var(--ub-content-font-scale, 1));
  line-height: 1.5;
}

.ub-tavern-detail-row:last-child {
  border-bottom: none;
}

.ub-tavern-detail-label {
  flex: 0 0 74px;
  color: var(--ub-text-muted);
  font-size: 11.5px;
  font-weight: 500;
}

.ub-tavern-detail-value {
  flex: 1 1 auto;
  min-width: 0;
  word-break: break-word;
  color: var(--ub-text);
  font-weight: 600;
}

.ub-tavern-muted {
  color: var(--ub-text-muted);
}

/* ===== 互动玩法折叠区（对齐古风/仙侠 .ub-play-disclosure） ===== */
.ub-tavern-root .ub-play-disclosure {
  border: 1px solid var(--ub-border);
  border-radius: var(--ub-radius-md);
  background: var(--ub-surface-elevated);
  padding: 8px 11px;
}

.ub-tavern-root .ub-play-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.ub-tavern-root .ub-play-collapse-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  border: none;
  background: transparent;
  color: var(--ub-text);
  font-size: 12.5px;
  font-weight: 600;
  font-family: inherit;
  cursor: pointer;
  padding: 2px 0;
}

.ub-tavern-root .ub-play-chevron {
  display: inline-block;
  font-size: 11px;
  color: var(--ub-accent);
  transition: transform .15s ease;
}

.ub-tavern-root .ub-play-collapse-btn[aria-expanded="true"] .ub-play-chevron {
  transform: rotate(90deg);
}

.ub-tavern-root .ub-play-title {
  color: var(--ub-accent);
}

.ub-tavern-root .ub-play-summary {
  font-size: 11px;
  font-weight: 400;
  color: var(--ub-text-muted);
}

.ub-tavern-root .ub-play-head-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 5px;
}

.ub-tavern-root .ub-play-action-btn {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 3px 9px;
  width: auto;
  min-width: max-content;
  min-height: 25px;
  border-radius: var(--ub-radius-sm);
  border: 1px solid var(--ub-border);
  background: var(--ub-surface);
  color: var(--ub-text);
  font-size: 11.5px;
  font-family: inherit;
  white-space: nowrap;
  flex-shrink: 0;
  cursor: pointer;
  transition: border-color .15s ease, color .15s ease;
}

.ub-tavern-root .ub-play-action-btn:hover {
  border-color: var(--ub-accent);
  color: var(--ub-accent);
}

.ub-tavern-root .ub-play-body {
  margin-top: 8px;
  padding-top: 8px;
  border-top: 1px dashed var(--ub-border);
}

.ub-tavern-root .ub-play-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

@media (max-width: 576px) {
  .ub-tavern-masthead {
    flex-direction: row;
    align-items: flex-start;
    gap: 10px;
  }
  .ub-tavern-profile-top {
    flex-direction: row;
    align-items: flex-start;
    gap: 10px;
  }
  .ub-tavern-masthead .portrait-box {
    width: 60px;
    height: 60px;
    flex: 0 0 60px;
  }
  .ub-tavern-profile-top .portrait-box {
    width: 88px;
    height: 112px;
    flex: 0 0 88px;
  }
}

/* ===== 选项栏（CoC7 检定建议） ===== */
.ub-tavern-root .options-bar {
  border: 1px solid var(--ub-border);
  border-radius: var(--ub-radius-md);
  background: var(--ub-surface-elevated);
  padding: 8px 10px;
}

.ub-tavern-root .options-bar-header {
  font-size: 11.5px;
  font-weight: 600;
  color: var(--ub-accent);
  margin-bottom: 6px;
}

.ub-tavern-root .options-bar-items {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.ub-tavern-root .option-item {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  text-align: left;
  padding: 6px 10px;
  border-radius: var(--ub-radius-sm);
  border: 1px solid var(--ub-border);
  background: var(--ub-surface);
  color: var(--ub-text);
  font-size: 12px;
  font-family: inherit;
  cursor: pointer;
  transition: border-color .15s ease, transform .12s ease;
}

.ub-tavern-root .option-item:hover {
  border-color: var(--ub-accent);
}

.ub-tavern-root .option-number {
  color: var(--ub-accent);
  font-weight: 700;
  flex: 0 0 auto;
}

.ub-tavern-root .option-text {
  flex: 1 1 auto;
  min-width: 0;
}

.ub-tavern-root .option-dice-badge {
  flex: 0 0 auto;
  font-size: 11px;
  opacity: 0.85;
  padding: 1px 5px;
  border-radius: 4px;
  border: 1px solid var(--ub-border);
}

/* ===== 固定模式折叠状态 ===== */
#ac-statusbar-wrapper.ub-collapsed{display:none!important;visibility:hidden!important;pointer-events:none!important;overflow:hidden!important}

/* ===== 动画 ===== */
@keyframes nsfw-popup-in{from{opacity:0;transform:scale(0.95) translateY(8px)}to{opacity:1;transform:scale(1) translateY(0)}}
@keyframes fade-in{from{opacity:0}to{opacity:1}}

/* ===== 设置弹窗 ===== */
.settings-overlay{position:fixed;top:0;left:0;width:100%;height:100vh;height:100dvh;background:var(--ub-overlay-bg,rgba(0,0,0,0.56));z-index:10002;display:none;align-items:center;justify-content:center;backdrop-filter:blur(4px);-webkit-backdrop-filter:blur(4px)}
.settings-overlay.show{display:flex}
.settings-popup{background:var(--ub-popup-bg,#1e2028);color:var(--ub-text,#e8eaed);border:var(--ub-popup-border,1px solid rgba(255,255,255,0.16));border-radius:var(--ub-popup-radius,12px);max-width:320px;width:90%;max-height:85vh;display:flex;flex-direction:column;box-shadow:var(--ub-popup-shadow,0 12px 36px rgba(0,0,0,0.45));animation:nsfw-popup-in 0.25s ease;overflow:hidden}
.settings-popup-head{display:flex;align-items:center;gap:10px;padding:14px 18px;background:var(--ub-popup-head-bg,#232630);border-bottom:var(--ub-popup-head-border,1px solid rgba(255,255,255,0.14));flex-shrink:0}
.settings-popup-title{font-family:var(--ub-font);font-size:var(--ub-popup-font-title,15px);font-weight:700;letter-spacing:1px;color:var(--ub-text,#e8eaed);flex:1}
.settings-popup-close{background:transparent;border:1px solid var(--ub-border);color:var(--ub-text-muted);width:26px;height:26px;display:flex;align-items:center;justify-content:center;cursor:pointer;font-size:14px;transition:all .2s;font-family:inherit;border-radius:50%;flex-shrink:0}
.settings-popup-close:hover{border-color:var(--ub-accent);color:var(--ub-accent)}
.settings-tabs{display:flex;border-bottom:1px solid var(--ub-border);padding:0 16px;background:var(--ub-popup-head-bg,#232630);flex-shrink:0;overflow-x:auto}
.settings-tab{flex:1;padding:10px 8px;border:none;background:transparent;color:var(--ub-text-muted);font-size:13px;font-family:inherit;letter-spacing:0.5px;cursor:pointer;transition:all .2s;position:relative;font-weight:500;white-space:nowrap}
.settings-tab:hover{color:var(--ub-text);background:var(--ub-hover-bg)}
.settings-tab.active{color:var(--ub-accent);font-weight:600;background:transparent}
.settings-tab.active::after{content:'';position:absolute;bottom:0;left:12%;right:12%;height:2px;background:var(--ub-accent);border-radius:2px}
.settings-popup-body{padding:14px 18px;min-height:120px;overflow-y:auto;flex:1;background:var(--ub-popup-bg,#1e2028)}
.settings-tab-content{display:none}
.settings-tab-content.active{display:block;animation:fade-in .2s ease}
.settings-section{margin:12px 0;padding:12px 14px;border-radius:8px;background:var(--ub-surface-subtle);border:1px solid var(--ub-border)}
.settings-row{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:9px 0;border-bottom:1px solid var(--ub-border)}
.settings-row:last-child{border-bottom:none}
.settings-label{font-size:var(--ub-ui-font-13,13px);color:var(--ub-text);letter-spacing:0.3px}
.settings-toggle{width:44px;height:24px;border-radius:12px;background:rgba(128,128,128,0.4);cursor:pointer;position:relative;transition:background .2s;border:none;padding:0;flex-shrink:0}
.settings-toggle.on{background:var(--ub-accent)}
.settings-toggle::after{content:'';position:absolute;top:2px;left:2px;width:20px;height:20px;border-radius:50%;background:#fff;transition:transform .2s;box-shadow:0 1px 3px rgba(0,0,0,0.28)}
.settings-toggle.on::after{transform:translateX(20px)}

/* ===== 通用 / NSFW 弹窗容器 ===== */
.nsfw-overlay{position:fixed;top:0;left:0;width:100%;height:100vh;height:100dvh;background:var(--ub-overlay-bg,rgba(0,0,0,0.56));z-index:10001;display:none;align-items:center;justify-content:center;backdrop-filter:blur(4px);-webkit-backdrop-filter:blur(4px)}
.nsfw-overlay.show{display:flex}
.panel-overlay{position:fixed;top:0;left:0;width:100%;height:100vh;height:100dvh;background:var(--ub-overlay-bg,rgba(0,0,0,0.56));z-index:10000;display:none;align-items:center;justify-content:center;backdrop-filter:blur(4px);-webkit-backdrop-filter:blur(4px)}
.panel-overlay.show{display:flex}
.panel-popup{background:var(--ub-popup-bg,#1e2028);color:var(--ub-text,#e8eaed);border:var(--ub-popup-border,1px solid rgba(255,255,255,0.16));border-radius:var(--ub-popup-radius,12px);max-width:380px;width:90%;max-height:72vh;min-height:200px;display:flex;flex-direction:column;box-shadow:var(--ub-popup-shadow,0 12px 36px rgba(0,0,0,0.45));animation:nsfw-popup-in 0.25s ease;overflow:hidden}
.panel-popup-head{display:flex;align-items:center;padding:14px 18px;background:var(--ub-popup-head-bg,#232630);border-bottom:var(--ub-popup-head-border,1px solid rgba(255,255,255,0.14));flex-shrink:0}
.panel-popup-title{font-family:var(--ub-font);font-size:var(--ub-popup-font-title,16px);font-weight:700;letter-spacing:1px;color:var(--ub-text,#e8eaed);flex:1}
.panel-popup-close,.panel-popup-back{background:transparent;border:1px solid var(--ub-border);color:var(--ub-text-muted);width:26px;height:26px;display:flex;align-items:center;justify-content:center;cursor:pointer;font-size:14px;transition:all 0.2s;font-family:inherit;flex-shrink:0;border-radius:6px}
.panel-popup-back{width:auto;padding:0 8px;font-size:11px;letter-spacing:0.5px;margin-right:8px}
.panel-popup-warehouse-toggle{font-size:11px;width:auto;padding:0 10px;height:26px;border:1px solid var(--ub-border);background:transparent;color:var(--ub-text-muted);cursor:pointer;display:flex;align-items:center;justify-content:center;transition:all .2s;flex-shrink:0;font-family:inherit;margin-right:8px;border-radius:6px}
.panel-popup-warehouse-toggle:hover,.panel-popup-close:hover,.panel-popup-back:hover{border-color:var(--ub-accent);color:var(--ub-accent)}
.panel-popup-body{padding:14px 18px;flex:1 1 auto;min-height:0;overflow-y:auto;background:var(--ub-popup-bg,#1e2028)}
.panel-popup-body::-webkit-scrollbar,.settings-popup-body::-webkit-scrollbar{width:5px}
.panel-popup-body::-webkit-scrollbar-track,.settings-popup-body::-webkit-scrollbar-track{background:transparent}
.panel-popup-body::-webkit-scrollbar-thumb,.settings-popup-body::-webkit-scrollbar-thumb{background:var(--ub-scrollbar-thumb);border-radius:3px}
.panel-empty{text-align:center;padding:36px 0;font-size:12px;color:var(--ub-text-muted);letter-spacing:1px}

/* ===== 通用按钮 / 信息列表 / 角色信息弹窗 ===== */
.btn-line{background:transparent;color:var(--ub-text);border:1px solid var(--ub-border);padding:5px 12px;font-size:12px;letter-spacing:0.5px;cursor:pointer;border-radius:6px;transition:background-color 0.2s ease,color 0.2s ease,border-color 0.2s ease;font-family:inherit}
.btn-line:hover:not(:disabled){border-color:var(--ub-accent);background:var(--ub-accent);color:var(--accent-ink,#1a1816)}
.btn-line:disabled{color:var(--ub-text-muted);cursor:not-allowed;opacity:0.5}
.info-list{display:flex;flex-direction:column;gap:10px}
.info-row{display:flex;font-size:12px;align-items:flex-start;line-height:1.6;gap:8px}
.panel-popup-body .info-row{font-size:var(--ub-ui-font-12,12px)}
.info-label{color:var(--ub-text-muted);width:65px;flex-shrink:0}
.info-value{color:var(--ub-text);flex-grow:1;line-height:1.6}
.char-info-popup{max-width:420px;width:90%;max-height:80vh;display:flex;flex-direction:column}
.char-info-body{flex:1 1 auto;min-height:0;overflow-y:auto;padding:14px 18px}
.char-info-panel{display:none}
.char-info-panel.active{display:flex;flex-direction:column;gap:8px}
.char-info-card{border:1px solid var(--ub-border);border-radius:8px;padding:14px;background:var(--card)}
.char-info-card-name{font-size:16px;font-weight:700;color:var(--ub-text);margin-bottom:10px;padding-bottom:8px;border-bottom:1px solid var(--ub-border)}
.char-info-card-rows{display:flex;flex-direction:column;gap:6px}
.char-info-card-rows .info-label{width:55px;flex-shrink:0;color:var(--ub-text-muted)}

/* ===== 备忘 / 物品 / 任务 / 日记列表与详情 ===== */
.memo-list-item,.item-list-item,.mission-list-item,.diary-list-item{padding:11px 0;border-bottom:1px solid var(--ub-border);cursor:pointer;transition:opacity 0.2s}
.memo-list-item:hover,.item-list-item:hover,.mission-list-item:hover,.diary-list-item:hover{opacity:0.86}
.memo-list-item:last-child,.item-list-item:last-child,.mission-list-item:last-child,.diary-list-item:last-child{border-bottom:none}
.memo-item-top{display:flex;align-items:center;justify-content:space-between;gap:8px}
.memo-title{font-size:var(--ub-ui-font-13,13px);font-weight:600;color:var(--ub-text);flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.memo-type{font-size:10px;color:var(--ub-text-muted);padding:2px 6px;border:1px solid var(--ub-border);border-radius:4px;flex-shrink:0}
.memo-item-sub{display:flex;flex-wrap:wrap;gap:6px;margin-top:4px;font-size:var(--ub-ui-font-10,10px);color:var(--ub-text-muted)}
.memo-status,.memo-char,.memo-time-badge{padding:1px 4px;font-size:10px}
.item-top{display:flex;align-items:center;gap:8px}
.item-name{font-size:var(--ub-ui-font-13,13px);font-weight:600;color:var(--ub-text);flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.item-qty{font-size:10px;font-weight:600;color:var(--ub-text);padding:1px 6px;border:1px solid var(--ub-border);border-radius:4px;flex-shrink:0}
.item-type{font-size:10px;color:var(--ub-text-muted);padding:2px 6px;border:1px solid var(--ub-border);border-radius:4px;flex-shrink:0}
.item-wardrobe-badge{display:inline-flex;align-items:center;border:1px solid var(--ub-accent);color:var(--ub-accent);background:transparent;border-radius:4px;padding:1px 6px;font-size:10px;font-weight:600;flex-shrink:0;margin-left:4px}
.item-desc{font-size:var(--ub-ui-font-11,11px);color:var(--ub-text-muted);margin-top:4px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.mission-list-item{position:relative}
.mission-list-item.completed{opacity:0.72}
.mission-list-item .mission-delete{position:absolute;top:8px;right:0;background:transparent;border:none;color:var(--ub-text-muted);font-size:14px;cursor:pointer;padding:2px}
.mission-list-item .mission-delete:hover{color:var(--ub-danger)}
.mission-name{font-size:var(--ub-ui-font-13,13px);font-weight:600;color:var(--ub-text);margin-bottom:4px;padding-right:24px}
.mission-desc{font-size:var(--ub-ui-font-11,11px);color:var(--ub-text-muted);margin-bottom:6px;line-height:1.5}
.mission-desc-clickable{cursor:pointer}
.mission-objective{font-size:var(--ub-ui-font-11,11px);color:var(--ub-text-muted);padding:8px 10px;background:var(--card);border:1px solid var(--ub-border);border-left:3px solid var(--ub-accent);line-height:1.6;border-radius:6px}
.mission-status{display:inline-block;font-size:10px;padding:2px 8px;border:1px solid var(--ub-border);border-radius:4px;margin-top:8px;cursor:pointer}
.mission-status.pending{color:var(--ub-text-muted);background:transparent}
.mission-status.completed{color:var(--accent-ink,#1a1816);background:var(--ub-accent);border-color:var(--ub-accent)}
.diary-item-top{display:flex;align-items:center;gap:8px;font-size:11px;color:var(--ub-text-muted);margin-bottom:4px}
.diary-time{flex-shrink:0}
.diary-item-content{font-size:var(--ub-ui-font-12,12px);color:var(--ub-text-muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;margin-top:2px}
.diary-notebook{position:relative;padding:18px 20px;margin:10px 0;background:var(--card);border:1px solid var(--ub-border);border-radius:8px}
.diary-detail-writer{display:flex;align-items:center;justify-content:center;gap:10px;font-size:13px;color:var(--ub-text);margin-bottom:10px}
.diary-nav-btn{flex:0 0 auto;width:26px;height:26px;line-height:24px;text-align:center;border:1px solid var(--ub-border);border-radius:50%;background:transparent;color:var(--ub-text);cursor:pointer;font-size:11px;padding:0}
.diary-nav-btn:disabled{opacity:.3;cursor:default}
.diary-nav-indicator{text-align:center;font-size:10px;color:var(--ub-text-muted);margin-top:8px}
.detail-content{display:none;margin-top:16px;padding-top:16px;border-top:1px dashed var(--ub-border)}
.panel-popup-body .detail-content{display:block;margin-top:12px;padding-top:12px;border-top:1px solid var(--ub-border)}
.panel-popup-body .detail-content .dc-label{color:var(--ub-text-muted);font-size:10px;margin-bottom:6px;display:block}
.panel-popup-body .detail-content .dc-text{color:var(--ub-text);font-size:var(--ub-ui-font-12,12px);line-height:1.7}
.item-detail-actions{display:flex;gap:8px;margin-top:16px;padding-top:12px;border-top:1px solid var(--ub-border)}
.item-detail-actions .btn-line,.item-use-btn,.item-warehouse-btn,.item-discard-btn{flex:1;display:inline-flex;align-items:center;justify-content:center;padding:7px 14px;border-radius:var(--ub-btn-radius,6px);border:1px solid var(--ub-border);background:var(--ub-surface-subtle);color:var(--ub-text);font-size:12px;font-family:inherit;font-weight:500;cursor:pointer;text-align:center;transition:background .15s ease,border-color .15s ease,color .15s ease}
.item-use-btn:hover,.item-warehouse-btn:hover{border-color:var(--ub-accent);color:var(--ub-accent)}
.item-discard-btn{color:var(--ub-danger);border-color:color-mix(in srgb,var(--ub-danger) 48%,transparent);background:color-mix(in srgb,var(--ub-danger) 10%,transparent)}
.item-discard-btn:hover{border-color:var(--ub-danger);background:color-mix(in srgb,var(--ub-danger) 20%,transparent);color:var(--ub-danger)}
.item-warehouse-btn{color:var(--ub-text-muted);border-color:var(--ub-border)}

/* ===== 帮助提示 / 数据库弹窗令牌桥接 ===== */
.help-tip-btn{position:relative;display:inline-flex;align-items:center;justify-content:center;width:16px;height:16px;border-radius:50%;border:1px solid var(--ub-border);background:transparent;color:var(--ub-text-muted);font-size:10px;font-weight:bold;cursor:help;flex-shrink:0;line-height:1;transition:all .2s}
.help-tip-btn:hover{border-color:var(--ub-accent);color:var(--ub-accent)}
.help-tooltip-global{position:fixed;z-index:100000;max-width:260px;padding:10px 14px;border-radius:8px;background:var(--ub-popup-bg,#1e2028);border:1px solid var(--ub-border);color:var(--ub-text,#e8eaed);font-size:11px;line-height:1.6;white-space:pre-line;pointer-events:none;box-shadow:0 6px 20px rgba(0,0,0,0.35)}
.db-viewer-popup,.db-row-detail-popup,.db-confirm-popup{--card-light:var(--card)}
` + baseCSS + /* css */ `
/* 角色中枢 / 剧情回顾：酒馆原生主题桥接 */
.char-hub-theme-tavern,.chronicle-reader-theme-tavern{
  --hub-bg:var(--ub-popup-bg,#1e2028);
  --hub-panel:var(--panel-bg,#262934);
  --hub-line:var(--ub-border);
  --hub-ink:var(--ub-text);
  --hub-muted:var(--ub-text-muted);
  --hub-accent:var(--ub-accent);
  --hub-soft:rgba(255,255,255,0.05);
  --hub-day:transparent;
  --hub-night:rgba(255,255,255,0.06);
  --hub-night-ink:var(--ub-text);
  --hub-pref:var(--ub-accent);
}
`;
