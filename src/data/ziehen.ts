import { COLORS } from '../theme';
import type {
  BlackBoxItem, Cue, DualItem, FahrenPipe, NounInfo, NounLane, Tempo,
} from './fahren';

// ============ E05 · ziehen 词族 ============
// 数据形状与 fahren.ts 相同(类型直接复用),内容按 ziehen 的德语事实重写。
// 与 fahren 的差异:
//   · 17 个前缀:A 可分 10(含 um)· B 不可分 4(没有 zer)· C 两可 3(um 的不可分读法极少用,已放 A 区)
//   · 名词主线是词干名词 Zug(一律 der),不是 -t(die)
//   · 没有"卡住"的黑盒;空位是 mit 与 unter(有动词、没有常用名词)
//   · 拆装时刻重点:助动词 haben / sein 随词义分化
// 语言事实来自作者知识与少量词典查询,未做 DWDS 全面核对,交付时单列给用户核对。

export type { BlackBoxItem, Cue, DualItem, NounInfo, NounLane, Tempo };
export { ARTICLE_COLOR, TEMPO_FRAMES } from './fahren';
export type { BlackNoun } from './fahren';

export type SceneId = 'ab' | 'an' | 'auf' | 'aus' | 'ein' | 'mit' | 'nach' | 'vor' | 'zu' | 'um';

// 与 FahrenPipe 相同,只是 id 换成 ziehen 的十个前缀,且名词可以为空(mit)
export type ZiehenPipe = Omit<FahrenPipe, 'id' | 'noun'> & { id: SceneId; noun?: NounInfo };

const STEM_NOUN = '词干名词 Zug';

