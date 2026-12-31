import React from 'react';
import { useCurrentFrame } from 'remotion';
import { COLORS } from '../../theme';
import { ARTICLE_COLOR, DUAL_ITEMS, S6, type DualItem } from '../../data/nehmen';
import { Person, T, clamp01, lerp } from './parts';

// ============ C 区 · 1 根双面管(über) ============
// 局部坐标 1600×900。改编自 E09 的同名组件:本集只有一根,卡片居中放大 1.08 倍;
// 左边是重音图例(s6.key 时出现),右边是收尾的"重音是翻面的开关"(s6.outro)。
// 卡片:先演可分(重音在前缀,披上大衣),沿竖轴翻面,再演不可分(重音在词干,接管)。
// 节拍取自旁白:卡片在 sep 句开始时激活,翻面在 insep 句开头,名词在 noun 句亮起并标出
// "来自哪一面"(对应读法行同时高亮),note 句在可分那一行标"少用"。

type Face = 'sep' | 'insep';

const GOLD = COLORS.prefix.blackGold;
const CARD_W = 560;
const CARD_H = 640;
const SCALE = 1.08;
const CARD_X = Math.round(800 - (CARD_W * SCALE) / 2);
const CARD_Y = 110;
// 场景框:卡片内 (20, 64),520×280,地面 y = GY
const SW = 520;
const SH = 280;
const GY = 250;

const smooth = (x: number): number => {
  const t = clamp01(x);
  return t * t * (3 - 2 * t);
};
const seg = (v: number, a: number, b: number): number => smooth((v - a) / (b - a));

const Ground: React.FC = () => (
  <line x1={16} y1={GY} x2={SW - 16} y2={GY} stroke={COLORS.inkDim} strokeOpacity={0.5} strokeWidth={2} />
);

const Scene: React.FC<{ id: string; face: Face; a: number; c: string }> = ({ id, face, a, c }) => {
  const label = (text: string, color = c) => <T x={SW / 2} y={40} text={text} size={28} color={color} op={clamp01((a - 0.15) / 0.2)} />;
  switch (`${id}-${face}`) {
    // ---- über · 可分:大衣从上方落到小人肩上(披上) ----
    case 'ueber-sep': {
      const m = seg(a, 0.1, 0.8);
      const y = lerp(60, GY - 94, m);
      return (
        <g>
          <Ground />
          <Person x={260} y={GY} s={1.05} color={COLORS.inkDim} />
          <g transform={`translate(260,${y})`}>
            <path d="M-34 0 Q0 -14 34 0 L44 78 L-44 78 Z" fill={`${c}44`} stroke={c} strokeWidth={3} strokeLinejoin="round" />
            <line x1={0} y1={-6} x2={0} y2={78} stroke={c} strokeWidth={2} />
          </g>
          <line x1={380} y1={80} x2={380} y2={lerp(80, 170, m)} stroke={c} strokeWidth={4} />
          <polygon points="-9,-14 0,0 9,-14" fill={c} transform={`translate(380,${lerp(80, 170, m) + 4})`} opacity={m > 0.05 ? 1 : 0} />
          {label('披上')}
        </g>
      );
    }
    // ---- über · 不可分:任务箱从离开的人手里交到新来的人手里(接管) ----
    case 'ueber-insep': {
      const m = seg(a, 0.1, 0.7);
      const leave = seg(a, 0.6, 0.95);
      return (
        <g>
          <Ground />
          <Person x={lerp(180, 90, leave)} y={GY} s={0.9} color={COLORS.inkDim} arm="side" op={1 - 0.6 * leave} />
          <Person x={360} y={GY} s={0.9} color={c} arm="sideL" />
          <g transform={`translate(${lerp(228, 312, m)},${GY - 98})`}>
            <rect x={-34} y={-24} width={68} height={48} rx={6} fill={`${c}33`} stroke={c} strokeWidth={3} />
            <T x={0} y={8} text="任务" size={20} color={COLORS.ink} />
          </g>
          {label('接管')}
        </g>
      );
    }
  }
  return null;
};

