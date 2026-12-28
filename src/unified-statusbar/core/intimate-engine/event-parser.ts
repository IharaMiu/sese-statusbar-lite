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

const KNOWN_ACTIONS = [
  '接吻', '口交', '手淫', '乳交', '足交', '胸抚', '阴蒂', '阴道', '后庭',
  '子宫口', '子宫高潮', '绝顶', '精饮', '肛射', '体表射精', '清洁', '自慰', '潮喷',
];

function parseCount(text: string): number {
  const m = text.match(/[×xX*]\s*(\d+)/);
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
        const matched = KNOWN_ACTIONS.find(a => tok.includes(a));
        if (!matched) continue;
        const pM = tok.match(/([^:：]+)[:：]/);
        const action: ParsedIntimacyAction = {
          action: matched,
          count: parseCount(tok),
          partner: pM && !KNOWN_ACTIONS.includes(pM[1].trim()) ? pM[1].trim() : currentPartner,
        };
        out.actions.push(action);
      }
      continue;
    }

    if (/^(?:亲密情景|情景)$/.test(key)) {
      out.scenes.push(...val.split(/[,，、\/]+/).map(s => s.trim()).filter(Boolean));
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
      out.drugs.push(...val.split(/[,，、\/]+/).map(s => s.trim()).filter(Boolean));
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
