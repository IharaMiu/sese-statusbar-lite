// ===== 多世界观日历节假日系统 =====
// 支持 4 套内置预设包（现代都市 / 中式古风 / 西幻奇幻 / 玄幻修仙）、AI 一键定制本世界年历与手动增删改。
// 数据按聊天存储在 story-floor-store（TauriTavern 下自动走 extension.store）。

import { computeDateKeyForOffset, formatDateKey, getDaysInMonth, parseDateKey } from './calendar-date-utils';
import { readStoryFeature, writeStoryFeature } from './story-floor-store';

export type HolidayPresetId = 'none' | 'modern' | 'ancient' | 'fantasy' | 'xianxia' | 'custom';

export interface CalendarHoliday {
  id: string;
  name: string;
  month: number;        // 1..12
  day: number;          // 1..31
  durationDays: number; // 1..30
  recurring: boolean;   // true = 每年循环；false = 仅 year 当年
  year?: number;        // recurring === false 时生效
  vibe: string;         // 氛围与习俗简述（注入世界书与详情展示）
}

export interface HolidayStoryState {
  schema: 1;
  preset: HolidayPresetId;
  items: CalendarHoliday[];
}

export interface CalendarHolidayDayMark {
  id: string;
  name: string;
  vibe: string;
  dayIndex: number;     // 1..durationDays
  durationDays: number;
}

export const CALENDAR_HOLIDAYS_STORY_KEY = 'calendar.holidays';

export const HOLIDAY_PRESET_LABELS: Record<HolidayPresetId, string> = {
  none: '关闭 / 无节日',
  modern: '现代都市',
  ancient: '中式古风',
  fantasy: '西幻 / 奇幻',
  xianxia: '玄幻 / 修仙',
  custom: '自定义 / AI 定制',
};

const mk = (id: string, name: string, month: number, day: number, vibe: string, durationDays = 1): CalendarHoliday => ({
  id,
  name,
  month,
  day,
  durationDays,
  recurring: true,
  vibe,
});

