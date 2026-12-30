import { COLORS } from '../theme';
import type { Cue, Tempo } from './fahren';
import timingJson from './stehen-voice-timing.json';

// ============ E06 · stehen 词族 ============
// 19 个前缀:A 可分 10 · B 不可分 6 · C 两可 3;16 个名词,3 个空位(durch、nach、er)。
// 名词主线是词干名词 Stand(der),新增 -nis 词尾(das)。本集主题:意思漂移。
// 语言事实来自作者知识,未做 DWDS 全面核对;Ausstand/Einstand/Überstand 计入、um 放 C 区、
// durchstehen 放 A 区、Zustand/Anstand 与动词同族,均为用户确认。

export type { Cue, Tempo };
export { ARTICLE_COLOR, TEMPO_FRAMES } from './fahren';

export type Article = 'der' | 'die' | 'das';
export type Zone = 'A' | 'B' | 'C';

export type StehenNoun = {
  article: Article;
  text: string; // 'Aufstand'
  glossZh: string; // '起义'
  rule: 'stem' | 'ung' | 'nis'; // 构词:词干名词 / -ung / -nis
  drift?: string; // 意思漂移说明
  note?: string; // 补充说明(不是漂移),如 ver 另有 das Verständnis
};

export type StehenPrefix = {
  id: string; // 'auf' / 'ueber'(与 COLORS.prefix 的键一致)
  zone: Zone;
  prefix: string; // 显示用:'auf' / 'über'
  verb: string; // 'aufstehen'
  color: string;
  meaningZh: string;
  tempo?: Tempo; // 仅 A 区
  rare?: boolean; // 冷门(B 区"卡住"、C 区可分读法极少用等)
  noun?: StehenNoun; // 没有常用名词时留空
};

const G = COLORS.prefix.blackGold;
const stem = (text: string, glossZh: string, drift?: string): StehenNoun => ({ article: 'der', text, glossZh, rule: 'stem', drift });

// 顺序 = 讲解顺序(A 区按词频分档,不按字母)
export const STEHEN_PREFIXES: StehenPrefix[] = [
  // ---- A 可分 10:常用 5 / 中速 3 / 快进 2 ----
  { id: 'auf', zone: 'A', prefix: 'auf', verb: 'aufstehen', color: COLORS.prefix.auf, tempo: 'normal', meaningZh: '起床 · 站起来', noun: stem('Aufstand', '起义', '漂移:从"站起来"到"起义"') },
  { id: 'an', zone: 'A', prefix: 'an', verb: 'anstehen', color: COLORS.prefix.an, tempo: 'normal', meaningZh: '排队 · 待办', noun: stem('Anstand', '得体', '漂移:从"排队"到"得体"') },
  { id: 'aus', zone: 'A', prefix: 'aus', verb: 'ausstehen', color: COLORS.prefix.aus, tempo: 'normal', meaningZh: '尚未到来 · 忍受', noun: stem('Ausstand', '罢工') },
  { id: 'zu', zone: 'A', prefix: 'zu', verb: 'zustehen', color: COLORS.prefix.zu, tempo: 'normal', meaningZh: '应得 · 有权享有', noun: stem('Zustand', '状态', '漂移:从"应得"到"状态"') },
  { id: 'vor', zone: 'A', prefix: 'vor', verb: 'vorstehen', color: COLORS.prefix.vor, tempo: 'normal', meaningZh: '突出 · 主管', noun: stem('Vorstand', '董事会', '漂移:从"站在前面"到"董事会"') },
  { id: 'bei', zone: 'A', prefix: 'bei', verb: 'beistehen', color: COLORS.prefix.bei, tempo: 'medium', meaningZh: '帮助', noun: stem('Beistand', '援助') },
  { id: 'ab', zone: 'A', prefix: 'ab', verb: 'abstehen', color: COLORS.prefix.ab, tempo: 'medium', meaningZh: '翘起 · 隔开', noun: stem('Abstand', '距离', '漂移:从"翘起"到"距离"') },
  { id: 'durch', zone: 'A', prefix: 'durch', verb: 'durchstehen', color: COLORS.prefix.durch, tempo: 'medium', meaningZh: '挺过去' },
  { id: 'ein', zone: 'A', prefix: 'ein', verb: 'einstehen', color: COLORS.prefix.ein, tempo: 'fast', meaningZh: '担保', noun: stem('Einstand', '首秀') },
  { id: 'nach', zone: 'A', prefix: 'nach', verb: 'nachstehen', color: COLORS.prefix.nach, tempo: 'fast', meaningZh: '逊色于' },
  // ---- B 不可分 6 ----
  { id: 'be', zone: 'B', prefix: 'be', verb: 'bestehen', color: G, meaningZh: '存在 · 考试通过', noun: stem('Bestand', '库存') },
  { id: 'ent', zone: 'B', prefix: 'ent', verb: 'entstehen', color: G, meaningZh: '产生', noun: { article: 'die', text: 'Entstehung', glossZh: '产生', rule: 'ung' } },
  { id: 'ge', zone: 'B', prefix: 'ge', verb: 'gestehen', color: G, meaningZh: '招认', noun: { article: 'das', text: 'Geständnis', glossZh: '供词', rule: 'nis' } },
  { id: 'ver', zone: 'B', prefix: 'ver', verb: 'verstehen', color: G, meaningZh: '理解', noun: { ...stem('Verstand', '理智'), note: '另有 das Verständnis' } },
  { id: 'wider', zone: 'B', prefix: 'wider', verb: 'widerstehen', color: G, meaningZh: '抵抗', noun: stem('Widerstand', '阻力 · 抵抗') },
  { id: 'er', zone: 'B', prefix: 'er', verb: 'erstehen', color: G, meaningZh: '购得(书面语)', rare: true },
  // ---- C 两可 3 ----
  { id: 'ueber', zone: 'C', prefix: 'über', verb: 'überstehen', color: COLORS.prefix.ueber, meaningZh: '突出 / 挺过', noun: stem('Überstand', '突出部分') },
  { id: 'unter', zone: 'C', prefix: 'unter', verb: 'unterstehen', color: COLORS.prefix.unter, meaningZh: '避一避 / 隶属于', noun: stem('Unterstand', '避雨处') },
  { id: 'um', zone: 'C', prefix: 'um', verb: 'umstehen', color: COLORS.prefix.um, meaningZh: '死掉(口语) / 围住', noun: stem('Umstand', '情况', '漂移:从"围住"到"情况"') },
];

