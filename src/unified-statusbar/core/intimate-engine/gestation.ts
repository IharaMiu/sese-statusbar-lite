// ===== 生理周期 · 5 日精液池衰减 · 多男方受精 · 40 周孕程 · 淫纹核心引擎 =====
// 100% 本地确定性计算（支持传入 rng 便于单测复现），零外联、零 AI 算数学。

import type {
  AwarenessLevel,
  CervixStateKey,
  CyclePhase,
  FemalePhysState,
  FertilityTrait,
  MalePhysState,
  PregnancyOutcome,
  RateMode,
  TattooStyle,
  WombSummary,
} from './types';

export const PHASES: readonly CyclePhase[] = ['经期', '卵泡期', '排卵期', '黄体期'];
export const PHASE_OFFSETS = [0, 7, 13, 18, 28] as const;

export const PHASE_FACTORS: Record<CyclePhase, number> = {
  经期: 0.08,
  卵泡期: 0.9,
  排卵期: 10.0,
  黄体期: 0.12,
};

export const AMOUNT_MULT: Record<'少量' | '常量' | '大量', number> = {
  少量: 0.6,
  常量: 1.0,
  大量: 1.45,
};

export const TRAIT_MODIFIERS: Record<FertilityTrait, { divisor: number; implantationPercent: number }> = {
  普通: { divisor: 1.0, implantationPercent: 100 },
  易孕: { divisor: 0.78, implantationPercent: 135 },
  难孕: { divisor: 1.8, implantationPercent: 55 },
  未初潮: { divisor: 999, implantationPercent: 0 },
  不孕: { divisor: 999, implantationPercent: 0 },
};

export const RATE_MODES: Record<RateMode, { id: RateMode; label: string; fertMult: number; implantMult: number }> = {
  realistic: { id: 'realistic', label: '写实 0.5×', fertMult: 0.5, implantMult: 0.75 },
  standard: { id: 'standard', label: '标准 1.0×', fertMult: 1.0, implantMult: 1.0 },
  erotic: { id: 'erotic', label: '色气 1.5×', fertMult: 1.5, implantMult: 1.25 },
};

export const CERVIX_STATES: Record<CervixStateKey, { key: CervixStateKey; label: string; absorption: number; implantationBonus: number; hint: string }> = {
  closed: { key: 'closed', label: '闭合', absorption: 0.45, implantationBonus: 0, hint: '' },
  softened: { key: 'softened', label: '微张松软', absorption: 0.75, implantationBonus: 4, hint: '小腹深处隐约温热发软，对贴近的触感比平时更敏锐。' },
  descended: { key: 'descended', label: '子宫下沉', absorption: 1.0, implantationBonus: 10, hint: '小腹深处发沉发软，带着一阵说不清的坠胀与隐秘的渴求感。' },
};

export const AWARENESS_LABELS: Record<AwarenessLevel, string> = {
  unaware: '未知情',
  suspecting: '隐约起疑',
  confirmed: '已知有孕',
};

export const TATTOO_META: Record<TattooStyle, { label: string; short: string; effectDesc: string; color: string }> = {
  none: { label: '无淫纹', short: '无', effectDesc: '无额外加成', color: '#888' },
  bloom: { label: '开花', short: '开花', effectDesc: '花蕾蔓藤 · 孕育受精率加成', color: '#e879a0' },
  fallen: { label: '堕落', short: '堕落', effectDesc: '黑桃棘纹 · 精液池留存率加成', color: '#9b59b6' },
  wing: { label: '圣翼', short: '圣翼', effectDesc: '光羽圣徽 · 着床稳定性加成', color: '#f0b840' },
  bond: { label: '隶属', short: '隶属', effectDesc: '心锁缠链 · 顺从与合意开发加成', color: '#e05666' },
};

/** 5 日跨日留存衰减曲线（经过天数 0..4 天） */
export const VOLUME_RETENTION = [1.0, 0.55, 0.28, 0.12, 0.04] as const;
export const VITALITY_NORMAL = [1.0, 0.72, 0.45, 0.22, 0.06] as const;
export const VITALITY_THICK = [1.0, 0.85, 0.62, 0.38, 0.15] as const;

