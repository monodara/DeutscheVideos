import { COLORS } from '../theme';
import type { Cue, Tempo } from './fahren';
import { ARTICLE_COUNTS as GEBEN_ARTICLE_COUNTS } from './geben';
import timingJson from './nehmen-voice-timing.json';
import { ARTICLE_COUNTS as SETZEN_ARTICLE_COUNTS } from './setzen';
import { ARTICLE_COUNTS as STEHEN_ARTICLE_COUNTS } from './stehen';
import { ARTICLE_COUNTS as STELLEN_ARTICLE_COUNTS } from './stellen';
import { makeLayout, zhCount, zhNum, type Laid, type Segment, type Timing, type VCue } from './voice';

// ============ E10 · nehmen 词族 ============
// 21 个前缀:A 可分 14 · X 复合 2(entgegen、heraus)· B 不可分 4 · C 两可 1(über)。选取规则:动词频度 ≥ 3。
// 名词主线:词干变音 nehm → nahm 得到 die -nahme(17 个),另有 3 个走 die -nehmung;共 20 个,全是 die。
// 名词化不定式(das Benehmen、das Unternehmen)不计入(同 E09 的 das Entsetzen)→ be 是唯一空位。
// DWDS 已核对(2026-12),释义与频度见 docs/nehmen-facts-v0.1.md;分镜见 docs/nehmen-storyboard-v0.1.md。
export type { Cue, Tempo, VCue, Laid, Segment };
export { ARTICLE_COLOR, TEMPO_FRAMES } from './fahren';
export { zhCount, zhNum };

export type Article = 'der' | 'die' | 'das';
export type Zone = 'A' | 'X' | 'B' | 'C';
export const ZONES: Zone[] = ['A', 'X', 'B', 'C'];
export const ZONE_NAME: Record<Zone, string> = { A: '可分离', X: '复合前缀', B: '不可分离', C: '两可' };

export type NehmenNoun = {
  article: Article;
  text: string; // 'Aufnahme'
  glossZh: string;
  rule: 'nahme' | 'nehmung';
  drift?: string; // '漂移:从"X"到"Y"'
  rare?: boolean; // DWDS 频度 ≤ 1,画面标"少用"
};

// C 区两种读法:重音位置、意思、分词;nounSide 指名词对应哪一面
export type DualReading = { stress: string; meaningZh: string; participle: string };

export type NehmenPrefix = {
  id: string; // 与 COLORS.prefix 的键一致(B 区用 blackGold)
  zone: Zone;
  prefix: string;
  verb: string;
  color: string;
  meaningZh: string;
  tempo?: Tempo; // 仅 A 区
  dual?: { sep: DualReading; insep: DualReading; nounSide: 'sep' | 'insep' }; // 仅 C 区
  noun?: NehmenNoun;
  extra?: { article: Article; text: string; glossZh: string }; // 不计入总数的名词化不定式
};

const G = COLORS.prefix.blackGold;
const P = COLORS.prefix;
const nahme = (text: string, glossZh: string, extra: Partial<NehmenNoun> = {}): NehmenNoun => ({ article: 'die', text, glossZh, rule: 'nahme', ...extra });
const nehmung = (text: string, glossZh: string, extra: Partial<NehmenNoun> = {}): NehmenNoun => ({ article: 'die', text, glossZh, rule: 'nehmung', ...extra });

