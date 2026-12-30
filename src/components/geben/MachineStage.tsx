import React from 'react';
import {useCurrentFrame} from 'remotion';
import {COLORS} from '../../theme';
import {ARTICLE_COLOR, S1, S1_DEMO, driftPair} from '../../data/geben';
import {Arrow, T, clamp01, lerp} from './parts';

// ============ S1 造词机 ============
// 词干 geben 进入机器 1,前缀 auf- 从顶部落入 → 吐出 aufgeben;
// 再进入机器 2,词干名词 → Gabe 落入 → 吐出 die Aufgabe,标出意思漂移;s1.theme 时出现与上集的对比。
// 节拍全部取自旁白开始帧(S1.start),局部坐标 1600×900。

const smooth = (x: number): number => {
  const t = clamp01(x);
  return t * t * (3 - 2 * t);
};
const seg = (v: number, a: number, b: number): number => smooth((v - a) / (b - a));

const CY = 420; // 流水线中心线
const M1 = {x: 300, y: 300, w: 240, h: 240};
const M2 = {x: 930, y: 340, w: 170, h: 160};
const DRIFT = '#D9B452';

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
  const demo = S1_DEMO;
  const noun = demo.noun!;
  const pc = demo.color;
  const st = S1.start['s1.stem'];
  const p = S1.start['s1.prefix'];
  const v = S1.start['s1.verb'];
  const n = S1.start['s1.noun'];
  const r = S1.start['s1.result'];
  const d = S1.start['s1.drift'];
  const th = S1.start['s1.theme'];
  const pair = driftPair(noun);

  const m1op = seg(frame, 0, 20);
  const m2op = seg(frame, n - 12, n + 8);

  // 词干:出现在左侧 → 滑进机器 1 并留在里面
  const stemOp = seg(frame, st, st + 14);
  const stemX = lerp(120, M1.x + M1.w / 2, seg(frame, st + 10, st + 40));

  // 前缀:从顶部落入机器 1
  const preY = lerp(130, M1.y + 60, seg(frame, p + 8, p + 40));
  const preOp = frame < p + 40 ? seg(frame, p, p + 12) : 1 - seg(frame, p + 40, p + 52);
  const flash1 = frame >= p + 40 && frame < p + 65 ? 1 - seg(frame, p + 40, p + 65) : 0;

  // 动词牌
  const verbP = seg(frame, v, v + 28);

  // 词尾:从顶部落入机器 2
  const sufY = lerp(150, M2.y + 40, seg(frame, n + 12, n + 46));
  const sufOp = frame < n + 46 ? seg(frame, n + 4, n + 16) : 1 - seg(frame, n + 46, n + 58);
  const flash2 = frame >= n + 46 && frame < n + 71 ? 1 - seg(frame, n + 46, n + 71) : 0;

  // 名词牌 + 漂移标注
  const nounP = seg(frame, r, r + 25);
  const driftP = seg(frame, d, d + 20);
  const nc = ARTICLE_COLOR[noun.article];
  const prefixPart = demo.verb.slice(0, demo.prefix.length);
  const stemPart = demo.verb.slice(demo.prefix.length);

  return (
    <g>
      <text x={40} y={64} fontSize={34} fontWeight={800} fill={COLORS.ink} opacity={seg(frame, 0, 15)}>
        E07 · <tspan fill={COLORS.stem}>geben</tspan> 造词厂 · 造词机
      </text>

      {/* 机器 1 */}
      <g opacity={m1op}>
        <rect x={M1.x} y={M1.y} width={M1.w} height={M1.h} rx={18} fill={COLORS.bgDeep}
          stroke={flash1 > 0 ? pc : COLORS.stem} strokeWidth={3 + 4 * flash1} />
        <T x={M1.x + M1.w / 2} y={M1.y + M1.h + 40} text="造词机" size={24} color={COLORS.inkDim} />
        <rect x={M1.x + M1.w / 2 - 50} y={M1.y - 8} width={100} height={16} rx={4} fill={COLORS.bg} stroke={COLORS.inkDim} strokeDasharray="5 4" />
      </g>

      {/* 词干芯片 */}
      <Chip cx={stemX} cy={CY} w={150} text="geben" color={COLORS.stem} op={stemOp} />

      {/* 前缀芯片 */}
      {preOp > 0 && <Chip cx={M1.x + M1.w / 2} cy={preY} w={100} text={`${demo.prefix}-`} color={pc} op={preOp} />}

      {/* 机器 1 → 动词 */}
      <Arrow x1={540} y1={CY} x2={600} y2={CY} p={seg(frame, v - 12, v + 4)} color={COLORS.ink} w={4} />
      <g opacity={verbP} transform={`translate(${(1 - verbP) * -24},0)`}>
        <rect x={610} y={CY - 38} width={230} height={76} rx={12} fill={COLORS.bgDeep} stroke={pc} strokeWidth={3} />
        <text x={725} y={CY + 11} fontSize={34} fontWeight={800} textAnchor="middle">
          <tspan fill={pc}>{prefixPart}</tspan><tspan fill={COLORS.stem}>{stemPart}</tspan>
        </text>
      </g>

      {/* 动词 → 机器 2 */}
      <Arrow x1={845} y1={CY} x2={925} y2={CY} p={seg(frame, n - 4, n + 14)} color={COLORS.ink} w={4} />
      <g opacity={m2op}>
        <rect x={M2.x} y={M2.y} width={M2.w} height={M2.h} rx={16} fill={COLORS.bgDeep}
          stroke={flash2 > 0 ? COLORS.suffix : COLORS.ink} strokeWidth={3 + 4 * flash2} />
        <T x={M2.x + M2.w / 2} y={M2.y + M2.h + 40} text="名词化" size={24} color={COLORS.inkDim} />
        <rect x={M2.x + M2.w / 2 - 40} y={M2.y - 8} width={80} height={16} rx={4} fill={COLORS.bg} stroke={COLORS.inkDim} strokeDasharray="5 4" />
      </g>
      {sufOp > 0 && <Chip cx={M2.x + M2.w / 2} cy={sufY} w={150} text="→ Gabe" color={COLORS.suffix} op={sufOp} />}

      {/* 机器 2 → 名词 */}
      <Arrow x1={1105} y1={CY} x2={1175} y2={CY} p={seg(frame, r - 12, r + 4)} color={COLORS.ink} w={4} />
      <g opacity={nounP} transform={`translate(${(1 - nounP) * -24},0)`}>
        <rect x={1185} y={CY - 38} width={320} height={76} rx={12} fill={COLORS.bgDeep} stroke={nc} strokeWidth={3} />
        <rect x={1185} y={CY - 38} width={12} height={76} rx={4} fill={nc} />
        <text x={1350} y={CY + 11} fontSize={34} fontWeight={800} textAnchor="middle">
          <tspan fill={nc}>{noun.article} </tspan>
          <tspan fill={COLORS.ink}>{noun.text}</tspan>
        </text>
        <T x={1350} y={CY + 76} text={noun.glossZh} size={28} color={COLORS.inkDim} />
      </g>

      {/* 意思漂移:放弃 → 任务 */}
      <g opacity={driftP}>
        <rect x={1215} y={CY + 104} width={270} height={44} rx={22} fill={`${DRIFT}22`} stroke={DRIFT} strokeWidth={2} />
        <T x={1350} y={CY + 134} text={pair ? `${pair[0]} → ${pair[1]}` : ''} size={24} color={DRIFT} />
      </g>

      {/* 与上集对比:der Stand → die Gabe */}
      <g opacity={seg(frame, th, th + 18)}>
        <rect x={470} y={150} width={660} height={80} rx={40} fill={COLORS.bgDeep} stroke={COLORS.inkDim} strokeWidth={2} />
        <text x={800} y={202} fontSize={32} fontWeight={800} textAnchor="middle" fill={COLORS.inkDim}>
          上集 <tspan fill={ARTICLE_COLOR.der}>der</tspan><tspan fill={COLORS.ink}> Stand</tspan>
          <tspan dx={16}>→</tspan><tspan dx={16}>本集 </tspan>
          <tspan fill={ARTICLE_COLOR.die}>die</tspan><tspan fill={COLORS.ink}> Gabe</tspan>
        </text>
      </g>

      {/* 说明小字 */}
      <T x={M1.x + M1.w / 2} y={690} text="前缀:决定方向和意思" size={26} color={pc} op={seg(frame, p + 14, p + 30)} />
      <T x={M2.x + M2.w / 2} y={690} text="词干名词 Gabe:阴性 die" size={26} color={COLORS.suffix} op={seg(frame, n + 18, n + 34)} />
    </g>
  );
};
