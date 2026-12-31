// ===== 数据库物理名对照（**只服务真数据库后端**） =====
//
// 台账接管（瑟瑟台账为表格后端）时，表/列一律用**中文名**：台账原生认中文，
// 本表完全不参与（名字直接用调用方给的中文原名）。只有真数据库插件在场
// （台账未接管，它的 raw SQL 只认 DDL 物理名）时，才用本表把中文名翻成物理名。
// 判定与 data-manager.getAutoCardAPI 同一出口：getLedgerCanonical() 非空 = 台账后端。
//
// 本表同时是「哪些表支持写回队列」的白名单（高频交互表入队，其余表回落原 API 路径）。
// 物理名以数据库插件实际物理表为准（zhujuexinxibiao/ero_power 等，
// 与 gacha/shop/skill 各模块既有硬编码一致——本表只是把既有事实收敛到一处）。

import { getColumnAliases, parseSheetDdl, resolveSheetByLogicalName } from './shujuku-adapter';

export interface DbSchemaTable {
  /** 物理表名（真数据库后端 SQL 用） */
  physical: string;
  /** 中文逻辑列名 → 物理列名（真数据库后端 SQL 用） */
  columns: Record<string, string>;
}

export const DB_SCHEMA_MAP: Record<string, DbSchemaTable> = {
  '全局数据表': {
    physical: 'global_state',
    columns: {
      '全局状态': 'story_state',
      '当前详细地点': 'current_location',
      '当前次要地区': 'current_minor_region',
      '当前主要地区': 'current_major_region',
      '上轮场景时间': 'prev_scene_time',
      '经过的时间': 'elapsed_time',
      '当前时间': 'cur_time',
      '天数': 'day_count',
      '是否色色': 'is_lewd',
      '聚焦镜头': 'focus_shot',
      '镜头计数': 'shot_counter',
      '当前天气': 'weather',
    },
  },
  '世界地图点': {
    physical: 'world_map_points',
    columns: {
      '详细地点': 'location_name',
      '次要地区': 'minor_region',
      '主要地区': 'major_region',
      '地点类型': 'location_type',
      '环境描述': 'environment_desc',
      '重要度': 'importance',
      '解锁阶段': 'unlock_stage',
    },
  },
  '地图元素表': {
    physical: 'map_elements',
    columns: {
      '元素名称': 'element_name',
      '元素类型': 'element_type',
      '所在地点': 'location_name',
      '元素描述': 'element_desc',
      '状态': 'status_text',
      '交互选项': 'interact_options',
    },
  },
  '主角信息表': {
    physical: 'protagonist_info',
    columns: {
      '瑟瑟能量': 'ero_power',
      '所在地点': 'location_name',
      '当前穿搭': 'current_outfit',
    },
  },
  '私密监测表': {
    physical: 'intimate_monitor',
    columns: {
      '姓名': 'name',
      '受孕体质': 'fertility_trait',
      '生理与孕程校准': 'phys_state_sync',
      '淫纹状态': 'tattoo_state',
      '子宫与用药状态': 'phys_modifiers',
      '防线与先天特质': 'innate_defense',
      '开发基线与历史铭牌': 'baseline_profile',
      '事件序号': 'event_seq',
      '最近事件时间': 'event_time',
      '本轮互动对象': 'round_partners',
      '唇口次数': 'stim_m',
      '胸部次数': 'stim_b',
      '阴蒂次数': 'stim_c',
      '阴道次数': 'stim_v',
      '后庭次数': 'stim_a',
      '宫口次数': 'stim_womb',
      '本轮绝顶明细': 'zone_orgasms',
      '本轮内射明细': 'creampie_log',
      '其他体液与宫腔排出': 'fluid_and_drain',
      '本轮突破与情景': 'round_milestones',
    },
  },
  '物品表': {
    physical: 'inventory',
    columns: {
      '物品名称': 'item_name',
      '类型': 'item_type',
      '数量': 'quantity',
      '情感分量': 'emotional_weight',
      '品质': 'quality',
      '描述': 'description',
    },
  },
  '主角技能表': {
    physical: 'protagonist_skills',
    columns: {
      '技能名称': 'skill_name',
      '技能类别': 'skill_category',
      '技能经验值': 'proficiency',
      '技能描述': 'skill_description',
    },
  },
  '才艺技能表': {
    physical: 'protagonist_skills',
    columns: {
      '名称': 'skill_name',
      '分类': 'skill_category',
      '熟练度': 'proficiency',
      '说明': 'skill_description',
    },
  },
  '任务表': {
    physical: 'quests',
    columns: {
      '名称': 'quest_name',
      '类型': 'quest_type',
      '优先级': 'priority_level',
      '目标': 'target_desc',
      '进度(%)': 'progress_text',
      '状态标签': 'status_tag',
      '来源': 'source_text',
      '奖励': 'reward_text',
      '任务描述': 'quest_desc',
    },
  },
  '瑟瑟任务表': {
    physical: 'quests',
    columns: {
      '任务名称': 'quest_name',
      '任务描述': 'quest_desc',
      '任务目标': 'target_desc',
      '完成情况': 'status_tag',
    },
  },
  '备忘录': {
    physical: 'memo',
    columns: {
      '备忘标题': 'memo_title',
      '类型': 'memo_type',
      '相关角色': 'related_character',
      '详细内容': 'detail_desc',
      '当前状态': 'current_status',
      '记录时间': 'record_time',
      '约定时间': 'appointed_time',
      '重要程度': 'importance',
      '后续结果': 'result_note',
    },
  },
  '纪要表': {
    physical: 'chronicle',
    columns: {
      '编码索引': 'code_index',
      '时间跨度': 'time_span',
      '概览': 'summary',
      '纪要': 'chronicle_text',
      '重要对话': 'key_dialogue',
    },
  },
  '杂表': {
    physical: 'zabiao',
    columns: {
      '名称': 'misc_name',
      '描述': 'misc_description',
    },
  },
  '恋爱对象表': {
    physical: 'romance_targets',
    columns: {
      '姓名': 'name',
      '性别': 'gender',
      '生日': 'birthday',
      '一句话介绍': 'brief_intro',
      '外貌特征': 'appearance',
      '穿着打扮': 'outfit_text',
      '语言风格和口癖': 'speech_style',
      '对主角态度': 'attitude_to_protagonist',
      '所在地点': 'location_name',
      '在场状态': 'presence_status',
    },
  },
  '在场角色表': {
    physical: 'present_characters',
    columns: {
      '姓名': 'name',
      '当前状态': 'status_text',
      '内心想法': 'inner_thought',
      '下一步打算': 'next_plan',
      '当前穿搭': 'current_outfit',
      '上装': 'outfit_top',
      '下装': 'outfit_bottom',
      '内衣/内裤': 'outfit_underwear',
      '袜子': 'outfit_socks',
      '鞋子': 'outfit_shoes',
      '饰品': 'outfit_accessory',
      '情绪': 'emotion',
      '胸部': 'chest_state',
      '下体': 'genital_state',
      '口穴': 'mouth_state',
      '菊穴': 'anal_state',
      '其他部位': 'other_body_state',
    },
  },
  '恋爱日记表': {
    physical: 'romance_diary',
    columns: {
      '写作角色': 'writer',
      '关联角色': 'related_char',
      '关联AM码': 'related_am_code',
      '日记内容': 'summary',
      '发生时间': 'time',
      '事件类型': 'event_type',
      '影响判断': 'impact',
    },
  },
  '重要角色表': {
    physical: 'important_non_romance',
    columns: {
      '姓名': 'name',
      '性别': 'gender',
      '生日': 'birthday',
      '一句话介绍': 'brief_intro',
      '外貌特征': 'appearance',
      '穿着打扮': 'outfit_text',
      '语言风格和口癖': 'speech_style',
      '对主角态度': 'attitude_to_protagonist',
      '所在地点': 'location_name',
      '在场状态': 'presence_status',
    },
  },
};

