import React from 'react';
import {useCurrentFrame} from 'remotion';
import {COLORS} from '../../theme';
import {ARTICLE_COLOR, PREFIX_COUNT, S0, STEHEN_PREFIXES, prefixesIn, type Zone} from '../../data/stehen';
import {T, clamp01, lerp} from './parts';

// ============ S0 冷开场 ============
// 1 个词干 × N 个前缀 = N 个动词;多数配得出名词,少数是空位。数字全部从数据统计。
// 三排:可分离 / 不可分离 / 两可。局部坐标 1600×900。
// 节拍跟旁白走:格子从 s0.prefix 开始出现,空位在 s0.gaps 亮红。

const smooth = (x: number): number => {
  const t = clamp01(x);
  return t * t * (3 - 2 * t);
};
const seg = (v: number, a: number, b: number): number => smooth((v - a) / (b - a));

const ZONES: Zone[] = ['A', 'B', 'C'];
const ZONE_NAME: Record<Zone, string> = {A: '可分离', B: '不可分离', C: '两可'};

// 按讲解顺序排进三排,col 为该排内的序号
const CELLS = STEHEN_PREFIXES.map((p) => {
  const row = ZONES.indexOf(p.zone);
  const col = prefixesIn(p.zone).indexOf(p);
  return {...p, row, col};
});
const ROW_FIRST = ZONES.map((z) => CELLS.findIndex((c) => c.zone === z));

const ROW_Y = [215, 415, 615];
const X0 = 30;
const PITCH = 154;
const W = 144;
const H = 130;

const CELL_STEP = 8;
const WARN = '#FF6B5E';

export const OpeningStage: React.FC = () => {
  const frame = useCurrentFrame();
  const cellStart = S0.start['s0.prefix'] + 6;
  const warnFrame = S0.start['s0.gaps'];

  // 标题 stehen:先在中央放大,再收到左上角
  const mv = seg(frame, 40, 75);
  const titleOp = seg(frame, 0, 18);
  const tx = lerp(800, 190, mv);
  const ty = lerp(470, 112, mv);
  const ts = lerp(170, 76, mv);

  const verbCount = CELLS.filter((_, k) => frame >= cellStart + k * CELL_STEP + 6).length;
  const nounCount = CELLS.filter((c, k) => c.noun && frame >= cellStart + k * CELL_STEP + 20).length;
  const emptyCount = CELLS.filter((c) => !c.noun).length;
  const warnP = seg(frame, warnFrame, warnFrame + 20);

  return (
    <g>
      <T x={tx} y={ty} text="stehen" size={ts} color={COLORS.stem} weight={800} op={titleOp} />
      <T x={400} y={108} text={`× ${PREFIX_COUNT} 个前缀`} size={34} color={COLORS.inkDim} anchor="start" op={seg(frame, 62, 80)} />

      {ZONES.map((z, r) => {
        const t0 = cellStart + ROW_FIRST[r] * CELL_STEP;
        return (
          <T key={z} x={X0} y={ROW_Y[r] - 14} text={`${ZONE_NAME[z]} · ${prefixesIn(z).length}`} size={18}
            color={COLORS.inkDim} anchor="start" weight={600} op={seg(frame, t0 - 10, t0 + 6)} />
        );
      })}

      {CELLS.map((c, k) => {
        const t0 = cellStart + k * CELL_STEP;
        const vp = seg(frame, t0, t0 + 12);
        const np = seg(frame, t0 + 14, t0 + 26);
        if (vp <= 0) return null;
        const x = X0 + c.col * PITCH;
        const y = ROW_Y[c.row];
        const warn = c.noun ? 0 : warnP;
        const stroke = warn > 0 ? WARN : c.color;
        return (
          <g key={c.id} opacity={vp} transform={`translate(0,${(1 - vp) * 14})`}>
            <rect x={x} y={y} width={W} height={H} rx={10} fill={COLORS.bgDeep} stroke={stroke} strokeWidth={warn > 0 ? 3 : 2} />
            <rect x={x} y={y} width={W} height={34} rx={10} fill={`${c.color}26`} />
            <T x={x + W / 2} y={y + 25} text={`${c.prefix}-`} size={22} color={c.color} />
            <T x={x + W / 2} y={y + 70} text={c.verb} size={20} color={COLORS.ink} />
            {c.noun ? (
              <text x={x + W / 2} y={y + 109} fontSize={16} fontWeight={700} textAnchor="middle" opacity={np}>
                <tspan fill={ARTICLE_COLOR[c.noun.article]}>{c.noun.article} </tspan>
                <tspan fill={COLORS.ink}>{c.noun.text}</tspan>
              </text>
            ) : (
              <g opacity={np}>
                <rect x={x + 10} y={y + 88} width={W - 20} height={30} rx={6} fill="none"
                  stroke={warn > 0 ? WARN : COLORS.inkDim} strokeDasharray="5 4" strokeWidth={1.6} />
                <T x={x + W / 2} y={y + 109} text="—" size={18} color={warn > 0 ? WARN : COLORS.inkDim} />
              </g>
            )}
          </g>
        );
      })}

      {/* 右侧计数 */}
      <g opacity={seg(frame, cellStart + 10, cellStart + 30)}>
        <T x={1090} y={540} text={String(verbCount)} size={130} color={COLORS.stem} weight={800} />
        <T x={1090} y={590} text="个动词" size={30} color={COLORS.inkDim} />
        <T x={1380} y={540} text={String(nounCount)} size={130} color={COLORS.ink} weight={800} />
        <T x={1380} y={590} text="个名词" size={30} color={COLORS.inkDim} />
        <T x={1235} y={400} text={`1 × ${PREFIX_COUNT} 个前缀 =`} size={34} color={COLORS.inkDim} op={0.9} />
      </g>
      <T x={1235} y={660} text={`其中 ${emptyCount} 个配不出名词`} size={30} color={WARN} op={warnP} />
    </g>
  );
};
