import React from 'react';
import { AbsoluteFill, Sequence, interpolate, useCurrentFrame } from 'remotion';
import voiceoverManifest from '../data/ziehen-voiceover.json';
import { VoiceoverTrack } from '../components/VoiceoverTrack';
import { Blueprint } from '../components/Blueprint';
import { SeparationMoment } from '../components/SeparationMoment';
import { OverviewMap, type PipeVis } from '../components/ziehen/OverviewMap';
import { DetailPanel, panelEnvelope } from '../components/ziehen/DetailPanel';
import { clamp01, lerp } from '../components/ziehen/parts';
import { Subtitle } from '../components/ziehen/Subtitle';
import { BlackBoxStage, S5_DURATION } from '../components/ziehen/BlackBoxStage';
import { DualPipeStage, S6_DURATION } from '../components/ziehen/DualPipeStage';
import { NominalizerStage, S7_DURATION } from '../components/ziehen/NominalizerStage';
import { OpeningStage } from '../components/ziehen/OpeningStage';
import { MachineStage } from '../components/ziehen/MachineStage';
import { ZoneMapStage } from '../components/ziehen/ZoneMapStage';
import { RecapStage } from '../components/ziehen/RecapStage';
import {
  ZIEHEN_PIPES, NARRATION_S0, S0_DURATION, NARRATION_S1, S1_DURATION, NARRATION_S2, S2_DURATION, NARRATION_S8, S8_DURATION, NARRATION_INTRO, NARRATION_OUTRO, NARRATION_S5, NARRATION_S6, NARRATION_S7, NARRATION_SEP,
  SEP_WORD_ID, TEMPO_FRAMES, type Cue,
} from '../data/ziehen';
import { COLORS, FONT } from '../theme';

// ============ E05 · ziehen 造词厂 —— 目前实现 S3(A 区)+ S4(拆装时刻)============
// S3a 总览:管道逐根伸出  →  S3b 逐根放大(按词频分档)  →  S3c 回总览,名词点亮
// S4  拆装时刻:ausziehen 的错位 → 跳尾 → 完成时 ge 三明治(复用 SeparationMoment)

const S3A = 360; // 12s:总览 + 逐根伸出,留出开场旁白
const S3C = 240; // 8s:回总览,名词逐个点亮

type Shot = { start: number; dur: number };
const SHOTS: Shot[] = [];
{
  let t = S3A;
  for (const p of ZIEHEN_PIPES) {
    const dur = TEMPO_FRAMES[p.tempo];
    SHOTS.push({ start: t, dur });
    t += dur;
  }
}
const S3C_START = SHOTS[SHOTS.length - 1].start + SHOTS[SHOTS.length - 1].dur;
export const S3_DURATION = S3C_START + S3C;
export const S4_DURATION = 720; // SeparationMoment 固定 24s
export const E05_DURATION = S0_DURATION + S1_DURATION + S2_DURATION + S3_DURATION + S4_DURATION + S5_DURATION + S6_DURATION + S7_DURATION + S8_DURATION;

const PEAK_SCALE = { normal: 1, medium: 1, fast: 0.62 } as const;
const CENTER = { x: 800, y: 450 };

