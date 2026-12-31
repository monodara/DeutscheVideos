import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';
import { COLORS } from '../../theme';
import { ARTICLE_COLOR, S3_MORE, S3_OUTRO, S3_SEGMENTS, S3_SHOTS, STELLEN_PIPES, type Cue } from '../../data/stellen';
import { DetailPanel, panelEnvelope } from './DetailPanel';
import { OverviewMap, type PipeVis } from './OverviewMap';
import { Subtitle } from './Subtitle';
import { T, clamp01, lerp } from './parts';

// ============ S3 A 区 ============
// 开场:管道逐根伸出 → 十一个镜头逐根放大(时长由配音决定)→ 收尾:回总览,名词逐个点亮,
// s3.outro.more 时叠一张"还有"卡(zusammenstellen 不计入、冷门 beistellen 计入)。
// 段落起点见 src/data/stellen.ts 的 S3_SEGMENTS。局部坐标 1600×900。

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

  // ---- 每根管的可视状态 ----
  const vis: PipeVis[] = STELLEN_PIPES.map((_, i) => {
    const draw = clamp01((frame - (30 + i * 24)) / 36);
    const label = clamp01((frame - (54 + i * 24)) / 18);
    const sh = SHOT_SEGS[i];
    let light = 0.4;
    if (frame >= sh.start) {
      light = frame < sh.start + sh.laid.duration ? lerp(0.4, 1, clamp01((frame - sh.start) / 10)) : 0.7;
    }
    let noun = 0;
    if (frame >= OUTRO.start) {
      light = lerp(light, 0.95, clamp01((frame - OUTRO.start) / 12));
      noun = clamp01((frame - (OUTRO.start + 12 + i * 14)) / 14);
    }
    return { draw, label, light, noun };
  });

  const machine = clamp01(frame / 20);
  const overviewOpacity = 1 - 0.65 * e;

  // ---- 放大帧的变换:从管口推到全屏(fast 只推到 62%)----
  let panelTransform = '';
  let panelOpacity = 0;
  if (shot) {
    const peak = PEAK_SCALE[shot.pipe.tempo];
    const sc = lerp(0.2, peak, e);
    const origin = shot.pipe.tempo === 'fast' ? CENTER : shot.pipe.geom.end;
    const cx = lerp(origin.x, CENTER.x, e);
    const cy = lerp(origin.y, CENTER.y, e);
    panelTransform = `translate(${cx},${cy}) scale(${sc}) translate(${-CENTER.x},${-CENTER.y})`;
    panelOpacity = Math.min(1, e * 2.5);
  }

  const titleOp = interpolate(frame, [0, 15], [0, 1], { extrapolateRight: 'clamp' });
  const cues: Cue[] = seg.laid.cues;
  const outroF = frame - OUTRO.start;
  const moreIn = S3_OUTRO.start['s3.outro.more'];
  const moreOut = S3_OUTRO.start['s3.outro.drift'];
  const moreP = outroF < 0 ? 0 : Math.min(clamp01((outroF - moreIn) / 12), 1 - clamp01((outroF - moreOut) / 12));

  return (
    <g>
      <defs>
        <pattern id="g24" width={24} height={24} patternUnits="userSpaceOnUse">
          <path d="M24 0H0V24" fill="none" stroke={COLORS.grid} strokeWidth={1} />
        </pattern>
      </defs>

      <g opacity={overviewOpacity}>
        <text x={40} y={64} fontSize={34} fontWeight={800} fill={COLORS.ink} opacity={titleOp}>
          E08 · <tspan fill={COLORS.stem}>stellen</tspan> 造词厂 · A 区
        </text>
        <text x={40} y={96} fontSize={20} fill={COLORS.inkDim} opacity={titleOp}>
          {STELLEN_PIPES.length} 根可分管道,每根是一种摆法
        </text>
        <OverviewMap vis={vis} machine={machine} />
      </g>

      {/* 收尾"还有"卡:s3.outro.more 时出现,下一句淡出 */}
      {moreP > 0 && (
        <g opacity={moreP}>
          <rect x={430} y={560} width={740} height={150} rx={16} fill={COLORS.bgDeep} stroke={COLORS.inkDim} strokeWidth={2} />
          {S3_MORE.map((m, k) => (
            <g key={m.verb}>
              <text x={460} y={614 + k * 56} fontSize={26} fontWeight={700} fill={COLORS.ink}>
                {m.verb} <tspan fill={COLORS.inkDim}>→</tspan> <tspan fill={ARTICLE_COLOR.die}>die</tspan> {m.noun}
                <tspan fill={COLORS.inkDim} fontSize={22}> {m.glossZh}</tspan>
              </text>
              <T x={1150} y={614 + k * 56} text={m.counted ? '冷门 · 计入' : '不计入'} size={18} weight={600}
                color={COLORS.inkDim} anchor="end" />
            </g>
          ))}
        </g>
      )}

      {shot && (
        <g transform={panelTransform} opacity={panelOpacity}>
          <DetailPanel pipe={shot.pipe} laid={shot.laid} f={f} frame={frame} />
        </g>
      )}

      <Subtitle cues={cues} tSec={f / 30} />
    </g>
  );
};
