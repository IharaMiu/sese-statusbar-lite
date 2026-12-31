// ===== era 五部位双轨开发 · 合意边界 · 初体验铭牌 · 肉体印记覆盖 · 六维引导引擎 =====
// 100% 本地确定性计算（吸收自 2.12.3 DevEngineV27），无外联。

import type {
  ConsentKey,
  ConsentMap,
  DevSpeedMode,
  DevStyleMode,
  EraDevState,
  FemalePhysState,
  FirstTimeEntry,
  IntimateCharacterBundle,
  LoveStage,
  LustStage,
  ManualCharacterEditDraft,
  ParsedBaselineProfile,
  ParsedZoneOrgasms,
  PartnerRecord,
  ZoneKey,
} from './types';
import { resizeWombPool } from './gestation';

export const ZONE_KEYS: readonly ZoneKey[] = ['M', 'B', 'C', 'V', 'A'];

export const ZONE_META: Record<ZoneKey, { key: ZoneKey; name: string; full: string }> = {
  M: { key: 'M', name: '唇口', full: '唇口 / 口腔 / 咽喉' },
  B: { key: 'B', name: '胸部', full: '胸部 / 乳头' },
  C: { key: 'C', name: '阴蒂', full: '阴蒂' },
  V: { key: 'V', name: '阴道', full: '阴道 / 子宫口' },
  A: { key: 'A', name: '后庭', full: '后庭 / 肛门' },
};

export const EXP_THRESHOLDS = [0, 4, 12, 28, 56, 100] as const;
export const ORGASM_GATES = [0, 0, 0, 2, 6, 12] as const;
export const TECH_THRESHOLDS = [0, 3, 8, 16, 28, 45] as const;
export const SEMEN_ADDICT_THRESHOLDS = [0, 4, 10, 20, 35, 55] as const;
export const WOMB_DEV_THRESHOLDS = [0, 4, 12, 26] as const;
export const WOMB_DEV_LABELS = ['紧闭未开', '宫口初软', '下沉迎合', '子宫口性感 · 终结技'] as const;

export const CONSENT_META: ReadonlyArray<{ key: ConsentKey; label: string; short: string }> = [
  { key: 'kiss', label: '接吻', short: '接吻' },
  { key: 'sex', label: '亲密', short: '亲密' },
  { key: 'raw', label: '无套', short: '无套' },
  { key: 'dangerRaw', label: '危险日内射', short: '危险日' },
  { key: 'drink', label: '精饮', short: '精饮' },
  { key: 'anal', label: '后庭', short: '后庭' },
  { key: 'publicPlay', label: '公开特殊', short: '公开' },
];

export const CONSENT_KEYS: readonly ConsentKey[] = CONSENT_META.map(m => m.key);

export const LOVE_ORDER: readonly LoveStage[] = ['初识', '思慕', '恋慕', '相思相爱'];
export const LUST_ORDER: readonly LustStage[] = ['矜持', '初尝贪欢', '爱欲', '淫乱'];

export const DEV_SPEED_MODES: Record<DevSpeedMode, { id: DevSpeedMode; label: string; expMult: number; reqMult: number }> = {
  slow: { id: 'slow', label: '慢热 0.5×', expMult: 0.5, reqMult: 1.5 },
  standard: { id: 'standard', label: '标准 1.0×', expMult: 1.0, reqMult: 1.0 },
  fast: { id: 'fast', label: '速通 1.8×', expMult: 1.8, reqMult: 0.65 },
};

export const DEV_STYLE_MODES: Record<DevStyleMode, { id: DevStyleMode; label: string; desc: string }> = {
  subtle: { id: 'subtle', label: '含蓄', desc: '含蓄纯爱：侧重心跳、脸红、喘息紊乱与隐秘余韵' },
  standard: { id: 'standard', label: '标准', desc: '标准艳丽：精准刻画湿润、敏感开关、残留与反差' },
  era: { id: 'era', label: 'era', desc: '浓烈 era：拉满肉壁定型、宫口迎合与日常余韵' },
};

