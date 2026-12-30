// 批量把 out/timeline-<episode>.json 里的字幕合成语音(腾讯云 TTS)。
// 用法:
//   npx tsx scripts/synth-voice.ts <episode> [--scenes S0,S1] [--voice 501000] [--speed 0] [--rate 24000]
//
//   --scenes  只合成这些场景(按 timeline 里的 scene 字段,逗号分隔);不传则全部合成。
//             部分合成时,结果按 index 合并进已有 manifest,其余条目保持不变。
//   --voice   VoiceType,默认 501000(智斌,大模型音色)
//   --speed   语速,默认 0(1.0 倍)
//   --rate    采样率,默认 24000(大模型音色支持;精品音色如 101021 只支持 8000/16000)
//
// 输出:
//   out/audio/<episode>/NNN.mp3              每条字幕一个音频文件(NNN = 该条在完整时间轴里的序号)
//   out/audio/<episode>-manifest.json        每条的合成结果(含音色、实际时长、是否超出预留窗口)
//   out/audio/<episode>-report.txt           人读的核对报告

import { config } from 'dotenv';
import { writeFileSync, mkdirSync, readFileSync, existsSync } from 'fs';
import { join } from 'path';

config({ path: join(__dirname, '..', '.env.local') });
// @ts-ignore - 该 SDK 子包没有自带类型声明
const tencentcloud = require('tencentcloud-sdk-nodejs-tts');

const TtsClient = tencentcloud.tts.v20190823.Client;
const FPS = 30;

type TimelineEntry = {
  scene: string;
  sceneLabel: string;
  globalStartSec: number;
  globalStartFrame: number;
  text: string;
};

type ManifestEntry = {
  index: number;
  scene: string;
  sceneLabel: string;
  text: string;
  globalStartFrame: number;
  plannedWindowFrames: number | null; // 同场景内到下一条字幕出现前的帧数;场景最后一条为 null
  actualDurationFrames: number; // -1 = 合成失败
  overBudget: boolean;
  audioFile: string;
  voiceType?: number;
  speed?: number;
  sampleRate?: number;
};

function msToFrames(ms: number): number {
  return Math.round((ms / 1000) * FPS);
}

function argValue(name: string): string | undefined {
  const i = process.argv.indexOf(name);
  return i >= 0 ? process.argv[i + 1] : undefined;
}