/**
 * 写回队列白名单（高频交互表）：只有这些表的写入走队列（overlay + 合并落盘），
 * 其余表回落原 API 路径。**与 DB_SCHEMA_MAP 的键不同**——后者只负责名字对照，
 * 会随各站点需要增补（纪要表/杂表/人物两表等低频表也在其中，但它们不入队列）。
 */
const QUEUE_TABLES: ReadonlySet<string> = new Set([
  '全局数据表', '世界地图点', '地图元素表',
  '主角信息表', '物品表', '主角技能表', '才艺技能表',
  '任务表', '瑟瑟任务表', '备忘录', '纪要表', '恋爱日记表',
  '恋爱对象表', '重要角色表', '在场角色表',
]);

/** 该逻辑表是否支持写回队列（白名单口径，历史不变）。 */
export function hasDbSchemaMapping(tableName: string): boolean {
  return QUEUE_TABLES.has(tableName);
}

/** 当前表格后端是否为台账（台账接管：表/列恒中文名，不需要任何翻译）。 */
function isLedgerBackend(): boolean {
  return false;
}

/**
 * SQL 用的表名：优先从实时数据库表的 `sourceData.ddl` 动态解析物理表名，
 * 确保 V4.1 英文表名与旧 V3.3.4 拼音表名均零报错；解析不到时回退静态映射。
 */
