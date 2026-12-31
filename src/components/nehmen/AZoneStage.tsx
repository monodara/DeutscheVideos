import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';
import { COLORS } from '../../theme';
import { A_PIPES, S3_OUTRO, S3_SEGMENTS, S3_SHOTS, type Cue } from '../../data/nehmen';
import { DetailPanel, panelEnvelope } from './DetailPanel';
import { OverviewMap, type PipeVis } from './OverviewMap';
import { Subtitle } from './Subtitle';
import { clamp01, lerp } from './parts';

// ============ S3 A 区 + X 区 ============
// 开场:14 根管道逐根伸出 → 14 个 A 区镜头 + 2 个 X 区镜头逐根放大(时长由配音决定)→
// 收尾:回总览,名词逐根点亮;s3.outro.drift 时漂移的名词变金色,s3.outro.rare 时少用的变暗。
// X 区不在总览上,镜头从画面中央推出。段落起点见 src/data/nehmen.ts 的 S3_SEGMENTS。局部坐标 1600×900。

const PEAK_SCALE = { normal: 1, medium: 1, fast: 0.62 } as const;
const CENTER = { x: 800, y: 450 };

const SHOT_SEGS = S3_SEGMENTS.filter((s) => s.key !== 'intro' && s.key !== 'outro');
const OUTRO = S3_SEGMENTS[S3_SEGMENTS.length - 1];
const INTRO = S3_SEGMENTS[0];

export const AZoneStage: React.FC = () => {
  const frame = useCurrentFrame();

  // ---- 当前所在段落 ----
  const seg = [...S3_SEGMENTS].reverse().find((s) => frame >= s.start) ?? INTRO;
  const shotIdx = SHOT_SEGS.indexOf(seg);
  const shot = shotIdx >= 0 ? S3_SHOTS[shotIdx] : null;
  const f = frame - seg.start;
  const e = shot ? panelEnvelope(shot.pipe.tempo, shot.laid.duration, f) : 0;

  // ---- A 区每根管的可视状态(镜头顺序与 A_PIPES 一致,X 区排在后面)----
  const outroF = frame - OUTRO.start;
  const driftAt = S3_OUTRO.start['s3.outro.drift'];
  const rareAt = S3_OUTRO.start['s3.outro.rare'];
  const vis: PipeVis[] = A_PIPES.map((_, i) => {
    const draw = clamp01((frame - (30 + i * 20)) / 36);
    const label = clamp01((frame - (54 + i * 20)) / 18);
    const sh = SHOT_SEGS[i];
    let light = 0.4;
    if (frame >= sh.start) {
      light = frame < sh.start + sh.laid.duration ? lerp(0.4, 1, clamp01((frame - sh.start) / 10)) : 0.7;
    }
    let noun = 0;
    if (outroF >= 0) {
      light = lerp(light, 0.95, clamp01(outroF / 12));
      noun = clamp01((outroF - (12 + i * 12)) / 14);
    }
    return {
      draw, label, light, noun,
      drift: outroF >= driftAt ? 1 : 0,
      rare: outroF >= 0 ? clamp01((outroF - rareAt) / 12) : 0,
    };
  });

  const machine = clamp01(frame / 20);
  const overviewOpacity = 1 - 0.65 * e;

  // ---- 放大帧的变换:从管口推到全屏(fast 只推到 62%,X 区从中央推出)----
  let panelTransform = '';
  let panelOpacity = 0;
  if (shot) {
    const peak = PEAK_SCALE[shot.pipe.tempo];
    const sc = lerp(0.2, peak, e);
    const origin = shot.pipe.tempo === 'fast' || !shot.pipe.geom ? CENTER : shot.pipe.geom.end;
    const cx = lerp(origin.x, CENTER.x, e);
    const cy = lerp(origin.y, CENTER.y, e);
    panelTransform = `translate(${cx},${cy}) scale(${sc}) translate(${-CENTER.x},${-CENTER.y})`;
    panelOpacity = Math.min(1, e * 2.5);
  }

  const titleOp = interpolate(frame, [0, 15], [0, 1], { extrapolateRight: 'clamp' });
  const cues: Cue[] = seg.laid.cues;

  return (
    <g>
      <defs>
        <pattern id="g24" width={24} height={24} patternUnits="userSpaceOnUse">
          <path d="M24 0H0V24" fill="none" stroke={COLORS.grid} strokeWidth={1} />
        </pattern>
      </defs>

      <g opacity={overviewOpacity}>
        <text x={40} y={64} fontSize={34} fontWeight={800} fill={COLORS.ink} opacity={titleOp}>
          E10 · <tspan fill={COLORS.stem}>nehmen</tspan> 造词厂 · A 区
        </text>
        <text x={40} y={96} fontSize={20} fill={COLORS.inkDim} opacity={titleOp}>
          {A_PIPES.length} 根可分管道,每根末端一个名词槽:<tspan fill={COLORS.gender.die}>die -nahme</tspan>
        </text>
        <OverviewMap vis={vis} machine={machine} />
      </g>

      {shot && (
        <g transform={panelTransform} opacity={panelOpacity}>
          <DetailPanel pipe={shot.pipe} laid={shot.laid} f={f} frame={frame} />
        </g>
      )}

      <Subtitle cues={cues} tSec={f / 30} />
    </g>
  );
};
