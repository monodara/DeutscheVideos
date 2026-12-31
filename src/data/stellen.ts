import { COLORS } from '../theme';
import type { Cue, Tempo } from './fahren';
import { ARTICLE_COUNTS as GEBEN_ARTICLE_COUNTS } from './geben';
import { ARTICLE_COUNTS as STEHEN_ARTICLE_COUNTS } from './stehen';
import timingJson from './stellen-voice-timing.json';
import { makeLayout, zhCount, zhNum, type Laid, type Segment, type Timing, type VCue } from './voice';

// ============ E08 · stellen 词族 ============
// 19 个前缀:A 可分 11 · B 不可分 5 · C 两可 2(um、unter)· 冷门 1(bei,地区用法)。
// 19 个名词,0 个空位,全部是 -ung(die)。
// DWDS 已核对(2026-12):全部 19 个动词与 19 个 -ung 名词的词条、冠词;umstellen / unterstellen 两种读法;
// überstellen 只有不可分读法;Abstellung、Nachstellung 存在但少用;herstellen 的"生产"义在第二个同形词条。
// 词频档位凭印象,用户已确认。分镜:docs/stellen-storyboard-v0.1.md。

export type { Cue, Tempo, VCue, Laid, Segment };
export { ARTICLE_COLOR, TEMPO_FRAMES } from './fahren';
export { zhCount, zhNum };

export type Article = 'der' | 'die' | 'das';
export type Zone = 'A' | 'B' | 'C' | 'K'; // K = 冷门(地区用法)
export const ZONES: Zone[] = ['A', 'B', 'C', 'K'];
export const ZONE_NAME: Record<Zone, string> = { A: '可分离', B: '不可分离', C: '两可', K: '冷门' };

export type StellenNoun = {
  article: Article;
  text: string; // 'Vorstellung'
  glossZh: string;
  rule: 'ung';
  drift?: string; // '漂移:从"X"到"Y"'
  rare?: boolean; // 名词存在但少用
};

// C 区两种读法:重音位置、意思、分词;noun 指名词对应哪一面
export type DualReading = { stress: string; meaningZh: string; participle: string };

export type StellenPrefix = {
  id: string; // 与 COLORS.prefix 的键一致
  zone: Zone;
  prefix: string;
  verb: string;
  color: string;
  meaningZh: string;
  tempo?: Tempo; // 仅 A 区
  fastNote?: string; // B 区快进的理由
  dual?: { sep: DualReading; insep: DualReading; nounSide: 'sep' | 'insep' }; // 仅 C 区
  noun?: StellenNoun;
};

const G = COLORS.prefix.blackGold;
const P = COLORS.prefix;
const ung = (text: string, glossZh: string, extra: Partial<StellenNoun> = {}): StellenNoun => ({ article: 'die', text, glossZh, rule: 'ung', ...extra });

// 顺序 = 讲解顺序(A 区按词频分档)
export const STELLEN_PREFIXES: StellenPrefix[] = [
  // ---- A 可分 11:常用 5 / 中速 3 / 快进 3 ----
  { id: 'vor', zone: 'A', prefix: 'vor', verb: 'vorstellen', color: P.vor, tempo: 'normal', meaningZh: '介绍 · 想象(sich ~)', noun: ung('Vorstellung', '介绍 · 想象 · 演出', { drift: '漂移:从"放到前面"到"想象"' }) },
  { id: 'ein', zone: 'A', prefix: 'ein', verb: 'einstellen', color: P.ein, tempo: 'normal', meaningZh: '调节 · 录用 · 停止', noun: ung('Einstellung', '设置 · 录用 · 态度', { drift: '漂移:从"放进去"到"态度"' }) },
  { id: 'fest', zone: 'A', prefix: 'fest', verb: 'feststellen', color: P.fest, tempo: 'normal', meaningZh: '确定 · 发现', noun: ung('Feststellung', '确认 · 发现') },
  { id: 'her', zone: 'A', prefix: 'her', verb: 'herstellen', color: P.her, tempo: 'normal', meaningZh: '生产 · 建立', noun: ung('Herstellung', '生产') },
  { id: 'dar', zone: 'A', prefix: 'dar', verb: 'darstellen', color: P.dar, tempo: 'normal', meaningZh: '描绘 · 扮演', noun: ung('Darstellung', '描绘 · 呈现') },
  { id: 'auf', zone: 'A', prefix: 'auf', verb: 'aufstellen', color: P.auf, tempo: 'medium', meaningZh: '立起 · 摆放 · 提名', noun: ung('Aufstellung', '摆放 · 阵容 · 清单') },
  { id: 'aus', zone: 'A', prefix: 'aus', verb: 'ausstellen', color: P.aus, tempo: 'medium', meaningZh: '展出 · 开具 · 关掉', noun: ung('Ausstellung', '展览 · 开具') },
  { id: 'an', zone: 'A', prefix: 'an', verb: 'anstellen', color: P.an, tempo: 'medium', meaningZh: '雇用 · 打开 · 排队(sich ~)', noun: ung('Anstellung', '职位 · 雇用', { drift: '漂移:从"靠上去"到"职位"' }) },
  { id: 'ab', zone: 'A', prefix: 'ab', verb: 'abstellen', color: P.ab, tempo: 'fast', meaningZh: '放下 · 关掉', noun: ung('Abstellung', '消除', { rare: true }) },
  { id: 'zu', zone: 'A', prefix: 'zu', verb: 'zustellen', color: P.zu, tempo: 'fast', meaningZh: '投递 · 堵住', noun: ung('Zustellung', '投递') },
  { id: 'nach', zone: 'A', prefix: 'nach', verb: 'nachstellen', color: P.nach, tempo: 'fast', meaningZh: '调回 · 追捕', noun: ung('Nachstellung', '追捕 · 重演', { rare: true }) },
  // ---- B 不可分 5 ----
  { id: 'be', zone: 'B', prefix: 'be', verb: 'bestellen', color: G, meaningZh: '订购 · 预订', noun: ung('Bestellung', '订单') },
  { id: 'er', zone: 'B', prefix: 'er', verb: 'erstellen', color: G, meaningZh: '制作 · 建造', noun: ung('Erstellung', '制作') },
  { id: 'ver', zone: 'B', prefix: 'ver', verb: 'verstellen', color: G, meaningZh: '挡住 · 调动 · 伪装(sich ~)', noun: ung('Verstellung', '伪装') },
  { id: 'ent', zone: 'B', prefix: 'ent', verb: 'entstellen', color: G, meaningZh: '毁容 · 歪曲', noun: ung('Entstellung', '毁容 · 歪曲') },
  { id: 'ueber', zone: 'B', prefix: 'über', verb: 'überstellen', color: G, meaningZh: '移交(犯人)', fastNote: '书面语', noun: ung('Überstellung', '移交') },
  // ---- C 两可 2 ----
  {
    id: 'um', zone: 'C', prefix: 'um', verb: 'umstellen', color: P.um, meaningZh: '调整 / 包围',
    dual: {
      sep: { stress: 'úmstellen', meaningZh: '挪位置 · 切换', participle: 'umgestellt' },
      insep: { stress: 'umstéllen', meaningZh: '包围', participle: 'umstellt' },
      nounSide: 'sep',
    },
    noun: ung('Umstellung', '调整 · 切换'),
  },
  {
    id: 'unter', zone: 'C', prefix: 'unter', verb: 'unterstellen', color: P.unter, meaningZh: '避雨 / 诬赖',
    dual: {
      sep: { stress: 'únterstellen', meaningZh: '避雨 · 寄存', participle: 'untergestellt' },
      insep: { stress: 'unterstéllen', meaningZh: '归……管 · 诬赖', participle: 'unterstellt' },
      nounSide: 'insep',
    },
    noun: ung('Unterstellung', '诬赖 · 归属', { drift: '漂移:从"放到下面"到"诬赖"' }),
  },
  // ---- 冷门 1 ----
  { id: 'bei', zone: 'K', prefix: 'bei', verb: 'beistellen', color: P.bei, meaningZh: '提供(奥地利等地)', noun: ung('Beistellung', '提供') },
];

