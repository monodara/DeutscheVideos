import React from 'react';
import { COLORS } from '../../theme';

export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;
export const clamp01 = (v: number): number => Math.min(1, Math.max(0, v));

// 小人:站着的人(沿用 E06–E08)。以双脚中点 (x, y) 定位,身高约 120×s;
// rot 绕脚底旋转(-90 = 向左躺下),dashed = 虚线空位(人还没到)。
export const Person: React.FC<{
  x: number;
  y: number;
  s?: number;
  rot?: number;
  color?: string;
  op?: number;
  dashed?: boolean;
  arm?: 'down' | 'up' | 'side' | 'sideL'; // 手臂姿势:自然下垂 / 举起 / 向右平伸 / 向左平伸(扶人)
}> = ({ x, y, s = 1, rot = 0, color = COLORS.ink, op = 1, dashed = false, arm = 'down' }) => {
  const st = { stroke: color, strokeWidth: 5, strokeLinecap: 'round' as const, fill: 'none', strokeDasharray: dashed ? '6 6' : undefined };
  const arms =
    arm === 'up' ? 'M-24 -112 L0 -80 L24 -112'
      : arm === 'side' ? 'M-20 -58 L0 -80 L34 -78'
        : arm === 'sideL' ? 'M20 -58 L0 -80 L-34 -78'
          : 'M-20 -50 L0 -80 L20 -50';
  return (
    <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`} opacity={op}>
      <circle cx={0} cy={-104} r={15} {...st} />
      <line x1={0} y1={-89} x2={0} y2={-40} {...st} />
      <path d={arms} {...st} />
      <path d="M-16 0 L0 -40 L16 0" {...st} />
    </g>
  );
};

// 带箭头的线段,p = 0..1 为已画出的比例
export const Arrow: React.FC<{
  x1: number; y1: number; x2: number; y2: number;
  p: number; color: string; w?: number; dashed?: boolean;
}> = ({ x1, y1, x2, y2, p, color, w = 5, dashed = false }) => {
  if (p <= 0) return null;
  const x = lerp(x1, x2, p);
  const y = lerp(y1, y2, p);
  const ang = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI;
  return (
    <g>
      <line x1={x1} y1={y1} x2={x} y2={y} stroke={color} strokeWidth={w} strokeDasharray={dashed ? '4 6' : undefined} />
      <polygon points="-16,-9 0,0 -16,9" fill={color} transform={`translate(${x},${y}) rotate(${ang})`} />
    </g>
  );
};

// 椅子:(x, y) 为椅面左端往右 22×s 处(与 Seated 的髋部对齐),椅腿高 40×s
export const Chair: React.FC<{ x: number; y: number; s?: number; color?: string; op?: number }> = ({ x, y, s = 1, color = COLORS.inkDim, op = 1 }) => (
  <g transform={`translate(${x},${y}) scale(${s})`} opacity={op}>
    <path d="M-22 0H38M-22 0V-58M-22 0V40M38 0V40" stroke={color} strokeWidth={4} strokeLinecap="round" fill="none" />
  </g>
);

// 坐着的小人:(x, y) 为髋部,身体比例与 Person 一致;放在 Chair 上时 y = 椅面 y − 4×s
export const Seated: React.FC<{ x: number; y: number; s?: number; color?: string; op?: number }> = ({ x, y, s = 1, color = COLORS.ink, op = 1 }) => {
  const st = { stroke: color, strokeWidth: 5, strokeLinecap: 'round' as const, fill: 'none' };
  return (
    <g transform={`translate(${x},${y}) scale(${s})`} opacity={op}>
      <circle cx={0} cy={-66} r={15} {...st} />
      <line x1={0} y1={-51} x2={0} y2={0} {...st} />
      <path d="M0 -38 L20 -18" {...st} />
      <path d="M0 0 H34 V40" {...st} />
    </g>
  );
};

export const T: React.FC<{
  x: number; y: number; text: string; color?: string; size?: number;
  anchor?: 'start' | 'middle' | 'end'; weight?: number; op?: number;
}> = ({ x, y, text, color = COLORS.ink, size = 22, anchor = 'middle', weight = 700, op = 1 }) => (
  <text x={x} y={y} fill={color} fontSize={size} fontWeight={weight} textAnchor={anchor} opacity={op}>
    {text}
  </text>
);