/** 原版 19 段生理 / 孕程（分级信息隔离）/ 产后细腻演绎词库 */
export const GESTATION_PROMPTS = {
  common: '以下为在场人物此刻的体感与私密状态，自然融入神态、呼吸与举止，仍以人物固有性格与当前剧情为准。',
  pregnancyGuidanceAware: '【妊娠中】随孕周显现身体变化与心境倾斜，具体言行融入角色固有性格。',
  postpartumGuidance: '【产后期】分娩后正处体能恢复与激素回落期，身心偏弱易敏，依人物性格与照护处境自然流露。',
  movementHint: '偶尔能察觉腹中细微胎动，那一瞬鲜活的轻触常让心神微动、动作略顿。',
  cycles: {
    经期: '小腹隐隐坠胀发沉，容易疲倦畏寒，耐受力与精力较平日略低。',
    卵泡期: '精力回稳，头脑清明，体力与气色舒展平稳。',
    排卵期: '感官与肌肤触觉格外敏锐，小腹深处隐约泛起温热燥意，对熟人贴近时的气息与目光更易泛起涟漪。',
    黄体期: '体感易倦发沉，胸腹偶有微胀，心绪较平日敏感，对敷衍或紧绷气氛的耐受度略降。',
  } as Record<CyclePhase, string>,
  stages: [
    {
      start: 0, name: '确认期',
      unaware: '外观与体力基本如常，偶有一闪而过的轻微乏力或小腹微闷。',
      suspecting: '外观与体力基本如常，偶有轻微乏力或小腹微闷，心底闪过一丝隐约揣测，暗自避开过于剧烈的举动。',
      confirmed: '外观与体力基本如常，偶有轻微乏力或小腹微闷。心底仍带几分不真实感与隐秘谨慎，面对剧烈动作或风险时下意识更留余地。',
    },
    {
      start: 14, name: '初期反应',
      unaware: '近来莫名嗜睡易倦，闻到油腻或重味常觉反胃，胃口起伏不定，腰腹外观如常；心绪偶有无端烦闷，只当没歇好。',
      suspecting: '嗜睡易倦、闻到油腻易反胃且胃口多变，加上经期迟迟未至，心底猜测与不安渐重，遇冲撞会暗自留力避让。',
      confirmed: '嗜睡易倦、闻到油腻或重味易反胃、胃口多变，腰腹如常，激素起伏使心绪偏敏感；遇冲撞或拉扯会本能先退半步、暗自留力。',
    },
    {
      start: 70, name: '孕中期',
      unaware: '困倦与反胃渐退、精力回稳，却发觉小腹悄悄显出柔和弧度、腰间衣带微紧，起居更偏爱宽松舒适。',
      suspecting: '精力回稳，小腹渐显且腰间衣带收紧，心底猜测愈沉；穿过拥挤处会下意识给腹前留出余地。',
      confirmed: '早孕不适渐退、精力回稳、小腹渐显且腰间衣带收紧，心态踏实。穿过拥挤处自然护腹，言行远离劳顿与风险。',
    },
    {
      start: 154, name: '孕晚期',
      unaware: '腹部明显隆起、腰背酸沉、久站久行气短且睡眠偏浅，步幅变小，长谈偶需缓气。',
      suspecting: '腹部明显隆起、腰背酸沉、久行气短发沉，步幅变小且更在意身旁是否安稳，旁人贴近时会下意识侧身护腹。',
      confirmed: '腹部明显隆起、腰背酸沉、久站久行气短且睡眠偏浅，旁人贴近时会本能侧身护腹，也时常留神腹中胎动是否如常。',
    },
    {
      start: 238, name: '临近预产期',
      unaware: '腹部沉重下坠、起身转身与穿鞋费力、偶感发紧发酸，行动明显放慢。',
      suspecting: '腹部沉重下坠、起身费力、偶感发紧，心绪忐忑且极看重安稳依靠，动作明显放慢。',
      confirmed: '腹部沉重下坠、起身转身费力、偶感发紧发酸，安全感与筹备欲极高；临行先问歇脚处，对亲近者语气沉静中带紧绷。',
    },
  ],
  postpartum: {
    earlyBirth: '分娩后体能大亏、畏冷易倦、起身走动仍有酸痛牵扯，激素骤降使情绪易脆弱；护犊警觉高，极盼安稳照料。',
    midBirth: '体力缓慢回升但仍易腰酸缺觉，情绪渐趋柔软务实，护犊之心由紧绷戒备转为沉稳周全。',
    away: '母婴暂离，体力与睡眠逐步恢复，牵挂随已知消息和人物性格自然流露。',
    abortedEarly: '体能亏损、畏冷易倦、行动尚有牵扯不适，情绪低落敏感，只想安静休养。',
    abortedLate: '体力渐稳但仍易疲倦腰酸，低落情绪逐步缓和，做事量力而行、不再逞强。',
  },
} as const;

