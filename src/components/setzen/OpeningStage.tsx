import React from 'react';
import { useCurrentFrame } from 'remotion';
import { COLORS } from '../../theme';
import {
  ARTICLE_COLOR, ARTICLE_COUNTS, GAP_COUNT, GAP_PREFIXES, PREFIX_COUNT, S0, SETZEN_PREFIXES, ZONE_NAME, nounsOf, prefixesIn,
  type Article, type Zone,
} from '../../data/setzen';
import { Chair, Person, Seated, T, clamp01, lerp } from './parts';

// ============ S0 冷开场 ============
// 第一段接上集预告:sitzen 人自己坐着(s0.prev)→ setzen 把小人放到椅子上(s0.verb);s0.pair 时下方出 stehen → stellen 小注。
// 第二段(s0.prefix 起):21 格,每格一个动词 + 两个名词槽(der / die,缺的画虚线);
// s0.der 时 der 槽闪、die 槽压暗,s0.die 反过来;s0.gaps 时空位(wider)变红,其余压暗。
// 三排:A 一排;B 一排;X 与 C 共用第三排(C 往右隔开半格)。局部坐标 1600×900。

const smooth = (x: number): number => {
  const t = clamp01(x);
  return t * t * (3 - 2 * t);
};
const seg = (v: number, a: number, b: number): number => smooth((v - a) / (b - a));

const ROW_OF: Record<Zone, number> = { A: 0, B: 1, X: 2, C: 2 };
const colOf = (z: Zone, i: number): number => (z === 'C' ? prefixesIn('X').length + 0.6 + i : i);
const CELLS = SETZEN_PREFIXES.map((p) => ({ ...p, row: ROW_OF[p.zone], col: colOf(p.zone, prefixesIn(p.zone).indexOf(p)) }));
const ZONE_LIST: Zone[] = ['A', 'B', 'X', 'C'];
const zoneFirst = (z: Zone) => CELLS.findIndex((c) => c.zone === z);

const ROW_Y = [200, 390, 580];
const X0 = 30;
const PITCH = 140;
const W = 132;
const H = 128;
const CELL_STEP = 7;
const WARN = '#FF6B5E';

// 格子底部的名词槽:左 der(-satz),右 die(-setzung)
const Slot: React.FC<{ x: number; y: number; art: Article; has: boolean; p: number; hot: number; dim: number }> = ({ x, y, art, has, p, hot, dim }) => {
  const c = ARTICLE_COLOR[art];
  return (
    <g opacity={p * (1 - dim)}>
      <rect x={x} y={y} width={54} height={28} rx={7} fill={has ? `${c}${hot > 0 ? '55' : '2A'}` : 'none'} stroke={has ? c : COLORS.inkDim}
        strokeOpacity={has ? 1 : 0.5} strokeWidth={has ? 2 + 2 * hot : 1.5} strokeDasharray={has ? undefined : '4 4'} />
      {has && <T x={x + 27} y={y + 20} text={art} size={17} color={c} />}
    </g>
  );
};

