// Wortwerk 工程蓝图主题
// 前缀颜色系统 = 全系列的"地图图例":每根管道一个固定颜色,贯穿所有集数

export const COLORS = {
  bg: '#0A1C2E',
  bgDeep: '#06121F',
  grid: 'rgba(140, 180, 220, 0.07)',
  gridBold: 'rgba(140, 180, 220, 0.14)',
  ink: '#E9F2FB',
  inkDim: '#8FA9C2',
  line: 'rgba(233, 242, 251, 0.8)',

  stem: '#6FC3FF', // 词干芯片
  suffix: '#79DB8F', // 后缀芯片 (-ung ...)
  ge: '#F0B429', // 完成时 ge 夹层
  end: 'rgba(255,255,255,0.35)', // 词尾

  // 名词词性色条(国际通用惯例)
  gender: {
    der: '#6FA8FF',
    die: '#FF6B81',
    das: '#5FD68A',
  },

  // 十根主管道 + 辅管道 + 黑盒组
  prefix: {
    ab: '#A9B7C6', // 离开/掉落
    an: '#FF9A4D', // 贴上/靠近
    auf: '#FFD34D', // 向上/打开
    aus: '#4D8DFF', // 向外
    ein: '#3DD6B5', // 进入
    mit: '#B18CFF', // 一起
    nach: '#D77FF2', // 跟随
    vor: '#FF6B5E', // 向前
    zu: '#E8B84B', // 合上/到
    bei: '#8FD3C8', // 在旁(E04 fahren:只有名词常用的冷门管)
    unter: '#9AA7B4', // 在下(E04 fahren:两可前缀里最冷门的一根)
    ueber: '#F26FB1', // 越过(双面管)
    um: '#B7E563', // 绕/改变(双面管)
    durch: '#4DD0E1', // 穿过(双面管)
    heraus: '#FF8FB8', // 从里到外(E07 geben:副词性可分前缀)
    wieder: '#A3E635', // 再一次 / 回来(避开 das 绿)
    hin: '#FFC48C', // 朝那边去(浅桃色,与 an 的橙色区分)
    fest: '#E879F9', // 固定(E08 stellen:feststellen)
    her: '#FDA4AF', // 到这边来 / 制成(E08 stellen:herstellen)
    dar: '#67E8F9', // 摆出来给人看(E08 stellen:darstellen)
    fort: '#C084FC', // 继续往前(E09 setzen:fortsetzen)
    voraus: '#FCA5A5', // 预先(E09 setzen:复合前缀,vor 的浅色)
    zusammen: '#C7D2FE', // 合到一起(E09 setzen:复合前缀)
    teil: '#BEF264', // 分得一份(E10 nehmen:teilnehmen)
    wahr: '#67E8F9', // 注意到(E10 nehmen:wahrnehmen)
    weg: '#FCA5A5', // 拿开(E10 nehmen:wegnehmen)
    zurueck: '#C4B5FD', // 拿回来(E10 nehmen:zurücknehmen)
    entgegen: '#FDBA74', // 迎面(E10 nehmen:复合前缀 entgegennehmen)
    black: '#1B1B22', // 黑盒机身填充(哑黑)—— 只用于画机箱体
    blackGold: '#D9B452', // 黑盒的图例色(芯片/标注/管道/图例)—— 深底上必须用金色
  },
};

export const FONT = {
  sans: "'Segoe UI', 'Microsoft YaHei', 'PingFang SC', 'Noto Sans SC', sans-serif",
  mono: "'Cascadia Code', 'Consolas', 'JetBrains Mono', monospace",
};