export function isNoCycleTrait(trait: FertilityTrait): boolean {
  return trait === '不孕' || trait === '未初潮';
}

export function createMalePhysState(name: string): MalePhysState {
  return { name, thickBonusUntilDay: null, totalEjacCount: 0, lastEjacDay: null };
}

export function createFemalePhysState(
  name: string,
  day: number,
  opts?: { isProtagonist?: boolean; trait?: FertilityTrait; cycleAnchorOffset?: number },
): FemalePhysState {
  // 默认错开不同角色的周期起点（使初始下次经期落在当前日期 + 3..21 天内）
  let hash = 0;
  for (let i = 0; i < name.length; i += 1) hash = (hash * 31 + name.charCodeAt(i)) | 0;
  const offset = opts?.cycleAnchorOffset ?? (7 + (Math.abs(hash) % 14));
  return {
    name,
    isProtagonist: opts?.isProtagonist === true,
    gender: 'female',
    present: true,
    trait: opts?.trait ?? '普通',
    traitNote: '',
    cycleAnchorDay: day - offset,
    cycleLength: 28,
    pillShiftDays: 0,
    pillNote: '',
    ovulationInducerUntilDay: null,
    dualOvulation: false,
    implantationBoostUntilDay: null,
    cervixState: 'closed',
    cervixOverrideUntilDay: null,
    protectionActive: false,
    markStyle: 'none',
    markLevel: 0,
    deposits: [],
    pregnancy: null,
    postpartum: null,
    archive: [],
    lastProcessedDay: day,
  };
}

/** 计算指定天数处于 28 天周期的第几天（1..28）与对应阶段 */
export function getCycleInfo(
  female: FemalePhysState,
  day: number,
): { cycleDay: number; phase: CyclePhase; daysUntilNextPeriod: number; isNoCycle: boolean } {
  if (isNoCycleTrait(female.trait)) {
    return { cycleDay: 0, phase: '卵泡期', daysUntilNextPeriod: 0, isNoCycle: true };
  }
  const len = Math.max(20, Math.min(45, female.cycleLength || 28)) + Math.max(0, female.pillShiftDays || 0);
  const rawDiff = day - female.cycleAnchorDay;
  const idx = ((rawDiff % len) + len) % len;
  const cycleDay = idx + 1;
  let phase: CyclePhase;
  if (cycleDay <= 7) phase = '经期';
  else if (cycleDay <= 13) phase = '卵泡期';
  else if (cycleDay <= 18) phase = '排卵期';
  else phase = '黄体期';
  return { cycleDay, phase, daysUntilNextPeriod: len - idx, isNoCycle: false };
}

export function getActiveCervix(female: FemalePhysState, day: number): CervixStateKey {
  if (female.cervixOverrideUntilDay !== null && day <= female.cervixOverrideUntilDay) {
    return female.cervixState;
  }
  const info = getCycleInfo(female, day);
  if (!info.isNoCycle && info.phase === '排卵期') return 'softened';
  return female.cervixState === 'descended' && female.cervixOverrideUntilDay === null ? 'descended' : 'closed';
}