const S3AZone: React.FC = () => {
  const frame = useCurrentFrame();

  // ---- 当前镜头(放大帧)----
  const shotIdx = SHOTS.findIndex((s) => frame >= s.start && frame < s.start + s.dur);
  const pipe = shotIdx >= 0 ? ZIEHEN_PIPES[shotIdx] : null;
  const f = shotIdx >= 0 ? frame - SHOTS[shotIdx].start : 0;
  const e = pipe ? panelEnvelope(pipe.tempo, f) : 0;

  // ---- 每根管的可视状态 ----
  const vis: PipeVis[] = ZIEHEN_PIPES.map((_, i) => {
    const draw = clamp01((frame - (30 + i * 24)) / 36);
    const label = clamp01((frame - (54 + i * 24)) / 18);
    const sh = SHOTS[i];
    let light = 0.4;
    if (frame >= sh.start) {
      light = frame < sh.start + sh.dur ? lerp(0.4, 1, clamp01((frame - sh.start) / 10)) : 0.7;
    }
    let noun = 0;
    if (frame >= S3C_START) {
      light = lerp(light, 0.95, clamp01((frame - S3C_START) / 12));
      noun = clamp01((frame - (S3C_START + 12 + i * 14)) / 14);
    }
    return { draw, label, light, noun };
  });

  const machine = clamp01(frame / 20);
  const overviewOpacity = 1 - 0.65 * e;

  // ---- 放大帧的变换:从管口缩略图推到全屏(fast 只推到 62%)----
  let panelTransform = '';
  let panelOpacity = 0;
  if (pipe) {
    const peak = PEAK_SCALE[pipe.tempo];
    const sc = lerp(0.2, peak, e);
    const origin = pipe.tempo === 'fast' ? CENTER : pipe.end;
    const cx = lerp(origin.x, CENTER.x, e);
    const cy = lerp(origin.y, CENTER.y, e);
    panelTransform = `translate(${cx},${cy}) scale(${sc}) translate(${-CENTER.x},${-CENTER.y})`;
    panelOpacity = Math.min(1, e * 2.5);
  }

  const titleOp = interpolate(frame, [0, 15], [0, 1], { extrapolateRight: 'clamp' });

  // ---- 字幕:按当前所在段落取旁白条与段内秒数 ----
  let cues: Cue[] = [];
  let tSec = 0;
  if (frame < S3A) {
    cues = NARRATION_INTRO;
    tSec = frame / 30;
  } else if (pipe) {
    cues = pipe.narration;
    tSec = f / 30;
  } else if (frame >= S3C_START) {
    cues = NARRATION_OUTRO;
    tSec = (frame - S3C_START) / 30;
  }

  return (
    <Blueprint sheet="BLATT 05-A">
      <AbsoluteFill>
        <svg viewBox="0 0 1600 900" width={1920} height={1080} style={{ fontFamily: FONT.sans }}>
          <defs>
            <pattern id="g24" width={24} height={24} patternUnits="userSpaceOnUse">
              <path d="M24 0H0V24" fill="none" stroke={COLORS.grid} strokeWidth={1} />
            </pattern>
          </defs>

          <g opacity={overviewOpacity}>
            <text x={40} y={64} fontSize={34} fontWeight={800} fill={COLORS.ink} opacity={titleOp}>
              E05 · <tspan fill={COLORS.stem}>ziehen</tspan> 造词厂 · A 区
            </text>
            <text x={40} y={96} fontSize={20} fill={COLORS.inkDim} opacity={titleOp}>
              10 根可分管道,每根指向不同的方向
            </text>
            <OverviewMap vis={vis} machine={machine} />
          </g>

          {pipe && (
            <g transform={panelTransform} opacity={panelOpacity}>
              <DetailPanel pipe={pipe} f={f} frame={frame} />
            </g>
          )}

          <Subtitle cues={cues} tSec={tSec} />
        </svg>
      </AbsoluteFill>
    </Blueprint>
  );
};

// ---- S4 拆装时刻:复用 SeparationMoment,叠一层字幕 ----
const S4Separation: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <SeparationMoment wordId={SEP_WORD_ID} sheet="BLATT 05-S4" />
      <AbsoluteFill>
        <svg viewBox="0 0 1600 900" width={1920} height={1080} style={{ fontFamily: FONT.sans }}>
          <Subtitle cues={NARRATION_SEP} tSec={frame / 30} />
        </svg>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---- S5 B 区黑盒 ----
const S5BlackBoxes: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <Blueprint sheet="BLATT 05-B">
      <AbsoluteFill>
        <svg viewBox="0 0 1600 900" width={1920} height={1080} style={{ fontFamily: FONT.sans }}>
          <BlackBoxStage />
          <Subtitle cues={NARRATION_S5} tSec={frame / 30} />
        </svg>
      </AbsoluteFill>
    </Blueprint>
  );
};