export const prefixesIn = (zone: Zone) => STEHEN_PREFIXES.filter((p) => p.zone === zone);
export const PREFIX_COUNT = STEHEN_PREFIXES.length;
export const NOUN_COUNT = STEHEN_PREFIXES.filter((p) => p.noun).length;
export const GAP_COUNT = PREFIX_COUNT - NOUN_COUNT;

// 1–99 的中文数字,旁白里的数量从数据生成
export const zhNum = (n: number): string => {
  const d = '零一二三四五六七八九';
  if (n < 10) return d[n];
  const tens = Math.floor(n / 10);
  const ones = n % 10;
  return `${tens === 1 ? '' : d[tens]}十${ones ? d[ones] : ''}`;
};

// ============ 旁白:先配音,再定时长 ============
// 每条旁白:id 稳定(配音文件名);text = 字幕(中德混排);voice = 配音读的纯中文(省略时读 text)。
// 开始帧由 stehen-voice-timing.json 里的实际配音时长推算,不手写。
// minAt(可选):这句最早从第几帧开始(相对场景)。用于对齐固定节拍的动画(如 S4 的三个阶段)。
export type VCue = { id: string; text: string; voice?: string; minAt?: number };

export const VOICE_LEAD = 9; // 场景开头到第一句的帧数
export const VOICE_GAP = 8; // 句间停顿
export const VOICE_TAIL = 24; // 最后一句结束到场景结束

type Timing = Record<string, { frames: number; voice: string }>;
const TIMING = timingJson as Timing;

export const voiceText = (c: VCue): string => c.voice ?? c.text;

// 还没合成过的条目按 4.3 字/秒、逗号 +0.25 秒估算,方便先写代码;估算值会在报告里标出
const estimateFrames = (c: VCue): number => {
  const s = voiceText(c);
  const chars = [...s].filter((ch) => ch.charCodeAt(0) > 0x2e80 && !',。:;!?、,'.includes(ch)).length;
  const pauses = [...s].filter((ch) => ',。:;、,'.includes(ch)).length;
  return Math.round((chars / 4.3 + pauses * 0.25) * 30);
};

export const cueFrames = (c: VCue): number => {
  const t = TIMING[c.id];
  return t && t.voice === voiceText(c) ? t.frames : estimateFrames(c);
};

export type Laid = {
  cues: Cue[]; // 给 Subtitle 用:at = 相对场景起点的秒数
  start: Record<string, number>; // 每条的开始帧(相对场景)
  end: Record<string, number>;
  duration: number; // 场景总帧数
  estimated: string[]; // 时长是估算的条目(未合成或文字已改)
};

