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
  applyBaselineProfileToBundle,
  applyIntimacyActions,
  applyZoneOrgasms,
  buildSixDimDevPrompt,
  CONSENT_KEYS,
  DEV_SPEED_MODES,
  ensurePartner,
  recomputeDevLevels,
  recordFirstTime,
  ZONE_KEYS,
} from './era-dev';
import {
  isEmergencyPillTaken,
  parseBaselineProfile,
  parseInnateDefense,
  parseIntimateMonitorRow,
  parseMonitorEventsText,
  parsePhysModifiers,
  parsePhysStateSync,
  parseTattooState,
} from './event-parser';
import {
  appendIntimateLog,
  ensureCharacterBundle,
  loadIntimateStore,
  nextDeterministicRand,
  peekIntimateStore,
  saveIntimateStore,
} from './store';
import type {
  FertilityTrait,
  IntimateCharacterBundle,
  IntimateMonitorRowInput,
  IntimateStoreState,
  ParsedMonitorEvent,
  ParsedPhysCalibration,
  ZoneKey,
} from './types';

export const INTIMATE_WB_COMMENT = 'UBS-生理孕程与私密开发';

function parseDayNumber(raw: string | null | undefined): number | null {
  if (!raw) return null;
  const m = String(raw).match(/(\d+)/);
  if (!m) return null;
  const n = Number(m[1]);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : null;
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

const FERTILITY_TRAITS: readonly FertilityTrait[] = ['普通', '易孕', '难孕', '未初潮', '不孕'];

/** 将正文事实反向校准应用至角色生理状态（精确对齐周期锚点 / 孕周 / 知情度 / 产后结局）。 */
export function applyPhysCalibrationToBundle(
  state: IntimateStoreState,
  bundle: IntimateCharacterBundle,
  cal: ParsedPhysCalibration,
): void {
  const phys = bundle.phys;
  const day = state.currentDay;
  if (cal.kind === 'cycle') {
    const targetDay = Math.max(1, Math.min(28, Math.floor(cal.cycleDay)));
    phys.pregnancy = null;
    phys.postpartum = null;
    phys.pillShiftDays = 0;
    phys.cycleAnchorDay = day - (targetDay - 1);
    appendIntimateLog(state, phys.name, `正文校准：周期对齐至第 ${targetDay} 天`);
    return;
  }
  if (cal.kind === 'pregnant') {
    const week = Math.max(1, Math.min(40, Math.floor(cal.week)));
    const lmpDay = day - (week - 1) * 7;
    phys.pregnancy = {
      conceivedDay: Math.min(day, lmpDay + 14),
      lmpDay,
      dueDay: lmpDay + 280,
      father: (cal.father || phys.pregnancy?.father || '主角').trim() || '主角',
      awareness: cal.awareness,
      twins: cal.twins,
    };
    phys.postpartum = null;
    phys.deposits = [];
    appendIntimateLog(state, phys.name, `正文校准：怀孕 ${week} 周（父亲：${phys.pregnancy.father}）`);
    return;
  }
  if (cal.kind === 'awareness') {
    if (phys.pregnancy) {
      phys.pregnancy.awareness = cal.awareness;
      appendIntimateLog(state, phys.name, `正文校准：孕情知情变更为「${cal.awareness}」`);
    }
    return;
  }
  if (cal.kind === 'postpartum') {
    if (phys.pregnancy && (!cal.days || cal.days <= 1)) {
      resolvePregnancyOutcome(phys, day, cal.outcome);
    } else {
      const days = Math.max(1, Math.min(56, Math.floor(cal.days || 1)));
      phys.pregnancy = null;
      phys.postpartum = {
        endedDay: day - (days - 1),
        outcome: cal.outcome,
        children: cal.outcome === '妊娠中止' ? 0 : 1,
        father: (cal.father || '未知').trim() || '未知',
      };
    }
    appendIntimateLog(state, phys.name, `正文校准：孕程结局 ${cal.outcome}`);
  }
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

  const monitorSheet = getSheetByName('私密监测表');
  if (monitorSheet && Array.isArray(monitorSheet.content)) {
    for (let i = 1; i < monitorSheet.content.length; i += 1) {
      push(getCellByHeader('私密监测表', i, '姓名'), false);
    }
  }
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

/** 由 300ms 数据库更新回调调用：同步天数、独立 `私密监测表` 常驻校准列与量化事件（幂等防跨楼层重算）。 */
export function tickIntimateEngineFromSheets(): boolean {
  const cfg = getConfig();
  if (cfg.intimateMonitorMode === 'off') return false;
  if (!getCurrentStoryChatKey()) return false;

  const state = loadIntimateStore();
  if (!state.appliedCalibrations) state.appliedCalibrations = {};
  let dirty = false;

  // 1. 同步当前天数
  const dayRaw = getCellByHeader('全局数据表', 1, '天数');
  const nextDay = parseDayNumber(dayRaw);
  if (nextDay !== null && nextDay > state.currentDay) {
    state.currentDay = nextDay;
    dirty = true;
  }

  // 2. 筛选符合准入的女性/可怀孕角色（首次全量初始化兜底基线）
  const eligible = listEligibleIntimateCharacters();
  const eligibleNames = new Set(eligible.map(e => e.name));
  const protagName = String(getCellByHeader('主角信息', 1, '姓名') || '主角').trim() || '主角';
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

  // 3. 同步在场角色集合（仅用于判定在场/离场展示与世界书投影）
  const charsSheet = getSheetByName('在场角色表');
  if (charsSheet && Array.isArray(charsSheet.content)) {
    for (let i = 1; i < charsSheet.content.length; i += 1) {
      const name = String(getCellByHeader('在场角色表', i, '姓名') || '').trim();
      if (!name || !eligibleNames.has(name)) continue;
      presentNames.add(name);
    }
  }
  if (cfg.intimateTrackProtagonist && eligibleNames.has(protagName)) {
    presentNames.add(protagName);
    const pBundle = state.characters[protagName];
    if (pBundle && !pBundle.phys.isProtagonist) {
      pBundle.phys.isProtagonist = true;
      dirty = true;
    }
  }

  // 4. 遍历独立 `私密监测表`：前半区增量校准 + 后半区量化事件幂等结算
  const monitorSheet = getSheetByName('私密监测表');
  if (monitorSheet && Array.isArray(monitorSheet.content)) {
    const day = state.currentDay;
    const speed = DEV_SPEED_MODES[cfg.intimateDevSpeed] || DEV_SPEED_MODES.standard;

    for (let i = 1; i < monitorSheet.content.length; i += 1) {
      const name = String(getCellByHeader('私密监测表', i, '姓名') || '').trim();
      if (!name || !eligibleNames.has(name)) continue;
      const bundle = state.characters[name];
      if (!bundle) continue;

      const rowInput: IntimateMonitorRowInput = {
        name,
        fertilityTrait: String(getCellByHeader('私密监测表', i, '受孕体质') || '').trim(),
        physStateSync: String(getCellByHeader('私密监测表', i, '生理与孕程校准') || '').trim(),
        tattooState: String(getCellByHeader('私密监测表', i, '淫纹状态') || '').trim(),
        physModifiers: String(getCellByHeader('私密监测表', i, '子宫与用药状态') || '').trim(),
        innateDefense: String(getCellByHeader('私密监测表', i, '防线与先天特质') || '').trim(),
        baselineProfile: String(getCellByHeader('私密监测表', i, '开发基线与历史铭牌') || '').trim(),
        eventSeq: String(getCellByHeader('私密监测表', i, '事件序号') || '').trim(),
        eventTime: String(getCellByHeader('私密监测表', i, '最近事件时间') || '').trim(),
        roundPartners: String(getCellByHeader('私密监测表', i, '本轮互动对象') || '').trim(),
        stimM: String(getCellByHeader('私密监测表', i, '唇口次数') || '').trim(),
        stimB: String(getCellByHeader('私密监测表', i, '胸部次数') || '').trim(),
        stimC: String(getCellByHeader('私密监测表', i, '阴蒂次数') || '').trim(),
        stimV: String(getCellByHeader('私密监测表', i, '阴道次数') || '').trim(),
        stimA: String(getCellByHeader('私密监测表', i, '后庭次数') || '').trim(),
        stimWomb: String(getCellByHeader('私密监测表', i, '宫口次数') || '').trim(),
        zoneOrgasms: String(getCellByHeader('私密监测表', i, '本轮绝顶明细') || '').trim(),
        creampieLog: String(getCellByHeader('私密监测表', i, '本轮内射明细') || '').trim(),
        fluidAndDrain: String(getCellByHeader('私密监测表', i, '其他体液与宫腔排出') || '').trim(),
        roundMilestones: String(getCellByHeader('私密监测表', i, '本轮突破与情景') || '').trim(),
      };

      const prevCal = state.appliedCalibrations[name] || {
        trait: '', physSync: '', tattoo: '', modifiers: '', innate: '', baseline: '',
      };
      const curCal = {
        trait: rowInput.fertilityTrait || '',
        physSync: rowInput.physStateSync || '',
        tattoo: rowInput.tattooState || '',
        modifiers: rowInput.physModifiers || '',
        innate: rowInput.innateDefense || '',
        baseline: rowInput.baselineProfile || '',
      };
      let pendingEmergencyPill = false;

      // 4a. 常驻校准区增量比对（仅在值变化时同步，避免覆写玩家在前端面板的手动调整）
      if (curCal.trait && curCal.trait !== prevCal.trait) {
        const hit = FERTILITY_TRAITS.find(t => curCal.trait.includes(t));
        if (hit && bundle.phys.trait !== hit) {
          bundle.phys.trait = hit;
          appendIntimateLog(state, name, `体质更新：${hit}`);
        }
        prevCal.trait = curCal.trait;
        dirty = true;
      }

      if (curCal.physSync && curCal.physSync !== prevCal.physSync) {
        const parsedCal = parsePhysStateSync(curCal.physSync);
        if (parsedCal) applyPhysCalibrationToBundle(state, bundle, parsedCal);
        prevCal.physSync = curCal.physSync;
        dirty = true;
      }

      if (curCal.tattoo && curCal.tattoo !== prevCal.tattoo) {
        const tat = parseTattooState(curCal.tattoo);
        if (tat) {
          bundle.phys.markStyle = tat.style;
          bundle.phys.markLevel = tat.style === 'none' ? 0 : tat.level;
          if (tat.style !== 'none') {
            appendIntimateLog(state, name, `淫纹校准：「${TATTOO_META[tat.style].label}」Lv.${tat.level}`);
          }
        }
        prevCal.tattoo = curCal.tattoo;
        dirty = true;
      }

      if (curCal.modifiers && curCal.modifiers !== prevCal.modifiers) {
        const mod = parsePhysModifiers(curCal.modifiers);
        if (mod.emergencyPill) pendingEmergencyPill = true;
        if (mod.ovulationInducer) {
          bundle.phys.ovulationInducerUntilDay = day + 3;
          if (mod.dualOvulation) bundle.phys.dualOvulation = true;
          appendIntimateLog(state, name, mod.dualOvulation ? '触发双排卵诱导' : '服用排卵诱发剂');
        }
        if (mod.implantationBoost) {
          bundle.phys.implantationBoostUntilDay = day + 7;
          appendIntimateLog(state, name, '着床稳定加成生效');
        }
        if (mod.protection === '生效') bundle.phys.protectionActive = true;
        if (mod.protection === '解除') bundle.phys.protectionActive = false;
        if (mod.cervix) {
          bundle.phys.cervixState = mod.cervix;
          bundle.phys.cervixOverrideUntilDay = mod.cervix === 'descended' ? day + 2 : null;
        }
        prevCal.modifiers = curCal.modifiers;
        dirty = true;
      }

      if (curCal.innate && curCal.innate !== prevCal.innate) {
        const inn = parseInnateDefense(curCal.innate);
        if (inn.defense) bundle.dev.defense = inn.defense;
        if (inn.shy) bundle.dev.shy = true;
        if (inn.sensoryResist) bundle.dev.sensoryResist = true;
        for (const t of inn.innateTraits) {
          if (!bundle.dev.innateTraits.includes(t)) bundle.dev.innateTraits.push(t);
        }
        prevCal.innate = curCal.innate;
        dirty = true;
      }

      if (curCal.baseline && curCal.baseline !== prevCal.baseline && cfg.intimateMonitorMode !== 'phys_only') {
        const base = parseBaselineProfile(curCal.baseline, protagName);
        applyBaselineProfileToBundle(bundle, base, day, cfg.intimateDevSpeed);
        prevCal.baseline = curCal.baseline;
        dirty = true;
      }

      state.appliedCalibrations[name] = prevCal;

      // 4b. 本轮量化事件区幂等结算（基于 eventSeq|eventTime|roundFingerprint，跨日常楼层绝不重复触发）
      const parsedRound = parseIntimateMonitorRow(rowInput, protagName);
      if (parsedRound.hasRoundActivity) {
        const token = `${parsedRound.eventSeq}|${parsedRound.eventTime}|${parsedRound.roundFingerprint}`;
        if (state.processedEvents[name] !== token) {
          state.processedEvents[name] = token;
          const bondBonus = bundle.phys.markStyle === 'bond' ? 1 + bundle.phys.markLevel * 0.12 : 1.0;
          const mult = speed.expMult * bondBonus;

          // ① 先排出
          if (parsedRound.wombDrain?.before) {
            const cur = summarizeWomb(bundle.phys, day);
            if (cur.totalVolumeMl > 0) {
              resizeWombPool(bundle.phys, day, cur.totalVolumeMl * parsedRound.wombDrain.rate);
              appendIntimateLog(state, name, `宫腔先排出（${parsedRound.wombDrain.label}）`);
            }
          }

          // ② 多来源内射写入 5 日精液池（原生支持 3P/4P 一女多男）
          for (const c of parsedRound.creampies) {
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
              appendIntimateLog(state, name, `内射 +${res.addedMl}ml（来源：${c.source}×${c.count}）`);
            } else {
              appendIntimateLog(state, name, '本次射精被防护拦截');
            }
          }

          // ③ 后排出（默认顺序）
          if (parsedRound.wombDrain && !parsedRound.wombDrain.before) {
            const cur = summarizeWomb(bundle.phys, day);
            if (cur.totalVolumeMl > 0) {
              resizeWombPool(bundle.phys, day, cur.totalVolumeMl * parsedRound.wombDrain.rate);
              appendIntimateLog(state, name, `宫腔排出（${parsedRound.wombDrain.label}）`);
            }
          }

          // ④ 非纯生理模式：五部位刺激、宫口、体液、分部位绝顶、多对象边界与印记
          if (cfg.intimateMonitorMode !== 'phys_only') {
            const activePartners = parsedRound.partners.filter(p => p && p !== '自身' && p !== '自己');
            const primaryPartner = activePartners[0] || protagName;
            const ongoingOnly =
              (parsedRound.ongoingV && parsedRound.stim.V > 0 && parsedRound.stim.M === 0 && parsedRound.stim.B === 0 && parsedRound.stim.C === 0 && parsedRound.stim.A === 0)
              || (parsedRound.ongoingA && parsedRound.stim.A > 0 && parsedRound.stim.M === 0 && parsedRound.stim.B === 0 && parsedRound.stim.C === 0 && parsedRound.stim.V === 0);

            const hasAnyStim = ZONE_KEYS.some(k => parsedRound.stim[k] > 0) || parsedRound.stim.womb > 0;
            if (hasAnyStim && !ongoingOnly) {
              bundle.dev.counts.sexTurns += 1;
              for (const pName of (activePartners.length ? activePartners : [protagName])) {
                const p = ensurePartner(bundle.dev, pName);
                p.turns += 1;
                p.lastDay = day;
              }
            }

            const stimulatedZones: ZoneKey[] = [];
            for (const zKey of ZONE_KEYS) {
              const cnt = parsedRound.stim[zKey];
              if (cnt <= 0) continue;
              stimulatedZones.push(zKey);
              bundle.dev.zones[zKey].count += cnt;
              bundle.dev.zones[zKey].exp = Number((bundle.dev.zones[zKey].exp + 1.4 * cnt * mult).toFixed(2));
            }
            if (parsedRound.stim.womb > 0) {
              bundle.dev.wombDev.exp = Number((bundle.dev.wombDev.exp + 1.8 * parsedRound.stim.womb * mult).toFixed(2));
            }

            // V 肉体印记（支持一女多男时用 V印记:对象名 显式指定）
            if (parsedRound.stim.V > 0) {
              const impPartner = parsedRound.imprintPartner || primaryPartner;
              if (impPartner && impPartner !== '自身' && impPartner !== '自己') {
                if (!bundle.dev.imprintCurrentPartner) {
                  bundle.dev.imprintCurrentPartner = impPartner;
                  bundle.dev.imprintCoverPct = Math.min(100, bundle.dev.imprintCoverPct + 20 * parsedRound.stim.V);
                } else if (bundle.dev.imprintCurrentPartner === impPartner) {
                  bundle.dev.imprintCoverPct = Math.min(100, bundle.dev.imprintCoverPct + 12 * parsedRound.stim.V);
                } else {
                  bundle.dev.imprintPrevPartner = bundle.dev.imprintCurrentPartner;
                  bundle.dev.imprintCurrentPartner = impPartner;
                  bundle.dev.imprintCoverPct = Math.min(100, 15 * parsedRound.stim.V);
                }
              }
            }

            // 精饮 / 肛射
            if (parsedRound.drinks > 0) {
              bundle.dev.counts.drinks += parsedRound.drinks;
              bundle.dev.semenAddictExp = Number((bundle.dev.semenAddictExp + 2.0 * parsedRound.drinks * mult).toFixed(2));
              ensurePartner(bundle.dev, primaryPartner).totalSemen += parsedRound.drinks;
            }
            if (parsedRound.analEjac > 0) {
              bundle.dev.zones.A.count += parsedRound.analEjac;
              bundle.dev.zones.A.exp = Number((bundle.dev.zones.A.exp + 1.4 * parsedRound.analEjac * mult).toFixed(2));
              if (!stimulatedZones.includes('A')) stimulatedZones.push('A');
            }

            // 合意 / 初体验 / 关系变化
            for (const cg of parsedRound.consents) {
              const p = ensurePartner(bundle.dev, cg.partner);
              if (cg.key === 'all') {
                for (const k of CONSENT_KEYS) p.consents[k] = true;
              } else {
                p.consents[cg.key] = true;
              }
            }
            for (const ft of parsedRound.firstTimes) {
              recordFirstTime(bundle.dev, { ...ft, day });
            }
            if (parsedRound.relationShift) {
              if (parsedRound.relationShift === '思慕') bundle.dev.loveLevel = Math.max(bundle.dev.loveLevel, 1);
              else if (parsedRound.relationShift === '恋慕') bundle.dev.loveLevel = Math.max(bundle.dev.loveLevel, 2);
              else if (parsedRound.relationShift === '相思相爱') bundle.dev.loveLevel = Math.max(bundle.dev.loveLevel, 3);
              else if (parsedRound.relationShift === '反发') bundle.dev.resentment = Math.min(3, bundle.dev.resentment + 1);
              else if (parsedRound.relationShift === '消反发') bundle.dev.resentment = Math.max(0, bundle.dev.resentment - 1);
            }

            // 分部位绝顶（精准推进 ORGASM_GATES）
            applyZoneOrgasms(bundle.dev, parsedRound.zoneOrgasms, stimulatedZones, cfg.intimateDevSpeed, bundle.phys);
            recomputeDevLevels(bundle.dev, cfg.intimateDevSpeed);
          }

          dirty = true;
        }
      }

      // ⑤ 紧急避孕药在精液池结算后生效（同日防重复）
      if (pendingEmergencyPill && !bundle.phys.pillNote.includes(`第 ${day} 天服用紧急避孕药`)) {
        applyEmergencyPill(bundle.phys, day);
        appendIntimateLog(state, name, '服用紧急避孕药（周期顺延 5 天）');
        dirty = true;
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

/** 构造注入主聊天世界书（setExtensionPrompt 内存槽）的只读提示词文本 */
export function buildIntimateWorldbookText(): string {
  const cfg = getConfig();
  if (cfg.intimateMonitorMode === 'off' || cfg.intimateMonitorMode === 'record_only') return '';
  const state = peekIntimateStore();
  const protagName = String(getCellByHeader('主角信息', 1, '姓名') || '主角').trim() || '主角';
  const lines: string[] = [];

  for (const bundle of Object.values(state.characters)) {
    if (!bundle.phys.present || bundle.phys.gender !== 'female') continue;
    const physLine = buildPhysPromptLine(bundle.phys, state.currentDay);
    if (physLine) lines.push(`【${bundle.phys.name} · 生理体感】${physLine}`);
    if (cfg.intimateMonitorMode !== 'phys_only') {
      const activePartner = bundle.dev.partners[protagName] ? protagName : '主角';
      const devLine = buildSixDimDevPrompt(bundle.dev, {
        style: cfg.intimateDevStyle,
        antiGodmod: cfg.intimateAntiGodmod,
        activePartner,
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

/** 为立绘/正文插图提供精细动态标签（4 系淫纹 / 三档显怀 / 满溢微隆） */
export function getPortraitIntimateTags(charName: string): string[] {
  const state = peekIntimateStore();
  const bundle = state.characters[String(charName || '').trim()];
  if (!bundle) return [];
  const tags: string[] = [];
  if (bundle.phys.markStyle !== 'none' && bundle.phys.markLevel > 0) {
    tags.push('womb tattoo');
    if (bundle.phys.markStyle === 'bloom') tags.push('pink floral pubic tattoo');
    else if (bundle.phys.markStyle === 'fallen') tags.push('purple spade thorn womb tattoo');
    else if (bundle.phys.markStyle === 'wing') tags.push('golden winged womb crest');
    else if (bundle.phys.markStyle === 'bond') tags.push('crimson heart-lock womb tattoo');
    if (bundle.phys.markLevel >= 4) tags.push('glowing womb tattoo');
  }
  if (bundle.phys.pregnancy) {
    const days = state.currentDay - bundle.phys.pregnancy.conceivedDay;
    if (days >= 210) tags.push('heavily pregnant', 'full-term pregnant belly');
    else if (days >= 140) tags.push('pregnant', 'large pregnant belly');
    else if (days >= 70) tags.push('slightly pregnant', 'pregnant belly');
  } else {
    const womb = summarizeWomb(bundle.phys, state.currentDay);
    if (womb.totalVolumeMl >= 80) {
      tags.push('slightly bloated lower abdomen', 'full stomach');
    }
  }
  return tags;
}

/** 生成简明中文可见特征描述（供立绘/正文插图资料块参考；无可见特征返回 ''） */
export function buildPortraitIntimateSummary(charName: string): string {
  const state = peekIntimateStore();
  const bundle = state.characters[String(charName || '').trim()];
  if (!bundle) return '';
  const items: string[] = [];
  if (bundle.phys.markStyle !== 'none' && bundle.phys.markLevel > 0) {
    const meta = TATTOO_META[bundle.phys.markStyle];
    items.push(`小腹带有「${meta.label} Lv.${bundle.phys.markLevel}」淫纹${bundle.phys.markLevel >= 4 ? '（微光浮现）' : ''}`);
  }
  if (bundle.phys.pregnancy) {
    const days = state.currentDay - bundle.phys.pregnancy.conceivedDay;
    const week = Math.max(1, 1 + Math.floor(Math.max(0, state.currentDay - bundle.phys.pregnancy.lmpDay) / 7));
    if (days >= 210) items.push(`孕 ${week} 周临产高隆腹`);
    else if (days >= 140) items.push(`孕 ${week} 周腹部明显隆起`);
    else if (days >= 70) items.push(`孕 ${week} 周小腹微显柔和弧度`);
  } else {
    const womb = summarizeWomb(bundle.phys, state.currentDay);
    if (womb.totalVolumeMl >= 80) items.push(`小腹因大量灌注（约 ${womb.totalVolumeMl}ml）微微隆起`);
  }
  return items.join('；');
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
  const prompt = `请根据角色「${charName}」的设定，输出多行严格的键=值初始化档案（勿输出多余解释）：
体质=普通/易孕/难孕/未初潮/不孕
防线=防线:高/中/低;易羞;易湿/怕痛/容易高潮/气味弱点/洁癖/天生名器/母乳/潮喷
淫纹=无（或 开花:1~5 / 堕落:1~5 / 圣翼:1~5 / 隶属:1~5）
基线=处女或非处;M0~5/B0~5/C0~5/V0~5/A0~5/宫0~3/精0~5;爱:初识|思慕|恋慕|相思相爱/欲:矜持|初尝贪欢|爱欲|淫乱
参考资料：${reference}`.slice(0, 1400);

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
    const protagName = String(getCellByHeader('主角信息', 1, '姓名') || '主角').trim() || '主角';
    let appliedV52 = false;
    for (const line of text.split(/\r?\n/).map(s => s.trim()).filter(Boolean)) {
      if (/^基线\s*[=＝:：]/.test(line)) {
        const baseVal = line.replace(/^基线\s*[=＝:：]\s*/, '');
        applyBaselineProfileToBundle(bundle, parseBaselineProfile(baseVal, protagName), state.currentDay, getConfig().intimateDevSpeed);
        appliedV52 = true;
      } else if (/^防线\s*[=＝:：]/.test(line)) {
        const inn = parseInnateDefense(line.replace(/^防线\s*[=＝:：]\s*/, ''));
        if (inn.defense) bundle.dev.defense = inn.defense;
        if (inn.shy) bundle.dev.shy = true;
        if (inn.sensoryResist) bundle.dev.sensoryResist = true;
        for (const t of inn.innateTraits) {
          if (!bundle.dev.innateTraits.includes(t)) bundle.dev.innateTraits.push(t);
        }
        appliedV52 = true;
      } else if (/^淫纹\s*[=＝:：]/.test(line)) {
        const tat = parseTattooState(line.replace(/^淫纹\s*[=＝:：]\s*/, ''));
        if (tat) {
          bundle.phys.markStyle = tat.style;
          bundle.phys.markLevel = tat.level;
          appliedV52 = true;
        }
      } else if (/^体质\s*[=＝:：]/.test(line)) {
        const tVal = line.replace(/^体质\s*[=＝:：]\s*/, '');
        const hit = FERTILITY_TRAITS.find(t => tVal.includes(t));
        if (hit) {
          bundle.phys.trait = hit;
          appliedV52 = true;
        }
      }
    }
    if (!appliedV52) {
      applyParsedEventToBundle(state, bundle, parseMonitorEventsText(text, protagName));
    }
    await saveIntimateStore(state);
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : String(err) };
  }
}