// ---- S6 C 区双面管 ----
const S6DualPipes: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <Blueprint sheet="BLATT 05-C">
      <AbsoluteFill>
        <svg viewBox="0 0 1600 900" width={1920} height={1080} style={{ fontFamily: FONT.sans }}>
          <DualPipeStage />
          <Subtitle cues={NARRATION_S6} tSec={frame / 30} />
        </svg>
      </AbsoluteFill>
    </Blueprint>
  );
};

// ---- S7 名词化车间 ----
const S7Nominalizer: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <Blueprint sheet="BLATT 05-N">
      <AbsoluteFill>
        <svg viewBox="0 0 1600 900" width={1920} height={1080} style={{ fontFamily: FONT.sans }}>
          <NominalizerStage />
          <Subtitle cues={NARRATION_S7} tSec={frame / 30} />
        </svg>
      </AbsoluteFill>
    </Blueprint>
  );
};

// ---- S0 冷开场 ----
const S0Opening: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <Blueprint sheet="BLATT 05-0">
      <AbsoluteFill>
        <svg viewBox="0 0 1600 900" width={1920} height={1080} style={{ fontFamily: FONT.sans }}>
          <OpeningStage />
          <Subtitle cues={NARRATION_S0} tSec={frame / 30} />
        </svg>
      </AbsoluteFill>
    </Blueprint>
  );
};

// ---- S1 造词机 ----
const S1Machine: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <Blueprint sheet="BLATT 05-1">
      <AbsoluteFill>
        <svg viewBox="0 0 1600 900" width={1920} height={1080} style={{ fontFamily: FONT.sans }}>
          <MachineStage />
          <Subtitle cues={NARRATION_S1} tSec={frame / 30} />
        </svg>
      </AbsoluteFill>
    </Blueprint>
  );
};

// ---- S2 三区地图 ----
const S2ZoneMap: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <Blueprint sheet="BLATT 05-2">
      <AbsoluteFill>
        <svg viewBox="0 0 1600 900" width={1920} height={1080} style={{ fontFamily: FONT.sans }}>
          <ZoneMapStage />
          <Subtitle cues={NARRATION_S2} tSec={frame / 30} />
        </svg>
      </AbsoluteFill>
    </Blueprint>
  );
};

// ---- S8 回顾与预告 ----
const S8Recap: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <Blueprint sheet="BLATT 05-Z">
      <AbsoluteFill>
        <svg viewBox="0 0 1600 900" width={1920} height={1080} style={{ fontFamily: FONT.sans }}>
          <RecapStage />
          <Subtitle cues={NARRATION_S8} tSec={frame / 30} />
        </svg>
      </AbsoluteFill>
    </Blueprint>
  );
};

export const E05Ziehen: React.FC = () => {
  const s1 = S0_DURATION;
  const s2 = s1 + S1_DURATION;
  const s3 = s2 + S2_DURATION;
  const s4 = s3 + S3_DURATION;
  const s5 = s4 + S4_DURATION;
  const s6 = s5 + S5_DURATION;
  const s7 = s6 + S6_DURATION;
  const s8 = s7 + S7_DURATION;
  return (
    <AbsoluteFill>
      <Sequence durationInFrames={S0_DURATION}><S0Opening /></Sequence>
      <Sequence from={s1} durationInFrames={S1_DURATION}><S1Machine /></Sequence>
      <Sequence from={s2} durationInFrames={S2_DURATION}><S2ZoneMap /></Sequence>
      <Sequence from={s3} durationInFrames={S3_DURATION}><S3AZone /></Sequence>
      <Sequence from={s4} durationInFrames={S4_DURATION}><S4Separation /></Sequence>
      <Sequence from={s5} durationInFrames={S5_DURATION}><S5BlackBoxes /></Sequence>
      <Sequence from={s6} durationInFrames={S6_DURATION}><S6DualPipes /></Sequence>
      <Sequence from={s7} durationInFrames={S7_DURATION}><S7Nominalizer /></Sequence>
      <Sequence from={s8} durationInFrames={S8_DURATION}><S8Recap /></Sequence>
      <VoiceoverTrack entries={voiceoverManifest} folder="ziehen" />
    </AbsoluteFill>
  );
};
