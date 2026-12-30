import { COLORS } from '../theme';
import type { Cue, Tempo } from './fahren';
import timingJson from './geben-voice-timing.json';
import { ARTICLE_COUNTS as STEHEN_ARTICLE_COUNTS } from './stehen';
import { makeLayout, zhCount, zhNum, type Laid, type Segment, type Timing, type VCue } from './voice';

// ============ E07 · geben 词族 ============
// 20 个前缀:A 可分 10(介词)· X 更多可分 4(heraus / wieder / hin 副词,durch 在 geben 里只可分)· B 不可分 6;
// C 两可为空(übergeben、umgeben 按 DWDS 只有不可分读法)。18 个名词,2 个空位(nach、mit)。
// 名词主线是词干名词 die Gabe(阴性),与 E06 的 der Stand 相反。
// DWDS 已核对:geben 词族条目;Durchgabe、Herausgabe、Wiedergabe。其余释义与词频档位来自作者知识。
// 用户确认:unter 进 B 区当"卡住"(动词 untergeben 已不用,名词 der Untergebene 还在);ver 的名词用 Vergabe。

export type { Cue, Tempo, VCue, Laid, Segment };
export { ARTICLE_COLOR, TEMPO_FRAMES } from './fahren';
export { zhCount, zhNum };

export type Article = 'der' | 'die' | 'das';
export type Zone = 'A' | 'X' | 'B'; // X = 更多可分前缀(S6)
export const ZONES: Zone[] = ['A', 'X', 'B'];
export const ZONE_NAME: Record<Zone, string> = { A: '可分离', X: '更多可分', B: '不可分离' };

export type GebenNoun = {
  article: Article;
  text: string; // 'Aufgabe'
  glossZh: string;
  rule: 'gabe' | 'ung' | 'heit' | 'nis' | 'person'; // 构词:词干名词 Gabe / -ung / -heit / -nis / 名词化分词(指人)
  drift?: string; // 意思漂移说明
  note?: string; // 补充(不是漂移),如另一个名词
};

export type GebenPrefix = {
  id: string; // 与 COLORS.prefix 的键一致
  zone: Zone;
  prefix: string;
  verb: string;
  color: string;
  meaningZh: string;
  tempo?: Tempo; // 仅 A 区
  rare?: boolean; // B 区"卡住"
  noun?: GebenNoun;
};

const G = COLORS.prefix.blackGold;
const P = COLORS.prefix;
const gabe = (text: string, glossZh: string, extra: Partial<GebenNoun> = {}): GebenNoun => ({ article: 'die', text, glossZh, rule: 'gabe', ...extra });

