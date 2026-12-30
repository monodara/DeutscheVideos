// 对比测试:同一句话分别用"纯文本自动检测语言"和"SSML 显式标注德语片段"合成,
// 听感对比来判断 <lang xml:lang="de-DE"> 是否能改善德语发音。
// 用法: npx tsx scripts/test-azure-ssml.ts

import {config} from 'dotenv';
import {mkdirSync, writeFileSync} from 'fs';
import {join} from 'path';
import * as sdk from 'microsoft-cognitiveservices-speech-sdk';

config({path: join(__dirname, '..', '.env.local')});

const VOICE = 'zh-CN-XiaoxiaoMultilingualNeural';

// 纯文本版本(自动检测,即之前测试用的方式)
const PLAIN_TEXT = 'ziehen,拉。名词 der Anzug,西装。词干名词 Zug,一律是 der。';

// SSML 版本:手工把德语词包进 <lang xml:lang="de-DE">,其余保持 zh-CN
const SSML_TEXT = `
<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xmlns:mstts="https://www.w3.org/2001/mstts" xml:lang="zh-CN">
  <voice name="${VOICE}">
    <lang xml:lang="de-DE">ziehen</lang>,拉。名词 <lang xml:lang="de-DE">der Anzug</lang>,西装。词干名词 <lang xml:lang="de-DE">Zug</lang>,一律是 <lang xml:lang="de-DE">der</lang>。
  </voice>
</speak>
`.trim();

async function synth(speechConfig: sdk.SpeechConfig, outPath: string, useSsml: boolean, content: string) {
  const audioConfig = sdk.AudioConfig.fromAudioFileOutput(outPath);
  const synthesizer = new sdk.SpeechSynthesizer(speechConfig, audioConfig);

  await new Promise<void>((resolve, reject) => {
    const cb = (result: sdk.SpeechSynthesisResult) => {
      if (result.reason === sdk.ResultReason.SynthesizingAudioCompleted) {
        console.log(`[${useSsml ? 'SSML' : 'plain'}] 合成成功, duration(ms):`, result.audioDuration / 10000);
        resolve();
      } else {
        reject(new Error(`合成失败: ${result.errorDetails}`));
      }
      synthesizer.close();
    };
    const errCb = (err: any) => {
      synthesizer.close();
      reject(err);
    };
    if (useSsml) {
      synthesizer.speakSsmlAsync(content, cb, errCb);
    } else {
      synthesizer.speakTextAsync(content, cb, errCb);
    }
  });
}

async function main() {
  const key = process.env.AZURESPEECH_API_KEY;
  const region = process.env.AZURESPEECH_REGION;
  if (!key || !region) {
    console.error('未读到 AZURESPEECH_API_KEY / AZURESPEECH_REGION,请检查 .env.local');
    process.exit(1);
  }

  const speechConfig = sdk.SpeechConfig.fromSubscription(key, region);
  speechConfig.speechSynthesisVoiceName = VOICE;
  speechConfig.speechSynthesisOutputFormat =
    sdk.SpeechSynthesisOutputFormat.Audio16Khz32KBitRateMonoMp3;

  const outDir = join(__dirname, '..', 'out', 'audio');
  mkdirSync(outDir, {recursive: true});

  console.log('--- 方式一:纯文本自动检测 ---');
  console.log(PLAIN_TEXT);
  await synth(speechConfig, join(outDir, 'compare-plain.mp3'), false, PLAIN_TEXT);

  console.log('\n--- 方式二:SSML 显式标注德语片段 ---');
  console.log(SSML_TEXT);
  await synth(speechConfig, join(outDir, 'compare-ssml.mp3'), true, SSML_TEXT);

  console.log('\n完成,对比试听:');
  console.log('  自动检测: out/audio/compare-plain.mp3');
  console.log('  SSML标注: out/audio/compare-ssml.mp3');
}

main().catch((err) => {
  console.error('调用失败:');
  console.error(err);
  process.exit(1);
});
