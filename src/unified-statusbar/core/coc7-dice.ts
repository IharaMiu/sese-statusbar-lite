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

/** 执行一次 CoC7 1d100 检定；支持传入自定义 rng（便于单元测试确定性验证）。 */
export function rollCoc7Check(
  command: string,
  attributes: Record<string, number> = {},
  rng: () => number = Math.random,
): Coc7RollResult | null {
  const parsed = parseCoc7DiceCommand(command);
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
): { text: string; rollResult: Coc7RollResult | null } {
  const cleanText = String(displayText || '').trim();
  const cleanCmd = String(diceCommand || '').trim();
  if (!cleanCmd || mode === 'text-only') {
    return { text: cleanText, rollResult: null };
  }
  if (mode === 'append-command') {
    return { text: cleanText ? `${cleanText} (${cleanCmd})` : cleanCmd, rollResult: null };
  }
  const rolled = rollCoc7Check(cleanCmd, attributes, rng);
  if (!rolled) {
    return { text: cleanText ? `${cleanText} (${cleanCmd})` : cleanCmd, rollResult: null };
  }
  return {
    text: cleanText ? `${cleanText} ${rolled.summaryText}` : rolled.summaryText,
    rollResult: rolled,
  };
}
