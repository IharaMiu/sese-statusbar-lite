// ===== 生理 · 孕程 · 淫纹 · era 私密开发运行时编排（路线 B）=====
// 职责：
//   1. 监听 shujuku 表更新，读取 `全局数据表.天数` + `在场角色表/主角信息.本轮监测事件` 并做楼层+哈希双保险幂等结算；
//   2. 将只读体感与六维 era 引导投影至角色卡世界书（受 mode / 重填模式 / DS 缓存优化统一控制）；
//   3. 按需 AI 读角色卡/世界书一键补录角色体质与初始开发度（复用统一 API 预设）；
//   4. 对外提供立绘标签（getPortraitIntimateTags）与胶囊摘要。

import { getConfig } from '../config-store';
import { findRowByColumn, getCellByHeader, getSheetByName } from '../data-manager';
import { getCurrentStoryChatKey } from '../story-floor-store';
import { getAiRetryOptions, getCustomApiConfig, validateCustomApiConfig } from '../api-config';
import { withAiRetry } from '../ai-retry';
import { getTavernHelper } from '../env';
import { STANDARD_RECURSION } from '../constants';
import { dsCachePos } from '../wb-position';
import {
  advanceFemaleDay,
  applyEmergencyPill,
  buildPhysPromptLine,
  createMalePhysState,
  recordCreampie,
  resizeWombPool,
  resolvePregnancyOutcome,
  summarizeWomb,
  TATTOO_META,
} from './gestation';
import {
  applyIntimacyActions,
  buildSixDimDevPrompt,
  CONSENT_KEYS,
  ensurePartner,
  recordFirstTime,
} from './era-dev';
import { hashEventCell, isEmergencyPillTaken, parseMonitorEventsText } from './event-parser';
import {
  appendIntimateLog,
  ensureCharacterBundle,
  loadIntimateStore,
  nextDeterministicRand,
  peekIntimateStore,
  saveIntimateStore,
} from './store';
import type { IntimateCharacterBundle, IntimateStoreState, ParsedMonitorEvent } from './types';

export const INTIMATE_WB_COMMENT = 'UBS-生理孕程与私密开发';

function parseDayNumber(raw: string | null | undefined): number | null {
  if (!raw) return null;
  const m = String(raw).match(/(\d+)/);
  if (!m) return null;
  const n = Number(m[1]);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : null;
}

function getCurrentFloorKey(): string {
  try {
    const th = getTavernHelper();
    if (th && typeof th.getLastMessageId === 'function') {
      return `msg-${th.getLastMessageId()}`;
    }
  } catch { /* ignore */ }
  return 'msg-0';
}

