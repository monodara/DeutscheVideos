import React from 'react';
import {COLORS} from '../../theme';
import type {SceneId} from '../../data/ziehen';
import {Car, Arrow, T, lerp, clamp01} from './parts';

// 管道末端的"前缀场景":ziehen 的十个前缀各一幕。被拉的东西是一只箱子(parts.tsx 里的 Car),
// 绳子和手表示"拉"。局部坐标 560×436,地面在 y = GY。
// a = 0..1 为动作进度(0 = 动作前,1 = 动作完成)。
export const SCENE_W = 560;
export const SCENE_H = 436;
const GY = 360;
const S = 1.5; // 箱子缩放
const CRATE = COLORS.stem;
const GREY = COLORS.inkDim;
const WALL = '#3A4A5C';
const RING_DX = 51; // 箱子前端拉环相对箱底中心的 x 偏移
const RING_DY = -36; // 拉环相对箱底的 y 偏移

const Ground: React.FC = () => (
  <line x1={10} y1={GY} x2={SCENE_W - 10} y2={GY} stroke={COLORS.inkDim} strokeOpacity={0.5} strokeWidth={2} />
);

// 绳 + 手:从箱子的拉环向前伸出 len
const Rope: React.FC<{cx: number; cy?: number; len?: number; color: string; dy?: number}> = ({
  cx, cy = GY, len = 70, color, dy = 0,
}) => (
  <g>
    <line x1={cx + RING_DX} y1={cy + RING_DY} x2={cx + RING_DX + len} y2={cy + RING_DY + dy} stroke={color} strokeWidth={4} />
    <circle cx={cx + RING_DX + len} cy={cy + RING_DY + dy} r={9} fill={COLORS.bgDeep} stroke={color} strokeWidth={4} />
  </g>
);

const House: React.FC<{x: number; w: number; color: string; label: string}> = ({x, w, color, label}) => (
  <g>
    <path d={`M${x} 150 L${x + w / 2} 100 L${x + w} 150`} fill="none" stroke={color} strokeWidth={4} />
    <rect x={x} y={150} width={w} height={GY - 150} fill={`${color}14`} stroke={color} strokeWidth={4} strokeDasharray="8 6" />
    <T x={x + w / 2} y={186} text={label} size={18} weight={500} color={color} />
  </g>
);