// 顺序 = 讲解顺序(A 区按词频分档:常用 5 / 中速 5 / 快进 4)
export const NEHMEN_PREFIXES: NehmenPrefix[] = [
  // ---- A 可分 14 ----
  {
    id: 'an', zone: 'A', prefix: 'an', verb: 'annehmen', color: P.an, tempo: 'normal', meaningZh: '接受 · 录用 · 假设',
    noun: nahme('Annahme', '接受 · 假设', { drift: '漂移:从"接过来"到"假设"' })
  },
  {
    id: 'auf', zone: 'A', prefix: 'auf', verb: 'aufnehmen', color: P.auf, tempo: 'normal', meaningZh: '拾起 · 接纳 · 拍摄',
    noun: nahme('Aufnahme', '接纳 · 照片 · 录音', { drift: '漂移:从"拾起来"到"照片"' })
  },
  {
    id: 'ab', zone: 'A', prefix: 'ab', verb: 'abnehmen', color: P.ab, tempo: 'normal', meaningZh: '取下 · 验收 · 减少 · 变瘦',
    noun: nahme('Abnahme', '减少 · 验收', { drift: '漂移:从"拿下来"到"减少"' })
  },
  {
    id: 'aus', zone: 'A', prefix: 'aus', verb: 'ausnehmen', color: P.aus, tempo: 'normal', meaningZh: '掏出 · 排除在外',
    noun: nahme('Ausnahme', '例外', { drift: '漂移:从"拿出去"到"例外"' })
  },
  {
    id: 'ein', zone: 'A', prefix: 'ein', verb: 'einnehmen', color: P.ein, tempo: 'normal', meaningZh: '收取 · 服(药)· 占领',
    noun: nahme('Einnahme', '收入 · 服药', { drift: '漂移:从"拿进来"到"收入"' })
  },
  {
    id: 'teil', zone: 'A', prefix: 'teil', verb: 'teilnehmen', color: P.teil, tempo: 'medium', meaningZh: '参加',
    noun: nahme('Teilnahme', '参加 · 同情')
  },
  {
    id: 'wahr', zone: 'A', prefix: 'wahr', verb: 'wahrnehmen', color: P.wahr, tempo: 'medium', meaningZh: '感知 · 行使(权利)',
    noun: nehmung('Wahrnehmung', '感知 · 履行', { drift: '漂移:从"留意"到"感知"' })
  },
  {
    id: 'vor', zone: 'A', prefix: 'vor', verb: 'vornehmen', color: P.vor, tempo: 'medium', meaningZh: '着手 · sich ~ 打算',
    noun: nahme('Vornahme', '实施(公文语)')
  },
  {
    id: 'mit', zone: 'A', prefix: 'mit', verb: 'mitnehmen', color: P.mit, tempo: 'medium', meaningZh: '随身带走 · 捎带',
    noun: nahme('Mitnahme', '携带')
  },
  {
    id: 'zu', zone: 'A', prefix: 'zu', verb: 'zunehmen', color: P.zu, tempo: 'medium', meaningZh: '增加 · 变胖',
    noun: nahme('Zunahme', '增加')
  },
  {
    id: 'fest', zone: 'A', prefix: 'fest', verb: 'festnehmen', color: P.fest, tempo: 'fast', meaningZh: '逮捕',
    noun: nahme('Festnahme', '逮捕')
  },
  {
    id: 'zurueck', zone: 'A', prefix: 'zurück', verb: 'zurücknehmen', color: P.zurueck, tempo: 'fast', meaningZh: '收回 · 退货 · 撤回',
    noun: nahme('Zurücknahme', '撤回', { rare: true })
  },
  {
    id: 'weg', zone: 'A', prefix: 'weg', verb: 'wegnehmen', color: P.weg, tempo: 'fast', meaningZh: '拿走 · 占用',
    noun: nahme('Wegnahme', '拿走(法律用语)', { rare: true })
  },
  {
    id: 'hin', zone: 'A', prefix: 'hin', verb: 'hinnehmen', color: P.hin, tempo: 'fast', meaningZh: '忍受 · 接受',
    noun: nahme('Hinnahme', '忍受 · 默认', { rare: true })
  },
  // ---- X 复合 2 ----
  {
    id: 'entgegen', zone: 'X', prefix: 'entgegen', verb: 'entgegennehmen', color: P.entgegen, meaningZh: '接收 · 受理',
    noun: nahme('Entgegennahme', '接收 · 受理')
  },
  {
    id: 'heraus', zone: 'X', prefix: 'heraus', verb: 'herausnehmen', color: P.heraus, meaningZh: '取出 · sich ~ 放肆',
    noun: nahme('Herausnahme', '取出', { rare: true })
  },
  // ---- B 不可分 4 ----
  {
    id: 'ent', zone: 'B', prefix: 'ent', verb: 'entnehmen', color: G, meaningZh: '取出 · 从中得知',
    noun: nahme('Entnahme', '提取(如抽血)')
  },
  {
    id: 'ver', zone: 'B', prefix: 'ver', verb: 'vernehmen', color: G, meaningZh: '审讯 · (雅)听到',
    noun: nehmung('Vernehmung', '审讯', { drift: '漂移:从"听到"到"审讯"' })
  },
  {
    id: 'unter', zone: 'B', prefix: 'unter', verb: 'unternehmen', color: G, meaningZh: '进行 · 采取措施',
    noun: nehmung('Unternehmung', '行动 · 企业'),
    extra: { article: 'das', text: 'Unternehmen', glossZh: '企业' }
  },
  {
    id: 'be', zone: 'B', prefix: 'be', verb: 'benehmen', color: G, meaningZh: '(sich ~)举止',
    extra: { article: 'das', text: 'Benehmen', glossZh: '举止' }
  },
  // ---- C 两可 1 ----
  {
    id: 'ueber', zone: 'C', prefix: 'über', verb: 'übernehmen', color: P.ueber, meaningZh: '披上 / 接管',
    dual: {
      sep: { stress: 'ǘbernehmen', meaningZh: '披上(大衣)', participle: 'übergenommen' },
      insep: { stress: 'übernéhmen', meaningZh: '接管 · 承担', participle: 'übernommen' },
      nounSide: 'insep',
    },
    noun: nahme('Übernahme', '接管 · 承担'),
  },
];

export const prefixesIn = (zone: Zone) => NEHMEN_PREFIXES.filter((p) => p.zone === zone);
export const ALL_NOUNS: NehmenNoun[] = NEHMEN_PREFIXES.flatMap((p) => (p.noun ? [p.noun] : []));
export const PREFIX_COUNT = NEHMEN_PREFIXES.length;
export const NOUN_COUNT = ALL_NOUNS.length;
export const NAHME_COUNT = ALL_NOUNS.filter((n) => n.rule === 'nahme').length;
export const NEHMUNG_COUNT = ALL_NOUNS.filter((n) => n.rule === 'nehmung').length;
export const GAP_PREFIXES = NEHMEN_PREFIXES.filter((p) => !p.noun);
export const GAP_COUNT = GAP_PREFIXES.length;
export const RARE_COUNT = ALL_NOUNS.filter((n) => n.rare).length;

// 名词按冠词统计(S0 / S7 / S8 共用)
export const ARTICLE_COUNTS: Record<Article, number> = { der: 0, die: 0, das: 0 };
for (const n of ALL_NOUNS) ARTICLE_COUNTS[n.article]++;
export const ALL_DIE = ARTICLE_COUNTS.die === NOUN_COUNT;

// 漂移说明 '漂移:从"拾起来"到"照片"' → ['拾起来', '照片']
export const driftPair = (n: NehmenNoun): [string, string] | null => {
  const m = n.drift?.match(/从"(.+?)"到"(.+?)"/);
  return m ? [m[1], m[2]] : null;
};

// 前几集的冠词计数(S1 / S8 对比用)
export const PREV_COUNTS: { stem: string; label: string; counts: Record<Article, number> }[] = [
  { stem: 'stehen', label: 'E06', counts: STEHEN_ARTICLE_COUNTS },
  { stem: 'geben', label: 'E07', counts: GEBEN_ARTICLE_COUNTS },
  { stem: 'stellen', label: 'E08', counts: STELLEN_ARTICLE_COUNTS },
  { stem: 'setzen', label: 'E09', counts: SETZEN_ARTICLE_COUNTS },
];

// ============ 旁白:先配音,再定时长 ============
export const { layout, cueFrames } = makeLayout(timingJson as Timing);

