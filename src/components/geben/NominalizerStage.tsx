import React from 'react';
import { useCurrentFrame } from 'remotion';
import { COLORS } from '../../theme';
import { ARTICLE_COLOR, ARTICLE_COUNTS, GEBEN_LANES, S7, type Article, type GebenLane } from '../../data/geben';
import { T, clamp01 } from './parts';

// ============ 名词化车间 · 6 条传送带(压缩版) ============
// 局部坐标 1600×900。左边是词尾章 + 冠词,右边名词牌依次冒出。
// 6 条道放不下 E06 的高度,泳道和名词牌都压矮;名词牌只写名词,冠词看左侧大字和牌子左边的色条。
// 节拍取自旁白:每条道在它第一句开始时激活并冲压词尾章,名词牌在该道前两句内依次出现;
// s7.gabe.drift 起漂移的名词变黄;s7.sum 起压暗,die / das / der 三张总结卡依次弹出。

const LANE_Y0 = 120;
const LANE_H = 76;
const LANE_GAP = 26;
const ROW_MAX = 7; // 一行最多放几个名词牌
const ROW_PITCH = 56;
const TAG_H = 46;
const TAG_X0 = 420;
const TAG_X1 = 1556;
const laneRows = (n: number): number => Math.ceil(n / ROW_MAX);
const laneHeight = (n: number): number => LANE_H + (laneRows(n) - 1) * ROW_PITCH;
const LANE_YS: number[] = [];
{
  let yy = LANE_Y0;
  for (const l of GEBEN_LANES) {
    LANE_YS.push(yy);
    yy += laneHeight(l.tags.length) + LANE_GAP;
  }
}

const smooth = (x: number): number => {
  const t = clamp01(x);
  return t * t * (3 - 2 * t);
};
const seg = (v: number, a: number, b: number): number => smooth((v - a) / (b - a));

const textW = (s: string, size: number): number =>
  [...s].reduce((w, ch) => w + (ch.charCodeAt(0) > 0x2e80 ? size : size * 0.64), 0);

const Lane: React.FC<{ lane: GebenLane; i: number; frame: number }> = ({ lane, i, frame }) => {
  const y = LANE_YS[i];
  const laneH = laneHeight(lane.tags.length);
  const ym = y + laneH / 2; // 左侧章与冠词在泳道中线
  const start = S7.start[lane.cues[0].id];
  const revealEnd = S7.end[lane.cues[Math.min(1, lane.cues.length - 1)].id];
  const next = GEBEN_LANES[i + 1];
  const stop = next ? S7.start[next.cues[0].id] : S7.start['s7.sum'];
  const introP = seg(frame, 20 + i * 10, 40 + i * 10);
  const op = introP * (frame >= start ? 1 : 0.4);
  const active = frame >= start && frame < stop;
  const art = ARTICLE_COLOR[lane.article];
  const chipSize = lane.suffix.startsWith('-') ? 34 : 24; // 中文章名字号小一点,不压下面的提示

  const stampT = seg(frame, start, start + 14);
  const ringOp = frame >= start && frame <= start + 14 ? 1 - stampT : 0;

  // 名词牌:每行不超过 ROW_MAX 个,放不下时整体缩小
  const n = lane.tags.length;
  const rows = laneRows(n);
  const perRow = Math.ceil(n / rows);
  const rowsTags = Array.from({ length: rows }, (_, r) => lane.tags.slice(r * perRow, (r + 1) * perRow));
  const pad = 34;
  const gap = 12;
  const rowTotal = (row: GebenLane['tags']) => row.reduce((s, t) => s + pad + textW(t.text, 24) + gap, 0);
  const k = Math.min(1, ...rowsTags.map((row) => (TAG_X1 - TAG_X0) / rowTotal(row)));
  const fs = 24 * k;
  const span = Math.max(1, revealEnd - start - 20);
  // 其他道没有漂移节拍:直接取 0(用 Infinity 代入 seg 会得到 0/0 = NaN,透明度失效,名词牌提前露出)
  const driftAt = S7.start['s7.gabe.drift'];
  const driftP = lane.id === 'gabe' ? seg(frame, driftAt, driftAt + 14) : 0;
  const top = y + (laneH - (rows * TAG_H + (rows - 1) * (ROW_PITCH - TAG_H))) / 2;
  let idx = 0;
  const tags = rowsTags.flatMap((row, r) => {
    let x = TAG_X0;
    return row.map((t) => {
      const w = (pad + textW(t.text, 24)) * k;
      const at = start + 12 + (idx * span) / n;
      const item = { ...t, x, w, r, tp: seg(frame, at, at + 10) };
      x += w + gap * k;
      idx++;
      return item;
    });
  });
  const noteAt = lane.cues.length > 1 ? S7.start[lane.cues[1].id] : start + 30;
  const noteP = seg(frame, noteAt, noteAt + 14);
  const dashed = lane.example ? '9 7' : undefined;

  return (
    <g opacity={op}>
      <rect x={30} y={y} width={1540} height={laneH} rx={12} fill={COLORS.bgDeep}
        stroke={active ? art : COLORS.inkDim} strokeOpacity={active ? 1 : 0.5} strokeWidth={active ? 3 : 2} strokeDasharray={dashed} />

      {/* 左:词尾章 + 冠词 */}
      <rect x={46} y={ym - 28} width={230} height={56} rx={10} fill={`${COLORS.suffix}1A`} stroke={COLORS.suffix} strokeWidth={3}
        strokeDasharray={lane.example ? '7 5' : undefined} />
      <T x={161} y={ym + (chipSize > 30 ? 0 : 2)} text={lane.suffix} size={chipSize} color={COLORS.ink} />
      <T x={161} y={ym + 20} text={lane.hintZh} size={13} weight={500} color={COLORS.inkDim} />
      {ringOp > 0 && <circle cx={161} cy={ym} r={26 + stampT * 56} fill="none" stroke={COLORS.suffix} strokeWidth={4} opacity={ringOp} />}

      <line x1={282} y1={ym} x2={322} y2={ym} stroke={COLORS.ink} strokeWidth={3} />
      <polygon points="-12,-7 0,0 -12,7" fill={COLORS.ink} transform={`translate(328,${ym})`} />
      <T x={370} y={ym + 13} text={lane.article} size={36} color={art} />

      {/* 名词牌 */}
      {tags.map((t) => {
        const ty = top + t.r * ROW_PITCH;
        const hot = t.drift ? driftP : 0;
        const dimOther = driftP * (t.drift ? 0 : 0.45);
        const stroke = hot > 0.5 ? COLORS.ge : t.extra ? COLORS.inkDim : art;
        const dash = lane.example || t.extra ? '6 4' : undefined;
        return (
          <g key={t.text} opacity={t.tp * (1 - dimOther) * (t.extra ? noteP * 0.8 : 1)} transform={`translate(${(1 - t.tp) * 24},0)`}>
            <rect x={t.x} y={ty} width={t.w} height={TAG_H} rx={9} fill={hot > 0.5 ? `${COLORS.ge}22` : t.extra ? 'none' : `${art}14`} stroke={stroke}
              strokeWidth={2.5 + hot * 1.5} strokeDasharray={dash} />
            {!t.extra && <rect x={t.x} y={ty} width={7} height={TAG_H} rx={3} fill={art} />}
            <text x={t.x + 18 * k} y={ty + TAG_H / 2 + fs * 0.36} fontSize={fs} fontWeight={800} fill={t.extra ? COLORS.inkDim : COLORS.ink}>
              {t.text}
            </text>
          </g>
        );
      })}
      {lane.note && (
        <text x={TAG_X0} y={y + laneH + 19} fontSize={16} fill={lane.example ? COLORS.inkDim : COLORS.ge} opacity={noteP}>{lane.note}</text>
      )}
    </g>
  );
};