export const prefixesIn = (zone: Zone) => STELLEN_PREFIXES.filter((p) => p.zone === zone);
export const PREFIX_COUNT = STELLEN_PREFIXES.length;
export const NOUN_COUNT = STELLEN_PREFIXES.filter((p) => p.noun).length;
export const GAP_COUNT = PREFIX_COUNT - NOUN_COUNT;

// 名词按冠词统计(S0 / S7 / S8 共用)
export const ARTICLE_COUNTS: Record<Article, number> = { der: 0, die: 0, das: 0 };
for (const p of STELLEN_PREFIXES) if (p.noun) ARTICLE_COUNTS[p.noun.article]++;
export const ALL_DIE = ARTICLE_COUNTS.die === NOUN_COUNT;

// 漂移说明 '漂移:从"放到前面"到"想象"' → ['放到前面', '想象']
export const driftPair = (n: StellenNoun): [string, string] | null => {
  const m = n.drift?.match(/从"(.+?)"到"(.+?)"/);
  return m ? [m[1], m[2]] : null;
};

// ============ 旁白:先配音,再定时长 ============
export const { layout, cueFrames } = makeLayout(timingJson as Timing);

// ============ S0 冷开场 ============
// 先接上集预告:stehen 站着 → stellen 让它站;再出 19 格。
export const S0_CUES: VCue[] = [
  { id: 's0.prev', text: 'stehen:人自己站着。', voice: '之前讲过,人自己站着。' },
  { id: 's0.verb', text: 'stellen:让东西站起来。', voice: '这一集,让东西站起来。' },
  { id: 's0.prefix', text: '给它加上前缀,' },
  { id: 's0.count', text: `${zhNum(PREFIX_COUNT)}个前缀,${zhNum(PREFIX_COUNT)}个动词。` },
  GAP_COUNT === 0
    ? { id: 's0.nouns', text: '每一个都配得出名词,' }
    : { id: 's0.nouns', text: `其中${zhNum(NOUN_COUNT)}个配得出名词,` },
  GAP_COUNT === 0
    ? { id: 's0.gaps', text: '一个空位都没有。' }
    : { id: 's0.gaps', text: `${zhCount(GAP_COUNT)}个配不出来。` },
  ALL_DIE
    ? { id: 's0.die', text: '而且,名词全部是 die。', voice: '而且,名词全部是阴性。' }
    : { id: 's0.die', text: '而且,名词几乎全是 die。', voice: '而且,名词几乎全是阴性。' },
  { id: 's0.next', text: '我们逐个来看。' },
];
export const S0 = layout(S0_CUES, { hold: { 's0.verb': 16, 's0.die': 12 } });

