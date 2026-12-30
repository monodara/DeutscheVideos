// 导出某一集的旁白时间轴,供配音/TTS 工具使用。
// 用法: npx tsx scripts/export-timeline.ts <episode>
//   episode: ziehen (E05) | fahren (E04)
//
// 输出:
//   out/timeline-<episode>.json   结构化时间轴(机器读取)
//   out/timeline-<episode>.txt    人类可读 + 可直接喂 TTS 的分段文本

import {writeFileSync, mkdirSync} from 'fs';
import {join} from 'path';

const FPS = 30;

type Cue = {at: number; text: string};

type TimelineEntry = {
  scene: string;
  sceneLabel: string;
  globalStartSec: number;
  globalStartFrame: number;
  text: string;
};

function framesToTimecode(frames: number): string {
  const totalSec = frames / FPS;
  const m = Math.floor(totalSec / 60);
  const s = totalSec - m * 60;
  return `${String(m).padStart(2, '0')}:${s.toFixed(2).padStart(5, '0')}`;
}

type EpisodeConfig = {
  dataModule: string; // '../src/data/ziehen'
  episodeModule: string; // '../src/episodes/E05Ziehen'
  componentsDir: string; // '../src/components/ziehen'
  pipesExportName: string; // 'ZIEHEN_PIPES' | 'FAHREN_PIPES'
  sepLabel: string; // 'S4 拆装时刻(ausziehen)'
};

const EPISODES: Record<string, EpisodeConfig> = {
  ziehen: {
    dataModule: '../src/data/ziehen',
    episodeModule: '../src/episodes/E05Ziehen',
    componentsDir: '../src/components/ziehen',
    pipesExportName: 'ZIEHEN_PIPES',
    sepLabel: 'S4 拆装时刻(ausziehen)',
  },
  fahren: {
    dataModule: '../src/data/fahren',
    episodeModule: '../src/episodes/E04Fahren',
    componentsDir: '../src/components/fahren',
    pipesExportName: 'FAHREN_PIPES',
    sepLabel: 'S4 拆装时刻(abfahren)',
  },
};

async function buildTimeline(episode: string): Promise<TimelineEntry[]> {
  const cfg = EPISODES[episode];
  const data = await import(cfg.dataModule);
  const {
    S0_DURATION, NARRATION_S0,
    S1_DURATION, NARRATION_S1,
    S2_DURATION, NARRATION_S2,
    NARRATION_S8,
    NARRATION_INTRO, NARRATION_OUTRO,
    NARRATION_SEP, NARRATION_S5, NARRATION_S6, NARRATION_S7,
    TEMPO_FRAMES,
  } = data as any;
  const PIPES = (data as any)[cfg.pipesExportName];

  // 复刻 E0nXxx.tsx 里的帧偏移计算(S3A/S3C 两段固定,中间按 tempo 累加各管道)
  const S3A = 360;
  const S3C = 240;
  type Shot = {start: number; dur: number; pipe: any};
  const shots: Shot[] = [];
  {
    let t = S3A;
    for (const p of PIPES) {
      const dur = TEMPO_FRAMES[p.tempo];
      shots.push({start: t, dur, pipe: p});
      t += dur;
    }
  }
  const S3C_START = shots[shots.length - 1].start + shots[shots.length - 1].dur;

  // S3/S4 的真实时长从 episode 模块取,S5/S6/S7 从各自 Stage 组件取,确保与实际渲染帧数一致
  const episodeMod = await import(cfg.episodeModule);
  const {S4_DURATION: S4D} = episodeMod as any;
  const stageMod5 = await import(`${cfg.componentsDir}/BlackBoxStage`);
  const stageMod6 = await import(`${cfg.componentsDir}/DualPipeStage`);
  const stageMod7 = await import(`${cfg.componentsDir}/NominalizerStage`);
  const S5D = (stageMod5 as any).S5_DURATION;
  const S6D = (stageMod6 as any).S6_DURATION;
  const S7D = (stageMod7 as any).S7_DURATION;

  const s1 = S0_DURATION;
  const s2 = s1 + S1_DURATION;
  const s3 = s2 + S2_DURATION;
  const s4 = s3 + S3C_START + S3C;
  const s5 = s4 + S4D;
  const s6 = s5 + S5D;
  const s7 = s6 + S6D;
  const s8 = s7 + S7D;

  const entries: TimelineEntry[] = [];
  const push = (scene: string, sceneLabel: string, sceneStartFrame: number, cues: Cue[]) => {
    for (const c of cues) {
      const globalFrame = sceneStartFrame + Math.round(c.at * FPS);
      entries.push({
        scene,
        sceneLabel,
        globalStartSec: globalFrame / FPS,
        globalStartFrame: globalFrame,
        text: c.text,
      });
    }
  };

  push('S0', 'S0 冷开场', 0, NARRATION_S0);
  push('S1', 'S1 造词机', s1, NARRATION_S1);
  push('S2', 'S2 三区地图', s2, NARRATION_S2);
  push('S3-intro', 'S3 A区 · 开场', s3, NARRATION_INTRO);
  for (const shot of shots) {
    push(`S3-${shot.pipe.id}`, `S3 A区 · ${shot.pipe.verb}`, s3 + shot.start, shot.pipe.narration);
  }
  push('S3-outro', 'S3 A区 · 收尾', s3 + S3C_START, NARRATION_OUTRO);
  push('S4', cfg.sepLabel, s4, NARRATION_SEP);
  push('S5', 'S5 B区黑盒', s5, NARRATION_S5);
  push('S6', 'S6 C区双面管', s6, NARRATION_S6);
  push('S7', 'S7 名词化车间', s7, NARRATION_S7);
  push('S8', 'S8 回顾与预告', s8, NARRATION_S8);

  entries.sort((a, b) => a.globalStartFrame - b.globalStartFrame);
  return entries;
}

async function main() {
  const episode = process.argv[2] ?? 'ziehen';
  if (!EPISODES[episode]) {
    console.error(`暂不支持 episode="${episode}"，目前支持: ${Object.keys(EPISODES).join(', ')}`);
    process.exit(1);
  }

  const entries = await buildTimeline(episode);

  const outDir = join(__dirname, '..', 'out');
  mkdirSync(outDir, {recursive: true});

  const jsonPath = join(outDir, `timeline-${episode}.json`);
  writeFileSync(jsonPath, JSON.stringify(entries, null, 2), 'utf-8');

  const EPISODE_LABEL: Record<string, string> = {ziehen: 'E05 ziehen', fahren: 'E04 fahren'};
  const lines: string[] = [];
  lines.push(`# ${EPISODE_LABEL[episode] ?? episode} 旁白时间轴`);
  lines.push(`# 共 ${entries.length} 条,时间码为 mm:ss.ff(30fps),可直接按行分段喂给配音/TTS 工具`);
  lines.push('');
  let lastScene = '';
  for (const e of entries) {
    if (e.sceneLabel !== lastScene) {
      lines.push('');
      lines.push(`## ${e.sceneLabel}`);
      lastScene = e.sceneLabel;
    }
    lines.push(`[${framesToTimecode(e.globalStartFrame)}] (frame ${e.globalStartFrame})  ${e.text}`);
  }
  const txtPath = join(outDir, `timeline-${episode}.txt`);
  writeFileSync(txtPath, lines.join('\n'), 'utf-8');

  console.log(`写出 ${entries.length} 条字幕`);
  console.log(`JSON: ${jsonPath}`);
  console.log(`TXT : ${txtPath}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