export function isOvulating(female: FemalePhysState, day: number): boolean {
  if (female.pregnancy || isNoCycleTrait(female.trait)) return false;
  if (female.ovulationInducerUntilDay !== null && day <= female.ovulationInducerUntilDay) return true;
  return getCycleInfo(female, day).phase === '排卵期';
}

/** 汇总当前子宫内 5 日精液池容量、活力衰减与多男方来源占比 */
export function summarizeWomb(female: FemalePhysState, day: number): WombSummary {
  const retainedMult = female.markStyle === 'fallen' ? 1 + female.markLevel * 0.14 : 1.0;
  const bySourceMap = new Map<string, { volumeMl: number; vitality: number }>();
  let totalVolumeMl = 0;
  let effectiveVitality = 0;
  let lastDay: number | null = null;
  let maxRemainDays = 0;

  for (const dep of female.deposits) {
    const age = day - dep.day;
    if (age < 0 || age > 4) continue;
    const volRet = Math.min(1, VOLUME_RETENTION[age] * retainedMult);
    const vitCurve = dep.thick ? VITALITY_THICK : VITALITY_NORMAL;
    const vitRet = Math.min(1, vitCurve[age] * retainedMult);
    const vol = dep.volumeMl * volRet;
    const vit = dep.volumeMl * vitRet;
    totalVolumeMl += vol;
    effectiveVitality += vit;
    if (lastDay === null || dep.day > lastDay) lastDay = dep.day;
    let remainDays = 1;
    for (let a = age + 1; a < VOLUME_RETENTION.length; a += 1) {
      const nextRet = Math.min(1, VOLUME_RETENTION[a] * retainedMult);
      if (Number((dep.volumeMl * nextRet).toFixed(1)) <= 0.2) break;
      remainDays += 1;
    }
    if (remainDays > maxRemainDays) maxRemainDays = remainDays;
    const cur = bySourceMap.get(dep.source) || { volumeMl: 0, vitality: 0 };
    cur.volumeMl += vol;
    cur.vitality += vit;
    bySourceMap.set(dep.source, cur);
  }

  const bySource = [...bySourceMap.entries()]
    .map(([source, v]) => ({
      source,
      volumeMl: Number(v.volumeMl.toFixed(2)),
      effectiveVitality: Number(v.vitality.toFixed(2)),
      share: effectiveVitality > 0 ? Number((v.vitality / effectiveVitality).toFixed(3)) : 0,
    }))
    .sort((a, b) => b.effectiveVitality - a.effectiveVitality);

  return {
    totalVolumeMl: Number(totalVolumeMl.toFixed(2)),
    effectiveVitality: Number(effectiveVitality.toFixed(2)),
    bySource,
    dominantSource: bySource[0]?.source || '',
    daysSinceLast: lastDay !== null ? day - lastDay : null,
    maxRemainDays,
  };
}

