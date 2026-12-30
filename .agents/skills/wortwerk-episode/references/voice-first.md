# 先配音,再定时长(E06 stehen 起的做法)

E04/E05 是先写死场景时长和字幕秒数,再配音,结果配音常常比画面长或短。E06 起反过来:先合成每句配音,用实际音频时长排出字幕和场景时长,动画节拍再引用每句的开始帧。参考实现:`src/data/stehen.ts`、`src/episodes/E06Stehen.tsx`、`scripts/synth-cues.ts`。

## 配音的硬规定

- TTS:腾讯云大模型音色 `501000` 智斌,语速 `1.3`,采样率 `24000`(写在 `synth-cues.ts` 顶部)。密钥在 `.env.local`(`TENCENTCLOUD_SECRET_ID` / `TENCENTCLOUD_SECRET_KEY`,已 gitignore),不要写进代码或日志。
- **配音只读中文,不读德语。** 试过 Azure、腾讯超自然音色和 SSML,德语发音都不可用。德语只出现在画面和字幕上。
- 字幕 `text` 正常中德混排;配音 `voice` 是 TTS 要读的纯中文,省略时读 `text`(只有 `text` 本身全是中文时才省略)。
- 改写配音时的替换习惯:der/die/das → "阳性/阴性/中性";前缀名 → "第一个/第一根/下一个";动词 → 说它的意思("一个动词,意思是站");`ge` → "那个音节";数字用 `zhNum()` 从数据生成。
- 脚本发现 `voice` 里有两个以上连续拉丁字母会打警告,出现警告就改写那一句。

## 数据写法

```ts
export type VCue = { id: string; text: string; voice?: string; minAt?: number };
```
- `id` 稳定且全集唯一,形如 `s5.be.verb`,同时也是音频文件名(`public/audio/<stem>/<id>.mp3`)。改了文字不用改 id,脚本按文字是否变化决定重合成。
- `minAt`:这句最早从场景内第几帧开始,用来对齐固定节拍的动画(如 S4 `SeparationMoment` 的三个阶段)。
- 每个场景导出 `Sx_CUES` 和 `Sx = layout(Sx_CUES, opts)`;并把它加进 `VOICE_SCENES`(脚本按这个数组合成)。
- 前缀的附加信息(旁白、示意、分词等)写成 `Record<id, Extra>`,再 `prefixesIn('B').map(p => ({...p, ...EXTRA[p.id]}))` 合并,不在主表里堆字段。

## layout() 的规则

```ts
layout(cues, { min?, hold?: Record<id, 帧>, lead? }) → { cues, start, end, duration, estimated }
```
- 第一句从 `lead`(默认 `VOICE_LEAD = 9`)开始;每句占实际配音帧数;句间 `VOICE_GAP = 8`;`hold[id]` 是这句之后额外留给动画的帧数;场景时长 = 最后一句结束 + `VOICE_TAIL = 24`,且不少于 `min`。
- 时长来自 `src/data/<stem>-voice-timing.json`(脚本写入)。没合成过或文字改过的条目按约 4.3 字/秒估算,并列在 `estimated` 里;**交付前 `estimated` 必须全部为空**。
- S3 这类多段场景(总览 → 每根放大 → 回总览)每段一个 `layout()`,用 `Segment[]` 串起来,段落起点累加。

## 动画节拍引用旁白

组件里不写死帧数,一律用 `Sx.start[id]` / `Sx.end[id]`:
```ts
const s = S5.start[item.narr.verb.id];
const travel = seg(frame, s, s + 18);           // 这句开口时芯片出发
const fl = seg(frame, S6.start[d.narr.insep.id], S6.start[d.narr.insep.id] + 16); // "翻过来"时翻面
```
这样改一句话、重合成后,画面自动跟上。需要等动画时加 `hold`,不要在组件里加延迟。

## 合成命令

```powershell
npx.cmd tsx scripts/synth-cues.ts <stem> --scenes S6      # 只合成该场景里新增或改过的句子
npx.cmd tsx scripts/synth-cues.ts <stem> --force           # 全部重合成(换音色/语速时)
```
脚本把 dotenv 的提示写到 stderr,PowerShell 可能因此返回退出码 1;看最后一行"失败 0 条"判断是否成功。id 重复时脚本直接退出。

## 接入成片

`E0n<Stem>.tsx` 用 `SCENES` 数组(`{id, duration, segments, el}`)串联,起始帧自动累加,并用 `VoiceoverTrack` 铺配音:
```ts
globalStartFrame = 场景起始帧 + 段落起始帧 + seg.laid.start[cue.id]
audioFile = `public/audio/<stem>/${cue.id}.mp3`
<VoiceoverTrack entries={VOICE} folder="<stem>" />
```
`VoiceoverTrack` 是共享组件,只按 `globalStartFrame` 铺 `<Audio>`,不关心场景内部。

## 交付前检查

```powershell
npx.cmd tsx scripts/check-voice.ts <stem>   # 退出码 0 且输出"全部通过"
```

- 所有 `VOICE_SCENES` 的句子都有 mp3,id 无重复。
- 每个场景(含 S3 各段)`estimated` 为空,且 `duration − end[最后一句] ≥ 20`,最后一句不会被下一场景切掉。
- `npx.cmd tsc --noEmit` 通过,每个场景的关键节拍静帧已看。
- 渲染后用 `npx.cmd remotion ffprobe -v error -show_entries stream=codec_type,duration -of compact out/<file>.mp4` 确认有音轨,且音视频时长一致。
