// "先配音,再定时长"的合成脚本(E06 起使用)。
// 读取 src/data/<stem>.ts 导出的 VOICE_SCENES,逐条用腾讯云 TTS 合成 voice ?? text,
// 音频写到 public/audio/<stem>/<id>.mp3,实际时长写回 src/data/<stem>-voice-timing.json。
// 已合成且配音文字没变的条目会跳过,不重复调用。
//
// 用法: npx tsx scripts/synth-cues.ts stehen [--scenes S0,S1] [--force]

import {config} from 'dotenv';
import {existsSync, mkdirSync, readFileSync, writeFileSync} from 'fs';
import {join} from 'path';

config({path: join(__dirname, '..', '.env.local')});
// @ts-ignore - 该 SDK 子包没有自带类型声明
const tencentcloud = require('tencentcloud-sdk-nodejs-tts');
const TtsClient = tencentcloud.tts.v20190823.Client;

const FPS = 30;
const VOICE_TYPE = 501000; // 智斌,大模型音色
const SPEED = 1.3;
const SAMPLE_RATE = 24000;

type VCue = {id: string; text: string; voice?: string};
type Timing = Record<string, {frames: number; voice: string}>;

function argValue(name: string): string | undefined {
  const i = process.argv.indexOf(name);
  return i >= 0 ? process.argv[i + 1] : undefined;
}

async function main() {
  const stem = process.argv[2];
  if (!stem || stem.startsWith('--')) {
    console.error('用法: npx tsx scripts/synth-cues.ts <stem> [--scenes S0,S1] [--force]');
    process.exit(1);
  }
  const onlyScenes = argValue('--scenes')?.split(',').map((s) => s.trim());
  const force = process.argv.includes('--force');

  const secretId = process.env.TENCENTCLOUD_SECRET_ID;
  const secretKey = process.env.TENCENTCLOUD_SECRET_KEY;
  if (!secretId || !secretKey) {
    console.error('未读到 TENCENTCLOUD_SECRET_ID / TENCENTCLOUD_SECRET_KEY,请检查 .env.local');
    process.exit(1);
  }

  const data = await import(`../src/data/${stem}`);
  const scenes: {scene: string; cues: VCue[]}[] = data.VOICE_SCENES;
  const timingPath = join(__dirname, '..', 'src', 'data', `${stem}-voice-timing.json`);
  const timing: Timing = existsSync(timingPath) ? JSON.parse(readFileSync(timingPath, 'utf-8')) : {};
  const audioDir = join(__dirname, '..', 'public', 'audio', stem);
  mkdirSync(audioDir, {recursive: true});

  const client = new TtsClient({
    credential: {secretId, secretKey},
    region: '',
    profile: {httpProfile: {endpoint: 'tts.tencentcloudapi.com'}},
  });

  const seen = new Set<string>();
  let made = 0;
  let skipped = 0;
  let failed = 0;
  for (const s of scenes) {
    for (const c of s.cues) {
      if (seen.has(c.id)) {
        console.error(`旁白 id 重复: ${c.id},请修改数据后重跑`);
        process.exit(1);
      }
      seen.add(c.id);
      if (onlyScenes && !onlyScenes.includes(s.scene)) continue;

      const voice = c.voice ?? c.text;
      if (/[a-zA-ZäöüÄÖÜß]{2,}/.test(voice)) {
        console.warn(`警告: ${c.id} 的配音文字含拉丁字母,TTS 可能读不准: "${voice}"`);
      }
      const file = join(audioDir, `${c.id}.mp3`);
      if (!force && timing[c.id]?.voice === voice && existsSync(file)) {
        skipped++;
        continue;
      }
      try {
        const resp = await client.TextToVoice({
          Text: voice,
          SessionId: `${stem}-${c.id}-${Date.now()}`,
          VoiceType: VOICE_TYPE,
          Speed: SPEED,
          Volume: 0,
          SampleRate: SAMPLE_RATE,
          Codec: 'mp3',
          EnableSubtitle: true,
        });
        writeFileSync(file, Buffer.from(resp.Audio, 'base64'));
        const subs = resp.Subtitles ?? [];
        const endMs = subs.length ? subs[subs.length - 1].EndTime : 0;
        timing[c.id] = {frames: Math.round((endMs / 1000) * FPS), voice};
        made++;
        console.log(`${s.scene} ${c.id} "${voice}" -> ${timing[c.id].frames}帧`);
      } catch (err: any) {
        failed++;
        console.error(`失败 ${c.id} "${voice}": ${err.message ?? err}`);
      }
      await new Promise((r) => setTimeout(r, 350));
    }
  }

  const sorted = Object.fromEntries(Object.entries(timing).sort(([a], [b]) => a.localeCompare(b)));
  writeFileSync(timingPath, JSON.stringify(sorted, null, 2) + '\n', 'utf-8');
  console.log(`合成 ${made} 条,跳过 ${skipped} 条,失败 ${failed} 条。时长已写入 ${timingPath}`);
  if (failed) process.exit(1);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
