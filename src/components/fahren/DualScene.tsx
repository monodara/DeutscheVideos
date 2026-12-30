import React from 'react';
import {COLORS} from '../../theme';
import {Car, Arrow, T, lerp, clamp01} from './parts';

// 两可前缀的场景:每个前缀两幕(可分 / 不可分),a = 0..1 动作进度。
// 局部坐标 560×436,地面 y = GY;部分"绕行"场景用俯视图。
export type DualId = 'um' | 'ueber' | 'durch' | 'unter';
export type Face = 'sep' | 'insep';

const GY = 360;
const S = 1.5;
const CAR = COLORS.stem;
const WALL = '#3A4A5C';

const Ground: React.FC<{from?: number; to?: number}> = ({from = 10, to = 550}) => (
  <line x1={from} y1={GY} x2={to} y2={GY} stroke={COLORS.inkDim} strokeOpacity={0.5} strokeWidth={2} />
);

// 俯视小车(用于绕行)
const TopCar: React.FC<{x: number; y: number; rot: number}> = ({x, y, rot}) => (
  <g transform={`translate(${x},${y}) rotate(${rot})`}>
    <rect x={-28} y={-14} width={56} height={28} rx={8} fill={CAR} />
    <rect x={2} y={-10} width={16} height={20} rx={4} fill={COLORS.bgDeep} opacity={0.5} />
  </g>
);

// 三次贝塞尔点与切线角
const bez = (p0: number[], p1: number[], p2: number[], p3: number[], t: number) => {
  const u = 1 - t;
  const x = u ** 3 * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t ** 3 * p3[0];
  const y = u ** 3 * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t ** 3 * p3[1];
  const dx = 3 * u * u * (p1[0] - p0[0]) + 6 * u * t * (p2[0] - p1[0]) + 3 * t * t * (p3[0] - p2[0]);
  const dy = 3 * u * u * (p1[1] - p0[1]) + 6 * u * t * (p2[1] - p1[1]) + 3 * t * t * (p3[1] - p2[1]);
  return {x, y, rot: (Math.atan2(dy, dx) * 180) / Math.PI};
};