// 讲解顺序:常用五根 → 中速三根 → 快进两根(按词频分档,不按位置)
export const ZIEHEN_PIPES: ZiehenPipe[] = [
  {
    id: 'an', prefix: 'an', verb: 'anziehen', color: COLORS.prefix.an, tempo: 'normal',
    narration: [
      { at: 0.5, text: '贴上。把外套拉到身上。' },
      { at: 3.5, text: '意思是穿上。' },
      { at: 6.5, text: '它的名词,是西装。' },
      { at: 8.5, text: '词干名词,一律是阳性。' },
    ],
    meaningZh: '穿上 · 吸引',
    captionZh: '外套被拉到身上',
    example: { text: 'Sie zieht die Jacke an.', stem: 'zieht', prefix: 'an' },
    noun: { article: 'der', text: 'Anzug', glossZh: '西装 · 词干名词 Zug → der', rule: STEM_NOUN, example: 'Er trägt einen Anzug.' },
    path: 'M890 410H1000V250H1088',
    end: { x: 1088, y: 250, angle: 0 },
    capsule: { x: 1000, y: 330 },
    label: { x: 1160, y: 256, anchor: 'start' },
  },
  {
    id: 'ein', prefix: 'ein', verb: 'einziehen', color: COLORS.prefix.ein, tempo: 'normal',
    narration: [
      { at: 0.5, text: '进入。把箱子拉进新家。' },
      { at: 3.5, text: '意思是搬入。' },
      { at: 6.5, text: '名词也是搬入。' },
    ],
    meaningZh: '搬入 · 征召',
    captionZh: '箱子拉进新家(与 aus 镜像对照)',
    example: { text: 'Wir ziehen morgen ein.', stem: 'ziehen', prefix: 'ein' },
    noun: { article: 'der', text: 'Einzug', glossZh: '搬入 · 词干名词 Zug → der', rule: STEM_NOUN, example: 'Der Einzug ist am Montag.' },
    path: 'M710 440H398',
    end: { x: 398, y: 440, angle: 180 },
    capsule: { x: 545, y: 440 },
    label: { x: 274, y: 432, anchor: 'middle' },
  },
  {
    id: 'aus', prefix: 'aus', verb: 'ausziehen', color: COLORS.prefix.aus, tempo: 'normal',
    narration: [
      { at: 0.5, text: '和上一根相反。' },
      { at: 2.2, text: '箱子从旧家拉出来。' },
      { at: 4.5, text: '意思是搬出,也可以是脱衣。' },
      { at: 7.0, text: '名词也是搬出。' },
    ],
    meaningZh: '搬出 · 脱衣',
    captionZh: '箱子从旧家拉出来,越过墙(门框)',
    example: { text: 'Er zieht aus der Wohnung aus.', stem: 'zieht', prefix: 'aus' },
    noun: { article: 'der', text: 'Auszug', glossZh: '搬出 · 词干名词 Zug → der', rule: STEM_NOUN, example: 'Der Auszug dauert zwei Tage.' },
    path: 'M710 405H620V250H472',
    end: { x: 472, y: 250, angle: 180 },
    capsule: { x: 620, y: 300 },
    label: { x: 460, y: 256, anchor: 'end' },
  },
  {
    id: 'auf', prefix: 'auf', verb: 'aufziehen', color: COLORS.prefix.auf, tempo: 'normal',
    narration: [
      { at: 0.5, text: '向上。缆绳把东西往上拉。' },
      { at: 3.5, text: '意思是拉起,上发条。' },
      { at: 6.5, text: '它的名词,是电梯。' },
      { at: 8.3, text: '电梯,就是被缆绳拉上去的。' },
    ],
    meaningZh: '拉起 · 上发条',
    captionZh: '缆绳把箱子向上拉',
    example: { text: 'Er zieht die Uhr auf.', stem: 'zieht', prefix: 'auf' },
    noun: { article: 'der', text: 'Aufzug', glossZh: '电梯 · 词干名词 Zug → der', rule: STEM_NOUN, example: 'Der Aufzug ist kaputt.' },
    path: 'M800 390V172',
    end: { x: 800, y: 172, angle: -90 },
    capsule: { x: 800, y: 300 },
    label: { x: 824, y: 150, anchor: 'start' },
  },
  {
    id: 'um', prefix: 'um', verb: 'umziehen', color: COLORS.prefix.um, tempo: 'normal',
    narration: [
      { at: 0.5, text: '换个地方。' },
      { at: 2.2, text: '一箱东西,从旧家搬到新家。' },
      { at: 5.0, text: '意思是搬家,也可以是换衣。' },
      { at: 7.5, text: '名词也是搬家。' },
    ],
    meaningZh: '搬家 · 换衣',
    captionZh: '箱子从旧家搬到新家',
    example: { text: 'Wir ziehen nach Berlin um.', stem: 'ziehen', prefix: 'um' },
    noun: { article: 'der', text: 'Umzug', glossZh: '搬家 · 词干名词 Zug → der', rule: STEM_NOUN, example: 'Der Umzug ist am Samstag.' },
    path: 'M735 510V760H622',
    end: { x: 622, y: 760, angle: 180 },
    capsule: { x: 692, y: 760 },
    label: { x: 610, y: 766, anchor: 'end' },
  },
  {
    id: 'ab', prefix: 'ab', verb: 'abziehen', color: COLORS.prefix.ab, tempo: 'medium',
    narration: [
      { at: 0.3, text: '拉走。账单上被扣掉一块。' },
      { at: 2.0, text: '意思是扣除。' },
      { at: 3.4, text: '名词也是扣除。' },
    ],
    meaningZh: '扣除 · 拔下',
    captionZh: '一块被从总数里拉走',
    example: { text: 'Er zieht den Betrag ab.', stem: 'zieht', prefix: 'ab' },
    noun: { article: 'der', text: 'Abzug', glossZh: '扣除 · 词干名词 Zug → der', rule: STEM_NOUN, example: 'Vom Lohn gibt es einen Abzug.' },
    path: 'M800 510V690Q800 812 872 812',
    end: { x: 872, y: 812, angle: 0 },
    capsule: { x: 800, y: 600 },
    label: { x: 884, y: 800, anchor: 'start' },
  },
  {
    id: 'vor', prefix: 'vor', verb: 'vorziehen', color: COLORS.prefix.vor, tempo: 'medium',
    narration: [
      { at: 0.3, text: '拉到前面。' },
      { at: 2.0, text: '它的名词,' },
      { at: 3.4, text: '却成了优点。' },
    ],
    meaningZh: '提前 · 偏爱',
    captionZh: '把一个箱子拉到队伍最前面',
    example: { text: 'Sie zieht den Tee vor.', stem: 'zieht', prefix: 'vor' },
    noun: {
      article: 'der', text: 'Vorzug', glossZh: '优点 · 词干名词 Zug → der', rule: STEM_NOUN,
      example: 'Das hat einen großen Vorzug.', drift: '漂移:从"拉到前面"到"优点"',
    },
    path: 'M890 450H1292',
    end: { x: 1292, y: 450, angle: 0 },
    capsule: { x: 1090, y: 450 },
    label: { x: 1304, y: 456, anchor: 'start' },
  },
  {
    id: 'zu', prefix: 'zu', verb: 'zuziehen', color: COLORS.prefix.zu, tempo: 'medium',
    narration: [
      { at: 0.3, text: '拉上,合上。' },
      { at: 2.0, text: '它的名词,是迁入。' },
    ],
    meaningZh: '拉上 · 迁入',
    captionZh: '两片帘子被拉拢合上',
    example: { text: 'Sie zieht den Vorhang zu.', stem: 'zieht', prefix: 'zu' },
    noun: {
      article: 'der', text: 'Zuzug', glossZh: '迁入 · 词干名词 Zug → der', rule: STEM_NOUN,
      example: 'Der Zuzug in die Stadt wächst.', drift: '漂移:从"拉上"到"迁入"',
    },
    path: 'M890 490H1000V640H1090',
    end: { x: 1090, y: 640, angle: 0 },
    capsule: { x: 1000, y: 568 },
    label: { x: 1130, y: 646, anchor: 'start' },
  },
  {
    id: 'nach', prefix: 'nach', verb: 'nachziehen', color: COLORS.prefix.nach, tempo: 'fast',
    narration: [
      { at: 0.2, text: '拖在后面,少用。' },
      { at: 1.9, text: '名词是家属团聚。' },
    ],
    meaningZh: '拖着 · 跟进',
    captionZh: '后面拖着一节',
    rare: '较少用',
    noun: {
      article: 'der', text: 'Nachzug', glossZh: '家属团聚 · 词干名词 → der', rule: STEM_NOUN,
      example: 'Der Nachzug der Familie ist erlaubt.',
    },
    path: 'M725 390V140H430',
    end: { x: 430, y: 140, angle: 180 },
    capsule: { x: 725, y: 250 },
    label: { x: 420, y: 146, anchor: 'end' },
  },
  {
    id: 'mit', prefix: 'mit', verb: 'mitziehen', color: COLORS.prefix.mit, tempo: 'fast',
    narration: [
      { at: 0.2, text: '一起拉,很常用。' },
      { at: 1.9, text: '但没有名词。' },
    ],
    meaningZh: '一起走 · 响应',
    captionZh: '两个人同拉一根绳',
    rare: '动词常用 · 没有名词',
    path: 'M710 485H560V660H522',
    end: { x: 522, y: 660, angle: 180 },
    capsule: { x: 560, y: 570 },
    label: { x: 508, y: 666, anchor: 'end' },
    double: true,
  },
];

