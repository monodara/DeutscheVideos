import React from 'react';
import {useCurrentFrame} from 'remotion';
import {COLORS} from '../../theme';
import {ARTICLE_COLOR} from '../../data/ziehen';
import {Arrow, T, clamp01, lerp} from './parts';

// ============ S1 造词机 ============
// 词干 ziehen 进入机器 1,前缀 ab- 从顶部落入 → 吐出 abziehen;
// 再进入机器 2,词尾 -t 落入 → 吐出 die Abfahrt。局部坐标 1600×900。

const smooth = (x: number): number => {
  const t = clamp01(x);
  return t * t * (3 - 2 * t);
};
const seg = (v: number, a: number, b: number): number => smooth((v - a) / (b - a));

const CY = 420; // 流水线中心线
const M1 = {x: 300, y: 300, w: 240, h: 240};
const M2 = {x: 930, y: 340, w: 170, h: 160};

const Chip: React.FC<{cx: number; cy: number; w: number; text: string; color: string; op?: number; size?: number}> = ({
  cx, cy, w, text, color, op = 1, size = 30,
}) => (
  <g opacity={op}>
    <rect x={cx - w / 2} y={cy - 26} width={w} height={52} rx={12} fill={`${color}26`} stroke={color} strokeWidth={3} />
    <T x={cx} y={cy + size * 0.35} text={text} size={size} color={color} />
  </g>
);

export const MachineStage: React.FC = () => {
  const frame = useCurrentFrame();
  const ab = COLORS.prefix.an;

  const m1op = seg(frame, 0, 20);
  const m2op = seg(frame, 240, 260);

  // 词干:出现在左侧 → 滑进机器 1 并留在里面
  const stemIn = seg(frame, 54, 100);
  const stemX = lerp(120, M1.x + M1.w / 2, stemIn);
  const stemOp = seg(frame, 24, 40);

  // 前缀:从顶部落入机器 1
  const preDrop = seg(frame, 135, 180);
  const preY = lerp(130, M1.y + 60, preDrop);
  const preOp = frame < 195 ? seg(frame, 120, 135) : 1 - seg(frame, 180, 195);
  const flash1 = frame >= 180 && frame < 205 ? 1 - seg(frame, 180, 205) : 0;

  // 动词牌
  const verbP = seg(frame, 205, 235);
  // 词尾:从顶部落入机器 2
  const sufDrop = seg(frame, 275, 310);
  const sufY = lerp(150, M2.y + 40, sufDrop);
  const sufOp = frame < 322 ? seg(frame, 260, 275) : 1 - seg(frame, 310, 322);
  const flash2 = frame >= 310 && frame < 335 ? 1 - seg(frame, 310, 335) : 0;
  // 名词牌
  const nounP = seg(frame, 325, 350);

  return (
    <g>
      <text x={40} y={64} fontSize={34} fontWeight={800} fill={COLORS.ink} opacity={seg(frame, 0, 15)}>
        E05 · <tspan fill={COLORS.stem}>ziehen</tspan> 造词厂 · 造词机
      </text>

      {/* 机器 1 */}
      <g opacity={m1op}>
        <rect x={M1.x} y={M1.y} width={M1.w} height={M1.h} rx={18} fill={COLORS.bgDeep}
          stroke={flash1 > 0 ? ab : COLORS.stem} strokeWidth={3 + 4 * flash1} />
        <T x={M1.x + M1.w / 2} y={M1.y + M1.h + 40} text="造词机" size={24} color={COLORS.inkDim} />
        {/* 顶部前缀槽 */}
        <rect x={M1.x + M1.w / 2 - 50} y={M1.y - 8} width={100} height={16} rx={4} fill={COLORS.bg} stroke={COLORS.inkDim} strokeDasharray="5 4" />
      </g>

      {/* 词干芯片 */}
      <Chip cx={stemX} cy={CY} w={150} text="ziehen" color={COLORS.stem} op={stemOp} />

      {/* 前缀芯片 */}
      {preOp > 0 && <Chip cx={M1.x + M1.w / 2} cy={preY} w={100} text="an-" color={ab} op={preOp} />}

      {/* 机器 1 → 动词 */}
      <Arrow x1={540} y1={CY} x2={600} y2={CY} p={seg(frame, 190, 210)} color={COLORS.ink} w={4} />
      <g opacity={verbP} transform={`translate(${(1 - verbP) * -24},0)`}>
        <rect x={610} y={CY - 38} width={230} height={76} rx={12} fill={COLORS.bgDeep} stroke={ab} strokeWidth={3} />
        <text x={725} y={CY + 11} fontSize={34} fontWeight={800} textAnchor="middle">
          <tspan fill={ab}>an</tspan><tspan fill={COLORS.stem}>ziehen</tspan>
        </text>
      </g>

      {/* 动词 → 机器 2 */}
      <Arrow x1={845} y1={CY} x2={925} y2={CY} p={seg(frame, 250, 268)} color={COLORS.ink} w={4} />
      <g opacity={m2op}>
        <rect x={M2.x} y={M2.y} width={M2.w} height={M2.h} rx={16} fill={COLORS.bgDeep}
          stroke={flash2 > 0 ? COLORS.suffix : COLORS.ink} strokeWidth={3 + 4 * flash2} />
        <T x={M2.x + M2.w / 2} y={M2.y + M2.h + 40} text="名词化" size={24} color={COLORS.inkDim} />
        <rect x={M2.x + M2.w / 2 - 40} y={M2.y - 8} width={80} height={16} rx={4} fill={COLORS.bg} stroke={COLORS.inkDim} strokeDasharray="5 4" />
      </g>
      {sufOp > 0 && <Chip cx={M2.x + M2.w / 2} cy={sufY} w={130} text="→ Zug" color={COLORS.suffix} op={sufOp} />}

      {/* 机器 2 → 名词 */}
      <Arrow x1={1105} y1={CY} x2={1175} y2={CY} p={seg(frame, 315, 332)} color={COLORS.ink} w={4} />
      <g opacity={nounP} transform={`translate(${(1 - nounP) * -24},0)`}>
        <rect x={1185} y={CY - 38} width={320} height={76} rx={12} fill={COLORS.bgDeep} stroke={ARTICLE_COLOR.der} strokeWidth={3} />
        <rect x={1185} y={CY - 38} width={12} height={76} rx={4} fill={ARTICLE_COLOR.der} />
        <text x={1350} y={CY + 11} fontSize={34} fontWeight={800} textAnchor="middle">
          <tspan fill={ARTICLE_COLOR.der}>der </tspan>
          <tspan fill={COLORS.ink}>Anzug</tspan>
        </text>
      </g>

      {/* 说明小字 */}
      <T x={M1.x + M1.w / 2} y={690} text="前缀:决定方向和意思" size={26} color={ab} op={seg(frame, 140, 160)} />
      <T x={M2.x + M2.w / 2} y={690} text="词干名词 Zug:一律是 der" size={26} color={COLORS.suffix} op={seg(frame, 285, 305)} />
    </g>
  );
};
