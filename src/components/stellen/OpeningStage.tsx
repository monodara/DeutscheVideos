import React from 'react';
import { useCurrentFrame } from 'remotion';
import { COLORS } from '../../theme';
import { ALL_DIE, ARTICLE_COLOR, ARTICLE_COUNTS, GAP_COUNT, NOUN_COUNT, PREFIX_COUNT, S0, STELLEN_PREFIXES, ZONE_NAME, prefixesIn, type Zone } from '../../data/stellen';
import { Person, T, clamp01, lerp } from './parts';

// ============ S0 冷开场 ============
// 第一段接上集预告:stehen 人自己站着(s0.prev)→ stellen 把板子立起来(s0.verb)。
// 第二段(s0.prefix 起):1 个词干 × N 个前缀 = N 个动词,N 个名词;s0.gaps 时"零空位"亮绿,s0.die 时全部 die 闪一下。
// 三排:可分离 / 不可分离 / 两可 + 冷门。局部坐标 1600×900。

const smooth = (x: number): number => {
  const t = clamp01(x);
  return t * t * (3 - 2 * t);
};
const seg = (v: number, a: number, b: number): number => smooth((v - a) / (b - a));

// 排:A 一排,B 一排,C 与冷门共用第三排(冷门往右隔开半格)
const ROW_OF: Record<Zone, number> = { A: 0, B: 1, C: 2, K: 2 };
const colOf = (z: Zone, i: number): number => (z === 'K' ? prefixesIn('C').length + 0.6 + i : i);
const CELLS = STELLEN_PREFIXES.map((p) => ({ ...p, row: ROW_OF[p.zone], col: colOf(p.zone, prefixesIn(p.zone).indexOf(p)) }));
const ZONE_LIST: Zone[] = ['A', 'B', 'C', 'K'];
const zoneFirst = (z: Zone) => CELLS.findIndex((c) => c.zone === z);

const ROW_Y = [200, 390, 580];
const X0 = 30;
const PITCH = 140;
const W = 132;
const H = 128;

const CELL_STEP = 7;
const OK = COLORS.suffix;
const WARN = '#FF6B5E';

