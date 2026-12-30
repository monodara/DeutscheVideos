// 批量试听候选音色:对同一句话,用多个 VoiceType 各合成一遍,方便直接在 out/audio/voices/ 里点开对比。
// 用法: npx tsx scripts/preview-voices.ts

import {config} from 'dotenv';
import {writeFileSync, mkdirSync} from 'fs';
import {join} from 'path';

config({path: join(__dirname, '..', '.env.local')});
// @ts-ignore - 该 SDK 子包没有自带类型声明
const tencentcloud = require('tencentcloud-sdk-nodejs-tts');

const TtsClient = tencentcloud.tts.v20190823.Client;

// 候选音色:偏解说/新闻/阅读风格,排除童声和过于甜美的客服风格
const CANDIDATES: {id: number; label: string}[] = [
  {id: 101013, label: 'zhihui-xinwen-nan'}, // 智辉 新闻男声 精品
  {id: 101021, label: 'zhirui-xinwen-nan'}, // 智瑞 新闻男声 精品
  {id: 101011, label: 'zhiyan-xinwen-nv'}, // 智燕 新闻女声 精品
  {id: 101001, label: 'zhiyu-qinggan-nv'}, // 智瑜 情感女声 精品
  {id: 403002, label: 'yunxiaoshuai-jieshuo-nan'}, // 云小帅 解说男声 超自然2.0
  {id: 403011, label: 'yunjiayu-jieshuo-nv'}, // 云嘉瑜 情感解说女声 超自然2.0
  {id: 403012, label: 'yunjiahui-jieshuo-nan'}, // 云嘉辉 激情解说男声 超自然2.0
  {id: 502005, label: 'zhixiaojie-jieshuo-nan'}, // 智小解 解说男声 超自然大模型
  {id: 501000, label: 'zhibin-yuedu-nan'}, // 智斌 阅读男声 大模型
  {id: 501002, label: 'zhiju-yuedu-nv'}, // 智菊 阅读女声 大模型
];

const SAMPLE_TEXT = '这是一台造词机。放进词干,装上一个前缀,出来一个新动词。';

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

  const outDir = join(__dirname, '..', 'out', 'audio', 'voices');
  mkdirSync(outDir, {recursive: true});

  for (const c of CANDIDATES) {
    try {
      const resp = await client.TextToVoice({
        Text: SAMPLE_TEXT,
        SessionId: `preview-${c.id}-${Date.now()}`,
        VoiceType: c.id,
        Speed: 0,
        Volume: 0,
        SampleRate: 16000,
        Codec: 'mp3',
        EnableSubtitle: false,
      });
      const outPath = join(outDir, `${c.id}-${c.label}.mp3`);
      writeFileSync(outPath, Buffer.from(resp.Audio, 'base64'));
      console.log(`OK  ${c.id} ${c.label} -> ${outPath}`);
    } catch (err: any) {
      console.log(`FAIL ${c.id} ${c.label}: ${err.message ?? err}`);
    }
    // 简单限速,避免触发并发/频率限制
    await new Promise((r) => setTimeout(r, 300));
  }

  console.log(`\n全部完成,打开 ${outDir} 挨个试听。`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
