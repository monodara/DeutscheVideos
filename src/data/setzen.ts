import { COLORS } from '../theme';
import type { Cue, Tempo } from './fahren';
import { ARTICLE_COUNTS as GEBEN_ARTICLE_COUNTS } from './geben';
import { ARTICLE_COUNTS as STEHEN_ARTICLE_COUNTS } from './stehen';
import { ARTICLE_COUNTS as STELLEN_ARTICLE_COUNTS } from './stellen';
import timingJson from './setzen-voice-timing.json';
import { makeLayout, zhCount, zhNum, type Laid, type Segment, type Timing, type VCue } from './voice';

// ============ E09 · setzen 词族 ============
// 21 个前缀:A 可分 11 · X 复合 2(voraus、zusammen)· B 不可分 6 · C 两可 2(über、durch)。
// 名词走两条传送带:词干变音 setz → satz 得到 der -satz(16 个),加 -ung 得到 die -setzung(17 个),共 33 个;
// 两种都没有的只有 wider(1 个空位)。
// DWDS 已核对(2026-12),释义与频度见 docs/setzen-facts-v0.1.md;分镜见 docs/setzen-storyboard-v0.1.md。
// 用户已定:删掉 unter;冷门名词(频度 ≤ 1)计入总数并标"少用";词频档位按建议。

export type { Cue, Tempo, VCue, Laid, Segment };
export { ARTICLE_COLOR, TEMPO_FRAMES } from './fahren';
export { zhCount, zhNum };

export type Article = 'der' | 'die' | 'das';
export type Zone = 'A' | 'X' | 'B' | 'C';
export const ZONES: Zone[] = ['A', 'X', 'B', 'C'];
export const ZONE_NAME: Record<Zone, string> = { A: '可分离', X: '复合前缀', B: '不可分离', C: '两可' };

export type SetzenNoun = {
  article: Article;
  text: string; // 'Umsatz'
  glossZh: string;
  rule: 'satz' | 'setzung';
  drift?: string; // '漂移:从"X"到"Y"'
  rare?: boolean; // DWDS 频度 ≤ 1,画面标"少用"
};

// C 区两种读法:重音位置、意思、分词;setzungSide 指 -setzung 名词对应哪一面
export type DualReading = { stress: string; meaningZh: string; participle: string };

export type SetzenPrefix = {
  id: string; // 与 COLORS.prefix 的键一致(B 区用 blackGold)
  zone: Zone;
  prefix: string;
  verb: string;
  color: string;
  meaningZh: string;
  tempo?: Tempo; // 仅 A 区
  dual?: { sep: DualReading; insep: DualReading; setzungSide: 'sep' | 'insep' }; // 仅 C 区
  satz?: SetzenNoun; // der -satz
  setzung?: SetzenNoun; // die -setzung
  extra?: { article: Article; text: string; glossZh: string }; // 不计入总数的特例(das Entsetzen)
};

const G = COLORS.prefix.blackGold;
const P = COLORS.prefix;
const satz = (text: string, glossZh: string, extra: Partial<SetzenNoun> = {}): SetzenNoun => ({ article: 'der', text, glossZh, rule: 'satz', ...extra });
const setzung = (text: string, glossZh: string, extra: Partial<SetzenNoun> = {}): SetzenNoun => ({ article: 'die', text, glossZh, rule: 'setzung', ...extra });