// 顺序 = 讲解顺序(A 区按词频分档)
export const GEBEN_PREFIXES: GebenPrefix[] = [
  // ---- A 可分 10:常用 5 / 中速 3 / 快进 2 ----
  { id: 'auf', zone: 'A', prefix: 'auf', verb: 'aufgeben', color: P.auf, tempo: 'normal', meaningZh: '放弃 · 托运', noun: gabe('Aufgabe', '任务', { drift: '漂移:从"放弃"到"任务"' }) },
  { id: 'an', zone: 'A', prefix: 'an', verb: 'angeben', color: P.an, tempo: 'normal', meaningZh: '说明 · 吹牛', noun: gabe('Angabe', '数据 · 说明', { note: '另有 der Angeber(吹牛的人)' }) },
  { id: 'aus', zone: 'A', prefix: 'aus', verb: 'ausgeben', color: P.aus, tempo: 'normal', meaningZh: '花钱 · 发放', noun: gabe('Ausgabe', '支出 · 版本', { drift: '漂移:从"发出去"到"报刊的一期"' }) },
  { id: 'ab', zone: 'A', prefix: 'ab', verb: 'abgeben', color: P.ab, tempo: 'normal', meaningZh: '交出', noun: gabe('Abgabe', '上交 · 税费', { drift: '漂移:从"交出"到"税费"' }) },
  { id: 'zu', zone: 'A', prefix: 'zu', verb: 'zugeben', color: P.zu, tempo: 'normal', meaningZh: '承认 · 添加', noun: gabe('Zugabe', '返场 · 添加', { drift: '漂移:从"添加"到"返场"' }) },
  { id: 'ein', zone: 'A', prefix: 'ein', verb: 'eingeben', color: P.ein, tempo: 'medium', meaningZh: '输入', noun: gabe('Eingabe', '输入 · 请愿书') },
  { id: 'vor', zone: 'A', prefix: 'vor', verb: 'vorgeben', color: P.vor, tempo: 'medium', meaningZh: '假装 · 预设', noun: gabe('Vorgabe', '规定 · 预设') },
  { id: 'nach', zone: 'A', prefix: 'nach', verb: 'nachgeben', color: P.nach, tempo: 'medium', meaningZh: '让步' },
  { id: 'mit', zone: 'A', prefix: 'mit', verb: 'mitgeben', color: P.mit, tempo: 'fast', meaningZh: '让人带上' },
  { id: 'bei', zone: 'A', prefix: 'bei', verb: 'beigeben', color: P.bei, tempo: 'fast', meaningZh: '附上', noun: gabe('Beigabe', '附加物') },
  // ---- X 更多可分 4 ----
  { id: 'heraus', zone: 'X', prefix: 'heraus', verb: 'herausgeben', color: P.heraus, meaningZh: '交出 · 出版', noun: gabe('Herausgabe', '交出 · 出版', { note: '另有 der Herausgeber(编者)' }) },
  { id: 'wieder', zone: 'X', prefix: 'wieder', verb: 'wiedergeben', color: P.wieder, meaningZh: '归还 · 复述 · 播放', noun: gabe('Wiedergabe', '复述 · 播放') },
  { id: 'hin', zone: 'X', prefix: 'hin', verb: 'hingeben', color: P.hin, meaningZh: '献出 · 投入', noun: gabe('Hingabe', '奉献', { drift: '漂移:从"递过去"到"奉献"' }) },
  { id: 'durch', zone: 'X', prefix: 'durch', verb: 'durchgeben', color: P.durch, meaningZh: '通报 · 传达', noun: gabe('Durchgabe', '通报 · 广播') },
  // ---- B 不可分 6 ----
  { id: 'be', zone: 'B', prefix: 'be', verb: 'begeben', color: G, meaningZh: '前往 · 发生(sich ~)', noun: { article: 'die', text: 'Begebenheit', glossZh: '事件', rule: 'heit' } },
  { id: 'er', zone: 'B', prefix: 'er', verb: 'ergeben', color: G, meaningZh: '得出 · 投降', noun: { article: 'das', text: 'Ergebnis', glossZh: '结果', rule: 'nis' } },
  { id: 'ver', zone: 'B', prefix: 'ver', verb: 'vergeben', color: G, meaningZh: '授予 · 原谅', noun: gabe('Vergabe', '授予', { note: '另有 die Vergebung(原谅)' }) },
  { id: 'ueber', zone: 'B', prefix: 'über', verb: 'übergeben', color: G, meaningZh: '交给 · 呕吐(sich ~)', noun: gabe('Übergabe', '交接') },
  { id: 'um', zone: 'B', prefix: 'um', verb: 'umgeben', color: G, meaningZh: '围绕', noun: { article: 'die', text: 'Umgebung', glossZh: '环境', rule: 'ung', drift: '漂移:从"围绕"到"环境"' } },
  { id: 'unter', zone: 'B', prefix: 'unter', verb: 'untergeben', color: G, meaningZh: '(动词已不用)', rare: true, noun: { article: 'der', text: 'Untergebene', glossZh: '下属', rule: 'person' } },
];

export const prefixesIn = (zone: Zone) => GEBEN_PREFIXES.filter((p) => p.zone === zone);
export const SEPARABLE_COUNT = prefixesIn('A').length + prefixesIn('X').length;
export const PREFIX_COUNT = GEBEN_PREFIXES.length;
export const NOUN_COUNT = GEBEN_PREFIXES.filter((p) => p.noun).length;
export const GAP_COUNT = PREFIX_COUNT - NOUN_COUNT;

// 名词按冠词统计(S0 / S7 / S8 共用)
export const ARTICLE_COUNTS: Record<Article, number> = { der: 0, die: 0, das: 0 };
for (const p of GEBEN_PREFIXES) if (p.noun) ARTICLE_COUNTS[p.noun.article]++;

// ============ 旁白:先配音,再定时长 ============
export const { layout, cueFrames } = makeLayout(timingJson as Timing);

// ============ S0 冷开场 ============
export const S0_CUES: VCue[] = [
  { id: 's0.verb', text: '一个动词:geben。', voice: '一个动词,意思是给。' },
  { id: 's0.prefix', text: '给它加上前缀,' },
  { id: 's0.newverb', text: '就变成新的动词。' },
  { id: 's0.count', text: `${zhNum(PREFIX_COUNT)}个前缀,${zhNum(PREFIX_COUNT)}个动词。` },
  { id: 's0.nouns', text: '大多数还能配一个名词。' },
  { id: 's0.gaps', text: `但有${zhCount(GAP_COUNT)}个,配不出来。` },
  { id: 's0.die', text: '而且,名词几乎全是 die。', voice: '而且,名词几乎全是阴性。' },
  { id: 's0.next', text: '我们逐个来看。' },
];
export const S0 = layout(S0_CUES, { hold: { 's0.die': 12 } });

// 漂移说明 '漂移:从"放弃"到"任务"' → ['放弃', '任务']
export const driftPair = (n: GebenNoun): [string, string] | null => {
  const m = n.drift?.match(/从"(.+?)"到"(.+?)"/);
  return m ? [m[1], m[2]] : null;
};