// opts.min:场景最短帧数(动画需要时);opts.hold:某条之后额外停顿的帧数(给动画留时间)
// opts.lead:开头留白帧数(默认 VOICE_LEAD;放大镜头要先推近再开口)
export const layout = (
  cues: VCue[],
  opts: { min?: number; hold?: Record<string, number>; lead?: number } = {},
): Laid => {
  let t = opts.lead ?? VOICE_LEAD;
  const start: Record<string, number> = {};
  const end: Record<string, number> = {};
  const out: Cue[] = [];
  const estimated: string[] = [];
  for (const c of cues) {
    if (c.minAt !== undefined) t = Math.max(t, c.minAt);
    start[c.id] = t;
    out.push({ at: t / 30, text: c.text });
    const t2 = TIMING[c.id];
    if (!t2 || t2.voice !== voiceText(c)) estimated.push(c.id);
    t += cueFrames(c);
    end[c.id] = t;
    t += VOICE_GAP + (opts.hold?.[c.id] ?? 0);
  }
  const duration = Math.max(opts.min ?? 0, t - VOICE_GAP + VOICE_TAIL);
  return { cues: out, start, end, duration, estimated };
};

// ============ S0 冷开场 ============
export const S0_CUES: VCue[] = [
  { id: 's0.verb', text: '一个动词:stehen。', voice: '一个动词,意思是站。' },
  { id: 's0.prefix', text: '给它加上前缀,' },
  { id: 's0.newverb', text: '就变成新的动词。' },
  { id: 's0.count', text: `${zhNum(PREFIX_COUNT)}个前缀,${zhNum(PREFIX_COUNT)}个动词。` },
  { id: 's0.nouns', text: '大多数还能配一个名词。' },
  { id: 's0.gaps', text: `但有${zhNum(GAP_COUNT)}个,配不出来。` },
  { id: 's0.next', text: '我们逐个来看。' },
];
export const S0 = layout(S0_CUES);

// ============ S1 造词机:stehen + auf → aufstehen;+ 词干名词 → der Aufstand ============
export const S1_DEMO = STEHEN_PREFIXES.find((p) => p.id === 'auf')!;
export const S1_CUES: VCue[] = [
  { id: 's1.machine', text: '这是一台造词机。' },
  { id: 's1.stem', text: '放进词干 stehen,', voice: '放进一个词干,' },
  { id: 's1.prefix', text: '装上前缀 auf-,', voice: '装上一个前缀,' },
  { id: 's1.verb', text: '出来新动词 aufstehen:起床。', voice: '出来一个新动词,意思是起床。' },
  { id: 's1.noun', text: '再换成词干名词 -stand,', voice: '再换成词干名词,' },
  { id: 's1.result', text: '得到 der Aufstand:起义。', voice: '得到一个名词,意思是起义。' },
  { id: 's1.drift', text: '站起来,变成了起义。' },
  { id: 's1.theme', text: '这一集,名词的意思会漂得很远。' },
];
// hold:前缀、词尾落进机器需要约 40 帧,下一句要等动画做完
export const S1 = layout(S1_CUES, { hold: { 's1.prefix': 12, 's1.noun': 14 } });

// 合成脚本读取的全部旁白(按场景);新场景做好后加进来
// ============ S2 三区地图 ============
export const S2_CUES: VCue[] = [
  { id: 's2.intro', text: '整台机器分成三个区。' },
  { id: 's2.a', text: `A区:${zhNum(prefixesIn('A').length)}根可分前缀。` },
  { id: 's2.b', text: `B区:${zhNum(prefixesIn('B').length)}个不可分前缀,` },
  { id: 's2.b2', text: '像黑盒,只看结果。' },
  { id: 's2.c', text: `C区:${zhNum(prefixesIn('C').length)}个两可前缀,` },
  { id: 's2.c2', text: '两种读法,意思不同。' },
  { id: 's2.next', text: '先从 A 区开始。' },
];
export const S2 = layout(S2_CUES);

// ============ S3 A 区:总览 → 逐根放大 → 回总览点亮名词 ============
// 镜头时长由配音决定;tempo 只决定讲几句、放大到多大。
// 几何沿用 E05 的十个方位:auf 向上、ab 向下、vor 向前……bei 用并排双线管("在旁边")。

export type PipeGeom = {
  path: string;
  end: { x: number; y: number; angle: number };
  capsule: { x: number; y: number };
  label: { x: number; y: number; anchor: 'start' | 'middle' | 'end' };
  double?: boolean;
};

// 一根管道镜头里的旁白:act = 动作场景,verb = 动词与意思,noun = 名词(或"没有名词"),extra = 补一句
export type PipeNarr = { act: VCue; verb?: VCue; noun: VCue; extra?: VCue };