// 顺序 = 讲解顺序(A 区按词频分档)
export const SETZEN_PREFIXES: SetzenPrefix[] = [
  // ---- A 可分 11:常用 5 / 中速 3 / 快进 3 ----
  {
    id: 'ein', zone: 'A', prefix: 'ein', verb: 'einsetzen', color: P.ein, tempo: 'normal', meaningZh: '装入 · 投入 · 任命',
    satz: satz('Einsatz', '投入 · 出动 · 赌注'), setzung: setzung('Einsetzung', '任命 · 设立')
  },
  {
    id: 'um', zone: 'A', prefix: 'um', verb: 'umsetzen', color: P.um, tempo: 'normal', meaningZh: '挪位 · 转化 · 实施',
    satz: satz('Umsatz', '营业额', { drift: '漂移:从"换个地方放"到"营业额"' }), setzung: setzung('Umsetzung', '实施 · 落实')
  },
  {
    id: 'an', zone: 'A', prefix: 'an', verb: 'ansetzen', color: P.an, tempo: 'normal', meaningZh: '靠上 · 准备开始 · 安排',
    satz: satz('Ansatz', '思路 · 开端'), setzung: setzung('Ansetzung', '确定日期、人选 · 编目标目')
  },
  {
    id: 'ab', zone: 'A', prefix: 'ab', verb: 'absetzen', color: P.ab, tempo: 'normal', meaningZh: '摘下 · 放下 · 罢免',
    satz: satz('Absatz', '段落 · 鞋跟 · 销路', { drift: '漂移:从"放下来"到"段落、鞋跟"' }), setzung: setzung('Absetzung', '罢免 · 扣除')
  },
  {
    id: 'auf', zone: 'A', prefix: 'auf', verb: 'aufsetzen', color: P.auf, tempo: 'normal', meaningZh: '戴上 · 着陆 · 起草',
    satz: satz('Aufsatz', '作文 · 论文', { drift: '漂移:从"放上去"到"作文"' })
  },
  {
    id: 'aus', zone: 'A', prefix: 'aus', verb: 'aussetzen', color: P.aus, tempo: 'medium', meaningZh: '遗弃 · 使暴露 · 中断',
    satz: satz('Aussatz', '麻风病', { drift: '漂移:从"放到外面"到"麻风病"', rare: true }), setzung: setzung('Aussetzung', '遗弃 · 中止 · 缓刑')
  },
  {
    id: 'fest', zone: 'A', prefix: 'fest', verb: 'festsetzen', color: P.fest, tempo: 'medium', meaningZh: '规定 · 拘押',
    setzung: setzung('Festsetzung', '规定 · 确定')
  },
  {
    id: 'fort', zone: 'A', prefix: 'fort', verb: 'fortsetzen', color: P.fort, tempo: 'medium', meaningZh: '继续',
    satz: satz('Fortsatz', '突起(解剖)', { rare: true }), setzung: setzung('Fortsetzung', '继续 · 续集')
  },
  {
    id: 'vor', zone: 'A', prefix: 'vor', verb: 'vorsetzen', color: P.vor, tempo: 'fast', meaningZh: '往前放 · 端上',
    satz: satz('Vorsatz', '决心 · 故意', { drift: '漂移:从"放到前面"到"决心"' })
  },
  {
    id: 'zu', zone: 'A', prefix: 'zu', verb: 'zusetzen', color: P.zu, tempo: 'fast', meaningZh: '添加 · 折磨',
    satz: satz('Zusatz', '添加物 · 附注')
  },
  {
    id: 'bei', zone: 'A', prefix: 'bei', verb: 'beisetzen', color: P.bei, tempo: 'fast', meaningZh: '安葬 · 添加',
    satz: satz('Beisatz', '同位语', { rare: true }), setzung: setzung('Beisetzung', '葬礼', { drift: '漂移:从"放到旁边"到"葬礼"' })
  },
  // ---- X 复合 2 ----
  {
    id: 'voraus', zone: 'X', prefix: 'voraus', verb: 'voraussetzen', color: P.voraus, meaningZh: '以……为前提',
    setzung: setzung('Voraussetzung', '前提 · 条件')
  },
  {
    id: 'zusammen', zone: 'X', prefix: 'zusammen', verb: 'zusammensetzen', color: P.zusammen, meaningZh: '组装 · 由……组成',
    setzung: setzung('Zusammensetzung', '构成 · 复合词')
  },
  // ---- B 不可分 6 ----
  {
    id: 'be', zone: 'B', prefix: 'be', verb: 'besetzen', color: G, meaningZh: '占(座)· 安排人选 · 占领',
    satz: satz('Besatz', '镶边 · 放养量'), setzung: setzung('Besetzung', '演员阵容 · 占领')
  },
  {
    id: 'er', zone: 'B', prefix: 'er', verb: 'ersetzen', color: G, meaningZh: '替代 · 赔偿',
    satz: satz('Ersatz', '替代品 · 赔偿'), setzung: setzung('Ersetzung', '替换')
  },
  {
    id: 'ver', zone: 'B', prefix: 'ver', verb: 'versetzen', color: G, meaningZh: '调职 · 升级 · 典当 · 放鸽子',
    satz: satz('Versatz', '典当 · 错位'), setzung: setzung('Versetzung', '调动 · 升级')
  },
  {
    id: 'ent', zone: 'B', prefix: 'ent', verb: 'entsetzen', color: G, meaningZh: '惊骇 · 解围',
    satz: satz('Entsatz', '解围(军事)', { rare: true }), setzung: setzung('Entsetzung', '解围 · 撤职', { rare: true }),
    extra: { article: 'das', text: 'Entsetzen', glossZh: '惊恐' }
  },
  {
    id: 'zer', zone: 'B', prefix: 'zer', verb: 'zersetzen', color: G, meaningZh: '分解 · 瓦解',
    setzung: setzung('Zersetzung', '分解 · 瓦解')
  },
  { id: 'wider', zone: 'B', prefix: 'wider', verb: 'widersetzen', color: G, meaningZh: '反抗(sich ~)' },
  // ---- C 两可 2 ----
  {
    id: 'ueber', zone: 'C', prefix: 'über', verb: 'übersetzen', color: P.ueber, meaningZh: '摆渡 / 翻译',
    dual: {
      sep: { stress: 'ǘbersetzen', meaningZh: '摆渡 · 渡河', participle: 'übergesetzt' },
      insep: { stress: 'übersétzen', meaningZh: '翻译', participle: 'übersetzt' },
      setzungSide: 'insep',
    },
    satz: satz('Übersatz', '超排(排版)', { rare: true }), setzung: setzung('Übersetzung', '翻译 · 译本'),
  },
  {
    id: 'durch', zone: 'C', prefix: 'durch', verb: 'durchsetzen', color: P.durch, meaningZh: '贯彻 / 掺杂',
    dual: {
      sep: { stress: 'dúrchsetzen', meaningZh: '贯彻 · 实现', participle: 'durchgesetzt' },
      insep: { stress: 'durchsétzen', meaningZh: '掺杂 · 渗透', participle: 'durchsetzt' },
      setzungSide: 'sep',
    },
    satz: satz('Durchsatz', '吞吐量'), setzung: setzung('Durchsetzung', '贯彻 · 执行'),
  },
];

export const prefixesIn = (zone: Zone) => SETZEN_PREFIXES.filter((p) => p.zone === zone);
export const nounsOf = (p: SetzenPrefix): SetzenNoun[] => [p.satz, p.setzung].filter((n): n is SetzenNoun => !!n);
export const ALL_NOUNS: SetzenNoun[] = SETZEN_PREFIXES.flatMap(nounsOf);
export const PREFIX_COUNT = SETZEN_PREFIXES.length;
export const NOUN_COUNT = ALL_NOUNS.length;
export const SATZ_COUNT = SETZEN_PREFIXES.filter((p) => p.satz).length;
export const SETZUNG_COUNT = SETZEN_PREFIXES.filter((p) => p.setzung).length;
export const GAP_PREFIXES = SETZEN_PREFIXES.filter((p) => nounsOf(p).length === 0);
export const GAP_COUNT = GAP_PREFIXES.length;
export const RARE_COUNT = ALL_NOUNS.filter((n) => n.rare).length;

// 名词按冠词统计(S0 / S7 / S8 共用)
export const ARTICLE_COUNTS: Record<Article, number> = { der: 0, die: 0, das: 0 };
for (const n of ALL_NOUNS) ARTICLE_COUNTS[n.article]++;

// 漂移说明 '漂移:从"放到前面"到"决心"' → ['放到前面', '决心']
export const driftPair = (n: SetzenNoun): [string, string] | null => {
  const m = n.drift?.match(/从"(.+?)"到"(.+?)"/);
  return m ? [m[1], m[2]] : null;
};

// ============ 旁白:先配音,再定时长 ============
export const { layout, cueFrames } = makeLayout(timingJson as Timing);

