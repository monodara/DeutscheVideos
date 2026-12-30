import React from 'react';
import {useCurrentFrame} from 'remotion';
import {COLORS} from '../../theme';
import {ARTICLE_COLOR, BLACK_BOXES, DUAL_ITEMS, ZIEHEN_PIPES} from '../../data/ziehen';
import {T, clamp01, lerp} from './parts';

// ============ S0 冷开场 ============
// 1 个词根 × 19 个前缀 = 19 个动词;其中 15 个有名词,4 个配不出来。
// 三排:可分离 10 / 不可分离 5 / 两可 4。局部坐标 1600×900。

const smooth = (x: number): number => {
  const t = clamp01(x);
  return t * t * (3 - 2 * t);
};
const seg = (v: number, a: number, b: number): number => smooth((v - a) / (b - a));

type Cell = {
  prefix: string;
  verb: string;
  color: string;
  noun?: {article: 'der' | 'die' | 'das'; text: string};
  row: 0 | 1 | 2;
  col: number;
};

const buildCells = (): Cell[] => {
  const cells: Cell[] = [];
  ZIEHEN_PIPES.forEach((p, i) => {
    cells.push({prefix: p.prefix, verb: p.verb, color: p.color, noun: p.noun, row: 0, col: i});
  });
  BLACK_BOXES.forEach((b, i) => {
    cells.push({prefix: b.prefix, verb: b.verb, color: COLORS.prefix.blackGold, noun: b.noun, row: 1, col: i});
  });
  DUAL_ITEMS.forEach((d, i) => {
    cells.push({
      prefix: d.prefix, verb: `${d.prefix}ziehen`, color: COLORS.prefix[d.id], noun: d.noun, row: 2, col: i,
    });
  });
  return cells;
};
const CELLS = buildCells();

const ROW_Y = [215, 415, 615];
const ROW_LABEL = [
  `可分离 · ${ZIEHEN_PIPES.length}`,
  `不可分离 · ${BLACK_BOXES.length}`,
  `两可 · ${DUAL_ITEMS.length}`,
];
const X0 = 30;
const PITCH = 154;
const W = 144;
const H = 130;

const CELL_START = 60;
const CELL_STEP = 8;
const WARN = '#FF6B5E';
const WARN_FRAME = 355;

export const OpeningStage: React.FC = () => {
  const frame = useCurrentFrame();

  // 标题 ziehen:先在中央放大,再收到左上角
  const mv = seg(frame, 40, 75);
  const titleOp = seg(frame, 0, 18);
  const tx = lerp(800, 190, mv);
  const ty = lerp(470, 112, mv);
  const ts = lerp(170, 76, mv);

  const verbCount = CELLS.filter((_, k) => frame >= CELL_START + k * CELL_STEP + 6).length;
  const nounCount = CELLS.filter((c, k) => c.noun && frame >= CELL_START + k * CELL_STEP + 20).length;
  const emptyCount = CELLS.filter((c) => !c.noun).length;
  const warnP = seg(frame, WARN_FRAME, WARN_FRAME + 20);

  return (
    <g>
      <T x={tx} y={ty} text="ziehen" size={ts} color={COLORS.stem} weight={800} op={titleOp} />
      <T x={400} y={108} text={`× ${CELLS.length} 个前缀`} size={34} color={COLORS.inkDim} anchor="start" op={seg(frame, 62, 80)} />

      {ROW_LABEL.map((label, r) => (
        <T key={label} x={X0} y={ROW_Y[r] - 14} text={label} size={18} color={COLORS.inkDim} anchor="start"
          weight={600} op={seg(frame, CELL_START + (r === 0 ? 0 : r === 1 ? 10 : 15) * CELL_STEP - 10, CELL_START + (r === 0 ? 0 : r === 1 ? 10 : 15) * CELL_STEP + 6)} />
      ))}

      {CELLS.map((c, k) => {
        const t0 = CELL_START + k * CELL_STEP;
        const vp = seg(frame, t0, t0 + 12);
        const np = seg(frame, t0 + 14, t0 + 26);
        if (vp <= 0) return null;
        const x = X0 + c.col * PITCH;
        const y = ROW_Y[c.row];
        const empty = !c.noun;
        const warn = empty ? warnP : 0;
        const stroke = warn > 0 ? WARN : c.color;
        return (
          <g key={c.verb} opacity={vp} transform={`translate(0,${(1 - vp) * 14})`}>
            <rect x={x} y={y} width={W} height={H} rx={10} fill={COLORS.bgDeep} stroke={stroke} strokeWidth={warn > 0 ? 3 : 2} />
            <rect x={x} y={y} width={W} height={34} rx={10} fill={`${c.color}26`} />
            <T x={x + W / 2} y={y + 25} text={`${c.prefix}-`} size={22} color={c.color} />
            <T x={x + W / 2} y={y + 70} text={c.verb} size={20} color={COLORS.ink} />
            {c.noun ? (
              <text x={x + W / 2} y={y + 109} fontSize={17} fontWeight={700} textAnchor="middle" opacity={np}>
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
      <g opacity={seg(frame, 70, 90)}>
        <T x={1090} y={540} text={String(verbCount)} size={130} color={COLORS.stem} weight={800} />
        <T x={1090} y={590} text="个动词" size={30} color={COLORS.inkDim} />
        <T x={1380} y={540} text={String(nounCount)} size={130} color={COLORS.ink} weight={800} />
        <T x={1380} y={590} text="个名词" size={30} color={COLORS.inkDim} />
        <T x={1235} y={400} text={`1 × ${CELLS.length} 个前缀 =`} size={34} color={COLORS.inkDim} op={0.9} />
      </g>
      <T x={1235} y={660} text={`其中 ${emptyCount} 个配不出名词`} size={30} color={WARN} op={warnP} />
    </g>
  );
};
