import { COLORS } from '../theme';

// ============ E04 · fahren 词族(A 区:10 根可分管道) ============
// 几何坐标统一使用 1600×900 的"图纸空间",渲染时由 SVG viewBox 缩放到 1920×1080。

export type Tempo = 'normal' | 'medium' | 'fast';

export type SceneId =
  | 'ab' | 'an' | 'auf' | 'aus' | 'ein' | 'mit' | 'nach' | 'vor' | 'zu' | 'bei';

// 节奏档位 → 帧数(30fps)。按词频分档,不按位置:常用 5s / 中速 2.5s / 冷门 1s
// 时长按"能容纳中文旁白"估算(约 4–5 字/秒):常速 10s ≈ 40 字,中速 5s ≈ 20 字,快进 3.5s ≈ 16 字。
// 放大帧内部的节拍按比例换算(见 DetailPanel),这里改时长,画面节奏自动跟着变。
export const TEMPO_FRAMES: Record<Tempo, number> = {
  normal: 300,
  medium: 150,
  fast: 105,
};

export type NounInfo = {
  article: 'der' | 'die' | 'das';
  text: string; // 'Abfahrt'
  glossZh: string;
  rule: string; // 名词化管上的胶囊文字,如 '-t'
  example: string;
  drift?: string; // 意思已漂移时的金色徽章文字
};

// 旁白 / 字幕条:at = 相对本段起点的秒数,持续到下一条出现(或本段结束)。
// 每条控制在约 22 个字以内,方便字幕单行显示,也方便分段喂给文生语音。旁白里不放例句。
export type Cue = { at: number; text: string };

export type FahrenPipe = {
  id: SceneId;
  narration: Cue[];
  prefix: string; // 'ab'
  verb: string; // 'abfahren'
  color: string;
  tempo: Tempo;
  meaningZh: string;
  captionZh: string; // 场景下方一行解释
  rare?: string; // 冷门说明(显示在放大帧顶部)
  example?: { text: string; stem: string; prefix: string }; // 例句 + 要高亮的词
  noun: NounInfo;
  // ---- 总览几何 ----
  path: string; // 管道折线(从机床边缘出发)
  end: { x: number; y: number; angle: number }; // 管口位置与朝向(度)
  capsule: { x: number; y: number }; // 管身上的前缀胶囊中心
  label: { x: number; y: number; anchor: 'start' | 'middle' | 'end' }; // 动词标签(名词在其下 26px)
  double?: boolean; // mit:双线并行管
};

