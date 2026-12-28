// ===== 统一状态栏语义设计令牌（含 SillyTavern SmartTheme 桥接）=====
// 所有主题与弹窗共享的基础语义令牌；`tavern` 主题直接映射宿主 `--SmartTheme*` 变量，
// 随酒馆明暗/配色/字体实时联动，零硬编码色值冲突。

export const SMART_THEME_TOKENS_CSS = `
:root, #ac-statusbar-wrapper {
  --ub-surface: var(--SmartThemeBlurTintColor, rgba(24, 26, 32, 0.86));
  --ub-surface-elevated: var(--SmartThemeChatTintColor, rgba(32, 35, 44, 0.92));
  --ub-surface-subtle: rgba(128, 128, 128, 0.08);
  --ub-border: var(--SmartThemeBorderColor, rgba(255, 255, 255, 0.14));
  --ub-text: var(--SmartThemeBodyColor, #e8eaed);
  --ub-text-muted: var(--SmartThemeEmColor, rgba(220, 224, 232, 0.72));
  --ub-accent: var(--SmartThemeQuoteColor, #e09f5a);
  --ub-shadow: var(--SmartThemeShadowColor, rgba(0, 0, 0, 0.35));
  --ub-font: var(--SmartThemeFontFamily, inherit);
  --ub-radius-sm: 6px;
  --ub-radius-md: 10px;
  --ub-radius-lg: 14px;
}
`;