// ============ S1 造词机:geben + auf → aufgeben;+ 词干名词 Gabe → die Aufgabe ============
export const S1_DEMO = GEBEN_PREFIXES.find((p) => p.id === 'auf')!;
export const S1_CUES: VCue[] = [
  { id: 's1.machine', text: '这是一台造词机。' },
  { id: 's1.stem', text: '放进词干 geben,', voice: '放进一个词干,' },
  { id: 's1.prefix', text: '装上前缀 auf-,', voice: '装上一个前缀,' },
  { id: 's1.verb', text: '出来新动词 aufgeben:放弃。', voice: '出来一个新动词,意思是放弃。' },
  { id: 's1.noun', text: '再换成词干名词 Gabe,', voice: '再换成词干名词,' },
  { id: 's1.result', text: '得到 die Aufgabe:任务。', voice: '得到一个阴性名词,意思是任务。' },
  { id: 's1.drift', text: '放弃,变成了任务。' },
  { id: 's1.theme', text: '上一集是 der Stand,这一集是 die Gabe。', voice: '上一集的词干名词是阳性,这一集是阴性。' },
];
// hold:前缀、词尾落进机器需要约 40 帧,下一句要等动画做完
export const S1 = layout(S1_CUES, { hold: { 's1.prefix': 12, 's1.noun': 14 } });

// ============ S2 三区地图:A 10(+ 更多可分 4)/ B 6 / C 0 ============
export const S2_CUES: VCue[] = [
  { id: 's2.intro', text: '整台机器分成三个区。' },
  { id: 's2.a', text: `A区:${zhNum(prefixesIn('A').length)}个可分前缀。` },
  { id: 's2.x', text: `旁边还有${zhNum(prefixesIn('X').length)}个,也能分开。` },
  { id: 's2.b', text: `B区:${zhNum(prefixesIn('B').length)}个不可分前缀,` },
  { id: 's2.b2', text: '像黑盒,只看结果。' },
  { id: 's2.c', text: 'C区:这一次是空的。' },
  { id: 's2.c2', text: '没有既能分、又能不分的前缀。' },
  { id: 's2.next', text: '先从 A 区开始。' },
];
export const S2 = layout(S2_CUES, { hold: { 's2.c2': 10 } });

// ============ S3 A 区:总览 → 逐根放大 → 回总览点亮名词 ============
// 镜头时长由配音决定;tempo 只决定讲几句、放大到多大。几何沿用 E06 的十个方位(mit 用 E06 durch 的位置)。

export type PipeGeom = {
  path: string;
  end: { x: number; y: number; angle: number };
  capsule: { x: number; y: number };
  label: { x: number; y: number; anchor: 'start' | 'middle' | 'end' };
  double?: boolean;
};

// 一根管道镜头里的旁白:act = 动作场景,verb = 动词与意思,noun = 名词(或"没有名词"),extra = 补一句
export type PipeNarr = { act: VCue; verb?: VCue; noun: VCue; extra?: VCue };

export type GebenPipe = GebenPrefix & {
  tempo: Tempo;
  geom: PipeGeom;
  narr: PipeNarr;
  captionZh: string; // 场景卡下方一行解释
  example?: { text: string; stem: string; prefix: string }; // 只在画面上显示,配音不读
  rareNote?: string; // 冷门说明(放大帧顶部)
};

const GEOM: Record<string, PipeGeom> = {
  auf: { path: 'M800 390V172', end: { x: 800, y: 172, angle: -90 }, capsule: { x: 800, y: 300 }, label: { x: 824, y: 150, anchor: 'start' } },
  an: { path: 'M890 410H1000V250H1088', end: { x: 1088, y: 250, angle: 0 }, capsule: { x: 1000, y: 330 }, label: { x: 1160, y: 256, anchor: 'start' } },
  aus: { path: 'M710 405H620V250H472', end: { x: 472, y: 250, angle: 180 }, capsule: { x: 620, y: 300 }, label: { x: 460, y: 256, anchor: 'end' } },
  zu: { path: 'M890 490H1000V640H1090', end: { x: 1090, y: 640, angle: 0 }, capsule: { x: 1000, y: 568 }, label: { x: 1130, y: 646, anchor: 'start' } },
  vor: { path: 'M890 450H1292', end: { x: 1292, y: 450, angle: 0 }, capsule: { x: 1090, y: 450 }, label: { x: 1304, y: 456, anchor: 'start' } },
  bei: { path: 'M710 485H560V660H522', end: { x: 522, y: 660, angle: 180 }, capsule: { x: 560, y: 570 }, label: { x: 508, y: 666, anchor: 'end' }, double: true },
  ab: { path: 'M800 510V690Q800 812 872 812', end: { x: 872, y: 812, angle: 0 }, capsule: { x: 800, y: 600 }, label: { x: 884, y: 782, anchor: 'start' } },
  mit: { path: 'M735 510V760H622', end: { x: 622, y: 760, angle: 180 }, capsule: { x: 692, y: 760 }, label: { x: 610, y: 766, anchor: 'end' } },
  ein: { path: 'M710 440H398', end: { x: 398, y: 440, angle: 180 }, capsule: { x: 545, y: 440 }, label: { x: 274, y: 432, anchor: 'middle' } },
  nach: { path: 'M725 390V140H430', end: { x: 430, y: 140, angle: 180 }, capsule: { x: 725, y: 250 }, label: { x: 420, y: 146, anchor: 'end' } },
};