export function makeEmptyConsents(): ConsentMap {
  return { kiss: false, sex: false, raw: false, dangerRaw: false, drink: false, anal: false, publicPlay: false };
}

export function createEraDevState(name: string, opts?: { isProtagonist?: boolean }): EraDevState {
  const zones = {} as Record<ZoneKey, { exp: number; level: number; count: number; orgasms: number; techTier: number }>;
  for (const k of ZONE_KEYS) {
    zones[k] = { exp: 0, level: 0, count: 0, orgasms: 0, techTier: 0 };
  }
  return {
    name,
    isProtagonist: opts?.isProtagonist === true,
    defense: 'mid',
    shy: false,
    sensoryResist: false,
    innateTraits: [],
    zones,
    wombDev: { exp: 0, level: 0, orgasms: 0 },
    semenAddictExp: 0,
    semenAddictLevel: 0,
    loveLevel: 0,
    lustLevel: 0,
    resentment: 0,
    partners: {},
    imprintPrevPartner: '',
    imprintCurrentPartner: '',
    imprintCoverPct: 0,
    firstTimes: [],
    counts: {
      sexTurns: 0,
      creampies: 0,
      orgasms: 0,
      drinks: 0,
      birthCount: 0,
      childCount: 0,
    },
  };
}

export function ensurePartner(dev: EraDevState, partnerName: string): PartnerRecord {
  const key = (partnerName || '主角').trim() || '主角';
  if (!dev.partners[key]) {
    dev.partners[key] = {
      name: key,
      turns: 0,
      vaginalMl: 0,
      totalSemen: 0,
      consents: makeEmptyConsents(),
      lastDay: null,
    };
  }
  return dev.partners[key];
}

export function recomputeDevLevels(dev: EraDevState, speedMode: DevSpeedMode = 'standard'): void {
  const speed = DEV_SPEED_MODES[speedMode] || DEV_SPEED_MODES.standard;
  for (const k of ZONE_KEYS) {
    const z = dev.zones[k];
    let lvl = 0;
    for (let i = 1; i <= 5; i += 1) {
      const expReq = Math.max(1, Math.ceil(EXP_THRESHOLDS[i] * speed.reqMult));
      const orgReq = Math.max(0, Math.ceil(ORGASM_GATES[i] * speed.reqMult));
      if (z.exp >= expReq && z.orgasms >= orgReq) lvl = i;
    }
    z.level = lvl;

    let tech = 0;
    for (let i = 1; i <= 5; i += 1) {
      if (z.count >= Math.max(1, Math.ceil(TECH_THRESHOLDS[i] * speed.reqMult))) tech = i;
    }
    z.techTier = tech;
  }

  let wombLvl = 0;
  for (let i = 1; i <= 3; i += 1) {
    if (dev.wombDev.exp >= Math.max(1, Math.ceil(WOMB_DEV_THRESHOLDS[i] * speed.reqMult))) wombLvl = i;
  }
  dev.wombDev.level = wombLvl;

  let addictLvl = 0;
  for (let i = 1; i <= 5; i += 1) {
    if (dev.semenAddictExp >= Math.max(1, Math.ceil(SEMEN_ADDICT_THRESHOLDS[i] * speed.reqMult))) addictLvl = i;
  }
  dev.semenAddictLevel = addictLvl;

  // 爱欲轨道基于总开发度与高潮数自然推进
  const totalZoneLvl = ZONE_KEYS.reduce((s, k) => s + dev.zones[k].level, 0);
  if (totalZoneLvl >= 16 || dev.counts.orgasms >= 20) dev.lustLevel = Math.max(dev.lustLevel, 3);
  else if (totalZoneLvl >= 9 || dev.counts.orgasms >= 8) dev.lustLevel = Math.max(dev.lustLevel, 2);
  else if (totalZoneLvl >= 3 || dev.counts.sexTurns >= 2) dev.lustLevel = Math.max(dev.lustLevel, 1);
}

