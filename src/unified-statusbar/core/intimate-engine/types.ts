// ===== 生理 · 孕程 · 淫纹 · era 私密开发一体化引擎：类型定义 =====
// 吸收自「人物关系、生理与孕程 2.12.3」（纯本地 TypeScript 模块，无 SaussureLoom 底座与无远程更新壳）。

export type IntimateMonitorMode = 'on' | 'reference' | 'record_only' | 'phys_only' | 'off';
export type RateMode = 'realistic' | 'standard' | 'erotic';
export type DevSpeedMode = 'slow' | 'standard' | 'fast';
export type DevStyleMode = 'subtle' | 'standard' | 'era';

export type CyclePhase = '经期' | '卵泡期' | '排卵期' | '黄体期';
export type FertilityTrait = '普通' | '易孕' | '难孕' | '未初潮' | '不孕';
export type CervixStateKey = 'closed' | 'softened' | 'descended';
export type AwarenessLevel = 'unaware' | 'suspecting' | 'confirmed';
export type TattooStyle = 'none' | 'bloom' | 'fallen' | 'wing' | 'bond';
export type PregnancyOutcome = '分娩' | '分娩暂离' | '妊娠中止';

export type ZoneKey = 'M' | 'B' | 'C' | 'V' | 'A';
export type ConsentKey = 'kiss' | 'sex' | 'raw' | 'dangerRaw' | 'drink' | 'anal' | 'publicPlay';
export type LoveStage = '初识' | '思慕' | '恋慕' | '相思相爱';
export type LustStage = '矜持' | '初尝贪欢' | '爱欲' | '淫乱';

export interface WombDeposit {
  day: number;
  volumeMl: number;
  thick: boolean;
  source: string;
}

export interface WombPoolSourceSummary {
  source: string;
  volumeMl: number;
  effectiveVitality: number;
  share: number;
}

export interface WombSummary {
  totalVolumeMl: number;
  effectiveVitality: number;
  bySource: WombPoolSourceSummary[];
  dominantSource: string;
  daysSinceLast: number | null;
  maxRemainDays: number;
}

export interface PregnancyRecord {
  conceivedDay: number;
  lmpDay: number;
  dueDay: number;
  father: string;
  awareness: AwarenessLevel;
  twins: boolean;
}

export interface PostpartumRecord {
  endedDay: number;
  outcome: PregnancyOutcome;
  children: number;
  father: string;
}

export interface BirthArchiveEntry {
  outcome: PregnancyOutcome;
  endedDay: number;
  children: number;
  source: string;
}

export interface FemalePhysState {
  name: string;
  isProtagonist: boolean;
  gender: 'female' | 'male';
  present: boolean;
  trait: FertilityTrait;
  traitNote: string;
  cycleAnchorDay: number;
  cycleLength: number;
  pillShiftDays: number;
  pillNote: string;
  ovulationInducerUntilDay: number | null;
  dualOvulation: boolean;
  implantationBoostUntilDay: number | null;
  cervixState: CervixStateKey;
  cervixOverrideUntilDay: number | null;
  protectionActive: boolean;
  markStyle: TattooStyle;
  markLevel: number; // 0..5
  deposits: WombDeposit[];
  pregnancy: PregnancyRecord | null;
  postpartum: PostpartumRecord | null;
  archive: BirthArchiveEntry[];
  lastProcessedDay: number;
}

export interface MalePhysState {
  name: string;
  thickBonusUntilDay: number | null;
  totalEjacCount: number;
  lastEjacDay: number | null;
}

export interface ZoneDevState {
  exp: number;
  level: number; // 0..5
  count: number;
  orgasms: number;
  techTier: number; // 0..5
}

export interface WombDevState {
  exp: number;
  level: number; // 0..3
  orgasms: number;
}

export type ConsentMap = Record<ConsentKey, boolean>;

export interface PartnerRecord {
  name: string;
  turns: number;
  vaginalMl: number;
  totalSemen: number;
  consents: ConsentMap;
  lastDay: number | null;
}

