import React from 'react';
import { useCurrentFrame } from 'remotion';
import { COLORS } from '../../theme';
import { ARTICLE_COLOR, NOUN_COUNT, S7, STELLEN_LANES, type StellenLane } from '../../data/stellen';
import { T, clamp01 } from './parts';

// ============ 名词化车间 · 1 条主线 + 3 条旁支 ============
// 局部坐标 1600×900。左边是词尾章 + 冠词,右边名词牌依次冒出。改编自 stehen 的同名组件。
// 主线 -ung 19 张牌分四行;冠词已在左侧大字标出,主线牌上不再重复 die。
// 节拍取自旁白:每条道在它第一句开始时激活并冲压词尾章,名词牌在该道前两句内依次出现;
// s7.ung.drift 时漂移的牌变黄、其余压暗;s7.ung.rare 时只框出两张少用的;
// s7.sum 起整屏压暗,die / der / das 三张总结卡随 sum.die / der / das 弹出。

const LANE_Y0 = 118;
const LANE_H = 92;
const LANE_GAP = 30;
const ROW_MAX = 5; // 一行最多放几个名词牌
const ROW_PITCH = 60;
const TAG_H = 52;
const TAG_X0 = 440;
const TAG_X1 = 1556;
const laneRows = (n: number): number => Math.ceil(n / ROW_MAX);
const laneHeight = (n: number): number => LANE_H + (laneRows(n) - 1) * ROW_PITCH;
const LANE_YS: number[] = [];
{
  let yy = LANE_Y0;
  for (const l of STELLEN_LANES) {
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
  [...s].reduce((w, ch) => w + (ch.charCodeAt(0) > 0x2e80 ? size : size * 0.58), 0);

const Lane: React.FC<{ lane: StellenLane; i: number; frame: number }> = ({ lane, i, frame }) => {
  const y = LANE_YS[i];
  const laneH = laneHeight(lane.tags.length);
  const y0 = y + (laneH - LANE_H) / 2; // 左侧章与冠词在泳道中线
  const start = S7.start[lane.cues[0].id];
  const revealEnd = S7.end[lane.cues[Math.min(1, lane.cues.length - 1)].id];
  const next = STELLEN_LANES[i + 1];
  const stop = next ? S7.start[next.cues[0].id] : S7.start['s7.sum'];
  const introP = seg(frame, 20 + i * 12, 40 + i * 12);
  const op = introP * (frame >= start ? 1 : 0.4);
  const active = frame >= start && frame < stop;
  const art = ARTICLE_COLOR[lane.article];
  const chipSize = lane.suffix.length > 4 ? 26 : 40;
  const showArt = lane.id !== 'ung';
  const label = (t: string) => (showArt ? `${lane.article} ${t}` : t);

  // 词尾章冲压:扩散圆环
  const stampT = seg(frame, start, start + 14);
  const ringOp = frame >= start && frame <= start + 14 ? 1 - stampT : 0;

  // 名词牌:每行不超过 ROW_MAX 个,放不下时整体缩小
  const n = lane.tags.length;
  const rows = laneRows(n);
  const perRow = Math.ceil(n / rows);
  const rowsTags = Array.from({ length: rows }, (_, r) => lane.tags.slice(r * perRow, (r + 1) * perRow));
  const pad = 46;
  const rowTotal = (row: StellenLane['tags']) => row.reduce((s, t) => s + pad + textW(label(t.text), 26) + 14, 0);
  const k = Math.min(1, ...rowsTags.map((row) => (TAG_X1 - TAG_X0) / rowTotal(row)));
  const fs = 26 * k;
  const span = Math.max(1, revealEnd - start - 20);

  // 主线的两个聚焦节拍:漂移(变黄并保持)、少用(只在这一句里突出)
  // 旁支没有这两个节拍:直接取 0(用 Infinity 代入 seg 会得到 NaN)
  const isMain = lane.id === 'ung';
  const driftP = isMain ? seg(frame, S7.start['s7.ung.drift'], S7.start['s7.ung.drift'] + 14) : 0;
  const rareP = isMain ? seg(frame, S7.start['s7.ung.rare'], S7.start['s7.ung.rare'] + 14) : 0;
  const stopP = seg(frame, stop, stop + 14);
  const focusDrift = driftP * (1 - rareP);
  const focusRare = rareP * (1 - stopP);

  let idx = 0;
  const tags = rowsTags.flatMap((row, r) => {
    let x = TAG_X0;
    return row.map((t) => {
      const w = (pad + textW(label(t.text), 26)) * k;
      const at = start + 12 + (idx * span) / n;
      const item = { ...t, x, w, r, tp: seg(frame, at, at + 10) };
      x += w + 14 * k;
      idx++;
      return item;
    });
  });
  const noteAt = lane.cues.length > 1 ? S7.start[lane.cues[1].id] : start + 30;
  const noteP = seg(frame, noteAt, noteAt + 14);

  return (
    <g opacity={op}>
      <rect x={30} y={y} width={1540} height={laneH} rx={12} fill={COLORS.bgDeep}
        stroke={active ? art : COLORS.inkDim} strokeOpacity={active ? 1 : 0.5} strokeWidth={active ? 3 : 2}
        strokeDasharray={lane.side ? '9 7' : undefined} />

      {/* 左:词尾章 + 冠词 */}
      <rect x={46} y={y0 + 12} width={248} height={68} rx={12} fill={`${COLORS.suffix}1A`} stroke={COLORS.suffix} strokeWidth={3}
        strokeDasharray={lane.side ? '7 5' : undefined} />
      <T x={170} y={y0 + 38 + (chipSize > 30 ? 12 : 4)} text={lane.suffix} size={chipSize} color={COLORS.ink} />
      <T x={170} y={y0 + 72} text={lane.hintZh} size={14} weight={500} color={COLORS.inkDim} />
      {ringOp > 0 && <circle cx={170} cy={y0 + 46} r={30 + stampT * 60} fill="none" stroke={COLORS.suffix} strokeWidth={4} opacity={ringOp} />}

      <line x1={298} y1={y0 + 46} x2={344} y2={y0 + 46} stroke={COLORS.ink} strokeWidth={3} />
      <polygon points="-12,-7 0,0 -12,7" fill={COLORS.ink} transform={`translate(350,${y0 + 46})`} />
      <T x={390} y={y0 + 60} text={lane.article} size={38} color={art} />

      {/* 名词牌 */}
      {tags.map((t) => {
        const ty = y + 20 + t.r * ROW_PITCH;
        const hot = t.drift ? driftP : 0;
        const dim = focusDrift * (t.drift ? 0 : 0.5) + focusRare * (t.rare ? 0 : 0.6);
        const stroke = hot > 0.5 ? COLORS.ge : art;
        return (
          <g key={t.text} opacity={t.tp * (1 - dim)} transform={`translate(${(1 - t.tp) * 24},0)`}>
            <rect x={t.x} y={ty} width={t.w} height={TAG_H} rx={10} fill={hot > 0.5 ? `${COLORS.ge}22` : `${art}14`} stroke={stroke}
              strokeWidth={2.5 + hot * 1.5 + (t.rare ? focusRare * 1.5 : 0)} strokeDasharray={lane.side ? '6 4' : undefined} />
            <rect x={t.x} y={ty} width={8} height={TAG_H} rx={3} fill={art} />
            <text x={t.x + 20 * k} y={ty + 35} fontSize={fs} fontWeight={800} fill={COLORS.ink}>
              {showArt && <tspan fill={art}>{lane.article} </tspan>}{t.text}
            </text>
          </g>
        );
      })}
      {lane.note && (
        <text x={TAG_X0} y={y + laneH + 19} fontSize={16} fill={COLORS.inkDim} opacity={noteP}>{lane.note}</text>
      )}
    </g>
  );
};

const Summary: React.FC<{ frame: number }> = ({ frame }) => {
  const s0 = S7.start['s7.sum'];
  const titleOp = seg(frame, s0 + 4, s0 + 20);
  const ungN = STELLEN_LANES.find((l) => l.id === 'ung')!.tags.length;
  const cards: { art: 'der' | 'die' | 'das'; ends: string; foot: string; cue: string; side: boolean }[] = [
    { art: 'die', ends: '-ung', foot: `本集名词 ${ungN} / ${NOUN_COUNT} 个`, cue: 's7.sum.die', side: false },
    { art: 'der', ends: '指人', foot: '旁支 · 不计入', cue: 's7.sum.der', side: true },
    { art: 'das', ends: '不定式', foot: '旁支 · 不计入', cue: 's7.sum.das', side: true },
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
            <rect x={x} y={340} width={420} height={300} rx={16} fill={COLORS.bgDeep} stroke={color} strokeWidth={c.side ? 3 : 5}
              strokeDasharray={c.side ? '10 7' : undefined} />
            <rect x={x} y={340} width={18} height={300} rx={6} fill={color} />
            <T x={x + 220} y={460} text={c.art} size={96} color={color} />
            <line x1={x + 60} y1={500} x2={x + 380} y2={500} stroke={COLORS.inkDim} strokeOpacity={0.5} />
            <T x={x + 220} y={560} text={c.ends} size={40} color={COLORS.ink} />
            <T x={x + 220} y={610} text={c.foot} size={22} weight={500} color={COLORS.inkDim} />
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
  const dim = frame >= sumAt ? 1 - seg(frame, sumAt, sumAt + 20) : 1; // 总结时泳道完全淡出,免得透到标题下
  return (
    <g>
      <text x={40} y={64} fontSize={34} fontWeight={800} fill={COLORS.ink} opacity={introP}>
        E08 · <tspan fill={COLORS.stem}>stellen</tspan> 造词厂 · 名词化车间
      </text>
      <text x={40} y={96} fontSize={20} fill={COLORS.inkDim} opacity={introP}>
        一条主线包办全部名词;虚线是旁支,不计入总数
      </text>
      <g opacity={dim}>
        {STELLEN_LANES.map((l, i) => (
          <Lane key={l.id} lane={l} i={i} frame={frame} />
        ))}
      </g>
      {frame >= sumAt && <Summary frame={frame} />}
    </g>
  );
};