// ============ S0 冷开场 ============
// 先接上集预告:sitzen 自己坐着 → setzen 让它坐;点明 stehen / stellen 也是这样一对。
// 再出 21 格:每格一个动词、两个名词槽(der / die);数字从数据统计。
export const S0_CUES: VCue[] = [
  { id: 's0.prev', text: 'sitzen:人自己坐着。', voice: '一个人,自己坐着。' },
  { id: 's0.verb', text: 'setzen:让它坐下,把它放好。', voice: '这一集,让它坐下,把它放好。' },
  { id: 's0.pair', text: 'stehen 和 stellen,也是这样一对。', voice: '上一集的站着和让它站,也是这样一对。' },
  { id: 's0.prefix', text: '给它加上前缀,' },
  { id: 's0.count', text: `${zhNum(PREFIX_COUNT)}个前缀,${zhNum(PREFIX_COUNT)}个动词。` },
  NOUN_COUNT > PREFIX_COUNT
    ? { id: 's0.nouns', text: `名词有${zhNum(NOUN_COUNT)}个,比动词还多。` }
    : { id: 's0.nouns', text: `名词有${zhNum(NOUN_COUNT)}个。` },
  { id: 's0.two', text: '因为名词有两个出口:' },
  { id: 's0.der', text: `一边是 der,${zhNum(ARTICLE_COUNTS.der)}个;`, voice: `一边是阳性,${zhNum(ARTICLE_COUNTS.der)}个;` },
  { id: 's0.die', text: `一边是 die,${zhNum(ARTICLE_COUNTS.die)}个。`, voice: `一边是阴性,${zhNum(ARTICLE_COUNTS.die)}个。` },
  { id: 's0.gaps', text: `只有${zhCount(GAP_COUNT)}个前缀,一个名词都没有。` },
  { id: 's0.next', text: '我们逐个来看。' },
];
// hold:小人被放到椅子上约需 30 帧;der / die 两组各闪一下
export const S0 = layout(S0_CUES, { hold: { 's0.verb': 16, 's0.pair': 8, 's0.der': 8, 's0.die': 8, 's0.gaps': 12 } });

// ============ S1 造词机:setzen + um → umsetzen;名词机两个出口 → der Umsatz / die Umsetzung ============
// 用户已定:S1 用 umsetzen(两个名词意思分家最鲜明)。
export const S1_DEMO = SETZEN_PREFIXES.find((p) => p.id === 'um')!;
export const S1_CUES: VCue[] = [
  { id: 's1.machine', text: '这是一台造词机。' },
  { id: 's1.stem', text: '放进词干 setzen,', voice: '放进一个词干,' },
  { id: 's1.prefix', text: '装上前缀 um-,', voice: '装上一个前缀,' },
  { id: 's1.verb', text: '出来新动词 umsetzen:实施、挪位。', voice: '出来一个新动词,意思是实施,也指挪位置。' },
  { id: 's1.split', text: '这一集,名词机有两个出口。' },
  { id: 's1.satz', text: '上口:元音换成 a,der Umsatz,', voice: '上面的出口,元音换一下,得到一个阳性名词,' },
  { id: 's1.satz.mean', text: '意思是营业额;' },
  { id: 's1.setzung', text: '下口:加上 -ung,die Umsetzung,', voice: '下面的出口,加一个词尾,得到一个阴性名词,' },
  { id: 's1.setzung.mean', text: '意思是实施。' },
  { id: 's1.theme', text: '同一个动词,两个名词,意思分家。' },
];
// hold:前缀落进机器约 40 帧;两个出口之间留出看清的停顿;最后的四集对比条多停一会儿
export const S1 = layout(S1_CUES, { hold: { 's1.prefix': 12, 's1.split': 10, 's1.satz.mean': 14, 's1.setzung.mean': 14, 's1.theme': 30 } });

// ============ S2 三区地图:A 11(+ 复合 2)/ B 6 / C 2 ============
export const S2_CUES: VCue[] = [
  { id: 's2.intro', text: '整台机器分成三个区。' },
  { id: 's2.a', text: `A区:${zhNum(prefixesIn('A').length)}个可分前缀。` },
  { id: 's2.x', text: `旁边还有${zhCount(prefixesIn('X').length)}个复合前缀,也能分开。` },
  { id: 's2.b', text: `B区:${zhNum(prefixesIn('B').length)}个不可分前缀,` },
  { id: 's2.b2', text: '像黑盒,只看结果。' },
  { id: 's2.c', text: `C区:${zhCount(prefixesIn('C').length)}个前缀,` },
  { id: 's2.c2', text: '能分也能不分,意思不一样。' },
  { id: 's2.next', text: '先从 A 区开始。' },
];
export const S2 = layout(S2_CUES, { hold: { 's2.c2': 10 } });

// ============ S3 A 区 + X 区:总览 → 逐根放大 → 回总览点亮名词 ============
// 镜头时长由配音决定;tempo 只决定放大到多大。A 区 11 根沿用 E08 的十一个方位(um 用 nach 的位置,
// fort 用 dar 的位置,bei 用 her 的位置);X 区 2 根不画进总览,只在 A 区之后快进放大。
// 每根管末端两个名词槽:上 der -satz,下 die -setzung;缺的那个画虚线空槽。

export type PipeGeom = {
  path: string;
  end: { x: number; y: number; angle: number };
  capsule: { x: number; y: number };
  label: { x: number; y: number; anchor: 'start' | 'middle' | 'end' };
  double?: boolean; // 双线管(本集不用,与共用的总览组件保持一致)
};

// 一根管道镜头里的旁白:act = 动作场景,verb = 动词与意思,satz / setzung = 两个名词,empty = 点明空槽
export type PipeNarr = { act: VCue; verb?: VCue; satz?: VCue; setzung?: VCue; empty?: VCue };

export type SetzenPipe = SetzenPrefix & {
  tempo: Tempo;
  geom?: PipeGeom; // X 区没有
  narr: PipeNarr;
  captionZh: string; // 场景卡下方一行解释
};

const GEOM: Record<string, PipeGeom> = {
  auf: { path: 'M800 390V172', end: { x: 800, y: 172, angle: -90 }, capsule: { x: 800, y: 300 }, label: { x: 892, y: 200, anchor: 'start' } },
  an: { path: 'M890 410H1000V250H1088', end: { x: 1088, y: 250, angle: 0 }, capsule: { x: 1000, y: 330 }, label: { x: 1160, y: 256, anchor: 'start' } },
  aus: { path: 'M710 405H620V250H472', end: { x: 472, y: 250, angle: 180 }, capsule: { x: 620, y: 300 }, label: { x: 460, y: 256, anchor: 'end' } },
  zu: { path: 'M890 490H1000V640H1090', end: { x: 1090, y: 640, angle: 0 }, capsule: { x: 1000, y: 568 }, label: { x: 1130, y: 646, anchor: 'start' } },
  vor: { path: 'M890 450H1292', end: { x: 1292, y: 450, angle: 0 }, capsule: { x: 1090, y: 450 }, label: { x: 1304, y: 456, anchor: 'start' } },
  fest: { path: 'M710 485H560V660H522', end: { x: 522, y: 660, angle: 180 }, capsule: { x: 560, y: 570 }, label: { x: 508, y: 666, anchor: 'end' } },
  ab: { path: 'M800 510V690Q800 812 872 812', end: { x: 872, y: 812, angle: 0 }, capsule: { x: 800, y: 600 }, label: { x: 884, y: 782, anchor: 'start' } },
  bei: { path: 'M735 510V760H622', end: { x: 622, y: 760, angle: 180 }, capsule: { x: 692, y: 760 }, label: { x: 610, y: 766, anchor: 'end' } },
  ein: { path: 'M710 440H398', end: { x: 398, y: 440, angle: 180 }, capsule: { x: 545, y: 440 }, label: { x: 274, y: 432, anchor: 'middle' } },
  um: { path: 'M725 390V140H430', end: { x: 430, y: 140, angle: 180 }, capsule: { x: 725, y: 250 }, label: { x: 420, y: 146, anchor: 'end' } },
  fort: { path: 'M865 390V110H1150', end: { x: 1150, y: 110, angle: 0 }, capsule: { x: 865, y: 250 }, label: { x: 1170, y: 116, anchor: 'start' } },
};

