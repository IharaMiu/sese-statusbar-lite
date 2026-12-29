// ===== 路线 B 事件解析器：将 `本轮监测事件 (monitor_events)` 列解析为结构化事件 =====
// 示例输入：
//   `内射=是×2 浓厚 来源:黄毛×2; 亲密=接吻×2,胸抚,阴道×1,绝顶; 情景=合意; 合意=无套; 淫纹=开花 等级=2`

import type {
  AwarenessLevel,
  CervixStateKey,
  ConsentKey,
  FertilityTrait,
  FirstTimeEntry,
  ParsedCreampieSpec,
  ParsedIntimacyAction,
  ParsedMonitorEvent,
  PregnancyOutcome,
  TattooStyle,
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

/** 轻量级字符串哈希（用于 `楼层号 + 单元格指纹` 幂等去重） */
export function hashEventCell(text: string): string {
  let h = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(36);
}
