# 场景实现模式(以 E04 为准)

## 文件布局

```
src/data/<词干>.ts                 数据 + 旁白 Cue + 各场景时长常量
src/components/<词干>/parts.tsx    共用:lerp、clamp01、Car、Arrow、T(文字)
src/components/<词干>/Subtitle.tsx 字幕条(cueAt + 药丸形底)
src/components/<词干>/*Stage.tsx   每个场景一个组件
src/episodes/E0n<词干>.tsx         Sequence 串联,导出 E0n_DURATION
src/Root.tsx                       <Composition id=… durationInFrames={E0n_DURATION}>
src/theme.ts                       COLORS(含前缀固定色、冠词色)、FONT
package.json                       "render:e0n" 脚本
```

## 坐标与动画

- 所有舞台用 SVG,`viewBox="0 0 1600 900"`,渲染到 1920×1080。
- 缓动用 `smooth(x)=t²(3−2t)`,区间函数 `seg(frame, a, b)` 返回 0..1。每个元素的出现/移动都用 `seg`,不要用 CSS 动画。
- 每个场景从自己的 `useCurrentFrame()` 从 0 开始计,`Sequence` 负责整体偏移。
- 节拍时间点写成帧数常量,字幕时间点写成秒,并保证字幕先于画面 0.3–0.8 秒。

## 旁白 Cue

```ts
export type Cue = {at: number; text: string}; // at = 相对场景起点的秒数
```
- `Subtitle` 取 `at <= t` 的最后一条,到下一条出现为止。
- 旁白不放例句;每条 ≤ 22 字;结尾一句过渡到下一场景。
- E06 起旁白写成 `VCue`(带 `id` 和纯中文 `voice`),由 `layout()` 按实际配音生成 `Cue[]` 和场景时长,见 `references/voice-first.md`。上面"节拍写成帧数常量"只适用于旧集;新集的节拍引用 `Sx.start[id]`。

## 颜色约定

- 每个前缀一个固定色(`COLORS.prefix.*`),全系列通用。
- 词干蓝 `COLORS.stem`,词尾绿 `COLORS.suffix`,冠词色 `COLORS.gender`(der 蓝 / die 红 / das 绿)。
- 黑盒(不可分离)的图例色用金色 `blackGold`,不要用黑色画在深底上。
- 警示色(没有名词的空位)用 `#FF6B5E`。

## 节奏分档(按词频,不按位置)

```ts
TEMPO_FRAMES = {normal: 300, medium: 150, fast: 105}
```
常用 → normal,次常用 → medium,冷门 → fast。放大帧内部的节拍用时长的比例,改档位时画面自动跟着变。

## 布局经验

- 横向放不下的一行:按可用宽度算缩放系数,整体缩小,不要让内容出屏幕。长说明挪到该行下方的小字。
- 两个文字块不要共用同一 y 区间;数字区的小标题放在大数字上方,留 ≥ 40 的间距。
- 要压暗前面内容再叠新内容时,压暗到 0.04 左右,0.15 仍会干扰阅读。
- 面板高度按最多的一组算,较少的一组留白,不拉伸。

## S5 黑盒(不可分离前缀)的个数与"卡住"与否取决于词干

- B 区黑盒的数量 = 该词干不可分离前缀的个数,不是固定的。fahren 是 5 个(be/er/ver/ent/zer),ziehen 是 4 个(be/er/ver/ent)。
- "卡住"动画(黑盒进去但讲不出常用结果,用来表现冷门/生僻)是否出现,取决于该词干的不可分离前缀里**是否存在确实冷僻或词义严重漂移的项**。fahren 的 zerfahren 很冷门,适合"卡住"；ziehen 的 be/er/ver/ent 四个前缀组合出的动词(beziehen、erziehen、verziehen、entziehen)全部常用,没有一个需要"卡住"。
- 实现前先按 `references/german-fact-check.md` 的流程查清楚每个不可分离前缀的常用度,再决定这个词干的 B 区要不要保留"卡住"分支,不要默认照搬 fahren 一定有卡住。

## S7 名词化车间:泳道数量与每条泳道的构词方式取决于词干

- 名词的构词方式(`-t`、`-ung`、`-er/-e`、名词化不定式、词干名词)由该词干的名词实际属于哪几类决定,不要预设"主线一定是 -t"。fahren 的名词主线是 `-t` 构词(Fahrt 系),ziehen 的名词主线是词干名词(Zug 系,der 为主)。
- 每条泳道放的牌数由数据统计决定,可能相差很大(fahren 最多的一条约 5 张,ziehen 的 Zug 系泳道有 14 张)。牌数多的泳道要做自动换行 + 整体缩放,否则会溢出画面;不要假设一条泳道最多只有 5 张左右就不做溢出处理。
- 冠词比例(der/die/das 的占比)同样要从数据统计,不同词干的分布可能相反(fahren 以 die 为主,ziehen 以 der 为主)。

## 复用现有组件

- `SeparationMoment`(拆装时刻):通过 `wordId` 选词,可选字段 `stressNote`(重音)、`aux`(助动词),`sheet` 控制图签。需要新信息时加可选字段,不新建组件。
- `Blueprint`:背景网格 + 图签,每个场景用 `<Blueprint sheet="BLATT 0n-x">` 包起来。

## S6 双面管 / S7 / S8 的补充(E06)

- 双面管的两种读法各配一幅示意图;翻面在不可分那句开头。可分读法冷门时(如口语、少用)用 `COLORS.ge` 标"少用",不要删掉。每面写出分词(可分 `-ge-`,不可分无 ge)。
- 名词化车间:示例道(如名词化不定式,任何动词都行)用虚线并注明"不计入名词总数",总数只从前缀表的 `noun` 统计(`ARTICLE_COUNTS`),S7 总结卡和 S8 回顾共用。
- 名词牌从右侧滑入,不要从左滑入,否则会压在冠词大字上。
- 预告不点名下一个词干,除非用户已经指定。

## E07 geben 的补充

- **C 区为空时**:S2 地图仍画三区,C 区标空;S6 改讲 X 组(heraus/wieder/hin/durch),用普通管子,只换颜色,不另造新造型(用户明确要求)。
- **S5 黑盒**:geben 的 B 区 6 个(含 über/um/unter),unter 只有名词 der Untergebene 常用,用"卡住"但仍亮出名词。
- **S7 泳道多于 5 条时**(E07 有 6 条,-gabe 14 张分两行):标签宽度按最长文字算,牌子按泳道宽度缩放。
- **S8 回顾 `RecapStage`**(`src/components/geben/RecapStage.tsx`):数字卡 → 本集冠词条与上集冠词条对比(上集计数从上集数据文件 import,不手写) → 词义漂移例子 → 结论大字 → 预告(两个小人对比图)。冠词小格只写数字,靠冠词色区分。
- 额外示例名词(der Angeber、der Herausgeber)画成虚线,不计入总数。

## 接入 Sequence 的写法

```tsx
const s1 = S0_DURATION;
const s2 = s1 + S1_DURATION;
// ...
<Sequence from={s1} durationInFrames={S1_DURATION}><S1Machine /></Sequence>
```
`E0n_DURATION` 是所有场景时长之和,必须把新场景加进去,否则最后一段会被截掉。
E06 起改用 `SCENES` 数组自动累加起始帧和总时长,写法见 `references/voice-first.md`。