type PipeExtra = { captionZh: string; narr: PipeNarr };
const PIPE_EXTRA: Record<string, PipeExtra> = {
  ein: {
    captionZh: '把零件装进机器',
    narr: {
      act: { id: 's3.ein.act', text: '第一根 ein:装进去。', voice: '第一根,装进去。' },
      verb: { id: 's3.ein.verb', text: 'einsetzen:装入、投入,也指任命。', voice: '意思是装入、投入,也指任命。' },
      satz: { id: 's3.ein.satz', text: 'der Einsatz:投入、出动、赌注。', voice: '阳性名词是投入、出动,也是赌注。' },
      setzung: { id: 's3.ein.setzung', text: 'die Einsetzung:任命、设立。', voice: '阴性名词是任命和设立。' },
    },
  },
  um: {
    captionZh: '把花盆换个地方放',
    narr: {
      act: { id: 's3.um.act', text: 'um:换个地方放。', voice: '换个地方放。' },
      verb: { id: 's3.um.verb', text: 'umsetzen:挪位,也是实施、转化。', voice: '意思是挪位置,也是实施和转化。' },
      satz: { id: 's3.um.satz', text: 'der Umsatz:营业额。', voice: '阳性名词是营业额,已经漂远了。' },
      setzung: { id: 's3.um.setzung', text: 'die Umsetzung:实施。', voice: '阴性名词是实施。' },
    },
  },
  an: {
    captionZh: '笔尖碰到纸,准备开始写',
    narr: {
      act: { id: 's3.an.act', text: 'an:靠上去,准备开始。', voice: '靠上去。笔尖碰到纸,准备开始。' },
      verb: { id: 's3.an.verb', text: 'ansetzen:靠上、着手,也指安排。', voice: '意思是靠上和着手,也指安排日期。' },
      satz: { id: 's3.an.satz', text: 'der Ansatz:思路、开端。', voice: '阳性名词是思路和开端。' },
      setzung: { id: 's3.an.setzung', text: 'die Ansetzung:确定日期、人选。', voice: '阴性名词是确定日期或人选,比较正式。' },
    },
  },
  ab: {
    captionZh: '把箱子放下来',
    narr: {
      act: { id: 's3.ab.act', text: 'ab:拿下来,放下。', voice: '拿下来,放下。' },
      verb: { id: 's3.ab.verb', text: 'absetzen:摘下、放下,也指罢免。', voice: '意思是摘下、放下,也指罢免。' },
      satz: { id: 's3.ab.satz', text: 'der Absatz:段落、鞋跟、销路。', voice: '阳性名词是段落,也是鞋跟和销路。' },
      setzung: { id: 's3.ab.setzung', text: 'die Absetzung:罢免。', voice: '阴性名词是罢免。' },
    },
  },
  auf: {
    captionZh: '把帽子戴到头上',
    narr: {
      act: { id: 's3.auf.act', text: 'auf:往上放,戴上帽子。', voice: '往上放。戴上帽子。' },
      verb: { id: 's3.auf.verb', text: 'aufsetzen:戴上,也指起草。', voice: '意思是戴上,也指起草文件。' },
      satz: { id: 's3.auf.satz', text: 'der Aufsatz:作文。', voice: '阳性名词是作文。' },
      empty: { id: 's3.auf.empty', text: 'die 那一格是空的。', voice: '阴性那一格,是空的。' },
    },
  },
  aus: {
    captionZh: '把箱子放到门外',
    narr: {
      act: { id: 's3.aus.act', text: 'aus:放到外面。', voice: '放到外面。' },
      verb: { id: 's3.aus.verb', text: 'aussetzen:遗弃,也指中断。', voice: '意思是遗弃,也指中断。' },
      satz: { id: 's3.aus.satz', text: 'der Aussatz:麻风病,少用。', voice: '阳性名词是麻风病,很少用。' },
      setzung: { id: 's3.aus.setzung', text: 'die Aussetzung:中止、缓刑。', voice: '阴性名词是中止和缓刑。' },
    },
  },
  fest: {
    captionZh: '在日历上把日期定下',
    narr: {
      act: { id: 's3.fest.act', text: 'fest:把日期定下来。', voice: '固定住。把日期定下来。' },
      verb: { id: 's3.fest.verb', text: 'festsetzen:规定。', voice: '意思是规定。' },
      setzung: { id: 's3.fest.setzung', text: 'die Festsetzung:规定;没有 -satz。', voice: '只有阴性名词,也是规定。' },
    },
  },
  fort: {
    captionZh: '读完一章,接着下一章',
    narr: {
      act: { id: 's3.fort.act', text: 'fort:接着往前。', voice: '接着往前。' },
      verb: { id: 's3.fort.verb', text: 'fortsetzen:继续。', voice: '意思是继续。' },
      satz: { id: 's3.fort.satz', text: 'der Fortsatz:突起,少用。', voice: '阳性名词是身体上的突起,很少用。' },
      setzung: { id: 's3.fort.setzung', text: 'die Fortsetzung:续集。', voice: '阴性名词是继续,也是续集。' },
    },
  },
  vor: {
    captionZh: '把一盘菜端到面前',
    narr: {
      act: { id: 's3.vor.act', text: 'vor:往前放,端上来。', voice: '往前放,端上来。' },
      satz: { id: 's3.vor.satz', text: 'der Vorsatz:决心。', voice: '阳性名词是决心,意思漂远了。' },
    },
  },
  zu: {
    captionZh: '往汤里加盐',
    narr: {
      act: { id: 's3.zu.act', text: 'zu:往里加,添加。', voice: '往里加。意思是添加。' },
      satz: { id: 's3.zu.satz', text: 'der Zusatz:添加物。', voice: '阳性名词是添加物。' },
    },
  },
  bei: {
    captionZh: '在墓碑旁放一束花',
    narr: {
      act: { id: 's3.bei.act', text: 'bei:安葬,也指添加。', voice: '意思是安葬,也指添加。' },
      satz: { id: 's3.bei.satz', text: 'der Beisatz:同位语,少用。', voice: '阳性名词是语法里的同位语,很少用。' },
      setzung: { id: 's3.bei.setzung', text: 'die Beisetzung:葬礼。', voice: '阴性名词是葬礼。' },
    },
  },
  voraus: {
    captionZh: '先打好地基,才能盖房',
    narr: {
      act: { id: 's3.voraus.act', text: '复合前缀 voraus:先放好。', voice: '再看两个复合前缀。第一个,预先放好。' },
      verb: { id: 's3.voraus.verb', text: 'voraussetzen:以……为前提。', voice: '意思是以此为前提。' },
      setzung: { id: 's3.voraus.setzung', text: 'die Voraussetzung:前提。', voice: '只有阴性名词,前提。' },
    },
  },
  zusammen: {
    captionZh: '把两块拼到一起',
    narr: {
      act: { id: 's3.zusammen.act', text: 'zusammen:拼到一起。', voice: '拼到一起。' },
      verb: { id: 's3.zusammen.verb', text: 'zusammensetzen:组装、组成。', voice: '意思是组装,也指由什么组成。' },
      setzung: { id: 's3.zusammen.setzung', text: 'die Zusammensetzung:构成。', voice: '只有阴性名词,构成,也指复合词。' },
    },
  },
};

