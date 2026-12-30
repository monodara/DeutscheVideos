import React from 'react';
import {useCurrentFrame, useVideoConfig, spring, interpolate} from 'remotion';
import {COLORS, FONT} from '../theme';
import type {Morpheme} from '../data/words';
import {prefixInk} from '../data/prefixes';

export const chipColors = (m: Morpheme): {bg: string; border: string; text: string} => {
  if (m.kind === 'prefix') {
    const c = m.prefix ? prefixInk(m.prefix) : COLORS.prefix.blackGold;
    return {bg: `${c}26`, border: c, text: '#FFFFFF'};
  }
  if (m.kind === 'stem') return {bg: `${COLORS.stem}22`, border: COLORS.stem, text: '#FFFFFF'};
  if (m.kind === 'suffix') return {bg: `${COLORS.suffix}22`, border: COLORS.suffix, text: '#FFFFFF'};
  if (m.kind === 'ge') return {bg: `${COLORS.ge}26`, border: COLORS.ge, text: '#FFFFFF'};
  return {bg: 'rgba(255,255,255,0.05)', border: 'rgba(255,255,255,0.35)', text: COLORS.inkDim};
};

// 语素芯片:一张卡片的基础积木
export const Chip: React.FC<{m: Morpheme; delay?: number; big?: boolean}> = ({m, delay = 0, big = false}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame: frame - delay, fps, config: {damping: 12, stiffness: 130}, durationInFrames: 18});
  const st = chipColors(m);
  return (
    <div
      style={{
        transform: `scale(${interpolate(s, [0, 1], [0.4, 1])})`,
        opacity: s,
        background: st.bg,
        border: `3px solid ${st.border}`,
        color: st.text,
        borderRadius: 12,
        padding: big ? '8px 26px' : '4px 18px',
        fontFamily: FONT.sans,
        fontWeight: 800,
        fontSize: big ? 60 : 42,
        letterSpacing: 1,
        boxShadow: `0 0 26px ${st.border}30`,
        whiteSpace: 'nowrap',
      }}
    >
      {m.t}
    </div>
  );
};

// 芯片流水排:逐个弹入,中间用 · 连接
export const ChipRow: React.FC<{morphemes: Morpheme[]; delay?: number; big?: boolean}> = ({
  morphemes, delay = 0, big = false,
}) => {
  const frame = useCurrentFrame();
  return (
    <div style={{display: 'flex', alignItems: 'center', gap: big ? 16 : 10}}>
      {morphemes.map((m, i) => {
        const d = delay + i * 5;
        const dotOp = interpolate(frame, [d + 2, d + 8], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
        return (
          <React.Fragment key={`${m.t}-${i}`}>
            {i > 0 && (
              <span style={{color: COLORS.inkDim, fontSize: big ? 40 : 30, fontWeight: 700, opacity: dotOp}}>·</span>
            )}
            <Chip m={m} delay={d} big={big} />
          </React.Fragment>
        );
      })}
    </div>
  );
};