export const NARRATION_INTRO: Cue[] = [
  { at: 0.3, text: '这个动词,意思是拉。' },
  { at: 3.0, text: '它有十根可分前缀的管道,' },
  { at: 6.0, text: '每一根都把东西拉向不同方向。' },
  { at: 9.5, text: '先看最常用的五根。' },
];
export const NARRATION_OUTRO: Cue[] = [
  { at: 0.3, text: '十根管,十个新动词,' },
  { at: 3.0, text: '九个有对应的名词,' },
  { at: 5.5, text: '几乎都是阳性的词干名词。' },
];

// S4 拆装时刻:ausziehen(搬出用 sein,脱衣用 haben)
export const SEP_WORD_ID = 'ausziehen';
export const NARRATION_SEP: Cue[] = [
  { at: 0.5, text: '十根管道,都是可分前缀。' },
  { at: 3.0, text: '前缀在句子里会跳开。' },
  { at: 5.5, text: '像这样留在原位,德语不答应。' },
  { at: 9.9, text: '动词词干站第二位,' },
  { at: 12.0, text: '前缀跳到句尾。' },
  { at: 14.5, text: '可分前缀要重读。' },
  { at: 17.3, text: '完成时里,有个音节钻进中间。' },
  { at: 20.5, text: '注意,搬出和脱衣,助动词不一样。' },
];

