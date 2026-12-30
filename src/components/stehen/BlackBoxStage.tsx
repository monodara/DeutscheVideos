import React from 'react';
import { useCurrentFrame } from 'remotion';
import { COLORS } from '../../theme';
import { ARTICLE_COLOR, BLACK_BOXES, S5, type BlackBox } from '../../data/stehen';
import { Person, T, clamp01, lerp } from './parts';

// ============ B 区 · 6 个黑盒(不可分前缀) ============
// 局部坐标 1600×900。stehen 从进料线进入黑盒,看不到内部,只看出口。
// 节拍取自旁白:芯片在 verb 句开始时落入,出口卡在 verb 句中途弹出,名词在 noun 句亮起;
// s5.rules 起压暗黑盒,三个标志随 s5.r1 / r2 / r3 依次出现。

const GOLD = COLORS.prefix.blackGold;
const BODY = COLORS.prefix.black;
const XS = [320, 534, 748, 962, 1176, 1390];
const BOX_Y = 330;
const BOX_W = 170;
const BOX_H = 190;
const FEED_Y = 270;
const CARD_Y = 565;
const CARD_W = 200;
const CARD_H = 220;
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
  const introP = seg(frame, 20 + i * 12, 40 + i * 12);
  const boxOp = introP * (frame >= s ? 1 : 0.4);

  // 芯片沿进料线移动、落入黑盒
  const travel = seg(frame, s, s + 18);
  const drop = seg(frame, s + 18, s + 28);
  const chipX = lerp(190, cx, travel);
  const chipY = lerp(FEED_Y, BOX_Y + 75, drop);
  const chipOp = frame < s || frame > s + 34 ? 0 : frame > s + 28 ? 1 - (frame - s - 28) / 6 : 1;

  // 处理中 → 出口
  const outAt = item.jam ? n : s + 45;
  const processing = frame >= s + 28 && frame < outAt;
  const outP = seg(frame, outAt, outAt + 14);
  const nounP = seg(frame, item.jam ? n + 12 : n, (item.jam ? n + 12 : n) + 14);
  const jamAmt = item.jam && frame >= s + 28 ? (frame < n ? 1 : Math.max(0, 1 - (frame - n) / 20)) : 0;
  const shake = item.jam && processing ? Math.sin(frame * 1.7) * 4 : 0;
  const pulse = processing && !item.jam ? 0.5 + 0.5 * Math.sin(frame / 3) : 0;

  const cardX = cx - CARD_W / 2;
  const cardSlide = (1 - outP) * 18;
  const prefixSize = item.prefix.length > 3 ? 42 : 52;

  return (
    <g>
      {/* 进料落管 */}
      <line x1={cx} y1={FEED_Y} x2={cx} y2={BOX_Y} stroke={GOLD} strokeOpacity={0.4 * introP} strokeWidth={3} strokeDasharray="6 5" />

      {/* 黑盒本体 */}
      <g opacity={boxOp} transform={`translate(${shake},0)`}>
        <rect x={cx - BOX_W / 2} y={BOX_Y} width={BOX_W} height={BOX_H} rx={12} fill={BODY} stroke={GOLD} strokeWidth={3 + pulse * 3} />
        <T x={cx} y={BOX_Y + 62} text={`${item.prefix}-`} size={prefixSize} color={GOLD} />
        <T x={cx} y={BOX_Y + BOX_H - 14} text="BLACK BOX" size={13} weight={500} color={GOLD} op={0.6} />
        {processing && !item.jam && <Gear cx={cx} cy={BOX_Y + 122} angle={frame * 7} op={0.9} />}
        {outP > 0 && !item.jam && <T x={cx} y={BOX_Y + 130} text={item.feelZh} size={18} weight={500} color={GOLD} op={outP} />}
        {jamAmt > 0 && (
          <g opacity={jamAmt} transform={`translate(${cx},${BOX_Y + 112}) rotate(-8)`}>
            <rect x={-56} y={-24} width={112} height={46} rx={8} fill="none" stroke={WARN} strokeWidth={3} />
            <T x={0} y={10} text="卡住" size={30} color={WARN} />
          </g>
        )}
      </g>

      {/* 烟 */}
      {jamAmt > 0 &&
        [0, 1, 2].map((k) => {
          const ph = ((frame + k * 14) % 42) / 42;
          return (
            <circle key={k} cx={cx - 40 + k * 40 + Math.sin(frame / 6 + k) * 6} cy={BOX_Y - ph * 60}
              r={8 + ph * 14} fill={COLORS.inkDim} opacity={(1 - ph) * 0.45 * jamAmt} />
          );
        })}

      {/* steh- 芯片从进料线落入黑盒 */}
      {chipOp > 0 && (
        <g opacity={chipOp}>
          <rect x={chipX - 38} y={chipY - 16} width={76} height={32} rx={16} fill={COLORS.stem} />
          <T x={chipX} y={chipY + 6} text="steh-" size={19} color={COLORS.bgDeep} />
        </g>
      )}

      {/* 出口箭头 + 卡片 */}
      {outP > 0 && (
        <g opacity={outP}>
          <line x1={cx} y1={BOX_Y + BOX_H} x2={cx} y2={CARD_Y - 6} stroke={item.jam ? COLORS.inkDim : GOLD} strokeWidth={4} />
          <polygon points="-9,-14 0,0 9,-14" fill={item.jam ? COLORS.inkDim : GOLD} transform={`translate(${cx},${CARD_Y - 4})`} />
          <g transform={`translate(0,${cardSlide})`}>
            <rect x={cardX} y={CARD_Y} width={CARD_W} height={CARD_H} rx={10} fill={COLORS.bgDeep}
              stroke={item.jam ? COLORS.inkDim : GOLD} strokeWidth={item.jam ? 2 : 3} strokeDasharray={item.jam ? '7 5' : undefined} />
            <text x={cx} y={CARD_Y + 46} fontSize={24} fontWeight={800} textAnchor="middle" fill={item.jam ? COLORS.inkDim : COLORS.ink}>
              <tspan fill={GOLD}>{item.prefix}</tspan>stehen
            </text>
            <T x={cx} y={CARD_Y + 82} text={item.meaningZh} size={18} weight={500} color={item.jam ? COLORS.inkDim : COLORS.ink} />
            <line x1={cardX + 18} y1={CARD_Y + 104} x2={cardX + CARD_W - 18} y2={CARD_Y + 104} stroke={COLORS.inkDim} strokeOpacity={0.4} />
            <g opacity={nounP}>
              {item.noun ? (
                <g>
                  <rect x={cardX} y={CARD_Y + 118} width={8} height={56} fill={ARTICLE_COLOR[item.noun.article]} />
                  <text x={cardX + 18} y={CARD_Y + 146} fontSize={21} fontWeight={800} fill={COLORS.ink}>
                    <tspan fill={ARTICLE_COLOR[item.noun.article]}>{item.noun.article} </tspan>{item.noun.text}
                  </text>
                  <T x={cardX + 18} y={CARD_Y + 170} text={item.noun.glossZh} size={15} weight={500} color={COLORS.inkDim} anchor="start" />
                  {item.noun.note && (
                    <T x={cx} y={CARD_Y + 202} text={item.noun.note} size={14} weight={500} color={COLORS.ge} />
                  )}
                </g>
              ) : (
                <g>
                  <T x={cx} y={CARD_Y + 154} text="—" size={44} color={COLORS.inkDim} />
                  <T x={cx} y={CARD_Y + 190} text={item.jamNote ?? '没有惯用名词'} size={16} weight={500} color={item.jam ? COLORS.ge : COLORS.inkDim} />
                </g>
              )}
            </g>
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
      <tspan fill={COLORS.stem}>STÉH</tspan>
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
          {chip(xs[1] + 100, cardY + 120, 80, 'be', GOLD)}
          {chip(xs[1] + 180, cardY + 120, 120, 'steh', COLORS.stem)}
          <line x1={xs[1] + 180} y1={cardY + 108} x2={xs[1] + 180} y2={cardY + 184} stroke={COLORS.ink} strokeWidth={4} />
          <T x={xs[1] + 200} y={cardY + 218} text="焊死" size={26} color={COLORS.ink} />
        </g>
      ), '前缀焊死在词干上,句子里不分开')}
      {card(xs[2], f3, '③ 分词无 ge', (
        <g>
          {chip(xs[2] + 40, cardY + 112, 80, 'ver', GOLD)}
          <g>
            {chip(xs[2] + 130, cardY + 112, 80, 'ge', COLORS.ge, true)}
            <line x1={xs[2] + 126} y1={cardY + 106} x2={xs[2] + 214} y2={cardY + 170} stroke={WARN} strokeWidth={5} />
          </g>
          {chip(xs[2] + 220, cardY + 112, 140, 'standen', COLORS.stem)}
          <T x={xs[2] + 200} y={cardY + 220} text="bestanden · verstanden · entstanden" size={20} weight={600} color={COLORS.ink} />
        </g>
      ), '没有 ge 夹在中间')}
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
        E06 · <tspan fill={COLORS.stem}>stehen</tspan> 造词厂 · B 区
      </text>
      <text x={40} y={96} fontSize={20} fill={COLORS.inkDim} opacity={introP}>
        {BLACK_BOXES.length} 个黑盒(不可分前缀):看不见内部,只看出口
      </text>

      <g opacity={dim}>
        <g opacity={introP}>
          <rect x={40} y={215} width={150} height={110} rx={12} fill={COLORS.bgDeep} stroke={COLORS.stem} strokeWidth={3} />
          <T x={115} y={250} text="stehen" size={26} color={COLORS.stem} />
          <Person x={115} y={316} s={0.42} color={COLORS.stem} />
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