// 讲解顺序(不是字母顺序):先 ab / ein / aus 镜像对照,再 an / mit,然后中速三根,最后冷门快进
export const FAHREN_PIPES: FahrenPipe[] = [
  {
    id: 'ab', prefix: 'ab', verb: 'abfahren', color: COLORS.prefix.ab, tempo: 'normal',
    narration: [
      { at: 0.5, text: '离开。车从起点开走,留下一个空位。' },
      { at: 3.5, text: '意思是出发。' },
      { at: 6.5, text: '它的名词,是发车。' },
      { at: 8.5, text: '这种词尾,一律是阴性。' },
    ],
    meaningZh: '出发 · 离开',
    captionZh: '车从起点开走,留下空位',
    example: { text: 'Der Zug fährt um 8 Uhr ab.', stem: 'fährt', prefix: 'ab' },
    noun: { article: 'die', text: 'Abfahrt', glossZh: '发车 · -t 构词 → 一律 die', rule: '-t', example: 'Die Abfahrt ist um 8 Uhr.' },
    path: 'M800 510V690Q800 812 872 812',
    end: { x: 872, y: 812, angle: 0 },
    capsule: { x: 800, y: 600 },
    label: { x: 884, y: 800, anchor: 'start' }, // 上移,给底部字幕条让位
  },
  {
    id: 'ein', prefix: 'ein', verb: 'einfahren', color: COLORS.prefix.ein, tempo: 'normal',
    narration: [
      { at: 0.5, text: '进入。车从外面开进车库。' },
      { at: 3.5, text: '意思是驶入。' },
      { at: 6.5, text: '它的名词,是入口。' },
    ],
    meaningZh: '驶入 · 进站',
    captionZh: '从外面开进车库(与 aus 镜像对照)',
    example: { text: 'Der Zug fährt in den Bahnhof ein.', stem: 'fährt', prefix: 'ein' },
    noun: { article: 'die', text: 'Einfahrt', glossZh: '入口 · -t 构词 → 一律 die', rule: '-t', example: 'Bitte die Einfahrt freihalten.' },
    path: 'M710 440H398',
    end: { x: 398, y: 440, angle: 180 },
    capsule: { x: 545, y: 440 },
    label: { x: 274, y: 432, anchor: 'middle' },
  },
  {
    id: 'aus', prefix: 'aus', verb: 'ausfahren', color: COLORS.prefix.aus, tempo: 'normal',
    narration: [
      { at: 0.5, text: '和上一根相反。' },
      { at: 2.2, text: '车从车库开出来,越过那道墙。' },
      { at: 4.5, text: '意思是驶出。' },
      { at: 7.0, text: '它的名词,是出口。' },
    ],
    meaningZh: '驶出',
    captionZh: '从车库里开出来,越过墙(门框)',
    example: { text: 'Der Zug fährt aus dem Bahnhof aus.', stem: 'fährt', prefix: 'aus' },
    noun: { article: 'die', text: 'Ausfahrt', glossZh: '出口 · -t 构词 → 一律 die', rule: '-t', example: 'Nehmen Sie die nächste Ausfahrt.' },
    path: 'M710 405H620V250H472',
    end: { x: 472, y: 250, angle: 180 },
    capsule: { x: 620, y: 300 },
    label: { x: 460, y: 256, anchor: 'end' },
  },
  {
    id: 'an', prefix: 'an', verb: 'anfahren', color: COLORS.prefix.an, tempo: 'normal',
    narration: [
      { at: 0.5, text: '靠近。车头贴到目标上,' },
      { at: 2.7, text: '再近一点,就是撞上。' },
      { at: 4.5, text: '意思是驶近。' },
      { at: 7.0, text: '它的名词,是驶近的路程。' },
    ],
    meaningZh: '驶近 · 撞上',
    captionZh: '车头贴到目标上(再近一点 = 撞上)',
    example: { text: 'Der Bus fährt die Haltestelle an.', stem: 'fährt', prefix: 'an' },
    noun: { article: 'die', text: 'Anfahrt', glossZh: '驶近的路程 · -t 构词 → die', rule: '-t', example: 'Die Anfahrt zum Hotel dauert 20 Minuten.' },
    path: 'M890 410H1000V250H1088',
    end: { x: 1088, y: 250, angle: 0 },
    capsule: { x: 1000, y: 330 },
    label: { x: 1160, y: 256, anchor: 'start' },
  },
  {
    id: 'mit', prefix: 'mit', verb: 'mitfahren', color: COLORS.prefix.mit, tempo: 'normal',
    narration: [
      { at: 0.5, text: '一起。两辆车并排同行。' },
      { at: 3.5, text: '意思是搭车同行。' },
      { at: 6.5, text: '名词是同乘的人。' },
      { at: 8.3, text: '这次换了词尾,是阳性。' },
    ],
    meaningZh: '搭车同行',
    captionZh: '两辆车并排同速,同一个终点',
    example: { text: 'Fährst du mit?', stem: 'Fährst', prefix: 'mit' },
    noun: { article: 'der', text: 'Mitfahrer', glossZh: '同乘者 · -er 施事名词 → der', rule: '-er', example: 'Ich suche einen Mitfahrer.' },
    path: 'M710 485H560V660H522',
    end: { x: 522, y: 660, angle: 180 },
    capsule: { x: 560, y: 570 },
    label: { x: 508, y: 666, anchor: 'end' },
    double: true,
  },
  {
    id: 'auf', prefix: 'auf', verb: 'auffahren', color: COLORS.prefix.auf, tempo: 'medium',
    narration: [
      { at: 0.3, text: '向上,车开上坡。' },
      { at: 2.0, text: '意思是驶上。' },
      { at: 3.2, text: '它的名词,是上坡道。' },
    ],
    meaningZh: '驶上 · 追尾',
    captionZh: '车开到斜坡 / 高台上面',
    example: { text: 'Er fährt auf das Auto vor ihm auf.', stem: 'fährt', prefix: 'auf' },
    noun: { article: 'die', text: 'Auffahrt', glossZh: '上坡道 · -t 构词 → 一律 die', rule: '-t', example: 'Die Auffahrt zur Autobahn ist gesperrt.' },
    path: 'M800 390V172',
    end: { x: 800, y: 172, angle: -90 },
    capsule: { x: 800, y: 300 },
    label: { x: 824, y: 150, anchor: 'start' },
  },
  {
    id: 'vor', prefix: 'vor', verb: 'vorfahren', color: COLORS.prefix.vor, tempo: 'medium',
    narration: [
      { at: 0.3, text: '开到前面。' },
      { at: 2.0, text: '它的名词,' },
      { at: 3.4, text: '却成了优先通行权。' },
    ],
    meaningZh: '开到前面',
    captionZh: '越过排队的车,停到最前(旗处)',
    example: { text: 'Das Taxi fährt vor dem Hotel vor.', stem: 'fährt', prefix: 'vor' },
    noun: { article: 'die', text: 'Vorfahrt', glossZh: '优先通行权 · -t 构词 → die', rule: '-t', example: 'Rechts hat Vorfahrt.', drift: '漂移:已不是"开到前面"' },
    path: 'M890 450H1292',
    end: { x: 1292, y: 450, angle: 0 },
    capsule: { x: 1090, y: 450 },
    label: { x: 1304, y: 456, anchor: 'start' },
  },
  {
    id: 'zu', prefix: 'zu', verb: 'zufahren', color: COLORS.prefix.zu, tempo: 'medium',
    narration: [
      { at: 0.3, text: '朝着大门开去,门在合上。' },
      { at: 2.6, text: '它的名词,是进入通道。' },
    ],
    meaningZh: '朝…驶去',
    captionZh: '朝着大门开去,门在合上',
    example: { text: 'Das Auto fährt auf das Tor zu.', stem: 'fährt', prefix: 'zu' },
    noun: { article: 'die', text: 'Zufahrt', glossZh: '进入通道 · -t 构词 → 一律 die', rule: '-t', example: 'Die Zufahrt ist gesperrt.' },
    path: 'M890 490H1000V640H1090',
    end: { x: 1090, y: 640, angle: 0 },
    capsule: { x: 1000, y: 568 },
    label: { x: 1130, y: 646, anchor: 'start' },
  },
  {
    id: 'nach', prefix: 'nach', verb: 'nachfahren', color: COLORS.prefix.nach, tempo: 'fast',
    narration: [
      { at: 0.2, text: '跟着开,少用。' },
      { at: 1.9, text: '名词却是后代。' },
    ],
    meaningZh: '跟着开',
    captionZh: '蓝车咬住前车尾巴',
    rare: '罕用',
    noun: { article: 'der', text: 'Nachfahre', glossZh: '后代 · 意思已漂移', rule: '-e', example: 'Er ist ein Nachfahre der Familie Müller.', drift: '漂移:后代' },
    path: 'M725 390V140H430',
    end: { x: 430, y: 140, angle: 180 },
    capsule: { x: 725, y: 250 },
    label: { x: 420, y: 146, anchor: 'end' },
  },
  {
    id: 'bei', prefix: 'bei', verb: 'beifahren', color: COLORS.prefix.bei, tempo: 'fast',
    narration: [
      { at: 0.2, text: '坐在旁边,很少用。' },
      { at: 1.9, text: '名词副驾驶很常用。' },
    ],
    meaningZh: '坐在旁边',
    captionZh: '同一辆车里,坐在司机旁边',
    rare: '几乎不用 · 名词常用',
    noun: { article: 'der', text: 'Beifahrer', glossZh: '副驾驶 · -er 施事名词', rule: '-er', example: 'Der Beifahrer schläft.' },
    path: 'M735 510V760H622',
    end: { x: 622, y: 760, angle: 180 },
    capsule: { x: 692, y: 760 },
    label: { x: 610, y: 766, anchor: 'end' },
  },
];

