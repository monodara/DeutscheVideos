import React from 'react';
import {useCurrentFrame} from 'remotion';
import {COLORS} from '../../theme';
import {
  ARTICLE_COLOR, BLACK_BOXES, S5_INTRO, S5_RULES, type BlackBoxItem,
} from '../../data/ziehen';
import {Car, T, clamp01, lerp} from './parts';

// ============ B 区 · 5 个黑盒(不可分前缀) ============
// 局部坐标 1600×900。ziehen 从进料线进入黑盒,看不到内部,只看出口。

const GOLD = COLORS.prefix.blackGold;
const BODY = COLORS.prefix.black;
const XS = [455, 705, 955, 1205];
const BOX_Y = 330;
const BOX_W = 200;
const BOX_H = 190;
const FEED_Y = 270;
const CARD_Y = 565;
const CARD_W = 230;
const CARD_H = 220;

const smooth = (x: number): number => {
  const t = clamp01(x);
  return t * t * (3 - 2 * t);
};
const seg = (v: number, a: number, b: number): number => smooth((v - a) / (b - a));

// 每个黑盒的开始帧(S5 局部时间)
const SLOT_STARTS: number[] = [];
{
  let t = S5_INTRO;
  for (const b of BLACK_BOXES) {
    SLOT_STARTS.push(t);
    t += b.slot;
  }
}
export const S5_RULES_START = SLOT_STARTS[SLOT_STARTS.length - 1] + BLACK_BOXES[BLACK_BOXES.length - 1].slot;
export const S5_DURATION = S5_RULES_START + S5_RULES;

const Gear: React.FC<{cx: number; cy: number; angle: number; op: number}> = ({cx, cy, angle, op}) => (
  <g transform={`translate(${cx},${cy}) rotate(${angle})`} opacity={op} stroke={GOLD} strokeWidth={3} fill="none">
    <circle r={20} />
    <circle r={6} />
    {[0, 45, 90, 135].map((a) => (
      <line key={a} x1={-28} y1={0} x2={28} y2={0} transform={`rotate(${a})`} />
    ))}
  </g>
);

