import type { PrefixId } from './prefixes';

// ============ 词数据:每条 = 一张"产线工单" ============

export type StemId =
  | 'setzen' | 'nehmen' | 'tragen' | 'halten' | 'fallen'
  | 'stellen' | 'ziehen' | 'greifen' | 'fassen' | 'fangen'
  | 'führen' | 'brechen' | 'wenden' | 'hängen' | 'binden'
  | 'gehen' | 'fahren' | 'laufen' | 'stehen' | 'suchen'
  | 'denken' | 'sehen' | 'sagen' | 'rufen' | 'drücken' | 'bauen' | 'geben';

export type Morpheme = {
  t: string;
  kind: 'prefix' | 'stem' | 'ge' | 'suffix' | 'end';
  prefix?: PrefixId;
};

export type WordEntry = {
  id: string;
  stem: StemId;
  surface: string; // 词典形
  article?: 'der' | 'die' | 'das'; // 名词必填
  pos: 'v' | 'n' | 'adj' | 'adv';
  morphemes: Morpheme[];
  ipa: string;
  zh: string;
  en: string;
  glossZh: string; // 一句话拆解
  example: string;
  exampleZh: string;
  hl?: { t: string; c: string }[]; // 例句高亮
  // 徽章
  separable?: boolean;
  ablautNote?: string; // 元音换挡,如 'setzen → Satz(e→a)'
  polysemy?: string[]; // 一词多义
  ungSuffix?: boolean; // -ung 模具出货
  sepMoment?: boolean; // 本集"拆装时刻"主角
  // 「拆装时刻」三阶段的句子素材:错句 / 跳尾句 / 完成时句(E04–E07 换词干只换数据)
  sepForms?: {
    wrong: string;   // 前缀留在原位的错句
    wrongHl: string; // 错句里被波浪线指出的部分
    wrongZh: string;
    mid: string;     // 分离后的句子(词干占 V2 位)
    midHl: string;   // mid 里的词干
    midZh: string;
    past: string;    // 完成时整句
    pastZh: string;
    pastChips: { prefix: string; ge: string; stem: string }; // ['auf', 'ge', 'setzt']
    // 可选:重音标注(跳尾阶段在前缀上方标"重读",并在下方多一行说明)
    stressNote?: string;
    // 可选:完成时助动词不是 haben 时(如 fahren 用 sein),高亮助动词并加一条说明
    aux?: { t: string; noteZh: string };
  };
};

import { COLORS } from '../theme';

const P = (t: string, prefix: PrefixId): Morpheme => ({ t, kind: 'prefix', prefix });
const S = (t: string): Morpheme => ({ t, kind: 'stem' });
const SUF = (t: string): Morpheme => ({ t, kind: 'suffix' });
const E = (t: string): Morpheme => ({ t, kind: 'end' });
const GE: Morpheme = { t: 'ge', kind: 'ge' };