// ============ S1 造词机:stellen + vor → vorstellen;+ -ung → die Vorstellung ============
export const S1_DEMO = STELLEN_PREFIXES.find((p) => p.id === 'vor')!;
export const S1_SENSES = S1_DEMO.noun!.glossZh.split(' · '); // ['介绍', '想象', '演出']
export const S1_CUES: VCue[] = [
  { id: 's1.machine', text: '这是一台造词机。' },
  { id: 's1.stem', text: '放进词干 stellen,', voice: '放进一个词干,' },
  { id: 's1.prefix', text: '装上前缀 vor-,', voice: '装上一个前缀,' },
  { id: 's1.verb', text: '出来新动词 vorstellen:介绍。', voice: '出来一个新动词,意思是介绍。' },
  { id: 's1.noun', text: '再加上词尾 -ung,', voice: '再加上一个词尾,' },
  { id: 's1.result', text: '得到 die Vorstellung。', voice: '得到一个阴性名词。' },
  { id: 's1.senses', text: `它有${zhNum(S1_SENSES.length)}个意思:${S1_SENSES.join('、')}。` },
  { id: 's1.theme', text: '这一集,名词全靠 -ung。', voice: '这一集,名词全靠这一个词尾。' },
];
// hold:前缀、词尾落进机器需要约 40 帧;三个意思逐个出现
export const S1 = layout(S1_CUES, { hold: { 's1.prefix': 12, 's1.noun': 14, 's1.senses': 14, 's1.theme': 20 } });

// ============ S2 三区地图:A 11(+ 冷门 1)/ B 5 / C 2 ============
export const S2_CUES: VCue[] = [
  { id: 's2.intro', text: '整台机器分成三个区。' },
  { id: 's2.a', text: `A区:${zhNum(prefixesIn('A').length)}个可分前缀。` },
  { id: 's2.k', text: `旁边还有${zhNum(prefixesIn('K').length)}个冷门的,只在部分地区用。` },
  { id: 's2.b', text: `B区:${zhNum(prefixesIn('B').length)}个不可分前缀,` },
  { id: 's2.b2', text: '像黑盒,只看结果。' },
  { id: 's2.c', text: `C区回来了:${zhCount(prefixesIn('C').length)}个前缀,` },
  { id: 's2.c2', text: '能分也能不分,意思不一样。' },
  { id: 's2.next', text: '先从 A 区开始。' },
];
export const S2 = layout(S2_CUES, { hold: { 's2.c2': 10 } });

// ============ S3 A 区:总览 → 逐根放大 → 回总览点亮名词 ============
// 镜头时长由配音决定;tempo 只决定讲几句、放大到多大。几何沿用 E07 的十个方位,另加 dar(右上)。

export type PipeGeom = {
  path: string;
  end: { x: number; y: number; angle: number };
  capsule: { x: number; y: number };
  label: { x: number; y: number; anchor: 'start' | 'middle' | 'end' };
  double?: boolean; // 双线管(本集不用,与共用的总览组件保持一致)
};

// 一根管道镜头里的旁白:act = 动作场景,verb = 动词与意思,noun = 名词,extra = 补一句
export type PipeNarr = { act: VCue; verb?: VCue; noun: VCue; extra?: VCue };

export type StellenPipe = StellenPrefix & {
  tempo: Tempo;
  geom: PipeGeom;
  narr: PipeNarr;
  captionZh: string; // 场景卡下方一行解释
  example?: { text: string; stem: string; prefix: string }; // 只在画面上显示,配音不读
  rareNote?: string; // 冷门说明(放大帧顶部)
};

const GEOM: Record<string, PipeGeom> = {
  auf: { path: 'M800 390V172', end: { x: 800, y: 172, angle: -90 }, capsule: { x: 800, y: 300 }, label: { x: 892, y: 200, anchor: 'start' } },
  an: { path: 'M890 410H1000V250H1088', end: { x: 1088, y: 250, angle: 0 }, capsule: { x: 1000, y: 330 }, label: { x: 1160, y: 256, anchor: 'start' } },
  aus: { path: 'M710 405H620V250H472', end: { x: 472, y: 250, angle: 180 }, capsule: { x: 620, y: 300 }, label: { x: 460, y: 256, anchor: 'end' } },
  zu: { path: 'M890 490H1000V640H1090', end: { x: 1090, y: 640, angle: 0 }, capsule: { x: 1000, y: 568 }, label: { x: 1130, y: 646, anchor: 'start' } },
  vor: { path: 'M890 450H1292', end: { x: 1292, y: 450, angle: 0 }, capsule: { x: 1090, y: 450 }, label: { x: 1304, y: 456, anchor: 'start' } },
  fest: { path: 'M710 485H560V660H522', end: { x: 522, y: 660, angle: 180 }, capsule: { x: 560, y: 570 }, label: { x: 508, y: 666, anchor: 'end' } },
  ab: { path: 'M800 510V690Q800 812 872 812', end: { x: 872, y: 812, angle: 0 }, capsule: { x: 800, y: 600 }, label: { x: 884, y: 782, anchor: 'start' } },
  her: { path: 'M735 510V760H622', end: { x: 622, y: 760, angle: 180 }, capsule: { x: 692, y: 760 }, label: { x: 610, y: 766, anchor: 'end' } },
  ein: { path: 'M710 440H398', end: { x: 398, y: 440, angle: 180 }, capsule: { x: 545, y: 440 }, label: { x: 274, y: 432, anchor: 'middle' } },
  nach: { path: 'M725 390V140H430', end: { x: 430, y: 140, angle: 180 }, capsule: { x: 725, y: 250 }, label: { x: 420, y: 146, anchor: 'end' } },
  dar: { path: 'M865 390V110H1150', end: { x: 1150, y: 110, angle: 0 }, capsule: { x: 865, y: 250 }, label: { x: 1170, y: 116, anchor: 'start' } },
};

