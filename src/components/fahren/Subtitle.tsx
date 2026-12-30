import React from 'react';
import {COLORS} from '../../theme';
import type {Cue} from '../../data/fahren';
import {clamp01} from './parts';

// 当前应显示的字幕条:取 at <= t 的最后一条;段落结束后不再显示
export const cueAt = (cues: Cue[], tSec: number): {cue: Cue; since: number} | null => {
  let found: Cue | null = null;
  for (const c of cues) if (c.at <= tSec) found = c;
  return found ? {cue: found, since: tSec - found.at} : null;
};

// 粗略估算文字宽度(图纸空间):中日韩字符 1 倍字号,其他 0.55 倍
const textWidth = (s: string, size: number): number =>
  [...s].reduce((w, ch) => w + (ch.charCodeAt(0) > 0x2e80 ? size : size * 0.55), 0);

// 字幕条:图纸空间 1600×900,底部居中;宽度受图签限制,单条请控制在约 22 字以内
export const Subtitle: React.FC<{cues: Cue[]; tSec: number}> = ({cues, tSec}) => {
  const hit = cueAt(cues, tSec);
  if (!hit) return null;
  const size = 26;
  const w = textWidth(hit.cue.text, size) + 48;
  const op = clamp01(hit.since / 0.2);
  const cx = 800;
  const cy = 858;
  return (
    <g opacity={op}>
      <rect x={cx - w / 2} y={cy - 28} width={w} height={42} rx={21} fill={COLORS.bgDeep} fillOpacity={0.85}
        stroke={COLORS.line} strokeOpacity={0.25} />
      <text x={cx} y={cy + 1} fontSize={size} fontWeight={500} textAnchor="middle" fill={COLORS.ink}>
        {hit.cue.text}
      </text>
    </g>
  );
};
