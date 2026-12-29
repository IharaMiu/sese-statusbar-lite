// ===== 原插件 WebP 胎内/孕肚/淫纹图集懒加载、状态映射与实时描述 =====
import { fetchDistJson, isExternalAssetBuild } from '../asset-loader';
import { getCycleInfo, getPregnancyStageInfo, summarizeWomb } from './gestation';
import type { IntimateCharacterBundle, TattooStyle } from './types';

export type IntimateSkinId = 'classic' | 'moe';

export interface IntimateWombImagePack {
  classic: Record<string, string>;
  moe: Record<string, string>;
}

const TATTOO_ASSET_KEY: Record<TattooStyle, string | null> = {
  none: null,
  bloom: 'kaika',
  fallen: 'daraku',
  wing: 'seiyoku',
  bond: 'reizoku',
};

let _packCache: IntimateWombImagePack | null = null;
let _loading: Promise<IntimateWombImagePack | null> | null = null;

/** 按需加载外置 WebP 图集（dist/data/intimate-womb-images.json），零主包体积增加。 */
export function ensureIntimateWombImages(): Promise<IntimateWombImagePack | null> {
  if (_packCache) return Promise.resolve(_packCache);
  if (!isExternalAssetBuild()) return Promise.resolve(null);
  if (!_loading) {
    _loading = fetchDistJson<IntimateWombImagePack>('data/intimate-womb-images.json')
      .then((data) => {
        if (data && data.classic && typeof data.classic === 'object') {
          _packCache = data;
        }
        return _packCache;
      })
      .catch((err) => {
        console.warn('[intimate-engine] 胎内图集加载失败:', err);
        return null;
      })
      .finally(() => {
        _loading = null;
      });
  }
  return _loading;
}

export interface WombArtKeys {
  bellyKey: string;
  cutawayKey: string;
  subframeKey: string | null;
  tattooKey: string | null;
  tattooOpacity: number;
}

/** 镜像原插件 artState(s)：根据孕程天数、精液填充比、排卵状态与淫纹等级选择贴图键。 */
export function resolveWombArtKeys(
  bundle: IntimateCharacterBundle,
  currentDay: number,
  capacityMl = 6,
): WombArtKeys {
  const phys = bundle.phys;
  const preg = phys.pregnancy;
  const cycle = getCycleInfo(phys, currentDay);
  const womb = summarizeWomb(phys, currentDay);
  const cap = Math.max(1, capacityMl);

  const elapsed = preg ? Math.max(0, currentDay - preg.conceivedDay) : 0;
  const age = elapsed + (preg?.twins ? 21 : 0);
  const fillPercent = Math.round((womb.totalVolumeMl / cap) * 100);
  const ppElapsed = phys.postpartum ? Math.max(0, currentDay - phys.postpartum.endedDay) : -1;
  const isPostpartum = phys.postpartum !== null && ppElapsed >= 0 && ppElapsed <= 42;

  let pregStage = 0;
  if (preg) {
    pregStage = [46, 98, 168, 210].filter((d) => age >= d).length;
  } else if (isPostpartum && ppElapsed <= 14) {
    pregStage = 1;
  }

  const cumStage = (!preg && !isPostpartum)
    ? (fillPercent >= 1000 ? 4 : fillPercent >= 600 ? 3 : fillPercent >= 300 ? 2 : fillPercent >= 150 ? 1 : 0)
    : 0;
  const bellyStage = Math.max(pregStage, cumStage);
  const bellyKey = `belly_s${Math.min(4, Math.max(0, bellyStage))}`;

  let cutawayKey = 'manga_empty';
  if (preg && elapsed <= 6) {
    cutawayKey = 'manga_fertilizing';
  } else if (preg) {
    cutawayKey = 'manga_implanted';
  } else if (fillPercent >= 100) {
    cutawayKey = 'manga_burst';
  } else if (fillPercent >= 70) {
    cutawayKey = 'manga_full';
  } else if (fillPercent > 35) {
    cutawayKey = 'manga_mid';
  } else if (womb.totalVolumeMl > 0) {
    cutawayKey = 'manga_low';
  }

  const ovulating = (!cycle.isNoCycle && cycle.phase === '排卵期')
    || (phys.ovulationInducerUntilDay !== null && currentDay <= phys.ovulationInducerUntilDay);
  const subframeKey = ovulating && womb.totalVolumeMl > 0 && !preg ? 'manga_ovul_sperm' : null;

  const tattooKey = phys.markLevel > 0 ? TATTOO_ASSET_KEY[phys.markStyle] : null;
  const tattooOpacity = Math.min(1, 0.3 + phys.markLevel * 0.14);

  return { bellyKey, cutawayKey, subframeKey, tattooKey, tattooOpacity };
}