export const SETZEN_PIPES: SetzenPipe[] = [...prefixesIn('A'), ...prefixesIn('X')].map((p) => ({
  ...p,
  tempo: p.tempo ?? 'fast',
  geom: GEOM[p.id],
  ...PIPE_EXTRA[p.id],
}));
export const A_PIPES = SETZEN_PIPES.filter((p) => p.zone === 'A');

export const pipeCues = (p: SetzenPipe): VCue[] =>
  [p.narr.act, p.narr.verb, p.narr.satz, p.narr.setzung, p.narr.empty].filter((c): c is VCue => !!c);

const A_COUNT = prefixesIn('A').length;
const A_SATZ = prefixesIn('A').filter((p) => p.satz).length;
const A_SETZUNG = prefixesIn('A').filter((p) => p.setzung).length;
const NORMAL_N = SETZEN_PIPES.filter((p) => p.tempo === 'normal').length;

export const S3_INTRO_CUES: VCue[] = [
  { id: 's3.intro.verb', text: 'setzen:让它坐,把它放好。', voice: '这个动词,意思是让它坐,把它放好。' },
  { id: 's3.intro.pipes', text: `它有${zhNum(A_COUNT)}根可分前缀的管道,` },
  { id: 's3.intro.two', text: '每根管道末端,有两个名词槽。' },
  { id: 's3.intro.first', text: `先看最常用的${zhNum(NORMAL_N)}根。` },
];
export const S3_OUTRO_CUES: VCue[] = [
  { id: 's3.outro.count', text: `${zhNum(A_COUNT)}根管,${zhNum(A_COUNT)}个新动词,` },
  { id: 's3.outro.nouns', text: `der ${zhNum(A_SATZ)}个,die ${zhNum(A_SETZUNG)}个。`, voice: `阳性${zhNum(A_SATZ)}个,阴性${zhNum(A_SETZUNG)}个。` },
  { id: 's3.outro.drift', text: '黄色的几个,意思都漂远了。' },
];

// 总览:管道逐根伸出约需 30 + 10×24 + 36 帧;收尾:名词逐个点亮约需 12 + 10×14 + 14 帧
export const S3_INTRO = layout(S3_INTRO_CUES, { min: 340 });
export const S3_SHOTS = SETZEN_PIPES.map((pipe) => ({ pipe, laid: layout(pipeCues(pipe), { lead: 18 }) }));
export const S3_OUTRO = layout(S3_OUTRO_CUES, { min: 210, hold: { 's3.outro.nouns': 16, 's3.outro.drift': 30 } });

// S3 内部时间轴:开场 → 13 个镜头 → 收尾。start 为相对 S3 起点的帧数。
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

// ============ S4 拆装时刻:aufsetzen ============
// 用户已定:用 aufsetzen(Ich setze die Brille auf.)。例句数据在 src/data/words.ts(沿用原 E03 的条目)。
// SeparationMoment 的三个阶段固定在第 20 / 295 / 515 帧出现;每个阶段的第一句用 minAt 等画面出来再说。
export const SEP_WORD_ID = 'aufsetzen';
export const S4_CUES: VCue[] = [
  { id: 's4.intro', text: `A区${zhNum(prefixesIn('A').length)}根管道,都是可分前缀。`, minAt: 20 },
  { id: 's4.jump', text: '前缀在句子里会跳开。' },
  { id: 's4.wrong', text: '像这样留在原位,德语不答应。' },
  { id: 's4.v2', text: '动词词干站第二位,', minAt: 300 },
  { id: 's4.end', text: '前缀跳到句尾,' },
  { id: 's4.mid', text: 'die Brille 夹在中间。', voice: '眼镜夹在中间。' },
  { id: 's4.stress', text: '可分前缀要重读。' },
  { id: 's4.past', text: '完成时里,ge 钻进中间。', voice: '完成时里,有个音节钻进中间。', minAt: 520 },
  { id: 's4.aux', text: '助动词用 haben,和上集一样;', voice: '助动词和上集一样;' },
  { id: 's4.regular', text: '规则动词,分词以 -t 结尾。', voice: '这个动词是规则变化,分词很好记。' },
];
export const S4 = layout(S4_CUES, { min: 720 });

// ============ S5 B 区:6 个黑盒,wider 卡住(本集唯一空位) ============
// 每个黑盒:verb = 动词与意思(芯片落入、出口卡弹出),noun = 名词(两个名词槽亮起),
// more = 附加句(ent 弹出 das Entsetzen、wider 点明空位)。
// cardZh 是出口卡上的短释义,feelZh 只写在黑盒上;两者配音都不读。
export type BlackBox = SetzenPrefix & {
  feelZh: string;
  cardZh: string;
  jam?: boolean; // 卡住冒烟:没有名词
  narr: { verb: VCue; noun: VCue; more?: VCue[] };
};

