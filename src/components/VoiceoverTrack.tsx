import React from 'react';
import {Audio, Sequence, staticFile} from 'remotion';

// ---- 配音轨道:按 manifest 逐条铺 Audio,起点用 globalStartFrame,不依赖场景内部实现 ----
// manifest 来自 scripts/synth-voice.ts 的产出,复制到 src/data/<词干>-voiceover.json;
// 音频文件复制到 public/audio/<词干>/。超时/重叠情况见 out/audio/<词干>-report.txt。
export type VoiceoverEntry = {
  index: number;
  text: string;
  globalStartFrame: number;
  audioFile: string; // 形如 'out/audio/ziehen/000.mp3';为空表示合成失败
};

export const VoiceoverTrack: React.FC<{entries: VoiceoverEntry[]; folder: string}> = ({entries, folder}) => (
  <>
    {entries.map((e) => {
      if (!e.audioFile) return null; // 合成失败的条目跳过
      const fileName = e.audioFile.split('/').pop();
      return (
        <Sequence key={e.index} from={e.globalStartFrame}>
          <Audio src={staticFile(`audio/${folder}/${fileName}`)} />
        </Sequence>
      );
    })}
  </>
);
