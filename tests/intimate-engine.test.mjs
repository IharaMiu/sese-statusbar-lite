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
  assert.equal(k1.subframeKey, 'manga_ovul_sperm', '排卵期且有精液留存时应叠加游动围卵子图');

  // 满溢 100%+ 应使用 manga_burst
  gestation.recordCreampie(phys, 10, { source: '主角', explicitMl: 6.5 });
  const kBurst = wombArt.resolveWombArtKeys(bundle, 10, 6);
  assert.equal(kBurst.cutawayKey, 'manga_burst');

  // 妊娠状态：0..6 天为 manga_fertilizing，第 7 天起为 manga_implanted
  gestation.rollFertilization(phys, 10, 'erotic', () => 0.01);
  assert.ok(phys.pregnancy);
  const k2 = wombArt.resolveWombArtKeys(bundle, 12);
  const t2 = wombArt.buildWombStageTelemetry(bundle, 12);
  assert.equal(k2.cutawayKey, 'manga_fertilizing');
  assert.equal(k2.subframeKey, null);
  assert.equal(t2.stamp, '已受精♥');
  assert.ok(t2.commentary.includes('受精卵'));

  const k3 = wombArt.resolveWombArtKeys(bundle, 18);
  assert.equal(k3.cutawayKey, 'manga_implanted');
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

test('v2.14.0 resizeWombPool 保留原日期与来源等比缩放，并精确计算 maxRemainDays', () => {
  const phys = gestation.createFemalePhysState('莉莉娅', 10, { cycleAnchorOffset: 15 });
  phys.deposits.push({ day: 8, volumeMl: 4, thick: false, source: '甲' });
  phys.deposits.push({ day: 10, volumeMl: 6, thick: true, source: '乙' });

  const before = gestation.summarizeWomb(phys, 10);
  assert.ok(before.maxRemainDays >= 3 && before.maxRemainDays <= 5);
  assert.equal(before.totalVolumeMl, 7.12);

  // 下调至 3.6ml：应保留两条记录的原始 day 与 source
  gestation.resizeWombPool(phys, 10, 3.6, '手动补记');
  assert.equal(phys.deposits.length, 2);
  assert.equal(phys.deposits[0].day, 8);
  assert.equal(phys.deposits[0].source, '甲');
  assert.equal(phys.deposits[1].day, 10);
  assert.equal(phys.deposits[1].source, '乙');
  const scaled = gestation.summarizeWomb(phys, 10);
  assert.ok(Math.abs(scaled.totalVolumeMl - 3.6) <= 0.15, `expected ~3.6, got ${scaled.totalVolumeMl}`);

  // 上调至 6.0ml：仅差额记为当日手动补记
  gestation.resizeWombPool(phys, 10, 6.0, '补记来源');
  assert.equal(phys.deposits.length, 3);
  assert.equal(phys.deposits[2].source, '补记来源');
  assert.equal(phys.deposits[2].day, 10);

  // 设 0：清空
  gestation.resizeWombPool(phys, 10, 0);
  assert.equal(phys.deposits.length, 0);
  assert.equal(gestation.summarizeWomb(phys, 10).maxRemainDays, 0);
});

test('v2.14.0 解析器支持宫腔排出/排出顺序、否定词过滤、口部清洁与阴道续/后庭续', () => {
  const evt = parser.parseMonitorEventsText(
    '宫腔排出=大量; 排出顺序=先排出; 用药=未服用紧急避孕药,排卵诱发剂; 加成=紧急避孕药; 情景=非强迫,合意; 亲密=没有口交,清洗,口部清洁,阴道续,后庭续'
  );
  assert.deepEqual(evt.wombDrain, { label: '大量', rate: 0.2, before: true });
  assert.equal(evt.drugs.includes('未服用紧急避孕药'), false);
  assert.equal(evt.drugs.includes('排卵诱发剂'), true);
  assert.equal(evt.drugs.includes('紧急避孕药'), true);
  assert.equal(evt.scenes.some(s => s.includes('强迫')), false);
  assert.equal(evt.scenes.includes('合意'), true);
  assert.deepEqual(evt.actions.map(a => a.action), ['口部清洁', '阴道续', '后庭续']);
  assert.equal(evt.actions[1].ongoing, true);
  assert.equal(evt.actions[2].ongoing, true);

  // 仅 ongoing 动作不递增 sexTurns
  const dev = era.createEraDevState('莉莉娅');
  era.applyIntimacyActions(dev, [{ action: '阴道续', count: 1, partner: '伊原', ongoing: true }], 10);
  assert.equal(dev.counts.sexTurns, 0);
  assert.equal(dev.zones.V.count, 1);
});