async function main() {
  const episode = process.argv[2];
  if (!episode || episode.startsWith('--')) {
    console.error('用法: npx tsx scripts/synth-voice.ts <episode> [--scenes S0,S1] [--voice 501000] [--speed 0] [--rate 24000]');
    process.exit(1);
  }
  const scenes = argValue('--scenes')?.split(',').map((s) => s.trim());
  const voiceType = Number(argValue('--voice') ?? 501000);
  const speed = Number(argValue('--speed') ?? 0);
  const sampleRate = Number(argValue('--rate') ?? 24000);

  const secretId = process.env.TENCENTCLOUD_SECRET_ID;
  const secretKey = process.env.TENCENTCLOUD_SECRET_KEY;
  if (!secretId || !secretKey) {
    console.error('未读到 TENCENTCLOUD_SECRET_ID / TENCENTCLOUD_SECRET_KEY,请检查 .env.local');
    process.exit(1);
  }

  const timelinePath = join(__dirname, '..', 'out', `timeline-${episode}.json`);
  const entries: TimelineEntry[] = JSON.parse(readFileSync(timelinePath, 'utf-8'));

  const targets = entries
    .map((entry, index) => ({ entry, index }))
    .filter(({ entry }) => !scenes || scenes.includes(entry.scene));
  console.log(
    `时间轴共 ${entries.length} 条,本次合成 ${targets.length} 条` +
    `(音色 ${voiceType},语速 ${speed},采样率 ${sampleRate}${scenes ? `,场景 ${scenes.join('/')}` : ''})`,
  );

  const client = new TtsClient({
    credential: { secretId, secretKey },
    region: '',
    profile: { httpProfile: { endpoint: 'tts.tencentcloudapi.com' } },
  });

  const audioDir = join(__dirname, '..', 'out', 'audio', episode);
  mkdirSync(audioDir, { recursive: true });

  // 部分合成时在已有 manifest 上合并;全量合成时从空开始
  const manifestPath = join(__dirname, '..', 'out', 'audio', `${episode}-manifest.json`);
  const byIndex = new Map<number, ManifestEntry>();
  if (scenes && existsSync(manifestPath)) {
    for (const m of JSON.parse(readFileSync(manifestPath, 'utf-8')) as ManifestEntry[]) byIndex.set(m.index, m);
  }

  for (let n = 0; n < targets.length; n++) {
    const { entry, index: i } = targets[n];
    const next = entries[i + 1];
    const plannedWindowFrames =
      next && next.scene === entry.scene ? next.globalStartFrame - entry.globalStartFrame : null;

    const fileName = `${String(i).padStart(3, '0')}.mp3`;
    const base = {
      index: i,
      scene: entry.scene,
      sceneLabel: entry.sceneLabel,
      text: entry.text,
      globalStartFrame: entry.globalStartFrame,
      plannedWindowFrames,
      voiceType,
      speed,
      sampleRate,
    };

    try {
      const resp = await client.TextToVoice({
        Text: entry.text,
        SessionId: `${episode}-${i}-${Date.now()}`,
        VoiceType: voiceType,
        Speed: speed,
        Volume: 0,
        SampleRate: sampleRate,
        Codec: 'mp3',
        EnableSubtitle: true,
      });
      writeFileSync(join(audioDir, fileName), Buffer.from(resp.Audio, 'base64'));

      const subtitles = resp.Subtitles ?? [];
      const lastEndMs = subtitles.length ? subtitles[subtitles.length - 1].EndTime : 0;
      const actualDurationFrames = msToFrames(lastEndMs);
      const overBudget = plannedWindowFrames !== null && actualDurationFrames > plannedWindowFrames;

      byIndex.set(i, { ...base, actualDurationFrames, overBudget, audioFile: `out/audio/${episode}/${fileName}` });
      const win = plannedWindowFrames === null ? '场景末条' : `预留${plannedWindowFrames}帧`;
      console.log(`[${n + 1}/${targets.length}] #${i} ${entry.scene} "${entry.text}" -> ${actualDurationFrames}帧 (${win})${overBudget ? '  [超时]' : ''}`);
    } catch (err: any) {
      console.error(`[${n + 1}/${targets.length}] #${i} 失败: "${entry.text}": ${err.message ?? err}`);
      byIndex.set(i, { ...base, actualDurationFrames: -1, overBudget: false, audioFile: '' });
    }

    await new Promise((r) => setTimeout(r, 350)); // 限速,避免触发并发限制
  }

  const manifest = [...byIndex.values()].sort((a, b) => a.index - b.index);
  writeFileSync(manifestPath, JSON.stringify(manifest, null, 2), 'utf-8');

  const failed = manifest.filter((m) => m.actualDurationFrames === -1);
  const overBudget = manifest.filter((m) => m.overBudget);

  const lines: string[] = [];
  lines.push(`# ${episode} 配音核对报告`);
  lines.push(`# 共 ${manifest.length} 条,失败 ${failed.length} 条,超出预留窗口 ${overBudget.length} 条`);
  lines.push('');
  if (failed.length) {
    lines.push('## 合成失败(需重跑)');
    for (const m of failed) lines.push(`[${m.index}] ${m.scene}  "${m.text}"`);
    lines.push('');
  }
  if (overBudget.length) {
    lines.push('## 配音时长超出预留窗口');
    for (const m of overBudget) {
      lines.push(`[${m.index}] ${m.scene}  预留 ${m.plannedWindowFrames} 帧,实际 ${m.actualDurationFrames} 帧,超出 ${m.actualDurationFrames - m.plannedWindowFrames!} 帧  "${m.text}"`);
    }
    lines.push('');
  }
  lines.push('## 全部条目');
  for (const m of manifest) {
    const win = m.plannedWindowFrames === null ? '(场景末条,无预留窗口)' : `预留${m.plannedWindowFrames}帧`;
    lines.push(`[${m.index}] ${m.scene}  音色${m.voiceType ?? '?'}  实际${m.actualDurationFrames}帧  ${win}  "${m.text}"`);
  }
  const reportPath = join(__dirname, '..', 'out', 'audio', `${episode}-report.txt`);
  writeFileSync(reportPath, lines.join('\n'), 'utf-8');

  console.log(`\n完成。失败 ${failed.length} 条,超时 ${overBudget.length} 条。`);
  console.log(`manifest: ${manifestPath}`);
  console.log(`report  : ${reportPath}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
