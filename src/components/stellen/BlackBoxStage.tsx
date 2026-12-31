import React from 'react';
import { useCurrentFrame } from 'remotion';
import { COLORS } from '../../theme';
import { ARTICLE_COLOR, BLACK_BOXES, S5, type BlackBox } from '../../data/stellen';
import { Person, T, clamp01, lerp } from './parts';

// ============ B 区 · 5 个黑盒(不可分前缀) ============
// 局部坐标 1600×900。stellen 从进料线进入黑盒,看不到内部,只看出口。
// 节拍取自旁白:芯片在 verb 句开始时落入,出口卡在 verb 句中途弹出,名词在 noun 句亮起;
// s5.sum 时五张卡的冠词条一起闪;s5.rules 起压暗黑盒,三个标志随 s5.r1 / r2 / r3 依次出现。
// 本集没有"卡住":五个不可分前缀都有名词。

const GOLD = COLORS.prefix.blackGold;
const BODY = COLORS.prefix.black;
const XS = [360, 620, 880, 1140, 1400];
const BOX_Y = 330;
const BOX_W = 180;
const BOX_H = 190;
const FEED_Y = 270;
const CARD_Y = 565;
const CARD_W = 226;
const CARD_H = 210;
const WARN = '#FF6B6B';

const smooth = (x: number): number => {
  const t = clamp01(x);
  return t * t * (3 - 2 * t);
};
const seg = (v: number, a: number, b: number): number => smooth((v - a) / (b - a));

const Gear: React.FC<{ cx: number; cy: number; angle: number; op: number }> = ({ cx, cy, angle, op }) => (
  <g transform={`translate(${cx},${cy}) rotate(${angle})`} opacity={op} stroke={GOLD} strokeWidth={3} fill="none">
    <circle r={20} />
    <circle r={6} />
    {[0, 45, 90, 135].map((a) => (
      <line key={a} x1={-28} y1={0} x2={28} y2={0} transform={`rotate(${a})`} />
    ))}
  </g>
);