// ============ SETZEN 产线(E03) ============
export const SETZEN_LINE: WordEntry[] = [
  {
    id: 'setzen', stem: 'setzen', surface: 'setzen', pos: 'v',
    morphemes: [S('setz'), E('en')],
    ipa: '[ˈzɛtsən]',
    zh: '放置;使坐下', en: 'to put; to seat',
    glossZh: '主机形态:把东西放到该在的位置上。',
    example: 'Ich setze das Kind auf den Stuhl.',
    exampleZh: '我把孩子放到椅子上。',
    hl: [{ t: 'setze', c: COLORS.stem }],
  },
  {
    id: 'aufsetzen', stem: 'setzen', surface: 'aufsetzen', pos: 'v', separable: true,
    morphemes: [P('auf', 'auf'), S('setz'), E('en')],
    ipa: '[ˈaʊfˌzɛtsən]',
    zh: '戴上;起草', en: 'to put on (glasses/hat); to draft',
    glossZh: 'auf 向上 + setz 放 → 往上放 = 戴上。',
    example: 'Ich setze die Brille auf.',
    exampleZh: '我戴上眼镜。',
    hl: [{ t: 'setze', c: COLORS.stem }, { t: 'auf', c: COLORS.prefix.auf }],
    // E09 拆装时刻主角(原 E03 数据,按 E08 的格式补了重音与助动词说明)
    sepMoment: true,
    sepForms: {
      wrong: 'Ich aufsetze die Brille.',
      wrongHl: 'aufsetze',
      wrongZh: '前缀留在原位 —— 德语不答应',
      mid: 'Ich setze die Brille',
      midHl: 'setze',
      midZh: '前缀跳到句尾,词干占第二位,die Brille 夹在中间',
      past: 'Ich habe die Brille aufgesetzt.',
      pastZh: '完成时:ge 钻进前缀和词干中间',
      pastChips: { prefix: 'auf', ge: 'ge', stem: 'setzt' },
      stressNote: 'ÁUFsetzen:重音落在前缀上',
      aux: { t: 'habe', noteZh: '原形是 haben;setzen 是规则动词,分词 -t 结尾' },
    },
  },
  {
    id: 'aufsatz', stem: 'setzen', surface: 'Aufsatz', article: 'der', pos: 'n',
    morphemes: [P('auf', 'auf'), S('satz')],
    ipa: '[ˈaʊfzat͡s]',
    zh: '作文;论文', en: 'essay',
    glossZh: '把想法"放上纸面" → 成了一篇文章。',
    example: 'Wir schreiben heute einen Aufsatz.',
    exampleZh: '我们今天写作文。',
    hl: [{ t: 'Aufsatz', c: COLORS.stem }],
    ablautNote: 'setzen → Satz(e→a)',
  },
  {
    id: 'einsetzen', stem: 'setzen', surface: 'einsetzen', pos: 'v', separable: true,
    morphemes: [P('ein', 'ein'), S('setz'), E('en')],
    ipa: '[ˈaɪnˌzɛtsən]',
    zh: '投入;启用', en: 'to deploy; to put to use',
    glossZh: 'ein 进入 + setz 放 → 放进队伍里 = 投入使用。',
    example: 'Die Firma setzt neue Roboter ein.',
    exampleZh: '公司启用新机器人。',
    hl: [{ t: 'setzt', c: COLORS.stem }, { t: 'ein', c: COLORS.prefix.ein }],
  },
  {
    id: 'einsatz', stem: 'setzen', surface: 'Einsatz', article: 'der', pos: 'n',
    morphemes: [P('ein', 'ein'), S('satz')],
    ipa: '[ˈaɪnzat͡s]',
    zh: '使用;投入;任务', en: 'use; deployment; mission',
    glossZh: '投入的结果:一次使用、一场任务、一份尽心。',
    example: 'Der Einsatz von KI wächst schnell.',
    exampleZh: 'AI 的使用增长很快。',
    hl: [{ t: 'Einsatz', c: COLORS.stem }],
    ablautNote: 'setzen → Satz(e→a)',
  },
  {
    id: 'umsetzen', stem: 'setzen', surface: 'umsetzen', pos: 'v', separable: true,
    morphemes: [P('um', 'um'), S('setz'), E('en')],
    ipa: '[ˈʊmˌzɛtsən]',
    zh: '落实;转化', en: 'to implement; to convert',
    glossZh: 'um 绕转 + setz 放 → 换个位置放 = 把计划落到现实。',
    example: 'Wir setzen den Plan sofort um.',
    exampleZh: '我们立刻落实计划。',
    hl: [{ t: 'setzen', c: COLORS.stem }, { t: 'um', c: COLORS.prefix.um }],
  },
  {
    id: 'umsetzung', stem: 'setzen', surface: 'Umsetzung', article: 'die', pos: 'n',
    morphemes: [P('um', 'um'), S('setz'), SUF('ung')],
    ipa: '[ˈʊmˌzɛtsʊŋ]',
    zh: '落实;实施', en: 'implementation',
    glossZh: '过 -ung 模具:动作变成"这件事本身"。',
    example: 'Die Umsetzung dauert drei Monate.',
    exampleZh: '落实需要三个月。',
    hl: [{ t: 'Umsetzung', c: COLORS.stem }],
    ungSuffix: true,
  },
  {
    id: 'ersatz', stem: 'setzen', surface: 'Ersatz', article: 'der', pos: 'n',
    morphemes: [P('er', 'black'), S('satz')],
    ipa: '[ɛɐ̯ˈzat͡s]',
    zh: '替代品;替换', en: 'replacement; substitute',
    glossZh: 'er 黑盒重新放 → 原件没了,顶上来的是替代品。',
    example: 'Ich brauche Ersatz für den Schlüssel.',
    exampleZh: '我需要钥匙的替代品。',
    hl: [{ t: 'Ersatz', c: COLORS.stem }],
    ablautNote: 'setzen → Satz(e→a)',
  },
  {
    id: 'uebersetzung', stem: 'setzen', surface: 'Übersetzung', article: 'die', pos: 'n',
    morphemes: [P('über', 'ueber'), S('setz'), SUF('ung')],
    ipa: '[ˈyːbɐˌzɛtsʊŋ]',
    zh: '翻译(成果)', en: 'translation',
    glossZh: 'über 越过 + setz 放 → 把意思搬到另一种语言对岸。动词 übersetzen 还有"渡河"义!',
    example: 'Die Übersetzung ist sehr gut.',
    exampleZh: '这个翻译很好。',
    hl: [{ t: 'Übersetzung', c: COLORS.stem }],
    ungSuffix: true,
  },
  {
    id: 'absatz', stem: 'setzen', surface: 'Absatz', article: 'der', pos: 'n',
    morphemes: [P('ab', 'ab'), S('satz')],
    ipa: '[ˈapzat͡s]',
    zh: '段落;鞋跟;销量', en: 'paragraph; heel; sales',
    glossZh: 'ab 掉落 + satz 放:文字"放"下来→段落;鞋跟"放"在地上→鞋跟;货"放"出去→销量。',
    example: 'Der zweite Absatz ist wichtig.',
    exampleZh: '第二段很重要。',
    hl: [{ t: 'Absatz', c: COLORS.stem }],
    ablautNote: 'setzen → Satz(e→a)',
    polysemy: ['段落', '鞋跟', '销量'],
  },
];