/** v2.14.0：等比缩放宫腔精液池（保留每条记录原始 day 与 source；仅增量部分记为当日新注入） */
export function resizeWombPool(
  female: FemalePhysState,
  day: number,
  targetMl: number,
  source = '手动补记',
): void {
  if (!Number.isInteger(day) || !Number.isFinite(targetMl)) return;
  const clamped = Math.max(0, Math.min(2000, Number(targetMl.toFixed(2))));
  const goal = Math.round(clamped * 10);
  if (goal <= 0) {
    female.deposits = [];
    return;
  }

  const retainedMult = female.markStyle === 'fallen' ? 1 + female.markLevel * 0.14 : 1.0;
  const active = female.deposits
    .map((dep, i) => {
      const age = day - dep.day;
      if (age < 0 || age > 4) return null;
      const volRet = Math.min(1, VOLUME_RETENTION[age] * retainedMult);
      const remMl = dep.volumeMl * volRet;
      return { dep, i, volRet, remTenths: Math.round(remMl * 10) };
    })
    .filter((item): item is NonNullable<typeof item> => item !== null && item.remTenths > 0);

  const total = active.reduce((acc, r) => acc + r.remTenths, 0);
  if (goal >= total) {
    if (goal > total) {
      const diff = Number(((goal - total) / 10).toFixed(2));
      female.deposits.push({
        day,
        volumeMl: diff,
        thick: false,
        source: (source || '手动补记').trim() || '手动补记',
      });
    }
    return;
  }

  // 最大余额法保留 0.1ml 精度，同时合并不可表示的极小痕量（<= 0.2ml）
  const rows = active.map((r) => {
    const exact = (r.remTenths * goal) / total;
    return { ...r, n: Math.floor(exact), fraction: exact % 1 };
  });
  rows.sort((a, b) => b.fraction - a.fraction || a.i - b.i);
  const left = goal - rows.reduce((acc, r) => acc + r.n, 0);
  for (let i = 0; i < left && i < rows.length; i += 1) rows[i].n += 1;

  rows.sort((a, b) => b.n - a.n || a.i - b.i);
  let spare = 0;
  for (const row of rows) {
    if (row.n < 3) {
      spare += row.n;
      row.n = 0;
    }
  }
  for (const row of rows) {
    if (spare <= 0) break;
    const take = Math.min(spare, row.remTenths - row.n);
    if (!row.n && take < 3) continue;
    row.n += take;
    spare -= take;
  }

  female.deposits = rows
    .sort((a, b) => a.i - b.i)
    .filter((r) => r.n > 0)
    .map((r) => {
      if (r.n === r.remTenths) return { ...r.dep };
      return {
        ...r.dep,
        volumeMl: Number(((r.n / 10) / Math.max(0.01, r.volRet)).toFixed(4)),
      };
    });
}

/** 按有效活力权重抽取生物学父亲 */
export function pickFather(summary: WombSummary, fallbackName: string, rng: () => number = Math.random): string {
  if (!summary.bySource.length) return fallbackName || '未知';
  if (summary.bySource.length === 1) return summary.bySource[0].source;
  const total = summary.bySource.reduce((acc, s) => acc + s.effectiveVitality, 0);
  if (total <= 0) return summary.bySource[0].source;
  let ticket = rng() * total;
  for (const s of summary.bySource) {
    ticket -= s.effectiveVitality;
    if (ticket <= 0) return s.source;
  }
  return summary.bySource[0].source;
}

/** 记录内射事件并写入 5 日精液池（若指定 explicitMl 则按原值直入，不被宫口吸收系数缩水） */
export function recordCreampie(
  female: FemalePhysState,
  day: number,
  opts: {
    source: string;
    count?: number;
    amount?: '少量' | '常量' | '大量';
    thick?: boolean;
    condom?: boolean;
    explicitMl?: number;
  },
): { addedMl: number; blockedByCondom: boolean } {
  const count = Math.max(1, Math.min(20, Math.floor(opts.count || 1)));
  if (opts.condom || female.protectionActive) {
    return { addedMl: 0, blockedByCondom: true };
  }
  let absorbed: number;
  if (typeof opts.explicitMl === 'number' && Number.isFinite(opts.explicitMl) && opts.explicitMl > 0) {
    absorbed = Number(Math.min(2000, opts.explicitMl * count).toFixed(2));
  } else {
    const baseMl = 3.2 * (AMOUNT_MULT[opts.amount || '常量'] || 1.0) * count;
    const cervix = getActiveCervix(female, day);
    absorbed = Number((baseMl * CERVIX_STATES[cervix].absorption).toFixed(2));
  }
  female.deposits.push({
    day,
    volumeMl: absorbed,
    thick: opts.thick === true,
    source: opts.source || '主角',
  });
  // 清理过期 > 5 天的记录
  female.deposits = female.deposits.filter(d => day - d.day <= 4 && day >= d.day);
  return { addedMl: absorbed, blockedByCondom: false };
}