type PipeExtra = Omit<StellenPipe, keyof StellenPrefix | 'tempo' | 'geom'>;
const PIPE_EXTRA: Record<string, PipeExtra> = {
  vor: {
    captionZh: '把人带到前面,介绍给大家',
    example: { text: 'Ich stelle mich vor.', stem: 'stelle', prefix: 'vor' },
    narr: {
      act: { id: 's3.vor.act', text: '第一根 vor:放到前面。', voice: '第一根,放到前面。' },
      verb: { id: 's3.vor.verb', text: 'vorstellen,介绍;sich vorstellen,想象。', voice: '意思是介绍;带上反身代词,是想象。' },
      noun: { id: 's3.vor.noun', text: 'die Vorstellung:介绍、想象、演出。', voice: '它的名词,是介绍、想象,还有演出。' },
      extra: { id: 's3.vor.extra', text: '把画面放到脑子前面,就是想象。' },
    },
  },
  ein: {
    captionZh: '把旋钮调到位',
    example: { text: 'Ich stelle die Uhr ein.', stem: 'stelle', prefix: 'ein' },
    narr: {
      act: { id: 's3.ein.act', text: 'ein,放进去:把旋钮调好。', voice: '放进去。把旋钮调好。' },
      verb: { id: 's3.ein.verb', text: 'einstellen,调节;也指录用、停止。', voice: '意思是调节,也指录用和停止。' },
      noun: { id: 's3.ein.noun', text: 'die Einstellung:设置、录用、态度。', voice: '它的名词,是设置、录用,还有态度。' },
      extra: { id: 's3.ein.extra', text: '心里怎么调,就是态度。' },
    },
  },
  fest: {
    captionZh: '盯住一处,看清楚',
    example: { text: 'Ich stelle fest, dass es regnet.', stem: 'stelle', prefix: 'fest' },
    narr: {
      act: { id: 's3.fest.act', text: 'fest,固定住:看清楚了。', voice: '固定住。看清楚了。' },
      verb: { id: 's3.fest.verb', text: 'feststellen,确定;也是发现。', voice: '意思是确定,也是发现。' },
      noun: { id: 's3.fest.noun', text: 'die Feststellung:确认、发现。', voice: '它的名词,是确认和发现。' },
    },
  },
  her: {
    captionZh: '流水线上做出产品',
    example: { text: 'Die Firma stellt Autos her.', stem: 'stellt', prefix: 'her' },
    narr: {
      act: { id: 's3.her.act', text: 'her,做出来:流水线出产品。', voice: '做出来。流水线出产品。' },
      verb: { id: 's3.her.verb', text: 'herstellen,生产。', voice: '意思是生产。' },
      noun: { id: 's3.her.noun', text: 'die Herstellung;厂家 der Hersteller。', voice: '名词是生产;生产的厂家,另有一个阳性名词。' },
    },
  },
  dar: {
    captionZh: '画在画板上给人看',
    example: { text: 'Das Bild stellt eine Frau dar.', stem: 'stellt', prefix: 'dar' },
    narr: {
      act: { id: 's3.dar.act', text: 'dar,摆出来给人看:画出来。', voice: '摆出来给人看。画出来。' },
      verb: { id: 's3.dar.verb', text: 'darstellen,描绘;也指扮演。', voice: '意思是描绘,也指扮演。' },
      noun: { id: 's3.dar.noun', text: 'die Darstellung:描绘、呈现。', voice: '它的名词,是描绘和呈现。' },
    },
  },
  auf: {
    captionZh: '把板子立起来',
    narr: {
      act: { id: 's3.auf.act', text: 'auf,向上:把东西立起来。', voice: '向上。把东西立起来。' },
      verb: { id: 's3.auf.verb', text: 'aufstellen,立起、摆放;也指提名。', voice: '意思是立起和摆放,也指提名。' },
      noun: { id: 's3.auf.noun', text: 'die Aufstellung:摆放;球队阵容。', voice: '名词是摆放,也是球队的阵容。' },
    },
  },
  aus: {
    captionZh: '摆进展柜给人看',
    narr: {
      act: { id: 's3.aus.act', text: 'aus,向外:摆出来展示。', voice: '向外。摆出来展示。' },
      verb: { id: 's3.aus.verb', text: 'ausstellen,展出;也指开具证件。', voice: '意思是展出,也指开具证件。' },
      noun: { id: 's3.aus.noun', text: 'die Ausstellung:展览。', voice: '名词是展览。' },
    },
  },
  an: {
    captionZh: '把梯子靠到墙上',
    narr: {
      act: { id: 's3.an.act', text: 'an,靠上去:梯子靠墙。', voice: '靠上去。把梯子靠在墙上。' },
      verb: { id: 's3.an.verb', text: 'anstellen,雇用;也指打开、排队。', voice: '更常用的意思是雇用,也指打开和排队。' },
      noun: { id: 's3.an.noun', text: 'die Anstellung:职位。', voice: '名词是职位。' },
    },
  },
  ab: {
    captionZh: '把箱子放下',
    rareNote: '名词少用',
    narr: {
      act: { id: 's3.ab.act', text: 'ab:放下;也指关掉。', voice: '放下来,也指关掉。' },
      noun: { id: 's3.ab.noun', text: 'die Abstellung:消除,少用。', voice: '名词是消除,很少用。' },
    },
  },
  zu: {
    captionZh: '把包裹送到门口',
    narr: {
      act: { id: 's3.zu.act', text: 'zu:送到门口,投递。', voice: '送到门口。意思是投递。' },
      noun: { id: 's3.zu.noun', text: 'die Zustellung:投递。', voice: '名词也是投递。' },
    },
  },
  nach: {
    captionZh: '把表往回拨',
    rareNote: '名词少用',
    narr: {
      act: { id: 's3.nach.act', text: 'nach:往回调;也指追捕。', voice: '往回调,也指追捕。' },
      noun: { id: 's3.nach.noun', text: 'die Nachstellung:追捕、重演。', voice: '名词是追捕和重演,少用。' },
    },
  },
};