// ============ S5 · B 区:4 个黑盒(不可分前缀),没有 zer ============
export const S5_INTRO = 180; // 6s
export const S5_RULES = 240; // 8s

export const BLACK_BOXES: BlackBoxItem[] = [
  {
    id: 'be', prefix: 'be', verb: 'beziehen', meaningZh: '套上 · 领取 · 涉及', feelZh: '作用到对象上',
    jam: false, slot: 180,
    noun: { article: 'der', text: 'Bezug', glossZh: '关系 · 词干名词 Zug → der' },
  },
  {
    id: 'er', prefix: 'er', verb: 'erziehen', meaningZh: '教育 · 养育', feelZh: '得到结果',
    jam: false, slot: 180,
    noun: { article: 'die', text: 'Erziehung', glossZh: '教育 · -ung 构词 → die' },
  },
  {
    id: 'ver', prefix: 'ver', verb: 'verziehen', meaningZh: '搬走 · 变形 · 宠坏', feelZh: '走偏 · 用掉',
    jam: false, slot: 180,
    noun: { article: 'der', text: 'Verzug', glossZh: '延误 · 词干名词 Zug → der', drift: '漂移:不是"搬走",是"延误"' },
  },
  {
    id: 'ent', prefix: 'ent', verb: 'entziehen', meaningZh: '剥夺 · 抽离', feelZh: '脱离',
    jam: false, slot: 180,
    noun: { article: 'der', text: 'Entzug', glossZh: '剥夺 · 戒断 · 词干名词 → der' },
  },
];

// 开场 0–6s · be 6–12s · er 12–18s · ver 18–24s · ent 24–30s · 三个标志 30–38s
export const NARRATION_S5: Cue[] = [
  { at: 0.3, text: '四个不可分前缀,是黑盒。' },
  { at: 2.8, text: '看不见里面,只看出口。' },
  { at: 6.3, text: '作用到对象上。' },
  { at: 8.6, text: '套上,领取,涉及。' },
  { at: 10.6, text: '它的名词,是关系。' },
  { at: 12.3, text: '得到结果。' },
  { at: 14.2, text: '意思是教育。' },
  { at: 16.3, text: '名词也是教育。' },
  { at: 18.3, text: '走偏了。' },
  { at: 20.0, text: '搬走,变形,宠坏。' },
  { at: 22.0, text: '它的名词,却是延误。' },
  { at: 24.3, text: '脱离。' },
  { at: 26.0, text: '意思是剥夺,抽离。' },
  { at: 28.0, text: '名词也是剥夺。' },
  { at: 30.3, text: '不可分前缀有三个标志:' },
  { at: 32.5, text: '不重读,不跳尾,' },
  { at: 34.5, text: '分词里没有那个音节。' },
];