// ============ S0 冷开场 ============
// 先接上集预告:setzen 把它放下 → nehmen 把它拿起来;再点出 die Nahme 单独不存在,只活在前缀词里。
// 然后 21 格依次亮起,每格一个动词 + 一个名词槽;数字从数据统计。
export const NAHME_SAMPLES = NEHMEN_PREFIXES.filter((p) => ['ab', 'an', 'auf', 'ein'].includes(p.id)).map((p) => p.noun!.text);
export const S0_CUES: VCue[] = [
  { id: 's0.prev', text: 'setzen:把它放下。', voice: '上一集,把它放下。' },
  { id: 's0.verb', text: 'nehmen:把它拿起来。', voice: '这一集,把它拿起来。' },
  { id: 's0.nahme', text: '它的名词 die Nahme?单独不存在。', voice: '它的名词,单独并不存在。' },
  { id: 's0.only', text: '只活在前缀词里。' },
  { id: 's0.prefix', text: '给它加上前缀,' },
  { id: 's0.count', text: `${zhNum(PREFIX_COUNT)}个前缀,${zhNum(PREFIX_COUNT)}个动词。` },
  { id: 's0.nouns', text: `${zhNum(NOUN_COUNT)}个名词,` },
  ALL_DIE
    ? { id: 's0.die', text: '全是 die。', voice: '全是阴性。' }
    : { id: 's0.die', text: `die 有${zhNum(ARTICLE_COUNTS.die)}个。`, voice: `阴性有${zhNum(ARTICLE_COUNTS.die)}个。` },
  { id: 's0.gaps', text: `只有${zhCount(GAP_COUNT)}个前缀,配不出名词。` },
  { id: 's0.next', text: '我们逐个来看。' },
];
// hold:箱子被拿起约需 30 帧;Nahme 打叉、前缀词冒出各留一点时间
export const S0 = layout(S0_CUES, { hold: { 's0.verb': 16, 's0.nahme': 8, 's0.only': 16, 's0.die': 10, 's0.gaps': 12 } });

// ============ S1 造词机:nehmen + auf → aufnehmen;名词机变音 e → a → die Aufnahme ============
// 用户已定:S1 用 aufnehmen(变音 + 漂移一次讲清)。
export const S1_DEMO = NEHMEN_PREFIXES.find((p) => p.id === 'auf')!;
export const S1_SENSES = S1_DEMO.noun!.glossZh.split(' · '); // ['接纳', '照片', '录音']
export const S1_CUES: VCue[] = [
  { id: 's1.machine', text: '这是一台造词机。' },
  { id: 's1.stem', text: '放进词干 nehmen,', voice: '放进一个词干,' },
  { id: 's1.prefix', text: '装上前缀 auf-,', voice: '装上一个前缀,' },
  { id: 's1.verb', text: '出来新动词 aufnehmen:拾起、接纳。', voice: '出来一个新动词,意思是拾起,也是接纳。' },
  { id: 's1.noun', text: '名词机:元音 e 换成 a,', voice: '再进名词机,词干里的元音换一下,' },
  { id: 's1.result', text: '得到 die Aufnahme。', voice: '得到一个阴性名词。' },
  { id: 's1.senses', text: `它的意思:${S1_SENSES.join('、')}。`, voice: '意思是接纳,也是照片和录音。' },
  { id: 's1.theme', text: '这一集,名词几乎都是 -nahme。', voice: '这一集,名词几乎都长这个样子。' },
];
export const S1 = layout(S1_CUES, { hold: { 's1.prefix': 12, 's1.noun': 14, 's1.senses': 14, 's1.theme': 30 } });

// ============ S2 三区地图:A 14(+ 复合 2)/ B 4 / C 1 ============
const C_ONE = prefixesIn('C').length === 1 ? prefixesIn('C')[0] : null;
export const S2_CUES: VCue[] = [
  { id: 's2.intro', text: '整台机器分成三个区。' },
  { id: 's2.a', text: `A区:${zhNum(prefixesIn('A').length)}个可分前缀。` },
  { id: 's2.x', text: `旁边还有${zhCount(prefixesIn('X').length)}个复合前缀,也能分开。` },
  { id: 's2.b', text: `B区:${zhNum(prefixesIn('B').length)}个不可分前缀,` },
  { id: 's2.b2', text: '像黑盒,只看结果。' },
  C_ONE
    ? { id: 's2.c', text: `C区只有一个前缀 ${C_ONE.prefix}-,`, voice: 'C区只有一个前缀,' }
    : { id: 's2.c', text: `C区:${zhCount(prefixesIn('C').length)}个前缀,` },
  { id: 's2.c2', text: '能分也能不分,意思不一样。' },
  { id: 's2.next', text: '先从 A 区开始。' },
];
export const S2 = layout(S2_CUES, { hold: { 's2.c2': 10 } });

// ============ S3 A 区 + X 区:总览 → 逐根放大 → 回总览点亮名词 ============
// 镜头时长由配音决定;tempo 只决定放大到多大。A 区 14 根管放射状排开(E08/E09 的 11 个方位放不下),
// 方向大致对应含义:右 = 向前/靠近,左 = 往回/离开,上 auf,下 ab。X 区 2 根不画进总览,只在 A 区之后快进放大。
// 每根管末端一个名词槽(全是 die);没有空槽(A、X 区每个前缀都有名词)。

export type PipeGeom = {
  path: string;
  end: { x: number; y: number; angle: number };
  capsule: { x: number; y: number };
  label: { x: number; y: number; anchor: 'start' | 'middle' | 'end' };
};

// 一根管道镜头里的旁白:act = 动作场景,verb = 动词与意思(快进档省略),noun = 名词
export type PipeNarr = { act: VCue; verb?: VCue; noun: VCue };

export type NehmenPipe = NehmenPrefix & {
  tempo: Tempo;
  noun: NehmenNoun;
  geom?: PipeGeom; // X 区没有
  narr: PipeNarr;
  captionZh: string; // 场景卡下方一行解释
};