/** 执行单日受精判定掷骰（返回是否受孕及计算概率） */
export function rollFertilization(
  female: FemalePhysState,
  day: number,
  rateMode: RateMode = 'standard',
  rng: () => number = Math.random,
): { conceived: boolean; chancePct: number; father: string | null } {
  if (female.pregnancy || isNoCycleTrait(female.trait)) {
    return { conceived: false, chancePct: 0, father: null };
  }
  const womb = summarizeWomb(female, day);
  if (womb.effectiveVitality <= 0.05) {
    return { conceived: false, chancePct: 0, father: null };
  }
  const cycle = getCycleInfo(female, day);
  const traitMod = TRAIT_MODIFIERS[female.trait] || TRAIT_MODIFIERS['普通'];
  const rate = RATE_MODES[rateMode] || RATE_MODES.standard;
  const cervix = getActiveCervix(female, day);
  const phaseFactor = isOvulating(female, day) ? Math.max(PHASE_FACTORS['排卵期'], 10.0) : PHASE_FACTORS[cycle.phase];
  const bloomBonus = female.markStyle === 'bloom' ? 1 + female.markLevel * 0.18 : 1.0;
  const wingBonus = female.markStyle === 'wing' ? 1 + female.markLevel * 0.12 : 1.0;
  const implantBoost = female.implantationBoostUntilDay !== null && day <= female.implantationBoostUntilDay ? 1.45 : 1.0;
  const dualBoost = female.dualOvulation ? 1.35 : 1.0;

  // 基础日受孕率计算并钳制在 [0, 95]%
  const raw =
    phaseFactor *
    Math.min(2.8, 0.55 + womb.effectiveVitality * 0.25) *
    (1 / traitMod.divisor) *
    (traitMod.implantationPercent / 100) *
    (1 + CERVIX_STATES[cervix].implantationBonus / 100) *
    bloomBonus *
    wingBonus *
    implantBoost *
    dualBoost *
    rate.fertMult *
    rate.implantMult;
  const chancePct = Number(Math.max(0, Math.min(95, raw)).toFixed(1));
  const roll = rng() * 100;
  if (roll < chancePct) {
    const father = pickFather(womb, '主角', rng);
    const lmpDay = Math.max(female.cycleAnchorDay, day - 14);
    female.pregnancy = {
      conceivedDay: day,
      lmpDay,
      dueDay: lmpDay + 280,
      father,
      awareness: 'unaware',
      twins: female.dualOvulation && rng() < 0.35,
    };
    female.deposits = [];
    female.postpartum = null;
    return { conceived: true, chancePct, father };
  }
  return { conceived: false, chancePct, father: null };
}

/** 结束孕程（分娩 / 母婴暂离 / 妊娠中止） */
export function resolvePregnancyOutcome(
  female: FemalePhysState,
  day: number,
  outcome: PregnancyOutcome,
): void {
  const father = female.pregnancy?.father || '未知';
  const children = outcome === '妊娠中止' ? 0 : (female.pregnancy?.twins ? 2 : 1);
  female.archive.push({ outcome, endedDay: day, children, source: father });
  female.pregnancy = null;
  female.postpartum = { endedDay: day, outcome, children, father };
  female.cycleAnchorDay = day + (outcome === '妊娠中止' ? 14 : 42);
}

/** 应用紧急避孕药（延迟周期 3..7 天） */
export function applyEmergencyPill(female: FemalePhysState, day: number, shiftDays = 5): void {
  const d = Math.max(3, Math.min(7, Math.floor(shiftDays)));
  female.pillShiftDays = Math.min(14, (female.pillShiftDays || 0) + d);
  female.pillNote = `第 ${day} 天服用紧急避孕药，周期顺延 ${d} 天`;
  // 紧急避孕药大幅降低现有精液池活力
  female.deposits = female.deposits.map(dep => ({ ...dep, volumeMl: Number((dep.volumeMl * 0.2).toFixed(2)) }));
}