// ============ S6 · C 区:3 根双面管(über / durch / unter)============
export const S6_INTRO = 180; // 6s
export const S6_OUTRO = 120; // 4s

const FULL_BEATS = { front: [0.06, 0.4], flip: [0.5, 0.58], back: [0.58, 0.9], noun: 0.82 } as DualItem['beats'];

export const DUAL_ITEMS: DualItem[] = [
  {
    id: 'ueber', prefix: 'über', slot: 270, beats: FULL_BEATS,
    sep: { meaningZh: '披上' }, insep: { meaningZh: '透支 · 覆盖' },
    noun: { article: 'der', text: 'Überzug', glossZh: '外罩 · 涂层 · 词干名词 → der' },
  },
  {
    id: 'durch', prefix: 'durch', slot: 270, beats: FULL_BEATS,
    sep: { meaningZh: '贯彻到底' }, insep: { meaningZh: '贯穿' },
    noun: { article: 'der', text: 'Durchzug', glossZh: '穿堂风 · 词干名词 → der' },
  },
  {
    id: 'unter', prefix: 'unter', slot: 150,
    beats: { front: [0.05, 0.2], flip: [0.35, 0.43], back: [0.45, 0.85], noun: 0.9 },
    sep: { meaningZh: '极少用', rare: true }, insep: { meaningZh: '接受(检查)' },
  },
];

// 开场 0–6s · über 6–15s · durch 15–24s · unter 24–29s · 收尾 29–33s
export const NARRATION_S6: Cue[] = [
  { at: 0.3, text: '还有三根管道,两面都能走。' },
  { at: 2.5, text: '重音一变,意思就变。' },
  { at: 4.2, text: '还有一根,极少用。' },
  { at: 6.3, text: '第一根,重音在前缀,' },
  { at: 8.4, text: '意思是披上。' },
  { at: 10.3, text: '翻面。不可分,重音移到词干,' },
  { at: 12.4, text: '变成透支和覆盖。' },
  { at: 13.9, text: '名词是外罩。' },
  { at: 15.3, text: '第二根,重音在前缀,' },
  { at: 17.4, text: '意思是贯彻到底。' },
  { at: 19.3, text: '翻面。不可分,' },
  { at: 21.2, text: '变成贯穿区域。' },
  { at: 22.8, text: '名词是穿堂风。' },
  { at: 24.2, text: '第三根,极少可分。' },
  { at: 25.7, text: '不可分:接受,经受。' },
  { at: 29.3, text: '三根管道,翻面就换意思。' },
  { at: 31.6, text: '重音是翻面的开关。' },
];

// ============ S7 · 名词化车间:主线是词干名词 Zug ============
export const S7_INTRO = 180; // 6s
export const S7_SUMMARY = 240; // 8s

export const NOUN_LANES: NounLane[] = [
  {
    id: 'stem', suffix: '词干名词', article: 'der', hintZh: 'zieh → Zug', slot: 360,
    tags: [
      'Anzug', 'Einzug', 'Auszug', 'Aufzug', 'Umzug', 'Abzug', 'Vorzug',
      'Zuzug', 'Nachzug', 'Bezug', 'Verzug', 'Entzug', 'Überzug', 'Durchzug',
    ],
  },
  {
    id: 'ung', suffix: '-ung', article: 'die', hintZh: '多接在前缀动词后', slot: 150,
    tags: ['Erziehung', 'Anziehung'],
  },
  {
    id: 'er', suffix: '-er / -e', article: 'der', hintZh: '指人(施事)', slot: 150,
    tags: ['Erzieher'], note: 'ziehen 里很少,多数走词干名词',
  },
  {
    id: 'inf', suffix: '名词化不定式', article: 'das', hintZh: '任何动词都可以', slot: 150,
    tags: ['Ziehen', 'Anziehen', 'Umziehen'],
  },
];

