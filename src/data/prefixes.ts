import {COLORS} from '../theme';

// ============ 前缀系统:工厂的"管道" ============
// separable  可分前缀(会跳尾)
// inseparable 不可分黑盒(be/ver/er/ent/zer,无方向,只强化)
// dual 双面管(über/um/durch:有时可分有时不可分,产线集里点破)

export type PrefixId =
  | 'ab' | 'an' | 'auf' | 'aus' | 'ein' | 'mit' | 'nach' | 'vor' | 'zu'
  | 'ueber' | 'um' | 'durch'
  | 'black';

export type PrefixInfo = {
  id: PrefixId;
  label: string; // 'ab-'
  kind: 'separable' | 'inseparable' | 'dual';
  color: string;
  meaningZh: string; // 方向含义
  meaningEn: string;
  noteZh: string; // 一句话讲解
  noteEn: string;
  sampleWordId: string; // E02 演示词
  machine: MachineVariant; // 接入的机床(示意)
};

export type MachineVariant =
  | 'setzen' | 'nehmen' | 'ziehen' | 'tragen' | 'fallen' | 'halten'
  | 'denken' | 'stehen' | 'generic';

export const PREFIXES: Record<PrefixId, PrefixInfo> = {
  ab: {
    id: 'ab', label: 'ab-', kind: 'separable', color: COLORS.prefix.ab,
    meaningZh: '离开 · 掉落', meaningEn: 'away · off',
    noteZh: '从机器上拿掉一块,或让东西掉下去。',
    noteEn: 'Takes something off or lets it drop away.',
    sampleWordId: 'abnehmen', machine: 'nehmen',
  },
  an: {
    id: 'an', label: 'an-', kind: 'separable', color: COLORS.prefix.an,
    meaningZh: '贴上 · 靠近', meaningEn: 'onto · near',
    noteZh: '把东西贴到物体表面,或朝它靠近。',
    noteEn: 'Attaches to a surface or moves close.',
    sampleWordId: 'anziehen', machine: 'ziehen',
  },
  auf: {
    id: 'auf', label: 'auf-', kind: 'separable', color: COLORS.prefix.auf,
    meaningZh: '向上 · 打开', meaningEn: 'up · open',
    noteZh: '往上方送,或者把盖子掀开。',
    noteEn: 'Sends upward or opens something up.',
    sampleWordId: 'aufsetzen', machine: 'setzen',
  },
  aus: {
    id: 'aus', label: 'aus-', kind: 'separable', color: COLORS.prefix.aus,
    meaningZh: '向外 · 出去', meaningEn: 'out · exit',
    noteZh: '把东西送出机器,常带"停止/取消"的味道。',
    noteEn: 'Pushes out; often means stopping or cancelling.',
    sampleWordId: 'ausfallen', machine: 'fallen',
  },
  ein: {
    id: 'ein', label: 'ein-', kind: 'separable', color: COLORS.prefix.ein,
    meaningZh: '进入 · 投入', meaningEn: 'in · into',
    noteZh: '把东西装进机器里投入运转。',
    noteEn: 'Loads something in and puts it to work.',
    sampleWordId: 'einsetzen', machine: 'setzen',
  },
  mit: {
    id: 'mit', label: 'mit-', kind: 'separable', color: COLORS.prefix.mit,
    meaningZh: '一起 · 随身', meaningEn: 'with · along',
    noteZh: '两件东西一起走,谁也不落下。',
    noteEn: 'Things move together, none left behind.',
    sampleWordId: 'mitnehmen', machine: 'nehmen',
  },
  nach: {
    id: 'nach', label: 'nach-', kind: 'separable', color: COLORS.prefix.nach,
    meaningZh: '跟随 · 追加', meaningEn: 'after · follow',
    noteZh: '在别人身后跟上,或再来一轮。',
    noteEn: 'Follows behind, or does another round.',
    sampleWordId: 'nachdenken', machine: 'denken',
  },
  vor: {
    id: 'vor', label: 'vor-', kind: 'separable', color: COLORS.prefix.vor,
    meaningZh: '向前 · 出示', meaningEn: 'forward · ahead',
    noteZh: '把东西推到台前,亮给大家看。',
    noteEn: 'Pushes forward and shows it to everyone.',
    sampleWordId: 'vortragen', machine: 'tragen',
  },
  zu: {
    id: 'zu', label: 'zu-', kind: 'separable', color: COLORS.prefix.zu,
    meaningZh: '合上 · 到达', meaningEn: 'to · closed',
    noteZh: '朝目标走过去,或把门关严。',
    noteEn: 'Goes toward a target or closes shut.',
    sampleWordId: 'zunehmen', machine: 'nehmen',
  },
  ueber: {
    id: 'ueber', label: 'über-', kind: 'dual', color: COLORS.prefix.ueber,
    meaningZh: '越过 · 翻转', meaningEn: 'over · across',
    noteZh: '跨过头顶送过去;是根"双面管",有时可分有时不可分。',
    noteEn: 'Over and across; a dual-mode pipe (separable or not).',
    sampleWordId: 'uebersetzen', machine: 'setzen',
  },
  um: {
    id: 'um', label: 'um-', kind: 'dual', color: COLORS.prefix.um,
    meaningZh: '绕转 · 改变', meaningEn: 'around · re-',
    noteZh: '绕一圈换个方向,东西还在,意思已变。',
    noteEn: 'Turns things around — same item, new meaning.',
    sampleWordId: 'umsetzen', machine: 'setzen',
  },
  durch: {
    id: 'durch', label: 'durch-', kind: 'dual', color: COLORS.prefix.durch,
    meaningZh: '穿过 · 贯通', meaningEn: 'through',
    noteZh: '从一头进去,另一头出来。',
    noteEn: 'In one end, out the other.',
    sampleWordId: 'durchsehen', machine: 'generic',
  },
  black: {
    id: 'black', label: 'be·ver·er·ent·zer', kind: 'inseparable', color: COLORS.prefix.blackGold,
    meaningZh: '黑盒 · 无方向', meaningEn: 'black box · no direction',
    noteZh: '不可分前缀不给方向,只把词干"炼"出抽象新义。永远焊死在词干上。',
    noteEn: 'Inseparable prefixes weld to the stem and forge abstract meanings.',
    sampleWordId: 'verstehen', machine: 'stehen',
  },
};

// 前缀「图例色」的唯一入口:黑盒组的机身是哑黑(#1B1B22),但芯片边框 / 方向标注 / 管道 /
// 图例必须统一用金色,否则深蓝底上完全看不见 —— 与 PREFIXES[id].color 保持同一语义。
export const prefixInk = (id: PrefixId): string =>
  id === 'black' ? COLORS.prefix.blackGold : COLORS.prefix[id];

// E02「十根管道」的出场顺序:9 根方向管 + 1 个黑盒组
export const E02_PIPE_ORDER: PrefixId[] = [
  'ab', 'an', 'auf', 'aus', 'ein', 'mit', 'nach', 'vor', 'zu', 'black',
];