const BoxView: React.FC<{ item: BlackBox; i: number; frame: number }> = ({ item, i, frame }) => {
  const cx = XS[i];
  const s = S5.start[item.narr.verb.id];
  const n = S5.start[item.narr.noun.id];
  const sumAt = S5.start['s5.sum'];
  const introP = seg(frame, 20 + i * 12, 40 + i * 12);
  const boxOp = introP * (frame >= s ? 1 : 0.4);

  // 芯片沿进料线移动、落入黑盒
  const travel = seg(frame, s, s + 18);
  const drop = seg(frame, s + 18, s + 28);
  const chipX = lerp(190, cx, travel);
  const chipY = lerp(FEED_Y, BOX_Y + 75, drop);
  const chipOp = frame < s || frame > s + 34 ? 0 : frame > s + 28 ? 1 - (frame - s - 28) / 6 : 1;

  // 处理中 → 出口
  const outAt = s + 45;
  const processing = frame >= s + 28 && frame < outAt;
  const outP = seg(frame, outAt, outAt + 14);
  const nounP = seg(frame, n, n + 14);
  const pulse = processing ? 0.5 + 0.5 * Math.sin(frame / 3) : 0;
  const sumP = frame >= sumAt ? 0.5 + 0.5 * Math.sin((frame - sumAt) / 4) : 0;

  const cardX = cx - CARD_W / 2;
  const cardSlide = (1 - outP) * 18;
  const prefixSize = item.prefix.length > 3 ? 42 : 52;
  const noun = item.noun!;
  const art = ARTICLE_COLOR[noun.article];

  return (
    <g>
      {/* 进料落管 */}
      <line x1={cx} y1={FEED_Y} x2={cx} y2={BOX_Y} stroke={GOLD} strokeOpacity={0.4 * introP} strokeWidth={3} strokeDasharray="6 5" />

      {/* 黑盒本体 */}
      <g opacity={boxOp}>
        <rect x={cx - BOX_W / 2} y={BOX_Y} width={BOX_W} height={BOX_H} rx={12} fill={BODY} stroke={GOLD} strokeWidth={3 + pulse * 3} />
        <T x={cx} y={BOX_Y + 62} text={`${item.prefix}-`} size={prefixSize} color={GOLD} />
        <T x={cx} y={BOX_Y + BOX_H - 14} text="BLACK BOX" size={13} weight={500} color={GOLD} op={0.6} />
        {processing && <Gear cx={cx} cy={BOX_Y + 122} angle={frame * 7} op={0.9} />}
        {outP > 0 && <T x={cx} y={BOX_Y + 130} text={item.feelZh} size={18} weight={500} color={GOLD} op={outP} />}
      </g>

      {/* stell- 芯片从进料线落入黑盒 */}
      {chipOp > 0 && (
        <g opacity={chipOp}>
          <rect x={chipX - 42} y={chipY - 16} width={84} height={32} rx={16} fill={COLORS.stem} />
          <T x={chipX} y={chipY + 6} text="stell-" size={19} color={COLORS.bgDeep} />
        </g>
      )}

      {/* 出口箭头 + 卡片 */}
      {outP > 0 && (
        <g opacity={outP}>
          <line x1={cx} y1={BOX_Y + BOX_H} x2={cx} y2={CARD_Y - 6} stroke={GOLD} strokeWidth={4} />
          <polygon points="-9,-14 0,0 9,-14" fill={GOLD} transform={`translate(${cx},${CARD_Y - 4})`} />
          <g transform={`translate(0,${cardSlide})`}>
            <rect x={cardX} y={CARD_Y} width={CARD_W} height={CARD_H} rx={10} fill={COLORS.bgDeep} stroke={GOLD} strokeWidth={3} />
            <text x={cx} y={CARD_Y + 46} fontSize={24} fontWeight={800} textAnchor="middle" fill={COLORS.ink}>
              <tspan fill={GOLD}>{item.prefix}</tspan>stellen
            </text>
            <T x={cx} y={CARD_Y + 82} text={item.cardZh} size={18} weight={500} color={COLORS.ink} />
            <line x1={cardX + 18} y1={CARD_Y + 104} x2={cardX + CARD_W - 18} y2={CARD_Y + 104} stroke={COLORS.inkDim} strokeOpacity={0.4} />
            <g opacity={nounP}>
              <rect x={cardX} y={CARD_Y + 118} width={8 + 4 * sumP} height={56} fill={art} />
              <text x={cardX + 20} y={CARD_Y + 146} fontSize={21} fontWeight={800} fill={COLORS.ink}>
                <tspan fill={art}>{noun.article} </tspan>{noun.text}
              </text>
              <T x={cardX + 20} y={CARD_Y + 170} text={noun.glossZh} size={15} weight={500} color={COLORS.inkDim} anchor="start" />
            </g>
            {item.tag && (
              <g opacity={outP}>
                <rect x={cx - 44} y={CARD_Y + CARD_H - 30} width={88} height={24} rx={12} fill="none" stroke={COLORS.inkDim} strokeDasharray="4 3" />
                <T x={cx} y={CARD_Y + CARD_H - 13} text={item.tag} size={14} weight={600} color={COLORS.inkDim} />
              </g>
            )}
          </g>
        </g>
      )}
    </g>
  );
};

