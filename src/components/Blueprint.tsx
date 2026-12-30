import React from 'react';
import {AbsoluteFill, useCurrentFrame, interpolate} from 'remotion';
import {COLORS, FONT} from '../theme';

// 工程蓝图底板:深蓝网格 + 图框 + 角标 + 图签
export const Blueprint: React.FC<{
  children: React.ReactNode;
  sheet?: string; // 'BLATT 02'
  frameIn?: boolean; // 图框是否做描入动画
}> = ({children, sheet = 'BLATT 01', frameIn = false}) => {
  const frame = useCurrentFrame();
  const frameOpacity = frameIn ? interpolate(frame, [0, 20], [0, 1], {extrapolateRight: 'clamp'}) : 1;
  const corner = 28;

  const CornerTick: React.FC<{x: string | number; y: string | number; rx: 1 | -1; ry: 1 | -1}> = ({x, y, rx, ry}) => (
    <div
      style={{
        position: 'absolute', left: x, top: y, width: 26, height: 26,
        borderLeft: `3px solid ${COLORS.line}`, borderTop: `3px solid ${COLORS.line}`,
        transform: `scaleX(${rx}) scaleY(${ry})`, opacity: frameOpacity,
      }}
    />
  );

  return (
    <AbsoluteFill style={{background: COLORS.bg, fontFamily: FONT.sans, color: COLORS.ink}}>
      {/* 网格:细格 24px + 粗格 120px */}
      <AbsoluteFill
        style={{
          backgroundImage: `linear-gradient(${COLORS.grid} 1px, transparent 1px),
            linear-gradient(90deg, ${COLORS.grid} 1px, transparent 1px),
            linear-gradient(${COLORS.gridBold} 1px, transparent 1px),
            linear-gradient(90deg, ${COLORS.gridBold} 1px, transparent 1px)`,
          backgroundSize: '24px 24px, 24px 24px, 120px 120px, 120px 120px',
        }}
      />
      {/* 顶部渐晕 */}
      <AbsoluteFill
        style={{background: `radial-gradient(ellipse at 50% 40%, transparent 55%, ${COLORS.bgDeep} 130%)`}}
      />
      {/* 图框 */}
      <div
        style={{
          position: 'absolute', inset: corner,
          border: `2px solid ${COLORS.line}55`, borderRadius: 10, opacity: frameOpacity,
        }}
      />
      <CornerTick x={corner - 3} y={corner - 3} rx={1} ry={1} />
      <CornerTick x={`calc(100% - ${corner + 23}px)`} y={corner - 3} rx={-1} ry={1} />
      <CornerTick x={corner - 3} y={`calc(100% - ${corner + 23}px)`} rx={1} ry={-1} />
      <CornerTick x={`calc(100% - ${corner + 23}px)`} y={`calc(100% - ${corner + 23}px)`} rx={-1} ry={-1} />
      {/* 图签 */}
      <div
        style={{
          position: 'absolute', right: 56, bottom: 48,
          fontFamily: FONT.mono, color: COLORS.inkDim, fontSize: 20,
          letterSpacing: 3, display: 'flex', gap: 20, opacity: frameOpacity,
        }}
      >
        <span style={{color: COLORS.stem}}>WORTWERK</span>
        <span>·</span>
        <span>{sheet}</span>
        <span>·</span>
        <span>MASSSTAB 1:1</span>
      </div>
      {children}
    </AbsoluteFill>
  );
};
