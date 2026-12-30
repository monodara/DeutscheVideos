// Azure Speech 连通性测试:用中德混排的句子合成语音,确认密钥、区域、德语发音是否正常。
// 用法: npx tsx scripts/test-azure-tts.ts

import {config} from 'dotenv';
import {mkdirSync, writeFileSync} from 'fs';
import {join} from 'path';
import * as sdk from 'microsoft-cognitiveservices-speech-sdk';

config({path: join(__dirname, '..', '.env.local')});

async function main() {
  const key = process.env.AZURESPEECH_API_KEY;
  const region = process.env.AZURESPEECH_REGION;
  if (!key || !region) {
    console.error('未读到 AZURESPEECH_API_KEY / AZURESPEECH_REGION,请检查 .env.local');
    process.exit(1);
  }

  const speechConfig = sdk.SpeechConfig.fromSubscription(key, region);
  speechConfig.speechSynthesisVoiceName = 'zh-CN-XiaoxiaoMultilingualNeural';
  speechConfig.speechSynthesisOutputFormat =
    sdk.SpeechSynthesisOutputFormat.Audio16Khz32KBitRateMonoMp3;

  const text = 'ziehen,拉。名词 der Anzug,西装。词干名词 Zug,一律是 der。';
  console.log('合成文本:', text);
  console.log('音色:', speechConfig.speechSynthesisVoiceName);
  console.log('区域:', region);

  const outDir = join(__dirname, '..', 'out', 'audio');
  mkdirSync(outDir, {recursive: true});
  const outPath = join(outDir, 'test-azure.mp3');

  const audioConfig = sdk.AudioConfig.fromAudioFileOutput(outPath);
  const synthesizer = new sdk.SpeechSynthesizer(speechConfig, audioConfig);

  // 订阅逐词边界事件,核对实际配音时长(和腾讯云的 Subtitles 作用一样)
  const boundaries: {text: string; offsetMs: number; durationMs: number}[] = [];
  synthesizer.wordBoundary = (_s, e) => {
    boundaries.push({
      text: e.text,
      offsetMs: e.audioOffset / 10000, // audioOffset 单位是 100ns ticks
      durationMs: e.duration / 10000,
    });
  };

  await new Promise<void>((resolve, reject) => {
    synthesizer.speakTextAsync(
      text,
      (result) => {
        if (result.reason === sdk.ResultReason.SynthesizingAudioCompleted) {
          console.log('合成成功, audioDuration(ms):', result.audioDuration / 10000);
          resolve();
        } else {
          reject(new Error(`合成失败: ${result.errorDetails}`));
        }
        synthesizer.close();
      },
      (err) => {
        synthesizer.close();
        reject(err);
      },
    );
  });

  console.log('逐词边界条数:', boundaries.length);
  if (boundaries.length) {
    const last = boundaries[boundaries.length - 1];
    console.log('最后一个词结束时间(ms):', last.offsetMs + last.durationMs);
  }
  console.log('音频已写入:', outPath);
}

main().catch((err) => {
  console.error('调用失败:');
  console.error(err);
  process.exit(1);
});
