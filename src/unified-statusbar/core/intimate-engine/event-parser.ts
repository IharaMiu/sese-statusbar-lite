// ===== 路线 B 事件解析器：将 `本轮监测事件 (monitor_events)` 列解析为结构化事件 =====
// 示例输入：
//   `内射=是×2 浓厚 来源:黄毛×2; 亲密=接吻×2,胸抚,阴道×1,绝顶; 情景=合意; 合意=无套; 淫纹=开花 等级=2`

import type {
  AwarenessLevel,
  CervixStateKey,
  ConsentKey,
  FertilityTrait,
  FirstTimeEntry,
  IntimateMonitorRowInput,
  ParsedBaselineProfile,
  ParsedCreampieSpec,
  ParsedIntimacyAction,
  ParsedMonitorEvent,
  ParsedMonitorRoundEvent,
  ParsedPhysCalibration,
  ParsedZoneOrgasms,
  PregnancyOutcome,
  TattooStyle,
  ZoneKey,
} from './types';

const CONSENT_ALIAS: Record<string, ConsentKey | 'all'> = {
  接吻: 'kiss',
  亲密: 'sex',
  无套: 'raw',
  危险日内射: 'dangerRaw',
  危险日: 'dangerRaw',
  精饮: 'drink',
  后庭: 'anal',
  公开: 'publicPlay',
  公开特殊: 'publicPlay',
  全开: 'all',
};

const TATTOO_ALIAS: Record<string, TattooStyle> = {
  开花: 'bloom',
  堕落: 'fallen',
  圣翼: 'wing',
  隶属: 'bond',
  无: 'none',
};

const KNOWN_ACTIONS: ReadonlyArray<{ label: string; regex: RegExp; ongoing?: boolean }> = [
  { label: '口部清洁', regex: /^(?:口部清洁|口腔清洁|清洁口交|舔净|清洁)/ },
  { label: '阴道续', regex: /^(?:阴道|性交)(?:续|延续|持续)/, ongoing: true },
  { label: '后庭续', regex: /^(?:后庭|肛交)(?:续|延续|持续)/, ongoing: true },
  { label: '接吻', regex: /^(?:接吻|深吻|亲吻)/ },
  { label: '口交', regex: /^(?:深喉|口交|口淫|含吮)/ },
  { label: '手淫', regex: /^(?:手淫|手奉)/ },
  { label: '乳交', regex: /^(?:乳交|胸奉)/ },
  { label: '足交', regex: /^(?:足交)/ },
  { label: '胸抚', regex: /^(?:胸抚|抚胸|揉胸|吮乳|胸|乳头|乳房)/ },
  { label: '阴蒂', regex: /^(?:阴蒂|敏核|核)/ },
  { label: '阴道', regex: /^(?:阴道|小穴|膣|性交|花腔)/ },
  { label: '后庭', regex: /^(?:后庭|肛交|肛门|菊)/ },
  { label: '子宫高潮', regex: /^(?:子宫高潮|宫口高潮|子宫绝顶)/ },
  { label: '子宫口', regex: /^(?:子宫口|宫口|深顶|顶宫|灌宫|子宫)/ },
  { label: '绝顶', regex: /^(?:绝顶|高潮)/ },
  { label: '精饮', regex: /^(?:精饮|吞精|饮精|口爆吞)/ },
  { label: '肛射', regex: /^(?:肛射|肛内射)/ },
  { label: '体表射精', regex: /^(?:体表射精|体表射|胸射|颜射|射体表)/ },
  { label: '自慰', regex: /^(?:自慰)/ },
  { label: '潮喷', regex: /^(?:潮喷)/ },
];

const DRAIN_RATE_MAP: Record<'少量' | '大量' | '排空' | '全部', number> = {
  少量: 0.7,
  大量: 0.2,
  排空: 0,
  全部: 0,
};

/** v2.14.0：判断紧急避孕药记录是否为真实已服用（过滤“未服/计划/打算/取消”等否定句） */
export function isEmergencyPillTaken(raw: string | null | undefined): boolean {
  const s = String(raw || '').trim();
  if (!s || /未服|未用|没有|计划|打算|准备|拟服|不服|取消|^否/.test(s)) return false;
  if (s.includes('紧急避孕药')) return true;
  return false;
}

function parseCount(text: string): number {
  const m = text.match(/[×xX*]\s*(\d+)/) || text.match(/(\d+)\s*次/);
  if (!m) return 1;
  const n = Number(m[1]);
  return Number.isFinite(n) && n > 0 ? Math.min(20, Math.floor(n)) : 1;
}