type PipeExtra = Omit<GebenPipe, keyof GebenPrefix | 'tempo' | 'geom'>;
const PIPE_EXTRA: Record<string, PipeExtra> = {
  auf: {
    captionZh: '把东西放下,不干了',
    example: { text: 'Ich gebe nicht auf.', stem: 'gebe', prefix: 'auf' },
    narr: {
      act: { id: 's3.auf.act', text: 'auf:把东西放下,不干了。', voice: '第一根。把东西放下,不干了。' },
      verb: { id: 's3.auf.verb', text: 'aufgeben,放弃;也指托运。', voice: '意思是放弃,也指托运。' },
      noun: { id: 's3.auf.noun', text: '名词 die Aufgabe,却是任务。', voice: '它的名词,却是任务。' },
      extra: { id: 's3.auf.extra', text: '交到你手上的事,就是任务。' },
    },
  },
  an: {
    captionZh: '把数字报出来',
    example: { text: 'Er gibt gern an.', stem: 'gibt', prefix: 'an' },
    narr: {
      act: { id: 's3.an.act', text: 'an:把数字报出来。', voice: '下一根。把数字报出来。' },
      verb: { id: 's3.an.verb', text: 'angeben,说明;也指吹牛。', voice: '意思是说明,也指吹牛。' },
      noun: { id: 's3.an.noun', text: '名词 die Angabe,数据、说明。', voice: '它的名词,是数据和说明。' },
      extra: { id: 's3.an.extra', text: 'der Angeber,是爱吹牛的人。', voice: '爱吹牛的人,也有一个名词,是阳性。' },
    },
  },
  aus: {
    captionZh: '钱花出去',
    example: { text: 'Sie gibt viel Geld aus.', stem: 'gibt', prefix: 'aus' },
    narr: {
      act: { id: 's3.aus.act', text: 'aus,向外:钱花出去。', voice: '向外。钱花出去。' },
      verb: { id: 's3.aus.verb', text: 'ausgeben,花钱;也指发放。', voice: '意思是花钱,也指发放。' },
      noun: { id: 's3.aus.noun', text: '名词 die Ausgabe,支出;也指报刊的一期。', voice: '它的名词,是支出,也指报刊的一期。' },
    },
  },
  ab: {
    captionZh: '把作业交上去',
    example: { text: 'Ich gebe die Arbeit morgen ab.', stem: 'gebe', prefix: 'ab' },
    narr: {
      act: { id: 's3.ab.act', text: 'ab,离开手里:交上去。', voice: '离开手里。把作业交上去。' },
      verb: { id: 's3.ab.verb', text: 'abgeben,交出。', voice: '意思是交出。' },
      noun: { id: 's3.ab.noun', text: '名词 die Abgabe,上交;也指税费。', voice: '它的名词,是上交,也指税费。' },
    },
  },
  zu: {
    captionZh: '再多加一份',
    example: { text: 'Er gibt seinen Fehler zu.', stem: 'gibt', prefix: 'zu' },
    narr: {
      act: { id: 's3.zu.act', text: 'zu,加上去:再多加一份。', voice: '加上去。再多加一份。' },
      verb: { id: 's3.zu.verb', text: 'zugeben,添加;更常用的是承认。', voice: '意思是添加,更常用的是承认。' },
      noun: { id: 's3.zu.noun', text: '名词 die Zugabe,添加;演出里是返场。', voice: '它的名词,是添加,演出里是返场。' },
      extra: { id: 's3.zu.extra', text: '观众喊再来一首,就是要返场。' },
    },
  },
  ein: {
    captionZh: '把字输进去',
    narr: {
      act: { id: 's3.ein.act', text: 'ein,进去:把字输进去。', voice: '进去。把字输进去。' },
      verb: { id: 's3.ein.verb', text: 'eingeben,输入。', voice: '意思是输入。' },
      noun: { id: 's3.ein.noun', text: 'die Eingabe,输入;也指请愿书。', voice: '名词是输入,也指请愿书。' },
    },
  },
  vor: {
    captionZh: '戴上面具,装样子',
    narr: {
      act: { id: 's3.vor.act', text: 'vor,在前面:戴上面具装样子。', voice: '在前面。戴上面具装样子。' },
      verb: { id: 's3.vor.verb', text: 'vorgeben,假装;也指预先规定。', voice: '意思是假装,也指预先规定。' },
      noun: { id: 's3.vor.noun', text: 'die Vorgabe,规定。', voice: '名词是规定。' },
    },
  },
  nach: {
    captionZh: '对方一推,就退一步',
    narr: {
      act: { id: 's3.nach.act', text: 'nach,跟在后面:对方一推,就退一步。', voice: '跟在后面。对方一推,就退一步。' },
      verb: { id: 's3.nach.verb', text: 'nachgeben,让步。', voice: '意思是让步。' },
      noun: { id: 's3.nach.noun', text: '但没有名词。' },
    },
  },
  mit: {
    captionZh: '出门前塞给他一个包',
    rareNote: '没有名词',
    narr: {
      act: { id: 's3.mit.act', text: 'mit,一起:让他带上。', voice: '一起。出门前让他带上。' },
      noun: { id: 's3.mit.noun', text: 'mitgeben,也没有名词。', voice: '这根也没有名词。' },
    },
  },
  bei: {
    captionZh: '盒子里附一张卡片',
    rareNote: '较少用',
    narr: {
      act: { id: 's3.bei.act', text: 'bei,在旁边:附上。少用。', voice: '在旁边。附上一点东西。少用。' },
      noun: { id: 's3.bei.noun', text: 'die Beigabe,附加物。', voice: '名词是附加物。' },
    },
  },
};

