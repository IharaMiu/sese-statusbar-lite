// ===== CoC7 (1d100) 检定建议骰子引擎（决策 #4）=====
// 支持解析检定建议表的 `骰子命令`（如 `1d100<=55 # 侦查` 或 `1d100<={侦查}`），
// 从主角信息/重要角色表的「基础属性/特有属性」动态读取数值，按 CoC7 规则判定：
//   大成功 / 极难成功 / 困难成功 / 普通成功 / 失败 / 大失败

export type OptionsBarDiceMode = 'auto-roll' | 'append-command' | 'text-only';

export type Coc7Grade = '大成功' | '极难成功' | '困难成功' | '普通成功' | '失败' | '大失败';

export interface ParsedDiceCommand {
  raw: string;
  targetValue: number | null;
  attributeRef: string | null;
  label: string;
}

export interface Coc7RollResult {
  roll: number;
  target: number;
  grade: Coc7Grade;
  label: string;
  command: string;
  summaryText: string;
}

/** 从属性文本（如 "力量:55 / 侦查 65 / 魅惑=70"）提取「属性名 -> 数值」映射。 */
export function parseAttributeMap(text: string | undefined | null): Record<string, number> {
  const out: Record<string, number> = {};
  if (typeof text !== 'string' || !text.trim()) return out;
  const re = /([\u4e00-\u9fffA-Za-z_][\u4e00-\u9fffA-Za-z0-9_]{0,16})\s*[:：=\s]\s*(\d{1,3})/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text)) !== null) {
    const key = m[1].trim();
    const val = Number(m[2]);
    if (key && Number.isFinite(val)) out[key] = val;
  }
  return out;
}