const BOX_EXTRA: Record<string, Omit<BlackBox, keyof SetzenPrefix>> = {
  be: {
    feelZh: '占上 · 填满', cardZh: '占座 · 占领',
    narr: {
      verb: { id: 's5.be.verb', text: 'be-:besetzen,占座、占领。', voice: '第一个,意思是占座,也是占领。' },
      noun: { id: 's5.be.noun', text: 'der Besatz 镶边,die Besetzung 阵容。', voice: '两个名词:衣服的镶边,和演员阵容。' },
    },
  },
  er: {
    feelZh: '顶上空位', cardZh: '替代 · 赔偿',
    narr: {
      verb: { id: 's5.er.verb', text: 'er-:ersetzen,替代、赔偿。', voice: '下一个,意思是替代,也是赔偿。' },
      noun: { id: 's5.er.noun', text: 'der Ersatz 替代品,die Ersetzung 替换。', voice: '名词是替代品,和替换。' },
    },
  },
  ver: {
    feelZh: '换到别处', cardZh: '调职 · 升级',
    narr: {
      verb: { id: 's5.ver.verb', text: 'ver-:versetzen,调职;学生升级。', voice: '意思是调职;学生升级也用它。' },
      noun: { id: 's5.ver.noun', text: 'der Versatz 典当,die Versetzung 调动。', voice: '名词是典当,和调动。' },
    },
  },
  ent: {
    feelZh: '吓离原样', cardZh: '使惊骇',
    narr: {
      verb: { id: 's5.ent.verb', text: 'ent-:entsetzen,让人惊骇。', voice: '意思是让人惊骇。' },
      noun: { id: 's5.ent.noun', text: '两个名词都少用。' },
      more: [
        { id: 's5.ent.extra', text: '常用的是 das Entsetzen,惊恐。', voice: '常用的反而是动词原形当名词,意思是惊恐。' },
        { id: 's5.ent.skip', text: '动词原形当名词,不计入总数。', voice: '它是动词原形,不计入总数。' },
      ],
    },
  },
  zer: {
    feelZh: '散成碎块', cardZh: '分解 · 瓦解',
    narr: {
      verb: { id: 's5.zer.verb', text: 'zer-:zersetzen,分解、瓦解。', voice: '意思是分解,也指瓦解。' },
      noun: { id: 's5.zer.noun', text: '名词只有 die Zersetzung。', voice: '名词只有阴性的一个,分解。' },
    },
  },
  wider: {
    feelZh: '', cardZh: '反抗(sich ~)', jam: true,
    narr: {
      verb: { id: 's5.wider.verb', text: 'wider-:管子卡住了。', voice: '最后一个,管子卡住了。' },
      noun: { id: 's5.wider.noun', text: 'sich widersetzen 反抗,没有名词。', voice: '动词是反抗,却没有名词。' },
      more: [{ id: 's5.wider.gap', text: '这是本集唯一的空位。' }],
    },
  },
};

export const BLACK_BOXES: BlackBox[] = prefixesIn('B').map((p) => ({ ...p, ...BOX_EXTRA[p.id] }));
export const boxCues = (b: BlackBox): VCue[] => [b.narr.verb, b.narr.noun, ...(b.narr.more ?? [])];
const B_NOUNS = BLACK_BOXES.flatMap(nounsOf);
const B_DER = B_NOUNS.filter((n) => n.article === 'der').length;
const B_DIE = B_NOUNS.filter((n) => n.article === 'die').length;

export const S5_INTRO_CUES: VCue[] = [
  { id: 's5.intro', text: `B区${zhNum(BLACK_BOXES.length)}个不可分前缀,是黑盒。` },
  { id: 's5.look', text: '看不见里面,只看出口。' },
];
export const S5_SUM_CUES: VCue[] = [
  {
    id: 's5.sum',
    text: `B区${zhNum(B_NOUNS.length)}个名词:der ${zhNum(B_DER)}个,die ${zhNum(B_DIE)}个。`,
    voice: `B区${zhNum(B_NOUNS.length)}个名词:阳性${zhNum(B_DER)}个,阴性${zhNum(B_DIE)}个。`,
  },
];
export const S5_RULE_CUES: VCue[] = [
  { id: 's5.rules', text: '不可分前缀有三个标志:' },
  { id: 's5.r1', text: '不重读,' },
  { id: 's5.r2', text: '不跳尾,' },
  { id: 's5.r3', text: '分词里没有 ge。', voice: '分词里没有那个音节。' },
];
export const S5_CUES: VCue[] = [
  ...S5_INTRO_CUES,
  ...BLACK_BOXES.flatMap(boxCues),
  ...S5_SUM_CUES,
  ...S5_RULE_CUES,
];
// hold:名词句后停一会儿看清两个名词槽;三个标志之间留出卡片入场时间
export const S5 = layout(S5_CUES, {
  hold: {
    ...Object.fromEntries(BLACK_BOXES.map((b) => [b.narr.noun.id, 10])),
    's5.look': 10, 's5.ent.skip': 10, 's5.wider.gap': 14, 's5.sum': 16,
    's5.rules': 6, 's5.r1': 12, 's5.r2': 12, 's5.r3': 40,
  },
});

// ============ S6 C 区:2 根双面管(über、durch) ============
// 每根四句:sep = 可分读法(重音在前缀),insep = 翻面后的不可分读法(重音在词干),
// noun = -setzung 名词落在哪一面(setzungSide),satz = der -satz 名词(小字,不分面)。
// 读法、分词与 setzungSide 来自 SETZEN_PREFIXES 的 dual 字段(DWDS 已核对)。
export type DualItem = SetzenPrefix & { narr: { sep: VCue; insep: VCue; noun: VCue; satz: VCue } };