// 词形:可分 → 前缀大写(重音),不可分 → 词干大写(重音)
const Word: React.FC<{ prefix: string; face: Face; color: string; size: number; x: number; y: number; anchor?: 'start' | 'middle' }> = ({
  prefix, face, color, size, x, y, anchor = 'start',
}) => (
  <text x={x} y={y} fontSize={size} fontWeight={700} textAnchor={anchor} fill={COLORS.ink}>
    {face === 'sep' ? (
      <>
        <tspan fill={color} fontWeight={900}>{prefix.toUpperCase()}</tspan>nehmen
      </>
    ) : (
      <>
        {prefix}<tspan fill={color} fontWeight={900}>NEHM</tspan>en
      </>
    )}
  </text>
);

const Card: React.FC<{ item: DualItem; frame: number }> = ({ item, frame }) => {
  const dual = item.dual!;
  const sS = S6.start[item.narr.sep.id];
  const sE = S6.end[item.narr.sep.id];
  const iS = S6.start[item.narr.insep.id];
  const iE = S6.end[item.narr.insep.id];
  const nS = S6.start[item.narr.noun.id];
  const rS = S6.start[item.narr.note.id];
  const c = item.color;

  const introP = seg(frame, 24, 44);
  const op = introP * (frame >= sS ? 1 : 0.45);
  const frontA = seg(frame, sS + 6, sE);
  const fl = seg(frame, iS, iS + 16);
  const backA = seg(frame, iS + 16, iE);
  const face: Face = fl < 0.5 ? 'sep' : 'insep';
  const sx = Math.max(0.02, Math.abs(Math.cos(fl * Math.PI)));
  const faceColor = face === 'sep' ? c : GOLD;
  const a = face === 'sep' ? frontA : backA;
  const sepRow = seg(frame, sS + 20, sS + 36);
  const inRow = seg(frame, iS + 20, iS + 36);
  const nounP = seg(frame, nS, nS + 14);
  const noteP = seg(frame, rS, rS + 14);
  const active = frame >= sS;
  const cx = CARD_W / 2;
  const reading = face === 'sep' ? dual.sep : dual.insep;
  const side = dual.nounSide;
  const sideColor = side === 'sep' ? c : GOLD;
  const noun = item.noun!;

  const row = (y: number, f: Face, color: string, meaningZh: string, rowOp: number) => {
    const mark = nounP > 0 && side === f;
    const rare = f === 'sep' && noteP > 0;
    return (
      <g opacity={rowOp * (rare ? 1 - 0.45 * noteP : 1)}>
        {mark && <rect x={8} y={y - 4} width={CARD_W - 16} height={38} rx={10} fill={`${color}1F`} stroke={color} strokeWidth={2} opacity={nounP} />}
        <rect x={20} y={y} width={70} height={30} rx={15} fill="none" stroke={color} strokeWidth={2} />
        <T x={55} y={y + 21} text={f === 'sep' ? '可分' : '不可分'} size={f === 'sep' ? 17 : 15} color={color} />
        <Word prefix={item.prefix} face={f} color={color} size={22} x={102} y={y + 23} />
        <T x={CARD_W - 20} y={y + 23} text={meaningZh} size={21} weight={600} color={COLORS.ink} anchor="end" />
      </g>
    );
  };

  return (
    <g transform={`translate(${CARD_X},${CARD_Y}) scale(${SCALE})`} opacity={op}>
      <rect width={CARD_W} height={CARD_H} rx={14} fill={COLORS.bgDeep} stroke={active ? faceColor : c} strokeWidth={active ? 4 : 3} />
      <rect width={CARD_W} height={52} rx={14} fill={c} fillOpacity={0.28} />
      <T x={20} y={38} text={`${item.prefix}-`} size={32} color={c} anchor="start" />
      <T x={CARD_W - 20} y={36} text={face === 'sep' ? '可分' : '不可分'} size={24} color={faceColor} anchor="end" />

      {/* 翻面区:场景 + 词形 + 分词一起沿竖轴翻转 */}
      <g transform={`translate(${cx},0) scale(${sx},1) translate(${-cx},0)`}>
        <g transform="translate(20,64)">
          <rect width={SW} height={SH} rx={12} fill={COLORS.bg} stroke={faceColor} strokeWidth={3} />
          <Scene id={item.id} face={face} a={a} c={faceColor} />
        </g>
        <Word prefix={item.prefix} face={face} color={faceColor} size={34} x={cx} y={388} anchor="middle" />
        <text x={cx} y={416} fontSize={18} fontWeight={500} textAnchor="middle" fill={COLORS.inkDim}>
          {face === 'sep' ? '重音在前缀' : '重音在词干'} · 分词 <tspan fill={face === 'sep' ? COLORS.ge : COLORS.ink} fontWeight={700}>{reading.participle}</tspan>
        </text>
      </g>

      {row(436, 'sep', c, dual.sep.meaningZh, sepRow)}
      {row(478, 'insep', GOLD, dual.insep.meaningZh, inRow)}

      {/* 名词槽:标出来自哪一面 */}
      <g opacity={nounP}>
        <line x1={20} y1={526} x2={CARD_W - 20} y2={526} stroke={COLORS.inkDim} strokeOpacity={0.4} />
        <rect x={0} y={540} width={8} height={56} fill={ARTICLE_COLOR[noun.article]} />
        <text x={22} y={568} fontSize={28} fontWeight={800} fill={COLORS.ink}>
          <tspan fill={ARTICLE_COLOR[noun.article]}>{noun.article} </tspan>{noun.text.slice(0, -'nahme'.length)}n<tspan fill={COLORS.ge}>a</tspan>hme
        </text>
        <T x={22} y={592} text={noun.glossZh} size={17} weight={500} color={COLORS.inkDim} anchor="start" />
        <g>
          <rect x={CARD_W - 190} y={546} width={170} height={36} rx={18} fill="none" stroke={sideColor} strokeWidth={2} />
          <T x={CARD_W - 105} y={570} text={`来自${side === 'sep' ? '可分' : '不可分'}面`} size={18} color={sideColor} />
        </g>
      </g>

      {/* 可分读法少用 */}
      <g opacity={noteP}>
        <rect x={20} y={606} width={64} height={24} rx={12} fill="none" stroke={COLORS.inkDim} strokeDasharray="3 3" />
        <T x={52} y={623} text="少用" size={14} weight={600} color={COLORS.inkDim} />
        <T x={96} y={624} text={`可分读法 ${dual.sep.stress} 很少用`} size={17} weight={500} color={COLORS.inkDim} anchor="start" />
      </g>
    </g>
  );
};

