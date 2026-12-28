// ===== 已退役正则脚本一次性静默清理 =====
// 升级后首次进入聊天时，静默移除旧版插件注入的技能正文卡片与货币正文卡片正则脚本。

import { getTavernHelper } from './env';

const RETIRED_REGEX_NAME_PATTERNS = [
  /技能正文卡片/,
  /货币正文卡片/,
  /主角技能卡片/,
  /\[UBS\].*(?:技能|货币)/,
];

let _cleanedThisSession = false;

export function isRetiredRegexScriptName(name: unknown): boolean {
  const s = String(name || '').trim();
  if (!s) return false;
  return RETIRED_REGEX_NAME_PATTERNS.some(re => re.test(s));
}

export async function cleanupRetiredRegexScriptsOnce(): Promise<number> {
  if (_cleanedThisSession) return 0;
  _cleanedThisSession = true;
  try {
    const th = getTavernHelper();
    if (!th || typeof th.getTavernRegexes !== 'function' || typeof th.replaceTavernRegexes !== 'function') {
      return 0;
    }
    const list = await th.getTavernRegexes();
    if (!Array.isArray(list) || list.length === 0) return 0;
    const kept = list.filter((item: any) => !isRetiredRegexScriptName(item?.script_name ?? item?.scriptName ?? item?.name));
    const removed = list.length - kept.length;
    if (removed > 0) {
      await th.replaceTavernRegexes(kept);
      console.info(`[统一状态栏] 已静默清理 ${removed} 条已退役的技能/货币正则脚本`);
    }
    return removed;
  } catch (err) {
    console.warn('[统一状态栏] 清理已退役正则脚本失败（已忽略）:', err);
    return 0;
  }
}

export function __resetRetiredRegexCleanupForTests(): void {
  _cleanedThisSession = false;
}
