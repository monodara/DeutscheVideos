import React from 'react';
import {useCurrentFrame} from 'remotion';
import {COLORS} from '../../theme';
import {ARTICLE_COLOR, DUAL_ITEMS, S6_INTRO, S6_OUTRO, type DualItem} from '../../data/ziehen';
import {DualScene, type Face} from './DualScene';
import {T, clamp01} from './parts';

// ============ C 区 · 4 根双面管(两可前缀) ============
// 每张卡:先演可分(重音在前缀),沿竖轴翻面,再演不可分(重音在词干)。
// 局部坐标 1600×900。

const GOLD = COLORS.prefix.blackGold;
const CARD_W = 350;
const CARD_H = 560;
const CARD_Y = 150;
const GAP = 30;
const X0 = Math.round((1600 - (DUAL_ITEMS.length * CARD_W + (DUAL_ITEMS.length - 1) * GAP)) / 2);
const SCENE_SCALE = 0.58;

const smooth = (x: number): number => {
  const t = clamp01(x);
  return t * t * (3 - 2 * t);
};
const seg = (v: number, a: number, b: number): number => smooth((v - a) / (b - a));

const SLOT_STARTS: number[] = [];
{
  let t = S6_INTRO;
  for (const it of DUAL_ITEMS) {
    SLOT_STARTS.push(t);
    t += it.slot;
  }
}
export const S6_DURATION = SLOT_STARTS[SLOT_STARTS.length - 1] + DUAL_ITEMS[DUAL_ITEMS.length - 1].slot + S6_OUTRO;

const prefixColor = (id: DualItem['id']): string => COLORS.prefix[id];

// 词形:可分 → 前缀大写(重音),不可分 → 词干大写(重音)
const Word: React.FC<{prefix: string; face: Face; color: string; size: number; x: number; y: number; anchor?: 'start' | 'middle'}> = ({
  prefix, face, color, size, x, y, anchor = 'start',
}) => (
  <text x={x} y={y} fontSize={size} fontWeight={700} textAnchor={anchor} fill={COLORS.ink}>
    {face === 'sep' ? (
      <>
        <tspan fill={color} fontWeight={900}>{prefix.toUpperCase()}</tspan>ziehen
      </>
    ) : (
      <>
        {prefix}<tspan fill={color} fontWeight={900}>ZIEH</tspan>en
      </>
    )}
  </text>
);

