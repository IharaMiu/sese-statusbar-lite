// AVS 设计的原生融合：结构化档案与当前穿戴分离，衣柜仍是穿戴的唯一来源。
import { applyItemToSelection, removeItemFromSelection, selectionItemIds, type WardrobeState } from '../unified-statusbar/core/wardrobe-types';
import { fnv1a36 } from '../unified-statusbar/core/stable-hash';

export * from './contract';
import { VISUAL_GROUPS, ITEM_STATES, isEphemeralVisualField, type VisualGroup, type VisualRecord, type VisualArchive, type VisualEdit, type VisualItem, type VisualCell, type VisualContextOptions } from './contract';
export function currentContextRecord(record: VisualRecord, chat: any[]): VisualRecord {
  const currentFloor = chat.findLastIndex(m => m && !m.is_user && !m.is_system);
  const result = structuredClone(record);
  for (const group of Object.keys(VISUAL_GROUPS) as VisualGroup[]) for (const field of VISUAL_GROUPS[group]) {
    const cell = result.fields[group]?.[field];
    if (cell && isEphemeralVisualField(group, field) && cell.floor < currentFloor) delete result.fields[group]![field];
  }
  return result;
}
export function text(value: unknown, max = 1600): string { return typeof value === 'string' ? value.trim().slice(0, max) : ''; }
export function validActor(key: string): boolean { return key === 'protagonist' || /^character:.{1,120}$/u.test(key); }
export function blankRecord(actorKey: string, name: string): VisualRecord {
  return { actorKey, name: text(name, 120), style: 'universal', enabled: false, revision: 0, fields: {}, items: {} };
}
export function emptyArchive(): VisualArchive { return { schema: 1, records: {} }; }
export function normalizeArchive(raw: unknown): VisualArchive {
  const out = emptyArchive(), src = raw as Partial<VisualArchive>;
  if (!src || src.schema !== 1 || !src.records || typeof src.records !== 'object') return out;
  for (const [key, value] of Object.entries(src.records)) {
    if (!validActor(key) || !value || typeof value !== 'object') continue;
    const r = blankRecord(key, value.name);
    r.style = value.style === 'avs' ? 'avs' : 'universal'; r.enabled = value.enabled === true;
    r.revision = Number.isSafeInteger(value.revision) && value.revision >= 0 ? value.revision : 0;
    if (Number.isSafeInteger(value.origin?.length) && value.origin!.length > 0 && typeof value.origin?.signature === 'string') r.origin = { length: value.origin.length, signature: value.origin.signature };
    for (const group of Object.keys(VISUAL_GROUPS) as VisualGroup[]) {
      const cells: Record<string, VisualCell> = {};
      for (const field of VISUAL_GROUPS[group]) {
        const c = value.fields?.[group]?.[field];
        if (!c || !text(c.value)) continue;
        cells[field] = { value: text(c.value), source: c.source === 'story' || c.source === 'design' ? c.source : 'manual', evidence: text(c.evidence, 500), floor: Number.isInteger(c.floor) ? c.floor : -1 };
      }
      if (Object.keys(cells).length) r.fields[group] = cells;
    }
    for (const [id, item] of Object.entries(value.items || {})) {
      if (!/^[\w:-]{1,140}$/.test(id) || ['__proto__', 'constructor', 'prototype'].includes(id) || !item || !Object.hasOwn(ITEM_STATES, item.state)) continue;
      r.items[id] = { itemId: id, state: item.state, location: text(item.location, 160), condition: text(item.condition, 160) };
    }
    out.records[key] = r;
  }
  return out;
}

export function applyVisualEdits(record: VisualRecord, edits: readonly VisualEdit[], floor: number): VisualRecord {
  const next: VisualRecord = structuredClone(record);
  for (const e of edits) {
    if (!Object.hasOwn(VISUAL_GROUPS, e.group) || !(VISUAL_GROUPS[e.group] as readonly string[]).includes(e.field)) throw new Error('未知外观字段');
    if (e.field === '姓名' && text(e.value) !== record.name) throw new Error('外观详情不能修改人物姓名');
    const cells = next.fields[e.group] ||= {};
    if (text(e.value)) cells[e.field] = { value: text(e.value), source: e.source, evidence: text(e.evidence, 500), floor };
    else delete cells[e.field];
  }
  next.revision++;
  return next;
}

export function visualHistorySignature(chat: any[]): string {
  return fnv1a36(JSON.stringify(chat.map(m => [!!m.is_user, m.swipe_id || 0, Array.isArray(m.swipes) ? m.swipes[m.swipe_id || 0] : m.mes])));
}
export function visualOrigin(chat: any[]): VisualRecord['origin'] {
  const index = chat.findLastIndex(m => m && !m.is_user && !m.is_system);
  return index < 0 ? undefined : { length: index + 1, signature: visualHistorySignature(chat.slice(0, index + 1)) };
}
export function isVisualHistoryCompatible(record: VisualRecord, chat: any[]): boolean {
  return !record.origin || (chat.length >= record.origin.length && visualHistorySignature(chat.slice(0, record.origin.length)) === record.origin.signature);
}

