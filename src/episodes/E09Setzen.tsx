import React from 'react';
import { AbsoluteFill, Sequence, useCurrentFrame } from 'remotion';
import { Blueprint } from '../components/Blueprint';
import { SeparationMoment } from '../components/SeparationMoment';
import { VoiceoverTrack, type VoiceoverEntry } from '../components/VoiceoverTrack';
import { AZoneStage } from '../components/setzen/AZoneStage';
import { BlackBoxStage } from '../components/setzen/BlackBoxStage';
import { DualPipeStage } from '../components/setzen/DualPipeStage';
import { NominalizerStage } from '../components/setzen/NominalizerStage';
import { MachineStage } from '../components/setzen/MachineStage';
import { OpeningStage } from '../components/setzen/OpeningStage';
import { RecapStage } from '../components/setzen/RecapStage';
import { Subtitle } from '../components/setzen/Subtitle';
import { ZoneMapStage } from '../components/setzen/ZoneMapStage';
import { S0, S0_CUES, S1, S1_CUES, S2, S2_CUES, S3_DURATION, S3_SEGMENTS, S4, S4_CUES, S5, S5_CUES, S6, S6_CUES, S7, S7_CUES, S8, S8_CUES, SEP_WORD_ID, type Laid, type Segment, type VCue } from '../data/setzen';
import { FONT } from '../theme';

// ============ E09 · setzen 造词厂 ============
// 先配音,再定时长:每个场景的时长和节拍都由 src/data/setzen.ts 的 layout() 按实际配音推算。
// 已实现:S0–S8。

type SceneDef = { id: string; duration: number; segments: Segment[]; el: React.ReactNode };

const single = (laid: Laid, cues: VCue[]): Segment[] => [{ key: 'main', laid, cues, start: 0 }];

// 场景外壳:蓝图 + SVG 舞台;laid 不为空时叠字幕
const Stage: React.FC<{ sheet: string; laid?: Laid; children: React.ReactNode }> = ({ sheet, laid, children }) => {
  const frame = useCurrentFrame();
  return (
    <Blueprint sheet={sheet}>
      <AbsoluteFill>
        <svg viewBox="0 0 1600 900" width={1920} height={1080} style={{ fontFamily: FONT.sans }}>
          {children}
          {laid && <Subtitle cues={laid.cues} tSec={frame / 30} />}
        </svg>
      </AbsoluteFill>
    </Blueprint>
  );
};

// ---- S4 拆装时刻:SeparationMoment 自带蓝图,只叠一层字幕 ----
const S4Separation: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <SeparationMoment wordId={SEP_WORD_ID} sheet="BLATT 09-S4" endAt={S4.duration} />
      <AbsoluteFill>
        <svg viewBox="0 0 1600 900" width={1920} height={1080} style={{ fontFamily: FONT.sans }}>
          <Subtitle cues={S4.cues} tSec={frame / 30} />
        </svg>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const SCENES: SceneDef[] = [
  { id: 'S0', duration: S0.duration, segments: single(S0, S0_CUES), el: <Stage sheet="BLATT 09-0" laid={S0}><OpeningStage /></Stage> },
  { id: 'S1', duration: S1.duration, segments: single(S1, S1_CUES), el: <Stage sheet="BLATT 09-1" laid={S1}><MachineStage /></Stage> },
  { id: 'S2', duration: S2.duration, segments: single(S2, S2_CUES), el: <Stage sheet="BLATT 09-2" laid={S2}><ZoneMapStage /></Stage> },
  { id: 'S3', duration: S3_DURATION, segments: S3_SEGMENTS, el: <Stage sheet="BLATT 09-A"><AZoneStage /></Stage> },
  { id: 'S4', duration: S4.duration, segments: single(S4, S4_CUES), el: <S4Separation /> },
  { id: 'S5', duration: S5.duration, segments: single(S5, S5_CUES), el: <Stage sheet="BLATT 09-B" laid={S5}><BlackBoxStage /></Stage> },
  { id: 'S6', duration: S6.duration, segments: single(S6, S6_CUES), el: <Stage sheet="BLATT 09-C" laid={S6}><DualPipeStage /></Stage> },
  { id: 'S7', duration: S7.duration, segments: single(S7, S7_CUES), el: <Stage sheet="BLATT 09-N" laid={S7}><NominalizerStage /></Stage> },
  { id: 'S8', duration: S8.duration, segments: single(S8, S8_CUES), el: <Stage sheet="BLATT 09-R" laid={S8}><RecapStage /></Stage> },
];

const OFFSETS: number[] = [];
{
  let t = 0;
  for (const s of SCENES) {
    OFFSETS.push(t);
    t += s.duration;
  }
}
export const E09_DURATION = SCENES.reduce((sum, s) => sum + s.duration, 0);
export const E09_SCENE_STARTS: Record<string, number> = Object.fromEntries(SCENES.map((s, i) => [s.id, OFFSETS[i]]));

// 配音轨道:全局开始帧 = 场景起始帧 + 段落起始帧 + 该条在段落内的开始帧
const VOICE: VoiceoverEntry[] = SCENES.flatMap((s, i) =>
  s.segments.flatMap((seg) =>
    seg.cues.map((c) => ({
      index: 0,
      text: c.text,
      globalStartFrame: OFFSETS[i] + seg.start + seg.laid.start[c.id],
      audioFile: `public/audio/setzen/${c.id}.mp3`,
    })),
  ),
).map((e, k) => ({ ...e, index: k }));

export const E09Setzen: React.FC = () => (
  <AbsoluteFill>
    {SCENES.map((s, i) => (
      <Sequence key={s.id} from={OFFSETS[i]} durationInFrames={s.duration}>
        {s.el}
      </Sequence>
    ))}
    <VoiceoverTrack entries={VOICE} folder="setzen" />
  </AbsoluteFill>
);
