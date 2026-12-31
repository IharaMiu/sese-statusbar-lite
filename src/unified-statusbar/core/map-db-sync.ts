// ===== 地图系统 ⇄ `世界地图点` + `地图元素表` 双向同步与 SQL 级联改名 =====
// 职责：
//   1. syncWorldMapPointsToMapTree()：零 API 把 `世界地图点` 路径自动建进地图树并挂摘要（避开已有 locationAliases）；
//   2. readDatabaseMapElementsForPath()：读取当前地点的 `地图元素表` 可交互物件与选项；
//   3. cascadeLocationChangeToDatabase()：地图重命名/移动/合并时级联修正 6 张数据库表地点列，
//      并对 `世界地图点.详细地点` UNIQUE 约束自动去重合并描述。

import {
  deleteContentRowSqlFirst,
  getCellByHeader,
  getSheetByName,
  invalidateCache,
  updateCell,
} from './data-manager';
import {
  addChildNode,
  deriveFullPathFromIndex,
  normalizeLocationPath,
  parseLocationHierarchy,
  readMapNode,
  readTreeIndex,
  writeMapNodeAndIndex,
  writeTreeIndex,
} from './map-tree-store';
import { getCurrentStoryChatKey, isStoryStorageReady } from './story-floor-store';
import { isRefillMode } from './refill-mode';
import { fnv1a36 } from './stable-hash';

export interface DbMapElement {
  name: string;
  type: string;
  location: string;
  description: string;
  status: string;
  options: string[];
}

export interface LocationPathChange {
  oldPath: string;
  newPath: string;
  mode?: 'rename' | 'merge' | 'move';
}

let _lastSyncKey = '';

function splitElementOptions(raw: string): string[] {
  return String(raw || '')
    .split(/[;；,，、\/|]+/)
    .map(s => s.trim())
    .filter(s => s && s !== '无');
}

function buildSourceFingerprint(): string {
  const wmp = getSheetByName('世界地图点');
  const elem = getSheetByName('地图元素表');
  const parts: string[] = [];
  if (wmp?.content) {
    for (let i = 1; i < wmp.content.length; i++) {
      parts.push(
        `${getCellByHeader('世界地图点', i, '详细地点') || ''}|${getCellByHeader('世界地图点', i, '环境描述') || ''}`,
      );
    }
  }
  if (elem?.content) {
    for (let i = 1; i < elem.content.length; i++) {
      parts.push(
        `${getCellByHeader('地图元素表', i, '所在地点') || ''}|${getCellByHeader('地图元素表', i, '元素名称') || ''}|${getCellByHeader('地图元素表', i, '状态') || ''}`,
      );
    }
  }
  return fnv1a36(parts.join('\n'));
}

/** 读取指定地点路径对应的 `地图元素表` 物件列表（精确匹配优先，末段短名回退）。 */
export function readDatabaseMapElementsForPath(locationPath: string): DbMapElement[] {
  const target = normalizeLocationPath(locationPath || '');
  if (!target) return [];
  const targetLeaf = parseLocationHierarchy(target).pop() || target;
  const sheet = getSheetByName('地图元素表');
  if (!sheet?.content || sheet.content.length <= 1) return [];

  const exact: DbMapElement[] = [];
  const byLeaf: DbMapElement[] = [];
  for (let i = 1; i < sheet.content.length; i++) {
    const name = String(getCellByHeader('地图元素表', i, '元素名称') || '').trim();
    if (!name) continue;
    const loc = normalizeLocationPath(String(getCellByHeader('地图元素表', i, '所在地点') || ''));
    if (!loc) continue;
    const item: DbMapElement = {
      name,
      type: String(getCellByHeader('地图元素表', i, '元素类型') || '').trim(),
      location: loc,
      description: String(getCellByHeader('地图元素表', i, '元素描述') || '').trim(),
      status: String(getCellByHeader('地图元素表', i, '状态') || '').trim(),
      options: splitElementOptions(String(getCellByHeader('地图元素表', i, '交互选项') || '')),
    };
    if (loc === target) exact.push(item);
    else if (loc === targetLeaf || (parseLocationHierarchy(loc).pop() || '') === targetLeaf) {
      byLeaf.push(item);
    }
  }
  return exact.length > 0 ? exact : byLeaf;
}