export const STELLEN_PIPES: StellenPipe[] = prefixesIn('A').map((p) => ({
  ...p,
  tempo: p.tempo!,
  geom: GEOM[p.id],
  ...PIPE_EXTRA[p.id],
}));

export const pipeCues = (p: StellenPipe): VCue[] =>
  [p.narr.act, p.narr.verb, p.narr.noun, p.narr.extra].filter((c): c is VCue => !!c);

const A_COUNT = prefixesIn('A').length;
const A_NOUNS = prefixesIn('A').filter((p) => p.noun).length;
const A_ALL_DIE = prefixesIn('A').every((p) => p.noun?.article === 'die');
const NORMAL_N = STELLEN_PIPES.filter((p) => p.tempo === 'normal').length;

// S3 收尾"还有"卡:不计入 A 区的两个同类动词(冷门 bei 计入总数,zusammenstellen 不计入)
export const S3_MORE = [
  { verb: 'zusammenstellen', noun: 'Zusammenstellung', glossZh: '组合', counted: false },
  ...prefixesIn('K').map((p) => ({ verb: p.verb, noun: p.noun!.text, glossZh: p.noun!.glossZh, counted: true })),
];

export const S3_INTRO_CUES: VCue[] = [
  { id: 's3.intro.verb', text: 'stellen,让它站。', voice: '这个动词,意思是让它站。' },
  { id: 's3.intro.pipes', text: `它有${zhNum(A_COUNT)}根可分前缀的管道,` },
  { id: 's3.intro.way', text: '每一根,都是一种摆法。' },
  { id: 's3.intro.first', text: `先看最常用的${zhNum(NORMAL_N)}根。` },
];
export const S3_OUTRO_CUES: VCue[] = [
  { id: 's3.outro.count', text: `${zhNum(A_COUNT)}根管,${zhNum(A_COUNT)}个新动词,` },
  A_ALL_DIE && A_NOUNS === A_COUNT
    ? { id: 's3.outro.nouns', text: `${zhNum(A_NOUNS)}个名词,全是 -ung,全是 die。`, voice: `${zhNum(A_NOUNS)}个名词,全是同一个词尾,全是阴性。` }
    : { id: 's3.outro.nouns', text: `${zhNum(A_NOUNS)}个名词,大多是 -ung。`, voice: `${zhNum(A_NOUNS)}个名词,大多是同一个词尾。` },
  { id: 's3.outro.more', text: '组合、提供这样的动词,也一样。', voice: '组合、提供这样的动词,也一样。' },
  { id: 's3.outro.drift', text: '冠词最省心,意思却漂得最远。' },
];

// 总览:管道逐根伸出约需 30 + 10×24 + 36 帧;收尾:名词逐个点亮约需 12 + 10×14 + 14 帧
export const S3_INTRO = layout(S3_INTRO_CUES, { min: 310 });
export const S3_SHOTS = STELLEN_PIPES.map((pipe) => ({ pipe, laid: layout(pipeCues(pipe), { lead: 18 }) }));
export const S3_OUTRO = layout(S3_OUTRO_CUES, { min: 190, hold: { 's3.outro.more': 20 } });

// S3 内部时间轴:开场 → 十一个镜头 → 收尾。start 为相对 S3 起点的帧数。
export const S3_SEGMENTS: Segment[] = (() => {
  const segs: Segment[] = [];
  let t = 0;
  const push = (key: string, laid: Laid, cues: VCue[]) => {
    segs.push({ key, laid, cues, start: t });
    t += laid.duration;
  };
  push('intro', S3_INTRO, S3_INTRO_CUES);
  for (const s of S3_SHOTS) push(s.pipe.id, s.laid, pipeCues(s.pipe));
  push('outro', S3_OUTRO, S3_OUTRO_CUES);
  return segs;
})();
export const S3_DURATION = S3_SEGMENTS.reduce((sum, s) => sum + s.laid.duration, 0);

// ============ S4 拆装时刻:vorstellen(sich ~) ============
// SeparationMoment 的三个阶段固定在第 20 / 295 / 515 帧出现;每个阶段的第一句用 minAt 等画面出来再说。
export const SEP_WORD_ID = 'vorstellen';
export const S4_CUES: VCue[] = [
  { id: 's4.intro', text: `A区${zhNum(prefixesIn('A').length)}根管道,都是可分前缀。`, minAt: 20 },
  { id: 's4.jump', text: '前缀在句子里会跳开。' },
  { id: 's4.wrong', text: '像这样留在原位,德语不答应。' },
  { id: 's4.v2', text: '动词词干站第二位,', minAt: 300 },
  { id: 's4.end', text: '前缀跳到句尾,' },
  { id: 's4.mich', text: 'mich 夹在中间。', voice: '反身代词夹在中间。' },
  { id: 's4.stress', text: '可分前缀要重读。' },
  { id: 's4.past', text: '完成时里,ge 钻进中间。', voice: '完成时里,有个音节钻进中间。', minAt: 520 },
  { id: 's4.aux', text: '助动词用 haben,和上集一样;', voice: '助动词和上集一样;' },
  { id: 's4.regular', text: '规则动词,分词以 -t 结尾。', voice: '这个动词是规则变化,分词很好记。' },
];
export const S4 = layout(S4_CUES, { min: 720 });

