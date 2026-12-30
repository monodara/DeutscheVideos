# E04b · ziehen 造词厂 · 分镜 v0.1

**结构(B 方案 + 管道比喻)**:17 个前缀 → 17 个动词,15 个名词,2 个空位(mit、unter)。

| 区 | 前缀 | 名词 |
|---|---|---|
| A 可分离 10 | an, ein, aus, auf, um(常用档);ab, vor, zu(中速);nach, mit(快进) | Anzug, Einzug, Auszug, Aufzug, Umzug, Abzug, Vorzug, Zuzug, Nachzug;**mit 无** |
| B 不可分离 4 | be, er, ver, ent | Bezug, Erziehung, Verzug, Entzug |
| C 两可 3 | über, durch, unter | Überzug, Durchzug;**unter 无(待核对 Unterzug)** |

15 个名词里,词干名词 `der ·zug` 占 13 个,`die ·ung` 1 个(Erziehung)。与 fahren 最大的不同:冠词主线是 der,不是 die。

词频档位、各名词的存在与词义,均来自我的语言知识和少量词典查询(mitziehen、beiziehen),尚未用 DWDS 全面核对。

## 场景表

| 场景 | 内容 | 帧数 | 与 fahren 的差异 |
|---|---|---|---|
| S0 冷开场 | 1 词干 × 17 前缀 = 17 动词,15 名词,2 空位。钩子:Zug 也是"火车" | 450 | 数字不同;加 Zug 钩子 |
| S1 造词机 | ziehen + an → anziehen,再装 **-zug**(词干名词)→ der Anzug | 390 | 名词化芯片是 `-zug`,不是 `-t` |
| S2 三区地图 | A 可分 10 / B 不可分 4 / C 两可 3 | 360 | B 区没有"卡住" |
| S3 A 区 | 总览 12s → 逐根放大(常用 5 根 300f,中速 3 根 150f,快进 2 根 105f)→ 回总览点亮名词 | 2760 | 档位同 fahren;管末端是"拉"的场景 |
| S4 拆装时刻 | 复用 SeparationMoment,重点 haben / sein(词待选) | 720 | aux 字段成为主角 |
| S5 B 区 | be, er, ver, ent 四个黑盒,全部正常出结果 | 1140 | 取消 jam 动画 |
| S6 C 区 | über, durch, unter 双面管:翻面看两种读法 | 1050 | 3 根,um 已在 A 区 |
| S7 名词化车间 | 主线 `der -zug`(13 个);副线 `-ung`、`-er`、名词化不定式 | 1260 | 主泳道改为 der,没有 `-t` 泳道 |
| S8 回顾与预告 | 数字从数据统计;比例条 der 13 / die 1 / das 1 | 420 | 与 fahren 的比例相反 |

总计约 8550 帧(约 285 秒),为计算值,尚未核对。

## A 区各管末端的"拉"场景

| 前缀 | 场景 | 名词 |
|---|---|---|
| an | 外套被拉到身上 | Anzug(西装) |
| ein | 一箱家具拉进新家 | Einzug(搬入) |
| aus | 箱子拉出旧家 | Auszug(搬出) |
| auf | 电梯缆绳向上拉 | Aufzug(电梯) |
| um | 搬家车装满箱子 | Umzug(搬家) |
| ab | 账单上一块被拉走 | Abzug(扣除) |
| vor | 一张卡被拉到最前面 | Vorzug(优先) |
| zu | 一个人拉着行李到新城 | Zuzug(迁入) |
| nach | 拖着一节小车跟在后面 | Nachzug(家属团聚) |
| mit | 两个人同拉一根绳 | (无名词,空位) |

## 待确认

1. S4 用哪个词演示 haben / sein:ausziehen(脱衣 haben,搬出 sein)或 umziehen(换衣 haben,搬家 sein)。
2. unter 是否算空位(Unterzug 是建筑里的梁,冷门)。
3. A 区末端"拉"场景是否采用上表。