const ACTION_TO_ZONE: Record<string, ZoneKey[]> = {
  接吻: ['M'],
  口交: ['M'],
  清洁: ['M'],
  口部清洁: ['M'],
  精饮: ['M'],
  胸抚: ['B'],
  乳交: ['B'],
  阴蒂: ['C'],
  自慰: ['C'],
  阴道: ['V'],
  阴道续: ['V'],
  子宫口: ['V'],
  子宫高潮: ['V'],
  后庭: ['A'],
  后庭续: ['A'],
  肛射: ['A'],
  手淫: [],
  足交: [],
  体表射精: [],
  绝顶: [],
  潮喷: ['C', 'V'],
};

/** 结算一轮亲密动作，累加五部位经验、宫口开发、精液中毒、肉体印记覆盖度 */
export function applyIntimacyActions(
  dev: EraDevState,
  actions: Array<{ action: string; count: number; partner: string; ongoing?: boolean }>,
  day: number,
  speedMode: DevSpeedMode = 'standard',
  phys?: FemalePhysState,
): void {
  if (!actions.length) return;
  const speed = DEV_SPEED_MODES[speedMode] || DEV_SPEED_MODES.standard;
  const bondBonus = phys && phys.markStyle === 'bond' ? 1 + phys.markLevel * 0.12 : 1.0;
  const mult = speed.expMult * bondBonus;
  const hasNewTurnAction = actions.some(a => !a.ongoing);
  if (hasNewTurnAction) dev.counts.sexTurns += 1;
  // 优先向本轮实际受刺激部位分配笼统绝顶，杜绝全堆在历史首位的唇口 M
  const roundStimZones = new Set<ZoneKey>();
  for (const act of actions) {
    for (const zKey of (ACTION_TO_ZONE[act.action] || [])) roundStimZones.add(zKey);
  }

  for (const act of actions) {
    const count = Math.max(1, Math.min(20, Math.floor(act.count || 1)));
    const partner = ensurePartner(dev, act.partner || '主角');
    if (!act.ongoing) partner.turns += 1;
    partner.lastDay = day;

    if (act.action === '绝顶' || act.action === '子宫高潮' || act.action === '潮喷') {
      dev.counts.orgasms += count;
      const targetZones = act.action === '子宫高潮'
        ? (['V'] as ZoneKey[])
        : roundStimZones.size > 0
          ? ZONE_KEYS.filter(zKey => roundStimZones.has(zKey))
          : ZONE_KEYS.filter(zKey => dev.zones[zKey].count > 0);
      if (targetZones.length > 0) {
        const each = Math.floor(count / targetZones.length);
        const rem = count % targetZones.length;
        targetZones.forEach((zKey, idx) => {
          dev.zones[zKey].orgasms += each + (idx < rem ? 1 : 0);
        });
      }
      if (act.action === '子宫高潮') {
        dev.wombDev.orgasms += count;
        dev.wombDev.exp = Number((dev.wombDev.exp + 2.5 * count * mult).toFixed(2));
      }
    }
    if (act.action === '精饮') {
      dev.counts.drinks += count;
      dev.semenAddictExp = Number((dev.semenAddictExp + 2.0 * count * mult).toFixed(2));
      partner.totalSemen += count;
    }
    if (act.action === '子宫口') {
      dev.wombDev.exp = Number((dev.wombDev.exp + 1.8 * count * mult).toFixed(2));
    }
    if (act.action === '阴道') {
      // 更新肉体印记覆盖度
      if (!dev.imprintCurrentPartner) {
        dev.imprintCurrentPartner = partner.name;
        dev.imprintCoverPct = Math.min(100, dev.imprintCoverPct + 20 * count);
      } else if (dev.imprintCurrentPartner === partner.name) {
        dev.imprintCoverPct = Math.min(100, dev.imprintCoverPct + 12 * count);
      } else {
        dev.imprintPrevPartner = dev.imprintCurrentPartner;
        dev.imprintCurrentPartner = partner.name;
        dev.imprintCoverPct = Math.min(100, 15 * count);
      }
    }

    const zones = ACTION_TO_ZONE[act.action] || [];
    for (const zKey of zones) {
      const z = dev.zones[zKey];
      z.count += count;
      z.exp = Number((z.exp + 1.4 * count * mult).toFixed(2));
    }
  }

  recomputeDevLevels(dev, speedMode);
}

