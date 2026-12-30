import React from 'react';
import {COLORS} from '../../theme';
import type {SceneId} from '../../data/fahren';
import {Car, Arrow, T, lerp, clamp01} from './parts';

// 管道末端的"前缀场景":10 个前缀各一幕。
// 局部坐标 560×436,地面在 y = GY。a = 0..1 为动作进度(0 = 动作前,1 = 动作完成)。
export const SCENE_W = 560;
export const SCENE_H = 436;
const GY = 360;
const S = 1.5; // 小车缩放
const CAR = COLORS.stem;
const GREY = COLORS.inkDim;

const Ground: React.FC = () => (
  <line x1={10} y1={GY} x2={SCENE_W - 10} y2={GY} stroke={COLORS.inkDim} strokeOpacity={0.5} strokeWidth={2} />
);

export const PrefixScene: React.FC<{id: SceneId; a: number; pulse?: number}> = ({id, a, pulse = 0}) => {
  const c = COLORS.prefix[id];
  const fade = (from: number) => clamp01((a - from) / 0.2); // 标签淡入

  switch (id) {
    case 'ab': {
      const cx = lerp(125, 450, a);
      return (
        <g>
          <Ground />
          <line x1={190} y1={120} x2={190} y2={GY} stroke={COLORS.ink} strokeOpacity={0.7} strokeWidth={2} strokeDasharray="6 5" />
          <T x={190} y={110} text="起点" size={18} weight={500} color={COLORS.inkDim} />
          <Car cx={125} cy={GY} s={S} color={CAR} opacity={0.25} />
          {a > 0.05 && a < 0.97 && (
            <g stroke={c} strokeWidth={3} opacity={0.8}>
              <line x1={cx - 100} y1={GY - 40} x2={cx - 68} y2={GY - 40} />
              <line x1={cx - 112} y1={GY - 26} x2={cx - 72} y2={GY - 26} />
              <line x1={cx - 100} y1={GY - 12} x2={cx - 68} y2={GY - 12} />
            </g>
          )}
          <Car cx={cx} cy={GY} s={S} color={CAR} />
          <Arrow x1={215} y1={210} x2={430} y2={210} p={clamp01(a * 1.4)} color={c} />
          <T x={322} y={188} text="离开" size={26} color={c} op={fade(0.2)} />
        </g>
      );
    }
    case 'an': {
      const cx = lerp(110, 413, a);
      return (
        <g>
          <Ground />
          <rect x={470} y={200} width={14} height={GY - 200} fill={COLORS.inkDim} />
          <circle cx={477} cy={200} r={34} fill={COLORS.bgDeep} stroke={c} strokeWidth={4} />
          <circle cx={477} cy={200} r={20} fill="none" stroke={c} strokeWidth={4} />
          <circle cx={477} cy={200} r={8} fill={c} />
          <Car cx={110} cy={GY} s={S} color={CAR} opacity={0.25} />
          <Car cx={cx} cy={GY} s={S} color={CAR} />
          <Arrow x1={150} y1={250} x2={400} y2={250} p={clamp01(a * 1.3)} color={c} />
          <T x={275} y={226} text="靠近" size={26} color={c} op={fade(0.2)} />
          {a > 0.93 && <T x={478} y={316} text="!" size={40} color={c} />}
        </g>
      );
    }
    case 'auf': {
      const SLOPE = 34.4;
      let cx: number, cy: number, rot: number;
      if (a < 0.3) {
        cx = lerp(100, 170, a / 0.3); cy = GY; rot = 0;
      } else if (a < 0.8) {
        const t = (a - 0.3) / 0.5;
        cx = 170 + 190 * t; cy = GY - 130 * t; rot = -SLOPE * clamp01(t * 5);
      } else {
        const u = (a - 0.8) / 0.2;
        cx = 360 + 70 * u; cy = 230; rot = -SLOPE * (1 - clamp01(u * 4));
      }
      return (
        <g>
          <Ground />
          <polygon points={`170,${GY} 360,230 360,${GY}`} fill="#3A4A5C" />
          <rect x={360} y={230} width={180} height={GY - 230} fill="#3A4A5C" />
          <T x={450} y={214} text="高台" size={18} weight={500} color={COLORS.inkDim} />
          <Car cx={100} cy={GY} s={S} color={CAR} opacity={0.25} />
          <Car cx={cx} cy={cy} s={S} rot={rot} color={CAR} />
          <Arrow x1={60} y1={300} x2={60} y2={170} p={clamp01(a * 1.2)} color={c} />
          <T x={60} y={150} text="向上" size={26} color={c} op={fade(0.2)} />
        </g>
      );
    }
    case 'aus': {
      const cx = lerp(110, 440, a);
      return (
        <g>
          <Ground />
          <path d={`M20 150 L120 100 L220 150`} fill="none" stroke={c} strokeWidth={4} />
          <rect x={20} y={150} width={200} height={GY - 150} fill={`${c}14`} stroke={c} strokeWidth={4} strokeDasharray="8 6" />
          <T x={120} y={186} text="车库" size={18} weight={500} color={c} />
          <Car cx={110} cy={GY} s={S} color={CAR} opacity={0.25} />
          <Car cx={cx} cy={GY} s={S} color={CAR} />
          <line x1={220} y1={150} x2={220} y2={GY} stroke={c} strokeWidth={6} />
          <Arrow x1={140} y1={262} x2={400} y2={262} p={clamp01(a * 1.3)} color={c} />
          <T x={310} y={238} text="穿出墙" size={26} color={c} op={fade(0.2)} />
        </g>
      );
    }
    case 'ein': {
      const cx = lerp(100, 440, a);
      return (
        <g>
          <Ground />
          <path d={`M340 150 L440 100 L540 150`} fill="none" stroke={c} strokeWidth={4} />
          <rect x={340} y={150} width={200} height={GY - 150} fill={`${c}14`} stroke={c} strokeWidth={4} strokeDasharray="8 6" />
          <T x={440} y={186} text="车库" size={18} weight={500} color={c} />
          <Car cx={100} cy={GY} s={S} color={CAR} opacity={0.25} />
          <Car cx={cx} cy={GY} s={S} color={CAR} />
          <line x1={340} y1={150} x2={340} y2={GY} stroke={c} strokeWidth={6} />
          <Arrow x1={130} y1={262} x2={400} y2={262} p={clamp01(a * 1.3)} color={c} />
          <T x={235} y={238} text="进门" size={26} color={c} op={fade(0.2)} />
        </g>
      );
    }
    case 'mit': {
      const cx = lerp(110, 300, a);
      const lineEnd = lerp(60, 500, clamp01(a * 1.2));
      return (
        <g>
          <Ground />
          <Car cx={110} cy={GY} s={S} color={CAR} opacity={0.25} />
          <line x1={cx + 50} y1={GY - 18} x2={cx + 100} y2={GY - 18} stroke={c} strokeWidth={3} strokeDasharray="4 5" />
          <Car cx={cx} cy={GY} s={S} color={CAR} heads={[{x: 26, color: COLORS.ink}]} />
          <Car cx={cx + 150} cy={GY} s={S} color={GREY} heads={[{x: 26, color: COLORS.ink}, {x: 41, color: c}]} />
          <line x1={60} y1={170} x2={lineEnd} y2={170} stroke={c} strokeWidth={4} />
          <line x1={60} y1={188} x2={lineEnd} y2={188} stroke={c} strokeWidth={4} />
          {a > 0.9 && <polygon points="-16,-9 0,0 -16,9" fill={c} transform={`translate(${lineEnd + 16},179)`} />}
          <T x={280} y={140} text="一起走" size={26} color={c} op={fade(0.1)} />
        </g>
      );
    }
    case 'nach': {
      const lead = lerp(340, 470, a);
      const follow = lerp(110, 240, a);
      return (
        <g>
          <Ground />
          <Car cx={follow - 70} cy={GY} s={S} color={CAR} opacity={0.18} />
          <line x1={follow + 55} y1={GY - 18} x2={lead - 55} y2={GY - 18} stroke={c} strokeWidth={3} strokeDasharray="4 5" />
          <Car cx={lead} cy={GY} s={S} color={GREY} />
          <Car cx={follow} cy={GY} s={S} color={CAR} />
          <Arrow x1={70} y1={250} x2={240} y2={250} p={clamp01(a * 1.3)} color={c} />
          <T x={155} y={226} text="跟随" size={26} color={c} op={fade(0.2)} />
        </g>
      );
    }
    case 'vor': {
      const cx = lerp(95, 435, a);
      const cy = GY - 95 * Math.sin(Math.PI * a);
      return (
        <g>
          <Ground />
          <line x1={500} y1={120} x2={500} y2={GY} stroke={COLORS.ink} strokeWidth={4} />
          <polygon points="500,120 546,140 500,160" fill={c} />
          <Car cx={235} cy={GY} s={S} color={GREY} opacity={0.6} />
          <Car cx={365} cy={GY} s={S} color={GREY} opacity={0.6} />
          <path d="M110 255 Q270 80 440 255" fill="none" stroke={c} strokeWidth={4} strokeDasharray="1 1"
            pathLength={1} strokeDashoffset={1 - clamp01(a * 1.2)} />
          <Car cx={cx} cy={cy} s={S} color={CAR} />
          <T x={275} y={106} text="到队伍前面" size={26} color={c} op={fade(0.2)} />
        </g>
      );
    }
    case 'zu': {
      const cx = lerp(100, 330, a);
      const w = lerp(8, 48, a);
      return (
        <g>
          <Ground />
          <rect x={440} y={150} width={100} height={GY - 150} fill="none" stroke={c} strokeWidth={4} />
          <rect x={440} y={150} width={w} height={GY - 150} fill={c} opacity={0.55} />
          <rect x={540 - w} y={150} width={w} height={GY - 150} fill={c} opacity={0.55} />
          <T x={490} y={134} text="大门(合上)" size={18} weight={500} color={c} />
          <Car cx={100} cy={GY} s={S} color={CAR} opacity={0.25} />
          <Car cx={cx} cy={GY} s={S} color={CAR} />
          <Arrow x1={150} y1={250} x2={390} y2={250} p={clamp01(a * 1.3)} color={c} />
          <T x={270} y={226} text="朝向" size={26} color={c} op={fade(0.2)} />
        </g>
      );
    }
    case 'bei': {
      const BS = 2.8;
      const bx = 280;
      const drv = bx + (26 - 35) * BS;
      const pas = bx + (41 - 35) * BS;
      return (
        <g>
          <Ground />
          <Car cx={bx} cy={GY} s={BS} color={CAR}
            heads={[{x: 26, color: COLORS.ink}, {x: 41, color: c, ring: clamp01(a * 2) * (0.7 + 0.3 * pulse)}]} />
          <T x={drv - 10} y={188} text="司机" size={20} weight={500} color={COLORS.inkDim} />
          <T x={pas + 18} y={188} text="旁座" size={26} color={c} op={fade(0.1)} />
        </g>
      );
    }
  }
};