/** 推进天数（跨天时逐日清理过期精液并执行受精判定） */
export function advanceFemaleDay(
  female: FemalePhysState,
  newDay: number,
  rateMode: RateMode = 'standard',
  rng: () => number = Math.random,
): { conceived: boolean; father: string | null } {
  if (newDay <= female.lastProcessedDay) return { conceived: false, father: null };
  let conceived = false;
  let father: string | null = null;
  const start = female.lastProcessedDay + 1;
  const cap = Math.min(newDay, start + 30); // 防止异常大幅跳变卡顿
  for (let d = start; d <= cap; d += 1) {
    female.deposits = female.deposits.filter(dep => d - dep.day <= 4);
    if (!female.pregnancy && female.deposits.length > 0 && isOvulating(female, d)) {
      const res = rollFertilization(female, d, rateMode, rng);
      if (res.conceived) {
        conceived = true;
        father = res.father;
        break;
      }
    }
    if (female.ovulationInducerUntilDay !== null && d > female.ovulationInducerUntilDay) {
      female.ovulationInducerUntilDay = null;
      female.dualOvulation = false;
    }
    if (female.implantationBoostUntilDay !== null && d > female.implantationBoostUntilDay) {
      female.implantationBoostUntilDay = null;
    }
  }
  female.lastProcessedDay = newDay;
  return { conceived, father };
}

/** 获取孕周与分期信息 */
export function getPregnancyStageInfo(
  female: FemalePhysState,
  day: number,
): { week: number; daysSinceConceived: number; stageName: string; promptText: string; hasMovement: boolean } | null {
  const preg = female.pregnancy;
  if (!preg) return null;
  const daysSinceLmp = Math.max(0, day - preg.lmpDay);
  const daysSinceConceived = Math.max(0, day - preg.conceivedDay);
  const week = Math.max(1, 1 + Math.floor(daysSinceLmp / 7));
  let stage = GESTATION_PROMPTS.stages[0];
  for (const s of GESTATION_PROMPTS.stages) {
    if (daysSinceConceived >= s.start) stage = s;
  }
  const text = stage[preg.awareness] || stage.unaware;
  const hasMovement = daysSinceConceived >= 112; // ~18孕周出现胎动
  return {
    week,
    daysSinceConceived,
    stageName: stage.name,
    promptText: hasMovement ? `${text}${GESTATION_PROMPTS.movementHint}` : text,
    hasMovement,
  };
}

/** 生成用于注入主聊天世界书的只读生理/孕程/淫纹体感提示 */
export function buildPhysPromptLine(female: FemalePhysState, day: number): string {
  const parts: string[] = [];
  if (female.pregnancy) {
    const info = getPregnancyStageInfo(female, day);
    if (info) {
      const prefix = female.pregnancy.awareness === 'confirmed'
        ? GESTATION_PROMPTS.pregnancyGuidanceAware
        : '';
      parts.push(`${prefix}${info.promptText}`);
    }
  } else if (female.postpartum && day - female.postpartum.endedDay <= 56) {
    const elapsed = day - female.postpartum.endedDay;
    if (female.postpartum.outcome === '分娩暂离') parts.push(GESTATION_PROMPTS.postpartum.away);
    else if (female.postpartum.outcome === '妊娠中止') {
      parts.push(elapsed <= 14 ? GESTATION_PROMPTS.postpartum.abortedEarly : GESTATION_PROMPTS.postpartum.abortedLate);
    } else {
      parts.push(`${GESTATION_PROMPTS.postpartumGuidance}${elapsed <= 21 ? GESTATION_PROMPTS.postpartum.earlyBirth : GESTATION_PROMPTS.postpartum.midBirth}`);
    }
  } else {
    const cycle = getCycleInfo(female, day);
    if (!cycle.isNoCycle) {
      parts.push(GESTATION_PROMPTS.cycles[cycle.phase]);
    }
  }

  const cervix = getActiveCervix(female, day);
  if (CERVIX_STATES[cervix].hint) parts.push(CERVIX_STATES[cervix].hint);

  if (female.markStyle !== 'none' && female.markLevel > 0) {
    const meta = TATTOO_META[female.markStyle];
    parts.push(`小腹淫纹「${meta.label} Lv.${female.markLevel}」：${meta.effectDesc}。`);
  }

  const womb = summarizeWomb(female, day);
  if (womb.totalVolumeMl >= 6) {
    parts.push('小腹有明显的胀满感。');
  } else if (womb.totalVolumeMl >= 0.4) {
    const names = womb.bySource.map(s => s.source).join('、');
    parts.push(`体内仍留存着${names}的温热余液，小腹略有胀感。`);
  }

  return parts.filter(Boolean).join(' ');
}