export const GEBEN_PIPES: GebenPipe[] = prefixesIn('A').map((p) => ({
  ...p,
  tempo: p.tempo!,
  geom: GEOM[p.id],
  ...PIPE_EXTRA[p.id],
}));

export const pipeCues = (p: GebenPipe): VCue[] =>
  [p.narr.act, p.narr.verb, p.narr.noun, p.narr.extra].filter((c): c is VCue => !!c);

const A_COUNT = prefixesIn('A').length;
const A_NOUNS = prefixesIn('A').filter((p) => p.noun).length;
const A_ALL_DIE = prefixesIn('A').every((p) => !p.noun || p.noun.article === 'die');

export const S3_INTRO_CUES: VCue[] = [
  { id: 's3.intro.verb', text: 'geben,给。', voice: '这个动词,意思是给。' },
  { id: 's3.intro.pipes', text: `它有${zhNum(A_COUNT)}根可分前缀的管道,` },
  { id: 's3.intro.way', text: '每一根,都是一种给法。' },
  { id: 's3.intro.first', text: '先看最常用的五根。' },
];
export const S3_OUTRO_CUES: VCue[] = [
  { id: 's3.outro.count', text: `${zhNum(A_COUNT)}根管,${zhNum(A_COUNT)}个新动词,` },
  { id: 's3.outro.nouns', text: `${zhNum(A_NOUNS)}个有名词,` },
  A_ALL_DIE
    ? { id: 's3.outro.die', text: '全都是 die,词干是 Gabe。', voice: '全都是阴性的词干名词。' }
    : { id: 's3.outro.die', text: '大多是 die,词干是 Gabe。', voice: '大多是阴性的词干名词。' },
  { id: 's3.outro.drift', text: '意思也漂得很远。' },
];

// 总览:管道逐根伸出约需 30 + 9×24 + 36 帧;收尾:名词逐个点亮约需 12 + 9×14 + 14 帧
export const S3_INTRO = layout(S3_INTRO_CUES, { min: 290 });
export const S3_SHOTS = GEBEN_PIPES.map((pipe) => ({ pipe, laid: layout(pipeCues(pipe), { lead: 18 }) }));
export const S3_OUTRO = layout(S3_OUTRO_CUES, { min: 170 });

// S3 内部时间轴:开场 → 十个镜头 → 收尾。start 为相对 S3 起点的帧数。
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

// ============ S4 拆装时刻:aufgeben ============
// SeparationMoment 的三个阶段固定在第 20 / 295 / 515 帧出现;每个阶段的第一句用 minAt 等画面出来再说。
export const SEP_WORD_ID = 'aufgeben';
export const S4_CUES: VCue[] = [
  { id: 's4.intro', text: `A区${zhNum(prefixesIn('A').length)}根管道,都是可分前缀。`, minAt: 20 },
  { id: 's4.jump', text: '前缀在句子里会跳开。' },
  { id: 's4.wrong', text: '像这样留在原位,德语不答应。' },
  { id: 's4.v2', text: '动词词干站第二位,', minAt: 300 },
  { id: 's4.end', text: '前缀跳到句尾。' },
  { id: 's4.stress', text: '可分前缀要重读。' },
  { id: 's4.past', text: '完成时里,ge 钻进中间。', voice: '完成时里,有个音节钻进中间。', minAt: 520 },
  { id: 's4.aux', text: '这次用 haben,和上集 aufstehen 不同;', voice: '这次的助动词,和上集的起床不一样,' },
  { id: 's4.stem', text: '分词 aufgegeben,词干不变。', voice: '分词里,词干也不变。' },
];
export const S4 = layout(S4_CUES, { min: 720 });

// ============ S5 B 区:6 个黑盒(不可分前缀),unter 卡住但名词还在 ============
// 每个黑盒两句:verb = 动词与意思(芯片落入、出口卡弹出),noun = 名词。
// feelZh 只写在黑盒上,cardZh 是出口卡上的短释义(卡宽 200,控制在 8 个字内);两者配音都不读。
export type BlackBox = GebenPrefix & {
  feelZh: string;
  cardZh: string;
  jam: boolean; // 卡住冒烟:动词已不用
  jamNote?: string;
  narr: { verb: VCue; noun: VCue };
};