// ============ S5 B 区:5 个黑盒(不可分前缀),本集没有"卡住" ============
// 每个黑盒两句:verb = 动词与意思(芯片落入、出口卡弹出),noun = 名词。
// feelZh 只写在黑盒上,cardZh 是出口卡上的短释义(控制在 8 个字内);两者配音都不读。
export type BlackBox = StellenPrefix & {
  feelZh: string;
  cardZh: string;
  tag?: string; // 出口卡底部的小标注(如"书面语")
  narr: { verb: VCue; noun: VCue };
};

const BOX_EXTRA: Record<string, Omit<BlackBox, keyof StellenPrefix>> = {
  be: {
    feelZh: '作用到对象', cardZh: '订购 · 预订',
    narr: {
      verb: { id: 's5.be.verb', text: 'be-:bestellen,订购、预订。', voice: '第一个,意思是订购,也是预订。' },
      noun: { id: 's5.be.noun', text: '名词 die Bestellung,订单。', voice: '它的名词,是订单。' },
    },
  },
  er: {
    feelZh: '做成', cardZh: '制作 · 建造',
    narr: {
      verb: { id: 's5.er.verb', text: 'er-:erstellen,制作文件、计划。', voice: '下一个,意思是制作,比如做一份计划。' },
      noun: { id: 's5.er.noun', text: '名词 die Erstellung,制作。', voice: '名词也是制作。' },
    },
  },
  ver: {
    feelZh: '放错 · 挡住', cardZh: '挡住 · 伪装',
    narr: {
      verb: { id: 's5.ver.verb', text: 'ver-:verstellen,挡住;也指伪装。', voice: '意思是挡住;带上反身代词,是伪装。' },
      noun: { id: 's5.ver.noun', text: '名词 die Verstellung,伪装。', voice: '名词是伪装。' },
    },
  },
  ent: {
    feelZh: '离开原样', cardZh: '毁容 · 歪曲',
    narr: {
      verb: { id: 's5.ent.verb', text: 'ent-:entstellen,毁容;也指歪曲。', voice: '意思是毁容,也指歪曲事实。' },
      noun: { id: 's5.ent.noun', text: '名词 die Entstellung,歪曲。', voice: '名词是歪曲。' },
    },
  },
  ueber: {
    feelZh: '转交', cardZh: '移交(犯人)', tag: '书面语',
    narr: {
      verb: { id: 's5.ueber.verb', text: 'über-:überstellen,移交犯人。', voice: '最后一个,意思是移交犯人,是书面语。' },
      noun: { id: 's5.ueber.noun', text: '名词 die Überstellung,移交。', voice: '名词是移交。' },
    },
  },
};

export const BLACK_BOXES: BlackBox[] = prefixesIn('B').map((p) => ({ ...p, ...BOX_EXTRA[p.id] }));
const B_ALL_DIE = BLACK_BOXES.every((b) => b.noun?.article === 'die');

export const S5_INTRO_CUES: VCue[] = [
  { id: 's5.intro', text: `B区${zhNum(BLACK_BOXES.length)}个不可分前缀,是黑盒。` },
  { id: 's5.look', text: '看不见里面,只看出口。' },
];
export const S5_SUM_CUES: VCue[] = [
  B_ALL_DIE
    ? { id: 's5.sum', text: `${zhNum(BLACK_BOXES.length)}个名词,还是全是 die。`, voice: `${zhNum(BLACK_BOXES.length)}个名词,还是全是阴性。` }
    : { id: 's5.sum', text: `${zhNum(BLACK_BOXES.length)}个名词,大多是 die。`, voice: `${zhNum(BLACK_BOXES.length)}个名词,大多是阴性。` },
];
export const S5_RULE_CUES: VCue[] = [
  { id: 's5.rules', text: '不可分前缀有三个标志:' },
  { id: 's5.r1', text: '不重读,' },
  { id: 's5.r2', text: '不跳尾,' },
  { id: 's5.r3', text: '分词里没有 ge。', voice: '分词里没有那个音节。' },
];
export const S5_CUES: VCue[] = [
  ...S5_INTRO_CUES,
  ...BLACK_BOXES.flatMap((b) => [b.narr.verb, b.narr.noun]),
  ...S5_SUM_CUES,
  ...S5_RULE_CUES,
];
// hold:每个黑盒的名词句后多停一会儿,让卡片看清;三个标志之间也留出卡片入场时间
export const S5 = layout(S5_CUES, {
  hold: {
    ...Object.fromEntries(BLACK_BOXES.map((b) => [b.narr.noun.id, 10])),
    's5.look': 10, 's5.sum': 16, 's5.rules': 6, 's5.r1': 12, 's5.r2': 12, 's5.r3': 40,
  },
});

// ============ S6 C 区:2 根双面管(um、unter) ============
// 每根三句:sep = 可分读法(重音在前缀),insep = 翻面后的不可分读法(重音在词干),noun = 名词落在哪一面。
// 翻面动画在 insep 句开头。读法、分词与名词所在面来自 STELLEN_PREFIXES 的 dual 字段(DWDS 已核对)。
export type DualItem = StellenPrefix & { narr: { sep: VCue; insep: VCue; noun: VCue } };

