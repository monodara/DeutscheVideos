import React from 'react';
import {useCurrentFrame, interpolate} from 'remotion';
import {COLORS, FONT} from '../theme';
import type {WordEntry} from '../data/words';
import {prefixInk} from '../data/prefixes';
import {Block} from './Machine';

const loop = (frame: number, T: number) => (frame % T) / T;
const seg = (t: number, a: number, b: number) =>
  interpolate(t, [a, b], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
const ease = (x: number) => x * x * (3 - 2 * x);
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;

const LINE = {stroke: COLORS.line, strokeWidth: 3, fill: 'none', strokeLinecap: 'round' as const};

// 演示窗口:同一台机器(词干动作) × 管道方向(前缀) = 方块去哪,词就什么意思
// 700×420 舞台:迷你机床在左,标准工件按前缀方向移动
export const WordDemo: React.FC<{word: WordEntry}> = ({word}) => {
  const frame = useCurrentFrame();
  const t = loop(frame, 240); // 单轮 8 秒,循环

  const firstPrefix = word.morphemes.find((m) => m.kind === 'prefix');
  const prefixId = firstPrefix?.prefix;
  const pc = prefixId ? prefixInk(prefixId) : COLORS.stem;

  // 迷你机床(机身 y=170..270,顶面 y=170)与地面 y=330
  const machine = (
    <g>
      <rect x={30} y={170} width={160} height={100} rx={10} {...LINE} />
      <rect x={14} y={200} width={16} height={34} rx={3} {...LINE} />
      <circle cx={56} cy={190} r={5} fill={COLORS.suffix} />
      <line x1={44} y1={270} x2={44} y2={288} {...LINE} strokeWidth={2.5} />
      <line x1={176} y1={270} x2={176} y2={288} {...LINE} strokeWidth={2.5} />
      <line x1={0} y1={288} x2={700} y2={288} {...LINE} strokeWidth={2.5} opacity={0.4} />
    </g>
  );

  // 基座们
  const pedA = {x: 290, y: 288}; // 块底位置
  const pedB = {x: 560, y: 288};

  type Sc = {
    bx: number; by: number; color: string; op?: number;
    stamp?: {x: number; y: number; t: number};
    label?: string; labelColor?: string;
    swapIn?: {x: number; y: number; op: number};
    swapColor?: string; // 出货工件的配色(默认黑盒金,-ung 模具用绿色)
  };
  let sc: Sc = {bx: 105, by: 288, color: COLORS.stem, op: 1};

  const place = (tx: number, ty: number, t0 = 0.08, t1 = 0.42, arc = 46) => {
    const p = ease(seg(t, t0, t1));
    return {x: lerp(120, tx, p), y: lerp(240, ty, p) - Math.sin(Math.min(p, 1) * Math.PI) * arc};
  };

  switch (prefixId) {
    case 'auf': {
      // 放到机器顶上 = 戴上
      const p = ease(seg(t, 0.08, 0.45));
      sc = {
        bx: lerp(480, 110, p),
        by: lerp(260, 170, p) - Math.sin(p * Math.PI) * 70,
        color: pc,
      };
      break;
    }
    case 'ein': {
      // 放进机器腔内 = 投入
      const p = ease(seg(t, 0.08, 0.42));
      const gone = seg(t, 0.42, 0.55);
      sc = {
        bx: lerp(480, 110, p),
        by: lerp(260, 226, p) - Math.sin(p * Math.PI) * 30,
        color: pc,
        op: 1 - gone * 0.9,
      };
      if (word.ungSuffix) {
        // -ung 模具:工件进炉 → 出厂时带着模具盖戳,动作变成"这件事本身"
        const out = ease(seg(t, 0.56, 0.84));
        sc.swapIn = {
          x: lerp(110, pedB.x, out),
          y: lerp(226, pedB.y, out),
          op: seg(t, 0.56, 0.64),
        };
        sc.swapColor = COLORS.suffix;
      }
      break;
    }
    case 'ab': {
      // 从顶上滑落 = 取下/放下
      const p1 = ease(seg(t, 0.06, 0.28));
      const p2 = seg(t, 0.28, 0.52);
      sc = {
        bx: p2 < 1 ? lerp(110, 196, p1) + p2 * 44 : 240,
        by: p2 < 1 ? lerp(170, 170, p1) + Math.max(0, p2 - 0.35) * 6 + (p2 > 0.35 ? Math.pow((p2 - 0.35) / 0.65, 2) * 118 : 0) : 288,
        color: pc,
      };
      break;
    }
    case 'um': {
      // 先放到基座 A,再滑到基座 B = 落实/转化
      const p1 = ease(seg(t, 0.05, 0.22));
      const p2 = ease(seg(t, 0.34, 0.62));
      const onA = p2 <= 0;
      const bx = onA ? lerp(120, pedA.x, p1) : lerp(pedA.x, pedB.x, p2);
      const by = onA ? lerp(240, pedA.y, p1) : pedA.y - Math.sin(p2 * Math.PI) * 36;
      sc = {
        bx: p2 >= 1 ? pedB.x : bx,
        by: p2 >= 1 ? pedB.y : by,
        color: pc,
      };
      break;
    }
    case 'ueber': {
      // 从机顶起飞 → 越过整个厂区 → 落到对岸基座中心 = 翻译 / 渡河
      // (机顶 y=170 正好是机身顶面,起点不与机身重叠;地面线在 y=288)
      const p = ease(seg(t, 0.06, 0.62));
      const x = lerp(110, pedB.x, p);
      const y = lerp(170, pedB.y, p) - Math.sin(p * Math.PI) * 130;
      sc = {bx: x, by: Math.max(y, 88), color: pc};
      break;
    }
    case 'black': {
      // 黑盒:灰块进,金块落稳在地面 = 替代
      const pIn = ease(seg(t, 0.06, 0.3));
      const pOut = ease(seg(t, 0.42, 0.68));
      sc = {
        bx: lerp(480, 110, pIn),
        by: lerp(260, 226, pIn),
        color: '#9AA7B4',
        op: 1 - seg(t, 0.3, 0.4),
        swapIn: {x: lerp(110, pedB.x, pOut), y: lerp(226, pedB.y, pOut), op: seg(t, 0.4, 0.48)},
      };
      break;
    }
    default: {
      // 基础形态:放上基座
      const p = place(pedA.x, pedA.y);
      sc = {bx: p.x, by: p.y, color: COLORS.stem};
    }
  }

  // -ung 模具:工件在目标位落定后再盖章出货(落定时刻随前缀而异)
  const settle = sc.swapIn ? 0.84 : 0.62;
  if (word.ungSuffix) {
    const anchor = sc.swapIn && sc.swapIn.op > 0.5
      ? {x: sc.swapIn.x, y: sc.swapIn.y, op: sc.swapIn.op}
      : {x: sc.bx, y: sc.by, op: sc.op};
    if ((anchor.op ?? 1) > 0.5) {
      const stampT = seg(t, settle + 0.04, settle + 0.16);
      sc.stamp = {x: anchor.x, y: anchor.y - 34 * (1 - stampT) - 2, t: stampT};
    }
  }

  const stampGlow = sc.stamp ? sc.stamp.t : 0;

  return (
    <svg width={700} height={420} viewBox="0 0 700 420">
      {/* 网格点缀 */}
      <line x1={0} y1={100} x2={700} y2={100} stroke={COLORS.gridBold} strokeWidth={1} />
      <line x1={0} y1={200} x2={700} y2={200} stroke={COLORS.gridBold} strokeWidth={1} />
      {/* 目标基座(视场景) */}
      {(prefixId === 'um' || word.ungSuffix) && (
        <g>
          {prefixId === 'um' && (
            <rect x={pedA.x - 45} y={288} width={90} height={26} rx={4} {...LINE} opacity={0.8} />
          )}
          <rect x={pedB.x - 45} y={288} width={90} height={26} rx={4} {...LINE}
            strokeDasharray={prefixId === 'um' ? '10 8' : undefined} opacity={0.8} />
        </g>
      )}
      {machine}
      {/* 黑盒模式机身换装 */}
      {prefixId === 'black' && (
        <g>
          <rect x={30} y={170} width={160} height={100} rx={10} fill={COLORS.prefix.black} stroke={COLORS.prefix.blackGold} strokeWidth={3} />
          <text x={110} y={228} textAnchor="middle" fontFamily={FONT.mono} fontWeight={700} fontSize={16}
            fill={COLORS.prefix.blackGold} letterSpacing={2} opacity={0.75}>BLACK BOX</text>
        </g>
      )}
      {/* 方块 */}
      <Block x={sc.bx} y={sc.by} color={sc.color} op={sc.op} />
      {sc.swapIn && sc.swapIn.op > 0 && (
        <Block x={sc.swapIn.x} y={sc.swapIn.y} color={sc.swapColor ?? COLORS.prefix.blackGold} op={sc.swapIn.op} />
      )}
      {/* -ung 盖章 */}
      {sc.stamp && stampGlow > 0 && (
        <g transform={`translate(${sc.stamp.x}, ${sc.stamp.y - 6})`} opacity={Math.min(1, stampGlow * 1.4)}>
          <rect x={-46} y={-40} width={92} height={44} rx={6} fill={COLORS.bgDeep}
            stroke={COLORS.suffix} strokeWidth={3} opacity={1 - stampGlow * 0.55} />
          <text x={0} y={-10} textAnchor="middle" fontFamily={FONT.sans} fontWeight={900} fontSize={26}
            fill={COLORS.suffix}>-ung</text>
          <circle cx={0} cy={6} r={26 * stampGlow} fill="none" stroke={COLORS.suffix} strokeWidth={3}
            opacity={1 - stampGlow} />
        </g>
      )}
      {/* 方向注记 */}
      <text x={650} y={54} textAnchor="end" fontFamily={FONT.mono} fontSize={24}
        fill={pc} letterSpacing={2}>
        {firstPrefix ? firstPrefix.t.toUpperCase() + ' →' : 'STEM'}
      </text>
    </svg>
  );
};