const BOX_EXTRA: Record<string, Omit<BlackBox, keyof GebenPrefix>> = {
  be: {
    feelZh: '作用到自己', cardZh: '前往(sich ~)', jam: false,
    narr: {
      verb: { id: 's5.be.verb', text: 'be-:sich begeben,前往。', voice: '第一个,意思是前往,要带反身代词。' },
      noun: { id: 's5.be.noun', text: '名词 die Begebenheit,事件;词尾 -heit。', voice: '它的名词是事件,换了个词尾,是阴性。' },
    },
  },
  er: {
    feelZh: '得到结果', cardZh: '得出 · 投降', jam: false,
    narr: {
      verb: { id: 's5.er.verb', text: 'er-:ergeben,得出;也指投降。', voice: '下一个,意思是得出,也指投降。' },
      noun: { id: 's5.er.noun', text: '名词 das Ergebnis,结果。', voice: '名词是结果,这个是中性。' },
    },
  },
  ver: {
    feelZh: '给出去', cardZh: '授予 · 原谅', jam: false,
    narr: {
      verb: { id: 's5.ver.verb', text: 'ver-:vergeben,授予;也是原谅。', voice: '意思是授予,也是原谅。' },
      noun: { id: 's5.ver.noun', text: '名词 die Vergabe,授予。', voice: '名词又回到词干名词,意思是授予。' },
    },
  },
  ueber: {
    feelZh: '越过 · 转手', cardZh: '交给', jam: false,
    narr: {
      verb: { id: 's5.ueber.verb', text: 'über-:übergeben,交给。', voice: '意思是交给。' },
      noun: { id: 's5.ueber.noun', text: '名词 die Übergabe,交接。', voice: '它的名词,是交接。' },
    },
  },
  um: {
    feelZh: '围一圈', cardZh: '围绕', jam: false,
    narr: {
      verb: { id: 's5.um.verb', text: 'um-:umgeben,围绕。', voice: '意思是围绕。' },
      noun: { id: 's5.um.noun', text: '名词 die Umgebung,环境;词尾 -ung。', voice: '名词是环境,也换了词尾。' },
    },
  },
  unter: {
    feelZh: '在下面', cardZh: '动词已不用', jam: true, jamNote: '名词还在',
    narr: {
      verb: { id: 's5.unter.verb', text: 'unter-:管子卡住了。', voice: '最后一个,管子卡住了。' },
      noun: { id: 's5.unter.noun', text: '动词已不用,名词 der Untergebene 还在。', voice: '这个动词已经不用了,可名词还在,意思是下属。' },
    },
  },
};

export const BLACK_BOXES: BlackBox[] = prefixesIn('B').map((p) => ({ ...p, ...BOX_EXTRA[p.id] }));

export const S5_INTRO_CUES: VCue[] = [
  { id: 's5.intro', text: `B区${zhNum(BLACK_BOXES.length)}个不可分前缀,是黑盒。` },
  { id: 's5.look', text: '看不见里面,只看出口。' },
];
export const S5_RULE_CUES: VCue[] = [
  { id: 's5.rules', text: '不可分前缀有三个标志:' },
  { id: 's5.r1', text: '不重读,' },
  { id: 's5.r2', text: '不跳尾,' },
  { id: 's5.r3', text: '分词里没有 ge,和原形一样。', voice: '分词里没有那个音节,和原形长得一样。' },
];
export const S5_CUES: VCue[] = [
  ...S5_INTRO_CUES,
  ...BLACK_BOXES.flatMap((b) => [b.narr.verb, b.narr.noun]),
  ...S5_RULE_CUES,
];
// hold:每个黑盒的名词句后多停一会儿,让卡片看清;三个标志之间也留出卡片入场时间
export const S5 = layout(S5_CUES, {
  hold: {
    ...Object.fromEntries(BLACK_BOXES.map((b) => [b.narr.noun.id, 10])),
    's5.look': 10, 's5.rules': 6, 's5.r1': 12, 's5.r2': 12, 's5.r3': 30,
  },
});

// ============ S6 更多可分前缀:4 根普通管(只换颜色) ============
// 每根两句:verb = 动词义(管道亮起、动词出现),noun = 名词;durch 多一句"只能分开"。
// 收尾:规则一样,四个分词 ge 高亮。
export type ExtraPipe = GebenPrefix & { narr: { verb: VCue; noun: VCue; extra?: VCue } };

const EXTRA_NARR: Record<string, ExtraPipe['narr']> = {
  heraus: {
    verb: { id: 's6.heraus.verb', text: 'heraus-:herausgeben,交出;也指出版。', voice: '第一个,意思是交出,也指出版。' },
    noun: { id: 's6.heraus.noun', text: 'die Herausgabe;编者 der Herausgeber。', voice: '名词还是词干名词;出版的人,另有一个阳性名词。' },
  },
  wieder: {
    verb: { id: 's6.wieder.verb', text: 'wieder-:wiedergeben,归还;也指复述、播放。', voice: '下一个,意思是归还,也指复述和播放。' },
    noun: { id: 's6.wieder.noun', text: '名词 die Wiedergabe,复述、播放。', voice: '它的名词,是复述,也是播放。' },
  },
  hin: {
    verb: { id: 's6.hin.verb', text: 'hin-:sich hingeben,全心投入。', voice: '再一个,带反身代词,意思是全心投入。' },
    noun: { id: 's6.hin.noun', text: '名词 die Hingabe,奉献。', voice: '它的名词,是奉献。' },
  },
  durch: {
    verb: { id: 's6.durch.verb', text: 'durch-:durchgeben,通报。', voice: '最后一个,意思是通报,比如广播里传消息。' },
    noun: { id: 's6.durch.noun', text: '名词 die Durchgabe,通报。', voice: '名词也是通报。' },
    extra: { id: 's6.durch.extra', text: 'durch 在别处两可,这里只能分开。', voice: '这个前缀在别的词里能分也能不分,在这里只能分开。' },
  },
};

