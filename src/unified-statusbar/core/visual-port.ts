// ===== 视觉档案端口（依赖倒置：core 不反向导入 src/visual/） =====
// 使用 globalThis[Symbol.for(...)] 存放实现，确保测试中独立 esbuild 打包的模块也能共享同一注册表。

export interface VisualPortraitContextOptions {
  omitAppearance?: boolean;
  omitClothing?: boolean;
  omitScene?: boolean;
}

export interface VisualPortraitProvider {
  getPortraitContext(actorKey: string, name: string, options?: VisualPortraitContextOptions): string;
  ownsClothing(actorKey: string): boolean;
}

const VISUAL_PORT_KEY = Symbol.for('ub.visual.portraitProvider');

function getSlot(): { provider: VisualPortraitProvider | null } {
  const g = globalThis as Record<symbol, { provider: VisualPortraitProvider | null } | undefined>;
  if (!g[VISUAL_PORT_KEY]) {
    g[VISUAL_PORT_KEY] = { provider: null };
  }
  return g[VISUAL_PORT_KEY]!;
}

export function registerVisualPortraitProvider(provider: VisualPortraitProvider | null): void {
  getSlot().provider = provider;
}

export function getVisualPortraitContext(
  actorKey: string,
  name: string,
  options: VisualPortraitContextOptions = {},
): string {
  const provider = getSlot().provider;
  return provider ? provider.getPortraitContext(actorKey, name, options) : '';
}

export function doesVisualOwnClothing(actorKey: string): boolean {
  const provider = getSlot().provider;
  return provider ? provider.ownsClothing(actorKey) : false;
}
