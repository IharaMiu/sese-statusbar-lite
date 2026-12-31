// ===== AlbusKen/shujuku (AutoCardUpdaterAPI) 深度适配层 =====
// 职责：
//   1. 动态 DDL 解析（英文物理列名 <-> 中文逻辑列名）
//   2. V4.0 <-> V3.3.4 双向表名/列名兼容映射（含「重要角色表 <-> 恋爱对象表」虚拟回退）
//   3. 单一代理回调 window.__ub_shujuku_update_proxy（杜绝脚本重载/切卡重复注册）
//   4. 300ms 快速指纹短路（O(N) 结构摘要，无变化零重算）

export interface ParsedDdlColumn {
  physical: string;
  logical: string;
  type: string;
}

export interface ParsedDdlTable {
  tableName: string;
  columns: ParsedDdlColumn[];
  physicalToLogical: Record<string, string>;
  logicalToPhysical: Record<string, string>;
}

/** 解析 SQLite CREATE TABLE DDL，提取物理表名及物理列 <-> 中文注释逻辑列双向映射。 */
export function parseSheetDdl(ddl: string | undefined | null): ParsedDdlTable | null {
  if (typeof ddl !== 'string' || !ddl.trim()) return null;
  const headerMatch = ddl.match(/CREATE\s+TABLE\s+(?:IF\s+NOT\s+EXISTS\s+)?[`"']?([A-Za-z_][A-Za-z0-9_]*)[`"']?\s*\(/i);
  if (!headerMatch) return null;
  const tableName = headerMatch[1];
  const openIdx = ddl.indexOf('(', headerMatch.index || 0);
  const closeIdx = ddl.lastIndexOf(')');
  if (openIdx < 0 || closeIdx <= openIdx) return null;

  const body = ddl.slice(openIdx + 1, closeIdx);
  const lines = body.split(/\r?\n/);
  const columns: ParsedDdlColumn[] = [];
  const physicalToLogical: Record<string, string> = {};
  const logicalToPhysical: Record<string, string> = {};

  for (const rawLine of lines) {
    const trimmed = rawLine.trim();
    if (!trimmed || trimmed.startsWith('--')) continue;
    if (/^(?:PRIMARY\s+KEY|FOREIGN\s+KEY|UNIQUE|CHECK|CONSTRAINT)\b/i.test(trimmed)) continue;

    const commentIdx = trimmed.indexOf('--');
    const defPart = (commentIdx >= 0 ? trimmed.slice(0, commentIdx) : trimmed).replace(/,\s*$/, '').trim();
    const commentPart = commentIdx >= 0 ? trimmed.slice(commentIdx + 2).trim() : '';
    const colMatch = defPart.match(/^[`"']?([A-Za-z_][A-Za-z0-9_]*)[`"']?\s+([A-Za-z0-9_()]+)/);
    if (!colMatch) continue;

    const physical = colMatch[1];
    const type = colMatch[2];
    // 注释格式如 "姓名" 或 "所在地点(具体位置)（说明...）"：取首段作为逻辑名
    const logical = commentPart
      ? commentPart.split(/[：:，,。；;（\s]/)[0]?.trim() || commentPart.trim()
      : physical;
    // 保留完整括号内容（如 "所在地点(具体位置)" / "进度(%)" / "性别/年龄"）
    const logicalClean = commentPart
      ? (commentPart.match(/^([^\s，,。；;（]+)/)?.[1]?.trim() || logical)
      : physical;

    columns.push({ physical, logical: logicalClean, type });
    physicalToLogical[physical] = logicalClean;
    if (!logicalToPhysical[logicalClean]) logicalToPhysical[logicalClean] = physical;
  }

  return { tableName, columns, physicalToLogical, logicalToPhysical };
}

/** V4.0 <-> V3.3.4 双向表名/物理名/拼音别名组（同组内互认）。 */
export const SHUJUKU_TABLE_ALIAS_GROUPS: readonly (readonly string[])[] = [
  ['全局数据表', 'global_state', 'sheet_global_state', 'sheet_global_data', 'quanjushujubiao'],
  ['主角信息', '主角信息表', 'protagonist_info', 'sheet_protagonist_info', 'sheet_protagonist', 'zhujiaoxinxi'],
  ['重要角色表', '恋爱对象表', '角色里程碑表', '人物性格偏移表', '性格演变表', 'important_npc', 'important_non_romance', 'romance_targets', 'sheet_important_npc', 'sheet_important_non_romance', 'sheet_romance_targets', 'zhongyaojiaosebiao', 'lianaiduixiangbiao', 'jiaoselichengbeibiao', 'xinggeyanbianbiao'],
  ['技能表', '才艺技能表', '主角技能表', 'protagonist_skills', 'sheet_protagonist_skills', 'jinengbiao'],
  ['重要物品表', '物品表', 'inventory', 'sheet_inventory', 'wupinbiao'],
  ['装扮表', 'outfits', 'sheet_outfits', 'zhuangbanbiao'],
  ['装备表', 'equipment', 'sheet_equipment', 'zhuangbeibiao'],
  ['地图元素表', 'map_elements', 'sheet_map_elements', 'dituyuansubiao'],
  ['备忘录表', '备忘录', '恋爱日记表', 'memo', 'romance_diary', 'sheet_memo', 'sheet_romance_diary', 'beiwanglubiao', 'beiwanglu', 'lianairijibiao'],
  ['势力表', '关系网络表', 'factions', 'relationship_networks', 'sheet_factions', 'shilibiao'],
  ['地点表', '世界地图点', 'world_map_points', 'sheet_world_map_points', 'sheet_world_map', 'didianbiao'],
  ['任务表', '瑟瑟任务表', 'quests', 'sheet_quests', 'renwubiao', 'seserenwubiao'],
  ['纪要表', '总结表', 'chronicle', 'sheet_chronicle', 'sheet_summary', 'jiyaobiao'],
  ['检定建议表', '选项栏', 'check_suggestions', 'sheet_check_suggestions', 'xuanxianglan'],
  ['在场角色表', '即时生理反应表', '即时生理状态表', 'present_characters', 'sheet_chars', 'sheet_status_bar', 'zaichangjiaosebiao', 'jishishenglizhuangtaibiao'],
  ['私密监测表', '生理与私密监测表', '私密开发监测表', 'intimate_monitor', 'sheet_intimate_monitor', 'simijiancebiao'],
  ['NSFW信息表', '角色NSFW信息表', 'nsfw_profile', 'sheet_nsfw_info', 'jiaose_nsfw_xinxibiao'],
  ['人物关系表', 'character_relations', 'sheet_char_relations', 'renwuguanxibiao'],
  ['杂表', 'misc_store', 'sheet_misc', 'zabiao'],
];

/** V4.0 <-> V3.3.4 双向列名别名组。 */
export const SHUJUKU_COLUMN_ALIAS_GROUPS: readonly (readonly string[])[] = [
  ['所在地点(具体位置)', '当前详细地点', '当前位置', '所在地点', '详细地点', '地点名称', 'current_location', 'location_name'],
  ['地点描述', '环境描述', 'environment_desc'],
  ['地点现状', '解锁阶段', 'unlock_stage'],
  ['当前时间', '时间', 'cur_time'],
  ['当前天气', '天气', 'weather', 'current_weather'],
  ['天数', '第几天', 'day_count'],
  ['上轮场景时间', 'prev_scene_time'],
  ['经过的时间', 'elapsed_time'],
  ['是否色色', 'is_lewd'],
  ['聚焦镜头', 'focus_shot'],
  ['镜头计数', 'shot_counter'],
  ['姓名', '角色名', '人物名', 'name'],
  ['性别/年龄', '年龄', '性别', 'gender_age'],
  ['外貌特征', '外貌', 'appearance'],
  ['当前衣着/装扮', '穿着打扮', '当前衣着', '当前穿搭', '衣着详情', '衣着', 'current_outfit', 'outfit_text'],
  ['随身财物', 'belongings'],
  ['情感分量', 'emotional_weight'],
  ['重要程度', 'importance'],
  ['关联AM码', 'related_am_code'],
  ['事件类型', 'event_type'],
  ['影响判断', 'impact'],
  ['初夜记录', '初夜状态', 'virginity_status'],
  ['职业/境界', '身份', '身份背景', '职业', 'occupation_realm'],
  ['角色定位', '一句话介绍', '简介', '人物简介', 'role_positioning'],
  ['基础属性', '普通属性', 'base_attributes'],
  ['特有属性', 'special_attributes'],
  ['自身状态', '近况', '当前状态', '当前状态与动作', '状态', 'self_status', 'status_text'],
  ['当前情绪', '情绪', 'emotion'],
  ['下一步打算', '当前意图', '意图', 'next_plan'],
  ['资源数据', '资源', 'resource_data'],
  ['在场状态', '是否在场', 'presence_status'],
  ['对主角态度', '好感度', '态度', 'attitude_to_protagonist'],
  ['物品名称', '物品名', 'item_name'],
  ['数量', 'quantity'],
  ['描述', '物品描述', '效果', 'description'],
  ['类型', '物品类型', '任务类型', 'item_type', 'quest_type'],
  ['品质', '稀有度', 'quality'],
  ['物品归属', '归属', 'owner'],
  ['装备状态', 'equipment_status'],
  ['名称', '任务名称', '任务名', 'quest_name'],
  ['优先级', 'priority_level'],
  ['目标', '任务目标', 'target_desc'],
  ['进度(%)', '进度', 'progress_text'],
  ['状态标签', '任务状态', '完成情况', 'status_tag', 'completion_status'],
  ['来源', '任务来源', 'source_text'],
  ['奖励', '任务奖励', 'reward_text'],
  ['任务描述', 'quest_desc'],
  ['时间跨度', 'time_span'],
  ['地点', 'location'],
  ['纪要', '剧情纪要', 'chronicle_text'],
  ['概览', '摘要', 'summary'],
  ['重要对话', 'key_dialogue', 'important_words'],
  ['编码索引', '编码', 'code_index'],
  ['展示文本', '选项文本', 'display_text'],
  ['骰子命令', '检定命令', 'dice_command'],
  ['目前经历', '过往经历', 'current_experience', 'past_experience'],
  ['标题', '备忘标题', 'title', 'memo_title'],
  ['分类', '类型', '备忘类型', 'category', 'memo_type'],
  ['归档状态', '当前状态', 'archive_status', 'current_status'],
  ['记录日期', '记录时间', '发生时间', 'record_date', 'start_time'],
  ['记录内容', '详细内容', '日记内容', 'content', 'detail_desc'],
  ['涉及对象', '相关角色', '写作角色', 'involved_objects', 'related_character'],
  ['关键词', 'keywords'],
  ['约定时间', 'appointed_time'],
  ['后续结果', 'result_note'],
];

const _tableAliasIndex = new Map<string, readonly string[]>();
for (const group of SHUJUKU_TABLE_ALIAS_GROUPS) {
  for (const name of group) _tableAliasIndex.set(name.toLowerCase(), group);
}

const _colAliasIndex = new Map<string, readonly string[]>();
for (const group of SHUJUKU_COLUMN_ALIAS_GROUPS) {
  for (const name of group) _colAliasIndex.set(name.toLowerCase(), group);
}

export function getTableAliases(name: string): readonly string[] {
  const key = String(name || '').trim().toLowerCase();
  return _tableAliasIndex.get(key) || (name ? [name] : []);
}

export function getColumnAliases(colName: string): readonly string[] {
  const key = String(colName || '').trim().toLowerCase();
  return _colAliasIndex.get(key) || (colName ? [colName] : []);
}

/** 从数据库快照（Record<sheetId, sheetObj>）按表名/别名/uid/物理表名解析目标表。 */
export function resolveSheetByLogicalName(
  sheets: Record<string, any> | null | undefined,
  logicalName: string,
): { sheetId: string; sheet: any } | null {
  if (!sheets || typeof sheets !== 'object' || !logicalName) return null;
  const target = String(logicalName).trim();
  if (!target) return null;

  // 1. 直接 sheetId 命中
  if (sheets[target] && typeof sheets[target] === 'object') {
    return { sheetId: target, sheet: sheets[target] };
  }

  const candidates = new Set(getTableAliases(target).map(s => s.toLowerCase()));
  candidates.add(target.toLowerCase());

  // 2. 精确 sheet.name 命中优先
  for (const [sheetId, sheet] of Object.entries(sheets)) {
    if (!sheet || typeof sheet !== 'object' || sheetId === 'mate') continue;
    if (String(sheet.name || '').trim() === target) return { sheetId, sheet };
  }

  // 3. 别名 / sourceData.tableAliases / DDL 物理表名命中
  for (const [sheetId, sheet] of Object.entries(sheets)) {
    if (!sheet || typeof sheet !== 'object' || sheetId === 'mate') continue;
    const sName = String(sheet.name || '').trim().toLowerCase();
    if (candidates.has(sName) || candidates.has(sheetId.toLowerCase())) {
      return { sheetId, sheet };
    }
    const declaredAliases: unknown = sheet.sourceData?.tableAliases || sheet.tableAliases;
    if (Array.isArray(declaredAliases)) {
      for (const a of declaredAliases) {
        if (typeof a === 'string' && candidates.has(a.trim().toLowerCase())) {
          return { sheetId, sheet };
        }
      }
    }
    const parsed = parseSheetDdl(sheet.sourceData?.ddl || sheet.ddl);
    if (parsed && candidates.has(parsed.tableName.toLowerCase())) {
      return { sheetId, sheet };
    }
  }

  return null;
}

/** 在表头数组 headers 中查找逻辑列索引（支持精确匹配、别名组匹配与 DDL 物理列反查）。 */
export function resolveColumnIndex(
  headers: readonly unknown[] | null | undefined,
  logicalCol: string,
  ddl?: string,
): number {
  if (!Array.isArray(headers) || !logicalCol) return -1;
  const target = String(logicalCol).trim();
  const normHeaders = headers.map(h => String(h ?? '').trim());

  // 1. 精确匹配
  const exact = normHeaders.indexOf(target);
  if (exact >= 0) return exact;

  // 2. 别名组匹配
  const aliases = new Set(getColumnAliases(target).map(s => s.toLowerCase()));
  aliases.add(target.toLowerCase());
  for (let i = 0; i < normHeaders.length; i += 1) {
    if (aliases.has(normHeaders[i].toLowerCase())) return i;
  }

  // 3. DDL 物理列定位
  const parsed = parseSheetDdl(ddl);
  if (parsed) {
    for (let i = 0; i < parsed.columns.length; i += 1) {
      const col = parsed.columns[i];
      if (aliases.has(col.physical.toLowerCase()) || aliases.has(col.logical.toLowerCase())) {
        if (i < normHeaders.length) return i;
      }
    }
  }

  return -1;
}

/** O(N) 快速表格结构摘要，用于 300ms 回调短路（避免无变化时重复全量建索引与渲染）。 */
export function computeFastSheetsDigest(data: Record<string, any> | null | undefined): string {
  if (!data || typeof data !== 'object') return 'empty';
  const keys = Object.keys(data).filter(k => k !== 'mate').sort();
  if (!keys.length) return 'empty';
  const parts: string[] = [];
  for (const k of keys) {
    const content = data[k]?.content;
    if (!Array.isArray(content)) {
      parts.push(`${k}:0`);
      continue;
    }
    const rows = content.length;
    let lenSum = 0;
    let hash = 2166136261;
    for (let r = 0; r < rows; r += 1) {
      const row = content[r];
      if (!Array.isArray(row)) continue;
      for (let c = 0; c < row.length; c += 1) {
        const s = String(row[c] ?? '');
        lenSum += s.length;
        for (let i = 0; i < s.length; i += 1) {
          hash ^= s.charCodeAt(i);
          hash = Math.imul(hash, 16777619);
        }
      }
    }
    parts.push(`${k}:${rows}:${lenSum}:${(hash >>> 0).toString(36)}`);
  }
  return parts.join('|');
}

// ===== 单一代理回调注册（杜绝脚本重载/切卡重复注册导致回调倍增） =====

export interface ShujukuProxyHost {
  __ub_shujuku_update_proxy?: (data?: unknown) => void;
  __ub_shujuku_update_handler?: (data?: unknown) => void;
  __ub_shujuku_proxy_registered_api?: unknown;
}

/**
 * 向 AutoCardUpdaterAPI 注册唯一的稳定代理回调；重复调用仅原子替换内部 handler，
 * 不再向 shujuku 堆积重复监听器。
 */
export function registerSingleShujukuUpdateCallback(
  api: { registerTableUpdateCallback?: (cb: (data?: unknown) => void) => void } | null | undefined,
  handler: (data?: unknown) => void,
  host: ShujukuProxyHost = (typeof window !== 'undefined' ? (window as unknown as ShujukuProxyHost) : {}),
): boolean {
  host.__ub_shujuku_update_handler = handler;
  if (!api || typeof api.registerTableUpdateCallback !== 'function') return false;
  if (!host.__ub_shujuku_update_proxy) {
    host.__ub_shujuku_update_proxy = (data?: unknown) => {
      try {
        host.__ub_shujuku_update_handler?.(data);
      } catch (err) {
        console.warn('[shujuku-adapter] 更新回调异常:', err);
      }
    };
  }
  if (host.__ub_shujuku_proxy_registered_api !== api) {
    api.registerTableUpdateCallback(host.__ub_shujuku_update_proxy);
    host.__ub_shujuku_proxy_registered_api = api;
  }
  return true;
}