/** 精确按部位结算本轮绝顶次数（修复笼统高潮全堆在唇口 M 导致 V/C/B/A 无法升上 Lv.3+ 的缺陷）。 */
export function applyZoneOrgasms(
  dev: EraDevState,
  orgasms: ParsedZoneOrgasms,
  stimulatedZonesThisRound: ZoneKey[],
  speedMode: DevSpeedMode = 'standard',
  phys?: FemalePhysState,
): void {
  const speed = DEV_SPEED_MODES[speedMode] || DEV_SPEED_MODES.standard;
  const bondBonus = phys && phys.markStyle === 'bond' ? 1 + phys.markLevel * 0.12 : 1.0;
  const mult = speed.expMult * bondBonus;
  let addedTotal = 0;

  for (const zKey of ZONE_KEYS) {
    const n = orgasms[zKey] || 0;
    if (n <= 0) continue;
    dev.zones[zKey].orgasms += n;
    dev.zones[zKey].exp = Number((dev.zones[zKey].exp + 1.6 * n * mult).toFixed(2));
    addedTotal += n;
  }

  if (orgasms.womb && orgasms.womb > 0) {
    const n = orgasms.womb;
    dev.wombDev.orgasms += n;
    dev.wombDev.exp = Number((dev.wombDev.exp + 2.5 * n * mult).toFixed(2));
    if (!orgasms.V) {
      dev.zones.V.orgasms += n;
      dev.zones.V.exp = Number((dev.zones.V.exp + 1.2 * n * mult).toFixed(2));
    }
    addedTotal += n;
  }

  if (orgasms.squirt && orgasms.squirt > 0) {
    const n = orgasms.squirt;
    dev.zones.C.exp = Number((dev.zones.C.exp + 1.1 * n * mult).toFixed(2));
    dev.zones.V.exp = Number((dev.zones.V.exp + 1.1 * n * mult).toFixed(2));
    if (!orgasms.C && !orgasms.V && !orgasms.womb) {
      dev.zones.C.orgasms += n;
      dev.zones.V.orgasms += n;
      addedTotal += n;
    }
  }

  if (orgasms.generic && orgasms.generic > 0) {
    const n = orgasms.generic;
    const pool = stimulatedZonesThisRound.length > 0
      ? stimulatedZonesThisRound
      : ZONE_KEYS.filter(k => dev.zones[k].count > 0);
    if (pool.length > 0) {
      const each = Math.floor(n / pool.length);
      const rem = n % pool.length;
      pool.forEach((zKey, idx) => {
        dev.zones[zKey].orgasms += each + (idx < rem ? 1 : 0);
      });
    }
    addedTotal += n;
  }

  if (addedTotal > 0) {
    dev.counts.orgasms += addedTotal;
  }
  recomputeDevLevels(dev, speedMode);
}