test('applyManualCharacterEdits 可编辑生理模式、精液池、五部位等级、统计与初体验铭牌', () => {
  const phys = gestation.createFemalePhysState('莉莉娅', 20, { cycleAnchorOffset: 5 });
  const dev = era.createEraDevState('莉莉娅');
  const bundle = { phys, dev };

  era.applyManualCharacterEdits(bundle, 20, {
    physMode: 'pregnant',
    pregWeek: 12,
    pregFather: '伊原',
    pregAwareness: 'confirmed',
    pregTwins: true,
    trait: '易孕',
    pillShiftDays: 3,
    protectionActive: false,
    cervixState: 'descended',
    ovulationInducer: true,
    dualOvulation: true,
    implantationBoost: true,
    markStyle: 'bloom',
    markLevel: 3,
    wombMl: 8.5,
    wombSource: '伊原',
    dev: {
      zones: {
        M: { level: 2, orgasms: 3 },
        B: { level: 3, orgasms: 5 },
        C: { level: 1, orgasms: 1 },
        V: { level: 4, orgasms: 8 },
        A: { level: 0, orgasms: 0 },
      },
      wombDevLevel: 2,
      semenAddictLevel: 3,
      loveLevel: 3,
      lustLevel: 2,
      resentment: 1,
      defense: 'low',
      shy: true,
      sensoryResist: false,
      innateTraits: ['容易湿', '潮喷'],
      counts: { sexTurns: 15, creampies: 9, drinks: 4, orgasms: 10 },
      firstTimes: [
        { slot: '初夜', partner: '伊原', note: '夏夜海边' },
        { slot: '初吻', partner: '', note: '' },
      ],
    },
  });

  assert.ok(phys.pregnancy);
  assert.equal(phys.pregnancy.father, '伊原');
  assert.equal(phys.pregnancy.awareness, 'confirmed');
  assert.equal(phys.pregnancy.twins, true);
  assert.equal(gestation.getPregnancyStageInfo(phys, 20).week, 12);
  assert.equal(phys.markStyle, 'bloom');
  assert.equal(phys.markLevel, 3);
  assert.equal(gestation.summarizeWomb(phys, 20).totalVolumeMl, 8.5);
  assert.equal(dev.zones.V.level, 4);
  assert.equal(dev.wombDev.level, 2);
  assert.equal(dev.semenAddictLevel, 3);
  assert.equal(dev.loveLevel, 3);
  assert.equal(dev.lustLevel, 2);
  assert.equal(dev.counts.orgasms, 17, '总绝顶数应至少等于五部位绝顶之和');
  assert.equal(dev.firstTimes.length, 1);
  assert.equal(dev.firstTimes[0].slot, '初夜');
  assert.equal(dev.firstTimes[0].partner, '伊原');

  // 切回正常周期第 15 天
  era.applyManualCharacterEdits(bundle, 20, {
    physMode: 'cycle',
    cycleDay: 15,
    trait: '普通',
    pillShiftDays: 0,
    protectionActive: false,
    cervixState: 'closed',
    ovulationInducer: false,
    dualOvulation: false,
    implantationBoost: false,
    markStyle: 'none',
    markLevel: 5,
    wombMl: 0,
  });
  assert.equal(phys.pregnancy, null);
  assert.equal(phys.postpartum, null);
  assert.equal(gestation.getCycleInfo(phys, 20).cycleDay, 15);
  assert.equal(phys.markLevel, 0);
  assert.equal(phys.deposits.length, 0);
});

