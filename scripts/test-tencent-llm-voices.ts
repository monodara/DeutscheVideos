// 试听腾讯云大模型 / 超自然大模型音色读中德混排句子的效果。
// 用法: npx tsx scripts/test-tencent-llm-voices.ts

import { config } from 'dotenv';
import { mkdirSync, writeFileSync } from 'fs';
import { join } from 'path';

config({ path: join(__dirname, '..', '.env.local') });
// @ts-ignore - 该 SDK 子包没有自带类型声明
const tencentcloud = require('tencentcloud-sdk-nodejs-tts');
const TtsClient = tencentcloud.tts.v20190823.Client;

const TEXT = 'ziehen,拉。名词 der Anzug,西装。词干名词 Zug,一律是 der。';

// 偏解说/男声,与已选的智瑞风格接近
// 大模型音色档(501xxx);超自然档(402/403/502xxx)是另一个资源包,当前账号无额度
const CANDIDATES: { id: number; label: string }[] = [
  { id: 501000, label: 'zhibin-yuedu-nan' }, // 智斌 阅读男声
  { id: 501001, label: 'zhilan-zixun-nv' }, // 智兰 资讯女声
  { id: 501002, label: 'zhiju-yuedu-nv' }, // 智菊 阅读女声
  { id: 501003, label: 'zhiyu-yuedu-nan' }, // 智宇 阅读男声
  { id: 501004, label: 'yuehua-liaotian-nv' }, // 月华 聊天女声
  { id: 501005, label: 'feijing-liaotian-nan' }, // 飞镜 聊天男声
  { id: 501006, label: 'qianzhang-liaotian-nan' }, // 千嶂 聊天男声
  { id: 501007, label: 'qiancao-liaotian-nan' }, // 浅草 聊天男声
];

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
    profile: { httpProfile: { endpoint: 'tts.tencentcloudapi.com' } },
  });

  const outDir = join(__dirname, '..', 'out', 'audio', 'tencent-llm');
  mkdirSync(outDir, { recursive: true });

  for (const c of CANDIDATES) {
    try {
      const resp = await client.TextToVoice({
        Text: TEXT,
        SessionId: `llm-${c.id}-${Date.now()}`,
        VoiceType: c.id,
        Speed: 0,
        Volume: 0,
        SampleRate: 16000,
        Codec: 'mp3',
      });
      const outPath = join(outDir, `${c.id}-${c.label}.mp3`);
      writeFileSync(outPath, Buffer.from(resp.Audio, 'base64'));
      console.log(`OK   ${c.id} ${c.label} -> ${outPath}`);
    } catch (err: any) {
      console.log(`FAIL ${c.id} ${c.label}: ${err.message ?? err}`);
    }
    await new Promise((r) => setTimeout(r, 300));
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