export function applyParsedEventToBundle(
  state: IntimateStoreState,
  bundle: IntimateCharacterBundle,
  evt: ParsedMonitorEvent,
): void {
  const cfg = getConfig();
  const day = state.currentDay;

  if (evt.gender === 'male') {
    bundle.phys.gender = 'male';
    return;
  }
  bundle.phys.gender = 'female';

  if (evt.fertilityTrait) {
    bundle.phys.trait = evt.fertilityTrait;
    appendIntimateLog(state, bundle.phys.name, `体质更新：${evt.fertilityTrait}`);
  }
  if (evt.defense) bundle.dev.defense = evt.defense;
  if (evt.shy) bundle.dev.shy = true;
  if (evt.sensoryResist) bundle.dev.sensoryResist = true;
  for (const t of evt.innateTraits) {
    if (!bundle.dev.innateTraits.includes(t)) bundle.dev.innateTraits.push(t);
  }

  // 药物与加成（非紧急避孕药先于内射生效；紧急避孕药在精液结算后生效，对齐 v2.14.0）
  let pendingEmergencyPill = false;
  for (const drug of evt.drugs) {
    if (drug.includes('紧急避孕药')) {
      if (isEmergencyPillTaken(drug)) pendingEmergencyPill = true;
    } else if (drug.includes('双排卵')) {
      bundle.phys.ovulationInducerUntilDay = day + 3;
      bundle.phys.dualOvulation = true;
      appendIntimateLog(state, bundle.phys.name, '触发双排卵诱导');
    } else if (drug.includes('排卵诱发')) {
      bundle.phys.ovulationInducerUntilDay = day + 3;
      appendIntimateLog(state, bundle.phys.name, '服用排卵诱发剂');
    } else if (drug.includes('着床稳定')) {
      bundle.phys.implantationBoostUntilDay = day + 7;
      appendIntimateLog(state, bundle.phys.name, '着床稳定加成生效');
    }
  }

  if (evt.protection === '生效') bundle.phys.protectionActive = true;
  if (evt.protection === '解除') bundle.phys.protectionActive = false;

  if (evt.cervix) {
    bundle.phys.cervixState = evt.cervix;
    bundle.phys.cervixOverrideUntilDay = evt.cervix === 'descended' ? day + 2 : null;
  }

  // 淫纹（单次最多升一级）
  if (evt.tattooStyle !== undefined) {
    bundle.phys.markStyle = evt.tattooStyle;
    if (evt.tattooStyle === 'none') bundle.phys.markLevel = 0;
  }
  if (evt.tattooLevel !== undefined && bundle.phys.markStyle !== 'none') {
    const next = Math.min(5, Math.max(0, Math.min(bundle.phys.markLevel + 1, evt.tattooLevel)));
    if (next !== bundle.phys.markLevel) {
      bundle.phys.markLevel = next;
      appendIntimateLog(state, bundle.phys.name, `淫纹「${TATTOO_META[bundle.phys.markStyle].label}」升至 Lv.${next}`);
    }
  }

  // 孕情知情与结局
  if (evt.awareness && bundle.phys.pregnancy) {
    bundle.phys.pregnancy.awareness = evt.awareness;
    appendIntimateLog(state, bundle.phys.name, `孕情知情变更为「${evt.awareness}」`);
  }
  if (evt.outcome && bundle.phys.pregnancy) {
    resolvePregnancyOutcome(bundle.phys, day, evt.outcome);
    appendIntimateLog(state, bundle.phys.name, `孕程结局：${evt.outcome}`);
  }

  // v2.14.0：先排出（若排出顺序=先排出）
  if (evt.wombDrain?.before) {
    const cur = summarizeWomb(bundle.phys, day);
    if (cur.totalVolumeMl > 0) {
      resizeWombPool(bundle.phys, day, cur.totalVolumeMl * evt.wombDrain.rate);
      appendIntimateLog(state, bundle.phys.name, `宫腔先排出（${evt.wombDrain.label}）`);
    }
  }

  // 本轮内射
  if (evt.creampies.length > 0) {
    for (const c of evt.creampies) {
      const male = state.males[c.source] || (state.males[c.source] = createMalePhysState(c.source));
      const thick = c.thick || (male.thickBonusUntilDay !== null && day <= male.thickBonusUntilDay);
      const res = recordCreampie(bundle.phys, day, { ...c, thick });
      male.totalEjacCount += c.count;
      male.lastEjacDay = day;
      if (!res.blockedByCondom) {
        bundle.dev.counts.creampies += c.count;
        const p = ensurePartner(bundle.dev, c.source);
        p.vaginalMl = Number((p.vaginalMl + res.addedMl).toFixed(2));
        p.totalSemen += c.count;
        appendIntimateLog(state, bundle.phys.name, `内射 +${res.addedMl}ml（来源：${c.source}×${c.count}）`);
      } else {
        appendIntimateLog(state, bundle.phys.name, '本次射精被防护拦截');
      }
    }
  }

  // v2.14.0：后排出（默认顺序）
  if (evt.wombDrain && !evt.wombDrain.before) {
    const cur = summarizeWomb(bundle.phys, day);
    if (cur.totalVolumeMl > 0) {
      resizeWombPool(bundle.phys, day, cur.totalVolumeMl * evt.wombDrain.rate);
      appendIntimateLog(state, bundle.phys.name, `宫腔排出（${evt.wombDrain.label}）`);
    }
  }

  // v2.14.0：紧急避孕药在精液池结算后生效（同日防重复）
  if (pendingEmergencyPill && !bundle.phys.pillNote.includes(`第 ${day} 天服用紧急避孕药`)) {
    applyEmergencyPill(bundle.phys, day);
    appendIntimateLog(state, bundle.phys.name, '服用紧急避孕药（周期顺延 5 天）');
  }

  // 非纯生理模式下更新 era 开发档案
  if (cfg.intimateMonitorMode !== 'phys_only') {
    for (const cg of evt.consents) {
      const p = ensurePartner(bundle.dev, cg.partner);
      if (cg.key === 'all') {
        for (const k of CONSENT_KEYS) p.consents[k] = true;
      } else {
        p.consents[cg.key] = true;
      }
    }
    for (const ft of evt.firstTimes) {
      recordFirstTime(bundle.dev, { ...ft, day });
    }
    if (evt.relationShift) {
      if (evt.relationShift === '思慕') bundle.dev.loveLevel = Math.max(bundle.dev.loveLevel, 1);
      else if (evt.relationShift === '恋慕') bundle.dev.loveLevel = Math.max(bundle.dev.loveLevel, 2);
      else if (evt.relationShift === '相思相爱') bundle.dev.loveLevel = Math.max(bundle.dev.loveLevel, 3);
      else if (evt.relationShift === '反发') bundle.dev.resentment = Math.min(3, bundle.dev.resentment + 1);
      else if (evt.relationShift === '消反发') bundle.dev.resentment = Math.max(0, bundle.dev.resentment - 1);
    }
    if (evt.actions.length > 0) {
      applyIntimacyActions(bundle.dev, evt.actions, day, cfg.intimateDevSpeed, bundle.phys);
    }
  }
}