/** 根据独立 `私密监测表` 的常驻开发基线列进行水位抬升与历史铭牌同步（绝不因门槛校验掉级）。 */
export function applyBaselineProfileToBundle(
  bundle: IntimateCharacterBundle,
  baseline: ParsedBaselineProfile,
  day: number,
  speedMode: DevSpeedMode = 'standard',
): void {
  const dev = bundle.dev;
  const speed = DEV_SPEED_MODES[speedMode] || DEV_SPEED_MODES.standard;

  for (const zKey of ZONE_KEYS) {
    const targetLvl = baseline.zones[zKey];
    if (targetLvl === undefined) continue;
    const lvl = Math.max(dev.zones[zKey].level, Math.max(0, Math.min(5, Math.floor(targetLvl))));
    if (lvl <= 0) continue;
    const minExp = Math.max(1, Math.ceil(EXP_THRESHOLDS[lvl] * speed.reqMult));
    const minOrg = Math.max(0, Math.ceil(ORGASM_GATES[lvl] * speed.reqMult));
    dev.zones[zKey].exp = Math.max(dev.zones[zKey].exp, minExp);
    dev.zones[zKey].orgasms = Math.max(dev.zones[zKey].orgasms, minOrg);
    dev.zones[zKey].level = lvl;
  }

  if (baseline.virgin === false && dev.zones.V.level === 0) {
    const minExp = Math.max(1, Math.ceil(EXP_THRESHOLDS[1] * speed.reqMult));
    dev.zones.V.exp = Math.max(dev.zones.V.exp, minExp);
    dev.zones.V.level = 1;
  }

  if (baseline.wombLevel !== undefined && baseline.wombLevel > dev.wombDev.level) {
    const wLvl = Math.max(0, Math.min(3, Math.floor(baseline.wombLevel)));
    if (wLvl > 0) {
      const wMin = Math.max(1, Math.ceil(WOMB_DEV_THRESHOLDS[wLvl] * speed.reqMult));
      dev.wombDev.exp = Math.max(dev.wombDev.exp, wMin);
      dev.wombDev.level = wLvl;
    }
  }

  if (baseline.semenAddictLevel !== undefined && baseline.semenAddictLevel > dev.semenAddictLevel) {
    const aLvl = Math.max(0, Math.min(5, Math.floor(baseline.semenAddictLevel)));
    if (aLvl > 0) {
      const aMin = Math.max(1, Math.ceil(SEMEN_ADDICT_THRESHOLDS[aLvl] * speed.reqMult));
      dev.semenAddictExp = Math.max(dev.semenAddictExp, aMin);
      dev.semenAddictLevel = aLvl;
    }
  }

  if (baseline.loveLevel !== undefined) {
    dev.loveLevel = Math.max(dev.loveLevel, Math.max(0, Math.min(3, baseline.loveLevel)));
  }
  const targetLust = baseline.lustLevel !== undefined
    ? Math.max(dev.lustLevel, Math.max(0, Math.min(3, baseline.lustLevel)))
    : dev.lustLevel;

  for (const ft of baseline.firstTimes) {
    const existing = dev.firstTimes.find(f => f.slot === ft.slot);
    if (!existing) {
      dev.firstTimes.push({ ...ft, day });
    } else if (existing.partner === '未知' && ft.partner && ft.partner !== '未知') {
      existing.partner = ft.partner;
      if (ft.note) existing.note = ft.note;
    }
  }

  for (const cg of baseline.consents) {
    const p = ensurePartner(dev, cg.partner);
    if (cg.key === 'all') {
      for (const k of CONSENT_KEYS) p.consents[k] = true;
    } else {
      p.consents[cg.key] = true;
    }
  }

  if (baseline.imprintPartner && !dev.imprintCurrentPartner) {
    dev.imprintCurrentPartner = baseline.imprintPartner;
    dev.imprintCoverPct = Math.max(dev.imprintCoverPct, 85);
  }

  const totalZoneOrgasms = ZONE_KEYS.reduce((s, k) => s + dev.zones[k].orgasms, 0);
  dev.counts.orgasms = Math.max(dev.counts.orgasms, totalZoneOrgasms);
  recomputeDevLevels(dev, speedMode);
  dev.lustLevel = Math.max(dev.lustLevel, targetLust);
}

/** 记录初体验铭牌（同一槽位仅记录首次） */
export function recordFirstTime(dev: EraDevState, entry: FirstTimeEntry): boolean {
  if (dev.firstTimes.some(f => f.slot === entry.slot)) return false;
  dev.firstTimes.push(entry);
  return true;
}