export type StehenPipe = StehenPrefix & {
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
  ab: { path: 'M800 510V690Q800 812 872 812', end: { x: 872, y: 812, angle: 0 }, capsule: { x: 800, y: 600 }, label: { x: 884, y: 782, anchor: 'start' } }, // 上移:名词行不能压到字幕条
  durch: { path: 'M735 510V760H622', end: { x: 622, y: 760, angle: 180 }, capsule: { x: 692, y: 760 }, label: { x: 610, y: 766, anchor: 'end' } },
  ein: { path: 'M710 440H398', end: { x: 398, y: 440, angle: 180 }, capsule: { x: 545, y: 440 }, label: { x: 274, y: 432, anchor: 'middle' } },
  nach: { path: 'M725 390V140H430', end: { x: 430, y: 140, angle: 180 }, capsule: { x: 725, y: 250 }, label: { x: 420, y: 146, anchor: 'end' } },
};

type PipeExtra = Omit<StehenPipe, keyof StehenPrefix | 'tempo' | 'geom'>;
const PIPE_EXTRA: Record<string, PipeExtra> = {
  auf: {
    captionZh: '从躺着到站起来',
    example: { text: 'Ich stehe um sieben Uhr auf.', stem: 'stehe', prefix: 'auf' },
    narr: {
      act: { id: 's3.auf.act', text: 'auf,向上。人从躺着站起来。', voice: '向上。人从躺着站起来。' },
      verb: { id: 's3.auf.verb', text: 'aufstehen,起床,站起来。', voice: '意思是起床,站起来。' },
      noun: { id: 's3.auf.noun', text: '名词 der Aufstand,却是起义。', voice: '它的名词,却是起义。' },
      extra: { id: 's3.auf.extra', text: '一群人站起来,就是起义。' },
    },
  },
  an: {
    captionZh: '站到队伍后面',
    example: { text: 'Wir stehen an der Kasse an.', stem: 'stehen', prefix: 'an' },
    narr: {
      act: { id: 's3.an.act', text: 'an,靠上去。站到队伍后面。', voice: '靠上去。站到队伍后面。' },
      verb: { id: 's3.an.verb', text: 'anstehen,排队;也指待办。', voice: '意思是排队,也指待办。' },
      noun: { id: 's3.an.noun', text: '名词 der Anstand,却是得体。', voice: '它的名词,却是得体。' },
    },
  },
  aus: {
    captionZh: '位置还空着,人还没到',
    example: { text: 'Die Antwort steht noch aus.', stem: 'steht', prefix: 'aus' },
    narr: {
      act: { id: 's3.aus.act', text: 'aus,在外面。位置还空着。', voice: '在外面。位置还空着。' },
      verb: { id: 's3.aus.verb', text: 'ausstehen,还没到来;也指忍受。', voice: '意思是还没到来,也指忍受。' },
      noun: { id: 's3.aus.noun', text: '名词 der Ausstand,罢工。', voice: '它的名词,是罢工。' },
    },
  },
  zu: {
    captionZh: '这一份,归他',
    example: { text: 'Das Geld steht dir zu.', stem: 'steht', prefix: 'zu' },
    narr: {
      act: { id: 's3.zu.act', text: 'zu,朝向他。这一份归他。', voice: '朝向他。这一份归他。' },
      verb: { id: 's3.zu.verb', text: 'zustehen,应得。', voice: '意思是应得。' },
      noun: { id: 's3.zu.noun', text: '名词 der Zustand,却是状态。', voice: '它的名词,却是状态。' },
    },
  },
  vor: {
    captionZh: '站到队伍最前面',
    example: { text: 'Sie steht der Firma vor.', stem: 'steht', prefix: 'vor' },
    narr: {
      act: { id: 's3.vor.act', text: 'vor,在前面。站到队伍最前。', voice: '在前面。站到队伍最前。' },
      verb: { id: 's3.vor.verb', text: 'vorstehen,突出;也指主管。', voice: '意思是突出,也指主管。' },
      noun: { id: 's3.vor.noun', text: '名词 der Vorstand,董事会。', voice: '它的名词,是董事会。' },
      extra: { id: 's3.vor.extra', text: '站在最前面的人,就是领导。' },
    },
  },
  bei: {
    captionZh: '站在旁边,扶一把',
    narr: {
      act: { id: 's3.bei.act', text: 'bei,在旁边。站过去扶一把。', voice: '在旁边。站过去扶一把。' },
      verb: { id: 's3.bei.verb', text: 'beistehen,帮助。', voice: '意思是帮助。' },
      noun: { id: 's3.bei.noun', text: '名词 der Beistand,援助。', voice: '它的名词,是援助。' },
    },
  },
  ab: {
    captionZh: '两人隔开一段',
    narr: {
      act: { id: 's3.ab.act', text: 'ab,离开一段。两人隔开站。', voice: '离开一段。两人隔开站。' },
      verb: { id: 's3.ab.verb', text: 'abstehen,翘起,隔开。', voice: '意思是翘起,隔开。' },
      noun: { id: 's3.ab.noun', text: '名词 der Abstand,距离。', voice: '它的名词,是距离。' },
    },
  },
  durch: {
    captionZh: '顶着风雨站到最后',
    narr: {
      act: { id: 's3.durch.act', text: 'durch,穿过。顶着风雨站到最后。', voice: '穿过。顶着风雨站到最后。' },
      verb: { id: 's3.durch.verb', text: 'durchstehen,挺过去。', voice: '意思是挺过去。' },
      noun: { id: 's3.durch.noun', text: '但没有名词。' },
    },
  },
  ein: {
    captionZh: '站出来担保',
    rareNote: '较少用',
    narr: {
      act: { id: 's3.ein.act', text: 'ein,站进来:担保,少用。', voice: '站进来,就是担保。少用。' },
      noun: { id: 's3.ein.noun', text: 'der Einstand,首秀。', voice: '名词是首秀。' },
    },
  },
  nach: {
    captionZh: '站在后面,矮一截',
    rareNote: '较少用 · 没有名词',
    narr: {
      act: { id: 's3.nach.act', text: 'nach,站在后面:逊色于,少用。', voice: '站在后面,就是逊色。少用。' },
      noun: { id: 's3.nach.noun', text: '没有名词。' },
    },
  },
};