export const OpeningStage: React.FC = () => {
  const frame = useCurrentFrame();
  const prevAt = S0.start['s0.prev'];
  const verbAt = S0.start['s0.verb'];
  const gridAt = S0.start['s0.prefix'];
  const cellStart = gridAt + 14;
  const gapsAt = S0.start['s0.gaps'];
  const dieAt = S0.start['s0.die'];

  // ---- 第一段:stehen → stellen ----
  const introOut = 1 - seg(frame, gridAt - 4, gridAt + 14);
  const leftP = seg(frame, prevAt, prevAt + 18);
  const rightP = seg(frame, verbAt, verbAt + 18);
  const lift = seg(frame, verbAt + 10, verbAt + 40); // 板子从躺着到立起来

  // ---- 标题:第二段收到左上角 ----
  const titleOp = seg(frame, gridAt, gridAt + 16);

  const verbCount = CELLS.filter((_, k) => frame >= cellStart + k * CELL_STEP + 6).length;
  const nounCount = CELLS.filter((c, k) => c.noun && frame >= cellStart + k * CELL_STEP + 20).length;
  const gapsP = seg(frame, gapsAt, gapsAt + 20);
  const dieP = seg(frame, dieAt, dieAt + 18);
  const pulse = dieP > 0 ? 0.5 + 0.5 * Math.sin((frame - dieAt) / 4) : 0;
  const DIE = ARTICLE_COLOR.die;

  return (
    <g>
      {/* 第一段 */}
      <g opacity={introOut}>
        <g opacity={leftP} transform={`translate(0,${(1 - leftP) * 16})`}>
          <rect x={250} y={230} width={480} height={400} rx={18} fill={COLORS.bgDeep} stroke={COLORS.inkDim} strokeWidth={2.5} />
          <T x={490} y={300} text="stehen" size={52} color={COLORS.ink} />
          <Person x={490} y={540} s={1.4} color={COLORS.inkDim} />
          <line x1={320} y1={542} x2={660} y2={542} stroke={COLORS.inkDim} strokeOpacity={0.6} strokeWidth={3} />
          <T x={490} y={596} text="人自己站着" size={30} weight={600} color={COLORS.inkDim} />
        </g>
        <g opacity={rightP}>
          <line x1={760} y1={430} x2={830} y2={430} stroke={COLORS.ink} strokeWidth={5} />
          <polygon points="-22,-16 0,0 -22,16" fill={COLORS.ink} transform="translate(850,430)" />
        </g>
        <g opacity={rightP} transform={`translate(0,${(1 - rightP) * 16})`}>
          <rect x={870} y={230} width={480} height={400} rx={18} fill={COLORS.bgDeep} stroke={COLORS.stem} strokeWidth={3} />
          <T x={1110} y={300} text="stellen" size={52} color={COLORS.stem} />
          <Person x={1030} y={540} s={1.4} color={COLORS.stem} arm="side" />
          {/* 板子绕右下角从躺着(-90°)转到立着(0°) */}
          <g transform={`translate(1150,540) rotate(${lerp(-90, 0, lift)})`}>
            <rect x={0} y={-150} width={70} height={150} rx={8} fill={`${COLORS.ge}33`} stroke={COLORS.ge} strokeWidth={3} />
          </g>
          <line x1={940} y1={542} x2={1280} y2={542} stroke={COLORS.inkDim} strokeOpacity={0.6} strokeWidth={3} />
          <T x={1110} y={596} text="让东西站起来" size={30} weight={700} color={COLORS.stem} />
        </g>
      </g>

      {/* 第二段 */}
      <T x={40} y={110} text="stellen" size={76} color={COLORS.stem} weight={800} anchor="start" op={titleOp} />
      <T x={340} y={106} text={`× ${PREFIX_COUNT} 个前缀`} size={34} color={COLORS.inkDim} anchor="start" op={seg(frame, gridAt + 8, gridAt + 26)} />

      {ZONE_LIST.map((z) => {
        const t0 = cellStart + zoneFirst(z) * CELL_STEP;
        const row = ROW_OF[z];
        const x = X0 + colOf(z, 0) * PITCH;
        return (
          <T key={z} x={x} y={ROW_Y[row] - 14} text={`${ZONE_NAME[z]} · ${prefixesIn(z).length}`} size={18}
            color={z === 'K' ? COLORS.inkDim : COLORS.inkDim} anchor="start" weight={600} op={seg(frame, t0 - 10, t0 + 6)} />
        );
      })}

      {CELLS.map((c, k) => {
        const t0 = cellStart + k * CELL_STEP;
        const vp = seg(frame, t0, t0 + 12);
        const np = seg(frame, t0 + 14, t0 + 26);
        if (vp <= 0) return null;
        const x = X0 + c.col * PITCH;
        const y = ROW_Y[c.row];
        const isDie = c.noun?.article === 'die';
        const cellOp = isDie ? 1 : 1 - 0.55 * dieP;
        const stroke = !c.noun ? WARN : isDie && dieP > 0 ? DIE : c.color;
        const verbSize = c.verb.length > 11 ? 16 : c.verb.length > 9 ? 18 : 20;
        return (
          <g key={c.id} opacity={vp * cellOp} transform={`translate(0,${(1 - vp) * 14})`}>
            <rect x={x} y={y} width={W} height={H} rx={10} fill={COLORS.bgDeep} stroke={stroke}
              strokeWidth={isDie ? 2 + 2 * dieP * pulse : 2} strokeDasharray={c.zone === 'K' ? '6 4' : undefined} />
            <rect x={x} y={y} width={W} height={34} rx={10} fill={`${c.color}26`} />
            <T x={x + W / 2} y={y + 25} text={`${c.prefix}-`} size={22} color={c.color} />
            <T x={x + W / 2} y={y + 70} text={c.verb} size={verbSize} color={COLORS.ink} />
            {c.noun && (
              <text x={x + W / 2} y={y + 108} fontSize={c.noun.text.length > 11 ? 13 : 15} fontWeight={700} textAnchor="middle" opacity={np}>
                <tspan fill={ARTICLE_COLOR[c.noun.article]}>{c.noun.article} </tspan>
                <tspan fill={COLORS.ink}>{c.noun.text}</tspan>
              </text>
            )}
          </g>
        );
      })}

      {/* 右侧计数 */}
      <g opacity={seg(frame, cellStart + 10, cellStart + 30)}>
        <T x={1235} y={440} text={`1 × ${PREFIX_COUNT} 个前缀 =`} size={34} color={COLORS.inkDim} op={0.9} />
        <T x={1090} y={580} text={String(verbCount)} size={130} color={COLORS.stem} weight={800} />
        <T x={1090} y={630} text="个动词" size={30} color={COLORS.inkDim} />
        <T x={1380} y={580} text={String(nounCount)} size={130} color={COLORS.ink} weight={800} />
        <T x={1380} y={630} text="个名词" size={30} color={COLORS.inkDim} />
      </g>
      <T x={1235} y={700} text={GAP_COUNT === 0 ? '0 个空位' : `其中 ${GAP_COUNT} 个配不出名词`} size={32}
        color={GAP_COUNT === 0 ? OK : WARN} op={gapsP} />
      <T x={1235} y={760} text={ALL_DIE ? `${NOUN_COUNT} 个名词全部是 die` : `${NOUN_COUNT} 个名词里 ${ARTICLE_COUNTS.die} 个是 die`}
        size={32} color={DIE} op={dieP} />
    </g>
  );
};