const DUAL_NARR: Record<string, DualItem['narr']> = {
  um: {
    sep: { id: 's6.um.sep', text: 'ÚMstellen,重音在前缀:挪位置、切换。', voice: '第一根,重音在前面,意思是挪位置,也指切换。' },
    insep: { id: 's6.um.insep', text: '翻面:umSTÉLLen,包围。', voice: '翻过来,重音在后面,意思是包围。' },
    noun: { id: 's6.um.noun', text: '名词 die Umstellung,来自可分那面。', voice: '它的名词来自可分的那一面,意思是调整。' },
  },
  unter: {
    sep: { id: 's6.unter.sep', text: 'ÚNTERstellen:避雨,也指寄存。', voice: '第二根,重音在前面,是到屋檐下避雨,也指寄存。' },
    insep: { id: 's6.unter.insep', text: '翻面:unterSTÉLLen,诬赖。', voice: '翻过来,意思是诬赖别人,也指归谁管。' },
    noun: { id: 's6.unter.noun', text: '名词 die Unterstellung,来自不可分那面。', voice: '它的名词来自不可分的那一面,意思是诬赖。' },
  },
};

export const DUAL_ITEMS: DualItem[] = prefixesIn('C').map((p) => ({ ...p, narr: DUAL_NARR[p.id] }));

export const S6_INTRO_CUES: VCue[] = [
  { id: 's6.intro', text: `最后${zhCount(DUAL_ITEMS.length)}个前缀,可分也可不分。` },
  { id: 's6.face', text: '每根管子有两面,' },
  { id: 's6.key', text: '看重音落在哪儿。' },
];
export const S6_OUTRO_CUES: VCue[] = [
  { id: 's6.outro.side', text: '名词跟哪一面,要一个个记。' },
  { id: 's6.outro', text: '重音,就是翻面的开关。' },
];
export const S6_CUES: VCue[] = [
  ...S6_INTRO_CUES,
  ...DUAL_ITEMS.flatMap((d) => [d.narr.sep, d.narr.insep, d.narr.noun]),
  ...S6_OUTRO_CUES,
];
// hold:可分句后留出翻面前的停顿,名词句后让卡片看清
export const S6 = layout(S6_CUES, {
  hold: {
    's6.key': 10,
    ...Object.fromEntries(DUAL_ITEMS.flatMap((d) => [[d.narr.sep.id, 8], [d.narr.noun.id, 14]])),
    's6.outro': 30,
  },
});

// ============ S7 名词化车间:1 条主线 + 3 条旁支 ============
// 主线 -ung:19 个名词全部从 STELLEN_PREFIXES 统计(四行排开)。
// 旁支都是虚线示例,不计入名词总数:词干名词 die Stelle / 指人 der -er / 名词化不定式 das。
export type StellenLane = {
  id: 'ung' | 'stem' | 'person' | 'inf';
  suffix: string; // 左侧章上的字
  article: Article;
  hintZh: string;
  tags: { text: string; drift?: boolean; rare?: boolean }[];
  note?: string;
  side?: boolean; // 旁支:不计入总数,虚线
  cues: VCue[]; // 第一句开始时激活;名词牌在前两句内依次出现
};

const UNG_TAGS = STELLEN_PREFIXES.filter((p) => p.noun?.rule === 'ung').map((p) => ({
  text: p.noun!.text,
  drift: !!p.noun!.drift,
  rare: !!p.noun!.rare,
}));
const UNG_N = UNG_TAGS.length;
const RARE_N = UNG_TAGS.filter((t) => t.rare).length;
const UNG_ALL = UNG_N === PREFIX_COUNT && ALL_DIE;

export const STELLEN_LANES: StellenLane[] = [
  {
    id: 'ung', suffix: '-ung', article: 'die', hintZh: '动作 · 结果', tags: UNG_TAGS,
    cues: [
      { id: 's7.ung', text: '主线:-ung,die Vorstellung。', voice: '主线只有一个词尾,变成阴性。' },
      UNG_ALL
        ? { id: 's7.ung.count', text: `${zhNum(PREFIX_COUNT)}个动词,${zhNum(UNG_N)}个名词,全是 die。`, voice: `${zhNum(PREFIX_COUNT)}个动词,${zhNum(UNG_N)}个名词,全是阴性。` }
        : { id: 's7.ung.count', text: `${zhNum(UNG_N)}个名词走这一条,全是 die。`, voice: `${zhNum(UNG_N)}个名词走这一条,全是阴性。` },
      { id: 's7.ung.drift', text: '黄色的几个,意思已经漂远了。' },
      { id: 's7.ung.rare', text: `${UNG_TAGS.filter((t) => t.rare).map((t) => t.text).join('、')} 很少用。`, voice: `框出来的${zhCount(RARE_N)}个,很少用。` },
    ],
  },
  {
    id: 'stem', suffix: '词干名词', article: 'die', hintZh: 'stell → Stelle', side: true,
    tags: [{ text: 'Stelle' }],
    note: '旁支:词干本身的名词(地方 · 职位),不计入',
    cues: [{ id: 's7.stem', text: '旁支:词干名词 die Stelle,地方、职位。', voice: '旁支,词干自己的名词,意思是地方、职位。' }],
  },
  {
    id: 'person', suffix: '指人', article: 'der', hintZh: '-er · 形容词名词', side: true,
    tags: [{ text: 'Hersteller' }, { text: 'Darsteller' }, { text: 'Aussteller' }, { text: 'Angestellte' }],
    note: '旁支:指人的名词,不计入',
    cues: [{ id: 's7.person', text: '指人:der Hersteller、der Darsteller。', voice: '指人的名词是阳性,比如厂家、演员。' }],
  },
  {
    id: 'inf', suffix: '名词化不定式', article: 'das', hintZh: '动词原形大写', side: true,
    tags: [{ text: 'Stellen' }, { text: 'Einstellen' }, { text: 'Abstellen' }],
    note: '示例:任何动词都能这样用,不计入',
    cues: [
      { id: 's7.inf', text: '原形直接当名词:das Einstellen。', voice: '动词原形直接当名词,是中性。' },
      { id: 's7.side', text: '这三条旁支,都不计入总数。' },
    ],
  },
];