const ELIGIBLE_FEMALE_RE = /(女|女性|少女|熟女|人妻|御姐|萝莉|双性|扶她|性转|可孕|受孕|雌|female|futa|omega)/i;
const EXPLICIT_MALE_RE = /(男|男性|少年|青年|大叔|male|alpha)/i;

/** 纯函数：判定性别/特征文本是否属于女性或可怀孕角色（纯男性及空白未声明返回 false）。 */
export function evaluatePregnancyEligibilityFromText(genderAge: string, extraText = ''): boolean {
  const g = String(genderAge || '').trim();
  const extra = String(extraText || '').trim();
  if (ELIGIBLE_FEMALE_RE.test(g) || ELIGIBLE_FEMALE_RE.test(extra)) return true;
  if (EXPLICIT_MALE_RE.test(g)) return false;
  return false;
}

/** 判定某角色是否符合生理/孕程监测准入（仅明确女性或可怀孕角色）。 */
export function isEligibleForIntimateMonitor(charName: string, opts?: { isProtagonist?: boolean }): boolean {
  const name = String(charName || '').trim();
  if (!name) return false;
  const pName = String(getCellByHeader('主角信息', 1, '姓名') || '').trim();
  const isProtag = Boolean(opts?.isProtagonist) || (Boolean(pName) && name === pName);
  if (isProtag) {
    const g = String(getCellByHeader('主角信息', 1, '性别/年龄') || getCellByHeader('主角信息', 1, '性别') || '');
    const sp = String(getCellByHeader('主角信息', 1, '特有属性') || '');
    const ap = String(getCellByHeader('主角信息', 1, '外貌特征') || '');
    return evaluatePregnancyEligibilityFromText(g, `${sp} ${ap}`);
  }
  const loveRow = findRowByColumn('恋爱对象表', '姓名', name);
  const npcTable = loveRow > 0 ? '恋爱对象表' : '重要角色表';
  const npcRow = loveRow > 0 ? loveRow : findRowByColumn('重要角色表', '姓名', name);
  if (npcRow > 0) {
    const g = String(getCellByHeader(npcTable, npcRow, '性别/年龄') || getCellByHeader(npcTable, npcRow, '性别') || '');
    const sp = String(getCellByHeader(npcTable, npcRow, '特有属性') || '');
    const ap = String(getCellByHeader(npcTable, npcRow, '外貌特征') || '');
    const role = String(getCellByHeader(npcTable, npcRow, '角色定位') || '');
    return evaluatePregnancyEligibilityFromText(g, `${sp} ${ap} ${role}`);
  }
  // 仅存在于在场角色表而无重要角色档案时，检查是否已有明确标记
  const state = peekIntimateStore();
  return state.characters[name]?.phys?.gender === 'female';
}