/** 玩家手动编辑角色生理与开发档案（确保等级门槛、精液池、统计口径自洽不回弹） */
export function applyManualCharacterEdits(
  bundle: IntimateCharacterBundle,
  day: number,
  draft: ManualCharacterEditDraft,
  speedMode: DevSpeedMode = 'standard',
): void {
  const phys = bundle.phys;
  const dev = bundle.dev;
  const speed = DEV_SPEED_MODES[speedMode] || DEV_SPEED_MODES.standard;

  // 1. 生理模式切换与日期反算
  if (draft.physMode === 'pregnant') {
    const week = Math.max(1, Math.min(40, Math.floor(draft.pregWeek || 1)));
    const lmpDay = day - (week - 1) * 7;
    const father = (draft.pregFather || phys.pregnancy?.father || '主角').trim() || '主角';
    phys.pregnancy = {
      conceivedDay: Math.min(day, lmpDay + 14),
      lmpDay,
      dueDay: lmpDay + 280,
      father,
      awareness: draft.pregAwareness || phys.pregnancy?.awareness || 'unaware',
      twins: draft.pregTwins === true,
    };
    phys.postpartum = null;
  } else if (draft.physMode === 'postpartum') {
    const ppDays = Math.max(1, Math.min(56, Math.floor(draft.postpartumDays || 1)));
    const outcome = draft.postpartumOutcome || '分娩';
    const children = Math.max(0, Math.min(4, Math.floor(draft.postpartumChildren ?? (outcome === '妊娠中止' ? 0 : 1))));
    const father = (draft.postpartumFather || phys.postpartum?.father || '主角').trim() || '主角';
    phys.postpartum = {
      endedDay: day - (ppDays - 1),
      outcome,
      children,
      father,
    };
    phys.pregnancy = null;
  } else {
    const cDay = Math.max(1, Math.min(28, Math.floor(draft.cycleDay || 1)));
    phys.cycleAnchorDay = day - (cDay - 1);
    phys.pregnancy = null;
    phys.postpartum = null;
  }

  // 2. 生理参数与加成
  phys.trait = draft.trait;
  phys.pillShiftDays = Math.max(0, Math.min(14, Math.floor(draft.pillShiftDays || 0)));
  phys.protectionActive = draft.protectionActive === true;
  phys.cervixState = draft.cervixState;
  phys.cervixOverrideUntilDay = draft.cervixState === 'descended' ? day + 2 : null;
  phys.ovulationInducerUntilDay = draft.ovulationInducer ? day + 3 : null;
  phys.dualOvulation = draft.ovulationInducer && draft.dualOvulation === true;
  phys.implantationBoostUntilDay = draft.implantationBoost ? day + 7 : null;
  phys.markStyle = draft.markStyle;
  phys.markLevel = draft.markStyle === 'none'
    ? 0
    : Math.max(0, Math.min(5, Math.floor(draft.markLevel || 0)));

  // 3. 精液池等比缩放
  if (typeof draft.wombMl === 'number' && Number.isFinite(draft.wombMl)) {
    resizeWombPool(phys, day, draft.wombMl, draft.wombSource);
  }

  // 4. era 开发档案（等级门槛对齐，防止 recomputeDevLevels 回弹）
  if (draft.dev) {
    const dEdit = draft.dev;
    let totalZoneOrgasms = 0;
    for (const k of ZONE_KEYS) {
      const target = dEdit.zones[k];
      if (!target) continue;
      const lvl = Math.max(0, Math.min(5, Math.floor(target.level || 0)));
      const minExp = lvl === 0 ? 0 : Math.max(1, Math.ceil(EXP_THRESHOLDS[lvl] * speed.reqMult));
      const nextExp = lvl < 5 ? Math.max(1, Math.ceil(EXP_THRESHOLDS[lvl + 1] * speed.reqMult)) : Infinity;
      const minOrg = lvl === 0 ? 0 : Math.max(0, Math.ceil(ORGASM_GATES[lvl] * speed.reqMult));
      const cur = dev.zones[k];
      if (cur.exp < minExp) cur.exp = minExp;
      else if (cur.exp >= nextExp) cur.exp = Math.max(minExp, Number((nextExp - 0.1).toFixed(1)));
      cur.orgasms = Math.max(minOrg, Math.max(0, Math.floor(target.orgasms ?? cur.orgasms)));
      cur.level = lvl;
      totalZoneOrgasms += cur.orgasms;
    }

    const wLvl = Math.max(0, Math.min(3, Math.floor(dEdit.wombDevLevel || 0)));
    const wMin = wLvl === 0 ? 0 : Math.max(1, Math.ceil(WOMB_DEV_THRESHOLDS[wLvl] * speed.reqMult));
    const wNext = wLvl < 3 ? Math.max(1, Math.ceil(WOMB_DEV_THRESHOLDS[wLvl + 1] * speed.reqMult)) : Infinity;
    if (dev.wombDev.exp < wMin) dev.wombDev.exp = wMin;
    else if (dev.wombDev.exp >= wNext) dev.wombDev.exp = Math.max(wMin, Number((wNext - 0.1).toFixed(1)));
    dev.wombDev.level = wLvl;

    const aLvl = Math.max(0, Math.min(5, Math.floor(dEdit.semenAddictLevel || 0)));
    const aMin = aLvl === 0 ? 0 : Math.max(1, Math.ceil(SEMEN_ADDICT_THRESHOLDS[aLvl] * speed.reqMult));
    const aNext = aLvl < 5 ? Math.max(1, Math.ceil(SEMEN_ADDICT_THRESHOLDS[aLvl + 1] * speed.reqMult)) : Infinity;
    if (dev.semenAddictExp < aMin) dev.semenAddictExp = aMin;
    else if (dev.semenAddictExp >= aNext) dev.semenAddictExp = Math.max(aMin, Number((aNext - 0.1).toFixed(1)));
    dev.semenAddictLevel = aLvl;

    dev.loveLevel = Math.max(0, Math.min(3, Math.floor(dEdit.loveLevel || 0)));
    const explicitLust = Math.max(0, Math.min(3, Math.floor(dEdit.lustLevel || 0)));
    dev.resentment = Math.max(0, Math.min(3, Math.floor(dEdit.resentment || 0)));
    dev.defense = dEdit.defense;
    dev.shy = dEdit.shy === true;
    dev.sensoryResist = dEdit.sensoryResist === true;
    dev.innateTraits = dEdit.innateTraits.map(s => s.trim()).filter(Boolean);

    dev.counts.sexTurns = Math.max(0, Math.floor(dEdit.counts.sexTurns || 0));
    dev.counts.creampies = Math.max(0, Math.floor(dEdit.counts.creampies || 0));
    dev.counts.drinks = Math.max(0, Math.floor(dEdit.counts.drinks || 0));
    dev.counts.orgasms = Math.max(totalZoneOrgasms, Math.max(0, Math.floor(dEdit.counts.orgasms || 0)));

    dev.firstTimes = dEdit.firstTimes
      .filter(f => f.partner.trim() || f.note.trim())
      .map(f => ({
        slot: f.slot,
        partner: f.partner.trim() || '主角',
        note: f.note.trim(),
        day,
      }));

    recomputeDevLevels(dev, speedMode);
    dev.lustLevel = explicitLust;
  }
}

