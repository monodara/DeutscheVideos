# 导出旁白时间轴(供配音/TTS 工具使用)

> 适用于 E04/E05 这类"先定时长、后配音"的旧集。E06 起改用"先配音,再定时长",时间轴直接由 `layout()` 算出,配音也由 `scripts/synth-cues.ts` 合成,不需要这份脚本,见 `references/voice-first.md`。

用户交付阶段如果要把中文旁白交给 AI 配音工具,不要手工把各场景的 `Cue[]` 时间戳抄一遍、再手算累加帧偏移——容易抄错,而且词干一多就对不上实际渲染帧。用项目自带的脚本直接从数据和场景时长常量里算出来。

## 脚本位置与用法

脚本在项目里,不在 skill 目录下(它要 `import` 项目源码和 `node_modules`,离开项目根目录跑不了):

```
scripts/export-timeline.ts
```

```powershell
npx.cmd tsx scripts/export-timeline.ts <episode>
```

`<episode>` 是脚本内 `EPISODES` 配置里的 key(如 `ziehen`、`fahren`),不是文件名。首次在某台机器上跑会自动安装 `tsx`,属于一次性网络开销,不需要手动 `npm install`。

## 输出

```
out/timeline-<episode>.json   结构化数组,每条 {scene, sceneLabel, globalStartSec, globalStartFrame, text}
out/timeline-<episode>.txt    按场景分组,每行 "[mm:ss.ff] (frame N)  文本",可直接整段交给用户或配音工具
```

只给起始时间,不给结束时间或语音时长估算。如果用户的配音工具需要区间而不是单点,在脚本里追加"结束时间 = 本场景内下一条的起始时间"这一列,不要让用户自己拿 TXT 去反推。

## 给新词干接入脚本

新词干实现完 S0–S8 后,在 `scripts/export-timeline.ts` 的 `EPISODES` 里加一条:

```ts
<stem>: {
  dataModule: '../src/data/<stem>',
  episodeModule: '../src/episodes/E0n<Stem>',
  componentsDir: '../src/components/<stem>',
  pipesExportName: '<STEM>_PIPES',
  sepLabel: 'S4 拆装时刻(<拆装主角动词>)',
},
```

脚本能正确算出时间轴,要求该词干的 `src/data/<stem>.ts` 和 `src/components/<stem>/` 遵循与 fahren/ziehen 相同的导出约定(这些约定本来就是 `references/scene-patterns.md` 里规定的产出物,不是额外新增的负担):

- `src/data/<stem>.ts` 导出 `S0_DURATION`、`S1_DURATION`、`S2_DURATION` 以及 `NARRATION_S0`、`NARRATION_S1`、`NARRATION_S2`、`NARRATION_S8`、`NARRATION_INTRO`(S3 开场)、`NARRATION_OUTRO`(S3 收尾)、`NARRATION_SEP`(S4)、`NARRATION_S5`、`NARRATION_S6`、`NARRATION_S7`。
- `src/data/<stem>.ts` 导出 `TEMPO_FRAMES` 和该词干的管道数组(每项至少有 `id`、`verb`、`tempo`、`narration: Cue[]`)。
- `src/episodes/E0n<Stem>.tsx` 导出 `S4_DURATION`。
- `src/components/<stem>/BlackBoxStage.tsx`、`DualPipeStage.tsx`、`NominalizerStage.tsx` 分别导出 `S5_DURATION`、`S6_DURATION`、`S7_DURATION`。

如果某个词干的场景骨架有出入(比如 B 区黑盒数量不同、没有卡住分支,见 `scene-patterns.md` 的 S5 说明),不影响这份脚本——脚本只依赖上述几个导出的时长数字和 `Cue[]` 内容,不关心黑盒具体有几个。

## 验证

跑完脚本后,用 `E0n_DURATION`(episode 模块导出的总帧数)和 TXT 文件里最后一条字幕的 `frame` 做交叉检查:最后一条应比总帧数小(留出收尾空白),不应该超出或等于总帧数。这一步代替不了静帧看图,但能发现"某个场景时长常量取错导致时间轴整体错位"这类问题。