// 开场 0–6s · 词干名词 6–18s · -ung 18–23s · -er 23–28s · 名词化不定式 28–33s · 总结 33–41s
export const NARRATION_S7: Cue[] = [
  { at: 0.3, text: '最后看名词。' },
  { at: 1.8, text: '动词变名词,有几条线。' },
  { at: 4.2, text: '每条线,决定冠词。' },
  { at: 6.3, text: '第一条,词干名词。' },
  { at: 8.3, text: '把词干变一变,就成了名词,' },
  { at: 11.0, text: '再加上前缀,又是一串名词。' },
  { at: 14.0, text: '这一类,一律是阳性。' },
  { at: 16.3, text: '十四个,占了绝大多数。' },
  { at: 18.3, text: '第二条,加一种词尾。' },
  { at: 20.0, text: '比如教育和吸引,' },
  { at: 21.8, text: '是阴性。' },
  { at: 23.3, text: '第三条,指人。' },
  { at: 25.0, text: '比如教育者,阳性。' },
  { at: 26.8, text: '不过这里很少。' },
  { at: 28.3, text: '第四条,直接名词化。' },
  { at: 30.0, text: '动词本身当名词用,' },
  { at: 31.8, text: '一律是中性。' },
  { at: 33.3, text: '所以,看构词猜冠词:' },
  { at: 35.5, text: '第一、第三条是阳性,' },
  { at: 37.5, text: '第二条是阴性,' },
  { at: 39.0, text: '第四条是中性。' },
];

// ============ S0 / S1 / S2 / S8 ============
export const S0_DURATION = 450; // 15s
export const NARRATION_S0: Cue[] = [
  { at: 0.3, text: '一个动词,意思是拉。' }, // 原句含德语 ziehen,TTS 读不准;德语原词留在画面上
  { at: 2.2, text: '给它加上前缀,' },
  { at: 3.6, text: '就变成新的动词。' },
  { at: 7.3, text: '十七个前缀,十七个动词。' },
  { at: 9.5, text: '大多数还能配一个名词。' },
  { at: 11.9, text: '但有两个,配不出来。' },
  { at: 13.4, text: '我们逐个来看。' },
];

export const S1_DURATION = 390; // 13s
export const NARRATION_S1: Cue[] = [
  { at: 0.3, text: '这是一台造词机。' },
  // 旁白不读德语原词(TTS 读不准),ziehen / Zug 只出现在画面上
  { at: 2.0, text: '放进一个词干,' },
  { at: 4.5, text: '装上一个前缀,' },
  { at: 6.8, text: '出来一个新动词。' },
  { at: 8.5, text: '再换成词干名词,' },
  { at: 10.5, text: '又得到一个名词。' },
  { at: 12.0, text: '它本身也是火车。' },
];

export const S2_DURATION = 360; // 12s
export const NARRATION_S2: Cue[] = [
  { at: 0.3, text: '整台机器分成三个区。' },
  { at: 2.0, text: 'A区:十根可分前缀。' },
  { at: 4.5, text: 'B区:四个不可分前缀,' },
  { at: 6.0, text: '像黑盒,只看结果。' },
  { at: 7.8, text: 'C区:三个两可前缀,' },
  { at: 9.2, text: '两种读法,意思不同。' },
  { at: 10.8, text: '先从 A 区开始。' },
];

export const S8_DURATION = 450; // 15s:原 14s,配音最后一句会超出片尾,加长 1s
export const NARRATION_S8: Cue[] = [
  { at: 0.3, text: '回顾一下这台机器。' },
  { at: 2.0, text: '一个词干,十七个前缀,' },
  { at: 4.0, text: '十七个动词,十五个名词。' },
  { at: 6.5, text: '名词里,阳性最多。' },
  { at: 8.5, text: '词干名词,一律是阳性。' },
  { at: 10.5, text: '前缀改意思,构词定冠词。' },
  { at: 12.2, text: '下一台机器,换一个词干。' },
];