/** 三段肉体印记覆盖提示词 */
export function buildImprintStagePrompt(dev: EraDevState, style: DevStyleMode = 'standard'): string {
  if (!dev.imprintPrevPartner || !dev.imprintCurrentPartner || dev.imprintPrevPartner === dev.imprintCurrentPartner) {
    return '';
  }
  const idx = style === 'subtle' ? 0 : style === 'era' ? 2 : 1;
  const ex = dev.imprintPrevPartner;
  const now = dev.imprintCurrentPartner;
  if (dev.imprintCoverPct < 35) {
    return [
      `深处仍留着与${ex}磨合出的感官惯性，尚未记熟${now}的节奏。`,
      `深处仍留着与${ex}磨合出的身体习惯，面对${now}的深入易生微妙反差与羞耻。`,
      `肉壁仍牢牢留着${ex}定型的身体惯性，承接${now}时会在新旧落差下剧烈发颤。`,
    ][idx];
  }
  if (dev.imprintCoverPct < 80) {
    return [
      `原本习惯于${ex}的身体记忆，正随着${now}的接触逐步覆写。`,
      `深处原本按${ex}留下的习惯，正被${now}的节奏一步步覆写重塑。`,
      `肉壁里${ex}的旧日惯性正被${now}不断冲刷覆写，深处越来越贴合${now}的节奏。`,
    ][idx];
  }
  return [
    `过往与${ex}留下的旧痕已淡化覆写，身体已记熟${now}的体温与节奏。`,
    `曾属于${ex}的旧痕已被彻底覆写，敏感带与惯性完全贴合${now}。`,
    `过去属于${ex}的肉体旧痕已被彻底抹净，内壁已完全按${now}的节奏重新定型。`,
  ][idx];
}

