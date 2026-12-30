# Wortwerk · 德语造词厂

用「德式工业」世界观讲德语构词的系列短视频:
词干 = 机床(铭牌 + 标准工件循环),前缀 = 彩色方向管道,后缀 = 包装模具,复合词 = 装配咬合。
基于 [Remotion](https://remotion.dev) 数据驱动生成 1080p MP4。

## 命令

```bash
npm run studio      # 浏览器实时预览所有 composition
npm run render:e02  # 渲染 E02 十根管道 → out/e02-pipes.mp4
npm run render:e03  # 渲染 E03 setzen 产线 → out/e03-setzen.mp4
```

## 结构

```
src/
  theme.ts               # 蓝图配色 + 前缀颜色系统(全系列图例)
  data/
    prefixes.ts          # 前缀管道定义(方向含义/颜色/演示词/接入机床)
    words.ts             # 词条数据(语素拆分/IPA/释义/例句/徽章)
  components/
    Blueprint.tsx        # 图纸底板(网格+图框+图签)
    Chip.tsx             # 语素芯片(前缀色/词干色/后缀色)
    MicroArrow.tsx       # 前缀方向微图标
    Pipe.tsx             # 管道 + 插头 + 闪光
    Machine.tsx          # 机床(铭牌 Typenschild + 标准工件动作循环)
    Piktogram.tsx        # DIN 安全标志风格的动作小人
    WordDemo.tsx         # 演示窗口:词干动作 × 管道方向 = 含义
    WordCard.tsx         # 产线工单(词卡版式)
    SeparationMoment.tsx # 拆装时刻(可分前缀跳尾 + ge 三明治)
  episodes/
    E02Pipes.tsx         # 十根管道(前缀钥匙集)
    E03Setzen.tsx        # setzen 产线
  Root.tsx               # composition 注册
```

## 设计规则

- **前缀颜色即图例**:每根管道一个固定颜色(ab 灰 / an 橙 / auf 黄 / aus 深蓝 / ein 青 / mit 紫 / nach 浅紫 / vor 红 / zu 金 / 黑盒黑金),贯穿所有集数
- **含义可视化**:派生词含义 = 词干机器动作 × 前缀方向(方块去向),不靠插图靠推演
- **德语特有动画**:可分前缀句内跳尾(V2)、完成时 ge 三明治、名词冠词色条(der 蓝 / die 红 / das 绿)
- **双语就绪**:词条数据含 `zh/en` 双字段,后续只换配音轨 + 字幕轨即可出海

## 路线图

- [x] E02 十根管道 · E03 setzen 产线(样片)
- [ ] E04–E07:nehmen / tragen / halten / fallen 产线
- [ ] E08 包装车间(-ung/-er/-bar/-heit 后缀流水线)
- [ ] E09 组装车间(复合词 Komposita)
- [ ] E10 质检日(sitzen/setzen · stehen/stellen · liegen/legen · hängen 双读音)
- [ ] 旁白配音轨(zh → en)+ 字幕自动生成