// 开场总览(S3a)与收束(S3c)的旁白;时间点相对各自段落起点
export const NARRATION_INTRO: Cue[] = [
  { at: 0.3, text: '这个动词,意思是开车。' },
  { at: 3.0, text: '它有十根可分前缀的管道,' },
  { at: 6.0, text: '每一根的走向,就是前缀的意思。' },
  { at: 9.5, text: '先看最常用的五根。' },
];
export const NARRATION_OUTRO: Cue[] = [
  { at: 0.3, text: '十根管,十个新动词,' },
  { at: 3.0, text: '几乎每个都有对应的名词。' },
  { at: 5.5, text: '看词尾,就能猜出冠词。' },
];

// S4 拆装时刻(SeparationMoment 固定 720 帧 = 24s):错位 0.7–9.3s,跳尾 9.8–17s,ge 三明治 17.2–24s
export const SEP_WORD_ID = 'abfahren';
export const NARRATION_SEP: Cue[] = [
  { at: 0.5, text: '十根管道,都是可分前缀。' },
  { at: 3.0, text: '前缀在句子里会跳开。' },
  { at: 5.5, text: '像这样留在原位,德语不答应。' },
  { at: 9.9, text: '动词词干站第二位,' },
  { at: 12.0, text: '前缀跳到句尾。' },
  { at: 14.5, text: '可分前缀要重读。' },
  { at: 17.3, text: '完成时里,有个音节钻进中间。' },
  { at: 20.5, text: '注意,这个词的助动词不一样。' },
];