/** 零 API 将数据库 `世界地图点` 与 `地图元素表` 自动沉淀至地图树节点与探索描述（不覆盖已生成 SVG 节点）。 */
export async function syncWorldMapPointsToMapTree(force = false): Promise<boolean> {
  if (isRefillMode() || !isStoryStorageReady()) return false;
  const chatKey = getCurrentStoryChatKey();
  if (!chatKey) return false;
  const wmp = getSheetByName('世界地图点');
  if (!wmp?.content || wmp.content.length <= 1) return false;

  const fp = `${chatKey}|${buildSourceFingerprint()}`;
  if (!force && fp === _lastSyncKey) return false;
  _lastSyncKey = fp;

  const index = await readTreeIndex();
  let indexDirty = false;
  let updatedAny = false;

  const findChildByName = (parentId: string | null, name: string): string | null => {
    const list = parentId ? (index.nodes[parentId]?.childIds || []) : index.rootIds;
    for (const id of list) {
      if (index.nodes[id]?.name === name) return id;
    }
    return null;
  };

  for (let i = 1; i < wmp.content.length; i++) {
    const rawLoc = String(getCellByHeader('世界地图点', i, '详细地点') || '').trim();
    const normLoc = normalizeLocationPath(rawLoc);
    if (!normLoc) continue;
    const desc = String(getCellByHeader('世界地图点', i, '环境描述') || '').trim();

    // 避开已合并/重命名的旧路径别名，不重新建出重复节点
    let targetNodeId: string | null = index.locationAliases?.[normLoc]?.targetNodeId || null;
    if (targetNodeId && !index.nodes[targetNodeId]) targetNodeId = null;

    if (!targetNodeId) {
      const segs = parseLocationHierarchy(normLoc);
      if (segs.length === 0) continue;
      let parentId: string | null = null;
      for (const seg of segs) {
        let found = findChildByName(parentId, seg);
        if (!found) {
          found = addChildNode(index, parentId, seg);
          if (found) indexDirty = true;
        }
        parentId = found;
        if (!parentId) break;
      }
      targetNodeId = parentId;
    }

    if (!targetNodeId || !index.nodes[targetNodeId]) continue;
    const nodeMeta = index.nodes[targetNodeId];
    const elems = readDatabaseMapElementsForPath(normLoc);
    const elemNames = elems.map(e => e.name);

    if (nodeMeta.status === 'pending' && (desc || elemNames.length > 0)) {
      const existingNode = await readMapNode(targetNodeId);
      const nextNode = existingNode || {
        nodeId: targetNodeId,
        name: nodeMeta.name,
        fullPath: deriveFullPathFromIndex(index, targetNodeId),
        status: 'text-only' as const,
        structure: { mapSize: { width: 800, height: 600 }, rooms: [], doors: [], exits: [], characters: [] },
        explorationDesc: { summary: desc, items: elemNames, directions: '' },
        updatedAt: Date.now(),
        storyHash: '',
      };
      nextNode.status = 'text-only';
      nextNode.explorationDesc = {
        summary: nextNode.explorationDesc?.summary || desc,
        items: elemNames.length > 0 ? elemNames : (nextNode.explorationDesc?.items || []),
        directions: nextNode.explorationDesc?.directions || '',
      };
      nextNode.updatedAt = Date.now();
      nodeMeta.status = 'text-only';
      indexDirty = false;
      await writeMapNodeAndIndex(nextNode, index);
      updatedAny = true;
    }
  }

  if (indexDirty) {
    await writeTreeIndex(index);
    updatedAny = true;
  }
  return updatedAny;
}