// 总览几何:机器中心 MAP_C,半宽 90、半高 60;管口落在椭圆上(上半 ry 300,下半 ry 270,给字幕让位)
export const MAP_C = { x: 800, y: 460 };
const ANGLE: Record<string, number> = {
  auf: 90, zu: 64.3, an: 38.6, vor: 12.9, mit: -12.9, teil: -38.6, fest: -64.3,
  ab: -90, hin: -115.7, weg: -141.4, zurueck: -167.1, ein: 167.1, aus: 141.4, wahr: 115.7,
};
const geomFor = (deg: number): PipeGeom => {
  const r = (deg * Math.PI) / 180;
  const ex = 520 * Math.cos(r);
  const ey = -(Math.sin(r) > 0 ? 300 : 270) * Math.sin(r);
  const t = Math.min(Math.abs(ex) > 1e-6 ? 90 / Math.abs(ex) : Infinity, Math.abs(ey) > 1e-6 ? 60 / Math.abs(ey) : Infinity);
  const sx = MAP_C.x + ex * t;
  const sy = MAP_C.y + ey * t;
  const end = { x: MAP_C.x + ex, y: MAP_C.y + ey };
  const len = Math.hypot(ex, ey);
  const ux = ex / len;
  const uy = ey / len;
  const anchor = ux > 0.35 ? 'start' : ux < -0.35 ? 'end' : 'middle';
  const lx = end.x + ux * 18;
  // 标签两行(动词 + 名词,行距 27):朝上的放在管口上方,朝下的放下方,水平的居中
  const ly = uy < -0.35 ? end.y - 45 : uy > 0.35 ? end.y + 40 : end.y - 2;
  const f = (v: number) => Math.round(v);
  return {
    path: `M${f(sx)} ${f(sy)}L${f(end.x)} ${f(end.y)}`,
    end: { x: f(end.x), y: f(end.y), angle: (Math.atan2(ey, ex) * 180) / Math.PI },
    capsule: { x: f(sx + (end.x - sx) * 0.55), y: f(sy + (end.y - sy) * 0.55) },
    label: { x: f(lx), y: f(ly), anchor },
  };
};

type PipeExtra = { captionZh: string; narr: PipeNarr };
const PIPE_EXTRA: Record<string, PipeExtra> = {
  // ---- 常用 5 ----
  an: {
    captionZh: '伸手接过递来的礼物',
    narr: {
      act: { id: 's3.an.act', text: 'an:伸手接过来。', voice: '第一根,伸手接过来。' },
      verb: { id: 's3.an.verb', text: 'annehmen:接受、录用、假设。', voice: '意思是接受、录用,也是假设。' },
      noun: { id: 's3.an.noun', text: 'die Annahme:接受,也是假设。', voice: '名词是接受,也是假设,意思漂远了。' },
    },
  },
  auf: {
    captionZh: '从地上拾起一张纸',
    narr: {
      act: { id: 's3.auf.act', text: 'auf:从地上拾起来。', voice: '从地上拾起来。' },
      verb: { id: 's3.auf.verb', text: 'aufnehmen:拾起、接纳、拍摄。', voice: '意思是拾起、接纳,也是拍摄。' },
      noun: { id: 's3.auf.noun', text: 'die Aufnahme:接纳、照片、录音。', voice: '名词是接纳,也是照片和录音。' },
    },
  },
  ab: {
    captionZh: '把帽子摘下来',
    narr: {
      act: { id: 's3.ab.act', text: 'ab:拿下来,摘下帽子。', voice: '拿下来。摘下帽子。' },
      verb: { id: 's3.ab.verb', text: 'abnehmen:取下、验收,也指变瘦。', voice: '意思是取下、验收,也指变瘦。' },
      noun: { id: 's3.ab.noun', text: 'die Abnahme:减少、验收。', voice: '名词是减少和验收。' },
    },
  },
  aus: {
    captionZh: '从一排里拿出一个',
    narr: {
      act: { id: 's3.aus.act', text: 'aus:从一排里拿出一个。', voice: '从一排里拿出一个。' },
      verb: { id: 's3.aus.verb', text: 'ausnehmen:掏出、排除在外。', voice: '意思是掏出,也指排除在外。' },
      noun: { id: 's3.aus.noun', text: 'die Ausnahme:例外。', voice: '名词是例外。' },
    },
  },
  ein: {
    captionZh: '把钱放进钱箱',
    narr: {
      act: { id: 's3.ein.act', text: 'ein:拿进来。', voice: '拿进来。钱放进钱箱。' },
      verb: { id: 's3.ein.verb', text: 'einnehmen:收取、服药、占领。', voice: '意思是收取,也指服药和占领。' },
      noun: { id: 's3.ein.noun', text: 'die Einnahme:收入、服药。', voice: '名词是收入,也是服药。' },
    },
  },
  // ---- 中速 5 ----
  teil: {
    captionZh: '桌旁坐进来一个人',
    narr: {
      act: { id: 's3.teil.act', text: 'teil:拿一份,加入进来。', voice: '再看五根中速的。拿一份,加入进来。' },
      verb: { id: 's3.teil.verb', text: 'teilnehmen:参加。', voice: '意思是参加。' },
      noun: { id: 's3.teil.noun', text: 'die Teilnahme:参加、同情。', voice: '名词是参加,也是同情。' },
    },
  },
  wahr: {
    captionZh: '眼睛收到远处的信号',
    narr: {
      act: { id: 's3.wahr.act', text: 'wahr:用感官接收。', voice: '用眼睛和耳朵接收。' },
      verb: { id: 's3.wahr.verb', text: 'wahrnehmen:感知,也指行使权利。', voice: '意思是感知,也指行使权利。' },
      noun: { id: 's3.wahr.noun', text: 'die Wahrnehmung:感知,不是 -nahme。', voice: '名词是感知。注意,它不换元音,加的是另一个词尾。' },
    },
  },
  vor: {
    captionZh: '拿起待办清单,准备动手',
    narr: {
      act: { id: 's3.vor.act', text: 'vor:拿到面前,准备动手。', voice: '拿到面前,准备动手。' },
      verb: { id: 's3.vor.verb', text: 'vornehmen:着手;sich ~ 打算。', voice: '意思是着手进行,加上反身代词是打算。' },
      noun: { id: 's3.vor.noun', text: 'die Vornahme:实施,公文用语。', voice: '名词是实施,多见于公文。' },
    },
  },
  mit: {
    captionZh: '出门时带上雨伞',
    narr: {
      act: { id: 's3.mit.act', text: 'mit:带着一起走。', voice: '带着一起走。出门带上雨伞。' },
      verb: { id: 's3.mit.verb', text: 'mitnehmen:随身带走、捎带。', voice: '意思是随身带走,也指捎人一程。' },
      noun: { id: 's3.mit.noun', text: 'die Mitnahme:携带。', voice: '名词是携带。' },
    },
  },
  zu: {
    captionZh: '柱子一节节往上长',
    narr: {
      act: { id: 's3.zu.act', text: 'zu:往上加。', voice: '往上加。' },
      verb: { id: 's3.zu.verb', text: 'zunehmen:增加,也指变胖。', voice: '意思是增加,也指变胖。' },
      noun: { id: 's3.zu.noun', text: 'die Zunahme:增加。', voice: '名词是增加。' },
    },
  },
  // ---- 快进 4 ----
  fest: {
    captionZh: '警察抓住小偷',
    narr: {
      act: { id: 's3.fest.act', text: 'fest:抓住不放,逮捕。', voice: '最后四根,快速过一遍。抓住不放,意思是逮捕。' },
      noun: { id: 's3.fest.noun', text: 'die Festnahme:逮捕。', voice: '名词也是逮捕。' },
    },
  },
  zurueck: {
    captionZh: '把东西拿回柜台',
    narr: {
      act: { id: 's3.zurueck.act', text: 'zurück:拿回去,收回。', voice: '拿回去,意思是收回。' },
      noun: { id: 's3.zurueck.noun', text: 'die Zurücknahme:撤回,少用。', voice: '名词是撤回,很少用。' },
    },
  },
  weg: {
    captionZh: '把桌上的东西拿走',
    narr: {
      act: { id: 's3.weg.act', text: 'weg:拿走。', voice: '拿走。' },
      noun: { id: 's3.weg.noun', text: 'die Wegnahme:拿走,少用。', voice: '名词是拿走,法律用语,很少用。' },
    },
  },
  hin: {
    captionZh: '下雨了,只好接受',
    narr: {
      act: { id: 's3.hin.act', text: 'hin:只好接受,忍了。', voice: '只好接受,忍了。' },
      noun: { id: 's3.hin.noun', text: 'die Hinnahme:忍受,少用。', voice: '名词是忍受,很少用。' },
    },
  },
  // ---- X 复合 2 ----
  entgegen: {
    captionZh: '迎上去接过一封信',
    narr: {
      act: { id: 's3.entgegen.act', text: '复合前缀 entgegen:迎上去接。', voice: '再看两个复合前缀。第一个,迎上去接。' },
      verb: { id: 's3.entgegen.verb', text: 'entgegennehmen:接收、受理。', voice: '意思是接收和受理。' },
      noun: { id: 's3.entgegen.noun', text: 'die Entgegennahme:接收。', voice: '名词是接收。' },
    },
  },
  heraus: {
    captionZh: '从抽屉里取出来',
    narr: {
      act: { id: 's3.heraus.act', text: 'heraus:从里面取出来。', voice: '从里面取出来。' },
      verb: { id: 's3.heraus.verb', text: 'herausnehmen:取出;sich ~ 放肆。', voice: '意思是取出,加上反身代词是放肆。' },
      noun: { id: 's3.heraus.noun', text: 'die Herausnahme:取出,少用。', voice: '名词是取出,很少用。' },
    },
  },
};