export const STEHEN_PIPES: StehenPipe[] = prefixesIn('A').map((p) => ({
  ...p,
  tempo: p.tempo!,
  geom: GEOM[p.id],
  ...PIPE_EXTRA[p.id],
}));

export const pipeCues = (p: StehenPipe): VCue[] =>
  [p.narr.act, p.narr.verb, p.narr.noun, p.narr.extra].filter((c): c is VCue => !!c);

const A_COUNT = prefixesIn('A').length;
const A_NOUNS = prefixesIn('A').filter((p) => p.noun).length;

export const S3_INTRO_CUES: VCue[] = [
  { id: 's3.intro.verb', text: 'stehen,站。', voice: '这个动词,意思是站。' },
  { id: 's3.intro.pipes', text: `它有${zhNum(A_COUNT)}根可分前缀的管道,` },
  { id: 's3.intro.way', text: '每一根,都是一种站法。' },
  { id: 's3.intro.first', text: '先看最常用的五根。' },
];
export const S3_OUTRO_CUES: VCue[] = [
  { id: 's3.outro.count', text: `${zhNum(A_COUNT)}根管,${zhNum(A_COUNT)}个新动词,` },
  { id: 's3.outro.nouns', text: `${zhNum(A_NOUNS)}个有名词,` },
  { id: 's3.outro.der', text: '都是 der,词干是 Stand。', voice: '都是阳性的词干名词。' },
  { id: 's3.outro.drift', text: '而且,意思大多漂走了。' },
];

// 总览:管道逐根伸出约需 30 + 9×24 + 36 帧;收尾:名词逐个点亮约需 12 + 9×14 + 14 帧
export const S3_INTRO = layout(S3_INTRO_CUES, { min: 290 });
export const S3_SHOTS = STEHEN_PIPES.map((pipe) => ({ pipe, laid: layout(pipeCues(pipe), { lead: 18 }) }));
export const S3_OUTRO = layout(S3_OUTRO_CUES, { min: 170 });

// S3 内部时间轴:开场 → 十个镜头 → 收尾。start 为相对 S3 起点的帧数。
export type Segment = { key: string; laid: Laid; cues: VCue[]; start: number };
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

// ============ S4 拆装时刻:aufstehen ============
// SeparationMoment 的三个阶段固定在第 20 / 295 / 515 帧出现;每个阶段的第一句用 minAt 等画面出来再说。
export const SEP_WORD_ID = 'aufstehen';
export const S4_CUES: VCue[] = [
  { id: 's4.intro', text: `${zhNum(A_COUNT)}根管道,都是可分前缀。`, minAt: 20 },
  { id: 's4.jump', text: '前缀在句子里会跳开。' },
  { id: 's4.wrong', text: '像这样留在原位,德语不答应。' },
  { id: 's4.v2', text: '动词词干站第二位,', minAt: 300 },
  { id: 's4.end', text: '前缀跳到句尾。' },
  { id: 's4.stress', text: '可分前缀要重读。' },
  { id: 's4.past', text: '完成时里,ge 钻进中间。', voice: '完成时里,有个音节钻进中间。', minAt: 520 },
  { id: 's4.aux', text: '注意:aufstehen 用 sein,', voice: '注意,这个词的助动词不一样,' },
  { id: 's4.irr', text: '分词 gestanden,不规则。', voice: '分词也不规则。' },
];
export const S4 = layout(S4_CUES, { min: 720 });

