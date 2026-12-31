import React from 'react';
import { useCurrentFrame } from 'remotion';
import { COLORS } from '../../theme';
import {
  ARTICLE_COLOR, ARTICLE_COUNTS, GAP_COUNT, GAP_PREFIXES, NAHME_SAMPLES, NEHMEN_PREFIXES, NOUN_COUNT, PREFIX_COUNT, S0, ZONE_NAME,
  prefixesIn, type Zone,
} from '../../data/nehmen';
import { Chair, Person, Seated, T, clamp01, lerp } from './parts';

// ============ S0 冷开场 ============
// 第一段接上集预告:setzen 把它放下(s0.prev)→ nehmen 小人从桌上拿起箱子(s0.verb)。
// 第二段:s0.nahme 中间出现虚线框 "die Nahme?" 并打叉;s0.only 四个前缀词(Abnahme…)围着它冒出。
// 第三段(s0.prefix 起):21 格,每格一个动词 + 一个名词槽;s0.die 时名词槽一起闪;s0.gaps 时空位(be)变红,其余压暗。
// 三排:A 分两排各 7 格;第三排放 X 2 · B 4 · C 1。局部坐标 1600×900。

const smooth = (x: number): number => {
  const t = clamp01(x);
  return t * t * (3 - 2 * t);
};
const seg = (v: number, a: number, b: number): number => smooth((v - a) / (b - a));

const A_PER_ROW = 7;
const ROW3_COL: Record<Zone, number> = { A: 0, X: 0, B: 2.3, C: 6.6 };
const CELLS = NEHMEN_PREFIXES.map((p) => {
  const i = prefixesIn(p.zone).indexOf(p);
  if (p.zone === 'A') return { ...p, row: Math.floor(i / A_PER_ROW), col: i % A_PER_ROW };
  return { ...p, row: 2, col: ROW3_COL[p.zone] + i };
});
const ZONE_LIST: Zone[] = ['A', 'X', 'B', 'C'];
const zoneFirst = (z: Zone) => CELLS.findIndex((c) => c.zone === z);

const ROW_Y = [196, 352, 536];
const X0 = 30;
const PITCH = 140;
const W = 132;
const H = 116;
const CELL_STEP = 7;
const WARN = '#FF6B5E';

// 桌子 + 箱子:pick = 0 箱子在桌上,1 被拿到手里
const TABLE = { x1: 1180, x2: 1290, y: 470 };