/** 列出当前表格内所有符合生理/孕程监测准入的角色（自动排除纯男性与未开启追踪的主角）。 */
export function listEligibleIntimateCharacters(): Array<{ name: string; isProtagonist: boolean }> {
  const cfg = getConfig();
  const pName = String(getCellByHeader('主角信息', 1, '姓名') || '').trim();
  const seen = new Set<string>();
  const out: Array<{ name: string; isProtagonist: boolean }> = [];

  const push = (raw: string | null | undefined, isProtag = false): void => {
    const n = String(raw || '').trim();
    if (!n || seen.has(n)) return;
    const realProtag = isProtag || (Boolean(pName) && n === pName);
    if (realProtag && !cfg.intimateTrackProtagonist) return;
    if (!isEligibleForIntimateMonitor(n, { isProtagonist: realProtag })) return;
    seen.add(n);
    out.push({ name: n, isProtagonist: realProtag });
  };

  const charsSheet = getSheetByName('在场角色表');
  if (charsSheet && Array.isArray(charsSheet.content)) {
    for (let i = 1; i < charsSheet.content.length; i += 1) {
      push(getCellByHeader('在场角色表', i, '姓名'), false);
    }
  }
  const loveSheet = getSheetByName('恋爱对象表');
  if (loveSheet && Array.isArray(loveSheet.content)) {
    for (let i = 1; i < loveSheet.content.length; i += 1) {
      push(getCellByHeader('恋爱对象表', i, '姓名'), false);
    }
  }
  const npcSheet = getSheetByName('重要角色表');
  if (npcSheet && npcSheet !== loveSheet && Array.isArray(npcSheet.content)) {
    for (let i = 1; i < npcSheet.content.length; i += 1) {
      push(getCellByHeader('重要角色表', i, '姓名'), false);
    }
  }
  if (cfg.intimateTrackProtagonist && pName) {
    push(pName, true);
  }
  return out;
}

/** 首次登记符合条件的角色时，依据表格已有档案全量生成一次初始生理与 era 开发基线。 */
export function hydrateInitialProfileFromSheets(
  bundle: IntimateCharacterBundle,
  charName: string,
  isProtagonist: boolean,
  day: number,
): void {
  const loveRow = isProtagonist ? -1 : findRowByColumn('恋爱对象表', '姓名', charName);
  const sheetName = isProtagonist ? '主角信息' : (loveRow > 0 ? '恋爱对象表' : '重要角色表');
  const row = isProtagonist ? 1 : (loveRow > 0 ? loveRow : findRowByColumn('重要角色表', '姓名', charName));
  bundle.phys.gender = 'female';
  if (row <= 0) return;

  const virginity = String(getCellByHeader(sheetName, row, '初夜记录') || '').trim();
  const special = String(getCellByHeader(sheetName, row, '特有属性') || '').trim();
  const appearance = String(getCellByHeader(sheetName, row, '外貌特征') || '').trim();
  const genderAge = String(getCellByHeader(sheetName, row, '性别/年龄') || '').trim();
  const attitude = isProtagonist ? '' : String(getCellByHeader(sheetName, row, '对主角态度') || '').trim();
  const role = isProtagonist ? '' : String(getCellByHeader(sheetName, row, '角色定位') || '').trim();

  const metaText = `${genderAge} ${special} ${appearance}`;
  if (/不孕/.test(metaText)) bundle.phys.trait = '不孕';
  else if (/未初潮/.test(metaText)) bundle.phys.trait = '未初潮';
  else if (/易孕/.test(metaText)) bundle.phys.trait = '易孕';
  else if (/难孕/.test(metaText)) bundle.phys.trait = '难孕';

  if (/淫纹/.test(metaText) && bundle.phys.markStyle === 'none') {
    bundle.phys.markStyle = 'bloom';
    bundle.phys.markLevel = Math.max(1, bundle.phys.markLevel);
  }

  // 初夜记录推断初始开发度
  const isVirgin = !virginity || /(处女|未经历|保留|未破身|洁净|无)/.test(virginity);
  const nonVirgin = /(已失身|非处|非初|已婚|人妻|产过|有过)/.test(virginity);
  if (nonVirgin && !isVirgin) {
    bundle.dev.zones.V.level = Math.max(bundle.dev.zones.V.level, 1);
    bundle.dev.zones.V.exp = Math.max(bundle.dev.zones.V.exp, 2.0);
    bundle.dev.zones.V.orgasms = Math.max(bundle.dev.zones.V.orgasms, 2);
    bundle.dev.zones.C.level = Math.max(bundle.dev.zones.C.level, 1);
    bundle.dev.zones.C.exp = Math.max(bundle.dev.zones.C.exp, 1.5);
    bundle.dev.zones.B.level = Math.max(bundle.dev.zones.B.level, 1);
    bundle.dev.zones.B.exp = Math.max(bundle.dev.zones.B.exp, 1.2);
    bundle.dev.zones.M.level = Math.max(bundle.dev.zones.M.level, 1);
    bundle.dev.zones.M.exp = Math.max(bundle.dev.zones.M.exp, 1.2);
    if (!bundle.dev.firstTimes.some(f => f.slot === '初夜')) {
      recordFirstTime(bundle.dev, { slot: '初夜', partner: '未知', note: virginity.slice(0, 24), day });
    }
  }

  // 关系与态度推断初始爱欲与合意边界
  const relText = `${attitude} ${role}`;
  if (/(恋人|妻子|伴侣|挚爱|深爱|未婚妻)/.test(relText)) {
    bundle.dev.loveLevel = Math.max(bundle.dev.loveLevel, 2);
    bundle.dev.lustLevel = Math.max(bundle.dev.lustLevel, 1);
    bundle.dev.defense = 'low';
    const p = ensurePartner(bundle.dev, '主角');
    p.consents.kiss = true;
    p.consents.intimate = true;
  } else if (/(青梅竹马|暧昧|暗恋|喜欢|好感|亲密)/.test(relText)) {
    bundle.dev.loveLevel = Math.max(bundle.dev.loveLevel, 1);
    bundle.dev.defense = 'mid';
    const p = ensurePartner(bundle.dev, '主角');
    p.consents.kiss = true;
  } else if (/(戒备|冷漠|敌对|陌生)/.test(relText)) {
    bundle.dev.defense = 'high';
  }
}