// ============ S5 B 区:6 个黑盒(不可分前缀),er 卡住 ============
// 每个黑盒两句:verb = 动词与意思(芯片落入、出口卡弹出),noun = 名词(或"没有名词")。
// feelZh = 前缀的抽象功能,只写在黑盒上,配音不读。
export type BlackBox = StehenPrefix & {
  feelZh: string;
  jam: boolean; // 冷门:卡住冒烟
  jamNote?: string;
  narr: { verb: VCue; noun: VCue };
};

const BOX_EXTRA: Record<string, Omit<BlackBox, keyof StehenPrefix>> = {
  be: {
    feelZh: '作用到对象上', jam: false,
    narr: {
      verb: { id: 's5.be.verb', text: 'be-:bestehen,存在;考试通过。', voice: '第一个,意思是存在,也指考试通过。' },
      noun: { id: 's5.be.noun', text: '名词 der Bestand,库存。', voice: '它的名词,是库存。' },
    },
  },
  ent: {
    feelZh: '开始 · 产生', jam: false,
    narr: {
      verb: { id: 's5.ent.verb', text: 'ent-:entstehen,产生。', voice: '下一个,意思是产生。' },
      noun: { id: 's5.ent.noun', text: '名词 die Entstehung,换成 -ung。', voice: '它的名词换了词尾,是阴性。' },
    },
  },
  ge: {
    feelZh: '少见的前缀', jam: false,
    narr: {
      verb: { id: 's5.ge.verb', text: 'ge-:gestehen,招认。', voice: '再一个,意思是招认。' },
      noun: { id: 's5.ge.noun', text: '名词 das Geständnis,供词。', voice: '名词是供词,又是一种新词尾。' },
    },
  },
  ver: {
    feelZh: '改变', jam: false,
    narr: {
      verb: { id: 's5.ver.verb', text: 'ver-:verstehen,理解。', voice: '意思是理解。' },
      noun: { id: 's5.ver.noun', text: '名词 der Verstand,理智。', voice: '它的名词,是理智。' },
    },
  },
  wider: {
    feelZh: '反对', jam: false,
    narr: {
      verb: { id: 's5.wider.verb', text: 'wider-:widerstehen,抵抗。', voice: '意思是抵抗。' },
      noun: { id: 's5.wider.noun', text: '名词 der Widerstand,阻力。', voice: '它的名词,是阻力。' },
    },
  },
  er: {
    feelZh: '得到', jam: true, jamNote: '书面语 · 少用',
    narr: {
      verb: { id: 's5.er.verb', text: 'er-:管子卡住了。', voice: '最后一个,管子卡住了。' },
      noun: { id: 's5.er.noun', text: 'erstehen,购得;少用,没有名词。', voice: '这个动词很少用,也没有名词。' },
    },
  },
};

export const BLACK_BOXES: BlackBox[] = prefixesIn('B').map((p) => ({ ...p, ...BOX_EXTRA[p.id] }));

export const S5_INTRO_CUES: VCue[] = [
  { id: 's5.intro', text: `${zhNum(BLACK_BOXES.length)}个不可分前缀,是黑盒。` },
  { id: 's5.look', text: '看不见里面,只看出口。' },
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
  ...S5_RULE_CUES,
];
// hold:每个黑盒的名词句后多停一会儿,让卡片看清;三个标志之间也留出卡片入场时间
export const S5 = layout(S5_CUES, {
  hold: {
    ...Object.fromEntries(BLACK_BOXES.map((b) => [b.narr.noun.id, 10])),
    's5.look': 10, 's5.rules': 6, 's5.r1': 12, 's5.r2': 12,
  },
  min: 0,
});

// ============ S6 C 区:3 根双面管(两可前缀) ============
// 每根管子三句:sep = 可分读法(重音在前缀),insep = 翻面后的不可分读法(重音在词干),noun = 名词。
// 翻面动画在 insep 句开头,和配音"翻过来"对齐。分词形式只写在画面上。
export type DualItem = StehenPrefix & {
  sep: { meaningZh: string; participle: string; rare?: boolean };
  insep: { meaningZh: string; participle: string };
  narr: { sep: VCue; insep: VCue; noun: VCue };
};

