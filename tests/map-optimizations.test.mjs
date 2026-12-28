import assert from 'node:assert/strict';
import test from 'node:test';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

test('AI map organize uses map retry scope and accurate API allocation label', () => {
  const organizeSrc = fs.readFileSync(
    path.join(rootDir, 'src/unified-statusbar/core/map-organize.ts'),
    'utf8',
  );
  assert.match(organizeSrc, /withTextAiRetry\(\s*'map'/);
  assert.doesNotMatch(organizeSrc, /withTextAiRetry\(\s*'assistant'/);
  assert.match(organizeSrc, /父缀去重/);
  assert.match(organizeSrc, /同地异名/);

  const panelSrc = fs.readFileSync(
    path.join(rootDir, 'src/unified-statusbar/renderers/map-organize-panel.ts'),
    'utf8',
  );
  assert.match(panelSrc, /export function resolveMapApiPresetLabel/);
  assert.match(panelSrc, /config\.apiMode === 'custom'/);
  assert.match(panelSrc, /config\.apiMode === 'per-feature'/);
  assert.match(panelSrc, /config\.mapApiPresetId/);
  assert.doesNotMatch(panelSrc, /assistantApiPresetId/);
});

test('tavern theme defines dark SmartTheme-compatible map variables', () => {
  const mapBaseSrc = fs.readFileSync(
    path.join(rootDir, 'src/unified-statusbar/styles/map-base.ts'),
    'utf8',
  );
  const tavernBlockMatch = mapBaseSrc.match(/tavern:\s*\{([\s\S]*?)\n\s*\},/);
  assert.ok(tavernBlockMatch, 'MAP_THEME_VARS.tavern should be defined');
  const tavernBlock = tavernBlockMatch[1];
  assert.match(tavernBlock, /--map-bg/);
  assert.match(tavernBlock, /SmartTheme/);
  assert.doesNotMatch(tavernBlock, /#faf0dc/i);
});

test('map panel uses tt-blob safe image assignment helper', () => {
  const panelSrc = fs.readFileSync(
    path.join(rootDir, 'src/unified-statusbar/renderers/map-panel.ts'),
    'utf8',
  );
  assert.match(panelSrc, /function applyMapSceneImgSrc/);
  assert.match(panelSrc, /data-tt-blob-src/);
  assert.match(panelSrc, /hydrateTtBlobImageElement/);
});

test('map system integrates V4.1 location table context and dual-source characters', () => {
  const mapSysSrc = fs.readFileSync(
    path.join(rootDir, 'src/unified-statusbar/core/map-system.ts'),
    'utf8',
  );
  assert.match(mapSysSrc, /export function gatherLocationTableContext/);
  assert.match(mapSysSrc, /getSheetByName\('地点表'\)/);
  assert.match(mapSysSrc, /buildCombinedLocationLibraryText/);
  assert.match(mapSysSrc, /getSheetByName\('重要角色表'\)/);
  assert.match(mapSysSrc, /normalizeLocationSeparators/);
});

test('map renderer spreads overlapping character positions', () => {
  const rendererSrc = fs.readFileSync(
    path.join(rootDir, 'src/unified-statusbar/core/map-renderer.ts'),
    'utf8',
  );
  assert.match(rendererSrc, /function spreadOverlappingPositions/);
  assert.match(rendererSrc, /return spreadOverlappingPositions\(positions, mapSize\)/);
});

test('map worldbook inject projects explored overview when legacy misc sheet is absent', () => {
  const wbSrc = fs.readFileSync(
    path.join(rootDir, 'src/unified-statusbar/core/map-worldbook-inject.ts'),
    'utf8',
  );
  assert.match(wbSrc, /UBS-地图-已探索地点概览/);
  assert.match(wbSrc, /hasLegacyMiscSheet/);
  assert.match(wbSrc, /type: 'constant'/);
});

test('map prompts include multi-genre auto style, safe margin, shared-wall doors, and lighting continuity', () => {
  const promptsSrc = fs.readFileSync(
    path.join(rootDir, 'src/unified-statusbar/core/map-prompts.ts'),
    'utf8',
  );
  assert.match(promptsSrc, /自动适配题材/);
  assert.match(promptsSrc, /24px/);
  assert.match(promptsSrc, /公共贴合墙边/);
  assert.match(promptsSrc, /≥ 36px/);
  assert.match(promptsSrc, /<foreignObject>/);

  const sceneSrc = fs.readFileSync(
    path.join(rootDir, 'src/unified-statusbar/core/map-scene-prompts.ts'),
    'utf8',
  );
  assert.match(sceneSrc, /lighting_atmosphere 与 prompt 必须优先忠实还原该光影色温/);
});