export function parseMonitorEventsText(raw: string | null | undefined, defaultPartner = '主角'): ParsedMonitorEvent {
  const out: ParsedMonitorEvent = {
    creampies: [],
    actions: [],
    scenes: [],
    consents: [],
    firstTimes: [],
    drugs: [],
    innateTraits: [],
  };
  const text = String(raw || '').trim();
  if (!text) return out;

  const segments = text.split(/[;；\n]+/).map(s => s.trim()).filter(Boolean);
  let pendingDrainLabel: '少量' | '大量' | '排空' | '全部' | null = null;
  let drainBefore = false;
  for (const seg of segments) {
    const eqIdx = seg.indexOf('=');
    const key = (eqIdx >= 0 ? seg.slice(0, eqIdx) : seg).trim();
    const val = (eqIdx >= 0 ? seg.slice(eqIdx + 1) : '').trim();

    if (/^(?:本轮内射|内射)$/.test(key)) {
      if (/^(?:否|无|none|0)$/i.test(val)) continue;
      const amount: ParsedCreampieSpec['amount'] = val.includes('大量') ? '大量' : val.includes('少量') ? '少量' : '常量';
      const thick = val.includes('浓厚');
      const condom = val.includes('戴套');
      const mlMatch = val.match(/(\d+(?:\.\d+)?)\s*(?:ml|毫升)/i);
      const explicitMl = mlMatch ? Math.max(0.1, Math.min(2000, Number(mlMatch[1]))) : undefined;
      const srcMatches = [...val.matchAll(/来源\s*[:：]\s*([^,，;；\s×xX*]+)(?:\s*[×xX*]\s*(\d+))?/g)];
      if (srcMatches.length > 0) {
        for (const sm of srcMatches) {
          out.creampies.push({
            source: sm[1].trim() || defaultPartner,
            count: sm[2] ? Math.max(1, Math.min(20, Number(sm[2]))) : parseCount(val),
            amount,
            thick,
            condom,
            ...(explicitMl !== undefined ? { explicitMl } : {}),
          });
        }
      } else {
        out.creampies.push({
          source: defaultPartner,
          count: parseCount(val),
          amount,
          thick,
          condom,
          ...(explicitMl !== undefined ? { explicitMl } : {}),
        });
      }
      continue;
    }

    if (/^(?:本轮亲密|亲密)$/.test(key)) {
      let currentPartner = defaultPartner;
      const partnerM = val.match(/对象\s*[=＝:：]\s*([^,，;；\s]+)/);
      if (partnerM) currentPartner = partnerM[1].trim();
      const tokens = val.split(/[,，、\/]+/).map(t => t.trim()).filter(Boolean);
      for (const tok of tokens) {
        if (/^对象\s*[=＝:：]/.test(tok)) continue;
        const pM = tok.match(/^([^:：]+)[:：](.+)$/);
        const hasPartnerPrefix = !!(pM && !KNOWN_ACTIONS.some(a => a.regex.test(pM[1].trim())));
        const body = (hasPartnerPrefix ? pM![2] : tok).trim();
        if (/^(?:没有|未|无|不|否|非|取消|没)/.test(body)) continue;
        if (/^(?:清洗|普通清洗)$/.test(body)) continue;
        const matched = KNOWN_ACTIONS.find(a => a.regex.test(body));
        if (!matched) continue;
        const action: ParsedIntimacyAction = {
          action: matched.label,
          count: parseCount(body),
          partner: hasPartnerPrefix ? pM![1].trim() : currentPartner,
          ...(matched.ongoing ? { ongoing: true } : {}),
        };
        out.actions.push(action);
      }
      continue;
    }

    if (/^(?:亲密情景|情景)$/.test(key)) {
      const cleaned = val.replace(/非强迫|未强迫|无强迫|不强迫/g, '');
      out.scenes.push(...cleaned.split(/[,，、\/]+/).map(s => s.trim()).filter(Boolean));
      continue;
    }

    if (key === '宫腔排出') {
      if (val === '少量' || val === '大量' || val === '排空' || val === '全部') {
        pendingDrainLabel = val;
      }
      continue;
    }

    if (key === '排出顺序') {
      if (val.includes('先排出')) drainBefore = true;
      continue;
    }

    if (key === '合意') {
      for (const tok of val.split(/[,，、\/]+/).map(s => s.trim()).filter(Boolean)) {
        const colon = tok.match(/^([^:：]+)[:：](.+)$/);
        const partner = colon ? colon[1].trim() : defaultPartner;
        const item = (colon ? colon[2] : tok).trim();
        const mapped = CONSENT_ALIAS[item];
        if (mapped) out.consents.push({ partner, key: mapped });
      }
      continue;
    }

    if (/^(?:初体验备忘|初体验)$/.test(key)) {
      for (const slot of ['初吻', '初口', '初夜', '初后庭'] as FirstTimeEntry['slot'][]) {
        if (val.includes(slot)) {
          const rest = val.replace(slot, '').replace(/^[:：\s]+/, '').trim();
          const [pPart, notePart] = rest.split(/[·・,，]/);
          out.firstTimes.push({
            slot,
            partner: (pPart || defaultPartner).trim(),
            note: (notePart || '').trim(),
          });
        }
      }
      continue;
    }

    if (/^(?:淫纹样式|淫纹)$/.test(key)) {
      for (const [label, style] of Object.entries(TATTOO_ALIAS)) {
        if (val.includes(label)) { out.tattooStyle = style; break; }
      }
      const lvlM = val.match(/等级\s*[=＝:：]\s*([0-5])/) || val.match(/Lv\.?\s*([0-5])/i);
      if (lvlM) out.tattooLevel = Number(lvlM[1]);
      continue;
    }

    if (key === '淫纹等级') {
      const n = Number(val.replace(/[^\d]/g, ''));
      if (Number.isFinite(n) && n >= 0 && n <= 5) out.tattooLevel = n;
      continue;
    }

    if (/^(?:用药|加成)$/.test(key)) {
      for (const tok of val.split(/[,，、\/]+/).map(s => s.trim()).filter(Boolean)) {
        if (tok.includes('紧急避孕药')) {
          if (isEmergencyPillTaken(tok)) out.drugs.push(tok);
        } else {
          out.drugs.push(tok);
        }
      }
      continue;
    }

    if (key === '防护') {
      if (val.includes('解除')) out.protection = '解除';
      else if (val.includes('生效') || val === '是') out.protection = '生效';
      continue;
    }

    if (/^(?:子宫状态|子宫)$/.test(key)) {
      if (val.includes('下沉')) out.cervix = 'descended';
      else if (val.includes('松软') || val.includes('微张')) out.cervix = 'softened';
      else if (val.includes('闭合')) out.cervix = 'closed';
      continue;
    }

    if (key === '孕情知情') {
      if (val.includes('已知')) out.awareness = 'confirmed';
      else if (val.includes('起疑')) out.awareness = 'suspecting';
      else if (val.includes('未知')) out.awareness = 'unaware';
      continue;
    }

    if (key === '结局') {
      if (val.includes('分娩暂离') || val.includes('母婴暂离')) out.outcome = '分娩暂离';
      else if (val.includes('分娩')) out.outcome = '分娩';
      else if (val.includes('中止') || val.includes('流产')) out.outcome = '妊娠中止';
      continue;
    }

    if (key === '防线') {
      if (val.includes('高')) out.defense = 'high';
      else if (val.includes('低')) out.defense = 'low';
      else if (val.includes('中')) out.defense = 'mid';
      if (val.includes('易羞')) out.shy = true;
      if (val.includes('感官抗拒')) out.sensoryResist = true;
      continue;
    }

    if (key === '先天体质') {
      out.innateTraits.push(...val.split(/[,，、\/]+/).map(s => s.trim()).filter(Boolean));
      continue;
    }

    if (key === '体质') {
      for (const t of ['易孕', '难孕', '未初潮', '不孕', '普通'] as FertilityTrait[]) {
        if (val.includes(t)) { out.fertilityTrait = t; break; }
      }
      continue;
    }

    if (/^(?:关系变化|关系)$/.test(key)) {
      for (const r of ['相思相爱', '恋慕', '思慕', '消反发', '反发'] as const) {
        if (val.includes(r)) { out.relationShift = r; break; }
      }
      continue;
    }

    if (key === '精液加成' && val.includes('浓厚')) {
      out.maleThickBonus = true;
      continue;
    }

    if (key === '性别') {
      if (val.includes('女')) out.gender = 'female';
      else if (val.includes('男')) out.gender = 'male';
    }
  }

  if (pendingDrainLabel) {
    out.wombDrain = {
      label: pendingDrainLabel,
      rate: DRAIN_RATE_MAP[pendingDrainLabel],
      before: drainBefore,
    };
  }

  return out;
}