export const NEHMEN_PIPES: NehmenPipe[] = [...prefixesIn('A'), ...prefixesIn('X')].map((p) => ({
  ...p,
  tempo: p.tempo ?? 'fast',
  noun: p.noun!,
  geom: p.id in ANGLE ? geomFor(ANGLE[p.id]) : undefined,
  ...PIPE_EXTRA[p.id],
}));
export const A_PIPES = NEHMEN_PIPES.filter((p) => p.zone === 'A');

export const pipeCues = (p: NehmenPipe): VCue[] => [p.narr.act, p.narr.verb, p.narr.noun].filter((c): c is VCue => !!c);

const A_COUNT = A_PIPES.length;
const A_NOUNS = A_PIPES.map((p) => p.noun);
const A_ALL_DIE = A_NOUNS.every((n) => n.article === 'die');
const A_RARE = A_NOUNS.filter((n) => n.rare).length;
const NORMAL_N = NEHMEN_PIPES.filter((p) => p.tempo === 'normal').length;

export const S3_INTRO_CUES: VCue[] = [
  { id: 's3.intro.verb', text: 'nehmen:拿,把它拿起来。', voice: '这个动词,意思是拿,把它拿起来。' },
  { id: 's3.intro.pipes', text: `它有${zhNum(A_COUNT)}根可分前缀的管道,` },
  { id: 's3.intro.one', text: '每根管道末端,有一个名词槽。' },
  { id: 's3.intro.first', text: `先看最常用的${zhNum(NORMAL_N)}根。` },
];
export const S3_OUTRO_CUES: VCue[] = [
  { id: 's3.outro.count', text: `${zhNum(A_COUNT)}根管,${zhNum(A_COUNT)}个新动词,` },
  A_ALL_DIE
    ? { id: 's3.outro.nouns', text: `${zhNum(A_NOUNS.length)}个名词,全是 die。`, voice: `${zhNum(A_NOUNS.length)}个名词,全是阴性。` }
    : { id: 's3.outro.nouns', text: `${zhNum(A_NOUNS.length)}个名词。` },
  { id: 's3.outro.drift', text: '黄色的几个,意思都漂远了。' },
  { id: 's3.outro.rare', text: `变暗的${zhCount(A_RARE)}个,很少用。` },
];

// 总览:管道逐根伸出约需 30 + 13×20 + 36 帧;收尾:名词逐个点亮约需 12 + 13×12 + 14 帧
export const S3_INTRO = layout(S3_INTRO_CUES, { min: 330 });
export const S3_SHOTS = NEHMEN_PIPES.map((pipe) => ({ pipe, laid: layout(pipeCues(pipe), { lead: 18 }) }));
export const S3_OUTRO = layout(S3_OUTRO_CUES, { min: 200, hold: { 's3.outro.nouns': 16, 's3.outro.drift': 20, 's3.outro.rare': 30 } });

// S3 内部时间轴:开场 → 16 个镜头 → 收尾。start 为相对 S3 起点的帧数。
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