export const DualScene: React.FC<{id: DualId; face: Face; a: number; color: string}> = ({id, face, a, color: c}) => {
  const fade = (from: number) => clamp01((a - from) / 0.2);
  const key = `${id}-${face}`;

  switch (key) {
    // ---- um · 可分:撞倒路牌 ----
    case 'um-sep': {
      const cx = lerp(110, 330, clamp01(a / 0.7));
      const fall = clamp01((a - 0.65) / 0.35) * 82;
      return (
        <g>
          <Ground />
          <g transform={`rotate(${fall} 380 ${GY})`}>
            <rect x={374} y={230} width={12} height={GY - 230} fill={COLORS.inkDim} />
            <rect x={335} y={196} width={90} height={42} rx={4} fill={c} />
            <T x={380} y={226} text="停" size={26} color={COLORS.bgDeep} />
          </g>
          <Car cx={110} cy={GY} s={S} color={CAR} opacity={0.25} />
          <Car cx={cx} cy={GY} s={S} color={CAR} />
          <T x={230} y={150} text="撞倒" size={30} color={c} op={fade(0.5)} />
        </g>
      );
    }
    // ---- um · 不可分:绕开障碍(俯视) ----
    case 'um-insep': {
      const P = [[60, 210], [150, 210], [150, 320], [280, 320]];
      const Q = [[280, 320], [410, 320], [410, 210], [500, 210]];
      const pt = a < 0.5 ? bez(P[0], P[1], P[2], P[3], a / 0.5) : bez(Q[0], Q[1], Q[2], Q[3], (a - 0.5) / 0.5);
      return (
        <g>
          <rect x={220} y={170} width={120} height={80} rx={8} fill={`${c}22`} stroke={c} strokeWidth={3} />
          <T x={280} y={218} text="堵塞路段" size={22} color={c} />
          <path d="M60 210 C150 210 150 320 280 320 C410 320 410 210 500 210" fill="none" stroke={c} strokeWidth={3} strokeDasharray="8 7" />
          <TopCar x={pt.x} y={pt.y} rot={pt.rot} />
          <T x={280} y={120} text="绕开" size={30} color={c} op={fade(0.2)} />
          <T x={280} y={400} text="(俯视图)" size={16} weight={400} color={COLORS.inkDim} />
        </g>
      );
    }
    // ---- über · 可分:坐渡船过河 ----
    case 'ueber-sep': {
      const cx = lerp(100, 470, a);
      const onWater = cx > 190 && cx < 400;
      return (
        <g>
          <Ground from={10} to={190} />
          <Ground from={390} to={550} />
          <rect x={190} y={GY - 4} width={200} height={70} fill="rgba(77,141,255,0.25)" />
          <path d="M190 372Q215 362 240 372T290 372T340 372T390 372" fill="none" stroke="#4D8DFF" strokeWidth={3} />
          {onWater && <rect x={cx - 78} y={GY - 2} width={156} height={16} rx={6} fill={COLORS.inkDim} />}
          <Car cx={100} cy={GY} s={S} color={CAR} opacity={0.25} />
          <Car cx={cx} cy={GY - (onWater ? 14 : 0)} s={S} color={CAR} />
          <T x={290} y={150} text="渡过" size={30} color={c} op={fade(0.2)} />
        </g>
      );
    }
    // ---- über · 不可分:轧过纸箱 ----
    case 'ueber-insep': {
      const cx = lerp(100, 480, a);
      const flat = clamp01((cx - 290) / 80);
      const h = 50 * (1 - 0.85 * flat);
      return (
        <g>
          <Ground />
          <rect x={280} y={GY - h} width={76} height={h} fill={`${c}66`} stroke={c} strokeWidth={3} />
          <Car cx={100} cy={GY} s={S} color={CAR} opacity={0.25} />
          <Car cx={cx} cy={GY} s={S} color={CAR} />
          <T x={290} y={150} text="轧过" size={30} color={c} op={fade(0.3)} />
        </g>
      );
    }
    // ---- durch · 可分:直接开过车站,不停 ----
    case 'durch-sep': {
      const cx = lerp(90, 490, a);
      return (
        <g>
          <Ground />
          <rect x={220} y={GY - 150} width={150} height={150} fill={WALL} />
          <path d="M270 360V300Q295 276 320 300V360Z" fill={COLORS.bgDeep} />
          <T x={295} y={GY - 160} text="车站" size={20} weight={500} color={COLORS.inkDim} />
          <Car cx={90} cy={GY} s={S} color={CAR} opacity={0.25} />
          <Car cx={cx} cy={GY} s={S} color={CAR} />
          <Arrow x1={120} y1={150} x2={480} y2={150} p={clamp01(a * 1.2)} color={c} />
          <T x={300} y={128} text="不停,直接开过" size={26} color={c} op={fade(0.2)} />
        </g>
      );
    }
    // ---- durch · 不可分:穿越整片区域 ----
    case 'durch-insep': {
      const cx = lerp(70, 500, a);
      const inRegion = clamp01((cx - 130) / 300);
      return (
        <g>
          <Ground />
          <rect x={130} y={160} width={300} height={200} rx={6} fill={`${c}10`} stroke={c} strokeWidth={3} strokeDasharray="9 6" />
          <T x={280} y={190} text="整片区域" size={22} weight={500} color={c} />
          <line x1={130} y1={110} x2={130} y2={GY} stroke={COLORS.ink} strokeWidth={3} />
          <polygon points="130,110 160,122 130,134" fill={c} />
          <line x1={430} y1={110} x2={430} y2={GY} stroke={COLORS.ink} strokeWidth={3} />
          <polygon points="430,110 460,122 430,134" fill={c} />
          <line x1={130} y1={GY - 8} x2={130 + 300 * inRegion} y2={GY - 8} stroke={c} strokeWidth={8} />
          <Car cx={70} cy={GY} s={S} color={CAR} opacity={0.25} />
          <Car cx={cx} cy={GY} s={S} color={CAR} />
          <T x={280} y={90} text="从头穿到尾" size={26} color={c} op={fade(0.2)} />
        </g>
      );
    }
    // ---- unter · 可分:极少用 ----
    case 'unter-sep':
      return (
        <g>
          <rect x={120} y={140} width={320} height={190} rx={12} fill="none" stroke={COLORS.inkDim} strokeWidth={3} strokeDasharray="9 7" />
          <T x={280} y={248} text="—" size={64} color={COLORS.inkDim} />
          <T x={280} y={296} text="极少用" size={26} color={COLORS.ge} />
        </g>
      );
    // ---- unter · 不可分:驶过桥下 ----
    case 'unter-insep': {
      const cx = lerp(90, 480, a);
      return (
        <g>
          <Ground />
          <rect x={180} y={200} width={220} height={36} fill={WALL} />
          <rect x={190} y={236} width={24} height={GY - 236} fill={WALL} />
          <rect x={366} y={236} width={24} height={GY - 236} fill={WALL} />
          <T x={290} y={188} text="桥" size={20} weight={500} color={COLORS.inkDim} />
          <Car cx={90} cy={GY} s={S} color={CAR} opacity={0.25} />
          <Car cx={cx} cy={GY} s={S} color={CAR} />
          <T x={290} y={130} text="驶过桥下" size={30} color={c} op={fade(0.2)} />
        </g>
      );
    }
  }
  return null;
};