// 只保留显式给出的合法字段，严格拒绝把模型任意 JSON 当作补丁应用。
export function parseVisualProposal(raw: string): VisualEdit[] {
  let s = raw.trim().replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '');
  let parsed: unknown;
  try { parsed = JSON.parse(s); } catch { throw new Error('AI 返回的格式不正确，请重试；档案未修改'); }
  const rows = (parsed as any)?.changes;
  if (!Array.isArray(rows) || rows.length > 59) throw new Error('AI 返回的字段清单不正确');
  const edits: VisualEdit[] = [], seen = new Set<string>();
  for (const row of rows) {
    if (!row || !Object.hasOwn(VISUAL_GROUPS, row.group)) throw new Error('AI 返回了未知分组');
    const field = row.field === '高跟鞋' && row.group === 'clothing' ? '鞋履' : row.field;
    if (!(VISUAL_GROUPS[row.group as VisualGroup] as readonly string[]).includes(field) || typeof row.value !== 'string' || row.value.length > 1600) throw new Error('AI 返回了无效外观字段');
    if (!['story', 'design'].includes(row.source) || typeof row.evidence !== 'string' || (row.source === 'story' && !row.evidence.trim())) throw new Error('AI 未说明信息依据');
    const key = `${row.group}:${field}`;
    if (seen.has(key)) throw new Error('AI 返回了重复外观字段');
    seen.add(key);
    if (text(row.value)) edits.push({ group: row.group, field, value: text(row.value), source: row.source, evidence: text(row.evidence, 500) });
  }
  return edits;
}

export function currentVisualItems(record: VisualRecord, wardrobe: WardrobeState): VisualItem[] {
  const worn = new Set(selectionItemIds(wardrobe.actorProfiles[record.actorKey]?.currentOutfit || { slots: {}, accessories: [] }));
  return [...new Set([...worn, ...Object.keys(record.items)])].filter(id => wardrobe.items.some(item => item.id === id) || record.items[id]?.instanceId).map(id => {
    const saved = record.items[id];
    return { ...saved, itemId: id, state: saved?.instanceId ? saved.state : worn.has(id) ? 'worn' : saved?.state && saved.state !== 'worn' ? saved.state : 'stored', location: saved?.location || '', condition: saved?.condition || '' };
  });
}

// 单次 story-core 写入包含档案与衣柜穿戴：回退时二者随同一楼层恢复。
export function planVisualItemChange(record: VisualRecord, wardrobe: WardrobeState, item: VisualItem): { record: VisualRecord; profiles: WardrobeState['actorProfiles'] } {
  const catalogItem = wardrobe.items.find(x => x.id === item.itemId);
  if (!catalogItem || !Object.hasOwn(ITEM_STATES, item.state)) throw new Error('衣柜物品或状态无效');
  const r = structuredClone(record), profiles = structuredClone(wardrobe.actorProfiles);
  const profile = profiles[r.actorKey] ||= { actorKey: r.actorKey, displayName: r.name, currentOutfit: { slots: {}, accessories: [] }, outfitPoolIds: [], randomOutfitIds: [], autoRandomEnabled: false };
  profile.currentOutfit = item.state === 'worn'
    ? applyItemToSelection(profile.currentOutfit, catalogItem)
    : removeItemFromSelection(profile.currentOutfit, item.itemId);
  // 旧套装名称与自动随机换装不能把刚做的物品操作反向覆盖。
  delete profile.sourceOutfitId;
  profile.autoRandomEnabled = false;
  r.items[item.itemId] = { itemId: item.itemId, state: item.state, location: text(item.location, 160), condition: text(item.condition, 160) };
  r.revision++;
  return { record: r, profiles };
}


export function buildVisualContext(record: VisualRecord | undefined, wardrobe: WardrobeState, options: VisualContextOptions = {}): string {
  if (!record?.enabled) return '';
  const lines: string[] = [], clothingManaged = record.managedItems ?? !!wardrobe.actorProfiles[record.actorKey];
  for (const group of Object.keys(VISUAL_GROUPS) as VisualGroup[]) {
    if (options.omitAppearance && ['beauty', 'body'].includes(group)) continue;
    if (options.omitClothing && ['clothing', 'accessories'].includes(group)) continue;
    if (options.omitScene && group === 'scene') continue;
    for (const field of VISUAL_GROUPS[group]) {
      // 已接管的衣柜单品为事实源，文字外观档案不再反向宣布旧衣仍在身上。
      if (clothingManaged && (group === 'clothing' || group === 'accessories' || field === '整体打扮与当前概况')) continue;
      if (options.omitAppearance && ['肤色与肌肤质感', '外貌年龄'].includes(field)) continue;
      const c = record.fields[group]?.[field];
      if (c) lines.push(`${field}：${c.value}${c.source === 'design' ? '（补充设计）' : ''}`);
    }
  }
  if (!options.omitClothing && (clothingManaged || Object.keys(record.items).some(id => record.items[id].instanceId))) {
    lines.push(clothingManaged ? '当前穿戴以本段物品清单为准；未列为正在穿戴的衣柜物品不可恢复到身上。' : '以下为已确认的具体物品，状态优先于旧概述中对同一件物品的描述；未涉及的其他衣着保持原状，不因此脱去。');
    const items = currentVisualItems(record, wardrobe);
    if (clothingManaged && !items.some(x => x.state === 'worn')) lines.push('衣柜当前没有设置正在穿戴的物品；不要从旧套装或历史描述恢复衣物。');
    for (const item of items) {
      const data = wardrobe.items.find(x => x.id === item.itemId) || { category: item.category || '其他', name: item.name || '未命名物品', description: item.description || '' };
      lines.push(`${data.category}｜${data.name}：${ITEM_STATES[item.state]}${item.location ? `，位置：${item.location}` : ''}${item.condition ? `，状态：${item.condition}` : ''}。${data.description}`);
    }
  }
  return lines.length ? `【${record.name}的视觉档案】\n固定特征、临时状态与备用衣装分开；省略不代表删除，回忆及假设不覆盖当前事实。较新的明确剧情事实优先于旧临时状态，不借此改写固定特征。\n${lines.join('\n')}` : '';
}