/** 轻量级字符串哈希（用于 `event_seq + event_time + 事件指纹` 幂等去重） */
export function hashEventCell(text: string): string {
  let h = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(36);
}

// ===== V5.2 独立「私密监测表 (intimate_monitor)」结构化解析器 =====

const LOVE_INDEX_MAP: Record<string, number> = {
  初识: 0,
  思慕: 1,
  恋慕: 2,
  相思相爱: 3,
};

const LUST_INDEX_MAP: Record<string, number> = {
  矜持: 0,
  初尝贪欢: 1,
  爱欲: 2,
  淫乱: 3,
};

function clampInt(raw: unknown, min: number, max: number): number {
  const n = typeof raw === 'number' ? raw : Number(String(raw ?? '').trim());
  if (!Number.isFinite(n)) return min;
  return Math.max(min, Math.min(max, Math.floor(n)));
}

function parseConsentTokens(raw: string, defaultPartner: string): Array<{ partner: string; key: ConsentKey | 'all' }> {
  const out: Array<{ partner: string; key: ConsentKey | 'all' }> = [];
  const text = String(raw || '').trim();
  if (!text) return out;
  // 支持 "伊原:接吻/亲密" 或 "无套,林某:精饮"
  const parts = text.split(/[:：]/).map(s => s.trim()).filter(Boolean);
  if (parts.length >= 2 && !CONSENT_ALIAS[parts[0]]) {
    const partner = parts[0] || defaultPartner;
    const items = parts.slice(1).join(':').split(/[\/,，、\s]+/).map(s => s.trim()).filter(Boolean);
    for (const item of items) {
      const mapped = CONSENT_ALIAS[item];
      if (mapped) out.push({ partner, key: mapped });
    }
    return out;
  }
  for (const tok of text.split(/[\/,，、\s]+/).map(s => s.trim()).filter(Boolean)) {
    const mapped = CONSENT_ALIAS[tok];
    if (mapped) out.push({ partner: defaultPartner, key: mapped });
  }
  return out;
}