export const PrefixScene: React.FC<{id: SceneId; a: number; pulse?: number}> = ({id, a, pulse = 0}) => {
  const c = COLORS.prefix[id];
  const fade = (from: number) => clamp01((a - from) / 0.2); // 标签淡入

  switch (id) {
    // ---- an:外套被拉到身上 ----
    case 'an': {
      const jx = lerp(120, 430, a);
      return (
        <g>
          <Ground />
          {/* 人 */}
          <circle cx={430} cy={200} r={24} fill="none" stroke={a > 0.93 ? c : GREY} strokeWidth={4} />
          <rect x={408} y={232} width={44} height={96} rx={10} fill="none" stroke={a > 0.93 ? c : GREY} strokeWidth={4} />
          <line x1={420} y1={328} x2={420} y2={GY} stroke={GREY} strokeWidth={4} />
          <line x1={440} y1={328} x2={440} y2={GY} stroke={GREY} strokeWidth={4} />
          {/* 外套 */}
          <rect x={jx - 34} y={236} width={68} height={88} rx={10} fill={c} opacity={0.35 + 0.65 * a} />
          <line x1={jx} y1={236} x2={jx} y2={324} stroke={COLORS.bgDeep} strokeWidth={3} />
          <line x1={jx + 34} y1={280} x2={jx + 34 + 50} y2={280} stroke={c} strokeWidth={4} />
          <circle cx={jx + 84} cy={280} r={9} fill={COLORS.bgDeep} stroke={c} strokeWidth={4} />
          <Arrow x1={150} y1={150} x2={380} y2={150} p={clamp01(a * 1.3)} color={c} />
          <T x={265} y={126} text="拉到身上" size={26} color={c} op={fade(0.2)} />
        </g>
      );
    }
    // ---- ein:箱子拉进新家 ----
    case 'ein': {
      const cx = lerp(100, 440, a);
      return (
        <g>
          <Ground />
          <House x={340} w={200} color={c} label="新家" />
          <Car cx={100} cy={GY} s={S} color={CRATE} opacity={0.25} />
          <Car cx={cx} cy={GY} s={S} color={CRATE} />
          <Rope cx={cx} color={c} />
          <line x1={340} y1={150} x2={340} y2={GY} stroke={c} strokeWidth={6} />
          <Arrow x1={130} y1={262} x2={400} y2={262} p={clamp01(a * 1.3)} color={c} />
          <T x={235} y={238} text="拉进门" size={26} color={c} op={fade(0.2)} />
        </g>
      );
    }
    // ---- aus:箱子拉出旧家 ----
    case 'aus': {
      const cx = lerp(110, 440, a);
      return (
        <g>
          <Ground />
          <House x={20} w={200} color={c} label="旧家" />
          <Car cx={110} cy={GY} s={S} color={CRATE} opacity={0.25} />
          <Car cx={cx} cy={GY} s={S} color={CRATE} />
          <Rope cx={cx} color={c} />
          <line x1={220} y1={150} x2={220} y2={GY} stroke={c} strokeWidth={6} />
          <Arrow x1={140} y1={262} x2={400} y2={262} p={clamp01(a * 1.3)} color={c} />
          <T x={310} y={238} text="拉出门" size={26} color={c} op={fade(0.2)} />
        </g>
      );
    }
    // ---- auf:缆绳把箱子向上拉(电梯) ----
    case 'auf': {
      const cy = lerp(GY, 200, a);
      return (
        <g>
          <Ground />
          <rect x={200} y={100} width={160} height={GY - 100} fill="none" stroke={WALL} strokeWidth={4} strokeDasharray="10 8" />
          <circle cx={280} cy={96} r={18} fill={COLORS.bgDeep} stroke={c} strokeWidth={4} />
          <line x1={280} y1={114} x2={280} y2={cy - 72} stroke={c} strokeWidth={4} />
          <Car cx={280} cy={GY} s={S} color={CRATE} opacity={0.2} />
          <Car cx={280} cy={cy} s={S} color={CRATE} />
          <Arrow x1={110} y1={320} x2={110} y2={160} p={clamp01(a * 1.2)} color={c} />
          <T x={110} y={136} text="向上拉" size={26} color={c} op={fade(0.2)} />
        </g>
      );
    }
    // ---- um:箱子从旧家搬到新家 ----
    case 'um': {
      const cx = lerp(95, 465, a);
      const cy = GY - 80 * Math.sin(Math.PI * a);
      return (
        <g>
          <Ground />
          <House x={20} w={150} color={c} label="旧家" />
          <House x={390} w={150} color={c} label="新家" />
          <path d="M95 300 Q280 130 465 300" fill="none" stroke={c} strokeWidth={4} strokeDasharray="1 1"
            pathLength={1} strokeDashoffset={1 - clamp01(a * 1.2)} />
          <Car cx={95} cy={GY} s={S} color={CRATE} opacity={0.2} />
          <Car cx={cx} cy={cy} s={S} color={CRATE} />
          <T x={280} y={110} text="换个地方" size={26} color={c} op={fade(0.2)} />
        </g>
      );
    }
    // ---- ab:账单上被拉走一块 ----
    case 'ab': {
      const dx = a * 120;
      const dy = a * 130;
      const rot = a * 24;
      return (
        <g>
          <Ground />
          <rect x={60} y={170} width={270} height={64} rx={6} fill={`${c}22`} stroke={c} strokeWidth={4} />
          <T x={195} y={212} text="总价" size={24} color={c} />
          <g transform={`translate(${dx},${dy}) rotate(${rot} 330 202)`}>
            <rect x={330} y={170} width={100} height={64} rx={6} fill={c} opacity={0.8} />
            <T x={380} y={212} text="−" size={34} color={COLORS.bgDeep} />
            <line x1={430} y1={202} x2={470} y2={202} stroke={c} strokeWidth={4} />
            <circle cx={479} cy={202} r={9} fill={COLORS.bgDeep} stroke={c} strokeWidth={4} />
          </g>
          <T x={280} y={130} text="扣掉一块" size={26} color={c} op={fade(0.2)} />
        </g>
      );
    }
    // ---- vor:一个箱子被拉到队伍最前面 ----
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
          <Car cx={cx} cy={cy} s={S} color={CRATE} />
          <T x={275} y={106} text="拉到最前面" size={26} color={c} op={fade(0.2)} />
        </g>
      );
    }
    // ---- zu:两片帘子拉拢合上 ----
    case 'zu': {
      const w = lerp(20, 130, a);
      return (
        <g>
          <Ground />
          <line x1={110} y1={130} x2={450} y2={130} stroke={COLORS.ink} strokeWidth={5} />
          <rect x={110} y={130} width={w} height={GY - 130} fill={c} opacity={0.55} />
          <rect x={450 - w} y={130} width={w} height={GY - 130} fill={c} opacity={0.55} />
          <Arrow x1={60} y1={250} x2={118 + w * 0.5} y2={250} p={clamp01(a * 1.3)} color={c} />
          <Arrow x1={500} y1={250} x2={442 - w * 0.5} y2={250} p={clamp01(a * 1.3)} color={c} />
          <T x={280} y={106} text="拉拢合上" size={26} color={c} op={fade(0.2)} />
        </g>
      );
    }
    // ---- nach:前面的拉着后面的箱子 ----
    case 'nach': {
      const lead = lerp(340, 470, a);
      const follow = lerp(110, 240, a);
      return (
        <g>
          <Ground />
          <Car cx={follow - 70} cy={GY} s={S} color={CRATE} opacity={0.18} />
          <line x1={follow + RING_DX} y1={GY + RING_DY} x2={lead - 52} y2={GY + RING_DY} stroke={c} strokeWidth={4} />
          <Car cx={lead} cy={GY} s={S} color={GREY} />
          <Car cx={follow} cy={GY} s={S} color={CRATE} />
          <Arrow x1={70} y1={250} x2={240} y2={250} p={clamp01(a * 1.3)} color={c} />
          <T x={155} y={226} text="拖在后面" size={26} color={c} op={fade(0.2)} />
        </g>
      );
    }
    // ---- mit:两个人同拉一根绳 ----
    case 'mit': {
      const cx = lerp(110, 290, a);
      return (
        <g>
          <Ground />
          <Car cx={110} cy={GY} s={S} color={CRATE} opacity={0.25} />
          <Car cx={cx} cy={GY} s={S} color={CRATE} />
          <Rope cx={cx} color={c} len={90} dy={-46} />
          <Rope cx={cx} color={COLORS.ink} len={90} dy={14} />
          <Arrow x1={60} y1={170} x2={500} y2={170} p={clamp01(a * 1.2)} color={c} />
          <T x={280} y={140} text="一起拉" size={26} color={c} op={fade(0.1)} />
        </g>
      );
    }
  }
};