/** 由 300ms 数据库更新回调调用：同步天数、准入角色首建基线、在场状态与路线 B `本轮监测事件` */
export function tickIntimateEngineFromSheets(): boolean {
  const cfg = getConfig();
  if (cfg.intimateMonitorMode === 'off') return false;
  if (!getCurrentStoryChatKey()) return false;

  const state = loadIntimateStore();
  let dirty = false;

  // 1. 同步当前天数
  const dayRaw = getCellByHeader('全局数据表', 1, '天数');
  const nextDay = parseDayNumber(dayRaw);
  if (nextDay !== null && nextDay > state.currentDay) {
    state.currentDay = nextDay;
    dirty = true;
  }

  // 2. 筛选符合准入的女性/可怀孕角色（首次全量初始化基线，之后仅增量更新）
  const eligible = listEligibleIntimateCharacters();
  const eligibleNames = new Set(eligible.map(e => e.name));
  const floorKey = getCurrentFloorKey();
  const presentNames = new Set<string>();

  for (const item of eligible) {
    const isNew = !state.characters[item.name];
    const bundle = ensureCharacterBundle(state, item.name, { isProtagonist: item.isProtagonist });
    if (isNew) {
      hydrateInitialProfileFromSheets(bundle, item.name, item.isProtagonist, state.currentDay);
      dirty = true;
    } else if (bundle.phys.gender !== 'female') {
      bundle.phys.gender = 'female';
      dirty = true;
    }
  }

  // 3. 同步在场角色表（名称 + 本轮监测事件）
  const charsSheet = getSheetByName('在场角色表');
  if (charsSheet && Array.isArray(charsSheet.content)) {
    for (let i = 1; i < charsSheet.content.length; i += 1) {
      const name = String(getCellByHeader('在场角色表', i, '姓名') || '').trim();
      if (!name || !eligibleNames.has(name)) continue;
      presentNames.add(name);
      const bundle = state.characters[name];
      if (!bundle) continue;
      if (!bundle.phys.present) { bundle.phys.present = true; dirty = true; }

      const evText = String(getCellByHeader('在场角色表', i, '本轮监测事件') || '').trim();
      if (evText) {
        const token = `${floorKey}:${hashEventCell(evText)}`;
        if (state.processedEvents[name] !== token) {
          state.processedEvents[name] = token;
          const parsed = parseMonitorEventsText(evText);
          applyParsedEventToBundle(state, bundle, parsed);
          dirty = true;
        }
      }
    }
  }

  // 4. 可选：追踪符合条件的女性/可怀孕主角
  if (cfg.intimateTrackProtagonist) {
    const pName = String(getCellByHeader('主角信息', 1, '姓名') || '主角').trim() || '主角';
    if (eligibleNames.has(pName)) {
      presentNames.add(pName);
      const bundle = state.characters[pName];
      if (bundle) {
        bundle.phys.isProtagonist = true;
        bundle.phys.present = true;
        const pEv = String(getCellByHeader('主角信息', 1, '本轮监测事件') || '').trim();
        if (pEv) {
          const token = `${floorKey}:${hashEventCell(pEv)}`;
          if (state.processedEvents[pName] !== token) {
            state.processedEvents[pName] = token;
            applyParsedEventToBundle(state, bundle, parseMonitorEventsText(pEv));
            dirty = true;
          }
        }
      }
    }
  }

  // 5. 更新离场标记、非准入角色隐藏与跨日推进受精判定
  for (const [name, bundle] of Object.entries(state.characters)) {
    if (!eligibleNames.has(name)) {
      if (bundle.phys.gender !== 'male') {
        bundle.phys.gender = 'male';
        dirty = true;
      }
      if (bundle.phys.present) {
        bundle.phys.present = false;
        dirty = true;
      }
      continue;
    }
    const isNowPresent = presentNames.has(name);
    if (bundle.phys.present !== isNowPresent) {
      bundle.phys.present = isNowPresent;
      dirty = true;
    }
    if (bundle.phys.lastProcessedDay < state.currentDay) {
      const res = advanceFemaleDay(
        bundle.phys,
        state.currentDay,
        cfg.intimateRateMode,
        () => nextDeterministicRand(state),
      );
      if (res.conceived) {
        appendIntimateLog(state, name, `受孕成功（生物学父亲：${res.father}）`);
      }
      dirty = true;
    }
  }

  if (dirty) {
    void saveIntimateStore(state);
  }
  return dirty;
}

