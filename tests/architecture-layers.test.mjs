import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../src/', import.meta.url));

function walk(dir) {
  const res = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) res.push(...walk(p));
    else if (/\.(ts|tsx|js|mjs)$/.test(e.name)) res.push(p);
  }
  return res;
}

function rel(p) {
  return path.relative(root, p).replace(/\\/g, '/');
}

function resolveImport(fromFile, spec) {
  if (!spec.startsWith('.')) return null;
  const base = path.resolve(path.dirname(fromFile), spec);
  const candidates = [
    base,
    base + '.ts',
    base + '.js',
    base + '.mjs',
    base + '.json',
    path.join(base, 'index.ts'),
    path.join(base, 'index.js'),
  ];
  for (const c of candidates) {
    if (fs.existsSync(c) && fs.statSync(c).isFile()) return rel(c);
  }
  return null;
}

/**
 * 提取单个源文件的运行时相对依赖（跳过 `import type`、`export type` 以及所有具名项均为 `type` 的导入）。
 */
function extractRuntimeDeps(filePath) {
  const raw = fs.readFileSync(filePath, 'utf8');
  // 去掉单行与块注释，避免注释里的示例 import 误报
  const text = raw.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/.*$/gm, '$1');
  const deps = new Set();

  // 1. 静态 import/export ... from '...'
  const staticRe = /(?:^|\n)\s*(import|export)\s+(type\s+)?([\s\S]*?)\s+from\s+['"]([^'"]+)['"]/g;
  let m;
  while ((m = staticRe.exec(text)) !== null) {
    const isTypeStmt = Boolean(m[2]);
    const clause = m[3].trim();
    const spec = m[4];
    if (isTypeStmt) continue;
    // 处理 `import { type A, type B } from '...'`（不含 default / namespace）
    if (clause.startsWith('{') && clause.endsWith('}')) {
      const inner = clause.slice(1, -1).split(',').map(s => s.trim()).filter(Boolean);
      if (inner.length > 0 && inner.every(s => s.startsWith('type '))) continue;
    }
    const target = resolveImport(filePath, spec);
    if (target) deps.add(target);
  }

  // 2. 动态 import('...')
  const dynRe = /import\(\s*['"]([^'"]+)['"]\s*\)/g;
  while ((m = dynRe.exec(text)) !== null) {
    const target = resolveImport(filePath, m[1]);
    if (target) deps.add(target);
  }

  // 3. 副作用导入 import '...'
  const sideEffectRe = /(?:^|\n)\s*import\s+['"]([^'"]+)['"]/g;
  while ((m = sideEffectRe.exec(text)) !== null) {
    const target = resolveImport(filePath, m[1]);
    if (target) deps.add(target);
  }

  return [...deps];
}

function layerOf(r) {
  const parts = r.split('/');
  if (parts[0] === 'unified-statusbar') {
    if (parts.length === 2) return 'us-root';
    return 'us/' + parts[1];
  }
  return parts[0];
}

function buildGraph() {
  const files = walk(root);
  const graph = new Map();
  for (const f of files) {
    graph.set(rel(f), extractRuntimeDeps(f));
  }
  return graph;
}

function findSccs(graph) {
  let idx = 0;
  const stack = [];
  const onStack = new Set();
  const indices = new Map();
  const lowlink = new Map();
  const sccs = [];

  function strongconnect(v) {
    indices.set(v, idx);
    lowlink.set(v, idx);
    idx++;
    stack.push(v);
    onStack.add(v);
    for (const w of graph.get(v) || []) {
      if (!graph.has(w)) continue;
      if (!indices.has(w)) {
        strongconnect(w);
        lowlink.set(v, Math.min(lowlink.get(v), lowlink.get(w)));
      } else if (onStack.has(w)) {
        lowlink.set(v, Math.min(lowlink.get(v), indices.get(w)));
      }
    }
    if (lowlink.get(v) === indices.get(v)) {
      const comp = [];
      let w;
      do {
        w = stack.pop();
        onStack.delete(w);
        comp.push(w);
      } while (w !== v);
      if (comp.length > 1) sccs.push(comp);
    }
  }

  for (const v of graph.keys()) {
    if (!indices.has(v)) strongconnect(v);
  }
  return sccs;
}