export interface FirstTimeEntry {
  slot: '初吻' | '初口' | '初夜' | '初后庭';
  partner: string;
  day: number;
  note: string;
}

export interface EraDevState {
  name: string;
  isProtagonist: boolean;
  defense: 'high' | 'mid' | 'low';
  shy: boolean;
  sensoryResist: boolean;
  innateTraits: string[];
  zones: Record<ZoneKey, ZoneDevState>;
  wombDev: WombDevState;
  semenAddictExp: number;
  semenAddictLevel: number; // 0..5
  loveLevel: number; // 0..3 index into LOVE_ORDER
  lustLevel: number; // 0..3 index into LUST_ORDER
  resentment: number; // 0..3
  partners: Record<string, PartnerRecord>;
  imprintPrevPartner: string;
  imprintCurrentPartner: string;
  imprintCoverPct: number; // 0..100
  firstTimes: FirstTimeEntry[];
  counts: {
    sexTurns: number;
    creampies: number;
    orgasms: number;
    drinks: number;
    birthCount: number;
    childCount: number;
  };
}

export interface IntimateCharacterBundle {
  phys: FemalePhysState;
  dev: EraDevState;
}

export interface AppliedCalibrationSnapshot {
  trait: string;
  physSync: string;
  tattoo: string;
  modifiers: string;
  innate: string;
  baseline: string;
}

export interface IntimateStoreState {
  schema: 1;
  currentDay: number;
  rngSeed: number;
  characters: Record<string, IntimateCharacterBundle>;
  males: Record<string, MalePhysState>;
  /** 幂等去重：key = charName，val = `${eventSeq}|${eventTime}|${hash}` */
  processedEvents: Record<string, string>;
  /** 常驻校准列增量快照：仅当某校准列与上次应用值不同时才覆写引擎状态 */
  appliedCalibrations: Record<string, AppliedCalibrationSnapshot>;
  /** 仅用于展示最近一次引擎动态日志（最多 30 条） */
  recentLogs: Array<{ day: number; char: string; text: string }>;
}

export interface IntimateMonitorRowInput {
  name: string;
  fertilityTrait?: string;
  physStateSync?: string;
  tattooState?: string;
  physModifiers?: string;
  innateDefense?: string;
  baselineProfile?: string;
  eventSeq?: string | number;
  eventTime?: string;
  roundPartners?: string;
  stimM?: string | number;
  stimB?: string | number;
  stimC?: string | number;
  stimV?: string | number;
  stimA?: string | number;
  stimWomb?: string | number;
  zoneOrgasms?: string;
  creampieLog?: string;
  fluidAndDrain?: string;
  roundMilestones?: string;
}

export type ParsedPhysCalibration =
  | { kind: 'cycle'; cycleDay: number }
  | { kind: 'pregnant'; week: number; father: string; awareness: AwarenessLevel; twins: boolean }
  | { kind: 'awareness'; awareness: AwarenessLevel }
  | { kind: 'postpartum'; outcome: PregnancyOutcome; father: string; days?: number };

export interface ParsedZoneOrgasms {
  M?: number;
  B?: number;
  C?: number;
  V?: number;
  A?: number;
  womb?: number;
  squirt?: number;
  generic?: number;
}

export interface ParsedBaselineProfile {
  virgin?: boolean;
  zones: Partial<Record<ZoneKey, number>>;
  wombLevel?: number;
  semenAddictLevel?: number;
  loveLevel?: number;
  lustLevel?: number;
  firstTimes: Array<{ slot: FirstTimeEntry['slot']; partner: string; note: string }>;
  consents: Array<{ partner: string; key: ConsentKey | 'all' }>;
  imprintPartner?: string;
}