export const HOLIDAY_PRESETS: Record<Exclude<HolidayPresetId, 'none' | 'custom'>, ReadonlyArray<CalendarHoliday>> = {
  modern: [
    mk('mod_newyear', '元旦', 1, 1, '新年伊始，商圈张灯跨年，氛围轻松欢快。'),
    mk('mod_valentine', '情人节', 2, 14, '街头充满玫瑰与巧克力气息，适合约会与告白。'),
    mk('mod_labor', '劳动节', 5, 1, '小长假开始，适合短途出游、逛街或居家放松。', 3),
    mk('mod_dragon', '端午节', 6, 10, '门悬艾草、粽香四溢，街巷常见龙舟与假日市集。'),
    mk('mod_qixi', '七夕', 8, 10, '夏夜浪漫节点，情侣多会互赠礼或夜游赏景。'),
    mk('mod_midautumn', '中秋节', 9, 17, '满月团圆夜，适合赏月聚餐与赠送月饼礼盒。'),
    mk('mod_national', '国庆长假', 10, 1, '城中彩旗飘扬、游人如织，迎来秋日出游高峰。', 5),
    mk('mod_halloween', '万圣节', 10, 31, '南瓜灯与变装派对盛行，夜间气氛俏皮热闹。'),
    mk('mod_christmas', '圣诞节', 12, 25, '橱窗亮起彩灯与圣诞树，适合交换礼物与冬日约会。'),
    mk('mod_newyeareve', '跨年夜', 12, 31, '全城倒数迎新，烟火与钟声交织着告别旧岁的情绪。'),
  ],
  ancient: [
    mk('anc_yuanri', '元日', 1, 1, '岁首迎新，爆竹桃符辞旧岁，家家设宴贺岁。', 3),
    mk('anc_shangyuan', '上元灯节', 1, 15, '夜城张灯结彩、猜灯谜放花灯，游人倾城而出。'),
    mk('anc_huazhao', '花朝节', 2, 15, '百花初绽，闺阁出游扑蝶赏红，系彩笺祈福。'),
    mk('anc_qingming', '清明', 4, 5, '细雨踏青、插柳扫墓，兼有郊游放鸢之俗。'),
    mk('anc_duanwu', '端午', 5, 5, '悬艾佩香囊、饮雄黄酒食角黍，江畔竞渡热闹。'),
    mk('anc_qixi', '七夕乞巧', 7, 7, '星夜穿针乞巧、设瓜果祭织女，情愫暗生。'),
    mk('anc_zhongyuan', '中元节', 7, 15, '河灯千点送思念，入夜阴气渐浓，行事宜慎。'),
    mk('anc_zhongqiu', '中秋', 8, 15, '皓月当空，丹桂飘香，亲友团聚共饮赏月。'),
    mk('anc_chongyang', '重阳', 9, 9, '登高望远、插茱萸饮菊酒，秋意萧疏爽朗。'),
    mk('anc_dongzhi', '冬至', 12, 22, '昼短夜长，阖家围炉进补，岁末将近。'),
    mk('anc_chuxi', '除夕', 12, 30, '守岁围炉、贴春联迎新，旧年尽头灯火通明。'),
  ],
  fantasy: [
    mk('fan_newyear', '新岁祭', 1, 1, '钟楼齐鸣、火炬巡游，城邦共庆新年伊始。', 2),
    mk('fan_flora', '花神祭', 4, 12, '精灵花环与春之集市开张，吟游诗人传唱情歌。', 2),
    mk('fan_midsummer', '仲夏夜祭', 6, 21, '篝火照亮广场，传说此夜魔法最为活跃。'),
    mk('fan_harvest', '丰收节', 9, 23, '麦穗与果酒摆满长桌，城镇举办欢宴与比武。', 3),
    mk('fan_allsouls', '万灵夜', 10, 31, '提灯游行祭奠亡灵，面具舞会通宵不散。'),
    mk('fan_winterveil', '冬幕节', 12, 25, '炉火松枝与圣咏回荡，人们互赠信物祈愿平安。', 2),
  ],
  xianxia: [
    mk('xx_tide', '灵潮初涌', 1, 15, '天地灵气迎来岁初潮汐，修士多闭关吐纳或抢占灵脉。', 3),
    mk('xx_dao', '春茗论道', 3, 20, '各宗门设茶会切磋道法，年轻弟子云集结交机缘。', 2),
    mk('xx_flora', '百花灵会', 5, 10, '灵花异草争艳，坊市易宝热闹，丹师与散修纷至沓来。', 2),
    mk('xx_secret', '秘境开启', 8, 8, '古秘境禁制周期松动，多方势力准备历练寻宝。', 3),
    mk('xx_autumn', '秋实大典', 10, 1, '宗门大比与灵谷结算之期，赏罚晋升尘埃落定。', 3),
    mk('xx_ancestor', '岁末祭祖', 12, 28, '香火供奉祖师牌位，宗门上下短暂休整叙旧。', 2),
  ],
};

function sanitizeHoliday(raw: any, fallbackIdx = 0): CalendarHoliday | null {
  if (!raw || typeof raw !== 'object') return null;
  const name = String(raw.name || '').trim().slice(0, 24);
  if (!name) return null;
  const month = Math.max(1, Math.min(12, Math.floor(Number(raw.month) || 0)));
  const day = Math.max(1, Math.min(31, Math.floor(Number(raw.day) || 0)));
  if (!Number.isFinite(month) || !Number.isFinite(day) || month < 1 || day < 1) return null;
  const durationDays = Math.max(1, Math.min(30, Math.floor(Number(raw.durationDays) || 1)));
  const recurring = raw.recurring !== false;
  const yearVal = Number(raw.year);
  const vibe = String(raw.vibe || '').trim().slice(0, 60);
  const id = String(raw.id || '').trim() || `hol_${month}_${day}_${fallbackIdx}`;
  return {
    id,
    name,
    month,
    day,
    durationDays,
    recurring,
    ...(!recurring && Number.isInteger(yearVal) ? { year: yearVal } : {}),
    vibe,
  };
}