const Card: React.FC<{item: DualItem; i: number; frame: number}> = ({item, i, frame}) => {
  const x0 = X0 + i * (CARD_W + GAP);
  const start = SLOT_STARTS[i];
  const p = (frame - start) / item.slot;
  const introP = seg(frame, 24 + i * 14, 44 + i * 14);
  const started = frame >= start;
  const op = introP * (started ? 1 : 0.45);
  const c = prefixColor(item.id);
  const B = item.beats;

  const frontA = seg(p, B.front[0], B.front[1]);
  const backA = seg(p, B.back[0], B.back[1]);
  const fl = seg(p, B.flip[0], B.flip[1]);
  const face: Face = fl < 0.5 ? 'sep' : 'insep';
  const sx = Math.max(0.02, Math.abs(Math.cos(fl * Math.PI)));
  const faceColor = face === 'sep' ? c : GOLD;
  const a = face === 'sep' ? frontA : backA;
  const nounP = seg(p, B.noun, B.noun + 0.08);
  const sepRow = seg(p, B.front[0] + (B.front[1] - B.front[0]) * 0.5, B.front[1]);
  const inRow = seg(p, B.back[0] + (B.back[1] - B.back[0]) * 0.5, B.back[1]);
  const cx = CARD_W / 2;
  const active = p >= 0 && p < 1;

  return (
    <g transform={`translate(${x0},${CARD_Y})`} opacity={op}>
      <rect width={CARD_W} height={CARD_H} rx={14} fill={COLORS.bgDeep} stroke={active ? faceColor : c} strokeWidth={active ? 4 : 3} />
      <rect width={CARD_W} height={52} rx={14} fill={c} fillOpacity={0.28} />
      <T x={20} y={38} text={`${item.prefix}-`} size={32} color={c} anchor="start" />
      <T x={CARD_W - 20} y={36} text={face === 'sep' ? '可分' : '不可分'} size={24} color={faceColor} anchor="end" />

      {/* 翻面区:场景 + 词形条一起沿竖轴翻转 */}
      <g transform={`translate(${cx},0) scale(${sx},1) translate(${-cx},0)`}>
        <g transform={`translate(12,64) scale(${SCENE_SCALE})`}>
          <rect width={560} height={436} rx={12} fill={COLORS.bg} stroke={faceColor} strokeWidth={5} />
          <DualScene id={item.id} face={face} a={a} color={faceColor} />
        </g>
        <Word prefix={item.prefix} face={face} color={faceColor} size={28} x={cx} y={344} anchor="middle" />
        <T x={cx} y={372} text={face === 'sep' ? '重音在前缀' : '重音在词干'} size={16} weight={500} color={COLORS.inkDim} />
      </g>

      {/* 两种读法的结果 */}
      <g>
        <g opacity={sepRow}>
          <rect x={14} y={392} width={58} height={28} rx={14} fill="none" stroke={c} strokeWidth={2} />
          <T x={43} y={412} text="可分" size={16} color={c} />
          <Word prefix={item.prefix} face="sep" color={c} size={19} x={84} y={413} />
          <T x={CARD_W - 14} y={413} text={item.sep.meaningZh} size={19} weight={600} color={item.sep.rare ? COLORS.ge : COLORS.ink} anchor="end" />
        </g>
        <g opacity={inRow}>
          <rect x={14} y={432} width={58} height={28} rx={14} fill="none" stroke={GOLD} strokeWidth={2} />
          <T x={43} y={452} text="不可分" size={14} color={GOLD} />
          <Word prefix={item.prefix} face="insep" color={GOLD} size={19} x={84} y={453} />
          <T x={CARD_W - 14} y={453} text={item.insep.meaningZh} size={19} weight={600} color={COLORS.ink} anchor="end" />
        </g>
      </g>

      {/* 名词槽 */}
      <g opacity={nounP}>
        <line x1={14} y1={474} x2={CARD_W - 14} y2={474} stroke={COLORS.inkDim} strokeOpacity={0.4} />
        {item.noun ? (
          <g>
            <rect x={0} y={486} width={8} height={56} fill={ARTICLE_COLOR[item.noun.article]} />
            <text x={22} y={514} fontSize={26} fontWeight={800} fill={COLORS.ink}>
              <tspan fill={ARTICLE_COLOR[item.noun.article]}>{item.noun.article} </tspan>{item.noun.text}
            </text>
            <T x={22} y={538} text={item.noun.glossZh} size={14} weight={400} color={COLORS.inkDim} anchor="start" />
          </g>
        ) : (
          <g>
            <T x={cx} y={516} text="—" size={36} color={COLORS.inkDim} />
            <T x={cx} y={540} text="没有常用名词" size={16} weight={500} color={COLORS.inkDim} />
          </g>
        )}
      </g>
    </g>
  );
};

export const DualPipeStage: React.FC = () => {
  const frame = useCurrentFrame();
  const introP = seg(frame, 0, 20);
  const outroStart = S6_DURATION - S6_OUTRO;
  const outro = seg(frame, outroStart, outroStart + 20);
  return (
    <g>
      <text x={40} y={64} fontSize={34} fontWeight={800} fill={COLORS.ink} opacity={introP}>
        E05 · <tspan fill={COLORS.stem}>ziehen</tspan> 造词厂 · C 区
      </text>
      <text x={40} y={96} fontSize={20} fill={COLORS.inkDim} opacity={introP}>
        {DUAL_ITEMS.length} 根双面管(两可前缀):同一个前缀,翻面换意思
      </text>
      {DUAL_ITEMS.map((it, i) => (
        <Card key={it.id} item={it} i={i} frame={frame} />
      ))}
      <g opacity={outro}>
        <rect x={430} y={742} width={740} height={64} rx={32} fill={COLORS.bgDeep} stroke={GOLD} strokeWidth={3} />
        <T x={800} y={784} text="重音是翻面的开关" size={32} color={GOLD} />
      </g>
    </g>
  );
};