const DUAL_NARR: Record<string, DualItem['narr']> = {
  ueber: {
    sep: { id: 's6.ueber.sep', text: 'ÜBERsetzen,重音在前缀:摆渡过河。', voice: '第一根,重音在前面,意思是摆渡过河。' },
    insep: { id: 's6.ueber.insep', text: '翻面:überSÉTZen,翻译。', voice: '翻过来,重音在后面,意思是翻译。' },
    noun: { id: 's6.ueber.noun', text: 'die Übersetzung,来自不可分那面。', voice: '名词翻译,来自不可分的那一面。' },
    satz: { id: 's6.ueber.satz', text: 'der Übersatz 也有,但少用。', voice: '另一个名词也有,但很少用。' },
  },
  durch: {
    sep: { id: 's6.durch.sep', text: 'DURCHsetzen,重音在前缀:贯彻。', voice: '第二根,重音在前面,意思是贯彻,把计划推行下去。' },
    insep: { id: 's6.durch.insep', text: '翻面:durchSÉTZen,掺杂。', voice: '翻过来,意思是掺杂,里面混满了别的东西。' },
    noun: { id: 's6.durch.noun', text: 'die Durchsetzung,来自可分那面。', voice: '名词贯彻,来自可分的那一面。' },
    satz: { id: 's6.durch.satz', text: 'der Durchsatz,吞吐量。', voice: '另一个名词,是吞吐量。' },
  },
};

export const DUAL_ITEMS: DualItem[] = prefixesIn('C').map((p) => ({ ...p, narr: DUAL_NARR[p.id] }));
const SIDES_DIFFER = new Set(DUAL_ITEMS.map((d) => d.dual!.setzungSide)).size > 1;

export const S6_INTRO_CUES: VCue[] = [
  { id: 's6.intro', text: `最后${zhCount(DUAL_ITEMS.length)}个前缀,可分也可不分。` },
  { id: 's6.face', text: '每根管子有两面,' },
  { id: 's6.key', text: '看重音落在哪儿。' },
];
export const S6_OUTRO_CUES: VCue[] = [
  SIDES_DIFFER
    ? { id: 's6.outro.side', text: '两根管,名词落在不同的面。' }
    : { id: 's6.outro.side', text: '名词跟哪一面,要一个个记。' },
  { id: 's6.outro', text: '重音,就是翻面的开关。' },
];
export const S6_CUES: VCue[] = [
  ...S6_INTRO_CUES,
  ...DUAL_ITEMS.flatMap((d) => [d.narr.sep, d.narr.insep, d.narr.noun, d.narr.satz]),
  ...S6_OUTRO_CUES,
];
// hold:可分句后留出翻面前的停顿,名词句后让卡片看清
export const S6 = layout(S6_CUES, {
  hold: {
    's6.key': 10,
    ...Object.fromEntries(DUAL_ITEMS.flatMap((d) => [[d.narr.sep.id, 8], [d.narr.satz.id, 14]])),
    's6.outro': 30,
  },
});

// ============ S7 名词化车间:2 条主线并排 + 1 条旁支 ============
// 主线 der -satz(16)、die -setzung(17)全部从 SETZEN_PREFIXES 统计,按前缀顺序排,三行排开。
// 成对:同一前缀两条线都有名词;KEY_PAIRS 在 s7.pair.key 时连线。
// 旁支是虚线示例,不计入:指人 der -er、名词化不定式 das。
export type LaneTag = { text: string; article: Article; prefixId: string; drift?: boolean; rare?: boolean };
export type SetzenLane = {
  id: 'satz' | 'setzung' | 'side';
  suffix: string; // 左侧章上的字
  article?: Article; // 主线的统一冠词;旁支每张牌自带冠词
  hintZh: string;
  tags: LaneTag[];
  note?: string;
  side?: boolean;
  cues: VCue[]; // 第一句开始时激活;名词牌在前两句内依次出现
};

const laneTags = (rule: 'satz' | 'setzung'): LaneTag[] =>
  SETZEN_PREFIXES.flatMap((p) => {
    const n = rule === 'satz' ? p.satz : p.setzung;
    return n ? [{ text: n.text, article: n.article, prefixId: p.id, drift: !!n.drift, rare: !!n.rare }] : [];
  });
const SATZ_TAGS = laneTags('satz');
const SETZUNG_TAGS = laneTags('setzung');
const allArt = (tags: LaneTag[], a: Article) => tags.every((t) => t.article === a);
export const PAIR_IDS = SETZEN_PREFIXES.filter((p) => p.satz && p.setzung).map((p) => p.id);
export const KEY_PAIRS = ['ein', 'um', 'ab', 'er'];
const RARE_TAGS = [...SATZ_TAGS, ...SETZUNG_TAGS].filter((t) => t.rare);

export const SETZEN_LANES: SetzenLane[] = [
  {
    id: 'satz', suffix: 'setz→satz', article: 'der', hintZh: '词干变音', tags: SATZ_TAGS,
    cues: [
      { id: 's7.satz', text: '主线一:词干变音,der -satz。', voice: '第一条,词干里的元音变一下,变成阳性。' },
      allArt(SATZ_TAGS, 'der')
        ? { id: 's7.satz.count', text: `${zhNum(SATZ_TAGS.length)}个名词,全是 der。`, voice: `${zhNum(SATZ_TAGS.length)}个名词,全是阳性。` }
        : { id: 's7.satz.count', text: `${zhNum(SATZ_TAGS.length)}个名词,大多是 der。`, voice: `${zhNum(SATZ_TAGS.length)}个名词,大多是阳性。` },
    ],
  },
  {
    id: 'setzung', suffix: '-ung', article: 'die', hintZh: '加词尾', tags: SETZUNG_TAGS,
    cues: [
      { id: 's7.setzung', text: '主线二:加 -ung,die -setzung。', voice: '第二条,加一个词尾,变成阴性。' },
      allArt(SETZUNG_TAGS, 'die')
        ? { id: 's7.setzung.count', text: `${zhNum(SETZUNG_TAGS.length)}个名词,全是 die。`, voice: `${zhNum(SETZUNG_TAGS.length)}个名词,全是阴性。` }
        : { id: 's7.setzung.count', text: `${zhNum(SETZUNG_TAGS.length)}个名词,大多是 die。`, voice: `${zhNum(SETZUNG_TAGS.length)}个名词,大多是阴性。` },
      { id: 's7.pair', text: `${zhNum(PAIR_IDS.length)}个前缀,两条线都有名词。` },
      { id: 's7.pair.key', text: 'Umsatz 营业额,Umsetzung 实施。', voice: '比如营业额和实施,一对名词,意思分了家。' },
      { id: 's7.drift', text: '黄色的几个,意思已经漂远了。' },
      { id: 's7.rare', text: `框出来的${zhNum(RARE_TAGS.length)}个,很少用。` },
    ],
  },
  {
    id: 'side', suffix: '旁支', hintZh: '指人 · 原形当名词', side: true,
    tags: [
      { text: 'Übersetzer', article: 'der', prefixId: 'ueber' },
      { text: 'Besetzer', article: 'der', prefixId: 'be' },
      { text: 'Entsetzen', article: 'das', prefixId: 'ent' },
      { text: 'Einsetzen', article: 'das', prefixId: 'ein' },
    ],
    note: '旁支:指人的 -er、动词原形当名词,不计入',
    cues: [
      { id: 's7.side.person', text: '旁支:指人的 der Übersetzer,', voice: '旁支:指人的名词是阳性,比如译者;' },
      { id: 's7.side.inf', text: '原形当名词:das Entsetzen。', voice: '动词原形当名词,是中性。' },
      { id: 's7.side.skip', text: '旁支都不计入总数。' },
    ],
  },
];