export function loadHolidayState(): HolidayStoryState {
  const raw = readStoryFeature<any>(CALENDAR_HOLIDAYS_STORY_KEY, null);
  if (!raw || typeof raw !== 'object') {
    return { schema: 1, preset: 'none', items: [] };
  }
  const validPresets: HolidayPresetId[] = ['none', 'modern', 'ancient', 'fantasy', 'xianxia', 'custom'];
  const preset: HolidayPresetId = validPresets.includes(raw.preset) ? raw.preset : 'custom';
  const items = Array.isArray(raw.items)
    ? raw.items.map((x: any, i: number) => sanitizeHoliday(x, i)).filter((x): x is CalendarHoliday => !!x)
    : [];
  return { schema: 1, preset, items };
}

export async function saveHolidayState(state: HolidayStoryState): Promise<boolean> {
  const cleaned: HolidayStoryState = {
    schema: 1,
    preset: state.preset,
    items: state.items.map((x, i) => sanitizeHoliday(x, i)).filter((x): x is CalendarHoliday => !!x),
  };
  return writeStoryFeature(CALENDAR_HOLIDAYS_STORY_KEY, cleaned);
}

export async function applyHolidayPreset(preset: HolidayPresetId): Promise<HolidayStoryState> {
  if (preset === 'none') {
    const next: HolidayStoryState = { schema: 1, preset: 'none', items: [] };
    await saveHolidayState(next);
    return next;
  }
  if (preset === 'custom') {
    const cur = loadHolidayState();
    const next: HolidayStoryState = { schema: 1, preset: 'custom', items: cur.items };
    await saveHolidayState(next);
    return next;
  }
  const items = HOLIDAY_PRESETS[preset].map(item => ({ ...item }));
  const next: HolidayStoryState = { schema: 1, preset, items };
  await saveHolidayState(next);
  return next;
}

export async function upsertHoliday(item: CalendarHoliday): Promise<HolidayStoryState> {
  const cur = loadHolidayState();
  const clean = sanitizeHoliday(item, cur.items.length);
  if (!clean) return cur;
  const idx = cur.items.findIndex(x => x.id === clean.id);
  const items = [...cur.items];
  if (idx >= 0) items[idx] = clean;
  else items.push(clean);
  const next: HolidayStoryState = { schema: 1, preset: 'custom', items };
  await saveHolidayState(next);
  return next;
}

export async function deleteHoliday(id: string): Promise<HolidayStoryState> {
  const cur = loadHolidayState();
  const items = cur.items.filter(x => x.id !== id);
  const next: HolidayStoryState = {
    schema: 1,
    preset: items.length === 0 ? 'none' : 'custom',
    items,
  };
  await saveHolidayState(next);
  return next;
}

function clampDayForMonth(year: number, month: number, day: number): number {
  const maxDay = getDaysInMonth(year, month);
  return Math.max(1, Math.min(maxDay, day));
}

/** 将年度/一次性节假日展开到指定年份的 dateKey 映射表（含上一年 12 月跨年延续）。 */
export function getHolidayCalendarAnnotations(
  year: number,
  items?: CalendarHoliday[],
): Map<string, CalendarHolidayDayMark[]> {
  const list = items ?? loadHolidayState().items;
  const map = new Map<string, CalendarHolidayDayMark[]>();
  if (!list.length) return map;

  for (const h of list) {
    const startYears = h.recurring ? [year - 1, year] : (typeof h.year === 'number' ? [h.year] : []);
    for (const sy of startYears) {
      const startDay = clampDayForMonth(sy, h.month, h.day);
      const startKey = formatDateKey(sy, h.month, startDay);
      const dur = Math.max(1, Math.min(30, h.durationDays || 1));
      for (let dIdx = 0; dIdx < dur; dIdx += 1) {
        const key = dIdx === 0 ? startKey : computeDateKeyForOffset(startKey, dIdx);
        if (!key) continue;
        const parsed = parseDateKey(key);
        if (!parsed || parsed.year !== year) continue;
        const bucket = map.get(key) || [];
        bucket.push({
          id: h.id,
          name: h.name,
          vibe: h.vibe,
          dayIndex: dIdx + 1,
          durationDays: dur,
        });
        map.set(key, bucket);
      }
    }
  }
  return map;
}