// ============ S5 · B 区:5 个黑盒(不可分前缀)============
export type BlackNoun = {
  article: 'der' | 'die' | 'das';
  text: string;
  glossZh: string;
  drift?: string;
};

export type BlackBoxItem = {
  id: 'be' | 'er' | 'ver' | 'ent' | 'zer';
  prefix: string; // 'be'
  verb: string; // 'befahren'
  meaningZh: string;
  feelZh: string; // 前缀的抽象功能(出口亮起后才显示在黑盒里)
  jam: boolean; // true = 卡住冒烟(罕用)
  jamNote?: string;
  noun?: BlackNoun; // 没有惯用名词时留空
  slot: number; // 本项占用帧数
};

export const S5_INTRO = 180; // 6s
export const S5_RULES = 240; // 8s

export const BLACK_BOXES: BlackBoxItem[] = [
  {
    id: 'be', prefix: 'be', verb: 'befahren', meaningZh: '行驶于(某条路)', feelZh: '作用到对象上',
    jam: false, slot: 180,
  },
  {
    id: 'er', prefix: 'er', verb: 'erfahren', meaningZh: '经历 · 得知', feelZh: '得到结果',
    jam: false, slot: 180,
    noun: { article: 'die', text: 'Erfahrung', glossZh: '经验 · -ung 构词 → die' },
  },
  {
    id: 'ver', prefix: 'ver', verb: 'verfahren', meaningZh: '开错路 · 办理', feelZh: '走偏 · 用掉',
    jam: false, slot: 180,
    noun: { article: 'das', text: 'Verfahren', glossZh: '程序 · 名词化不定式 → das', drift: '漂移:已不是"开错路"' },
  },
  {
    id: 'ent', prefix: 'ent', verb: 'entfahren', meaningZh: '(话)脱口而出', feelZh: '脱离',
    jam: true, jamNote: '极少用 · 文学用语', slot: 120,
  },
  {
    id: 'zer', prefix: 'zer', verb: 'zerfahren', meaningZh: '(路)被轧坏', feelZh: '弄碎',
    jam: true, jamNote: '罕用 · 多作形容词', slot: 120,
  },
];