export const S7_INTRO_CUES: VCue[] = [
  { id: 's7.intro', text: '名词化车间。' },
  { id: 's7.how', text: '这一集,两条传送带并排。' },
];
export const S7_SUM_CUES: VCue[] = [
  { id: 's7.sum', text: '看构词,猜冠词:' },
  { id: 's7.sum.der', text: '变音的 -satz,der;', voice: '变音的,阳性;' },
  { id: 's7.sum.die', text: '-ung,一律 die;', voice: '加词尾的,一律阴性;' },
  { id: 's7.sum.das', text: '原形当名词,das。', voice: '原形当名词,中性。' },
];
export const S7_CUES: VCue[] = [...S7_INTRO_CUES, ...SETZEN_LANES.flatMap((l) => l.cues), ...S7_SUM_CUES];
export const S7 = layout(S7_CUES, {
  hold: {
    's7.how': 6, 's7.satz.count': 10, 's7.setzung.count': 10, 's7.pair': 6, 's7.pair.key': 20,
    's7.drift': 14, 's7.rare': 14, 's7.side.skip': 12,
    's7.sum': 6, 's7.sum.der': 8, 's7.sum.die': 8, 's7.sum.das': 40,
  },
});

// ============ S8 回顾与预告 ============
// 数字卡(1 词干 / 21 动词 / 33 名词)→ 四集冠词比例条 → 原因 → der Satz 多义彩蛋 → 要点 → 预告 nehmen。
// 数字全部从数据统计,前三集的冠词计数从 stehen.ts、geben.ts、stellen.ts 导入。系列顺序(用户定):E10 nehmen。
const topArticle = (c: Record<Article, number>): Article => (['der', 'die', 'das'] as Article[]).reduce((m, a) => (c[a] > c[m] ? a : m), 'der');
const ART_ZH: Record<Article, string> = { der: '阳性', die: '阴性', das: '中性' };
export const PREV_COUNTS: { stem: string; label: string; counts: Record<Article, number> }[] = [
  { stem: 'stehen', label: 'E06', counts: STEHEN_ARTICLE_COUNTS },
  { stem: 'geben', label: 'E07', counts: GEBEN_ARTICLE_COUNTS },
  { stem: 'stellen', label: 'E08', counts: STELLEN_ARTICLE_COUNTS },
];
const prevCue = (k: number, voiceLabel: string): VCue => {
  const pc = PREV_COUNTS[k];
  const top = topArticle(pc.counts);
  const total = pc.counts.der + pc.counts.die + pc.counts.das;
  const all = pc.counts[top] === total;
  return all
    ? { id: `s8.vs${k + 1}`, text: `${pc.label} ${pc.stem}:全是 ${top};`, voice: `${voiceLabel},全是${ART_ZH[top]};` }
    : { id: `s8.vs${k + 1}`, text: `${pc.label} ${pc.stem}:${top} ${zhNum(pc.counts[top])}个;`, voice: `${voiceLabel},${ART_ZH[top]}${zhNum(pc.counts[top])}个;` };
};
export const NEXT_STEM = 'nehmen';
// der Satz 的义项(DWDS,见 docs/setzen-facts-v0.1.md);词干名词,不计入 33
export const SATZ_SENSES = ['句子', '定理', '排版', '沉淀物', '费率', '乐章', '(网球)盘', '一套', '跳跃'];
export const S8_CUES: VCue[] = [
  { id: 's8.intro', text: '回顾一下这台机器。' },
  { id: 's8.stem', text: '一个词干 setzen,', voice: '一个词干,意思是让它坐,' },
  { id: 's8.verbs', text: `${zhNum(PREFIX_COUNT)}个前缀,${zhNum(PREFIX_COUNT)}个动词,` },
  { id: 's8.nouns', text: `${zhNum(NOUN_COUNT)}个名词,${zhCount(GAP_COUNT)}个空位。` },
  {
    id: 's8.bar',
    text: `der ${zhNum(ARTICLE_COUNTS.der)}个,die ${zhNum(ARTICLE_COUNTS.die)}个,几乎对半。`,
    voice: `阳性${zhNum(ARTICLE_COUNTS.der)}个,阴性${zhNum(ARTICLE_COUNTS.die)}个,几乎对半。`,
  },
  prevCue(0, '第六集'),
  prevCue(1, '第七集'),
  prevCue(2, '上一集'),
  { id: 's8.why', text: '这一集两条传送带都走,所以对半分。' },
  { id: 's8.satz', text: `光是 der Satz,就有${zhNum(SATZ_SENSES.length)}个意思。`, voice: `光是词干名词,就有${zhNum(SATZ_SENSES.length)}个意思。` },
  { id: 's8.key', text: '前缀改意思,构词定冠词。' },
  { id: 's8.next', text: `下一集:${NEXT_STEM}。`, voice: '下一集,换一个新词干。' },
  { id: 's8.next2', text: 'nehmen 是拿,看它能造出多少词。', voice: '意思是拿,看它能造出多少词。' },
];
export const S8 = layout(S8_CUES, {
  hold: { 's8.nouns': 6, 's8.bar': 10, 's8.vs3': 6, 's8.why': 12, 's8.satz': 40, 's8.key': 16, 's8.next2': 45 },
});

// 合成脚本读取的全部旁白(按场景);新场景做好后加进来
export const VOICE_SCENES: { scene: string; cues: VCue[] }[] = [
  { scene: 'S0', cues: S0_CUES },
  { scene: 'S1', cues: S1_CUES },
  { scene: 'S2', cues: S2_CUES },
  { scene: 'S3', cues: [...S3_INTRO_CUES, ...SETZEN_PIPES.flatMap(pipeCues), ...S3_OUTRO_CUES] },
  { scene: 'S4', cues: S4_CUES },
  { scene: 'S5', cues: S5_CUES },
  { scene: 'S6', cues: S6_CUES },
  { scene: 'S7', cues: S7_CUES },
  { scene: 'S8', cues: S8_CUES },
];