export const EXTRA_PIPES: ExtraPipe[] = prefixesIn('X').map((p) => ({ ...p, narr: EXTRA_NARR[p.id] }));
export const extraPipeCues = (p: ExtraPipe): VCue[] => [p.narr.verb, p.narr.noun, ...(p.narr.extra ? [p.narr.extra] : [])];

export const S6_INTRO_CUES: VCue[] = [
  { id: 's6.intro', text: `A区旁边那${zhCount(EXTRA_PIPES.length)}个,也能分开。` },
  { id: 's6.kind', text: '可分前缀不一定是介词,副词也行。' },
];
export const S6_OUTRO_CUES: VCue[] = [
  { id: 's6.rule', text: '规则和A区一样:' },
  { id: 's6.past', text: '分词里,ge 夹在中间。', voice: '分词里,那个音节夹在中间。' },
];
export const S6_CUES: VCue[] = [...S6_INTRO_CUES, ...EXTRA_PIPES.flatMap(extraPipeCues), ...S6_OUTRO_CUES];
export const S6 = layout(S6_CUES, {
  hold: {
    's6.kind': 10,
    ...Object.fromEntries(EXTRA_PIPES.map((p) => [(p.narr.extra ?? p.narr.noun).id, 12])),
    's6.rule': 6,
    's6.past': 70,
  },
});

// ============ S7 名词化车间:6 条传送带 ============
// 词干名词 -gabe(die,14)/ -ung(die)/ -heit(die)/ -nis(das)/ 指人(der)/ 名词化不定式(das,示例)。
// 前五条的名词从 GEBEN_PREFIXES 统计;extra 标签(虚线)和不定式道都不计入总数。
export type GebenLane = {
  id: GebenNoun['rule'] | 'inf';
  suffix: string; // 左侧章上的字
  article: Article;
  hintZh: string;
  tags: { text: string; drift?: boolean; extra?: boolean }[];
  note?: string;
  example?: boolean; // 示例道:不计入总数,虚线
  cues: VCue[]; // 第一句开始时激活,名词牌在前两句内依次出现
};

const nounsBy = (rule: GebenNoun['rule']) =>
  GEBEN_PREFIXES.filter((p) => p.noun?.rule === rule).map((p) => ({ text: p.noun!.text, drift: !!p.noun!.drift }));
export const GABE_N = nounsBy('gabe').length;

export const GEBEN_LANES: GebenLane[] = [
  {
    id: 'gabe', suffix: '-gabe', article: 'die', hintZh: '词干名词 Gabe', tags: nounsBy('gabe'),
    cues: [
      { id: 's7.gabe', text: '第一条:词干名词 die Gabe,前面加前缀。', voice: '第一条,词干名词,前面加上前缀。' },
      { id: 's7.gabe.count', text: `${zhNum(GABE_N)}个,全是 die。`, voice: `一共${zhNum(GABE_N)}个,全是阴性。` },
      { id: 's7.gabe.drift', text: '黄色的几个,意思已经漂远了。' },
    ],
  },
  {
    id: 'ung', suffix: '-ung', article: 'die', hintZh: '动作 · 状态', tags: nounsBy('ung'),
    note: 'ver 的第二个名词 die Vergebung(原谅)也走这条',
    cues: [
      { id: 's7.ung', text: '第二条:-ung,die Umgebung。', voice: '第二条,换个词尾,也是阴性。' },
      { id: 's7.ung.note', text: 'die Vergebung(原谅)也走这条。', voice: '原谅的那个名词,也走这一条。' },
    ],
  },
  {
    id: 'heit', suffix: '-heit', article: 'die', hintZh: '性质 · 事情', tags: nounsBy('heit'),
    cues: [{ id: 's7.heit', text: '第三条:-heit,die Begebenheit。', voice: '第三条,又一个词尾,还是阴性。' }],
  },
  {
    id: 'nis', suffix: '-nis', article: 'das', hintZh: '结果', tags: nounsBy('nis'),
    cues: [{ id: 's7.nis', text: '第四条:-nis,das Ergebnis。', voice: '第四条,这个词尾是中性。' }],
  },
  {
    id: 'person', suffix: '指人', article: 'der', hintZh: '名词化分词 · -er',
    tags: [...nounsBy('person'), { text: 'Angeber', extra: true }, { text: 'Herausgeber', extra: true }],
    note: '虚线:另一个名词,不计入总数',
    cues: [
      { id: 's7.person', text: '第五条:指人,der Untergebene。', voice: '第五条,指人的名词,是阳性。' },
      { id: 's7.person.note', text: 'Angeber、Herausgeber 也指人,不计入。', voice: '吹牛的人、编者,也指人,这里不计入。' },
    ],
  },
  {
    id: 'inf', suffix: '不定式', article: 'das', hintZh: '动词原形大写', example: true,
    tags: [{ text: 'Geben' }, { text: 'Aufgeben' }, { text: 'Vergeben' }],
    note: '示例:任何动词都能这样用,不计入名词总数',
    cues: [
      { id: 's7.inf', text: '第六条:原形直接当名词,das Geben。', voice: '第六条,动词原形直接当名词,也是中性。' },
      { id: 's7.inf.any', text: '每个动词都能这样用。' },
    ],
  },
];