export function sqlTableName(tableName: string): string {
  if (isLedgerBackend()) return tableName;
  const dynamic = resolveDynamicDdl(tableName);
  if (dynamic?.tableName) return dynamic.tableName;
  return DB_SCHEMA_MAP[tableName]?.physical || tableName;
}

/**
 * SQL 用的列名：优先从实时 `sourceData.ddl` 动态反查英文物理列名，
 * 解析不到时回退静态映射。
 */
export function sqlColumnName(tableName: string, column: string): string | null {
  if (isLedgerBackend()) return column;
  const dynamic = resolveDynamicDdl(tableName);
  if (dynamic) {
    if (dynamic.logicalToPhysical[column]) return dynamic.logicalToPhysical[column];
    for (const alias of getColumnAliases(column)) {
      if (dynamic.logicalToPhysical[alias]) return dynamic.logicalToPhysical[alias];
    }
  }
  return DB_SCHEMA_MAP[tableName]?.columns[column] ?? null;
}

function resolveDynamicDdl(tableName: string): ReturnType<typeof parseSheetDdl> {
  try {
    const host: any = (typeof window !== 'undefined' ? ((window as any).parent?.AutoCardUpdaterAPI || (window as any).AutoCardUpdaterAPI) : null);
    const raw = host && typeof host.exportTableAsJson === 'function' ? host.exportTableAsJson() : null;
    if (!raw || typeof raw !== 'object') return null;
    const hit = resolveSheetByLogicalName(raw, tableName);
    const ddl = hit?.sheet?.sourceData?.ddl || hit?.sheet?.ddl;
    return parseSheetDdl(ddl);
  } catch {
    return null;
  }
}

/**
 * 读 API 返回行键归一到请求的列名：真数据库后端的 queryTableRows 回物理列名
 * （SELECT 列表顺序＝请求顺序），台账后端本就回请求名。按位置改键即可让调用方
 * 「请求什么读什么」，与后端无关。
 */
export function normalizeRowKeys(
  rows: Record<string, unknown>[],
  columns: string[],
): Record<string, unknown>[] {
  if (columns.length === 0) return rows;
  if (rows.every((row) => columns.every((c) => row && c in row))) return rows;
  return rows.map((row) => {
    const keys = Object.keys(row || {});
    if (keys.length !== columns.length) return row;
    const out: Record<string, unknown> = {};
    columns.forEach((c, i) => { out[c] = (row as any)[keys[i]]; });
    return out;
  });
}
