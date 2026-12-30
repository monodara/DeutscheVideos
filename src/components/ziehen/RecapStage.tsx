import React from 'react';
import {useCurrentFrame} from 'remotion';
import {COLORS} from '../../theme';
import {ARTICLE_COLOR, BLACK_BOXES, DUAL_ITEMS, ZIEHEN_PIPES} from '../../data/ziehen';
import {T, clamp01} from './parts';

// ============ S8 回顾与预告 ============
// 三张数字卡(1 词干 / 19 动词 / 15 名词) → 冠词比例条 → 一句话要点 → 预告:下一台机器换词干。
// 数字全部从数据统计,不手写。局部坐标 1600×900。

const smooth = (x: number): number => {
  const t = clamp01(x);
  return t * t * (3 - 2 * t);
};
const seg = (v: number, a: number, b: number): number => smooth((v - a) / (b - a));

const NOUNS = [
  ...ZIEHEN_PIPES.map((p) => p.noun),
  ...BLACK_BOXES.map((b) => b.noun),
  ...DUAL_ITEMS.map((d) => d.noun),
].filter((n): n is NonNullable<typeof n> => !!n);
const VERBS = ZIEHEN_PIPES.length + BLACK_BOXES.length + DUAL_ITEMS.length;
const COUNT = {
  die: NOUNS.filter((n) => n.article === 'die').length,
  der: NOUNS.filter((n) => n.article === 'der').length,
  das: NOUNS.filter((n) => n.article === 'das').length,
};
const HINT = {die: '-ung', der: '词干名词 Zug', das: ''};

export const RecapStage: React.FC = () => {
  const frame = useCurrentFrame();

  const tiles = [
    {big: '1', label: '个词干', sub: 'ziehen', color: COLORS.stem, at: 30},
    {big: String(VERBS), label: '个动词', sub: `A ${ZIEHEN_PIPES.length} · B ${BLACK_BOXES.length} · C ${DUAL_ITEMS.length}`, color: COLORS.ink, at: 60},
    {big: String(NOUNS.length), label: '个名词', sub: `${VERBS - NOUNS.length} 个没有名词`, color: COLORS.ink, at: 120},
  ];

  const barP = seg(frame, 195, 240);
  const BAR_X = 60;
  const BAR_W = 1480;
  const order = (['die', 'der', 'das'] as const).slice().sort((x, y) => COUNT[y] - COUNT[x]); // 数量多的在前
  let bx = BAR_X;

  const fade = 1 - 0.96 * seg(frame, 360, 378); // 预告出现时压暗前面内容
  const tease = seg(frame, 366, 390);

  return (
    <g>
      <text x={40} y={64} fontSize={34} fontWeight={800} fill={COLORS.ink} opacity={seg(frame, 0, 15)}>
        E05 · <tspan fill={COLORS.stem}>ziehen</tspan> 造词厂 · 回顾
      </text>

      <g opacity={fade}>
        {tiles.map((t, i) => {
          const p = seg(frame, t.at, t.at + 20);
          const x = 40 + i * 520;
          return (
            <g key={t.label} opacity={p} transform={`translate(0,${(1 - p) * 16})`}>
              <rect x={x} y={150} width={480} height={190} rx={16} fill={COLORS.bgDeep} stroke={t.color} strokeWidth={3} />
              <T x={x + 130} y={275} text={t.big} size={120} color={t.color} weight={800} />
              <T x={x + 330} y={238} text={t.label} size={34} color={COLORS.inkDim} />
              <T x={x + 330} y={288} text={t.sub} size={28} color={t.color === COLORS.stem ? COLORS.stem : COLORS.inkDim} />
            </g>
          );
        })}

        {/* 冠词比例条 */}
        <T x={BAR_X} y={420} text={`${NOUNS.length} 个名词,按冠词分`} size={26} color={COLORS.inkDim} anchor="start"
          op={seg(frame, 190, 205)} />
        {order.map((a) => {
          const w = (COUNT[a] / NOUNS.length) * BAR_W * barP;
          const x = bx;
          bx += w;
          const label = HINT[a] && w > 400 ? `${a} ${COUNT[a]} · ${HINT[a]}` : `${a} ${COUNT[a]}`;
          return (
            <g key={a}>
              <rect x={x} y={440} width={Math.max(0, w - 4)} height={80} rx={10} fill={`${ARTICLE_COLOR[a]}33`} stroke={ARTICLE_COLOR[a]} strokeWidth={3} />
              {w > 90 && (
                <T x={x + (w - 4) / 2} y={492} text={label} size={a === 'das' ? 22 : 30} color={ARTICLE_COLOR[a]} op={barP > 0.9 ? 1 : 0} />
              )}
            </g>
          );
        })}

        <T x={800} y={680} text="前缀改意思,构词定冠词" size={52} color={COLORS.ink} weight={800} op={seg(frame, 315, 335)} />
      </g>

      {/* 预告 */}
      <g opacity={tease}>
        <rect x={650} y={330} width={300} height={90} rx={16} fill={`${COLORS.stem}1A`} stroke={COLORS.stem} strokeWidth={4} strokeDasharray="12 8" />
        <T x={800} y={395} text="?" size={64} color={COLORS.stem} weight={800} />
        <T x={800} y={510} text="下一台机器" size={44} color={COLORS.ink} weight={800} />
        <T x={800} y={565} text="换一个词干" size={34} color={COLORS.inkDim} />
      </g>
    </g>
  );
};