export const DualPipeStage: React.FC = () => {
  const frame = useCurrentFrame();
  const introP = seg(frame, 0, 20);
  const keyP = seg(frame, S6.start['s6.key'], S6.start['s6.key'] + 16);
  const outAt = S6.start['s6.outro'];
  const outro = seg(frame, outAt, outAt + 18);
  const item = DUAL_ITEMS[0];
  return (
    <g>
      <text x={40} y={64} fontSize={34} fontWeight={800} fill={COLORS.ink} opacity={introP}>
        E10 · <tspan fill={COLORS.stem}>nehmen</tspan> 造词厂 · C 区
      </text>
      <text x={40} y={96} fontSize={20} fill={COLORS.inkDim} opacity={introP}>
        {DUAL_ITEMS.length} 根双面管(两可前缀):同一个前缀,翻面换意思
      </text>

      {/* 左:重音图例 */}
      <g opacity={keyP}>
        <rect x={60} y={330} width={380} height={70} rx={12} fill={`${item.color}14`} stroke={item.color} strokeWidth={2.5} />
        <T x={250} y={375} text="重音在前缀 → 可分" size={26} color={item.color} />
        <rect x={60} y={420} width={380} height={70} rx={12} fill={`${GOLD}14`} stroke={GOLD} strokeWidth={2.5} />
        <T x={250} y={465} text="重音在词干 → 不可分" size={26} color={GOLD} />
      </g>

      {DUAL_ITEMS.map((it) => (
        <Card key={it.id} item={it} frame={frame} />
      ))}

      {/* 右:收尾 */}
      <g opacity={outro}>
        <rect x={1180} y={392} width={380} height={64} rx={32} fill={COLORS.bgDeep} stroke={GOLD} strokeWidth={3} />
        <T x={1370} y={434} text="重音是翻面的开关" size={28} color={GOLD} />
      </g>
    </g>
  );
};