function parseFirstTimeSegment(raw: string, defaultPartner: string): { slot: FirstTimeEntry['slot']; partner: string; note: string } | null {
  const text = String(raw || '').trim();
  for (const slot of ['初吻', '初口', '初夜', '初后庭'] as FirstTimeEntry['slot'][]) {
    if (!text.includes(slot)) continue;
    const after = text.slice(text.indexOf(slot) + slot.length).replace(/^[:：=\s]+/, '').trim();
    const [pPart, ...rest] = after.split(/[·・,，]/);
    return {
      slot,
      partner: (pPart || defaultPartner).trim() || defaultPartner,
      note: rest.join(' ').trim(),
    };
  }
  return null;
}

function parseAwarenessWord(raw: string | undefined): AwarenessLevel {
  const s = String(raw || '').trim();
  if (s.includes('已知') || s.includes('确诊') || s.includes('确认')) return 'confirmed';
  if (s.includes('起疑') || s.includes('怀疑')) return 'suspecting';
  return 'unaware';
}

/** 解析 `phys_state_sync`（生理与孕程校准） */
export function parsePhysStateSync(raw: string | null | undefined): ParsedPhysCalibration | null {
  const text = String(raw || '').trim();
  if (!text || text === '自动推演' || text === '自动' || text === '无') return null;

  // 1. 产后 / 分娩 / 中止
  if (/^(?:产后|结局|分娩|妊娠中止|流产)/.test(text)) {
    const segs = text.split(/[:：=]/).map(s => s.trim()).filter(Boolean);
    const body = segs.join(':');
    const outcome: PregnancyOutcome = body.includes('分娩暂离') || body.includes('母婴暂离')
      ? '分娩暂离'
      : (body.includes('妊娠中止') || body.includes('流产'))
        ? '妊娠中止'
        : '分娩';
    let father = '未知';
    let days: number | undefined;
    for (const seg of segs) {
      if (/^(?:产后|结局|分娩|分娩暂离|母婴暂离|妊娠中止|流产)$/.test(seg)) continue;
      const dM = seg.match(/^(\d+)\s*天?$/);
      if (dM) { days = Math.max(1, Math.min(56, Number(dM[1]))); continue; }
      father = seg;
    }
    return { kind: 'postpartum', outcome, father, ...(days !== undefined ? { days } : {}) };
  }

  // 2. 怀孕
  if (/^(?:怀孕|妊娠|已孕)/.test(text)) {
    const twins = /双胎|双胞胎/.test(text);
    const segs = text.replace(/^(?:怀孕|妊娠|已孕)[:：=\s]*/, '').split(/[:：]/).map(s => s.trim()).filter(Boolean);
    let week = 4;
    let father = '主角';
    let awareness: AwarenessLevel = 'unaware';
    for (const seg of segs) {
      if (/双胎|双胞胎/.test(seg)) continue;
      const wM = seg.match(/(\d+)\s*周/);
      if (wM) { week = Math.max(1, Math.min(40, Number(wM[1]))); continue; }
      const dM = seg.match(/(\d+)\s*天/);
      if (dM) { week = Math.max(1, Math.min(40, 1 + Math.floor(Number(dM[1]) / 7))); continue; }
      if (/^(?:未知|未知情|起疑|隐约起疑|已知|已知有孕|确认|确诊)$/.test(seg)) {
        awareness = parseAwarenessWord(seg);
        continue;
      }
      if (/^\d+$/.test(seg)) {
        week = Math.max(1, Math.min(40, Number(seg)));
        continue;
      }
      father = seg;
    }
    return { kind: 'pregnant', week, father, awareness, twins };
  }

  // 3. 仅孕情知情度变化
  if (/^(?:知情|孕情知情)/.test(text)) {
    return { kind: 'awareness', awareness: parseAwarenessWord(text) };
  }

  // 4. 生理周期校准
  const dayM = text.match(/D\s*(\d{1,2})/i) || text.match(/第?\s*(\d{1,2})\s*天/);
  const explicitDay = dayM ? Math.max(1, Math.min(28, Number(dayM[1]))) : null;
  if (/经期|月经|生理期/.test(text)) {
    return { kind: 'cycle', cycleDay: explicitDay !== null ? Math.max(1, Math.min(7, explicitDay)) : 1 };
  }
  if (/卵泡期/.test(text)) {
    return { kind: 'cycle', cycleDay: explicitDay !== null ? Math.max(8, Math.min(13, explicitDay)) : 9 };
  }
  if (/排卵期|危险期/.test(text)) {
    return { kind: 'cycle', cycleDay: explicitDay !== null ? Math.max(14, Math.min(18, explicitDay)) : 14 };
  }
  if (/黄体期|安全期/.test(text)) {
    return { kind: 'cycle', cycleDay: explicitDay !== null ? Math.max(19, Math.min(28, explicitDay)) : 21 };
  }
  if (explicitDay !== null) {
    return { kind: 'cycle', cycleDay: explicitDay };
  }
  return null;
}

