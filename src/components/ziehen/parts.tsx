import React from 'react';
import {COLORS} from '../../theme';

export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;
export const clamp01 = (v: number): number => Math.min(1, Math.max(0, v));

export type Head = {x: number; color: string; ring?: number};

// 箱子:ziehen 的"被拉物"。沿用 fahren 的 Car 签名(各舞台通用),以"箱底中心"为定位点(cx, cy)。
// 局部坐标:宽 70、高 48,底部中心 = (35, 35)。heads 参数保留但不使用。
export const Car: React.FC<{
  cx: number;
  cy: number;
  s?: number;
  rot?: number;
  color?: string;
  opacity?: number;
  heads?: Head[];
}> = ({cx, cy, s = 1.5, rot = 0, color = COLORS.stem, opacity = 1}) => (
  <g transform={`translate(${cx},${cy}) rotate(${rot}) scale(${s}) translate(-35,-35)`} opacity={opacity}>
    <rect x={2} y={-13} width={66} height={48} rx={6} fill={color} />
    <rect x={2} y={-1} width={66} height={7} fill={COLORS.bgDeep} opacity={0.35} />
    <rect x={30} y={-13} width={10} height={48} fill={COLORS.bgDeep} opacity={0.25} />
    <circle cx={69} cy={11} r={5} fill="none" stroke={COLORS.ink} strokeWidth={2.5} />
  </g>
);

// 带箭头的线段,p = 0..1 为已画出的比例
export const Arrow: React.FC<{
  x1: number; y1: number; x2: number; y2: number;
  p: number; color: string; w?: number; dashed?: boolean;
}> = ({x1, y1, x2, y2, p, color, w = 5, dashed = false}) => {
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

export const T: React.FC<{
  x: number; y: number; text: string; color?: string; size?: number;
  anchor?: 'start' | 'middle' | 'end'; weight?: number; op?: number;
}> = ({x, y, text, color = COLORS.ink, size = 22, anchor = 'middle', weight = 700, op = 1}) => (
  <text x={x} y={y} fill={color} fontSize={size} fontWeight={weight} textAnchor={anchor} opacity={op}>
    {text}
  </text>
);
