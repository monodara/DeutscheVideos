import React from 'react';
import {useCurrentFrame, interpolate} from 'remotion';
import {COLORS} from '../theme';

// 管道:从 x0 伸向机床接口 socketX,progress 0..1
// 0~0.75 管身伸出,0.75~1 插头推入接口
export const Pipe: React.FC<{
  color: string;
  progress: number;
  y: number;
  x0?: number;
  socketX?: number;
}> = ({color, progress, y, x0 = 0, socketX = 1200}) => {
  const frame = useCurrentFrame();
  const fullLen = socketX - x0 - 88; // 预留插头+插入深度
  const len = interpolate(progress, [0, 0.75], [0, Math.max(fullLen, 0)], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp',
  });
  const plugX = interpolate(progress, [0.75, 1], [0, 34], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp',
  });
  const flowOffset = (frame * 4) % 28;

  return (
    <g>
      {len > 4 && (
        <rect x={x0} y={y - 15} width={len} height={30} rx={6} fill={`${color}1C`} stroke={color} strokeWidth={3} />
      )}
      {len > 40 && (
        <line
          x1={x0 + 10} y1={y} x2={x0 + len - 8} y2={y}
          stroke={color} strokeWidth={5} strokeLinecap="round"
          strokeDasharray="14 14" strokeDashoffset={-flowOffset} opacity={0.9}
        />
      )}
      {len > 60 && (
        <g transform={`translate(${x0 + len + plugX}, ${y})`}>
          <rect x={0} y={-23} width={40} height={46} rx={8} fill={COLORS.bgDeep} stroke={color} strokeWidth={3.5} />
          <rect x={40} y={-14} width={16} height={8} rx={2} fill={color} />
          <rect x={40} y={-4} width={16} height={8} rx={2} fill={color} />
          <rect x={40} y={6} width={16} height={8} rx={2} fill={color} />
        </g>
      )}
    </g>
  );
};

// 插入瞬间的闪光圆环
export const PlugFlash: React.FC<{x: number; y: number; color: string; t: number}> = ({x, y, color, t}) => {
  if (t <= 0 || t >= 1) return null;
  const r = interpolate(t, [0, 1], [16, 96]);
  const op = interpolate(t, [0, 0.25, 1], [0, 1, 0]);
  return <circle cx={x} cy={y} r={r} fill="none" stroke={color} strokeWidth={5} opacity={op} />;
};
