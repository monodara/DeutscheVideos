# E06 · stehen 造词厂 · 分镜 v0.1

**结构(与 E04/E05 相同的 S0–S8 骨架 + 管道比喻)**:19 个前缀 → 19 个动词,16 个名词,3 个空位(nach、durch、er)。

| 区 | 前缀 | 名词 |
|---|---|---|
| A 可分离 10 | auf, an, aus, zu, vor(常用档);bei, ab, durch(中速);ein, nach(快进) | Aufstand, Anstand, Ausstand, Zustand, Vorstand, Beistand, Abstand, Einstand;**durch、nach 无** |
| B 不可分离 6 | be, ent, ge, ver, wider;er(卡住) | Bestand, Entstehung, Geständnis, Verstand(另有 Verständnis), Widerstand;**er 无** |
| C 两可 3 | über, unter, um | Überstand, Unterstand, Umstand |

16 个名词里,词干名词 `der ·stand` 占 14 个,`die ·ung` 1 个(Entstehung),`das ·nis` 1 个(Geständnis)。与 ziehen 一样主线是 der;新增 `-nis` 词尾(das)。

**本集主题:意思漂移。** Stand 系名词大多离开了"站"的字面义:Zustand 状态、Vorstand 董事会、Abstand 距离、Anstand 得体、Umstand 情况、Verstand 理智、Aufstand 起义。

用户已确认:Ausstand、Einstand、Überstand 计入;um 放 C 区;durchstehen 放 A 区;Zustand/zustehen、Anstand/anstehen 算同一词族。
词频档位与词义来自我的语言知识,尚未用 DWDS 全面核对。

## 旁白与字幕

- **字幕**(画面上的 `text`):正常的中德混排,例如"aufstehen,起床。"
- **配音**(TTS 读的 `voice`):纯中文,德语词只出现在画面和字幕上,例如"意思是起床。"
- 配音:腾讯云大模型音色 501000 智斌,语速 1.3,采样率 24k。

## 先配音,再定时长(新流程)

E04/E05 是先按字数估时间点,再塞配音,结果重叠较多。E06 反过来:

1. 每个场景的旁白写成有序列表,每条有稳定的 `id`、字幕 `text`、配音 `voice`,**不手写 `at`**。
2. 脚本逐条合成配音,把每条的实际时长写进 `src/data/stehen-voice-timing.json`。只合成文字有变化的条目,不重复调用。
3. 数据模块按实际时长推算每条的开始帧:上一条结束 + 固定间隔;场景时长 = 最后一条结束 + 收尾留白。
4. 动画节拍引用旁白条目的开始帧(例如"B 区在 `s2.zoneB` 这条旁白开始时亮起"),不再写死帧数。改了旁白,画面自动跟着对齐。

结果:配音之间不会重叠;代价是每个场景要先合成一遍才能出静帧。

## 场景表

| 场景 | 内容 | 帧数 | 与 ziehen 的差异 |
|---|---|---|---|
| S0 冷开场 | 1 词干 × 19 前缀 = 19 动词,16 名词,3 空位 | 由配音决定 | 数字不同 |
| S1 造词机 | stehen + auf → aufstehen,再装词干名词 `-stand` → der Aufstand | 由配音决定 | 名词芯片是 `-stand` |
| S2 三区地图 | A 可分 10 / B 不可分 6 / C 两可 3 | 由配音决定 | B 区 6 个,有"卡住" |
| S3 A 区 | 总览 → 逐根放大(常用 5、中速 3、快进 2)→ 回总览点亮名词 | 由配音决定 | 管末端是"站"的场景 |
| S4 拆装时刻 | aufstehen:错位 → 跳尾 → 完成时 ge 三明治;助动词 sein,分词 gestanden 不规则 | 720(组件固定) | 新增 STEHEN 例句数据 |
| S5 B 区 | be, ent, ge, ver, wider 五个黑盒正常出结果;er 卡住 | 由配音决定 | 6 个黑盒,新增 ge、wider |
| S6 C 区 | über, unter, um 双面管:翻面看两种读法 | 由配音决定 | 与 ziehen 前缀不同 |
| S7 名词化车间 | 主线 `der -stand`(14 个);副线 `-ung`(die)、`-nis`(das)、名词化不定式(das) | 由配音决定 | 新增 `-nis` 泳道,去掉 `-er` 泳道 |
| S8 回顾与预告 | 数字从数据统计;比例条 der 14 / die 1 / das 1 | 由配音决定 | — |

总时长目标约 4:45,实际以配音为准。

## A 区各管末端的"站"场景

| 前缀 | 档位 | 场景 | 名词 |
|---|---|---|---|
| auf | 常用 | 小人从躺着到站起来 | Aufstand(起义):一群人举拳站起 |
| an | 常用 | 小人站到队尾排队 | Anstand(得体):站姿端正 |
| aus | 常用 | 一个位置空着,人还没到 | Ausstand(罢工):举牌站在门外 |
| zu | 常用 | 一份东西分到他面前(应得) | Zustand(状态):仪表指针 |
| vor | 常用 | 一个人站到队伍最前面 | Vorstand(董事会):会议桌主位 |
| bei | 中速 | 站在旁边扶一把 | Beistand(援助) |
| ab | 中速 | 两人之间隔开一段 | Abstand(距离):尺子 |
| durch | 中速 | 顶着风雨站到最后 | (无名词,空位) |
| ein | 快进 | 站出来担保 | Einstand(首秀) |
| nach | 快进 | 站在后面,矮一截 | (无名词,空位) |

## 需要改的共享代码

- `Cue` 类型加 `id` 与可选的 `voice`(旧集不受影响)。
- `BlackBoxItem.id` 加 `ge`、`wider`;`COLORS.prefix` 若缺这两个前缀色要补。
- `NounLane.id` 加 `nis`。
- `export-timeline.ts`、`synth-voice.ts` 支持 stehen,配音读 `voice ?? text`。

## 待确认

1. A 区档位(常用 auf/an/aus/zu/vor,中速 bei/ab/durch,快进 ein/nach)。
2. A 区末端"站"场景是否采用上表。
3. S7 泳道:加 `-nis`,不放 `-er`(Vorsteher 存在但少见)。
4. "先配音再定时长"的流程设计。