// S5 旁白:时间点相对 S5 起点(秒)。旁白里不放例句。
// 开场 0–6s · be 6–12s · er 12–18s · ver 18–24s · ent 24–28s · zer 28–32s · 三个标志 32–40s
export const NARRATION_S5: Cue[] = [
  { at: 0.3, text: '五个不可分前缀,是黑盒。' },
  { at: 2.8, text: '看不见里面,只看出口。' },
  { at: 6.3, text: '作用到对象上。' },
  { at: 8.6, text: '意思是行驶于某条路。' },
  { at: 10.6, text: '没有惯用名词。' },
  { at: 12.3, text: '得到结果。' },
  { at: 14.2, text: '经历,得知。' },
  { at: 16.3, text: '它的名词,是经验。' },
  { at: 18.3, text: '走偏了。' },
  { at: 20.0, text: '意思是开错路。' },
  { at: 22.0, text: '它的名词,却是程序。' },
  { at: 24.2, text: '脱离。管子卡住了。' },
  { at: 26.0, text: '这个动词极少用。' },
  { at: 28.2, text: '弄碎。' },
  { at: 29.4, text: '也很少用。' },
  { at: 32.3, text: '不可分前缀有三个标志:' },
  { at: 34.5, text: '不重读,不跳尾,' },
  { at: 36.5, text: '分词里没有那个音节。' },
];

// ============ S6 · C 区:4 根双面管(两可前缀)============
// 同一个前缀:可分(重音在前缀)与不可分(重音在词干)意思不同。
export type DualFace = {
  meaningZh: string; // 卡片里的短释义
};

export type DualItem = {
  id: 'um' | 'ueber' | 'durch' | 'unter';
  prefix: string; // 'um' / 'über'
  sep: DualFace & { rare?: boolean };
  insep: DualFace;
  noun?: { article: 'der' | 'die' | 'das'; text: string; glossZh: string };
  slot: number;
  // 节拍占 slot 的比例:前半(可分)动作区间 / 翻面区间 / 后半(不可分)动作区间 / 名词出现
  beats: { front: [number, number]; flip: [number, number]; back: [number, number]; noun: number };
};

export const S6_INTRO = 180; // 6s
export const S6_OUTRO = 120; // 4s

const FULL_BEATS = { front: [0.06, 0.4], flip: [0.5, 0.58], back: [0.58, 0.9], noun: 0.82 } as DualItem['beats'];

export const DUAL_ITEMS: DualItem[] = [
  {
    id: 'um', prefix: 'um', slot: 270, beats: FULL_BEATS,
    sep: { meaningZh: '撞倒' }, insep: { meaningZh: '绕开' },
    noun: { article: 'die', text: 'Umfahrung', glossZh: '绕行路 · -ung 构词 → die' },
  },
  {
    id: 'ueber', prefix: 'über', slot: 270, beats: FULL_BEATS,
    sep: { meaningZh: '渡过' }, insep: { meaningZh: '轧过' },
    noun: { article: 'die', text: 'Überfahrt', glossZh: '渡海 · -t 构词 → die' },
  },
  {
    id: 'durch', prefix: 'durch', slot: 270, beats: FULL_BEATS,
    sep: { meaningZh: '直接开过' }, insep: { meaningZh: '穿越区域' },
    noun: { article: 'die', text: 'Durchfahrt', glossZh: '通道 · -t 构词 → die' },
  },
  {
    id: 'unter', prefix: 'unter', slot: 105,
    beats: { front: [0.05, 0.2], flip: [0.35, 0.43], back: [0.45, 0.8], noun: 0.9 },
    sep: { meaningZh: '极少用', rare: true }, insep: { meaningZh: '驶过桥下' },
  },
];

