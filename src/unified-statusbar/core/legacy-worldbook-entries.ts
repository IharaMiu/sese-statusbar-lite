// ===== 旧版及已退役功能世界书条目名 · 唯一回收名单 =====
// 全量投影刷新时统一静默删除旧前缀与已退役/迁出世界书的子系统残留条目。

export const LEGACY_WB_ENTRY_PREFIXES = [
  '瑟瑟灵感状态栏-',            // 改名前的全插件保留前缀
  '__map_node_',                // 地图节点旧前缀
  '__char_relation_',           // 人物关系旧前缀
  '__skill_current',            // 技能旧前缀
  '__wardrobe_protagonist_current',   // 衣柜（主角）旧条目名
  '__wardrobe_character_current_',    // 衣柜（角色）旧前缀
  // 已退役功能（技能/货币/生理周期与孕期）残留世界书条目静默清理：
  'UBS-技能',
  '主角当前技能',
  'UBS-货币',
  '货币指南',
  'UBS-月信',
  'UBS-经期',
  'UBS-孕期',
  // 动静分离：高频常驻动态条目已迁至 setExtensionPrompt 内存槽，自动回收升级前静态残留
  'UBS-生理孕程与私密开发',
  'UBS-日历-今日',
  'UBS-日历-未发生',
  'UBS-日历-已发生',
  'UBS-玩法-',
  // 交由数据库插件 V5.1 表格接管或已移除的旧状态栏世界书投影条目：
  'UBS-关系-',
  'UBS-地图-',
  'UBS-衣柜-',
  'UBS-视觉档案-',
  'UBS-档案-',
] as const;

export function isLegacyWorldbookEntryName(name: string): boolean {
  const n = String(name || '');
  if (!n) return false;
  return LEGACY_WB_ENTRY_PREFIXES.some(prefix => n.startsWith(prefix));
}

export function reclaimLegacyWorldbookEntries(entries: any[]): boolean {
  if (!Array.isArray(entries) || entries.length === 0) return false;
  let removed = 0;
  for (let i = entries.length - 1; i >= 0; i -= 1) {
    const entry = entries[i] as { comment?: unknown; name?: unknown } | null | undefined;
    // 原衣柜/视觉档案条目 comment 为「主角当前穿搭」/「<角色>当前穿搭」/「<角色>视觉档案」，
    // 而受管前缀在 entry.name 上；必须同时检查 name 与 comment 才不会漏检。
    const rawName = String(entry?.name || '').trim();
    const rawComment = String(entry?.comment || '').trim();
    if (
      isLegacyWorldbookEntryName(rawName)
      || isLegacyWorldbookEntryName(rawComment)
      || rawComment === '主角当前穿搭'
    ) {
      entries.splice(i, 1);
      removed += 1;
    }
  }
  return removed > 0;
}