/** 构造注入主聊天世界书的只读提示词文本 */
export function buildIntimateWorldbookText(): string {
  const cfg = getConfig();
  if (cfg.intimateMonitorMode === 'off' || cfg.intimateMonitorMode === 'record_only') return '';
  const state = peekIntimateStore();
  const lines: string[] = [];

  for (const bundle of Object.values(state.characters)) {
    if (!bundle.phys.present || bundle.phys.gender !== 'female') continue;
    const physLine = buildPhysPromptLine(bundle.phys, state.currentDay);
    if (physLine) lines.push(`【${bundle.phys.name} · 生理体感】${physLine}`);
    if (cfg.intimateMonitorMode !== 'phys_only') {
      const devLine = buildSixDimDevPrompt(bundle.dev, {
        style: cfg.intimateDevStyle,
        antiGodmod: cfg.intimateAntiGodmod,
      });
      if (devLine) lines.push(devLine);
    }
  }

  return lines.join('\n\n');
}

/** 世界书投影器回调：将生理/孕程/开发参考同步到当前角色卡世界书 */
export function reconcileIntimateWorldbookEntries(entries: any[]): any[] | false {
  const content = buildIntimateWorldbookText();
  const idx = entries.findIndex((e: any) => e && e.comment === INTIMATE_WB_COMMENT);
  if (!content) {
    if (idx < 0) return false;
    const next = [...entries];
    next.splice(idx, 1);
    return next;
  }
  const entry = {
    ...(idx >= 0 ? entries[idx] : {}),
    comment: INTIMATE_WB_COMMENT,
    content,
    enabled: true,
    strategy: { type: 'constant', keys: [], keys_secondary: { logic: 'and_any', keys: [] }, scan_depth: 'same_as_global' },
    position: dsCachePos({ type: 'at_depth', role: 'system', depth: 1, order: 806 }),
    recursion: { ...STANDARD_RECURSION },
  };
  if (idx >= 0 && entries[idx]?.content === content && entries[idx]?.enabled === true) {
    return false;
  }
  const next = [...entries];
  if (idx >= 0) next[idx] = entry;
  else next.push(entry);
  return next;
}