export interface WombStageTelemetry {
  fillPercent: number;
  maxRemainDays: number;
  cervixBadge: string;
  stamp: string | null;
  sfx: string;
  commentary: string;
  phaseTitle: string;
  lastSource: string;
}

/** 镜像原插件 buildLiveCommentary 与状态角标文案。 */
export function buildWombStageTelemetry(
  bundle: IntimateCharacterBundle,
  currentDay: number,
  capacityMl = 6,
): WombStageTelemetry {
  const phys = bundle.phys;
  const preg = phys.pregnancy;
  const cycle = getCycleInfo(phys, currentDay);
  const womb = summarizeWomb(phys, currentDay);
  const pregInfo = getPregnancyStageInfo(phys, currentDay);
  const cap = Math.max(1, capacityMl);

  const fillPercent = Math.round((womb.totalVolumeMl / cap) * 100);
  const deposits = Array.isArray(phys.deposits) ? phys.deposits : [];
  const activeEntries = deposits.filter((e) => {
    const age = currentDay - e.day;
    return age >= 0 && age < 5;
  });
  const maxRemainDays = womb.maxRemainDays;
  const hasTodayDeposit = activeEntries.some((e) => e.day === currentDay);
  const hasPrevResidual = activeEntries.some((e) => e.day < currentDay);
  const lastEntry = activeEntries[activeEntries.length - 1] || deposits[deposits.length - 1];
  const lastSource = lastEntry ? lastEntry.source : '暂无';
  const srcPrefix = lastEntry ? `${lastEntry.source}的` : '';

  const ovulating = !cycle.isNoCycle && cycle.phase === '排卵期';
  const induced = phys.ovulationInducerUntilDay !== null && currentDay <= phys.ovulationInducerUntilDay;
  const hot = ovulating || induced || phys.cervixState === 'descended' || fillPercent >= 100 || !!(preg && womb.totalVolumeMl > 0);
  const cervixBadge = hot ? '潮热发烫❤' : '温润微热';

  const elapsed = preg ? Math.max(0, currentDay - preg.conceivedDay) : 0;
  const ppElapsed = phys.postpartum ? Math.max(0, currentDay - phys.postpartum.endedDay) : -1;
  const isPostpartum = phys.postpartum !== null && ppElapsed >= 0 && ppElapsed <= 42;
  let stamp: string | null = null;
  if (preg && elapsed <= 6) stamp = '已受精♥';
  else if (preg) stamp = '已着床♥';
  else if (fillPercent >= 300) stamp = `重度过载 ${fillPercent}%❤`;
  else if (fillPercent >= 150) stamp = `过载鼓胀 ${fillPercent}%`;
  else if (fillPercent >= 100) stamp = `满溢 ${fillPercent}%❤`;

  let sfx = '';
  if (fillPercent >= 100) sfx = 'びゅるっ♥';
  else if (preg) sfx = 'どくっ♥';
  else if (ovulating || womb.totalVolumeMl > 0) sfx = 'ぽわっ♥';

  let phaseTitle = cycle.isNoCycle ? phys.trait : cycle.phase;
  if (isPostpartum) phaseTitle = '产后休养';
  else if (preg && pregInfo) phaseTitle = elapsed <= 6 ? '受精·待着床' : pregInfo.stageName;
  else if (ovulating && induced) phaseTitle = '诱发排卵期';

  let commentary = '宫腔平静温润，偶尔泛起一点燥热。';
  if (isPostpartum) {
    commentary = ppElapsed <= 14
      ? '分娩后的温热与倦意尚未散尽，柔软的宫腔正随着浅缓的呼吸一点点复原……'
      : '产后的紧绷渐趋平复，深处仍留着偏弱的酸软，需要温柔克制的照拂。';
  } else if (preg && pregInfo) {
    if (elapsed <= 6) {
      commentary = `炙热的融合已经在深处完成❤，携着${preg.father ? `${preg.father}印记的` : ''}受精卵正顺着柔软内壁缓缓游走，预计 ${Math.max(1, 7 - elapsed)} 日后着床……`;
    } else if (elapsed < 14) {
      if (preg.awareness === 'unaware') {
        commentary = `一颗细小的暖光已悄悄扎根在柔软内膜里❤，${preg.twins ? '成双的新生命正静静萌芽，' : ''}而她对此尚浑然未觉。`;
      } else if (preg.awareness === 'suspecting') {
        commentary = '柔嫩的内膜已经稳稳接纳了那粒温热光核❤，一丝隐秘的猜测正悄悄爬上心头……';
      } else {
        commentary = `温热的生命已在深处稳稳扎根❤${preg.twins ? '（双胎脉动清晰可见）' : ''}，每一次心跳都带着柔和的暖意。`;
      }
    } else if (pregInfo.stageName === '孕晚期' || pregInfo.stageName === '临产期') {
      commentary = `被新生命撑得圆润饱满的宫腔里传来平稳有力的律动❤，${preg.awareness === 'confirmed' ? '连轻抚小腹时的呼吸都跟着放轻了。' : '沉甸甸的坠胀感时刻提醒着身体的巨变。'}`;
    } else {
      commentary = `新生命正在温热充盈的宫腔内安稳舒展❤（孕第 ${pregInfo.week} 周），${preg.awareness === 'unaware' ? '她却还没察觉到这份悄然生长的秘密。' : '细微的暖意正一点点填满心底。'}`;
    }
  } else if (ovulating) {
    if (fillPercent >= 300) commentary = `子宫里已被${srcPrefix}精液彻底灌满过载❤，成熟卵子完全泡在温热的精液里，多得随时要从宫口溢出来！`;
    else if (fillPercent >= 150) commentary = `子宫里被${srcPrefix}精液灌得满满当当❤，成熟的卵子整颗泡在温热的精液里……`;
    else if (fillPercent >= 100) commentary = `危险日的宫腔已被${srcPrefix}精液灌满❤，密密麻麻的精子正争先恐后地涌向成熟的卵子……`;
    else if (fillPercent >= 50) commentary = '已经灌进大半，浓稠的精液挂在子宫内壁上缓缓流动❤，在危险日的燥热中不断逼近成熟的卵子。';
    else if (fillPercent > 0) {
      commentary = hasPrevResidual && !hasTodayDeposit
        ? '前日残留在深处的余温仍未散去❤，今日落下的成熟卵子正悄悄迎向暗涌……'
        : `${srcPrefix}温热的精液已渗入柔软宫腔，危险日的成熟卵子正泛着热意。`;
    } else {
      commentary = induced
        ? `药力催发的燥热在小腹深处隐隐发烫❤，${phys.dualOvulation ? '成双的成熟卵子与下沉的宫口' : '下沉微张的宫口与成熟卵子'}正毫无防备地等待注入……`
        : '危险日到来❤，粉嫩柔润的宫腔微微发烫，成熟的卵子正静静等待着一次滚烫的邂逅。';
    }
  } else {
    if (fillPercent >= 300) commentary = `${srcPrefix}大量精液早已超出宫腔容量❤，深处又沉又热，盛不下的精液正顺着宫口不停往外涌……`;
    else if (fillPercent >= 150) commentary = `${srcPrefix}精液灌得远远超出容量❤，小腹深处又胀又热，稍一动弹便要顺着宫口外溢……`;
    else if (fillPercent >= 100) commentary = `宫腔已被${srcPrefix}温热精液彻底填满❤，浓稠精液紧贴微颤的宫口，稍一动作便要溢出来。`;
    else if (fillPercent >= 50) commentary = `深处积着不少精液，余温与活性还将留存 ${maxRemainDays} 日……`;
    else if (fillPercent > 0) {
      commentary = hasPrevResidual && !hasTodayDeposit
        ? `前日注入的温热痕迹仍留在深处（余 ${maxRemainDays} 日活性），等待着下一个危险窗口。`
        : '少许温热精液积在柔软腔底，随着呼吸泛起细微的湿润感。';
    } else if (phys.cervixState === 'descended') {
      commentary = '宫口已悄然下沉松软❤，小腹深处透出一阵隐秘的温热与空落渴求。';
    } else if (cycle.isNoCycle) {
      commentary = phys.trait === '不孕'
        ? '深处温润平静，无排卵周期与受孕顾虑。'
        : '深处平静柔和，尚未迎来初潮与生理周期。';
    } else if (cycle.phase === '经期') {
      commentary = '深处正处于细腻脆弱的休整期，隐约泛着温热坠意，需要轻柔克制的呵护。';
    } else if (cycle.phase === '卵泡期') {
      commentary = '柔软深处正悄然蓄势，温润的暖意一点点积聚，危险日正一步步逼近……';
    } else {
      commentary = '宫腔平静温润，隐约带着一丝敏感燥意。';
    }
  }

  return {
    fillPercent,
    maxRemainDays,
    cervixBadge,
    stamp,
    sfx,
    commentary,
    phaseTitle,
    lastSource,
  };
}

export function getWombArtSrc(pack: IntimateWombImagePack | null, skinId: IntimateSkinId, key: string | null): string {
  if (!pack || !key) return '';
  if (skinId === 'moe' && pack.moe && pack.moe[key]) return pack.moe[key];
  return pack.classic?.[key] || '';
}