test('src/ 运行时依赖图为严格 DAG（零循环依赖）', () => {
  const graph = buildGraph();
  const sccs = findSccs(graph);
  assert.deepEqual(
    sccs,
    [],
    `发现 ${sccs.length} 组循环依赖:\n` + sccs.map((c, i) => `  #${i + 1}: ${c.join(' <-> ')}`).join('\n'),
  );
});

test('src/ 分层边界严格单向（禁止下层运行时导入上层）', () => {
  const graph = buildGraph();
  const violations = [];
  const forbidden = {
    'us/styles': new Set(['us/core', 'us/renderers', 'us/panels', 'us/chrome', 'visual', 'us-root']),
    'us/core': new Set(['us/renderers', 'us/panels', 'us/chrome', 'visual', 'us-root']),
    'us/renderers': new Set(['us/panels', 'us/chrome', 'us-root']),
    'visual': new Set(['us/renderers', 'us/panels', 'us/chrome', 'us-root']),
  };

  for (const [u, vs] of graph) {
    const lu = layerOf(u);
    const badTargets = forbidden[lu];
    if (!badTargets) continue;
    for (const v of vs) {
      const lv = layerOf(v);
      if (badTargets.has(lv)) {
        violations.push(`${u} (${lu}) -> ${v} (${lv})`);
      }
    }
  }

  assert.deepEqual(
    violations,
    [],
    `发现 ${violations.length} 条逆向跨层依赖:\n` + violations.map(v => `  - ${v}`).join('\n'),
  );
});

function extractAllDeps(filePath) {
  const raw = fs.readFileSync(filePath, 'utf8');
  const text = raw.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/.*$/gm, '$1');
  const deps = new Set();
  const staticRe = /(?:^|\n)\s*(?:import|export)\s+(?:type\s+)?(?:[\s\S]*?\s+from\s+)?['"]([^'"]+)['"]/g;
  let m;
  while ((m = staticRe.exec(text)) !== null) {
    const target = resolveImport(filePath, m[1]);
    if (target) deps.add(target);
  }
  const dynRe = /import\(\s*['"]([^'"]+)['"]\s*\)/g;
  while ((m = dynRe.exec(text)) !== null) {
    const target = resolveImport(filePath, m[1]);
    if (target) deps.add(target);
  }
  return [...deps];
}

test('src/ 生产入口可达性完整（零无用孤岛源文件）', () => {
  const entries = [
    'unified-statusbar/index.ts',
    'unified-statusbar/styles/ancient.ts',
    'unified-statusbar/styles/flirtatious.ts',
    'unified-statusbar/styles/minimal.ts',
    'unified-statusbar/styles/sweet.ts',
    'unified-statusbar/styles/xianxia.ts',
    'unified-statusbar/styles/bridge.ts',
    'unified-statusbar/styles/ios.ts',
  ];
  const reachable = new Set();
  const queue = [...entries];
  while (queue.length > 0) {
    const cur = queue.shift();
    if (reachable.has(cur)) continue;
    const full = path.join(root, cur);
    if (!fs.existsSync(full) || !/\.(ts|tsx|js|mjs)$/.test(cur)) continue;
    reachable.add(cur);
    for (const nxt of extractAllDeps(full)) {
      if (!reachable.has(nxt) && /\.(ts|tsx|js|mjs)$/.test(nxt)) queue.push(nxt);
    }
  }
  const orphans = walk(root)
    .map(rel)
    .filter(f => /\.(ts|tsx|js|mjs)$/.test(f) && !reachable.has(f));
  assert.deepEqual(
    orphans,
    [],
    `发现 ${orphans.length} 个从生产入口不可达的孤岛源文件:\n` + orphans.map(o => `  - ${o}`).join('\n'),
  );
});
