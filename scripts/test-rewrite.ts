// 旁白改写试听:同一条字幕,原句(中德混排)与改写句(纯中文,德语词只留在画面上)各合成一遍。
// 用法: npx tsx scripts/test-rewrite.ts

import {config} from 'dotenv';
import {mkdirSync, writeFileSync} from 'fs';
import {join} from 'path';

config({path: join(__dirname, '..', '.env.local')});
// @ts-ignore - 该 SDK 子包没有自带类型声明
const tencentcloud = require('tencentcloud-sdk-nodejs-tts');
const TtsClient = tencentcloud.tts.v20190823.Client;

const VOICE_TYPE = 101021; // 智瑞
const SPEED = 1.3; // 与 synth-voice.ts 一致

const PAIRS = [
  {file: 'an-noun-original.mp3', text: '名词 der Anzug,西装。'},
  {file: 'an-noun-rewrite.mp3', text: '它的名词,是西装。'},
];

async function main() {
  const secretId = process.env.TENCENTCLOUD_SECRET_ID;
  const secretKey = process.env.TENCENTCLOUD_SECRET_KEY;
  if (!secretId || !secretKey) {
    console.error('未读到 TENCENTCLOUD_SECRET_ID / TENCENTCLOUD_SECRET_KEY,请检查 .env.local');
    process.exit(1);
  }
  const client = new TtsClient({
    credential: {secretId, secretKey},
    region: '',
    profile: {httpProfile: {endpoint: 'tts.tencentcloudapi.com'}},
  });

  const outDir = join(__dirname, '..', 'out', 'audio', 'rewrite-test');
  mkdirSync(outDir, {recursive: true});

  for (const p of PAIRS) {
    const resp = await client.TextToVoice({
      Text: p.text,
      SessionId: `rewrite-${Date.now()}`,
      VoiceType: VOICE_TYPE,
      Speed: SPEED,
      Volume: 0,
      SampleRate: 16000,
      Codec: 'mp3',
      EnableSubtitle: true,
    });
    writeFileSync(join(outDir, p.file), Buffer.from(resp.Audio, 'base64'));
    const subs = resp.Subtitles ?? [];
    const endMs = subs.length ? subs[subs.length - 1].EndTime : 0;
    console.log(`${p.file}  "${p.text}"  ${endMs}ms = ${Math.round((endMs / 1000) * 30)}帧`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