export const S7_INTRO_CUES: VCue[] = [
  { id: 's7.intro', text: '名词化车间。' },
  { id: 's7.how', text: '动词变名词,看它走哪条传送带。' },
];
export const S7_SUM_CUES: VCue[] = [
  { id: 's7.sum', text: '看构词,猜冠词:' },
  { id: 's7.sum.die', text: '-gabe、-ung、-heit,die;', voice: '前三条,阴性;' },
  { id: 's7.sum.das', text: '-nis 和不定式,das;', voice: '第四、第六条,中性;' },
  { id: 's7.sum.der', text: '指人,der。', voice: '指人的,阳性。' },
];
export const S7_CUES: VCue[] = [...S7_INTRO_CUES, ...GEBEN_LANES.flatMap((l) => l.cues), ...S7_SUM_CUES];
export const S7 = layout(S7_CUES, {
  hold: {
    's7.how': 6,
    ...Object.fromEntries(GEBEN_LANES.map((l) => [l.cues[l.cues.length - 1].id, 12])),
    's7.sum': 6, 's7.sum.die': 8, 's7.sum.das': 8, 's7.sum.der': 40,
  },
});

// ============ S8 回顾与预告 ============
// 数字卡(1 词干 / 20 动词 / 18 名词)→ 冠词比例条(对比上集 stehen)→ 漂移例子 → 要点 → 预告 stellen。
// 数字全部从数据统计。系列顺序(用户定):E08 stellen → E09 nehmen → E10 kommen。
export { STEHEN_ARTICLE_COUNTS };
export const NEXT_STEM = 'stellen';
export const DRIFT_EXAMPLES = GEBEN_PREFIXES.filter((p) => p.noun?.drift && ['auf', 'zu', 'um'].includes(p.id));
export const S8_CUES: VCue[] = [
  { id: 's8.intro', text: '回顾一下这台机器。' },
  { id: 's8.stem', text: '一个词干 geben,', voice: '一个词干,意思是给,' },
  { id: 's8.verbs', text: `${zhNum(PREFIX_COUNT)}个前缀,${zhNum(PREFIX_COUNT)}个动词,` },
  { id: 's8.nouns', text: `${zhNum(NOUN_COUNT)}个名词,${zhCount(GAP_COUNT)}个空位。` },
  { id: 's8.bar', text: `die 占了${zhNum(ARTICLE_COUNTS.die)}个。`, voice: `阴性占了${zhNum(ARTICLE_COUNTS.die)}个。` },
  { id: 's8.vs', text: `上集 stehen 正好相反:der 占了${zhNum(STEHEN_ARTICLE_COUNTS.der)}个。`, voice: `上集正好相反,阳性占了${zhNum(STEHEN_ARTICLE_COUNTS.der)}个。` },
  { id: 's8.why', text: '原因在词干名词:der Stand,die Gabe。', voice: '原因在词干名词:一个是阳性,一个是阴性。' },
  { id: 's8.drift', text: '这台机器的特点:名词的意思会漂。' },
  { id: 's8.key', text: '前缀改意思,构词定冠词。' },
  { id: 's8.next', text: `下一集:${NEXT_STEM}。`, voice: '下一集,换一个新词干。' },
  { id: 's8.next2', text: 'stehen 是站着,stellen 是让它站。', voice: '上集是站着,下一集是让它站。' },
];
export const S8 = layout(S8_CUES, {
  hold: { 's8.nouns': 6, 's8.bar': 10, 's8.why': 16, 's8.drift': 30, 's8.key': 16, 's8.next2': 45 },
});

// 合成脚本读取的全部旁白(按场景);新场景做好后加进来
export const VOICE_SCENES: { scene: string; cues: VCue[] }[] = [
  { scene: 'S0', cues: S0_CUES },
  { scene: 'S1', cues: S1_CUES },
  { scene: 'S2', cues: S2_CUES },
  { scene: 'S3', cues: [...S3_INTRO_CUES, ...GEBEN_PIPES.flatMap(pipeCues), ...S3_OUTRO_CUES] },
  { scene: 'S4', cues: S4_CUES },
  { scene: 'S5', cues: S5_CUES },
  { scene: 'S6', cues: S6_CUES },
  { scene: 'S7', cues: S7_CUES },
  { scene: 'S8', cues: S8_CUES },
];