/** 解析 `tattoo_state`（淫纹状态） */
export function parseTattooState(raw: string | null | undefined): { style: TattooStyle; level: number } | null {
  const text = String(raw || '').trim();
  if (!text) return null;
  if (text === '无' || /^none$/i.test(text)) return { style: 'none', level: 0 };
  let style: TattooStyle | null = null;
  for (const [label, s] of Object.entries(TATTOO_ALIAS)) {
    if (text.includes(label)) { style = s; break; }
  }
  if (!style) return null;
  if (style === 'none') return { style: 'none', level: 0 };
  const lvlM = text.match(/(?:Lv\.?|等级|[:：=])\s*([0-5])/i) || text.match(/([0-5])/);
  const level = lvlM ? Number(lvlM[1]) : 1;
  return { style, level: Math.max(0, Math.min(5, level)) };
}

/** 解析 `phys_modifiers`（子宫与用药状态） */
export function parsePhysModifiers(raw: string | null | undefined): {
  emergencyPill: boolean;
  ovulationInducer: boolean;
  dualOvulation: boolean;
  implantationBoost: boolean;
  protection?: '生效' | '解除';
  cervix?: CervixStateKey;
} {
  const out: {
    emergencyPill: boolean;
    ovulationInducer: boolean;
    dualOvulation: boolean;
    implantationBoost: boolean;
    protection?: '生效' | '解除';
    cervix?: CervixStateKey;
  } = {
    emergencyPill: false,
    ovulationInducer: false,
    dualOvulation: false,
    implantationBoost: false,
  };
  const text = String(raw || '').trim();
  if (!text || text === '无') return out;
  for (const tok of text.split(/[;；,，\/]+/).map(s => s.trim()).filter(Boolean)) {
    if (tok.includes('紧急避孕药')) {
      if (isEmergencyPillTaken(tok)) out.emergencyPill = true;
    } else if (tok.includes('双排卵')) {
      out.ovulationInducer = true;
      out.dualOvulation = true;
    } else if (tok.includes('排卵诱发')) {
      out.ovulationInducer = true;
    } else if (tok.includes('着床稳定')) {
      out.implantationBoost = true;
    } else if (/防护/.test(tok)) {
      if (tok.includes('解除')) out.protection = '解除';
      else if (tok.includes('生效') || tok.includes('戴套') || tok.includes('是')) out.protection = '生效';
    } else if (/子宫/.test(tok) || /下沉|微张|松软|闭合/.test(tok)) {
      if (tok.includes('下沉')) out.cervix = 'descended';
      else if (tok.includes('微张') || tok.includes('松软')) out.cervix = 'softened';
      else if (tok.includes('闭合')) out.cervix = 'closed';
    }
  }
  return out;
}

/** 解析 `innate_defense`（防线与先天特质） */
export function parseInnateDefense(raw: string | null | undefined): {
  defense?: 'high' | 'mid' | 'low';
  shy?: boolean;
  sensoryResist?: boolean;
  innateTraits: string[];
} {
  const out: {
    defense?: 'high' | 'mid' | 'low';
    shy?: boolean;
    sensoryResist?: boolean;
    innateTraits: string[];
  } = { innateTraits: [] };
  const text = String(raw || '').trim();
  if (!text) return out;
  for (const seg of text.split(/[;；,，\/]+/).map(s => s.trim()).filter(Boolean)) {
    if (/^防线[:：=]/.test(seg)) {
      if (seg.includes('高')) out.defense = 'high';
      else if (seg.includes('低')) out.defense = 'low';
      else if (seg.includes('中')) out.defense = 'mid';
    } else if (seg === '易羞') {
      out.shy = true;
    } else if (seg === '感官抗拒') {
      out.sensoryResist = true;
    } else if (seg !== '无') {
      out.innateTraits.push(seg);
    }
  }
  return out;
}