// ---- 三个标志 ----
const Flags: React.FC<{ frame: number }> = ({ frame }) => {
  const titleOp = seg(frame, S5.start['s5.rules'] + 8, S5.start['s5.rules'] + 24);
  const f1 = seg(frame, S5.start['s5.r1'], S5.start['s5.r1'] + 18);
  const f2 = seg(frame, S5.start['s5.r2'], S5.start['s5.r2'] + 18);
  const f3 = seg(frame, S5.start['s5.r3'], S5.start['s5.r3'] + 18);
  const cardY = 380;
  const cardH = 300;
  const xs = [100, 600, 1100];
  const card = (x: number, op: number, title: string, children: React.ReactNode, caption: string) => (
    <g opacity={op} transform={`translate(0,${(1 - op) * 14})`}>
      <rect x={x} y={cardY} width={400} height={cardH} rx={14} fill={COLORS.bgDeep} stroke={GOLD} strokeWidth={3} />
      <T x={x + 200} y={cardY + 52} text={title} size={34} color={GOLD} />
      {children}
      <T x={x + 200} y={cardY + cardH - 26} text={caption} size={20} weight={500} color={COLORS.inkDim} />
    </g>
  );
  const chip = (x: number, y: number, w: number, text: string, color: string, dim = false) => (
    <g opacity={dim ? 0.35 : 1}>
      <rect x={x} y={y} width={w} height={52} rx={8} fill={`${color}22`} stroke={color} strokeWidth={3} />
      <T x={x + w / 2} y={y + 36} text={text} size={30} color={COLORS.ink} />
    </g>
  );
  const stressLine = (y: number, prefix: string) => (
    <text x={300} y={y} fontSize={34} fontWeight={800} textAnchor="middle" fill={COLORS.ink}>
      <tspan fill={GOLD} fillOpacity={0.7}>{prefix}</tspan>
      <tspan fill={COLORS.stem}>STÉLL</tspan>
      <tspan>en</tspan>
    </text>
  );
  return (
    <g>
      <T x={800} y={320} text="不可分前缀的三个标志" size={36} color={COLORS.ink} op={titleOp} />
      {card(xs[0], f1, '① 不重读', (
        <g>
          {stressLine(cardY + 130, 'be')}
          {stressLine(cardY + 178, 'ver')}
          {stressLine(cardY + 226, 'ent')}
        </g>
      ), '重音落在词干,不在前缀')}
      {card(xs[1], f2, '② 不跳尾', (
        <g>
          {chip(xs[1] + 70, cardY + 120, 90, 'be', GOLD)}
          {chip(xs[1] + 160, cardY + 120, 150, 'stelle', COLORS.stem)}
          <line x1={xs[1] + 160} y1={cardY + 108} x2={xs[1] + 160} y2={cardY + 184} stroke={COLORS.ink} strokeWidth={4} />
          <T x={xs[1] + 200} y={cardY + 218} text="Ich bestelle Pizza." size={24} weight={600} color={COLORS.ink} />
        </g>
      ), '前缀焊死在词干上,句子里不分开')}
      {card(xs[2], f3, '③ 分词无 ge', (
        <g>
          {chip(xs[2] + 30, cardY + 112, 76, 'be', GOLD)}
          <g>
            {chip(xs[2] + 114, cardY + 112, 80, 'ge', COLORS.ge, true)}
            <line x1={xs[2] + 110} y1={cardY + 106} x2={xs[2] + 198} y2={cardY + 170} stroke={WARN} strokeWidth={5} />
          </g>
          {chip(xs[2] + 202, cardY + 112, 140, 'stellt', COLORS.stem)}
          <T x={xs[2] + 200} y={cardY + 220} text="bestellt · verstellt · entstellt" size={20} weight={600} color={COLORS.ink} />
        </g>
      ), '没有 ge,直接以 -t 结尾')}
    </g>
  );
};

export const BlackBoxStage: React.FC = () => {
  const frame = useCurrentFrame();
  const introP = seg(frame, 0, 20);
  const rulesAt = S5.start['s5.rules'];
  const dim = frame >= rulesAt ? 1 - 0.96 * seg(frame, rulesAt, rulesAt + 20) : 1; // 压暗到约 0.04,不干扰阅读

  return (
    <g>
      <text x={40} y={64} fontSize={34} fontWeight={800} fill={COLORS.ink} opacity={introP}>
        E08 · <tspan fill={COLORS.stem}>stellen</tspan> 造词厂 · B 区
      </text>
      <text x={40} y={96} fontSize={20} fill={COLORS.inkDim} opacity={introP}>
        {BLACK_BOXES.length} 个黑盒(不可分前缀):看不见内部,只看出口
      </text>

      <g opacity={dim}>
        <g opacity={introP}>
          <rect x={40} y={215} width={150} height={110} rx={12} fill={COLORS.bgDeep} stroke={COLORS.stem} strokeWidth={3} />
          <T x={115} y={250} text="stellen" size={26} color={COLORS.stem} />
          <Person x={115} y={316} s={0.42} color={COLORS.stem} arm="side" />
          <line x1={190} y1={FEED_Y} x2={XS[XS.length - 1]} y2={FEED_Y} stroke={GOLD} strokeOpacity={0.35} strokeWidth={14} />
          <line x1={190} y1={FEED_Y} x2={XS[XS.length - 1]} y2={FEED_Y} stroke={GOLD} strokeWidth={2.5} strokeDasharray="12 10" strokeDashoffset={-(frame * 2) % 22} />
        </g>
        {BLACK_BOXES.map((b, i) => (
          <BoxView key={b.id} item={b} i={i} frame={frame} />
        ))}
      </g>

      {frame >= rulesAt && <Flags frame={frame} />}
    </g>
  );
};