/** 解析单条 CoC7 骰子命令（如 `1d100<=50 # 侦查` 或 `1d100<={力量}`）。 */
export function parseCoc7DiceCommand(command: string | undefined | null): ParsedDiceCommand | null {
  const raw = String(command || '').trim();
  if (!raw) return null;
  const m = raw.match(/(?:^|\s)\.?r?\s*1?[dD]100\s*<=?\s*(?:(\d{1,3})|\{([^}]+)\}|([\u4e00-\u9fffA-Za-z_]+))(?:\s*(?:#|\/\/)?\s*(.+))?$/);
  if (!m) return null;
  const numeric = m[1] ? Number(m[1]) : null;
  const attrRef = (m[2] || m[3] || '').trim() || null;
  const label = (m[4] || attrRef || '检定').trim();
  return {
    raw,
    targetValue: numeric !== null && Number.isFinite(numeric) ? numeric : null,
    attributeRef: attrRef,
    label,
  };
}

/** 按 CoC7 规则根据 roll (1..100) 与目标值 target 判定结果等级。 */
export function evaluateCoc7Grade(roll: number, target: number): Coc7Grade {
  if (roll === 1) return '大成功';
  if (roll === 100 || (target < 50 && roll >= 96)) return '大失败';
  if (roll <= Math.floor(target / 5)) return '极难成功';
  if (roll <= Math.floor(target / 2)) return '困难成功';
  if (roll <= target) return '普通成功';
  return '失败';
}

/** 将 `才艺技能表` 的熟练度文本（数字/百分比/Lv.1-5/档位词）折算为 CoC7 可检定目标值（10..95）。 */
export function parseSkillProficiencyValue(raw: string | undefined | null): number | null {
  const s = String(raw || '').trim();
  if (!s) return null;
  const lvM = s.match(/Lv\.?\s*([1-5])\b/i);
  if (lvM) {
    const map: Record<number, number> = { 1: 35, 2: 50, 3: 65, 4: 78, 5: 90 };
    return map[Number(lvM[1])] ?? 50;
  }
  const numM = s.match(/(\d{1,3})\s*%?/);
  if (numM) {
    const n = Number(numM[1]);
    if (Number.isFinite(n) && n >= 10) return Math.max(10, Math.min(95, n));
  }
  if (/大师|宗师|登峰造极|圆满|顶尖/.test(s)) return 88;
  if (/精通|专精|优秀/.test(s)) return 75;
  if (/熟练|掌握|良好/.test(s)) return 60;
  if (/基础|略懂|一般/.test(s)) return 45;
  if (/初学|入门|生疏/.test(s)) return 35;
  return null;
}

/** 将 `才艺技能表` 行数组转为「技能名 -> 检定数值」映射。 */
export function parseSkillRowsToAttributeMap(
  rows: ReadonlyArray<{ name: string; proficiency: string }>,
): Record<string, number> {
  const out: Record<string, number> = {};
  for (const r of rows) {
    const name = String(r?.name || '').trim();
    if (!name) continue;
    const val = parseSkillProficiencyValue(r?.proficiency);
    out[name] = val ?? 50;
  }
  return out;
}

const GRADE_RANK: Record<Coc7Grade, number> = {
  '大成功': 4,
  '极难成功': 3,
  '困难成功': 2,
  '普通成功': 1,
  '失败': 0,
  '大失败': -1,
};

function rollWithBonusPenalty(bonus: number, penalty: number, rng: () => number): number {
  const ones = Math.floor(rng() * 10); // 0..9
  const net = bonus - penalty;
  const tensRolls = [Math.floor(rng() * 10)];
  for (let i = 0; i < Math.abs(net); i++) {
    tensRolls.push(Math.floor(rng() * 10));
  }
  const toTotal = (t: number) => (t === 0 && ones === 0 ? 100 : t * 10 + ones);
  if (net === 0) return toTotal(tensRolls[0]);
  return net > 0
    ? Math.min(...tensRolls.map(toTotal))
    : Math.max(...tensRolls.map(toTotal));
}

function lookupActorAttr(
  actor: string,
  attr: string,
  fallbackAttrs: Record<string, number>,
  actorAttrsByName?: Record<string, Record<string, number>>,
): number {
  const map = actorAttrsByName?.[actor]
    || ((actor === '<user>' || actor === '{{user}}' || actor === '主角') ? fallbackAttrs : undefined)
    || fallbackAttrs;
  const val = map?.[attr];
  return (typeof val === 'number' && Number.isFinite(val)) ? val : 50;
}

function parseDslModifiers(rest: string): { difficulty: 'normal' | 'hard' | 'extreme'; bonus: number; penalty: number } {
  const difficulty = rest.includes('极难') ? 'extreme' : rest.includes('困难') ? 'hard' : 'normal';
  const bm = rest.match(/奖励\s*=\s*(\d)/);
  const pm = rest.match(/惩罚\s*=\s*(\d)/);
  return {
    difficulty,
    bonus: bm ? Math.min(2, Math.max(0, Number(bm[1]))) : 0,
    penalty: pm ? Math.min(2, Math.max(0, Number(pm[1]))) : 0,
  };
}

/** 执行一次 CoC7 1d100 检定（兼容旧 `1d100<=X` 与 V5.x `检定 / 对抗 / 必成 / 必败` DSL）。 */
export function rollCoc7Check(
  command: string,
  attributes: Record<string, number> = {},
  rng: () => number = Math.random,
  actorAttrsByName?: Record<string, Record<string, number>>,
): Coc7RollResult | null {
  const raw = String(command || '').trim();
  if (!raw || raw === '无') return null;
  if (raw === '必成') {
    return { roll: 1, target: 100, grade: '大成功', label: '必成', command: raw, summaryText: '[检定：必成]' };
  }
  if (raw === '必败') {
    return { roll: 100, target: 0, grade: '大失败', label: '必败', command: raw, summaryText: '[检定：必败]' };
  }

  // V5.x 对抗 DSL: `对抗 <角色A> <属性A> vs <角色B> <属性B> [奖励=1] [惩罚=1]`
  const opposedM = raw.match(/^对抗\s+(\S+)\s+(\S+)\s+vs\s+(\S+)\s+(\S+)(.*)$/i);
  if (opposedM) {
    const [, actorA, attrA, actorB, attrB, rest] = opposedM;
    const mod = parseDslModifiers(rest || '');
    const targetA = Math.max(1, Math.min(99, Math.floor(lookupActorAttr(actorA, attrA, attributes, actorAttrsByName))));
    const targetB = Math.max(1, Math.min(99, Math.floor(lookupActorAttr(actorB, attrB, attributes, actorAttrsByName))));
    const rollA = rollWithBonusPenalty(mod.bonus, mod.penalty, rng);
    const rollB = Math.max(1, Math.min(100, Math.floor(rng() * 100) + 1));
    const gradeA = evaluateCoc7Grade(rollA, targetA);
    const gradeB = evaluateCoc7Grade(rollB, targetB);
    const rankA = GRADE_RANK[gradeA];
    const rankB = GRADE_RANK[gradeB];
    const won = rankA > rankB || (rankA === rankB && rankA >= 1 && targetA >= targetB);
    const verdict = won ? '对抗成功' : '对抗失败';
    return {
      roll: rollA,
      target: targetA,
      grade: gradeA,
      label: `${actorA}·${attrA} vs ${actorB}·${attrB}`,
      command: raw,
      summaryText: `[对抗检定：${actorA}·${attrA}(${rollA}/${targetA} ${gradeA}) vs ${actorB}·${attrB}(${rollB}/${targetB} ${gradeB}) → ${verdict}]`,
    };
  }

  // V5.x 普通检定 DSL: `检定 <角色> <属性/技能> [难度=困难|极难] [奖励=1] [惩罚=1]`
  const checkM = raw.match(/^检定\s+(\S+)\s+(\S+)(.*)$/);
  if (checkM) {
    const [, actor, attr, rest] = checkM;
    const mod = parseDslModifiers(rest || '');
    const baseTarget = Math.max(1, Math.min(99, Math.floor(lookupActorAttr(actor, attr, attributes, actorAttrsByName))));
    const effTarget = mod.difficulty === 'extreme'
      ? Math.max(1, Math.floor(baseTarget / 5))
      : mod.difficulty === 'hard'
        ? Math.max(1, Math.floor(baseTarget / 2))
        : baseTarget;
    const roll = rollWithBonusPenalty(mod.bonus, mod.penalty, rng);
    const grade = evaluateCoc7Grade(roll, baseTarget);
    const passed = roll === 1 || (roll !== 100 && !(effTarget < 50 && roll >= 96) && roll <= effTarget);
    const diffLabel = mod.difficulty === 'extreme' ? '极难' : mod.difficulty === 'hard' ? '困难' : '';
    const outcome = mod.difficulty === 'normal'
      ? grade
      : (passed ? `${diffLabel}成功` : `${diffLabel}失败`);
    return {
      roll,
      target: effTarget,
      grade,
      label: attr,
      command: raw,
      summaryText: diffLabel
        ? `[检定·${attr}(${diffLabel}): 1d100=${roll}/${effTarget}(原值${baseTarget}) → ${outcome}]`
        : `[CoC7检定·${attr}: 1d100=${roll}/${baseTarget} → ${grade}]`,
    };
  }

  const parsed = parseCoc7DiceCommand(raw);
  if (!parsed) return null;
  let target = parsed.targetValue;
  if (target === null && parsed.attributeRef) {
    const found = attributes[parsed.attributeRef];
    if (typeof found === 'number' && Number.isFinite(found)) target = found;
  }
  if (target === null) target = 50;
  const clampedTarget = Math.max(1, Math.min(99, Math.floor(target)));
  const roll = Math.max(1, Math.min(100, Math.floor(rng() * 100) + 1));
  const grade = evaluateCoc7Grade(roll, clampedTarget);
  return {
    roll,
    target: clampedTarget,
    grade,
    label: parsed.label,
    command: parsed.raw,
    summaryText: `[CoC7检定·${parsed.label}: 1d100=${roll}/${clampedTarget} → ${grade}]`,
  };
}

/** 根据用户配置的 optionsBarDiceMode 拼装最终要发送/填入输入框的选项文本。 */
export function formatOptionWithDice(
  displayText: string,
  diceCommand: string | undefined | null,
  mode: OptionsBarDiceMode = 'auto-roll',
  attributes: Record<string, number> = {},
  rng: () => number = Math.random,
  actorAttrsByName?: Record<string, Record<string, number>>,
): { text: string; rollResult: Coc7RollResult | null } {
  const cleanText = String(displayText || '').trim();
  const cleanCmd = String(diceCommand || '').trim();
  if (!cleanCmd || cleanCmd === '无' || mode === 'text-only') {
    return { text: cleanText, rollResult: null };
  }
  if (mode === 'append-command') {
    return { text: cleanText ? `${cleanText} (${cleanCmd})` : cleanCmd, rollResult: null };
  }
  const rolled = rollCoc7Check(cleanCmd, attributes, rng, actorAttrsByName);
  if (!rolled) {
    return { text: cleanText ? `${cleanText} (${cleanCmd})` : cleanCmd, rollResult: null };
  }
  return {
    text: cleanText ? `${cleanText} ${rolled.summaryText}` : rolled.summaryText,
    rollResult: rolled,
  };
}