/** 纯函数：按变更清单计算单条地点路径的新值（支持精确匹配与子路径前缀替换）。 */
export function rewriteLocationPathByChanges(
  rawPath: string,
  changes: ReadonlyArray<LocationPathChange>,
): string | null {
  const norm = normalizeLocationPath(rawPath || '');
  if (!norm || changes.length === 0) return null;
  for (const ch of changes) {
    const oldNorm = normalizeLocationPath(ch.oldPath);
    const newNorm = normalizeLocationPath(ch.newPath);
    if (!oldNorm || !newNorm || oldNorm === newNorm) continue;
    if (norm === oldNorm) return newNorm;
    if (norm.startsWith(oldNorm + '-')) return newNorm + norm.slice(oldNorm.length);
  }
  return null;
}

const CASCADE_LOCATION_TABLES: ReadonlyArray<{ table: string; col: string; unique?: boolean }> = [
  { table: '全局数据表', col: '当前详细地点' },
  { table: '世界地图点', col: '详细地点', unique: true },
  { table: '地图元素表', col: '所在地点' },
  { table: '主角信息表', col: '所在地点' },
  { table: '恋爱对象表', col: '所在地点' },
  { table: '重要角色表', col: '所在地点' },
];

/**
 * 地图重命名 / 移动 / 合并后，级联修正 6 张数据库表的地点路径。
 * 对 `世界地图点.详细地点` UNIQUE 约束自动处理冲突：若目标路径已存在则合并空缺描述并删除冗余旧行。
 */
export async function cascadeLocationChangeToDatabase(
  changes: ReadonlyArray<LocationPathChange>,
): Promise<{ updatedCells: number; deletedDuplicates: number }> {
  const valid = changes
    .map(ch => ({
      oldPath: normalizeLocationPath(ch.oldPath),
      newPath: normalizeLocationPath(ch.newPath),
      mode: ch.mode,
    }))
    .filter(ch => ch.oldPath && ch.newPath && ch.oldPath !== ch.newPath);
  if (valid.length === 0) return { updatedCells: 0, deletedDuplicates: 0 };

  let updatedCells = 0;
  let deletedDuplicates = 0;

  for (const spec of CASCADE_LOCATION_TABLES) {
    const sheet = getSheetByName(spec.table);
    if (!sheet?.content || sheet.content.length <= 1) continue;

    if (spec.unique) {
      // 倒序处理以便安全删除冲突行，同时建立现存路径 -> 行号映射
      const existingByPath = new Map<string, number>();
      for (let i = 1; i < sheet.content.length; i++) {
        const p = normalizeLocationPath(String(getCellByHeader(spec.table, i, spec.col) || ''));
        if (p) existingByPath.set(p, i);
      }
      const rowsToDelete: number[] = [];
      for (let i = 1; i < sheet.content.length; i++) {
        const raw = String(getCellByHeader(spec.table, i, spec.col) || '');
        const next = rewriteLocationPathByChanges(raw, valid);
        if (!next) continue;
        const dupRow = existingByPath.get(next);
        if (dupRow !== undefined && dupRow !== i) {
          // 目标路径已存在：如果保留行环境描述为空，把旧行描述补过去
          const keepDesc = String(getCellByHeader(spec.table, dupRow, '环境描述') || '').trim();
          const oldDesc = String(getCellByHeader(spec.table, i, '环境描述') || '').trim();
          if (!keepDesc && oldDesc) {
            await updateCell(spec.table, dupRow, '环境描述', oldDesc);
            updatedCells += 1;
          }
          rowsToDelete.push(i);
        } else {
          await updateCell(spec.table, i, spec.col, next);
          existingByPath.set(next, i);
          updatedCells += 1;
        }
      }
      for (const rowIdx of rowsToDelete.sort((a, b) => b - a)) {
        if (await deleteContentRowSqlFirst(spec.table, rowIdx)) {
          deletedDuplicates += 1;
        }
      }
    } else {
      for (let i = 1; i < sheet.content.length; i++) {
        const raw = String(getCellByHeader(spec.table, i, spec.col) || '');
        const next = rewriteLocationPathByChanges(raw, valid);
        if (!next) continue;
        await updateCell(spec.table, i, spec.col, next);
        updatedCells += 1;
      }
    }
  }

  if (updatedCells > 0 || deletedDuplicates > 0) {
    invalidateCache();
    _lastSyncKey = '';
  }
  return { updatedCells, deletedDuplicates };
}