/** 解析 `baseline_profile`（开发基线与历史铭牌） */
export function parseBaselineProfile(raw: string | null | undefined, defaultPartner = '主角'): ParsedBaselineProfile {
  const out: ParsedBaselineProfile = {
    zones: {},
    firstTimes: [],
    consents: [],
  };
  const text = String(raw || '').trim();
  if (!text) return out;

  for (const seg of text.split(/[;；]+/).map(s => s.trim()).filter(Boolean)) {
    if (seg === '处女' || seg === '未破身') {
      out.virgin = true;
      continue;
    }
    if (seg === '非处' || seg === '已失身' || seg === '人妻' || seg === '熟女') {
      out.virgin = false;
      continue;
    }
    if (/^合意[:：=]/.test(seg)) {
      out.consents.push(...parseConsentTokens(seg.replace(/^合意[:：=]\s*/, ''), defaultPartner));
      continue;
    }
    if (/^印记[:：=]/.test(seg)) {
      const p = seg.replace(/^印记[:：=]\s*/, '').trim();
      if (p && p !== '无') out.imprintPartner = p;
      continue;
    }
    if (/初吻|初口|初夜|初后庭/.test(seg)) {
      const ft = parseFirstTimeSegment(seg, defaultPartner);
      if (ft) out.firstTimes.push(ft);
      continue;
    }
    // 兼容 "M1/B2/C1/V2/A0/宫1/精0" 或 "爱:恋慕/欲:初尝贪欢"
    for (const tok of seg.split(/[\/,，\s]+/).map(s => s.trim()).filter(Boolean)) {
      const zM = tok.match(/^([MBCVA])\s*[:：=]?\s*([0-5])$/i);
      if (zM) {
        out.zones[zM[1].toUpperCase() as ZoneKey] = Number(zM[2]);
        continue;
      }
      const wM = tok.match(/^宫\s*[:：=]?\s*([0-3])$/);
      if (wM) { out.wombLevel = Number(wM[1]); continue; }
      const sM = tok.match(/^精\s*[:：=]?\s*([0-5])$/);
      if (sM) { out.semenAddictLevel = Number(sM[1]); continue; }
      const loveM = tok.match(/^爱\s*[:：=]?\s*(初识|思慕|恋慕|相思相爱)$/);
      if (loveM) { out.loveLevel = LOVE_INDEX_MAP[loveM[1]]; continue; }
      const lustM = tok.match(/^欲\s*[:：=]?\s*(矜持|初尝贪欢|爱欲|淫乱)$/);
      if (lustM) { out.lustLevel = LUST_INDEX_MAP[lustM[1]]; }
    }
  }
  return out;
}

/** 解析 `zone_orgasms`（本轮绝顶明细，如 `'C:1/V:2/宫:1/潮喷:1'`） */
export function parseZoneOrgasms(raw: string | null | undefined): ParsedZoneOrgasms {
  const out: ParsedZoneOrgasms = {};
  const text = String(raw || '').trim();
  if (!text || text === '无' || text === '0') return out;
  if (/^\d+$/.test(text)) {
    const n = clampInt(text, 0, 20);
    if (n > 0) out.generic = n;
    return out;
  }
  for (const tok of text.split(/[\/;；,，、\s]+/).map(s => s.trim()).filter(Boolean)) {
    const m = tok.match(/^(M|B|C|V|A|唇口?|胸部?|阴蒂|阴道|后庭|宫口?|子宫|潮喷|绝顶|高潮)\s*[:：=×xX*]?\s*(\d+)?$/i);
    if (!m) continue;
    const key = m[1].toUpperCase();
    const count = m[2] ? clampInt(m[2], 1, 20) : 1;
    if (key === 'M' || key.startsWith('唇')) out.M = (out.M || 0) + count;
    else if (key === 'B' || key.startsWith('胸')) out.B = (out.B || 0) + count;
    else if (key === 'C' || key === '阴蒂') out.C = (out.C || 0) + count;
    else if (key === 'V' || key === '阴道') out.V = (out.V || 0) + count;
    else if (key === 'A' || key === '后庭') out.A = (out.A || 0) + count;
    else if (key.startsWith('宫') || key === '子宫') out.womb = (out.womb || 0) + count;
    else if (key === '潮喷') out.squirt = (out.squirt || 0) + count;
    else out.generic = (out.generic || 0) + count;
  }
  return out;
}