const DUAL_EXTRA: Record<string, Omit<DualItem, keyof StehenPrefix>> = {
  ueber: {
    sep: { meaningZh: '突出来', participle: 'übergestanden' },
    insep: { meaningZh: '挺过去', participle: 'überstanden' },
    narr: {
      sep: { id: 's6.ueber.sep', text: 'ÜBERstehen,重音在前缀:突出来。', voice: '第一根,重音在前面,意思是突出来。' },
      insep: { id: 's6.ueber.insep', text: '翻面:überSTEHen,挺过去。', voice: '翻过来,重音在后面,意思是挺过去。' },
      noun: { id: 's6.ueber.noun', text: '名词 der Überstand,突出部分。', voice: '名词是阳性,指突出的部分。' },
    },
  },
  unter: {
    sep: { meaningZh: '站到下面避一避', participle: 'untergestanden' },
    insep: { meaningZh: '隶属于', participle: 'unterstanden' },
    narr: {
      sep: { id: 's6.unter.sep', text: 'UNTERstehen:站到下面避一避。', voice: '第二根,重音在前面,是站到底下避雨。' },
      insep: { id: 's6.unter.insep', text: '翻面:unterSTEHen,隶属于。', voice: '翻过来,意思是隶属于谁。' },
      noun: { id: 's6.unter.noun', text: '名词 der Unterstand,避雨处。', voice: '名词是避雨的地方。' },
    },
  },
  um: {
    sep: { meaningZh: '死掉(口语)', participle: 'umgestanden', rare: true },
    insep: { meaningZh: '围住', participle: 'umstanden' },
    narr: {
      sep: { id: 's6.um.sep', text: 'UMstehen:口语里指死掉,少用。', voice: '第三根,重音在前面,口语里指死掉,很少用。' },
      insep: { id: 's6.um.insep', text: '翻面:umSTEHen,围住。', voice: '翻过来,意思是围成一圈。' },
      noun: { id: 's6.um.noun', text: '名词 der Umstand,却漂成了"情况"。', voice: '名词却漂成了情况。' },
    },
  },
};

export const DUAL_ITEMS: DualItem[] = prefixesIn('C').map((p) => ({ ...p, ...DUAL_EXTRA[p.id] }));

export const S6_INTRO_CUES: VCue[] = [
  { id: 's6.intro', text: `最后${zhNum(DUAL_ITEMS.length)}个前缀,可分也可不分。` },
  { id: 's6.face', text: '每根管子有两面,' },
  { id: 's6.key', text: '看重音落在哪儿。' },
];
export const S6_OUTRO_CUES: VCue[] = [{ id: 's6.outro', text: '重音,就是翻面的开关。' }];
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
  },
  min: 0,
});

// ============ S7 名词化车间:4 条传送带 ============
// 词干名词(der)/ -ung(die)/ -nis(das)/ 名词化不定式(das)。前三条的名词从 STEHEN_PREFIXES 统计;
// 不定式那条是示例(任何动词都行),不计入名词总数。没有 -er 道(Vorsteher 等太冷门,已和用户确认不讲)。
export type StehenLane = {
  id: 'stem' | 'ung' | 'nis' | 'inf';
  suffix: string; // 左侧章上的字
  article: Article;
  hintZh: string;
  tags: { text: string; drift?: boolean }[];
  note?: string;
  example?: boolean; // 示例道:不计入总数,虚线
  cues: VCue[]; // 这条道的旁白;第一句开始时激活,名词牌在第一句内依次出现
};

const nounsBy = (rule: StehenNoun['rule']) =>
  STEHEN_PREFIXES.filter((p) => p.noun?.rule === rule).map((p) => ({ text: p.noun!.text, drift: !!p.noun!.drift }));
const STEM_N = nounsBy('stem').length;

export const STEHEN_LANES: StehenLane[] = [
  {
    id: 'stem', suffix: '词干名词', article: 'der', hintZh: 'steh → Stand', tags: nounsBy('stem'),
    cues: [
      { id: 's7.stem', text: '第一条:词干名词,steh 变成 Stand。', voice: '第一条,词干直接变成名词。' },
      { id: 's7.stem.count', text: `${zhNum(STEM_N)}个,全是 der。`, voice: `一共${zhNum(STEM_N)}个,全是阳性。` },
      { id: 's7.stem.drift', text: '黄色的几个,意思已经漂远了。' },
    ],
  },
  {
    id: 'ung', suffix: '-ung', article: 'die', hintZh: '动作 · 过程', tags: nounsBy('ung'),
    cues: [{ id: 's7.ung', text: '第二条:-ung,die Entstehung。', voice: '第二条,换个词尾,变成阴性。' }],
  },
  {
    id: 'nis', suffix: '-nis', article: 'das', hintZh: '结果', tags: nounsBy('nis'),
    note: 'ver 的第二个名词 das Verständnis(理解)也走这条',
    cues: [
      { id: 's7.nis', text: '第三条:-nis,das Geständnis。', voice: '第三条,新的词尾,变成中性。' },
      { id: 's7.nis.note', text: 'das Verständnis 也走这一条。', voice: '理解的另一个名词,也走这一条。' },
    ],
  },
  {
    id: 'inf', suffix: '名词化不定式', article: 'das', hintZh: '动词原形大写', example: true,
    tags: [{ text: 'Stehen' }, { text: 'Aufstehen' }, { text: 'Verstehen' }],
    note: '示例:任何动词都能这样用,不计入名词总数',
    cues: [
      { id: 's7.inf', text: '第四条:原形直接当名词,das Stehen。', voice: '第四条,动词原形直接当名词,也是中性。' },
      { id: 's7.inf.any', text: '每个动词都能这样用。' },
    ],
  },
];