/** 为立绘/正文插图提供动态标签（淫纹 / 显怀） */
export function getPortraitIntimateTags(charName: string): string[] {
  const state = peekIntimateStore();
  const bundle = state.characters[charName.trim()];
  if (!bundle) return [];
  const tags: string[] = [];
  if (bundle.phys.markStyle !== 'none' && bundle.phys.markLevel > 0) {
    tags.push('womb tattoo', 'pubic tattoo');
  }
  if (bundle.phys.pregnancy) {
    const days = state.currentDay - bundle.phys.pregnancy.conceivedDay;
    if (days >= 154) tags.push('pregnant', 'large pregnant belly');
    else if (days >= 70) tags.push('slightly pregnant', 'pregnant belly');
  }
  return tags;
}

/** 一键 AI 读角色卡/表信息补录体质与初始开发设定（支持按功能独立分配预设 intimateBackfill） */
export async function aiBackfillIntimateProfile(charName: string): Promise<{ ok: boolean; error?: string }> {
  const th = getTavernHelper();
  if (!th || typeof th.generateRaw !== 'function') {
    return { ok: false, error: 'TavernHelper.generateRaw 不可用' };
  }
  const apiErr = validateCustomApiConfig('intimateBackfill');
  if (apiErr) {
    return { ok: false, error: apiErr };
  }
  const pName = String(getCellByHeader('主角信息', 1, '姓名') || '').trim();
  const infoParts: string[] = [];
  if (pName && charName === pName) {
    for (const col of ['性别/年龄', '职业/境界', '外貌特征', '特有属性', '自身状态']) {
      const v = String(getCellByHeader('主角信息', 1, col) || '').trim();
      if (v) infoParts.push(`${col}：${v}`);
    }
  } else {
    const npcRow = findRowByColumn('重要角色表', '姓名', charName);
    if (npcRow > 0) {
      for (const col of ['性别/年龄', '角色定位', '外貌特征', '特有属性', '初夜记录', '对主角态度', '目前经历']) {
        const v = String(getCellByHeader('重要角色表', npcRow, col) || '').trim();
        if (v) infoParts.push(`${col}：${v}`);
      }
    }
    const charsRow = findRowByColumn('在场角色表', '姓名', charName);
    if (charsRow > 0) {
      for (const col of ['当前穿搭', '当前状态']) {
        const v = String(getCellByHeader('在场角色表', charsRow, col) || '').trim();
        if (v) infoParts.push(`${col}：${v}`);
      }
    }
  }
  const reference = infoParts.join('；') || '（暂无表内参考资料）';
  const prompt = `请根据角色「${charName}」的设定，输出一行严格的键=值监测初始化数据（勿输出多余解释）：
示例：体质=普通; 防线=中; 先天体质=易湿
可用字段：
- 体质：普通 / 易孕 / 难孕 / 未初潮 / 不孕
- 防线：高 / 中 / 低（可附 易羞 / 感官抗拒）
- 先天体质：易湿 / 不易湿 / 怕痛 / 容易高潮 / 气味弱点 / 洁癖 / 天生名器 / 母乳 / 潮喷
参考资料：${reference}`.slice(0, 1200);

  try {
    const reply = await withAiRetry(
      () => th.generateRaw({
        user_input: prompt,
        ordered_prompts: ['user_input'],
        custom_api: getCustomApiConfig('intimateBackfill'),
      }),
      getAiRetryOptions('intimateBackfill'),
    );
    const text = String(reply || '').trim();
    if (!text) return { ok: false, error: 'AI 返回为空' };
    const state = loadIntimateStore();
    const bundle = ensureCharacterBundle(state, charName);
    const parsed = parseMonitorEventsText(text);
    applyParsedEventToBundle(state, bundle, parsed);
    await saveIntimateStore(state);
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : String(err) };
  }
}