// S6 旁白,时间点相对 S6 起点(秒)。旁白里不放例句。
// 开场 0–6s · um 6–15s · über 15–24s · durch 24–33s · unter 33–36.5s · 收尾 36.5–40.5s
export const NARRATION_S6: Cue[] = [
  { at: 0.3, text: '还有四根管道,两面都能走。' },
  { at: 3.0, text: '重音一变,意思就变。' },
  { at: 4.8, text: '一共四根。' },
  { at: 6.3, text: '第一根,重音在前缀,' },
  { at: 8.4, text: '意思是撞倒。' },
  { at: 10.3, text: '翻面。不可分,重音移到词干,' },
  { at: 12.4, text: '变成绕开。' },
  { at: 13.9, text: '名词是绕行路。' },
  { at: 15.3, text: '第二根,重音在前缀,' },
  { at: 17.4, text: '意思是渡过。' },
  { at: 19.3, text: '翻面。不可分,' },
  { at: 21.2, text: '变成轧过。' },
  { at: 22.8, text: '名词是渡海。' },
  { at: 24.3, text: '第三根,重音在前缀,' },
  { at: 26.4, text: '意思是直接开过。' },
  { at: 28.3, text: '翻面。不可分,' },
  { at: 30.2, text: '变成穿越区域。' },
  { at: 31.8, text: '名词是通道。' },
  { at: 33.2, text: '第四根,极少可分。' },
  { at: 34.7, text: '不可分:驶过桥下。' },
  { at: 36.7, text: '四根管道,翻面就换意思。' },
  { at: 39.0, text: '重音是翻面的开关。' },
];

// ============ S7 · 名词化车间 ============
// 五条线:词尾(构词方式)决定冠词。形式靠记忆,冠词可由构成方式推出。
export type NounLane = {
  id: 'ung' | 't' | 'er' | 'inf' | 'stem';
  suffix: string; // 左侧词尾章
  article: 'der' | 'die' | 'das';
  hintZh: string; // 词尾章下方的小说明
  tags: string[]; // 名词(不含冠词)
  note?: string; // 行尾补充
  dashed?: boolean; // 虚线 = 参照线,fahren 里少见
  slot: number;
};

export const S7_INTRO = 180; // 6s
export const S7_SUMMARY = 240; // 8s

export const NOUN_LANES: NounLane[] = [
  {
    id: 't', suffix: '-t', article: 'die', hintZh: '词干 + t', slot: 240,
    tags: ['Abfahrt', 'Einfahrt', 'Ausfahrt', 'Anfahrt', 'Auffahrt'],
    note: 'Vorfahrt · Zufahrt · Überfahrt · Durchfahrt 同理',
  },
  {
    id: 'ung', suffix: '-ung', article: 'die', hintZh: '多接在前缀动词后', slot: 150,
    tags: ['Erfahrung', 'Umfahrung'],
  },
  {
    id: 'er', suffix: '-er / -e', article: 'der', hintZh: '指人(施事)', slot: 180,
    tags: ['Mitfahrer', 'Beifahrer', 'Fahrer', 'Nachfahre'],
  },
  {
    id: 'inf', suffix: '名词化不定式', article: 'das', hintZh: '任何动词都可以', slot: 150,
    tags: ['Fahren', 'Verfahren'],
  },
  {
    id: 'stem', suffix: '词干名词', article: 'der', hintZh: 'fahren 里少见', slot: 120, dashed: true,
    tags: ['Gang', 'Ausgang', 'Eingang'],
    note: '对照 gehen',
  },
];