// ============ S4 拆装时刻:mitnehmen ============
// 用户已定:用 mitnehmen(Ich nehme den Schirm mit.)。例句数据在 src/data/words.ts。
// SeparationMoment 的三个阶段固定在第 20 / 295 / 515 帧出现;每个阶段的第一句用 minAt 等画面出来再说。
// 和上集对比:aufsetzen 是规则动词(aufgesetzt),mitnehmen 是强变化(mitgenommen)。
export const SEP_WORD_ID = 'mitnehmen';
export const S4_CUES: VCue[] = [
  { id: 's4.intro', text: `A区${zhNum(prefixesIn('A').length)}根管道,都是可分前缀。`, minAt: 20 },
  { id: 's4.jump', text: '前缀在句子里会跳开。' },
  { id: 's4.wrong', text: '像这样留在原位,德语不答应。' },
  { id: 's4.v2', text: '动词词干站第二位,', minAt: 300 },
  { id: 's4.end', text: '前缀跳到句尾,' },
  { id: 's4.mid', text: 'den Schirm 夹在中间。', voice: '雨伞夹在中间。' },
  { id: 's4.stress', text: '可分前缀要重读。' },
  { id: 's4.past', text: '完成时里,ge 钻进中间。', voice: '完成时里,有个音节钻进中间。', minAt: 520 },
  { id: 's4.aux', text: '助动词用 haben,和上集一样;', voice: '助动词和上集一样;' },
  { id: 's4.strong', text: '但这是强变化:分词 -en 结尾,', voice: '但这个动词是强变化,分词不再以 t 结尾,' },
  { id: 's4.vowel', text: '元音 e 变成 o:genommen。', voice: '元音也变了,变成 o。' },
];
export const S4 = layout(S4_CUES, { min: 720, hold: { 's4.vowel': 20 } });

// ============ S5 B 区:4 个黑盒,be 卡住(本集唯一空位) ============
// 每个黑盒:verb = 动词与意思(芯片落入、出口卡弹出),noun = 名词(名词槽亮起),
// more = 附加句(unter 弹出 das Unternehmen、be 弹出 das Benehmen 并点明空位)。
// 名词化不定式画虚线,不计入(用户已定,同 E09 的 das Entsetzen)。
// cardZh 是出口卡上的短释义,feelZh 只写在黑盒上;两者配音都不读。
export type BlackBox = NehmenPrefix & {
  feelZh: string;
  cardZh: string;
  jam?: boolean; // 卡住冒烟:没有 -nahme / -nehmung 名词
  narr: { verb: VCue; noun: VCue; more?: VCue[] };
};

const BOX_EXTRA: Record<string, Omit<BlackBox, keyof NehmenPrefix>> = {
  ent: {
    feelZh: '从里面取走', cardZh: '取出 · 从中得知',
    narr: {
      verb: { id: 's5.ent.verb', text: 'ent-:entnehmen,取出、从中得知。', voice: '第一个,意思是取出,也指从中得知。' },
      noun: { id: 's5.ent.noun', text: 'die Entnahme:提取,比如抽血。', voice: '名词是提取,比如抽血、取样。' },
    },
  },
  ver: {
    feelZh: '把话听进去', cardZh: '审讯 ·(雅)听到',
    narr: {
      verb: { id: 's5.ver.verb', text: 'ver-:vernehmen,审讯;雅语里是听到。', voice: '下一个,意思是审讯,雅语里也指听到。' },
      noun: { id: 's5.ver.noun', text: 'die Vernehmung:审讯,走 -nehmung。', voice: '名词是审讯。它也不换元音,加的是另一个词尾。' },
    },
  },
  unter: {
    feelZh: '动手去做', cardZh: '进行 · 采取措施',
    narr: {
      verb: { id: 's5.unter.verb', text: 'unter-:unternehmen,进行、采取。', voice: '意思是进行,也指采取措施。' },
      noun: { id: 's5.unter.noun', text: 'die Unternehmung:行动、企业。', voice: '名词是行动,也指企业。' },
      more: [
        { id: 's5.unter.extra', text: '更常用的是 das Unternehmen,企业。', voice: '更常用的是动词原形当名词,意思是企业。' },
        { id: 's5.unter.skip', text: '动词原形当名词,不计入总数。', voice: '它是动词原形,不计入总数。' },
      ],
    },
  },
  be: {
    feelZh: '', cardZh: '举止(sich ~)', jam: true,
    narr: {
      verb: { id: 's5.be.verb', text: 'be-:管子卡住了。', voice: '最后一个,管子卡住了。' },
      noun: { id: 's5.be.noun', text: 'sich benehmen 举止,没有 -nahme。', voice: '动词是举止表现,却没有这类名词。' },
      more: [
        { id: 's5.be.extra', text: 'das Benehmen 也只是动词原形。', voice: '常说的那个名词,也只是动词原形。' },
        { id: 's5.be.gap', text: '这是本集唯一的空位。' },
      ],
    },
  },
};

export const BLACK_BOXES: BlackBox[] = prefixesIn('B').map((p) => ({ ...p, ...BOX_EXTRA[p.id] }));
export const boxCues = (b: BlackBox): VCue[] => [b.narr.verb, b.narr.noun, ...(b.narr.more ?? [])];
const B_NOUNS = BLACK_BOXES.flatMap((b) => (b.noun ? [b.noun] : []));
const B_ALL_DIE = B_NOUNS.every((n) => n.article === 'die');