test('V5.2 私密监测表结构化解析：基线建档、正文事实反向校准、3P多来源与分部位绝顶', () => {
  // 1. 开局基线（人妻/非处/前任印记/多等级）
  const base = parser.parseBaselineProfile(
    '非处;M2/B3/C2/V3/A1/宫1/精2;爱:恋慕/欲:爱欲;初夜:前夫·旧年新婚;合意:伊原:接吻/亲密/无套;印记:前夫',
    '伊原',
  );
  assert.equal(base.virgin, false);
  assert.equal(base.zones.M, 2);
  assert.equal(base.zones.V, 3);
  assert.equal(base.wombLevel, 1);
  assert.equal(base.semenAddictLevel, 2);
  assert.equal(base.loveLevel, 2);
  assert.equal(base.lustLevel, 2);
  assert.equal(base.imprintPartner, '前夫');
  assert.equal(base.consents.length, 3);
  assert.equal(base.consents[0].partner, '伊原');

  const phys = gestation.createFemalePhysState('苏清', 10, { cycleAnchorOffset: 5 });
  const dev = era.createEraDevState('苏清');
  const bundle = { phys, dev };
  era.applyBaselineProfileToBundle(bundle, base, 10, 'standard');
  assert.equal(dev.zones.V.level, 3, 'V 等级应直接抬升至 Lv.3 且补齐达标门槛');
  assert.ok(dev.zones.V.orgasms >= 2, 'V 绝顶数应满足 Lv.3 门槛不回弹');
  assert.equal(dev.imprintCurrentPartner, '前夫');
  assert.equal(dev.partners['伊原'].consents.raw, true);

  // 2. 正文事实反向校准
  const calCycle = parser.parsePhysStateSync('经期:D3');
  assert.deepEqual(calCycle, { kind: 'cycle', cycleDay: 3 });
  const st = {
    schema: 1,
    currentDay: 10,
    rngSeed: 1,
    characters: { 苏清: bundle },
    males: {},
    processedEvents: {},
    appliedCalibrations: {},
    recentLogs: [],
  };
  runtime.applyPhysCalibrationToBundle(st, bundle, calCycle);
  assert.equal(gestation.getCycleInfo(phys, 10).cycleDay, 3);
  assert.equal(gestation.getCycleInfo(phys, 10).phase, '经期');

  const calPreg = parser.parsePhysStateSync('怀孕:12周:伊原:已知:双胎');
  assert.deepEqual(calPreg, { kind: 'pregnant', week: 12, father: '伊原', awareness: 'confirmed', twins: true });
  runtime.applyPhysCalibrationToBundle(st, bundle, calPreg);
  assert.equal(gestation.getPregnancyStageInfo(phys, 10).week, 12);
  assert.equal(phys.pregnancy.twins, true);
  assert.equal(phys.pregnancy.awareness, 'confirmed');

  // 3. 一女多男 3P 量化事件行解析
  const round = parser.parseIntimateMonitorRow({
    name: '苏清',
    eventSeq: 3,
    eventTime: '2026-05-01 23:00',
    roundPartners: '伊原/林某',
    stimM: 2,
    stimB: 3,
    stimC: 1,
    stimV: 4,
    stimA: 0,
    stimWomb: 1,
    zoneOrgasms: 'C:1/V:2/宫:1/潮喷:1',
    creampieLog: '伊原:1:常量;林某:2:120ml:浓厚',
    fluidAndDrain: '精饮:1;排出:少量',
    roundMilestones: '情景:合意;V印记:林某;合意:林某:无套',
  }, '伊原');
  assert.equal(round.eventSeq, 3);
  assert.deepEqual(round.partners, ['伊原', '林某']);
  assert.equal(round.creampies.length, 2);
  assert.equal(round.creampies[1].source, '林某');
  assert.equal(round.creampies[1].explicitMl, 120);
  assert.equal(round.creampies[1].thick, true);
  assert.equal(round.drinks, 1);
  assert.equal(round.imprintPartner, '林某');
  assert.equal(round.wombDrain?.label, '少量');
  assert.equal(round.hasRoundActivity, true);

  // 4. 分部位绝顶精准分配（不再全堆在唇口 M）
  const d2 = era.createEraDevState('叶澜');
  d2.zones.M.count = 1;
  d2.zones.V.count = 5;
  d2.zones.V.exp = 30;
  era.applyZoneOrgasms(d2, { C: 1, V: 2, womb: 1 }, ['C', 'V'], 'standard');
  assert.equal(d2.zones.M.orgasms, 0, '未指定唇口高潮时 M 绝顶不应增加');
  assert.equal(d2.zones.C.orgasms, 1);
  assert.equal(d2.zones.V.orgasms, 2);
  assert.equal(d2.wombDev.orgasms, 1);
  assert.ok(d2.zones.V.level >= 3, 'V 达标后应顺利升至 Lv.3+');
});
