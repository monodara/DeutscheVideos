// 腾讯云 TTS 连通性测试:合成一句话,确认密钥、开通状态、SDK 调用方式都正常。
// 用法: npx tsx scripts/test-tts.ts

import { config } from 'dotenv';
import { writeFileSync } from 'fs';
import { join } from 'path';

config({ path: join(__dirname, '..', '.env.local') });
// @ts-ignore - 该 SDK 子包没有自带类型声明,且在 ESM 下 default/namespace 导出不一致,用 require 更稳妥
const tencentcloud = require('tencentcloud-sdk-nodejs-tts');

const TtsClient = tencentcloud.tts.v20190823.Client;

async function main() {
  const secretId = process.env.TENCENTCLOUD_SECRET_ID;
  const secretKey = process.env.TENCENTCLOUD_SECRET_KEY;
  if (!secretId || !secretKey) {
    console.error('未读到 TENCENTCLOUD_SECRET_ID / TENCENTCLOUD_SECRET_KEY,请检查 .env.local');
    process.exit(1);
  }

  const client = new TtsClient({
    credential: { secretId, secretKey },
    region: '',
    profile: {
      httpProfile: { endpoint: 'tts.tencentcloudapi.com' },
    },
  });

  const params = {
    Text: '一个动词,加上前缀,就变成新的动词。',
    SessionId: `test-${Date.now()}`,
    VoiceType: 101021, // zhirui,新闻男声,精品音色(已确认:智甜 101016 是童声,弃用)
    Speed: 0,
    Volume: 0,
    SampleRate: 16000,
    Codec: 'mp3',
    EnableSubtitle: true,
  };

  console.log('请求参数:', params);
  const resp = await client.TextToVoice(params);

  console.log('RequestId:', resp.RequestId);
  console.log('SessionId:', resp.SessionId);
  console.log('Subtitles 条数:', resp.Subtitles?.length ?? 0);
  if (resp.Subtitles?.length) {
    const last = resp.Subtitles[resp.Subtitles.length - 1];
    console.log('最后一个字结束时间(ms):', last.EndTime);
  }

  const outDir = join(__dirname, '..', 'out', 'audio');
  const outPath = join(outDir, 'test.mp3');
  const { mkdirSync } = await import('fs');
  mkdirSync(outDir, { recursive: true });
  writeFileSync(outPath, Buffer.from(resp.Audio, 'base64'));
  console.log('音频已写入:', outPath);
}

main().catch((err) => {
  console.error('调用失败:');
  console.error(err);
  process.exit(1);
});