export const OpeningStage: React.FC = () => {
  const frame = useCurrentFrame();
  const at = (id: string) => S0.start[id];
  const nahmeAt = at('s0.nahme');
  const onlyAt = at('s0.only');
  const gridAt = at('s0.prefix');
  const cellStart = gridAt + 14;
  const dieAt = at('s0.die');
  const gapsAt = at('s0.gaps');

  // ---- 第一段:setzen → nehmen ----
  const introOut = 1 - seg(frame, nahmeAt - 4, nahmeAt + 14);
  const leftP = seg(frame, at('s0.prev'), at('s0.prev') + 18);
  const rightP = seg(frame, at('s0.verb'), at('s0.verb') + 18);
  const pick = seg(frame, at('s0.verb') + 12, at('s0.verb') + 44);

  // ---- 第二段:die Nahme? ----
  const nahmeP = seg(frame, nahmeAt + 4, nahmeAt + 20) * (1 - seg(frame, gridAt - 4, gridAt + 14));
  const crossP = seg(frame, nahmeAt + 30, nahmeAt + 44);
  const onlyP = (k: number) => seg(frame, onlyAt + k * 8, onlyAt + k * 8 + 14);

  // ---- 第三段 ----
  const titleOp = seg(frame, gridAt, gridAt + 16);
  const dieFocus = seg(frame, dieAt, dieAt + 14) * (1 - seg(frame, gapsAt, gapsAt + 14));
  const gapsP = seg(frame, gapsAt, gapsAt + 20);
  const pulse = frame >= dieAt ? 0.5 + 0.5 * Math.sin((frame - dieAt) / 4) : 0;
  const slotAt = (k: number) => cellStart + k * CELL_STEP + 14;
  const verbCount = CELLS.filter((_, k) => frame >= cellStart + k * CELL_STEP + 6).length;
  const nounCount = CELLS.reduce((s, c, k) => s + (frame >= slotAt(k) + 6 && c.noun ? 1 : 0), 0);

  const boxX = lerp(1235, 1112, pick);
  const boxY = lerp(TABLE.y - 46, 400, pick);
  const die = ARTICLE_COLOR.die;
  const tagXY = [
    { x: 520, y: 330 }, { x: 1080, y: 330 }, { x: 520, y: 590 }, { x: 1080, y: 590 },
  ];

  return (
    <g>
      {/* 第一段 */}
      <g opacity={introOut}>
        <g opacity={leftP} transform={`translate(0,${(1 - leftP) * 16})`}>
          <rect x={250} y={200} width={480} height={400} rx={18} fill={COLORS.bgDeep} stroke={COLORS.inkDim} strokeWidth={2.5} />
          <T x={490} y={270} text="setzen" size={52} color={COLORS.inkDim} />
          <Chair x={480} y={494} s={1.15} />
          <Seated x={480} y={494 - 4 * 1.15} s={1.15} color={COLORS.inkDim} />
          <line x1={320} y1={542} x2={660} y2={542} stroke={COLORS.inkDim} strokeOpacity={0.6} strokeWidth={3} />
          <T x={490} y={576} text="上集 · 把它放下" size={30} weight={600} color={COLORS.inkDim} />
        </g>
        <g opacity={rightP}>
          <line x1={760} y1={400} x2={830} y2={400} stroke={COLORS.ink} strokeWidth={5} />
          <polygon points="-22,-16 0,0 -22,16" fill={COLORS.ink} transform="translate(850,400)" />
        </g>
        <g opacity={rightP} transform={`translate(0,${(1 - rightP) * 16})`}>
          <rect x={870} y={200} width={480} height={400} rx={18} fill={COLORS.bgDeep} stroke={COLORS.stem} strokeWidth={3} />
          <T x={1110} y={270} text="nehmen" size={52} color={COLORS.stem} />
          <Person x={1030} y={540} s={1.4} color={COLORS.stem} arm="side" />
          <path d={`M${TABLE.x1 + 10} 540V${TABLE.y}M${TABLE.x2 - 10} 540V${TABLE.y}M${TABLE.x1} ${TABLE.y}H${TABLE.x2}`}
            stroke={COLORS.inkDim} strokeWidth={4} strokeLinecap="round" fill="none" />
          <rect x={boxX - 32} y={boxY} width={64} height={46} rx={6} fill={`${COLORS.ge}33`} stroke={COLORS.ge} strokeWidth={3} />
          <line x1={940} y1={542} x2={1280} y2={542} stroke={COLORS.inkDim} strokeOpacity={0.6} strokeWidth={3} />
          <T x={1110} y={576} text="拿 · 取 · 接受" size={30} weight={700} color={COLORS.stem} />
        </g>
      </g>

      {/* 第二段:die Nahme? 单独不存在 */}
      <g opacity={nahmeP}>
        <rect x={600} y={400} width={400} height={110} rx={16} fill={COLORS.bgDeep} stroke={die} strokeWidth={3} strokeDasharray="10 7" />
        <text x={800} y={474} fontSize={52} fontWeight={800} textAnchor="middle" fill={COLORS.inkDim}>
          <tspan fill={die}>die</tspan> Nahme?
        </text>
        <g opacity={crossP} stroke={WARN} strokeWidth={7} strokeLinecap="round">
          <line x1={640} y1={420} x2={960} y2={490} />
          <line x1={640} y1={490} x2={960} y2={420} />
        </g>
        <T x={800} y={560} text="单独不存在" size={30} color={WARN} weight={700} op={crossP} />
        {NAHME_SAMPLES.map((w, k) => {
          const p = onlyP(k);
          const pre = w.slice(0, w.length - 5);
          const pf = NEHMEN_PREFIXES.find((q) => q.noun?.text === w)!;
          return (
            <g key={w} opacity={p} transform={`translate(0,${(1 - p) * 12})`}>
              <rect x={tagXY[k].x - 130} y={tagXY[k].y - 40} width={260} height={64} rx={12} fill={`${die}14`} stroke={die} strokeWidth={2.5} />
              <text x={tagXY[k].x} y={tagXY[k].y + 4} fontSize={34} fontWeight={800} textAnchor="middle" fill={COLORS.ink}>
                <tspan fill={pf.color}>{pre}</tspan>nahme
              </text>
            </g>
          );
        })}
      </g>

      {/* 第三段 */}
      <T x={40} y={110} text="nehmen" size={76} color={COLORS.stem} weight={800} anchor="start" op={titleOp} />
      <T x={372} y={106} text={`× ${PREFIX_COUNT} 个前缀`} size={34} color={COLORS.inkDim} anchor="start" op={seg(frame, gridAt + 8, gridAt + 26)} />

      {ZONE_LIST.map((z) => {
        const first = CELLS[zoneFirst(z)];
        const t0 = cellStart + zoneFirst(z) * CELL_STEP;
        return (
          <T key={z} x={X0 + first.col * PITCH} y={ROW_Y[first.row] - 14} text={`${ZONE_NAME[z]} · ${prefixesIn(z).length}`} size={18}
            color={COLORS.inkDim} anchor="start" weight={600} op={seg(frame, t0 - 10, t0 + 6)} />
        );
      })}

      {CELLS.map((c, k) => {
        const t0 = cellStart + k * CELL_STEP;
        const vp = seg(frame, t0, t0 + 12);
        if (vp <= 0) return null;
        const np = seg(frame, slotAt(k), slotAt(k) + 12);
        const x = X0 + c.col * PITCH;
        const y = ROW_Y[c.row];
        const isGap = !c.noun;
        const cellDim = gapsP * (isGap ? 0 : 0.5);
        const stroke = isGap && gapsP > 0 ? WARN : c.color;
        const verbSize = c.verb.length > 12 ? 15 : c.verb.length > 10 ? 17 : 20;
        const hot = dieFocus * pulse;
        return (
          <g key={c.id} opacity={vp * (1 - cellDim)} transform={`translate(0,${(1 - vp) * 14})`}>
            <rect x={x} y={y} width={W} height={H} rx={10} fill={COLORS.bgDeep} stroke={stroke} strokeWidth={isGap ? 2 + 2 * gapsP : 2} />
            <rect x={x} y={y} width={W} height={34} rx={10} fill={`${c.color}26`} />
            <T x={x + W / 2} y={y + 25} text={`${c.prefix}-`} size={c.prefix.length > 6 ? 18 : 22} color={c.color} />
            <T x={x + W / 2} y={y + 64} text={c.verb} size={verbSize} color={COLORS.ink} />
            <g opacity={np}>
              <rect x={x + 30} y={y + 78} width={72} height={28} rx={7} fill={isGap ? 'none' : `${die}${hot > 0 ? '55' : '2A'}`}
                stroke={isGap ? COLORS.inkDim : die} strokeOpacity={isGap ? 0.5 : 1} strokeWidth={isGap ? 1.5 : 2 + 2 * hot}
                strokeDasharray={isGap ? '4 4' : undefined} />
              {!isGap && <T x={x + 66} y={y + 98} text="die" size={17} color={die} />}
            </g>
          </g>
        );
      })}

      {/* 右侧计数 */}
      <g opacity={seg(frame, cellStart + 10, cellStart + 30)}>
        <T x={1370} y={430} text={`1 × ${PREFIX_COUNT} 个前缀 =`} size={34} color={COLORS.inkDim} op={0.9} />
        <T x={1260} y={560} text={String(verbCount)} size={110} color={COLORS.stem} weight={800} />
        <T x={1260} y={604} text="个动词" size={28} color={COLORS.inkDim} />
        <T x={1480} y={560} text={String(nounCount)} size={110} color={COLORS.ink} weight={800} />
        <T x={1480} y={604} text="个名词" size={28} color={COLORS.inkDim} />
      </g>
      <T x={1370} y={672} text={ARTICLE_COUNTS.die === NOUN_COUNT ? `全是 die · ${ARTICLE_COUNTS.die}` : `die ${ARTICLE_COUNTS.die}`} size={38}
        color={die} op={seg(frame, dieAt, dieAt + 16)} />
      <T x={1370} y={740} text={GAP_COUNT === 0 ? '0 个空位' : `${GAP_COUNT} 个空位:${GAP_PREFIXES.map((p) => p.verb).join('、')}`} size={30}
        color={GAP_COUNT === 0 ? COLORS.suffix : WARN} op={gapsP} />
    </g>
  );
};