export const OpeningStage: React.FC = () => {
  const frame = useCurrentFrame();
  const at = (id: string) => S0.start[id];
  const gridAt = at('s0.prefix');
  const cellStart = gridAt + 14;
  const derAt = at('s0.der');
  const dieAt = at('s0.die');
  const gapsAt = at('s0.gaps');

  // ---- 第一段:sitzen → setzen ----
  const introOut = 1 - seg(frame, gridAt - 4, gridAt + 14);
  const leftP = seg(frame, at('s0.prev'), at('s0.prev') + 18);
  const rightP = seg(frame, at('s0.verb'), at('s0.verb') + 18);
  const place = seg(frame, at('s0.verb') + 10, at('s0.verb') + 44); // 小人从手边落到椅子上
  const pairP = seg(frame, at('s0.pair'), at('s0.pair') + 18);

  // ---- 第二段 ----
  const titleOp = seg(frame, gridAt, gridAt + 16);
  const derFocus = seg(frame, derAt, derAt + 14) * (1 - seg(frame, dieAt, dieAt + 14));
  const dieFocus = seg(frame, dieAt, dieAt + 14) * (1 - seg(frame, gapsAt, gapsAt + 14));
  const gapsP = seg(frame, gapsAt, gapsAt + 20);
  const pulse = (t0: number) => (frame >= t0 ? 0.5 + 0.5 * Math.sin((frame - t0) / 4) : 0);

  const slotAt = (k: number) => cellStart + k * CELL_STEP + 14;
  const verbCount = CELLS.filter((_, k) => frame >= cellStart + k * CELL_STEP + 6).length;
  const nounCount = CELLS.reduce((s, c, k) => s + (frame >= slotAt(k) + 6 ? nounsOf(c).length : 0), 0);

  // 椅子与小人的位置(右卡):成人在左伸手,椅子在右
  const CH = { x: 1170, y: 494, s: 1.15 };
  const kidS = 0.8;
  const kidEnd = { x: CH.x, y: CH.y - 4 * CH.s };
  const kidStart = { x: 1078, y: 420 };

  return (
    <g>
      {/* 第一段 */}
      <g opacity={introOut}>
        <g opacity={leftP} transform={`translate(0,${(1 - leftP) * 16})`}>
          <rect x={250} y={200} width={480} height={400} rx={18} fill={COLORS.bgDeep} stroke={COLORS.inkDim} strokeWidth={2.5} />
          <T x={490} y={270} text="sitzen" size={52} color={COLORS.ink} />
          <Chair x={480} y={494} s={1.15} />
          <Seated x={480} y={494 - 4 * 1.15} s={1.15} color={COLORS.inkDim} />
          <line x1={320} y1={542} x2={660} y2={542} stroke={COLORS.inkDim} strokeOpacity={0.6} strokeWidth={3} />
          <T x={490} y={576} text="人自己坐着" size={30} weight={600} color={COLORS.inkDim} />
        </g>
        <g opacity={rightP}>
          <line x1={760} y1={400} x2={830} y2={400} stroke={COLORS.ink} strokeWidth={5} />
          <polygon points="-22,-16 0,0 -22,16" fill={COLORS.ink} transform="translate(850,400)" />
        </g>
        <g opacity={rightP} transform={`translate(0,${(1 - rightP) * 16})`}>
          <rect x={870} y={200} width={480} height={400} rx={18} fill={COLORS.bgDeep} stroke={COLORS.stem} strokeWidth={3} />
          <T x={1110} y={270} text="setzen" size={52} color={COLORS.stem} />
          <Person x={1010} y={540} s={1.4} color={COLORS.stem} arm="side" />
          <Chair x={CH.x} y={CH.y} s={CH.s} />
          <Seated x={lerp(kidStart.x, kidEnd.x, place)} y={lerp(kidStart.y, kidEnd.y, place)} s={kidS} color={COLORS.ge} />
          <line x1={940} y1={542} x2={1280} y2={542} stroke={COLORS.inkDim} strokeOpacity={0.6} strokeWidth={3} />
          <T x={1110} y={576} text="让它坐 · 把它放好" size={30} weight={700} color={COLORS.stem} />
        </g>
        <g opacity={pairP}>
          <text x={800} y={680} fontSize={30} fontWeight={700} textAnchor="middle" fill={COLORS.inkDim}>
            上集同一对:<tspan fill={COLORS.ink}>stehen</tspan> 站着 → <tspan fill={COLORS.stem}>stellen</tspan> 让它站
          </text>
        </g>
      </g>

      {/* 第二段 */}
      <T x={40} y={110} text="setzen" size={76} color={COLORS.stem} weight={800} anchor="start" op={titleOp} />
      <T x={330} y={106} text={`× ${PREFIX_COUNT} 个前缀`} size={34} color={COLORS.inkDim} anchor="start" op={seg(frame, gridAt + 8, gridAt + 26)} />

      {ZONE_LIST.map((z) => {
        const t0 = cellStart + zoneFirst(z) * CELL_STEP;
        return (
          <T key={z} x={X0 + colOf(z, 0) * PITCH} y={ROW_Y[ROW_OF[z]] - 14} text={`${ZONE_NAME[z]} · ${prefixesIn(z).length}`} size={18}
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
        const isGap = nounsOf(c).length === 0;
        const cellDim = gapsP * (isGap ? 0 : 0.5);
        const stroke = isGap && gapsP > 0 ? WARN : c.color;
        const verbSize = c.verb.length > 12 ? 15 : c.verb.length > 10 ? 17 : 20;
        return (
          <g key={c.id} opacity={vp * (1 - cellDim)} transform={`translate(0,${(1 - vp) * 14})`}>
            <rect x={x} y={y} width={W} height={H} rx={10} fill={COLORS.bgDeep} stroke={stroke} strokeWidth={isGap ? 2 + 2 * gapsP : 2} />
            <rect x={x} y={y} width={W} height={34} rx={10} fill={`${c.color}26`} />
            <T x={x + W / 2} y={y + 25} text={`${c.prefix}-`} size={c.prefix.length > 6 ? 18 : 22} color={c.color} />
            <T x={x + W / 2} y={y + 68} text={c.verb} size={verbSize} color={COLORS.ink} />
            <Slot x={x + 8} y={y + 88} art="der" has={!!c.satz} p={np} hot={derFocus * pulse(derAt)} dim={dieFocus * 0.6} />
            <Slot x={x + 70} y={y + 88} art="die" has={!!c.setzung} p={np} hot={dieFocus * pulse(dieAt)} dim={derFocus * 0.6} />
          </g>
        );
      })}

      {/* 右侧计数 */}
      <g opacity={seg(frame, cellStart + 10, cellStart + 30)}>
        <T x={1235} y={430} text={`1 × ${PREFIX_COUNT} 个前缀 =`} size={34} color={COLORS.inkDim} op={0.9} />
        <T x={1090} y={560} text={String(verbCount)} size={120} color={COLORS.stem} weight={800} />
        <T x={1090} y={606} text="个动词" size={28} color={COLORS.inkDim} />
        <T x={1380} y={560} text={String(nounCount)} size={120} color={COLORS.ink} weight={800} />
        <T x={1380} y={606} text="个名词" size={28} color={COLORS.inkDim} />
      </g>
      <g opacity={seg(frame, derAt, derAt + 16)}>
        <T x={1300} y={668} text={`der ${ARTICLE_COUNTS.der}`} size={38} color={ARTICLE_COLOR.der} anchor="end" />
      </g>
      <g opacity={seg(frame, dieAt, dieAt + 16)}>
        <T x={1330} y={668} text={`+  die ${ARTICLE_COUNTS.die}`} size={38} color={ARTICLE_COLOR.die} anchor="start" />
      </g>
      <T x={1235} y={740} text={GAP_COUNT === 0 ? '0 个空位' : `${GAP_COUNT} 个空位:${GAP_PREFIXES.map((p) => p.verb).join('、')}`} size={30}
        color={GAP_COUNT === 0 ? COLORS.suffix : WARN} op={gapsP} />
    </g>
  );
};
