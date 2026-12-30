// 中德混排变体对比:同一句话,几种 SSML 写法 / 音色各合成一遍。
// 用法: npx tsx scripts/test-azure-variants.ts

import {config} from 'dotenv';
import {mkdirSync} from 'fs';
import {join} from 'path';
import * as sdk from 'microsoft-cognitiveservices-speech-sdk';

config({path: join(__dirname, '..', '.env.local')});

// 句子按语言切成片段;每个变体决定怎么包标签
const SEGMENTS: {lang: 'zh' | 'de'; t: string}[] = [
  {lang: 'de', t: 'ziehen'},
  {lang: 'zh', t: ',拉。名词 '},
  {lang: 'de', t: 'der Anzug'},
  {lang: 'zh', t: ',西装。词干名词 '},
  {lang: 'de', t: 'Zug'},
  {lang: 'zh', t: ',一律是 '},
  {lang: 'de', t: 'der'},
  {lang: 'zh', t: '。'},
];

const tag = (lang: 'zh' | 'de', t: string) =>
  `<lang xml:lang="${lang === 'zh' ? 'zh-CN' : 'de-DE'}">${t}</lang>`;

const wrap = (voice: string, body: string) =>
  `<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xmlns:mstts="https://www.w3.org/2001/mstts" xml:lang="zh-CN"><voice name="${voice}">${body}</voice></speak>`;

// 中文、德语两种片段都显式标注
const bothTagged = SEGMENTS.map((s) => tag(s.lang, s.t)).join('');
// 不加标签,交给 HD 音色自己判断
const plain = SEGMENTS.map((s) => s.t).join('');

const VARIANTS: {file: string; label: string; ssml: string}[] = [
  {
    file: 'variant-a-xiaoxiao-both-tagged.mp3',
    label: 'A: XiaoxiaoMultilingual + 中德都标 <lang>',
    ssml: wrap('zh-CN-XiaoxiaoMultilingualNeural', bothTagged),
  },
  {
    file: 'variant-b-xiaochen-hd-plain.mp3',
    label: 'B: Xiaochen HD 音色,不加标签',
    ssml: wrap('zh-CN-Xiaochen:DragonHDLatestNeural', plain),
  },
  {
    file: 'variant-c-xiaochen-hd-de-tagged.mp3',
    label: 'C: Xiaochen HD 音色 + 只标德语 <lang>',
    ssml: wrap('zh-CN-Xiaochen:DragonHDLatestNeural', SEGMENTS.map((s) => (s.lang === 'de' ? tag('de', s.t) : s.t)).join('')),
  },
];

async function synth(speechConfig: sdk.SpeechConfig, outPath: string, ssml: string): Promise<number> {
  const synthesizer = new sdk.SpeechSynthesizer(speechConfig, sdk.AudioConfig.fromAudioFileOutput(outPath));
  return new Promise((resolve, reject) => {
    synthesizer.speakSsmlAsync(
      ssml,
      (r) => {
        synthesizer.close();
        if (r.reason === sdk.ResultReason.SynthesizingAudioCompleted) resolve(r.audioDuration / 10000);
        else reject(new Error(r.errorDetails));
      },
      (e) => {
        synthesizer.close();
        reject(e);
      },
    );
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
  speechConfig.speechSynthesisOutputFormat = sdk.SpeechSynthesisOutputFormat.Audio16Khz32KBitRateMonoMp3;

  const outDir = join(__dirname, '..', 'out', 'audio');
  mkdirSync(outDir, {recursive: true});

  for (const v of VARIANTS) {
    try {
      const ms = await synth(speechConfig, join(outDir, v.file), v.ssml);
      console.log(`OK   ${v.label} -> out/audio/${v.file} (${ms}ms)`);
    } catch (err: any) {
      console.log(`FAIL ${v.label}: ${err.message ?? err}`);
    }
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