const Summary: React.FC<{ frame: number }> = ({ frame }) => {
  const s0 = S7.start['s7.sum'];
  const titleOp = seg(frame, s0 + 4, s0 + 20);
  const cards: { art: Article; ends: string; cue: string }[] = [
    { art: 'die', ends: '-gabe · -ung · -heit', cue: 's7.sum.die' },
    { art: 'das', ends: '-nis · 不定式', cue: 's7.sum.das' },
    { art: 'der', ends: '指人', cue: 's7.sum.der' },
  ];
  return (
    <g>
      <T x={800} y={290} text="看构词,猜冠词" size={38} color={COLORS.ink} op={titleOp} />
      {cards.map((c, k) => {
        const at = S7.start[c.cue];
        const op = seg(frame, at, at + 16);
        const color = ARTICLE_COLOR[c.art];
        const x = 140 + k * 470;
        return (
          <g key={c.art} opacity={op} transform={`translate(0,${(1 - op) * 16})`}>
            <rect x={x} y={340} width={420} height={300} rx={16} fill={COLORS.bgDeep} stroke={color} strokeWidth={4} />
            <rect x={x} y={340} width={18} height={300} rx={6} fill={color} />
            <T x={x + 220} y={460} text={c.art} size={96} color={color} />
            <line x1={x + 60} y1={500} x2={x + 380} y2={500} stroke={COLORS.inkDim} strokeOpacity={0.5} />
            <T x={x + 220} y={560} text={c.ends} size={c.ends.length > 12 ? 30 : 38} color={COLORS.ink} />
            <T x={x + 220} y={610} text={`本集名词 ${ARTICLE_COUNTS[c.art]} 个`} size={22} weight={500} color={COLORS.inkDim} />
          </g>
        );
      })}
    </g>
  );
};

export const NominalizerStage: React.FC = () => {
  const frame = useCurrentFrame();
  const introP = seg(frame, 0, 20);
  const sumAt = S7.start['s7.sum'];
  const dim = frame >= sumAt ? 1 - 0.97 * seg(frame, sumAt, sumAt + 20) : 1;
  return (
    <g>
      <text x={40} y={64} fontSize={34} fontWeight={800} fill={COLORS.ink} opacity={introP}>
        E07 · <tspan fill={COLORS.stem}>geben</tspan> 造词厂 · 名词化车间
      </text>
      <text x={40} y={96} fontSize={20} fill={COLORS.inkDim} opacity={introP}>
        动词变名词:形式靠记忆,冠词看构词
      </text>
      <g opacity={dim}>
        {GEBEN_LANES.map((l, i) => (
          <Lane key={l.id} lane={l} i={i} frame={frame} />
        ))}
      </g>
      {frame >= sumAt && <Summary frame={frame} />}
    </g>
  );
};