export interface ParsedMonitorRoundEvent {
  eventSeq: number;
  eventTime: string;
  partners: string[];
  stim: Record<ZoneKey, number> & { womb: number };
  zoneOrgasms: ParsedZoneOrgasms;
  creampies: ParsedCreampieSpec[];
  drinks: number;
  analEjac: number;
  surfaceEjac: number;
  wombDrain?: { rate: number; label: '少量' | '大量' | '排空' | '全部'; before: boolean };
  ongoingV: boolean;
  ongoingA: boolean;
  imprintPartner?: string;
  scenes: string[];
  consents: Array<{ partner: string; key: ConsentKey | 'all' }>;
  firstTimes: Array<{ slot: FirstTimeEntry['slot']; partner: string; note: string }>;
  relationShift?: '思慕' | '恋慕' | '相思相爱' | '反发' | '消反发';
  hasRoundActivity: boolean;
  roundFingerprint: string;
}

export interface ParsedCreampieSpec {
  count: number;
  amount: '少量' | '常量' | '大量';
  thick: boolean;
  condom: boolean;
  source: string;
  explicitMl?: number;
}

export interface ParsedIntimacyAction {
  action: string;
  count: number;
  partner: string;
  ongoing?: boolean;
}

export interface ParsedMonitorEvent {
  creampies: ParsedCreampieSpec[];
  actions: ParsedIntimacyAction[];
  scenes: string[];
  consents: Array<{ partner: string; key: ConsentKey | 'all' }>;
  firstTimes: Array<{ slot: FirstTimeEntry['slot']; partner: string; note: string }>;
  tattooStyle?: TattooStyle;
  tattooLevel?: number;
  drugs: string[];
  wombDrain?: { rate: number; label: '少量' | '大量' | '排空' | '全部'; before: boolean };
  protection?: '生效' | '解除';
  cervix?: CervixStateKey;
  awareness?: AwarenessLevel;
  outcome?: PregnancyOutcome;
  defense?: 'high' | 'mid' | 'low';
  shy?: boolean;
  sensoryResist?: boolean;
  innateTraits: string[];
  fertilityTrait?: FertilityTrait;
  relationShift?: '思慕' | '恋慕' | '相思相爱' | '反发' | '消反发';
  maleThickBonus?: boolean;
  gender?: 'female' | 'male';
}

export interface ManualCharacterEditDraft {
  physMode: 'cycle' | 'pregnant' | 'postpartum';
  cycleDay?: number;
  pregWeek?: number;
  pregFather?: string;
  pregAwareness?: AwarenessLevel;
  pregTwins?: boolean;
  postpartumDays?: number;
  postpartumOutcome?: PregnancyOutcome;
  postpartumChildren?: number;
  postpartumFather?: string;
  trait: FertilityTrait;
  pillShiftDays: number;
  protectionActive: boolean;
  cervixState: CervixStateKey;
  ovulationInducer: boolean;
  dualOvulation: boolean;
  implantationBoost: boolean;
  markStyle: TattooStyle;
  markLevel: number;
  wombMl?: number;
  wombSource?: string;
  dev?: {
    zones: Record<ZoneKey, { level: number; orgasms: number }>;
    wombDevLevel: number;
    semenAddictLevel: number;
    loveLevel: number;
    lustLevel: number;
    resentment: number;
    defense: EraDevState['defense'];
    shy: boolean;
    sensoryResist: boolean;
    innateTraits: string[];
    counts: {
      sexTurns: number;
      creampies: number;
      drinks: number;
      orgasms: number;
    };
    firstTimes: Array<{ slot: FirstTimeEntry['slot']; partner: string; note: string }>;
  };
}

export interface DevTemplateProfileSnapshot {
  name: string;
  defense: EraDevState['defense'];
  shy: boolean;
  sensoryResist: boolean;
  innateTraits: string[];
  trait: FertilityTrait;
  markStyle: TattooStyle;
  markLevel: number;
  zones: Record<ZoneKey, ZoneDevState>;
  wombDev: WombDevState;
  loveLevel: number;
  lustLevel: number;
  consents: ConsentMap;
  firstTimes: FirstTimeEntry[];
}

export interface DevTemplatePack {
  id: string;
  title: string;
  sourceCard: string;
  createdAt: number;
  profiles: DevTemplateProfileSnapshot[];
}