/** 生成注入 `UBS-日历-今日` 的今日节日行。 */
export function buildTodayHolidayLine(
  todayKey: string | null,
  items?: CalendarHoliday[],
): string {
  if (!todayKey) return '';
  const parsed = parseDateKey(todayKey);
  if (!parsed) return '';
  const list = items ?? loadHolidayState().items;
  if (!list.length) return '';
  const marks = getHolidayCalendarAnnotations(parsed.year, list).get(todayKey);
  if (!marks || !marks.length) return '';

  const segs = marks.map((m) => {
    const span = m.durationDays > 1 ? `（第${m.dayIndex}/${m.durationDays}天）` : '';
    const vibe = m.vibe ? `——${m.vibe}` : '';
    return `【${m.name}】${span}${vibe}`;
  });
  return `今日节日：${segs.join('；')} 请自然融入节日氛围与习俗。`;
}

/** 生成注入 `UBS-日历-未发生` 与 AI 提示词的临近节日预告行（仅预告尚未开始的节日）。 */
export function buildUpcomingHolidaysLine(
  todayKey: string | null,
  items?: CalendarHoliday[],
  lookaheadDays = 7,
): string {
  if (!todayKey) return '';
  const parsedToday = parseDateKey(todayKey);
  if (!parsedToday) return '';
  const list = items ?? loadHolidayState().items;
  if (!list.length) return '';

  const years = [parsedToday.year, parsedToday.year + 1];
  const merged = new Map<string, CalendarHolidayDayMark[]>();
  for (const y of years) {
    const ym = getHolidayCalendarAnnotations(y, list);
    for (const [k, v] of ym.entries()) merged.set(k, v);
  }

  const upcoming: string[] = [];
  const days = Math.max(1, Math.min(30, Math.floor(lookaheadDays)));
  for (let offset = 1; offset <= days; offset += 1) {
    const futureKey = computeDateKeyForOffset(todayKey, offset);
    if (!futureKey) continue;
    const marks = merged.get(futureKey);
    if (!marks || !marks.length) continue;
    const fp = parseDateKey(futureKey);
    const md = fp ? `${String(fp.month).padStart(2, '0')}-${String(fp.day).padStart(2, '0')}` : futureKey;
    for (const m of marks) {
      if (m.dayIndex !== 1) continue;
      const vibe = m.vibe ? `，${m.vibe}` : '';
      upcoming.push(`距【${m.name}】还有 ${offset} 天（${md}${vibe}）`);
    }
  }
  return upcoming.length ? `临近节日：${upcoming.join('；')}` : '';
}

/** 容错解析 AI 返回的 `<holidays>[...]</holidays>` JSON 数组。 */
export function parseHolidayAiJson(raw: string): CalendarHoliday[] {
  const text = String(raw || '').trim();
  if (!text) return [];
  let candidate = '';
  const tagMatch = text.match(/<holidays>([\s\S]*?)<\/holidays>/i);
  if (tagMatch) candidate = tagMatch[1].trim();
  if (!candidate) {
    const fenceMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
    if (fenceMatch) candidate = fenceMatch[1].trim();
  }
  if (!candidate) {
    const arrMatch = text.match(/\[[\s\S]*\]/);
    if (arrMatch) candidate = arrMatch[0];
  }
  if (!candidate) return [];
  let parsed: unknown;
  try {
    parsed = JSON.parse(candidate);
  } catch {
    return [];
  }
  if (!Array.isArray(parsed)) return [];
  const seen = new Set<string>();
  const out: CalendarHoliday[] = [];
  for (let i = 0; i < parsed.length; i += 1) {
    const h = sanitizeHoliday(parsed[i], i);
    if (!h) continue;
    const dedup = `${h.month}-${h.day}-${h.name}`;
    if (seen.has(dedup)) continue;
    seen.add(dedup);
    out.push({ ...h, id: `ai_${h.month}_${h.day}_${out.length}` });
  }
  return out;
}