// S7 旁白,时间点相对 S7 起点(秒)。
// 开场 0–6s · -t 6–14s · -ung 14–19s · -er 19–25s · 名词化不定式 25–30s · 词干名词 30–34s · 总结 34–42s
export const NARRATION_S7: Cue[] = [
  { at: 0.3, text: '最后看名词。' },
  { at: 1.8, text: '动词变名词,有几条线。' },
  { at: 4.2, text: '每条线,决定冠词。' },
  { at: 6.3, text: '第一条,加一种词尾。' },
  { at: 8.0, text: '比如发车、入口、出口,' },
  { at: 11.0, text: '这类名词,一律是阴性。' },
  { at: 14.3, text: '第二条,加另一种词尾。' },
  { at: 16.0, text: '比如经验和绕行路,' },
  { at: 17.8, text: '也是阴性。' },
  { at: 19.3, text: '第三条,指人。' },
  { at: 21.2, text: '比如同乘者、副驾驶,' },
  { at: 23.2, text: '这一类是阳性。' },
  { at: 25.3, text: '第四条,直接名词化。' },
  { at: 27.0, text: '动词本身当名词用,' },
  { at: 28.8, text: '一律是中性。' },
  { at: 30.3, text: '词干名词,这里少见。' },
  { at: 32.2, text: '可以对照别的词干。' },
  { at: 34.3, text: '所以,看词尾猜冠词:' },
  { at: 36.5, text: '第一、第二条是阴性,' },
  { at: 38.3, text: '第三条是阳性,' },
  { at: 39.8, text: '第四条是中性。' },
];

export const ARTICLE_COLOR: Record<'der' | 'die' | 'das', string> = COLORS.gender;

// ============ S0 冷开场:1 个词根 × 19 个前缀 = 19 个动词,其中 15 个有名词 ============
export const S0_DURATION = 450; // 15s
export const NARRATION_S0: Cue[] = [
  { at: 0.3, text: '一个动词,意思是开车。' },
  { at: 2.2, text: '给它加上前缀,' },
  { at: 3.6, text: '就变成新的动词。' },
  { at: 7.3, text: '19个前缀,19个动词。' },
  { at: 9.5, text: '大多数还能配一个名词。' },
  { at: 11.9, text: '但有4个,配不出来。' },
  { at: 13.4, text: '我们逐个来看。' },
];

// ============ S1 造词机:词干 + 前缀 → 动词;动词 + 词尾 → 名词 ============
export const S1_DURATION = 390; // 13s
export const NARRATION_S1: Cue[] = [
  { at: 0.3, text: '这是一台造词机。' },
  { at: 2.0, text: '放进一个词干,' },
  { at: 4.5, text: '装上一个前缀,' },
  { at: 6.8, text: '出来一个新动词。' },
  { at: 8.5, text: '再装上词尾,' },
  { at: 10.5, text: '又得到一个名词。' },
  { at: 12.0, text: '这条流水线,贯穿整集。' },
];

// ============ S2 三区地图:A 可分 10 / B 不可分 5 / C 两可 4 ============
export const S2_DURATION = 360; // 12s
export const NARRATION_S2: Cue[] = [
  { at: 0.3, text: '整台机器分成三个区。' },
  { at: 2.0, text: 'A区:十根可分前缀。' },
  { at: 4.5, text: 'B区:五个不可分前缀,' },
  { at: 6.0, text: '像黑盒,只看结果。' },
  { at: 7.8, text: 'C区:四个两可前缀,' },
  { at: 9.2, text: '两种读法,意思不同。' },
  { at: 10.8, text: '先从 A 区开始。' },
];

// ============ S8 回顾与预告 ============
export const S8_DURATION = 450; // 15s:原 14s,配音最后一句会超出片尾,加长 1s
export const NARRATION_S8: Cue[] = [
  { at: 0.3, text: '回顾一下这台机器。' },
  { at: 2.0, text: '一个词干,十九个前缀,' },
  { at: 4.0, text: '十九个动词,十五个名词。' },
  { at: 6.5, text: '名词里,阴性最多。' },
  { at: 8.5, text: '看到这两种词尾,先猜阴性。' },
  { at: 10.5, text: '前缀改意思,词尾定冠词。' },
  { at: 12.2, text: '下一台机器,换一个词干。' },
];
