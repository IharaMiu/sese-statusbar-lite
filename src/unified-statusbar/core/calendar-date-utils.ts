// ===== 日历纯日期键算术工具（零内部依赖） =====

export const DATE_KEY_RE = /^(-?\d{1,6})-(\d{1,2})-(\d{1,2})/;

/** 将日期键解析为年/月/日（年份可为负，公元前） */
export function parseDateKey(dateKey: string): { year: number; month: number; day: number } | null {
  const match = dateKey.match(DATE_KEY_RE);
  if (!match) return null;
  return {
    year: parseInt(match[1], 10),
    month: parseInt(match[2], 10),
    day: parseInt(match[3], 10),
  };
}

/** 年份显示/键格式化：带符号 + 幅值至少 4 位（正 0500 / 负 -0500 / 五位纪年 14900；
 *  负年份为公元前）。padStart 只补零不截断，故 5-6 位年份原样输出。 */
export function formatYear(year: number): string {
  const sign = year < 0 ? '-' : '';
  return sign + String(Math.abs(year)).padStart(4, '0');
}

/** 将年/月/日格式化为日期键（年份带符号、幅值至少 4 位补零，确保与 DATE_KEY_RE 兼容） */
export function formatDateKey(year: number, month: number, day: number): string {
  return `${formatYear(year)}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

/**
 * 构造指定公历日期的本地 Date。用 setFullYear 绕过 new Date(year,…) 对 0-99 年按 1900+ 偏移的陷阱，
 * 使虚构世界观中的短年份（如 21、1）能正确计算星期与日期偏移。
 * 参数与 Date 构造器一致：monthIndex 为 0-based，day 默认 1。溢出校验语义不变（如 Feb 30 仍被识别为 3 月）。
 */
export function makeDate(year: number, monthIndex: number, day: number = 1): Date {
  const d = new Date(2000, monthIndex, day);
  d.setFullYear(year);
  return d;
}

/** 计算指定日期 ±offset 天的新日期键 */
export function computeDateKeyForOffset(dateKey: string, offsetDays: number): string | null {
  const parsed = parseDateKey(dateKey);
  if (!parsed) return null;

  const d = makeDate(parsed.year, parsed.month - 1, parsed.day);
  d.setDate(d.getDate() + offsetDays);

  return formatDateKey(d.getFullYear(), d.getMonth() + 1, d.getDate());
}

/** 格里高利闰年判定（整 4 闰、整 100 不闰、整 400 闰；负年份按 JS 模运算同构处理）。
 *  U45 单源：chronicle-reader / time-anchor 原各持一份逐字同构副本（birthday 刻意零依赖内联，见其头注）。 */
export function isGregorianLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

/** 获取某月有多少天（month 为 1-12；纯算术实现，规避 new Date(year,month,0) 的 0-99 年偏移） */
export function getDaysInMonth(year: number, month: number): number {
  const days = [31, isGregorianLeapYear(year) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  return days[month - 1];
}