// ============ E02 管道演示词 ============
export const E02_SAMPLES: WordEntry[] = [
  {
    id: 'abnehmen', stem: 'nehmen', surface: 'abnehmen', pos: 'v', separable: true,
    morphemes: [P('ab', 'ab'), S('nehm'), E('en')],
    ipa: '[ˈapneːmən]',
    zh: '减重;取下', en: 'to lose weight; to take off',
    glossZh: 'ab 拿掉 + nehmen 拿 → 把重量拿掉。',
    example: 'Ich möchte zwei Kilo abnehmen.',
    exampleZh: '我想减两公斤。',
  },
  {
    id: 'anziehen', stem: 'ziehen', surface: 'anziehen', pos: 'v', separable: true,
    morphemes: [P('an', 'an'), S('zieh'), E('en')],
    ipa: '[ˈantsiːən]',
    zh: '穿上;吸引', en: 'to put on; to attract',
    glossZh: 'an 贴上 + zieh 拉 → 拉到身上 = 穿上。',
    example: 'Zieh die Jacke an!',
    exampleZh: '把外套穿上!',
  },
  {
    id: 'ausfallen', stem: 'fallen', surface: 'ausfallen', pos: 'v', separable: true,
    morphemes: [P('aus', 'aus'), S('fall'), E('en')],
    ipa: '[ˈaʊsˌfalən]',
    zh: '(课/列车)取消;缺席', en: 'to be cancelled; to fail',
    glossZh: 'aus 出去 + fallen 落 → 掉出名单 = 停运/取消。',
    example: 'Der Zug fällt heute aus.',
    exampleZh: '今天列车停运。',
  },
  {
    id: 'mitnehmen', stem: 'nehmen', surface: 'mitnehmen', pos: 'v', separable: true,
    morphemes: [P('mit', 'mit'), S('nehm'), E('en')],
    ipa: '[ˈmɪtneːmən]',
    zh: '随身带走', en: 'to take along',
    glossZh: 'mit 一起 + nehmen 拿 → 一起拿走。',
    example: 'Nimm den Regenschirm mit!',
    exampleZh: '带上伞!',
    hl: [{ t: 'Nimm', c: COLORS.stem }, { t: 'mit', c: COLORS.prefix.mit }],
    // E10 拆装时刻主角:强变化动词,分词 genommen
    sepMoment: true,
    sepForms: {
      wrong: 'Ich mitnehme den Schirm.',
      wrongHl: 'mitnehme',
      wrongZh: '前缀留在原位 —— 德语不答应',
      mid: 'Ich nehme den Schirm',
      midHl: 'nehme',
      midZh: '前缀跳到句尾,词干占第二位,den Schirm 夹在中间',
      past: 'Ich habe den Schirm mitgenommen.',
      pastZh: '完成时:ge 钻进前缀和词干中间',
      pastChips: { prefix: 'mit', ge: 'ge', stem: 'nommen' },
      stressNote: 'MÍTnehmen:重音落在前缀上',
      aux: { t: 'habe', noteZh: '原形是 haben;nehmen 是强变化,分词 -nommen,元音变 o' },
    },
  },
  {
    id: 'nachdenken', stem: 'denken', surface: 'nachdenken', pos: 'v', separable: true,
    morphemes: [P('nach', 'nach'), S('denk'), E('en')],
    ipa: '[ˈnaːxˌdɛŋkn̩]',
    zh: '思考;琢磨', en: 'to think about; to reflect',
    glossZh: 'nach 跟随 + denk 想 → 让思绪跟在问题后面追。',
    example: 'Ich denke darüber nach.',
    exampleZh: '我在考虑这件事。',
  },
  {
    id: 'vortragen', stem: 'tragen', surface: 'vortragen', pos: 'v', separable: true,
    morphemes: [P('vor', 'vor'), S('trag'), E('en')],
    ipa: '[ˈfoːɐ̯ˌtʁaːgn̩]',
    zh: '汇报;朗诵', en: 'to present; to recite',
    glossZh: 'vor 向前 + trag 搬 → 把成果搬到台前。',
    example: 'Er trägt das Ergebnis vor.',
    exampleZh: '他汇报结果。',
  },
  {
    id: 'zunehmen', stem: 'nehmen', surface: 'zunehmen', pos: 'v', separable: true,
    morphemes: [P('zu', 'zu'), S('nehm'), E('en')],
    ipa: '[ˈtsuːneːmən]',
    zh: '增加;增重', en: 'to increase; to gain weight',
    glossZh: 'zu 朝目标 + nehmen 拿 → 往身上拿 = 增加。和 abnehmen 正好相反!',
    example: 'Der Druck nimmt zu.',
    exampleZh: '压力在增加。',
  },
  {
    id: 'verstehen', stem: 'stehen', surface: 'verstehen', pos: 'v',
    morphemes: [P('ver', 'black'), S('steh'), E('en')],
    ipa: '[fɛɐ̯ˈʃteːən]',
    zh: '理解', en: 'to understand',
    glossZh: 'ver 黑盒 + steh 站 → 站得稳 = 心里有底 = 理解。(名词 Verstand = 理智)',
    example: 'Ich verstehe dich gut.',
    exampleZh: '我很理解你。',
  },
  {
    id: 'uebersetzen', stem: 'setzen', surface: 'übersetzen', pos: 'v',
    morphemes: [P('über', 'ueber'), S('setz'), E('en')],
    ipa: '[ˈyːbɐˌzɛtsən]',
    zh: '翻译;渡河', en: 'to translate; to ferry across',
    glossZh: '把意思运到对岸:语言之间叫翻译,河流两岸叫渡河。',
    example: 'Ich übersetze den Text ins Chinesische.',
    exampleZh: '我把这篇文章翻译成中文。',
  },
  {
    id: 'durchsehen', stem: 'sehen', surface: 'durchsehen', pos: 'v', separable: true,
    morphemes: [P('durch', 'durch'), S('sieh'), E('en')],
    ipa: '[ˈdʊʁçˌzeːən]',
    zh: '浏览;检查', en: 'to look through',
    glossZh: 'durch 穿过 + seh 看 → 眼光从头扫到尾。',
    example: 'Ich sehe die Liste schnell durch.',
    exampleZh: '我快速过一遍清单。',
  },
];

