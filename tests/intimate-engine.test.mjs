import test from 'node:test';
import assert from 'node:assert/strict';
import { build } from 'esbuild';

async function loadTs(entry) {
  const res = await build({
    entryPoints: [entry],
    bundle: true,
    write: false,
    format: 'esm',
    platform: 'node',
    logLevel: 'silent',
  });
  return import('data:text/javascript;base64,' + Buffer.from(res.outputFiles[0].text).toString('base64'));
}

const gestation = await loadTs('src/unified-statusbar/core/intimate-engine/gestation.ts');
const era = await loadTs('src/unified-statusbar/core/intimate-engine/era-dev.ts');
const parser = await loadTs('src/unified-statusbar/core/intimate-engine/event-parser.ts');
const runtime = await loadTs('src/unified-statusbar/core/intimate-engine/runtime.ts');
const wombArt = await loadTs('src/unified-statusbar/core/intimate-engine/womb-art.ts');

test('路线 B 事件解析器正确提取内射、多男方来源、亲密动作、合意、初体验与淫纹', () => {
  const parsed = parser.parseMonitorEventsText(
    '内射=是×2 浓厚 来源:黄毛×2; 亲密=接吻×2,胸抚,阴道×1,子宫高潮×1; 情景=合意; 合意=无套,林某:精饮; 初体验=初夜：林某·月夜初尝; 淫纹=开花 等级=2; 体质=易孕; 关系=恋慕'
  );
  assert.equal(parsed.creampies.length, 1);
  assert.equal(parsed.creampies[0].source, '黄毛');
  assert.equal(parsed.creampies[0].count, 2);
  assert.equal(parsed.creampies[0].thick, true);
  assert.ok(parsed.actions.some(a => a.action === '阴道' && a.count === 1));
  assert.ok(parsed.actions.some(a => a.action === '子宫高潮' && a.count === 1));
  assert.equal(parsed.consents.length, 2);
  assert.equal(parsed.consents[0].key, 'raw');
  assert.equal(parsed.consents[1].partner, '林某');
  assert.equal(parsed.consents[1].key, 'drink');
  assert.equal(parsed.firstTimes[0].slot, '初夜');
  assert.equal(parsed.tattooStyle, 'bloom');
  assert.equal(parsed.tattooLevel, 2);
  assert.equal(parsed.fertilityTrait, '易孕');
  assert.equal(parsed.relationShift, '恋慕');
});

test('5 日子宫精液池衰减曲线与多男方生物学父亲加权判定', () => {
  const f = gestation.createFemalePhysState('林溪', 10, { cycleAnchorOffset: 13 }); // 排卵期
  const r1 = gestation.recordCreampie(f, 10, { source: '主角', count: 1, amount: '常量' });
  const r2 = gestation.recordCreampie(f, 10, { source: '黄毛', count: 2, amount: '大量', thick: true });
  assert.ok(r1.addedMl > 0 && r2.addedMl > r1.addedMl);

  const s0 = gestation.summarizeWomb(f, 10);
  const s2 = gestation.summarizeWomb(f, 12);
  const s5 = gestation.summarizeWomb(f, 15);
  assert.equal(s0.bySource.length, 2);
  assert.ok(s2.totalVolumeMl < s0.totalVolumeMl && s2.totalVolumeMl > 0, '第 2 天应衰减但仍留存');
  assert.equal(s5.totalVolumeMl, 0, '第 5 天后应完全清除');

  // 确定性受孕 + 分娩结案
  const roll = gestation.rollFertilization(f, 10, 'erotic', () => 0.01);
  assert.equal(roll.conceived, true);
  assert.ok(roll.father === '主角' || roll.father === '黄毛');
  assert.ok(f.pregnancy);

  // 分级信息隔离：未知情时不应包含「妊娠中」
  f.pregnancy.awareness = 'unaware';
  assert.ok(!gestation.buildPhysPromptLine(f, 10).includes('妊娠中'));
  f.pregnancy.awareness = 'confirmed';
  assert.ok(gestation.buildPhysPromptLine(f, 10).includes('妊娠中'));

  gestation.resolvePregnancyOutcome(f, 290, '分娩');
  assert.equal(f.pregnancy, null);
  assert.equal(f.archive.length, 1);
});

test('era 五部位双轨开发、按对象隔离合意边界与肉体印记覆写提示', () => {
  const dev = era.createEraDevState('苏念');
  era.applyIntimacyActions(dev, [
    { action: '接吻', count: 3, partner: '主角' },
    { action: '阴道', count: 5, partner: '前任' },
    { action: '子宫高潮', count: 2, partner: '主角' },
    { action: '阴道', count: 2, partner: '主角' },
  ], 5, 'fast');

  assert.ok(dev.zones.V.level >= 1, 'V 部位应已升级');
  assert.ok(dev.wombDev.level >= 1, '宫口开发应已推进');
  assert.equal(dev.imprintPrevPartner, '前任');
  assert.equal(dev.imprintCurrentPartner, '主角');
  assert.ok(era.buildImprintStagePrompt(dev, 'era').includes('前任'));

  // 按对象隔离合意：给主角开无套不会影响其他对象
  era.ensurePartner(dev, '主角').consents.raw = true;
  assert.equal(era.ensurePartner(dev, '主角').consents.raw, true);
  assert.equal(era.ensurePartner(dev, '路人甲').consents.raw, false);

  const prompt = era.buildSixDimDevPrompt(dev, { style: 'standard', activePartner: '主角' });
  assert.ok(prompt.includes('无套'));
  assert.ok(prompt.includes('肉体印记'));
});