export const S5_INTRO_CUES: VCue[] = [
  { id: 's5.intro', text: `B区${zhNum(BLACK_BOXES.length)}个不可分前缀,是黑盒。` },
  { id: 's5.look', text: '看不见里面,只看出口。' },
];
export const S5_SUM_CUES: VCue[] = [
  B_ALL_DIE
    ? { id: 's5.sum', text: `B区${zhNum(B_NOUNS.length)}个名词,也全是 die。`, voice: `B区${zhNum(B_NOUNS.length)}个名词,也全是阴性。` }
    : { id: 's5.sum', text: `B区${zhNum(B_NOUNS.length)}个名词。` },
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
// hold:名词句后停一会儿看清名词槽;三个标志之间留出卡片入场时间
export const S5 = layout(S5_CUES, {
  hold: {
    ...Object.fromEntries(BLACK_BOXES.map((b) => [b.narr.noun.id, 10])),
    's5.look': 10, 's5.unter.skip': 10, 's5.be.gap': 14, 's5.sum': 16,
    's5.rules': 6, 's5.r1': 12, 's5.r2': 12, 's5.r3': 40,
  },
});

// ============ S6 C 区:1 根双面管(über) ============
// sep = 可分读法(重音在前缀),insep = 翻面后的不可分读法(重音在词干),
// noun = 名词落在哪一面(nounSide),note = 可分读法很少用。读法与分词来自 NEHMEN_PREFIXES 的 dual 字段。
// 用户已定:只有一根,卡片居中放大。
export type DualItem = NehmenPrefix & { narr: { sep: VCue; insep: VCue; noun: VCue; note: VCue } };

const DUAL_NARR: Record<string, DualItem['narr']> = {
  ueber: {
    sep: { id: 's6.ueber.sep', text: 'ÜBERnehmen,重音在前缀:披上大衣。', voice: '重音在前面,意思是把大衣披上。' },
    insep: { id: 's6.ueber.insep', text: '翻面:überNÉHMen,接管、承担。', voice: '翻过来,重音在后面,意思是接管,也是承担。' },
    noun: { id: 's6.ueber.noun', text: 'die Übernahme,来自不可分那面。', voice: '名词接管,来自不可分的那一面。' },
    note: { id: 's6.ueber.note', text: '可分的读法很少用,常见的是接管。' },
  },
};

export const DUAL_ITEMS: DualItem[] = prefixesIn('C').map((p) => ({ ...p, narr: DUAL_NARR[p.id] }));

export const S6_INTRO_CUES: VCue[] =
  DUAL_ITEMS.length === 1
    ? [{ id: 's6.intro', text: `最后只剩一个前缀 ${DUAL_ITEMS[0].prefix}-,可分也可不分。`, voice: '最后只剩一个前缀,可分也可不分。' }]
    : [{ id: 's6.intro', text: `最后${zhCount(DUAL_ITEMS.length)}个前缀,可分也可不分。` }];
S6_INTRO_CUES.push({ id: 's6.face', text: '管子有两面,' }, { id: 's6.key', text: '看重音落在哪儿。' });
export const S6_OUTRO_CUES: VCue[] = [{ id: 's6.outro', text: '重音,就是翻面的开关。' }];
export const S6_CUES: VCue[] = [
  ...S6_INTRO_CUES,
  ...DUAL_ITEMS.flatMap((d) => [d.narr.sep, d.narr.insep, d.narr.noun, d.narr.note]),
  ...S6_OUTRO_CUES,
];
// hold:可分句后留出翻面前的停顿,名词句后让卡片看清
export const S6 = layout(S6_CUES, {
  hold: {
    's6.key': 10,
    ...Object.fromEntries(DUAL_ITEMS.flatMap((d) => [[d.narr.sep.id, 10], [d.narr.noun.id, 10], [d.narr.note.id, 14]])),
    's6.outro': 30,
  },
});

// ============ S7 名词化车间:1 条主线 + 1 条旁支 ============
// 主线 20 张牌(-nahme 17 + -nehmung 3)全部从 NEHMEN_PREFIXES 统计,按前缀顺序排;-nehmung 词尾换绿色。
// 节拍:s7.nehmung 只亮 -nehmung,s7.drift 漂移的变黄,s7.rare 框出少用的。
// 旁支是虚线示例,不计入:指人 der -er、名词化不定式 das(分镜 v0.1 已定)。
export type LaneTag = { text: string; article: Article; prefixId: string; rule?: NehmenNoun['rule']; drift?: boolean; rare?: boolean };
export type NehmenLane = {
  id: 'main' | 'side';
  suffix: string; // 左侧章上的字
  article?: Article; // 主线的统一冠词;旁支每张牌自带冠词
  hintZh: string;
  tags: LaneTag[];
  note?: string;
  side?: boolean;
  cues: VCue[]; // 第一句开始时激活;名词牌在前两句内依次出现
};

const MAIN_TAGS: LaneTag[] = NEHMEN_PREFIXES.flatMap((p) =>
  p.noun ? [{ text: p.noun.text, article: p.noun.article, prefixId: p.id, rule: p.noun.rule, drift: !!p.noun.drift, rare: !!p.noun.rare }] : [],
);
export const NEHMEN_LANES: NehmenLane[] = [
  {
    id: 'main', suffix: 'nehm→nahm', article: 'die', hintZh: '词干变音(少数加 -ung)', tags: MAIN_TAGS,
    cues: [
      { id: 's7.main', text: '主线:词干变音,die -nahme。', voice: '主线,词干里的元音变一下,变成阴性。' },
      ALL_DIE
        ? { id: 's7.main.count', text: `${zhNum(NOUN_COUNT)}个名词,全是 die。`, voice: `${zhNum(NOUN_COUNT)}个名词,全是阴性。` }
        : { id: 's7.main.count', text: `${zhNum(NOUN_COUNT)}个名词,大多是 die。`, voice: `${zhNum(NOUN_COUNT)}个名词,大多是阴性。` },
      { id: 's7.nehmung', text: `其中${zhCount(NEHMUNG_COUNT)}个是 -nehmung,也是 die。`, voice: `其中${zhCount(NEHMUNG_COUNT)}个不换元音,加另一个词尾,也是阴性。` },
      { id: 's7.drift', text: '黄色的几个,意思已经漂远了。' },
      { id: 's7.rare', text: `框出来的${zhNum(RARE_COUNT)}个,很少用。` },
    ],
  },
  {
    id: 'side', suffix: '旁支', hintZh: '指人 · 原形当名词', side: true,
    tags: [
      { text: 'Teilnehmer', article: 'der', prefixId: 'teil' },
      { text: 'Unternehmer', article: 'der', prefixId: 'unter' },
      { text: 'Abnehmer', article: 'der', prefixId: 'ab' },
      { text: 'Benehmen', article: 'das', prefixId: 'be' },
      { text: 'Unternehmen', article: 'das', prefixId: 'unter' },
    ],
    note: '旁支:指人的 -er、动词原形当名词,不计入',
    cues: [
      { id: 's7.side.person', text: '旁支:指人的 der Teilnehmer,', voice: '旁支:指人的名词是阳性,比如参加者;' },
      { id: 's7.side.inf', text: '原形当名词:das Unternehmen。', voice: '动词原形当名词,是中性,比如企业。' },
      { id: 's7.side.skip', text: '旁支都不计入总数。' },
    ],
  },
];

export const S7_INTRO_CUES: VCue[] = [
  { id: 's7.intro', text: '名词化车间。' },
  { id: 's7.how', text: '这一集,只有一条主传送带。' },
];
export const S7_SUM_CUES: VCue[] = [
  { id: 's7.sum', text: '看构词,猜冠词:' },
  { id: 's7.sum.die', text: '-nahme 和 -ung,一律 die;', voice: '变音的和加词尾的,一律阴性;' },
  { id: 's7.sum.der', text: '指人的 -er,der;', voice: '指人的,阳性;' },
  { id: 's7.sum.das', text: '原形当名词,das。', voice: '原形当名词,中性。' },
];
export const S7_CUES: VCue[] = [...S7_INTRO_CUES, ...NEHMEN_LANES.flatMap((l) => l.cues), ...S7_SUM_CUES];
export const S7 = layout(S7_CUES, {
  hold: {
    's7.how': 6, 's7.main.count': 12, 's7.nehmung': 14,
    's7.drift': 14, 's7.rare': 14, 's7.side.skip': 12,
    's7.sum': 6, 's7.sum.die': 8, 's7.sum.der': 8, 's7.sum.das': 40,
  },
});

// ============ S8 回顾与预告 ============
// 数字卡(1 词干 / 21 动词 / 20 名词)→ 五集冠词比例条 → 原因 → 漂移名词 → 要点 → 预告 kommen。
// 数字全部从数据统计,前四集的冠词计数见 PREV_COUNTS。系列顺序(用户定):E11 kommen。
const ART_ZH: Record<Article, string> = { der: '阳性', die: '阴性', das: '中性' };
const ARTS: Article[] = ['der', 'die', 'das'];
// 前几集一句:全是某个冠词 → "全是";两个冠词接近(次多 ≥ 最多的 80%)→ 两个都报;否则只报最多的
const prevCue = (k: number, voiceLabel: string): VCue => {
  const pc = PREV_COUNTS[k];
  const sorted = [...ARTS].sort((a, b) => pc.counts[b] - pc.counts[a]);
  const [top, second] = sorted;
  const total = pc.counts.der + pc.counts.die + pc.counts.das;
  const id = `s8.vs${k + 1}`;
  if (pc.counts[top] === total) return { id, text: `${pc.label} ${pc.stem}:全是 ${top};`, voice: `${voiceLabel},全是${ART_ZH[top]};` };
  if (pc.counts[second] >= pc.counts[top] * 0.8) {
    const [a, b] = ARTS.filter((x) => x === top || x === second);
    return {
      id,
      text: `${pc.label} ${pc.stem}:${a} ${zhNum(pc.counts[a])}个,${b} ${zhNum(pc.counts[b])}个;`,
      voice: `${voiceLabel},${ART_ZH[a]}${zhNum(pc.counts[a])}个,${ART_ZH[b]}${zhNum(pc.counts[b])}个;`,
    };
  }
  return { id, text: `${pc.label} ${pc.stem}:${top} ${zhNum(pc.counts[top])}个;`, voice: `${voiceLabel},${ART_ZH[top]}${zhNum(pc.counts[top])}个;` };
};
export const NEXT_STEM = 'kommen';
export const DRIFT_NOUNS = ALL_NOUNS.filter((n) => n.drift);
export const S8_CUES: VCue[] = [
  { id: 's8.intro', text: '回顾一下这台机器。' },
  { id: 's8.stem', text: '一个词干 nehmen,', voice: '一个词干,意思是拿,' },
  { id: 's8.verbs', text: `${zhNum(PREFIX_COUNT)}个前缀,${zhNum(PREFIX_COUNT)}个动词,` },
  { id: 's8.nouns', text: `${zhNum(NOUN_COUNT)}个名词,${zhCount(GAP_COUNT)}个空位。` },
  ALL_DIE
    ? { id: 's8.bar', text: '全是 die,一个 der 都没有。', voice: '全是阴性,一个阳性都没有。' }
    : { id: 's8.bar', text: `die ${zhNum(ARTICLE_COUNTS.die)}个。`, voice: `阴性${zhNum(ARTICLE_COUNTS.die)}个。` },
  prevCue(0, '第六集'),
  prevCue(1, '第七集'),
  prevCue(2, '第八集'),
  prevCue(3, '上一集'),
  { id: 's8.why', text: '这次靠的是词干变音 -nahme,不是 -ung。', voice: '这次靠的是词干变音,不是加词尾。' },
  { id: 's8.drift', text: `${zhNum(DRIFT_NOUNS.length)}个名词,意思漂远了。`, voice: `还有${zhNum(DRIFT_NOUNS.length)}个名词,意思漂远了。` },
  { id: 's8.key', text: '前缀改意思,构词定冠词。' },
  { id: 's8.next', text: `下一集:${NEXT_STEM}。`, voice: '下一集,换一个新词干。' },
  { id: 's8.next2', text: `${NEXT_STEM} 是来,看它能造出多少词。`, voice: '意思是来,看它能造出多少词。' },
];
export const S8 = layout(S8_CUES, {
  hold: { 's8.nouns': 6, 's8.bar': 10, 's8.vs4': 6, 's8.why': 12, 's8.drift': 50, 's8.key': 16, 's8.next2': 45 },
});

// 合成脚本读取的全部旁白(按场景);新场景做好后加进来
export const VOICE_SCENES: { scene: string; cues: VCue[] }[] = [
  { scene: 'S0', cues: S0_CUES },
  { scene: 'S1', cues: S1_CUES },
  { scene: 'S2', cues: S2_CUES },
  { scene: 'S3', cues: [...S3_INTRO_CUES, ...NEHMEN_PIPES.flatMap(pipeCues), ...S3_OUTRO_CUES] },
  { scene: 'S4', cues: S4_CUES },
  { scene: 'S5', cues: S5_CUES },
  { scene: 'S6', cues: S6_CUES },
  { scene: 'S7', cues: S7_CUES },
  { scene: 'S8', cues: S8_CUES },
];