// ============ E04 fahren:拆装时刻主角 ============
// 注意 fahren 的完成时助动词是 sein(setzen 是 haben),句子与说明里要点出来
export const FAHREN_SAMPLES: WordEntry[] = [
  {
    id: 'abfahren', stem: 'fahren', surface: 'abfahren', pos: 'v', separable: true,
    morphemes: [P('ab', 'ab'), S('fahr'), E('en')],
    ipa: '[ˈapˌfaːʁən]',
    zh: '出发;驶离', en: 'to depart',
    glossZh: 'ab 离开 + fahr 开 → 从起点开走。',
    example: 'Der Zug fährt um 8 Uhr ab.',
    exampleZh: '火车八点出发。',
    hl: [{ t: 'fährt', c: COLORS.stem }, { t: 'ab', c: COLORS.prefix.ab }],
    sepMoment: true,
    sepForms: {
      wrong: 'Der Zug abfährt um 8 Uhr.',
      wrongHl: 'abfährt',
      wrongZh: '前缀留在原位 —— 德语不答应',
      mid: 'Der Zug fährt um 8 Uhr',
      midHl: 'fährt',
      midZh: '前缀跳到句尾,动词词干占领第二位(V2 规则)',
      past: 'Der Zug ist um 8 Uhr abgefahren.',
      pastZh: '完成时:ge 钻进前缀和词干中间',
      pastChips: { prefix: 'ab', ge: 'ge', stem: 'fahren' },
      stressNote: 'ÁBfahren:重音落在前缀上',
      aux: { t: 'ist', noteZh: 'fahren 的助动词是 sein,不是 haben' },
    },
  },
];