test('hashEventCell 对相同事件文本输出稳定指纹，对变化文本输出不同指纹', () => {
  const h1 = parser.hashEventCell('内射=是×1; 亲密=接吻');
  const h2 = parser.hashEventCell('内射=是×1; 亲密=接吻');
  const h3 = parser.hashEventCell('内射=是×2; 亲密=接吻');
  assert.equal(h1, h2);
  assert.notEqual(h1, h3);
});

test('evaluatePregnancyEligibilityFromText 仅允许明确女性或可怀孕角色准入，排除纯男性与空白', () => {
  assert.equal(runtime.evaluatePregnancyEligibilityFromText('女 / 18岁'), true);
  assert.equal(runtime.evaluatePregnancyEligibilityFromText('少女/17'), true);
  assert.equal(runtime.evaluatePregnancyEligibilityFromText('双性 / 20岁'), true);
  assert.equal(runtime.evaluatePregnancyEligibilityFromText('男 / 19岁', '特殊体质：可孕'), true);
  assert.equal(runtime.evaluatePregnancyEligibilityFromText('男 / 19岁'), false);
  assert.equal(runtime.evaluatePregnancyEligibilityFromText('少年/18'), false);
  assert.equal(runtime.evaluatePregnancyEligibilityFromText(''), false);
  assert.equal(runtime.evaluatePregnancyEligibilityFromText('未知/22'), false);
});

test('womb-art 在真实 FemalePhysState 上正常解析贴图键、精液池留存、淫纹与孕期描述', () => {
  const phys = gestation.createFemalePhysState('莉莉娅', 10, { cycleAnchorOffset: 13 });
  const dev = era.createEraDevState('莉莉娅');
  const bundle = { phys, dev };

  // 空腔状态
  const k0 = wombArt.resolveWombArtKeys(bundle, 10);
  const t0 = wombArt.buildWombStageTelemetry(bundle, 10);
  assert.equal(k0.bellyKey, 'belly_s0');
  assert.equal(k0.cutawayKey, 'manga_empty');
  assert.equal(k0.tattooKey, null);
  assert.equal(t0.lastSource, '暂无');
  assert.ok(t0.commentary.length > 0);

  // 注入精液 + 堕落淫纹
  gestation.recordCreampie(phys, 10, { source: '主角', count: 1, amount: '大量', thick: true });
  phys.markStyle = 'fallen';
  phys.markLevel = 3;
  const k1 = wombArt.resolveWombArtKeys(bundle, 10);
  const t1 = wombArt.buildWombStageTelemetry(bundle, 10);
  assert.equal(k1.tattooKey, 'daraku');
  assert.equal(t1.lastSource, '主角');
  assert.ok(t1.fillPercent > 0);

  // 妊娠状态
  gestation.rollFertilization(phys, 10, 'erotic', () => 0.01);
  assert.ok(phys.pregnancy);
  const k2 = wombArt.resolveWombArtKeys(bundle, 12);
  const t2 = wombArt.buildWombStageTelemetry(bundle, 12);
  assert.equal(k2.cutawayKey, 'manga_implanted');
  assert.equal(t2.stamp, '已受精♥');
  assert.ok(t2.commentary.includes('受精卵'));
});

test('explicitMl 支持直写毫升数不缩水，并支持 100ml / 6ml 容量基准切换', () => {
  const parsed = parser.parseMonitorEventsText('内射=是 120ml 浓厚 来源:伊原');
  assert.equal(parsed.creampies.length, 1);
  assert.equal(parsed.creampies[0].explicitMl, 120);
  assert.equal(parsed.creampies[0].thick, true);
  assert.equal(parsed.creampies[0].source, '伊原');

  const phys = gestation.createFemalePhysState('莉莉娅', 10, { cycleAnchorOffset: 20 }); // 黄体期（闭合）
  const dev = era.createEraDevState('莉莉娅');
  const res = gestation.recordCreampie(phys, 10, parsed.creampies[0]);
  assert.equal(res.addedMl, 120, '显式毫升数应原值直入，不被宫口闭合系数缩水');

  const t100 = wombArt.buildWombStageTelemetry({ phys, dev }, 10, 100);
  const t6 = wombArt.buildWombStageTelemetry({ phys, dev }, 10, 6);
  assert.equal(t100.fillPercent, 120);
  assert.equal(t6.fillPercent, 2000);
});