export const S7_INTRO_CUES: VCue[] = [
  { id: 's7.intro', text: '名词化车间。' },
  { id: 's7.how', text: '这一集,几乎只用一条传送带。' },
];
export const S7_SUM_CUES: VCue[] = [
  { id: 's7.sum', text: '看构词,猜冠词:' },
  { id: 's7.sum.die', text: '-ung,一律 die;', voice: '这个词尾,一律阴性;' },
  { id: 's7.sum.der', text: '指人,der;', voice: '指人的,阳性;' },
  { id: 's7.sum.das', text: '原形当名词,das。', voice: '原形当名词,中性。' },
];
export const S7_CUES: VCue[] = [...S7_INTRO_CUES, ...STELLEN_LANES.flatMap((l) => l.cues), ...S7_SUM_CUES];
// hold:主线 19 张牌在前两句内冒出,count 后多停;每条道最后一句后留出看清的时间
export const S7 = layout(S7_CUES, {
  hold: {
    's7.how': 6,
    ...Object.fromEntries(STELLEN_LANES.map((l) => [l.cues[l.cues.length - 1].id, 12])),
    's7.ung.count': 10,
    's7.sum': 6, 's7.sum.die': 8, 's7.sum.der': 8, 's7.sum.das': 40,
  },
});

// ============ S8 回顾与预告 ============
// 数字卡(1 词干 / 19 动词 / 19 名词)→ 三集冠词比例条(stellen / geben / stehen)→ 原因 → 漂移例子 → 要点 → 预告 setzen。
// 数字全部从数据统计,前两集的冠词计数从 stehen.ts、geben.ts 导入。系列顺序(用户定):E09 setzen。
export const PREV_COUNTS: { stem: string; label: string; counts: Record<Article, number> }[] = [
  { stem: 'geben', label: '上集', counts: GEBEN_ARTICLE_COUNTS },
  { stem: 'stehen', label: 'E06', counts: STEHEN_ARTICLE_COUNTS },
];
export const NEXT_STEM = 'setzen';
export const DRIFT_EXAMPLES = STELLEN_PREFIXES.filter((p) => p.noun?.drift && ['vor', 'ein', 'unter'].includes(p.id));
export const S8_CUES: VCue[] = [
  { id: 's8.intro', text: '回顾一下这台机器。' },
  { id: 's8.stem', text: '一个词干 stellen,', voice: '一个词干,意思是让它站,' },
  { id: 's8.verbs', text: `${zhNum(PREFIX_COUNT)}个前缀,${zhNum(PREFIX_COUNT)}个动词,` },
  GAP_COUNT === 0
    ? { id: 's8.nouns', text: `${zhNum(NOUN_COUNT)}个名词,一个空位都没有。` }
    : { id: 's8.nouns', text: `${zhNum(NOUN_COUNT)}个名词,${zhCount(GAP_COUNT)}个空位。` },
  ALL_DIE
    ? { id: 's8.bar', text: '冠词全是 die。', voice: '全部是阴性。' }
    : { id: 's8.bar', text: `die 占了${zhNum(ARTICLE_COUNTS.die)}个。`, voice: `阴性占了${zhNum(ARTICLE_COUNTS.die)}个。` },
  { id: 's8.vs1', text: `上集 geben:die 占了${zhNum(GEBEN_ARTICLE_COUNTS.die)}个;`, voice: `上一集,阴性占了${zhNum(GEBEN_ARTICLE_COUNTS.die)}个;` },
  { id: 's8.vs2', text: `再往前 stehen:der 占了${zhNum(STEHEN_ARTICLE_COUNTS.der)}个。`, voice: `再往前一集,阳性占了${zhNum(STEHEN_ARTICLE_COUNTS.der)}个。` },
  { id: 's8.why', text: '前两集靠词干名词,这一集全靠 -ung。', voice: '前两集靠词干名词,这一集全靠一个词尾。' },
  { id: 's8.drift', text: '冠词不用猜,意思照样会漂。' },
  { id: 's8.key', text: '前缀改意思,构词定冠词。' },
  { id: 's8.next', text: `下一集:${NEXT_STEM}。`, voice: '下一集,换一个新词干。' },
  { id: 's8.next2', text: 'sitzen 是坐着,setzen 是让它坐。', voice: '一个是坐着,一个是让它坐。' },
];
export const S8 = layout(S8_CUES, {
  hold: { 's8.nouns': 6, 's8.bar': 10, 's8.vs2': 6, 's8.why': 16, 's8.drift': 30, 's8.key': 16, 's8.next2': 45 },
});

// 合成脚本读取的全部旁白(按场景);新场景做好后加进来
export const VOICE_SCENES: { scene: string; cues: VCue[] }[] = [
  { scene: 'S0', cues: S0_CUES },
  { scene: 'S1', cues: S1_CUES },
  { scene: 'S2', cues: S2_CUES },
  { scene: 'S3', cues: [...S3_INTRO_CUES, ...STELLEN_PIPES.flatMap(pipeCues), ...S3_OUTRO_CUES] },
  { scene: 'S4', cues: S4_CUES },
  { scene: 'S5', cues: S5_CUES },
  { scene: 'S6', cues: S6_CUES },
  { scene: 'S7', cues: S7_CUES },
  { scene: 'S8', cues: S8_CUES },
];