/** 解析 `creampie_log`（本轮内射明细，如 `'伊原:1:常量;林某:2:120ml:浓厚'`） */
export function parseCreampieLog(raw: string | null | undefined, defaultPartner = '主角'): ParsedCreampieSpec[] {
  const out: ParsedCreampieSpec[] = [];
  const text = String(raw || '').trim();
  if (!text || /^(?:否|无|none|0)$/i.test(text)) return out;
  for (const seg of text.split(/[;；\n]+/).map(s => s.trim()).filter(Boolean)) {
    const parts = seg.split(/[:：]/).map(s => s.trim()).filter(Boolean);
    if (!parts.length) continue;
    let source = defaultPartner;
    let count = 1;
    let amount: ParsedCreampieSpec['amount'] = '常量';
    let explicitMl: number | undefined;
    let thick = false;
    let condom = false;
    let gotCount = false;

    for (let i = 0; i < parts.length; i += 1) {
      const p = parts[i];
      if (p === '浓厚') { thick = true; continue; }
      if (p === '戴套' || p === '有套') { condom = true; continue; }
      if (p === '少量' || p === '常量' || p === '大量') { amount = p; continue; }
      const mlM = p.match(/^(\d+(?:\.\d+)?)\s*(?:ml|毫升)$/i);
      if (mlM) { explicitMl = Math.max(0.1, Math.min(2000, Number(mlM[1]))); continue; }
      if (!gotCount && /^[×xX*]?\d+$/.test(p)) {
        count = clampInt(p.replace(/^[×xX*]/, ''), 1, 20);
        gotCount = true;
        continue;
      }
      if (i === 0 && !/^(?:是|无|否)$/.test(p)) {
        source = p;
      }
    }
    out.push({
      source: source || defaultPartner,
      count,
      amount,
      thick,
      condom,
      ...(explicitMl !== undefined ? { explicitMl } : {}),
    });
  }
  return out;
}

/** 解析 `fluid_and_drain`（其他体液与宫腔排出，如 `'精饮:1;肛射:1;排出:少量'`） */
export function parseFluidAndDrain(raw: string | null | undefined): {
  drinks: number;
  analEjac: number;
  surfaceEjac: number;
  wombDrain?: { rate: number; label: '少量' | '大量' | '排空' | '全部'; before: boolean };
} {
  const out: {
    drinks: number;
    analEjac: number;
    surfaceEjac: number;
    wombDrain?: { rate: number; label: '少量' | '大量' | '排空' | '全部'; before: boolean };
  } = { drinks: 0, analEjac: 0, surfaceEjac: 0 };
  const text = String(raw || '').trim();
  if (!text || text === '无') return out;
  for (const seg of text.split(/[;；,，\/]+/).map(s => s.trim()).filter(Boolean)) {
    const m = seg.match(/^(精饮|吞精|肛射|体表射精|体表|先排出|排出|宫腔排出)\s*[:：=×xX*]?\s*(.+)?$/);
    if (!m) continue;
    const k = m[1];
    const v = (m[2] || '').trim();
    if (k === '精饮' || k === '吞精') out.drinks += v ? clampInt(v, 1, 20) : 1;
    else if (k === '肛射') out.analEjac += v ? clampInt(v, 1, 20) : 1;
    else if (k === '体表' || k === '体表射精') out.surfaceEjac += v ? clampInt(v, 1, 20) : 1;
    else if (k === '先排出' || k === '排出' || k === '宫腔排出') {
      const lbl = (v === '少量' || v === '大量' || v === '排空' || v === '全部') ? v : '少量';
      out.wombDrain = {
        label: lbl,
        rate: DRAIN_RATE_MAP[lbl],
        before: k === '先排出',
      };
    }
  }
  return out;
}