// 名词总数(不含示例道)按冠词统计,S7 总结卡和 S8 回顾共用
export const ARTICLE_COUNTS: Record<Article, number> = { der: 0, die: 0, das: 0 };
for (const p of STEHEN_PREFIXES) if (p.noun) ARTICLE_COUNTS[p.noun.article]++;

export const S7_INTRO_CUES: VCue[] = [
  { id: 's7.intro', text: '名词化车间。' },
  { id: 's7.how', text: '动词变名词,看它走哪条传送带。' },
];
export const S7_SUM_CUES: VCue[] = [
  { id: 's7.sum', text: '看构词,猜冠词:' },
  { id: 's7.sum.der', text: '词干名词,der;', voice: '词干名词,阳性;' },
  { id: 's7.sum.die', text: '-ung,die;', voice: '第二条词尾,阴性;' },
  { id: 's7.sum.das', text: '-nis 和不定式,das。', voice: '第三、第四条,中性。' },
];
export const S7_CUES: VCue[] = [...S7_INTRO_CUES, ...STEHEN_LANES.flatMap((l) => l.cues), ...S7_SUM_CUES];
export const S7 = layout(S7_CUES, {
  hold: {
    's7.how': 6,
    ...Object.fromEntries(STEHEN_LANES.map((l) => [l.cues[l.cues.length - 1].id, 12])),
    's7.sum': 6, 's7.sum.der': 8, 's7.sum.die': 8,
  },
  min: 0,
});

// ============ S8 回顾与预告 ============
// 数字卡(1 词干 / 19 动词 / 16 名词)→ 冠词比例条 → 漂移例子 → 要点 → 预告。数字全部从数据统计。
// 预告不点名下一个词干(用户未指定)。
export const DRIFT_EXAMPLES = STEHEN_PREFIXES.filter((p) => p.noun?.drift && ['zu', 'ab', 'um'].includes(p.id));
export const S8_CUES: VCue[] = [
  { id: 's8.intro', text: '回顾一下这台机器。' },
  { id: 's8.stem', text: '一个词干 stehen,', voice: '一个词干,意思是站,' },
  { id: 's8.verbs', text: `${zhNum(PREFIX_COUNT)}个前缀,${zhNum(PREFIX_COUNT)}个动词,` },
  { id: 's8.nouns', text: `${zhNum(NOUN_COUNT)}个名词,${zhNum(GAP_COUNT)}个空位。` },
  { id: 's8.bar', text: `der 占了${zhNum(ARTICLE_COUNTS.der)}个。`, voice: `阳性占了${zhNum(ARTICLE_COUNTS.der)}个。` },
  { id: 's8.drift', text: '这台机器的特点:名词的意思会漂。' },
  { id: 's8.key', text: '前缀改意思,构词定冠词。' },
  { id: 's8.next', text: '下一台机器,换一个词干。' },
];
export const S8 = layout(S8_CUES, {
  hold: { 's8.nouns': 6, 's8.bar': 16, 's8.drift': 30, 's8.key': 16, 's8.next': 30 },
  min: 0,
});

export const VOICE_SCENES: { scene: string; cues: VCue[] }[] = [
  { scene: 'S0', cues: S0_CUES },
  { scene: 'S1', cues: S1_CUES },
  { scene: 'S2', cues: S2_CUES },
  { scene: 'S3', cues: [...S3_INTRO_CUES, ...STEHEN_PIPES.flatMap(pipeCues), ...S3_OUTRO_CUES] },
  { scene: 'S4', cues: S4_CUES },
  { scene: 'S5', cues: S5_CUES },
  { scene: 'S6', cues: S6_CUES },
  { scene: 'S7', cues: S7_CUES },
  { scene: 'S8', cues: S8_CUES },
];