/** 三环摘要（供人物档案与面板顶部展示） */
export function computeDevSummary(dev: EraDevState): {
  loveLabel: LoveStage;
  lustLabel: LustStage;
  zoneBadge: string;
  avgLevel: number;
  wombLabel: string;
} {
  const sum = ZONE_KEYS.reduce((s, k) => s + dev.zones[k].level, 0);
  return {
    loveLabel: LOVE_ORDER[Math.max(0, Math.min(3, dev.loveLevel))] || '初识',
    lustLabel: LUST_ORDER[Math.max(0, Math.min(3, dev.lustLevel))] || '矜持',
    zoneBadge: ZONE_KEYS.map(k => `${k}${dev.zones[k].level}`).join(' '),
    avgLevel: Number((sum / ZONE_KEYS.length).toFixed(1)),
    wombLabel: WOMB_DEV_LABELS[Math.max(0, Math.min(3, dev.wombDev.level))] || '紧闭未开',
  };
}

/** 生成六维私密开发动态引导文本（受 style / antiGodmod 控制） */
export function buildSixDimDevPrompt(
  dev: EraDevState,
  opts?: { style?: DevStyleMode; antiGodmod?: boolean; activePartner?: string },
): string {
  const style = opts?.style || 'standard';
  const sum = computeDevSummary(dev);
  const partnerKey = (opts?.activePartner || '主角').trim() || '主角';
  const partner = dev.partners[partnerKey];
  const lines: string[] = [];

  if (dev.isProtagonist && opts?.antiGodmod !== false) {
    lines.push(`【主角·${dev.name} · 身体体感参考（仅描写被动生理反应，严禁代替用户做决定或抢写主角台词）】`);
  } else {
    lines.push(`【${dev.name} · ${sum.loveLabel}×${sum.lustLabel}（身体反应不代表主观同意，须贴合角色固有性格与剧情逻辑）】`);
  }

  // 1. 敏感部位
  const hotZones = ZONE_KEYS.filter(k => dev.zones[k].level >= 2).map(k => `${ZONE_META[k].name}Lv.${dev.zones[k].level}`);
  if (hotZones.length > 0) {
    lines.push(`· 敏感部位：${hotZones.join('、')}${dev.wombDev.level > 0 ? `；宫口状态：${sum.wombLabel}` : ''}`);
  }

  // 2. 合意边界（按对象严格隔离）
  if (partner) {
    const granted = CONSENT_META.filter(m => partner.consents[m.key]).map(m => m.label);
    lines.push(`· 对${partner.name}边界：已接受${granted.length ? granted.join('/') : '尚无明确约定'}（其余按性格与当下意愿决定）。`);
  }

  // 3. 防线与先天体质
  const traits = [
    dev.defense === 'high' ? '防线高' : dev.defense === 'low' ? '防线低' : '',
    dev.shy ? '易羞' : '',
    dev.sensoryResist ? '感官抗拒' : '',
    ...dev.innateTraits,
  ].filter(Boolean);
  if (traits.length > 0) lines.push(`· 体质特征：${traits.join('、')}`);

  // 4. 肉体印记
  const imprint = buildImprintStagePrompt(dev, style);
  if (imprint) lines.push(`· 肉体印记：${imprint}`);

  // 5. 精液中毒
  if (dev.semenAddictLevel >= 2) {
    lines.push(`· 条件反射：对熟悉气味与温热灌注已有明显生理记忆（精液中毒 Lv.${dev.semenAddictLevel}）。`);
  }

  return lines.join('\n');
}