/** 解析 `round_milestones`（本轮突破与情景） */
export function parseRoundMilestones(raw: string | null | undefined, defaultPartner = '主角'): {
  ongoingV: boolean;
  ongoingA: boolean;
  imprintPartner?: string;
  scenes: string[];
  consents: Array<{ partner: string; key: ConsentKey | 'all' }>;
  firstTimes: Array<{ slot: FirstTimeEntry['slot']; partner: string; note: string }>;
  relationShift?: '思慕' | '恋慕' | '相思相爱' | '反发' | '消反发';
} {
  const out: {
    ongoingV: boolean;
    ongoingA: boolean;
    imprintPartner?: string;
    scenes: string[];
    consents: Array<{ partner: string; key: ConsentKey | 'all' }>;
    firstTimes: Array<{ slot: FirstTimeEntry['slot']; partner: string; note: string }>;
    relationShift?: '思慕' | '恋慕' | '相思相爱' | '反发' | '消反发';
  } = {
    ongoingV: false,
    ongoingA: false,
    scenes: [],
    consents: [],
    firstTimes: [],
  };
  const text = String(raw || '').trim();
  if (!text || text === '无') return out;
  for (const seg of text.split(/[;；]+/).map(s => s.trim()).filter(Boolean)) {
    if (/^延续[:：=]/.test(seg)) {
      if (seg.includes('阴道')) out.ongoingV = true;
      if (seg.includes('后庭') || seg.includes('肛')) out.ongoingA = true;
      continue;
    }
    if (/^情景[:：=]/.test(seg)) {
      const cleaned = seg.replace(/^情景[:：=]\s*/, '').replace(/非强迫|未强迫|无强迫|不强迫/g, '');
      out.scenes.push(...cleaned.split(/[\/,，、\s]+/).map(s => s.trim()).filter(Boolean));
      continue;
    }
    if (/^(?:V印记|印记)[:：=]/.test(seg)) {
      const p = seg.replace(/^(?:V印记|印记)[:：=]\s*/, '').trim();
      if (p) out.imprintPartner = p;
      continue;
    }
    if (/^合意[:：=]/.test(seg)) {
      out.consents.push(...parseConsentTokens(seg.replace(/^合意[:：=]\s*/, ''), defaultPartner));
      continue;
    }
    if (/初吻|初口|初夜|初后庭/.test(seg)) {
      const ft = parseFirstTimeSegment(seg, defaultPartner);
      if (ft) out.firstTimes.push(ft);
      continue;
    }
    if (/^(?:关系|关系变化)[:：=]/.test(seg)) {
      for (const r of ['相思相爱', '恋慕', '思慕', '消反发', '反发'] as const) {
        if (seg.includes(r)) { out.relationShift = r; break; }
      }
    }
  }
  return out;
}

/** 汇总解析 `私密监测表` 单行本轮量化事件（支持 1v1 与 3P/4P 多人对象） */
export function parseIntimateMonitorRow(
  row: IntimateMonitorRowInput,
  defaultPartner = '主角',
): ParsedMonitorRoundEvent {
  const eventSeq = clampInt(row.eventSeq, 0, 1_000_000_000);
  const eventTime = String(row.eventTime ?? '').trim();
  const partners = String(row.roundPartners ?? '')
    .split(/[\/,，、;；\s]+/)
    .map(s => s.trim())
    .filter(Boolean);
  const primaryPartner = partners.find(p => p !== '自身' && p !== '自己') || defaultPartner;

  const stim = {
    M: clampInt(row.stimM, 0, 99),
    B: clampInt(row.stimB, 0, 99),
    C: clampInt(row.stimC, 0, 99),
    V: clampInt(row.stimV, 0, 99),
    A: clampInt(row.stimA, 0, 99),
    womb: clampInt(row.stimWomb, 0, 99),
  };
  const zoneOrgasms = parseZoneOrgasms(row.zoneOrgasms);
  const creampies = parseCreampieLog(row.creampieLog, primaryPartner);
  const fluid = parseFluidAndDrain(row.fluidAndDrain);
  const ms = parseRoundMilestones(row.roundMilestones, primaryPartner);

  const hasStim = stim.M > 0 || stim.B > 0 || stim.C > 0 || stim.V > 0 || stim.A > 0 || stim.womb > 0;
  const hasOrg = Object.values(zoneOrgasms).some(v => typeof v === 'number' && v > 0);
  const hasFluid = fluid.drinks > 0 || fluid.analEjac > 0 || fluid.surfaceEjac > 0 || Boolean(fluid.wombDrain);
  const hasMs = ms.consents.length > 0 || ms.firstTimes.length > 0 || Boolean(ms.relationShift);
  const hasRoundActivity = hasStim || hasOrg || creampies.length > 0 || hasFluid || hasMs;

  const rawDigest = [
    partners.join('/'),
    `${stim.M},${stim.B},${stim.C},${stim.V},${stim.A},${stim.womb}`,
    String(row.zoneOrgasms ?? '').trim(),
    String(row.creampieLog ?? '').trim(),
    String(row.fluidAndDrain ?? '').trim(),
    String(row.roundMilestones ?? '').trim(),
  ].join('|');

  return {
    eventSeq,
    eventTime,
    partners,
    stim,
    zoneOrgasms,
    creampies,
    drinks: fluid.drinks,
    analEjac: fluid.analEjac,
    surfaceEjac: fluid.surfaceEjac,
    ...(fluid.wombDrain ? { wombDrain: fluid.wombDrain } : {}),
    ongoingV: ms.ongoingV,
    ongoingA: ms.ongoingA,
    ...(ms.imprintPartner ? { imprintPartner: ms.imprintPartner } : {}),
    scenes: ms.scenes,
    consents: ms.consents,
    firstTimes: ms.firstTimes,
    ...(ms.relationShift ? { relationShift: ms.relationShift } : {}),
    hasRoundActivity,
    roundFingerprint: hashEventCell(rawDigest),
  };
}
