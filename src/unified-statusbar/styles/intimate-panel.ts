// ===== 生理 · 孕程 · 淫纹 · era 私密开发面板与状态胶囊样式（全 8 风格深度主题化 + 宿主隔离） =====
export const INTIMATE_PANEL_CSS = `
/* =====================================================================
   一、状态栏内联生理胶囊（随 8 大主题与浅/深色自适应）
   ===================================================================== */
.ub-intimate-capsules {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  margin-top: 4px;
  margin-bottom: 4px;
}
.ub-intimate-capsule {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  padding: 2px 7px;
  border-radius: 999px;
  font-size: 10.5px;
  line-height: 1.35;
  border: 1px solid var(--ub-border, rgba(255,255,255,0.18));
  background: var(--ub-surface, rgba(28,30,38,0.82));
  color: var(--ub-text, #e8eaed);
  cursor: pointer;
  font-family: inherit;
  transition: border-color .15s ease, transform .12s ease, opacity .15s ease;
}
.ub-intimate-capsule:hover {
  border-color: var(--ub-accent, #e09f5a);
  transform: translateY(-1px);
}
.ub-intimate-capsule--ovul {
  border-color: rgba(232, 121, 160, 0.7);
  background: rgba(232, 121, 160, 0.14);
  color: #f3a6c2;
}
.ub-intimate-capsule--preg {
  border-color: rgba(240, 184, 64, 0.75);
  background: rgba(240, 184, 64, 0.14);
  color: #f5cd70;
}
.ub-intimate-capsule--period {
  border-color: rgba(224, 86, 102, 0.65);
  background: rgba(224, 86, 102, 0.14);
  color: #f1909c;
}
.ub-intimate-capsule--tattoo {
  border-color: rgba(175, 122, 215, 0.7);
  background: rgba(175, 122, 215, 0.14);
  color: #d0a8ef;
}
.ub-intimate-capsule--era {
  border-color: rgba(99, 181, 180, 0.65);
  background: rgba(99, 181, 180, 0.14);
  color: #8dd4d3;
}
#ac-content:not(.dark) .book:not(.dark-mode) .ub-intimate-capsule,
.minimal-container:not(.dark-mode) .ub-intimate-capsule,
#ac-statusbar-wrapper.style-tavern:not(.dark) .ub-intimate-capsule {
  background: rgba(255, 255, 255, 0.88);
  border-color: rgba(60, 50, 45, 0.22);
  color: #3a302b;
}
#ac-content:not(.dark) .book:not(.dark-mode) .ub-intimate-capsule--ovul,
.minimal-container:not(.dark-mode) .ub-intimate-capsule--ovul,
#ac-statusbar-wrapper.style-tavern:not(.dark) .ub-intimate-capsule--ovul {
  background: rgba(232, 121, 160, 0.14);
  border-color: rgba(196, 69, 118, 0.45);
  color: #a82c5c;
}
#ac-content:not(.dark) .book:not(.dark-mode) .ub-intimate-capsule--preg,
.minimal-container:not(.dark-mode) .ub-intimate-capsule--preg,
#ac-statusbar-wrapper.style-tavern:not(.dark) .ub-intimate-capsule--preg {
  background: rgba(240, 184, 64, 0.16);
  border-color: rgba(180, 122, 14, 0.45);
  color: #8b5a05;
}
#ac-content:not(.dark) .book:not(.dark-mode) .ub-intimate-capsule--period,
.minimal-container:not(.dark-mode) .ub-intimate-capsule--period,
#ac-statusbar-wrapper.style-tavern:not(.dark) .ub-intimate-capsule--period {
  background: rgba(224, 86, 102, 0.14);
  border-color: rgba(188, 52, 68, 0.45);
  color: #a32636;
}
#ac-content:not(.dark) .book:not(.dark-mode) .ub-intimate-capsule--tattoo,
.minimal-container:not(.dark-mode) .ub-intimate-capsule--tattoo,
#ac-statusbar-wrapper.style-tavern:not(.dark) .ub-intimate-capsule--tattoo {
  background: rgba(175, 122, 215, 0.14);
  border-color: rgba(126, 68, 172, 0.45);
  color: #6a2f96;
}
#ac-content:not(.dark) .book:not(.dark-mode) .ub-intimate-capsule--era,
.minimal-container:not(.dark-mode) .ub-intimate-capsule--era,
#ac-statusbar-wrapper.style-tavern:not(.dark) .ub-intimate-capsule--era {
  background: rgba(99, 181, 180, 0.15);
  border-color: rgba(42, 126, 125, 0.45);
  color: #1f6665;
}
/* 各主题胶囊几何与字体微调 */
#ac-statusbar-wrapper.style-ancient .ub-intimate-capsule { border-radius: 3px; }
#ac-statusbar-wrapper.style-xianxia .ub-intimate-capsule { border-radius: 6px; }
#ac-statusbar-wrapper.style-minimal .ub-intimate-capsule { border-radius: 2px; font-family: "Inter", system-ui, sans-serif; letter-spacing: .3px; }
#ac-statusbar-wrapper.style-bridge .ub-intimate-capsule { border-radius: 0; font-family: var(--bridge-font-data, "IBM Plex Mono", monospace); font-size: 10px; letter-spacing: .4px; }
#ac-statusbar-wrapper.style-ios .ub-intimate-capsule { border-radius: 999px; font-family: var(--ios-font, system-ui, sans-serif); font-weight: 500; }
#ac-statusbar-wrapper.style-sweet .ub-intimate-capsule { border-radius: 999px; font-weight: 600; }
#ac-statusbar-wrapper.style-tavern .ub-intimate-capsule { border-radius: 999px; }

/* =====================================================================
   二、监测面板基础结构与宿主防泄漏盾（--ubi-* 语义令牌驱动）
   ===================================================================== */
.ub-intimate-modal,
.ub-intimate-modal *,
.ub-intimate-modal *::before,
.ub-intimate-modal *::after {
  box-sizing: border-box;
}

.ub-intimate-modal {
  /* 默认回退令牌（深色中性 Bento） */
  --ubi-backdrop: rgba(0, 0, 0, 0.56);
  --ubi-bg: #1e2028;
  --ubi-head-bg: #252832;
  --ubi-head-border: rgba(255, 255, 255, 0.14);
  --ubi-toolbar-bg: rgba(255, 255, 255, 0.02);
  --ubi-card-bg: #252832;
  --ubi-subcard-bg: rgba(16, 18, 24, 0.52);
  --ubi-ctrl-bg: #2b2f3b;
  --ubi-stage-bg: radial-gradient(circle at 46% 52%, rgba(120, 62, 84, 0.42), rgba(26, 18, 24, 0.94) 76%);
  --ubi-stage-border: rgba(214, 142, 166, 0.24);
  --ubi-border: rgba(255, 255, 255, 0.14);
  --ubi-border-strong: rgba(255, 255, 255, 0.28);
  --ubi-text: #e8eaed;
  --ubi-muted: rgba(220, 224, 232, 0.72);
  --ubi-accent: #e09f5a;
  --ubi-accent-soft: rgba(224, 159, 90, 0.15);
  --ubi-accent-ink: #1a1816;
  --ubi-rose: #ec8eb2;
  --ubi-rose-soft: rgba(236, 142, 178, 0.18);
  --ubi-rose-ink: #ffd8e6;
  --ubi-gold: #f5cd70;
  --ubi-gold-soft: rgba(245, 205, 112, 0.16);
  --ubi-track: rgba(255, 255, 255, 0.14);
  --ubi-fill: linear-gradient(90deg, #e88ca8, #f8c6d6);
  --ubi-day-bg: rgba(128, 128, 128, 0.18);
  --ubi-day-text: rgba(235, 238, 244, 0.72);
  --ubi-today-ring: #ffffff;
  --ubi-radius-dlg: 12px;
  --ubi-radius-card: 10px;
  --ubi-radius-sub: 8px;
  --ubi-radius-ctrl: 6px;
  --ubi-font: system-ui, -apple-system, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif;
  --ubi-title-font: inherit;
  --ubi-data-font: inherit;
  --ubi-shadow: 0 18px 48px rgba(0, 0, 0, 0.45);
  --ubi-ring-inner: rgba(20, 22, 28, 0.85);
  --ubi-stamp-bg: rgba(84, 32, 48, 0.88);
  --ubi-stamp-border: rgba(244, 152, 178, 0.72);
  --ubi-stamp-ink: #ffd6e2;
  --ubi-sfx-shadow: 0 2px 8px rgba(0, 0, 0, 0.65);

  position: fixed;
  inset: 0;
  z-index: 10050;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--ubi-backdrop);
  backdrop-filter: blur(4px);
  -webkit-backdrop-filter: blur(4px);
  padding: 12px;
  font-family: var(--ubi-font);
  color: var(--ubi-text);
}

/* 宿主表单控件隔离盾 */
.ub-intimate-modal button {
  appearance: none;
  -webkit-appearance: none;
  margin: 0;
  float: none;
  width: auto;
  min-width: 0;
  text-transform: none;
  text-shadow: none;
  box-shadow: none;
  font-family: inherit;
  line-height: 1.35;
}
.ub-intimate-modal select {
  margin: 0;
  width: auto;
  min-width: 0;
  max-width: 100%;
  box-shadow: none;
  text-shadow: none;
  font-family: inherit;
  line-height: 1.35;
  color-scheme: inherit;
}
.ub-intimate-modal select option {
  background: var(--ubi-card-bg);
  color: var(--ubi-text);
}

.ub-intimate-dialog {
  width: min(860px, 100%);
  max-height: 90vh;
  max-height: 90dvh;
  display: flex;
  flex-direction: column;
  border-radius: var(--ubi-radius-dlg);
  border: 1px solid var(--ubi-border);
  background: var(--ubi-bg);
  color: var(--ubi-text);
  font-family: var(--ubi-font);
  box-shadow: var(--ubi-shadow);
  overflow: hidden;
  position: relative;
}
.ub-intimate-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 12px 16px;
  border-bottom: 1px solid var(--ubi-head-border);
  background: var(--ubi-head-bg);
  flex-shrink: 0;
}
.ub-intimate-title {
  font-family: var(--ubi-title-font);
  font-size: 14.5px;
  font-weight: 700;
  color: var(--ubi-accent);
  letter-spacing: 0.4px;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.ub-intimate-close {
  border: 1px solid var(--ubi-border);
  background: var(--ubi-ctrl-bg);
  color: var(--ubi-text);
  border-radius: var(--ubi-radius-ctrl);
  width: 28px;
  height: 28px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  font-size: 16px;
  flex-shrink: 0;
  transition: border-color .15s ease, color .15s ease, background .15s ease;
}
.ub-intimate-close:hover {
  border-color: var(--ubi-accent);
  color: var(--ubi-accent);
  background: var(--ubi-accent-soft);
}
.ub-intimate-toolbar {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  align-items: center;
  padding: 9px 16px;
  border-bottom: 1px solid var(--ubi-border);
  background: var(--ubi-toolbar-bg);
  flex-shrink: 0;
}
.ub-intimate-toolbar select,
.ub-intimate-section select {
  padding: 4px 22px 4px 8px;
  border-radius: var(--ubi-radius-ctrl);
  border: 1px solid var(--ubi-border);
  background: var(--ubi-ctrl-bg);
  color: var(--ubi-text);
  font-size: 11.5px;
  cursor: pointer;
  outline: none;
  transition: border-color .15s ease;
}
.ub-intimate-modal input[type="text"],
.ub-intimate-modal input[type="number"] {
  margin: 0;
  padding: 4px 8px;
  border-radius: var(--ubi-radius-ctrl);
  border: 1px solid var(--ubi-border);
  background: var(--ubi-ctrl-bg);
  color: var(--ubi-text);
  font-size: 11.5px;
  font-family: inherit;
  box-shadow: none;
  outline: none;
  min-width: 0;
  width: 100%;
}
.ub-intimate-modal input[type="text"]:focus,
.ub-intimate-modal input[type="number"]:focus {
  border-color: var(--ubi-accent);
}
.ub-intimate-modal input[type="checkbox"] {
  margin: 0;
  accent-color: var(--ubi-accent);
}
.ub-intimate-edit-form {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.ub-intimate-edit-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(170px, 1fr));
  gap: 8px;
}
.ub-intimate-edit-row {
  display: flex;
  flex-direction: column;
  align-items: stretch;
  justify-content: flex-start;
  gap: 4px;
  font-size: 11px;
  color: var(--ubi-text-muted);
}
.ub-intimate-edit-row > span {
  font-weight: 600;
  line-height: 1.3;
  min-height: 15px;
  margin: 0;
}
.ub-intimate-edit-row select,
.ub-intimate-edit-row input[type="text"],
.ub-intimate-edit-row input[type="number"] {
  width: 100%;
  height: 30px;
  min-height: 30px;
  line-height: 20px;
  margin: 0 !important;
  box-sizing: border-box;
}
.ub-intimate-edit-zone select,
.ub-intimate-edit-zone input,
.ub-intimate-edit-first-row input {
  height: 28px;
  min-height: 28px;
  margin: 0 !important;
  box-sizing: border-box;
}
.ub-intimate-edit-checks {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  align-items: center;
  padding-top: 2px;
}
.ub-intimate-edit-check {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 11.5px;
  color: var(--ubi-text);
  cursor: pointer;
}
.ub-intimate-edit-zones {
  grid-template-columns: repeat(auto-fit, minmax(145px, 1fr));
}
.ub-intimate-edit-zone {
  display: flex;
  flex-direction: column;
  gap: 5px;
  padding: 7px 8px;
  border-radius: var(--ubi-radius-ctrl);
  border: 1px solid var(--ubi-border);
  background: var(--ubi-ctrl-bg);
}
.ub-intimate-edit-zone-name {
  font-size: 11.5px;
  font-weight: 700;
  color: var(--ubi-accent);
}
.ub-intimate-edit-inline {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 11px;
  color: var(--ubi-text-muted);
}
.ub-intimate-edit-firsts {
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
}
.ub-intimate-edit-first-row {
  display: grid;
  grid-template-columns: 46px 1fr 1fr;
  gap: 6px;
  align-items: center;
  font-size: 11.5px;
  font-weight: 600;
  color: var(--ubi-text);
}
.ub-intimate-edit-actions {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  padding-top: 4px;
}
.ub-intimate-edit-actions button {
  padding: 6px 16px;
  border-radius: var(--ubi-radius-ctrl);
  border: 1px solid var(--ubi-border);
  background: var(--ubi-ctrl-bg);
  color: var(--ubi-text);
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
}
.ub-intimate-edit-actions button.ub-intimate-btn-primary {
  border-color: var(--ubi-accent);
  background: var(--ubi-accent-soft);
  color: var(--ubi-accent);
}
.ub-intimate-toolbar select:hover,
.ub-intimate-section select:hover,
.ub-intimate-toolbar select:focus,
.ub-intimate-section select:focus {
  border-color: var(--ubi-accent);
}
.ub-intimate-toolbar button,
.ub-intimate-section button {
  padding: 4px 10px;
  border-radius: var(--ubi-radius-ctrl);
  border: 1px solid var(--ubi-border);
  background: var(--ubi-ctrl-bg);
  color: var(--ubi-text);
  font-size: 11.5px;
  cursor: pointer;
  transition: border-color .15s ease, color .15s ease, background .15s ease;
}
.ub-intimate-toolbar button:hover,
.ub-intimate-section button:hover {
  border-color: var(--ubi-accent);
  color: var(--ubi-accent);
}
.ub-intimate-toolbar button.active,
.ub-intimate-chip.on {
  border-color: var(--ubi-accent);
  background: var(--ubi-accent-soft);
  color: var(--ubi-accent);
  font-weight: 600;
}
.ub-intimate-body {
  padding: 12px 16px 16px;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 12px;
  flex: 1 1 auto;
  min-height: 0;
}
.ub-intimate-body::-webkit-scrollbar { width: 5px; }
.ub-intimate-body::-webkit-scrollbar-track { background: transparent; }
.ub-intimate-body::-webkit-scrollbar-thumb { background: var(--ubi-border); border-radius: 999px; }
.ub-intimate-body::-webkit-scrollbar-thumb:hover { background: var(--ubi-border-strong); }

.ub-intimate-section {
  border: 1px solid var(--ubi-border);
  border-radius: var(--ubi-radius-card);
  padding: 11px 13px;
  background: var(--ubi-card-bg);
  color: var(--ubi-text);
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.ub-intimate-section-title {
  font-family: var(--ubi-title-font);
  font-size: 12.5px;
  font-weight: 700;
  color: var(--ubi-accent);
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
.ub-intimate-strip {
  display: grid;
  grid-template-columns: repeat(28, minmax(0, 1fr));
  gap: 2px;
}
.ub-intimate-day {
  height: 17px;
  border-radius: 3px;
  font-size: 8.5px;
  font-family: var(--ubi-data-font);
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--ubi-day-bg);
  color: var(--ubi-day-text);
}
.ub-intimate-day.period { background: rgba(214, 76, 94, 0.72); color: #fff; }
.ub-intimate-day.follicular { background: rgba(74, 158, 156, 0.36); color: var(--ubi-text); }
.ub-intimate-day.ovulation { background: rgba(218, 96, 146, 0.78); color: #fff; }
.ub-intimate-day.luteal { background: rgba(160, 128, 86, 0.38); color: var(--ubi-text); }
.ub-intimate-day.today { outline: 2px solid var(--ubi-today-ring); font-weight: 700; z-index: 1; }
.ub-intimate-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 8px;
}
.ub-intimate-bar-row {
  display: flex;
  flex-direction: column;
  gap: 4px;
  font-size: 11px;
  color: var(--ubi-text);
}
.ub-intimate-bar-head {
  display: flex;
  justify-content: space-between;
  gap: 4px;
  font-family: var(--ubi-data-font);
}
.ub-intimate-bar-track {
  height: 6px;
  border-radius: 999px;
  background: var(--ubi-track);
  overflow: hidden;
}
.ub-intimate-bar-fill {
  height: 100%;
  border-radius: 999px;
  background: var(--ubi-fill);
}
.ub-intimate-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
}
.ub-intimate-plaque {
  padding: 6px 9px;
  border-radius: var(--ubi-radius-sub);
  border: 1px solid var(--ubi-border);
  background: var(--ubi-subcard-bg);
  color: var(--ubi-text);
  font-size: 11px;
}

/* 三环总览卡 */
.ub-intimate-rings {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10px;
}
@media (max-width: 560px) {
  .ub-intimate-rings { grid-template-columns: 1fr; }
}
.ub-intimate-ring-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 13px 10px;
  border-radius: var(--ubi-radius-card);
  border: 1px solid var(--ubi-border);
  background: var(--ubi-card-bg);
  color: var(--ubi-text);
}
.ub-intimate-ring-title {
  font-family: var(--ubi-title-font);
  font-size: 12px;
  font-weight: 700;
  color: var(--ubi-text);
  letter-spacing: 0.4px;
}
.ub-intimate-ring-circle {
  width: 96px;
  height: 96px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  text-align: center;
  padding: 8px;
  border: 2px solid var(--ubi-rose);
  box-shadow: inset 0 0 0 3px var(--ubi-ring-inner), inset 0 0 0 4.5px color-mix(in srgb, var(--ubi-rose) 55%, transparent);
  background: var(--ubi-rose-soft);
  color: var(--ubi-text);
  font-family: var(--ubi-data-font);
  font-size: 13px;
  font-weight: 700;
  line-height: 1.25;
}
.ub-intimate-ring-circle.is-preg {
  border-color: var(--ubi-gold);
  box-shadow: inset 0 0 0 3px var(--ubi-ring-inner), inset 0 0 0 4.5px color-mix(in srgb, var(--ubi-gold) 55%, transparent);
  background: var(--ubi-gold-soft);
  color: var(--ubi-text);
}
.ub-intimate-ring-circle.is-filled {
  border-color: var(--ubi-accent);
  box-shadow: inset 0 0 0 3px var(--ubi-ring-inner), inset 0 0 0 4.5px color-mix(in srgb, var(--ubi-accent) 55%, transparent);
  background: var(--ubi-accent-soft);
}
.ub-intimate-ring-sub {
  font-size: 11px;
  color: var(--ubi-muted);
  text-align: center;
}

/* 胎内监测主卡片 */
.ub-intimate-unified-card {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 10px;
  border-radius: var(--ubi-radius-card);
  border: 1px solid var(--ubi-border);
  background: var(--ubi-subcard-bg);
}
.ub-intimate-unified-stage {
  position: relative;
  height: 236px;
  border-radius: var(--ubi-radius-sub);
  overflow: hidden;
  border: 1px solid var(--ubi-stage-border);
  background: var(--ubi-stage-bg);
  display: flex;
  align-items: flex-end;
  justify-content: center;
}
.ub-intimate-art-pair {
  position: relative;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  width: 100%;
  height: 100%;
  max-width: 100%;
}
.ub-intimate-belly-img {
  height: 94%;
  max-width: 56%;
  object-fit: contain;
  display: block;
  position: relative;
  z-index: 1;
  filter: drop-shadow(0 6px 18px rgba(0, 0, 0, 0.35));
}
.ub-intimate-cutaway-img {
  position: relative;
  margin-left: -24px;
  margin-bottom: 12px;
  width: 112px;
  max-height: 150px;
  object-fit: contain;
  pointer-events: none;
  flex-shrink: 0;
  z-index: 2;
  filter: drop-shadow(0 4px 14px rgba(0, 0, 0, 0.5));
}
.ub-intimate-stage-stamp {
  position: absolute;
  left: 12px;
  top: 12px;
  padding: 3px 9px;
  border-radius: var(--ubi-radius-ctrl);
  border: 1px solid var(--ubi-stamp-border);
  background: var(--ubi-stamp-bg);
  color: var(--ubi-stamp-ink);
  font-size: 11px;
  font-weight: 700;
  transform: rotate(-3deg);
  letter-spacing: 0.4px;
}
.ub-intimate-stage-sfx {
  position: absolute;
  right: 14px;
  top: 14px;
  color: var(--ubi-rose-ink);
  font-size: 14px;
  font-weight: 700;
  text-shadow: var(--ubi-sfx-shadow);
  pointer-events: none;
}
.ub-intimate-tattoo-badge {
  position: absolute;
  left: 14px;
  bottom: 12px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 5px;
  font-size: 11px;
  font-weight: 600;
  color: var(--ubi-rose-ink);
  text-shadow: var(--ubi-sfx-shadow);
}
.ub-intimate-tattoo-ring {
  width: 96px;
  height: 96px;
  border-radius: 50%;
  border: 2px solid var(--ubi-stamp-border);
  background: var(--ubi-stamp-bg);
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  padding: 0;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.32), inset 0 0 18px var(--ubi-rose-soft);
}
.ub-intimate-tattoo-ring img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}
.ub-intimate-tattoo-sprite {
  width: 100%;
  height: 100%;
  background-repeat: no-repeat;
  background-size: 500% 200%;
}
.ub-intimate-subframe {
  position: absolute;
  right: 12px;
  top: 38px;
  width: 74px;
  height: 90px;
  object-fit: contain;
  transform: rotate(3deg);
  filter: drop-shadow(0 2px 8px rgba(0, 0, 0, 0.45));
  pointer-events: none;
  flex-shrink: 0;
  z-index: 3;
}
@media (max-width: 540px) {
  .ub-intimate-unified-stage {
    height: 220px;
    padding: 0;
  }
  .ub-intimate-art-pair {
    position: relative;
    display: block;
    width: 100%;
    height: 100%;
  }
  .ub-intimate-belly-img {
    position: absolute;
    left: 4px;
    bottom: 0;
    height: 92%;
    width: auto;
    max-width: 60%;
    object-fit: contain;
    object-position: left bottom;
    z-index: 1;
  }
  .ub-intimate-cutaway-img {
    position: absolute;
    right: 8px;
    bottom: 6px;
    width: min(36%, 116px);
    max-height: 68%;
    margin: 0;
    object-fit: contain;
    z-index: 2;
  }
  .ub-intimate-subframe {
    position: absolute;
    right: 8px;
    top: 34px;
    width: min(22%, 64px);
    max-height: 36%;
    margin: 0;
    object-fit: contain;
    z-index: 3;
    transform: rotate(3deg);
  }
  .ub-intimate-tattoo-badge {
    left: 8px;
    bottom: 8px;
    z-index: 4;
  }
  .ub-intimate-tattoo-ring {
    width: 64px;
    height: 64px;
  }
  .ub-intimate-stage-stamp {
    left: 8px;
    top: 8px;
    z-index: 5;
  }
  .ub-intimate-stage-sfx {
    right: 10px;
    top: 8px;
    z-index: 5;
    font-size: 12.5px;
  }
}
.ub-intimate-stage-meta {
  display: flex;
  flex-direction: column;
  gap: 5px;
}
.ub-intimate-stage-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
.ub-intimate-stage-title {
  font-family: var(--ubi-title-font);
  font-size: 13.5px;
  font-weight: 700;
  color: var(--ubi-text);
}
.ub-intimate-stage-hot {
  font-size: 10.5px;
  color: var(--ubi-rose);
  padding: 1px 8px;
  border-radius: 999px;
  border: 1px solid color-mix(in srgb, var(--ubi-rose) 52%, transparent);
  background: var(--ubi-rose-soft);
  font-weight: 600;
}
.ub-intimate-stage-sub {
  font-size: 11px;
  color: var(--ubi-muted);
  font-family: var(--ubi-data-font);
}
.ub-intimate-fill-track {
  height: 6px;
  border-radius: 999px;
  background: var(--ubi-track);
  overflow: hidden;
}
.ub-intimate-fill-bar {
  height: 100%;
  border-radius: 999px;
  background: var(--ubi-fill);
}
.ub-intimate-commentary {
  padding: 9px 12px;
  border-radius: var(--ubi-radius-sub);
  border: 1px solid var(--ubi-border);
  border-left: 3px solid var(--ubi-accent);
  background: var(--ubi-card-bg);
  color: var(--ubi-text);
  font-size: 12px;
  line-height: 1.6;
}
.ub-intimate-stats-4 {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 6px;
}
@media (max-width: 520px) {
  .ub-intimate-stats-4 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .ub-intimate-cutaway-img { width: 90px; margin-left: -10px; }
}
.ub-intimate-stat-cell {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 7px 9px;
  border-radius: var(--ubi-radius-sub);
  border: 1px solid var(--ubi-border);
  background: var(--ubi-card-bg);
}
.ub-intimate-stat-cell span {
  font-size: 10px;
  color: var(--ubi-muted);
}
.ub-intimate-stat-cell b {
  font-size: 12px;
  font-family: var(--ubi-data-font);
  color: var(--ubi-text);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* =====================================================================
   三、8 大前端风格专属皮肤（浅色 + 深色双态）
   ===================================================================== */

/* 1. tavern · 酒馆原生（SmartTheme 跟随宿主） */
.ub-intimate-modal.ub-intimate-theme-tavern {
  --ubi-bg: color-mix(in srgb, var(--SmartThemeBlurTintColor, #f7f6f2) 95%, #ffffff);
  --ubi-head-bg: color-mix(in srgb, var(--SmartThemeChatTintColor, #efede7) 96%, #ffffff);
  --ubi-head-border: var(--SmartThemeBorderColor, rgba(0, 0, 0, 0.14));
  --ubi-toolbar-bg: color-mix(in srgb, var(--SmartThemeChatTintColor, #eae6dc) 75%, transparent);
  --ubi-card-bg: color-mix(in srgb, var(--SmartThemeChatTintColor, #f2efe9) 96%, #ffffff);
  --ubi-subcard-bg: color-mix(in srgb, var(--SmartThemeBlurTintColor, #e8e4da) 94%, #ffffff);
  --ubi-ctrl-bg: #ffffff;
  --ubi-stage-bg: radial-gradient(circle at 48% 52%, #efe3e0, #d8cbc7 78%);
  --ubi-stage-border: var(--SmartThemeBorderColor, rgba(0, 0, 0, 0.14));
  --ubi-border: var(--SmartThemeBorderColor, rgba(0, 0, 0, 0.14));
  --ubi-border-strong: rgba(0, 0, 0, 0.28);
  --ubi-text: var(--SmartThemeBodyColor, #1f1f23);
  --ubi-muted: var(--SmartThemeEmColor, #5a5a63);
  --ubi-accent: var(--SmartThemeQuoteColor, #b36a27);
  --ubi-accent-soft: color-mix(in srgb, var(--SmartThemeQuoteColor, #b36a27) 14%, transparent);
  --ubi-accent-ink: #ffffff;
  --ubi-rose: #c24b76;
  --ubi-rose-soft: rgba(194, 75, 118, 0.12);
  --ubi-rose-ink: #fff4f8;
  --ubi-gold: #b07814;
  --ubi-gold-soft: rgba(176, 120, 20, 0.14);
  --ubi-track: rgba(0, 0, 0, 0.12);
  --ubi-fill: linear-gradient(90deg, var(--SmartThemeQuoteColor, #b36a27), #d96b92);
  --ubi-day-bg: rgba(0, 0, 0, 0.08);
  --ubi-day-text: #4c4c54;
  --ubi-today-ring: var(--SmartThemeQuoteColor, #b36a27);
  --ubi-ring-inner: #ffffff;
  --ubi-stamp-bg: rgba(58, 36, 44, 0.84);
  --ubi-stamp-border: rgba(244, 158, 186, 0.72);
  --ubi-stamp-ink: #ffe6ee;
  --ubi-font: var(--SmartThemeFontFamily, system-ui, -apple-system, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif);
}
.ub-intimate-modal.ub-intimate-theme-tavern.dark {
  --ubi-bg: color-mix(in srgb, var(--SmartThemeBlurTintColor, #1e2028) 95%, #16181f);
  --ubi-head-bg: color-mix(in srgb, var(--SmartThemeChatTintColor, #252832) 96%, #181a20);
  --ubi-head-border: var(--SmartThemeBorderColor, rgba(255, 255, 255, 0.15));
  --ubi-toolbar-bg: rgba(0, 0, 0, 0.16);
  --ubi-card-bg: color-mix(in srgb, var(--SmartThemeChatTintColor, #252832) 94%, #1a1c24);
  --ubi-subcard-bg: rgba(16, 18, 24, 0.56);
  --ubi-ctrl-bg: color-mix(in srgb, var(--SmartThemeChatTintColor, #2c303c) 96%, #181a20);
  --ubi-stage-bg: radial-gradient(circle at 46% 52%, rgba(96, 56, 72, 0.42), rgba(20, 20, 28, 0.94) 76%);
  --ubi-stage-border: var(--SmartThemeBorderColor, rgba(255, 255, 255, 0.14));
  --ubi-border: var(--SmartThemeBorderColor, rgba(255, 255, 255, 0.15));
  --ubi-border-strong: rgba(255, 255, 255, 0.3);
  --ubi-text: var(--SmartThemeBodyColor, #e8eaed);
  --ubi-muted: var(--SmartThemeEmColor, rgba(220, 224, 232, 0.72));
  --ubi-accent: var(--SmartThemeQuoteColor, #e09f5a);
  --ubi-accent-soft: color-mix(in srgb, var(--SmartThemeQuoteColor, #e09f5a) 16%, transparent);
  --ubi-accent-ink: #1a1816;
  --ubi-rose: #ec8eb2;
  --ubi-rose-soft: rgba(236, 142, 178, 0.16);
  --ubi-rose-ink: #ffd8e6;
  --ubi-gold: #f5cd70;
  --ubi-gold-soft: rgba(245, 205, 112, 0.16);
  --ubi-track: rgba(255, 255, 255, 0.14);
  --ubi-fill: linear-gradient(90deg, var(--SmartThemeQuoteColor, #e09f5a), #ec8eb2);
  --ubi-day-bg: rgba(255, 255, 255, 0.09);
  --ubi-day-text: rgba(232, 234, 237, 0.72);
  --ubi-today-ring: var(--SmartThemeQuoteColor, #e09f5a);
  --ubi-ring-inner: rgba(20, 22, 28, 0.9);
}

/* 2. ancient · 古风灵感（素绢朱印 / 墨夜竹简） */
.ub-intimate-modal.ub-intimate-theme-ancient {
  --ubi-backdrop: rgba(44, 24, 16, 0.52);
  --ubi-bg: #F8F4EA;
  --ubi-head-bg: linear-gradient(180deg, #F1EBDD, #F8F4EA);
  --ubi-head-border: #8b6e4e;
  --ubi-toolbar-bg: #EEE7D7;
  --ubi-card-bg: #FBF8F1;
  --ubi-subcard-bg: #F1EBDD;
  --ubi-ctrl-bg: #FDFBF6;
  --ubi-stage-bg: radial-gradient(circle at 46% 52%, #e6d7c4, #cbb79d 78%);
  --ubi-stage-border: #b8a388;
  --ubi-border: #C8B79E;
  --ubi-border-strong: #8b6e4e;
  --ubi-text: #29231D;
  --ubi-muted: #6C5E4E;
  --ubi-accent: #9F352D;
  --ubi-accent-soft: rgba(159, 53, 45, 0.1);
  --ubi-accent-ink: #FFF8F0;
  --ubi-rose: #b5362e;
  --ubi-rose-soft: rgba(181, 54, 46, 0.1);
  --ubi-rose-ink: #fff2eb;
  --ubi-gold: #a98126;
  --ubi-gold-soft: rgba(201, 168, 76, 0.16);
  --ubi-track: rgba(107, 66, 38, 0.16);
  --ubi-fill: linear-gradient(90deg, #9F352D, #c9a84c);
  --ubi-day-bg: rgba(139, 110, 78, 0.14);
  --ubi-day-text: #5A5045;
  --ubi-today-ring: #9F352D;
  --ubi-ring-inner: #FBF8F1;
  --ubi-stamp-bg: rgba(145, 42, 34, 0.88);
  --ubi-stamp-border: #e8c8b8;
  --ubi-stamp-ink: #fff6ed;
  --ubi-radius-dlg: 4px;
  --ubi-radius-card: 3px;
  --ubi-radius-sub: 3px;
  --ubi-radius-ctrl: 3px;
  --ubi-font: 'Noto Serif SC', 'Noto Serif CJK SC', 'Source Han Serif SC', 'Songti SC', serif;
  --ubi-title-font: 'Noto Serif SC', 'Source Han Serif SC', 'Songti SC', serif;
  --ubi-shadow: 0 12px 38px rgba(44, 24, 16, 0.34), 4px 4px 0 #8b6e4e;
}
.ub-intimate-modal.ub-intimate-theme-ancient .ub-intimate-head {
  border-bottom-width: 2px;
}
.ub-intimate-modal.ub-intimate-theme-ancient.dark {
  --ubi-backdrop: rgba(0, 0, 0, 0.64);
  --ubi-bg: #1B1916;
  --ubi-head-bg: linear-gradient(180deg, #25211C, #1B1916);
  --ubi-head-border: #7a6a48;
  --ubi-toolbar-bg: #221F1A;
  --ubi-card-bg: #23201B;
  --ubi-subcard-bg: #171512;
  --ubi-ctrl-bg: #2B271F;
  --ubi-stage-bg: radial-gradient(circle at 46% 52%, rgba(124, 62, 52, 0.44), rgba(22, 18, 15, 0.96) 76%);
  --ubi-stage-border: #5C5042;
  --ubi-border: #4A4034;
  --ubi-border-strong: #8B7761;
  --ubi-text: #E9E1D3;
  --ubi-muted: #B6A48D;
  --ubi-accent: #E16A5D;
  --ubi-accent-soft: rgba(225, 106, 93, 0.14);
  --ubi-rose: #d97a6c;
  --ubi-rose-soft: rgba(217, 122, 108, 0.16);
  --ubi-gold: #d4b060;
  --ubi-gold-soft: rgba(212, 176, 96, 0.16);
  --ubi-track: rgba(233, 225, 211, 0.14);
  --ubi-fill: linear-gradient(90deg, #E16A5D, #d4b060);
  --ubi-day-bg: rgba(233, 225, 211, 0.1);
  --ubi-day-text: #C9BBA8;
  --ubi-today-ring: #d4b060;
  --ubi-ring-inner: #23201B;
  --ubi-shadow: 0 14px 42px rgba(0, 0, 0, 0.52), 4px 4px 0 #5a4a30;
}

/* 3. xianxia · 云海仙踪（月白青玉 / 玄夜孤峰） */
.ub-intimate-modal.ub-intimate-theme-xianxia {
  --ubi-backdrop: rgba(18, 40, 34, 0.48);
  --ubi-bg: #F7FAF8;
  --ubi-head-bg: linear-gradient(175deg, #EEF5F1, #F7FAF8);
  --ubi-head-border: #8ab8a0;
  --ubi-toolbar-bg: #EBF2EE;
  --ubi-card-bg: #FBFEFC;
  --ubi-subcard-bg: #EDF4F0;
  --ubi-ctrl-bg: #FFFFFF;
  --ubi-stage-bg: radial-gradient(circle at 46% 52%, #dcebe3, #b9d2c5 78%);
  --ubi-stage-border: #8ab8a0;
  --ubi-border: #BFD4C8;
  --ubi-border-strong: #5a9078;
  --ubi-text: #17231E;
  --ubi-muted: #4D6A5E;
  --ubi-accent: #28735C;
  --ubi-accent-soft: rgba(40, 115, 92, 0.11);
  --ubi-accent-ink: #F7FAF8;
  --ubi-rose: #b85662;
  --ubi-rose-soft: rgba(184, 86, 98, 0.12);
  --ubi-rose-ink: #fff4f5;
  --ubi-gold: #b89848;
  --ubi-gold-soft: rgba(184, 152, 72, 0.15);
  --ubi-track: rgba(40, 115, 92, 0.15);
  --ubi-fill: linear-gradient(90deg, #28735C, #b89848);
  --ubi-day-bg: rgba(90, 144, 120, 0.14);
  --ubi-day-text: #355849;
  --ubi-today-ring: #28735C;
  --ubi-ring-inner: #FBFEFC;
  --ubi-stamp-bg: rgba(40, 115, 92, 0.88);
  --ubi-stamp-border: #d4c080;
  --ubi-stamp-ink: #f7faf8;
  --ubi-radius-dlg: 12px;
  --ubi-radius-card: 10px;
  --ubi-radius-sub: 8px;
  --ubi-radius-ctrl: 6px;
  --ubi-font: 'Noto Serif SC', 'Noto Serif CJK SC', 'Source Han Serif SC', 'Songti SC', serif;
  --ubi-title-font: 'Noto Serif SC', 'Source Han Serif SC', 'Songti SC', serif;
  --ubi-shadow: 0 12px 40px rgba(32, 68, 54, 0.24), 0 0 0 1px rgba(184, 152, 72, 0.28);
}
.ub-intimate-modal.ub-intimate-theme-xianxia.dark {
  --ubi-backdrop: rgba(4, 12, 10, 0.68);
  --ubi-bg: #151E1B;
  --ubi-head-bg: linear-gradient(175deg, #1E2B26, #151E1B);
  --ubi-head-border: #3a6050;
  --ubi-toolbar-bg: #1A2521;
  --ubi-card-bg: #1D2925;
  --ubi-subcard-bg: #121A17;
  --ubi-ctrl-bg: #23322D;
  --ubi-stage-bg: radial-gradient(circle at 46% 52%, rgba(48, 104, 86, 0.44), rgba(14, 24, 20, 0.96) 76%);
  --ubi-stage-border: #3a6050;
  --ubi-border: #2F4F42;
  --ubi-border-strong: #62B594;
  --ubi-text: #E3ECE7;
  --ubi-muted: #98B6A8;
  --ubi-accent: #62B594;
  --ubi-accent-soft: rgba(98, 181, 148, 0.14);
  --ubi-rose: #e08d9a;
  --ubi-rose-soft: rgba(224, 141, 154, 0.16);
  --ubi-gold: #d4c080;
  --ubi-gold-soft: rgba(212, 192, 128, 0.16);
  --ubi-track: rgba(227, 236, 231, 0.14);
  --ubi-fill: linear-gradient(90deg, #62B594, #d4c080);
  --ubi-day-bg: rgba(98, 181, 148, 0.12);
  --ubi-day-text: #B4CDC1;
  --ubi-today-ring: #d4c080;
  --ubi-ring-inner: #1D2925;
  --ubi-shadow: 0 14px 44px rgba(0, 0, 0, 0.56), 0 0 0 1px rgba(212, 192, 128, 0.22);
}

/* 4. flirtatious · 瑟瑟灵感（粉紫鎏光 / 暗夜魅粉） */
.ub-intimate-modal.ub-intimate-theme-flirtatious {
  --ubi-backdrop: rgba(34, 12, 30, 0.52);
  --ubi-bg: #fffafd;
  --ubi-head-bg: linear-gradient(135deg, #f3e4fa, #fde6f2);
  --ubi-head-border: #d9b8df;
  --ubi-toolbar-bg: #f8effa;
  --ubi-card-bg: #ffffff;
  --ubi-subcard-bg: #f7eef9;
  --ubi-ctrl-bg: #ffffff;
  --ubi-stage-bg: radial-gradient(circle at 46% 52%, #f4d2e8, #dfc3e8 78%);
  --ubi-stage-border: #d9b2dc;
  --ubi-border: #dfc6e4;
  --ubi-border-strong: #d060a0;
  --ubi-text: #34223f;
  --ubi-muted: #765c86;
  --ubi-accent: #c44a90;
  --ubi-accent-soft: rgba(208, 96, 160, 0.12);
  --ubi-accent-ink: #ffffff;
  --ubi-rose: #d060a0;
  --ubi-rose-soft: rgba(208, 96, 160, 0.14);
  --ubi-rose-ink: #fff4fa;
  --ubi-gold: #9050c0;
  --ubi-gold-soft: rgba(144, 80, 192, 0.13);
  --ubi-track: rgba(144, 80, 192, 0.14);
  --ubi-fill: linear-gradient(90deg, #d060a0, #9050c0);
  --ubi-day-bg: rgba(144, 80, 192, 0.1);
  --ubi-day-text: #654a78;
  --ubi-today-ring: #d060a0;
  --ubi-ring-inner: #ffffff;
  --ubi-stamp-bg: rgba(164, 52, 118, 0.88);
  --ubi-stamp-border: #f8cbe4;
  --ubi-stamp-ink: #fff6fc;
  --ubi-radius-dlg: 14px;
  --ubi-radius-card: 12px;
  --ubi-radius-sub: 10px;
  --ubi-radius-ctrl: 6px;
  --ubi-font: 'Noto Sans SC', 'PingFang SC', 'Microsoft YaHei', sans-serif;
  --ubi-title-font: 'Noto Serif SC', 'Songti SC', serif;
  --ubi-shadow: 0 14px 42px rgba(96, 36, 92, 0.28), 0 0 28px rgba(208, 96, 160, 0.18);
}
.ub-intimate-modal.ub-intimate-theme-flirtatious.dark {
  --ubi-backdrop: rgba(12, 4, 16, 0.68);
  --ubi-bg: #1c1620;
  --ubi-head-bg: linear-gradient(135deg, #2d1d33, #241628);
  --ubi-head-border: #4a2d52;
  --ubi-toolbar-bg: #221928;
  --ubi-card-bg: #251c2b;
  --ubi-subcard-bg: #19121e;
  --ubi-ctrl-bg: #2e2236;
  --ubi-stage-bg: radial-gradient(circle at 46% 52%, rgba(154, 62, 118, 0.45), rgba(24, 12, 28, 0.96) 76%);
  --ubi-stage-border: #5a3464;
  --ubi-border: #462b52;
  --ubi-border-strong: #ff89b3;
  --ubi-text: #f1e6f4;
  --ubi-muted: #bea4c6;
  --ubi-accent: #ff89b3;
  --ubi-accent-soft: rgba(255, 137, 179, 0.16);
  --ubi-rose: #ff89b3;
  --ubi-rose-soft: rgba(255, 137, 179, 0.16);
  --ubi-gold: #c894f6;
  --ubi-gold-soft: rgba(200, 148, 246, 0.16);
  --ubi-track: rgba(255, 255, 255, 0.14);
  --ubi-fill: linear-gradient(90deg, #ff89b3, #b478e8);
  --ubi-day-bg: rgba(255, 137, 179, 0.1);
  --ubi-day-text: #d0b8d6;
  --ubi-today-ring: #ff89b3;
  --ubi-ring-inner: #251c2b;
  --ubi-shadow: 0 18px 48px rgba(0, 0, 0, 0.56), 0 0 26px rgba(255, 106, 158, 0.18);
}

/* 5. sweet · 甜恋糖果（草莓奶昔 / 蓝莓夜） */
.ub-intimate-modal.ub-intimate-theme-sweet {
  --ubi-backdrop: rgba(88, 42, 62, 0.36);
  --ubi-bg: #fff9fb;
  --ubi-head-bg: linear-gradient(135deg, #ffe0ea, #f0e8ff, #e0fff0);
  --ubi-head-border: #ff8fab;
  --ubi-toolbar-bg: #fff2f6;
  --ubi-card-bg: #ffffff;
  --ubi-subcard-bg: #fff0f5;
  --ubi-ctrl-bg: #ffffff;
  --ubi-stage-bg: radial-gradient(circle at 46% 52%, #ffdce8, #f2dcf8 78%);
  --ubi-stage-border: #f5b8cc;
  --ubi-border: #f0d0dc;
  --ubi-border-strong: #ff8fab;
  --ubi-text: #5c3d4a;
  --ubi-muted: #936f7e;
  --ubi-accent: #e05c82;
  --ubi-accent-soft: rgba(255, 143, 171, 0.18);
  --ubi-accent-ink: #ffffff;
  --ubi-rose: #e87090;
  --ubi-rose-soft: rgba(255, 143, 171, 0.18);
  --ubi-rose-ink: #fff6f9;
  --ubi-gold: #8c6cd4;
  --ubi-gold-soft: rgba(200, 184, 240, 0.28);
  --ubi-track: rgba(255, 143, 171, 0.2);
  --ubi-fill: linear-gradient(90deg, #ff8fab, #b69cf0);
  --ubi-day-bg: rgba(255, 143, 171, 0.14);
  --ubi-day-text: #7a5264;
  --ubi-today-ring: #e05c82;
  --ubi-ring-inner: #ffffff;
  --ubi-stamp-bg: rgba(224, 92, 130, 0.9);
  --ubi-stamp-border: #ffe6ef;
  --ubi-stamp-ink: #ffffff;
  --ubi-radius-dlg: 20px;
  --ubi-radius-card: 16px;
  --ubi-radius-sub: 12px;
  --ubi-radius-ctrl: 999px;
  --ubi-font: 'Noto Sans SC', 'PingFang SC', 'Microsoft YaHei', sans-serif;
  --ubi-title-font: 'ZCOOL KuaiLe', 'Microsoft YaHei', 'PingFang SC', sans-serif;
  --ubi-shadow: 0 12px 36px rgba(188, 120, 148, 0.28);
}
.ub-intimate-modal.ub-intimate-theme-sweet .ub-intimate-dialog { border-width: 2px; }
.ub-intimate-modal.ub-intimate-theme-sweet .ub-intimate-head { border-bottom: 2px dashed var(--ubi-head-border); }
.ub-intimate-modal.ub-intimate-theme-sweet.dark {
  --ubi-backdrop: rgba(14, 6, 18, 0.66);
  --ubi-bg: #211926;
  --ubi-head-bg: linear-gradient(135deg, #3a1c2a, #2a2040);
  --ubi-head-border: #ff8fab;
  --ubi-toolbar-bg: #281e2f;
  --ubi-card-bg: #2a2030;
  --ubi-subcard-bg: #1e1623;
  --ubi-ctrl-bg: #34263b;
  --ubi-stage-bg: radial-gradient(circle at 46% 52%, rgba(180, 74, 114, 0.44), rgba(28, 18, 32, 0.96) 76%);
  --ubi-stage-border: #5a344c;
  --ubi-border: #46314a;
  --ubi-border-strong: #ff8fab;
  --ubi-text: #f1dfe8;
  --ubi-muted: #c6a8ba;
  --ubi-accent: #ff9ab6;
  --ubi-accent-soft: rgba(255, 143, 171, 0.2);
  --ubi-rose: #ff8fab;
  --ubi-rose-soft: rgba(255, 143, 171, 0.2);
  --ubi-gold: #c6b2f6;
  --ubi-gold-soft: rgba(160, 136, 208, 0.22);
  --ubi-track: rgba(255, 255, 255, 0.14);
  --ubi-fill: linear-gradient(90deg, #ff8fab, #b49cf0);
  --ubi-day-bg: rgba(255, 143, 171, 0.12);
  --ubi-day-text: #d8bac8;
  --ubi-today-ring: #ff9ab6;
  --ubi-ring-inner: #2a2030;
  --ubi-shadow: 0 14px 44px rgba(0, 0, 0, 0.52);
}

/* 6. minimal · 萦绕灵感（极简黑白报刊 / 暗黑极简） */
.ub-intimate-modal.ub-intimate-theme-minimal {
  --ubi-backdrop: rgba(0, 0, 0, 0.42);
  --ubi-bg: #ffffff;
  --ubi-head-bg: #ffffff;
  --ubi-head-border: #111111;
  --ubi-toolbar-bg: #f8f8f8;
  --ubi-card-bg: #ffffff;
  --ubi-subcard-bg: #fafafa;
  --ubi-ctrl-bg: #ffffff;
  --ubi-stage-bg: radial-gradient(circle at 46% 52%, #f0f0f0, #dedede 80%);
  --ubi-stage-border: #c0c0c0;
  --ubi-border: #c8c8c8;
  --ubi-border-strong: #111111;
  --ubi-text: #111111;
  --ubi-muted: #595959;
  --ubi-accent: #111111;
  --ubi-accent-soft: rgba(0, 0, 0, 0.08);
  --ubi-accent-ink: #ffffff;
  --ubi-rose: #c44569;
  --ubi-rose-soft: rgba(196, 69, 105, 0.1);
  --ubi-rose-ink: #ffffff;
  --ubi-gold: #8a6d3b;
  --ubi-gold-soft: rgba(138, 109, 59, 0.12);
  --ubi-track: rgba(0, 0, 0, 0.12);
  --ubi-fill: #111111;
  --ubi-day-bg: rgba(0, 0, 0, 0.07);
  --ubi-day-text: #555555;
  --ubi-today-ring: #111111;
  --ubi-ring-inner: #ffffff;
  --ubi-stamp-bg: rgba(17, 17, 17, 0.88);
  --ubi-stamp-border: #ffffff;
  --ubi-stamp-ink: #ffffff;
  --ubi-radius-dlg: 2px;
  --ubi-radius-card: 2px;
  --ubi-radius-sub: 2px;
  --ubi-radius-ctrl: 2px;
  --ubi-font: "Inter", "Noto Sans SC", system-ui, sans-serif;
  --ubi-title-font: "Noto Serif SC", "Songti SC", Georgia, serif;
  --ubi-shadow: 0 12px 32px rgba(0, 0, 0, 0.22);
}
.ub-intimate-modal.ub-intimate-theme-minimal .ub-intimate-title { letter-spacing: 1.5px; }
.ub-intimate-modal.ub-intimate-theme-minimal.dark {
  --ubi-backdrop: rgba(0, 0, 0, 0.68);
  --ubi-bg: #161616;
  --ubi-head-bg: #1a1a1a;
  --ubi-head-border: #666666;
  --ubi-toolbar-bg: #1c1c1c;
  --ubi-card-bg: #1e1e1e;
  --ubi-subcard-bg: #141414;
  --ubi-ctrl-bg: #262626;
  --ubi-stage-bg: radial-gradient(circle at 46% 52%, #2c2c2c, #141414 80%);
  --ubi-stage-border: #555555;
  --ubi-border: #444444;
  --ubi-border-strong: #d0d0d0;
  --ubi-text: #f0f0f0;
  --ubi-muted: #b0b0b0;
  --ubi-accent: #f0f0f0;
  --ubi-accent-soft: rgba(255, 255, 255, 0.12);
  --ubi-accent-ink: #111111;
  --ubi-rose: #ff7ba0;
  --ubi-rose-soft: rgba(255, 123, 160, 0.14);
  --ubi-gold: #e6c675;
  --ubi-gold-soft: rgba(230, 198, 117, 0.16);
  --ubi-track: rgba(255, 255, 255, 0.14);
  --ubi-fill: #e8e8e8;
  --ubi-day-bg: rgba(255, 255, 255, 0.08);
  --ubi-day-text: #b8b8b8;
  --ubi-today-ring: #ffffff;
  --ubi-ring-inner: #1e1e1e;
  --ubi-shadow: 0 14px 40px rgba(0, 0, 0, 0.56);
}

/* 7. bridge · 深空舰桥（晨雾舰桥 / 深空遥测 HUD） */
.ub-intimate-modal.ub-intimate-theme-bridge {
  --ubi-backdrop: rgba(7, 17, 22, 0.52);
  --ubi-bg: #edf5f5;
  --ubi-head-bg: linear-gradient(90deg, #c8dcde, #dbe8e9);
  --ubi-head-border: #3d6f76;
  --ubi-toolbar-bg: #e2eeef;
  --ubi-card-bg: #f7fbfb;
  --ubi-subcard-bg: #e7eff0;
  --ubi-ctrl-bg: #ffffff;
  --ubi-stage-bg: radial-gradient(circle at 46% 52%, #1d4a52, #0b2025 80%);
  --ubi-stage-border: #3d6f76;
  --ubi-border: #779ca2;
  --ubi-border-strong: #087f85;
  --ubi-text: #14353b;
  --ubi-muted: #4a6b72;
  --ubi-accent: #087f85;
  --ubi-accent-soft: rgba(8, 127, 133, 0.12);
  --ubi-accent-ink: #f7fbfb;
  --ubi-rose: #a9323f;
  --ubi-rose-soft: rgba(169, 50, 63, 0.12);
  --ubi-rose-ink: #dffaf8;
  --ubi-gold: #a65c00;
  --ubi-gold-soft: rgba(166, 92, 0, 0.14);
  --ubi-track: rgba(8, 127, 133, 0.16);
  --ubi-fill: linear-gradient(90deg, #087f85, #38b2b6);
  --ubi-day-bg: rgba(61, 111, 118, 0.14);
  --ubi-day-text: #2e565d;
  --ubi-today-ring: #087f85;
  --ubi-ring-inner: #f7fbfb;
  --ubi-stamp-bg: rgba(8, 36, 42, 0.9);
  --ubi-stamp-border: #77e5e0;
  --ubi-stamp-ink: #9af4ef;
  --ubi-radius-dlg: 0px;
  --ubi-radius-card: 0px;
  --ubi-radius-sub: 0px;
  --ubi-radius-ctrl: 0px;
  --ubi-font: "IBM Plex Sans", "DIN Alternate", "Noto Sans SC", "Microsoft YaHei UI", system-ui, sans-serif;
  --ubi-title-font: "IBM Plex Sans", "Noto Sans SC", sans-serif;
  --ubi-data-font: "IBM Plex Mono", "Consolas", "SFMono-Regular", monospace;
  --ubi-shadow: 0 18px 48px rgba(14, 42, 48, 0.34);
}
.ub-intimate-modal.ub-intimate-theme-bridge .ub-intimate-dialog {
  background-image:
    linear-gradient(rgba(61, 111, 118, 0.06) 1px, transparent 1px),
    linear-gradient(90deg, rgba(61, 111, 118, 0.06) 1px, transparent 1px);
  background-size: 20px 20px;
}
.ub-intimate-modal.ub-intimate-theme-bridge .ub-intimate-title { letter-spacing: 1px; }
.ub-intimate-modal.ub-intimate-theme-bridge .ub-intimate-title::after {
  content: ' / BIOMETRIC TELEMETRY';
  font-size: 10px;
  font-weight: 600;
  letter-spacing: 1.2px;
  opacity: 0.65;
  font-family: var(--ubi-data-font);
}
.ub-intimate-modal.ub-intimate-theme-bridge.dark {
  --ubi-backdrop: rgba(0, 6, 9, 0.74);
  --ubi-bg: #071116;
  --ubi-head-bg: linear-gradient(90deg, #16363d, #102b31);
  --ubi-head-border: #27515b;
  --ubi-toolbar-bg: #0a1a20;
  --ubi-card-bg: #0d2026;
  --ubi-subcard-bg: #071419;
  --ubi-ctrl-bg: #102b31;
  --ubi-stage-bg: radial-gradient(circle at 46% 52%, #133b42, #030e12 80%);
  --ubi-stage-border: #27515b;
  --ubi-border: #27515b;
  --ubi-border-strong: #77e5e0;
  --ubi-text: #d8edef;
  --ubi-muted: #7da0a5;
  --ubi-accent: #77e5e0;
  --ubi-accent-soft: rgba(119, 229, 224, 0.14);
  --ubi-accent-ink: #071116;
  --ubi-rose: #ff6f77;
  --ubi-rose-soft: rgba(255, 111, 119, 0.14);
  --ubi-rose-ink: #bcebea;
  --ubi-gold: #ffbd5a;
  --ubi-gold-soft: rgba(255, 189, 90, 0.14);
  --ubi-track: rgba(119, 229, 224, 0.15);
  --ubi-fill: linear-gradient(90deg, #77e5e0, #ffbd5a);
  --ubi-day-bg: rgba(119, 229, 224, 0.08);
  --ubi-day-text: #7da0a5;
  --ubi-today-ring: #77e5e0;
  --ubi-ring-inner: #0d2026;
  --ubi-shadow: 0 22px 58px rgba(0, 0, 0, 0.62);
}

/* 8. ios · 灵动玻璃（系统浅色 / 深色分组纯色卡） */
.ub-intimate-modal.ub-intimate-theme-ios {
  --ubi-backdrop: rgba(0, 0, 0, 0.32);
  --ubi-bg: #f2f2f7;
  --ubi-head-bg: rgba(255, 255, 255, 0.88);
  --ubi-head-border: rgba(60, 60, 67, 0.12);
  --ubi-toolbar-bg: #f2f2f7;
  --ubi-card-bg: #ffffff;
  --ubi-subcard-bg: rgba(120, 120, 128, 0.08);
  --ubi-ctrl-bg: #ffffff;
  --ubi-stage-bg: radial-gradient(circle at 46% 52%, #f5e6ed, #dfdce6 78%);
  --ubi-stage-border: rgba(60, 60, 67, 0.12);
  --ubi-border: rgba(60, 60, 67, 0.12);
  --ubi-border-strong: rgba(0, 122, 255, 0.5);
  --ubi-text: #1c1c1e;
  --ubi-muted: rgba(60, 60, 67, 0.62);
  --ubi-accent: #007aff;
  --ubi-accent-soft: rgba(0, 122, 255, 0.12);
  --ubi-accent-ink: #ffffff;
  --ubi-rose: #ff2d55;
  --ubi-rose-soft: rgba(255, 45, 85, 0.12);
  --ubi-rose-ink: #fff4f7;
  --ubi-gold: #ff9500;
  --ubi-gold-soft: rgba(255, 149, 0, 0.14);
  --ubi-track: rgba(120, 120, 128, 0.18);
  --ubi-fill: #ff2d55;
  --ubi-day-bg: rgba(120, 120, 128, 0.12);
  --ubi-day-text: #3c3c43;
  --ubi-today-ring: #007aff;
  --ubi-ring-inner: #ffffff;
  --ubi-stamp-bg: rgba(28, 28, 30, 0.8);
  --ubi-stamp-border: rgba(255, 255, 255, 0.6);
  --ubi-stamp-ink: #ffffff;
  --ubi-radius-dlg: 20px;
  --ubi-radius-card: 14px;
  --ubi-radius-sub: 12px;
  --ubi-radius-ctrl: 999px;
  --ubi-font: -apple-system, BlinkMacSystemFont, "SF Pro Text", "SF Pro Display", "PingFang SC", "Microsoft YaHei UI", system-ui, sans-serif;
  --ubi-title-font: var(--ubi-font);
  --ubi-shadow: 0 14px 42px rgba(0, 0, 0, 0.18);
}
.ub-intimate-modal.ub-intimate-theme-ios.dark {
  --ubi-backdrop: rgba(0, 0, 0, 0.52);
  --ubi-bg: #1c1c1e;
  --ubi-head-bg: rgba(28, 28, 30, 0.88);
  --ubi-head-border: rgba(235, 235, 245, 0.12);
  --ubi-toolbar-bg: #1c1c1e;
  --ubi-card-bg: #2c2c2e;
  --ubi-subcard-bg: #242426;
  --ubi-ctrl-bg: #3a3a3c;
  --ubi-stage-bg: radial-gradient(circle at 46% 52%, rgba(92, 54, 72, 0.45), rgba(24, 24, 26, 0.96) 76%);
  --ubi-stage-border: rgba(235, 235, 245, 0.14);
  --ubi-border: rgba(235, 235, 245, 0.12);
  --ubi-border-strong: rgba(10, 132, 255, 0.6);
  --ubi-text: #ffffff;
  --ubi-muted: rgba(235, 235, 245, 0.64);
  --ubi-accent: #0a84ff;
  --ubi-accent-soft: rgba(10, 132, 255, 0.2);
  --ubi-rose: #ff375f;
  --ubi-rose-soft: rgba(255, 55, 95, 0.18);
  --ubi-gold: #ff9f0a;
  --ubi-gold-soft: rgba(255, 159, 10, 0.18);
  --ubi-track: rgba(120, 120, 128, 0.34);
  --ubi-fill: #ff375f;
  --ubi-day-bg: rgba(120, 120, 128, 0.26);
  --ubi-day-text: rgba(235, 235, 245, 0.78);
  --ubi-today-ring: #0a84ff;
  --ubi-ring-inner: #2c2c2e;
  --ubi-shadow: 0 18px 48px rgba(0, 0, 0, 0.56);
}
`;