const BoxView: React.FC<{item: BlackBoxItem; i: number; frame: number}> = ({item, i, frame}) => {
  const cx = XS[i];
  const start = SLOT_STARTS[i];
  const dur = item.slot;
  const p = (frame - start) / dur; // 可能 <0 或 >1
  const introP = seg(frame, 20 + i * 14, 40 + i * 14);
  const started = frame >= start;
  const boxOp = introP * (started ? 1 : 0.4);

  // 阶段(占 slot 的比例)
  const travel = seg(p, 0, 0.13);
  const drop = seg(p, 0.13, 0.2);
  const processA = item.jam ? 0.25 : 0.2;
  const processB = item.jam ? 0.6 : 0.38;
  const outA = item.jam ? 0.6 : 0.38;
  const outP = seg(p, outA, outA + 0.1);
  const nounP = seg(p, item.jam ? 0.78 : 0.68, item.jam ? 0.9 : 0.78);
  const processing = p >= processA && p < processB;
  const jamAmt = item.jam && p >= processA ? (p < processB ? 1 : Math.max(0, 1 - (p - processB) * 6)) : 0;
  const shake = item.jam && processing ? Math.sin(frame * 1.7) * 4 : 0;
  const pulse = processing && !item.jam ? 0.5 + 0.5 * Math.sin(frame / 3) : 0;

  // 进料芯片
  const chipX = lerp(190, cx, travel);
  const chipY = lerp(FEED_Y, BOX_Y + 75, drop);
  const chipOp = p < 0 || p > 0.22 ? 0 : p > 0.18 ? 1 - (p - 0.18) / 0.04 : 1;

  // 出口卡
  const cardX = cx - CARD_W / 2;
  const cardSlide = (1 - outP) * 18;

  return (
    <g>
      {/* 进料落管 */}
      <line x1={cx} y1={FEED_Y} x2={cx} y2={BOX_Y} stroke={GOLD} strokeOpacity={0.4 * introP} strokeWidth={3} strokeDasharray="6 5" />

      {/* 黑盒本体 */}
      <g opacity={boxOp} transform={`translate(${shake},0)`}>
        <rect
          x={cx - BOX_W / 2} y={BOX_Y} width={BOX_W} height={BOX_H} rx={12}
          fill={BODY} stroke={GOLD} strokeWidth={3 + pulse * 3}
        />
        <T x={cx} y={BOX_Y + 62} text={`${item.prefix}-`} size={52} color={GOLD} />
        <T x={cx} y={BOX_Y + BOX_H - 14} text="BLACK BOX" size={13} weight={500} color={GOLD} op={0.6} />
        {processing && !item.jam && <Gear cx={cx} cy={BOX_Y + 122} angle={frame * 7} op={0.9} />}
        {outP > 0 && (
          <T x={cx} y={BOX_Y + 130} text={item.feelZh} size={20} weight={500} color={GOLD} op={outP} />
        )}
        {jamAmt > 0 && (
          <g opacity={jamAmt}>
            <g transform={`translate(${cx},${BOX_Y + 112}) rotate(-8)`}>
              <rect x={-60} y={-24} width={120} height={46} rx={8} fill="none" stroke="#FF6B6B" strokeWidth={3} />
              <T x={0} y={10} text="卡住" size={32} color="#FF6B6B" />
            </g>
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

      {/* zieh- 芯片从进料线落入黑盒 */}
      {chipOp > 0 && (
        <g opacity={chipOp}>
          <rect x={chipX - 38} y={chipY - 16} width={76} height={32} rx={16} fill={COLORS.stem} />
          <T x={chipX} y={chipY + 6} text="zieh-" size={19} color={COLORS.bgDeep} />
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
            {item.jam ? (
              <g>
                <text x={cx} y={CARD_Y + 50} fontSize={28} fontWeight={800} textAnchor="middle" fill={COLORS.inkDim}>
                  <tspan fill={GOLD}>{item.prefix}</tspan>ziehen
                </text>
                <T x={cx} y={CARD_Y + 90} text={item.meaningZh} size={20} weight={500} color={COLORS.inkDim} />
                <T x={cx} y={CARD_Y + 150} text="—" size={44} color={COLORS.inkDim} op={nounP} />
                <T x={cx} y={CARD_Y + 190} text={item.jamNote ?? ''} size={17} weight={500} color={COLORS.ge} op={nounP} />
              </g>
            ) : (
              <g>
                <text x={cx} y={CARD_Y + 50} fontSize={30} fontWeight={800} textAnchor="middle" fill={COLORS.ink}>
                  <tspan fill={GOLD}>{item.prefix}</tspan>ziehen
                </text>
                <T x={cx} y={CARD_Y + 88} text={item.meaningZh} size={21} weight={500} color={COLORS.ink} />
                <line x1={cardX + 20} y1={CARD_Y + 112} x2={cardX + CARD_W - 20} y2={CARD_Y + 112} stroke={COLORS.inkDim} strokeOpacity={0.4} />
                <g opacity={nounP}>
                  {item.noun ? (
                    <g>
                      <rect x={cardX} y={CARD_Y + 124} width={8} height={56} fill={ARTICLE_COLOR[item.noun.article]} />
                      <text x={cardX + 22} y={CARD_Y + 152} fontSize={26} fontWeight={800} fill={COLORS.ink}>
                        <tspan fill={ARTICLE_COLOR[item.noun.article]}>{item.noun.article} </tspan>{item.noun.text}
                      </text>
                      <T x={cardX + 22} y={CARD_Y + 176} text={item.noun.glossZh} size={14} weight={400} color={COLORS.inkDim} anchor="start" />
                      {item.noun.drift && (
                        <g>
                          <rect x={cardX + 14} y={CARD_Y + 186} width={CARD_W - 28} height={26} rx={13} fill="none" stroke={COLORS.ge} strokeWidth={1.5} />
                          <T x={cx} y={CARD_Y + 205} text={item.noun.drift} size={14} color={COLORS.ge} />
                        </g>
                      )}
                    </g>
                  ) : (
                    <g>
                      <T x={cx} y={CARD_Y + 160} text="—" size={44} color={COLORS.inkDim} />
                      <T x={cx} y={CARD_Y + 192} text="没有惯用名词" size={17} weight={500} color={COLORS.inkDim} />
                    </g>
                  )}
                </g>
              </g>
            )}
          </g>
        </g>
      )}
    </g>
  );
};

// ---- 三个标志(最后 8 秒)----
const Flags: React.FC<{r: number}> = ({r}) => {
  const titleOp = seg(r, 8, 24);
  const f1 = seg(r, 66, 84);
  const f2 = seg(r, 108, 126);
  const f3 = seg(r, 138, 156);
  const cardY = 380;
  const cardH = 300;
  const xs = [100, 600, 1100];
  const frame = (x: number, op: number, title: string, children: React.ReactNode, caption: string) => (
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
      <tspan fill={COLORS.stem}>ZIÉH</tspan>
      <tspan>en</tspan>
    </text>
  );
  return (
    <g>
      <T x={800} y={320} text="不可分前缀的三个标志" size={36} color={COLORS.ink} op={titleOp} />
      {frame(xs[0], f1, '① 不重读', (
        <g>
          {stressLine(cardY + 130, 'be')}
          {stressLine(cardY + 178, 'er')}
          {stressLine(cardY + 226, 'ver')}
        </g>
      ), '重音落在词干,不在前缀')}
      {frame(xs[1], f2, '② 不跳尾', (
        <g>
          {chip(xs[1] + 100, cardY + 120, 80, 'be', GOLD)}
          {chip(xs[1] + 180, cardY + 120, 120, 'zieh', COLORS.stem)}
          <line x1={xs[1] + 180} y1={cardY + 108} x2={xs[1] + 180} y2={cardY + 184} stroke={COLORS.ink} strokeWidth={4} />
          <T x={xs[1] + 200} y={cardY + 218} text="焊死" size={26} color={COLORS.ink} />
        </g>
      ), '前缀焊死在词干上,句子里不分开')}
      {frame(xs[2], f3, '③ 分词无 ge', (
        <g>
          {chip(xs[2] + 50, cardY + 112, 80, 'be', GOLD)}
          <g>
            {chip(xs[2] + 140, cardY + 112, 80, 'ge', COLORS.ge, true)}
            <line x1={xs[2] + 136} y1={cardY + 106} x2={xs[2] + 224} y2={cardY + 170} stroke="#FF6B6B" strokeWidth={5} />
          </g>
          {chip(xs[2] + 230, cardY + 112, 130, 'ziehen', COLORS.stem)}
          <T x={xs[2] + 200} y={cardY + 220} text="beziehen · erziehen · verziehen" size={22} weight={600} color={COLORS.ink} />
        </g>
      ), '没有 ge 夹在中间')}
    </g>
  );
};

export const BlackBoxStage: React.FC = () => {
  const frame = useCurrentFrame();
  const introP = seg(frame, 0, 20);
  const r = frame - S5_RULES_START;
  const dim = r >= 0 ? 1 - 0.93 * seg(r, 0, 20) : 1;

  return (
    <g>
      <text x={40} y={64} fontSize={34} fontWeight={800} fill={COLORS.ink} opacity={introP}>
        E05 · <tspan fill={COLORS.stem}>ziehen</tspan> 造词厂 · B 区
      </text>
      <text x={40} y={96} fontSize={20} fill={COLORS.inkDim} opacity={introP}>
        {BLACK_BOXES.length} 个黑盒(不可分前缀):看不见内部,只看出口
      </text>

      <g opacity={dim}>
        {/* 机床 + 进料线 */}
        <g opacity={introP}>
          <rect x={40} y={215} width={150} height={110} rx={12} fill={COLORS.bgDeep} stroke={COLORS.stem} strokeWidth={3} />
          <T x={115} y={252} text="ziehen" size={26} color={COLORS.stem} />
          <Car cx={115} cy={308} s={0.8} color={COLORS.stem} />
          <line x1={190} y1={FEED_Y} x2={1305} y2={FEED_Y} stroke={GOLD} strokeOpacity={0.35} strokeWidth={14} />
          <line x1={190} y1={FEED_Y} x2={1305} y2={FEED_Y} stroke={GOLD} strokeWidth={2.5} strokeDasharray="12 10" strokeDashoffset={-(frame * 2) % 22} />
        </g>
        {BLACK_BOXES.map((b, i) => (
          <BoxView key={b.id} item={b} i={i} frame={frame} />
        ))}
      </g>

      {r >= 0 && <Flags r={r} />}
    </g>
  );
};