// ============ E05 ziehen:拆装时刻主角 ============
// ausziehen 的助动词随词义分化:搬出用 sein,脱衣用 haben(句子取"搬出")
export const ZIEHEN_SAMPLES: WordEntry[] = [
  {
    id: 'ausziehen', stem: 'ziehen', surface: 'ausziehen', pos: 'v', separable: true,
    morphemes: [P('aus', 'aus'), S('zieh'), E('en')],
    ipa: '[ˈaʊsˌtsiːən]',
    zh: '搬出;脱下', en: 'to move out; to take off',
    glossZh: 'aus 向外 + zieh 拉 → 拉出去 = 搬出 / 脱下。',
    example: 'Er zieht heute aus.',
    exampleZh: '他今天搬出去。',
    hl: [{ t: 'zieht', c: COLORS.stem }, { t: 'aus', c: COLORS.prefix.aus }],
    sepMoment: true,
    sepForms: {
      wrong: 'Er auszieht heute.',
      wrongHl: 'auszieht',
      wrongZh: '前缀留在原位 —— 德语不答应',
      mid: 'Er zieht heute',
      midHl: 'zieht',
      midZh: '前缀跳到句尾,动词词干占领第二位(V2 规则)',
      past: 'Er ist heute ausgezogen.',
      pastZh: '完成时:ge 钻进前缀和词干中间',
      pastChips: { prefix: 'aus', ge: 'ge', stem: 'zogen' },
      stressNote: 'ÁUSziehen:重音落在前缀上',
      aux: { t: 'ist', noteZh: '搬出用 sein;脱衣用 haben' },
    },
  },
];

// ============ E06 stehen:拆装时刻主角 ============
// aufstehen 的完成时助动词是 sein,分词 gestanden 不规则(词干 stand)
export const STEHEN_SAMPLES: WordEntry[] = [
  {
    id: 'aufstehen', stem: 'stehen', surface: 'aufstehen', pos: 'v', separable: true,
    morphemes: [P('auf', 'auf'), S('steh'), E('en')],
    ipa: '[ˈaʊ̯fˌʃteːən]',
    zh: '起床;站起来', en: 'to get up; to stand up',
    glossZh: 'auf 向上 + steh 站 → 站起来 = 起床。',
    example: 'Ich stehe um sieben Uhr auf.',
    exampleZh: '我七点起床。',
    hl: [{ t: 'stehe', c: COLORS.stem }, { t: 'auf', c: COLORS.prefix.auf }],
    sepMoment: true,
    sepForms: {
      wrong: 'Ich aufstehe um sieben Uhr.',
      wrongHl: 'aufstehe',
      wrongZh: '前缀留在原位 —— 德语不答应',
      mid: 'Ich stehe um sieben Uhr',
      midHl: 'stehe',
      midZh: '前缀跳到句尾,动词词干占领第二位(V2 规则)',
      past: 'Ich bin um sieben Uhr aufgestanden.',
      pastZh: '完成时:ge 钻进前缀和词干中间',
      pastChips: { prefix: 'auf', ge: 'ge', stem: 'standen' },
      stressNote: 'ÁUFstehen:重音落在前缀上',
      aux: { t: 'bin', noteZh: '原形是 sein;分词 gestanden 不规则' },
    },
  },
];

// ============ E07 geben:拆装时刻主角 ============
// aufgeben 的完成时助动词是 haben;分词 aufgegeben 里词干元音不变(geben → gegeben)
export const GEBEN_SAMPLES: WordEntry[] = [
  {
    id: 'aufgeben', stem: 'geben', surface: 'aufgeben', pos: 'v', separable: true,
    morphemes: [P('auf', 'auf'), S('geb'), E('en')],
    ipa: '[ˈaʊ̯fˌɡeːbn̩]',
    zh: '放弃;托运', en: 'to give up; to check in (luggage)',
    glossZh: 'auf + geb 给 → 把手里的交出去 = 放弃。',
    example: 'Ich gebe nicht auf.',
    exampleZh: '我不放弃。',
    hl: [{ t: 'gebe', c: COLORS.stem }, { t: 'auf', c: COLORS.prefix.auf }],
    sepMoment: true,
    sepForms: {
      wrong: 'Ich aufgebe nicht.',
      wrongHl: 'aufgebe',
      wrongZh: '前缀留在原位 —— 德语不答应',
      mid: 'Ich gebe nicht',
      midHl: 'gebe',
      midZh: '前缀跳到句尾,动词词干占领第二位(V2 规则)',
      past: 'Ich habe nicht aufgegeben.',
      pastZh: '完成时:ge 钻进前缀和词干中间',
      pastChips: { prefix: 'auf', ge: 'ge', stem: 'geben' },
      stressNote: 'ÁUFgeben:重音落在前缀上',
      aux: { t: 'habe', noteZh: '原形是 haben;分词里词干不变' },
    },
  },
];

// ============ E08 stellen:拆装时刻主角 ============
// vorstellen(sich ~ 自我介绍):反身代词 mich 夹在词干和前缀之间;stellen 是规则动词,分词 vorgestellt
export const STELLEN_SAMPLES: WordEntry[] = [
  {
    id: 'vorstellen', stem: 'stellen', surface: 'vorstellen', pos: 'v', separable: true,
    morphemes: [P('vor', 'vor'), S('stell'), E('en')],
    ipa: '[ˈfoːɐ̯ˌʃtɛlən]',
    zh: '介绍;想象(sich ~)', en: 'to introduce; to imagine',
    glossZh: 'vor 向前 + stell 放 → 把人放到前面 = 介绍。',
    example: 'Ich stelle mich vor.',
    exampleZh: '我来自我介绍。',
    hl: [{ t: 'stelle', c: COLORS.stem }, { t: 'vor', c: COLORS.prefix.vor }],
    sepMoment: true,
    sepForms: {
      wrong: 'Ich vorstelle mich.',
      wrongHl: 'vorstelle',
      wrongZh: '前缀留在原位 —— 德语不答应',
      mid: 'Ich stelle mich',
      midHl: 'stelle',
      midZh: '前缀跳到句尾,词干占第二位,mich 夹在中间',
      past: 'Ich habe mich vorgestellt.',
      pastZh: '完成时:ge 钻进前缀和词干中间',
      pastChips: { prefix: 'vor', ge: 'ge', stem: 'stellt' },
      stressNote: 'VÓRstellen:重音落在前缀上',
      aux: { t: 'habe', noteZh: '原形是 haben;stellen 是规则动词,分词 -t 结尾' },
    },
  },
];

export const ALL_WORDS: WordEntry[] = [...SETZEN_LINE, ...E02_SAMPLES, ...FAHREN_SAMPLES, ...ZIEHEN_SAMPLES, ...STEHEN_SAMPLES, ...GEBEN_SAMPLES, ...STELLEN_SAMPLES];

export const wordById = (id: string): WordEntry => {
  const w = ALL_WORDS.find((x) => x.id === id);
  if (!w) throw new Error(`unknown word id: ${id}`);
  return w;
};
