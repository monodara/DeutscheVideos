import React from 'react';
import {useCurrentFrame} from 'remotion';
import {COLORS} from '../../theme';
import {ARTICLE_COLOR, NOUN_LANES, S7_INTRO, S7_SUMMARY, type NounLane} from '../../data/ziehen';
import {T, clamp01} from './parts';

// ============ 名词化车间 ============
// 五条传送带:左边是词尾章 + 冠词,右边名词牌依次冒出。最后压暗,弹出 die / der / das 三张总结卡。
// 局部坐标 1600×900。

const LANE_Y0 = 130;
const LANE_H = 100;
const LANE_GAP = 18;
const ROW_MAX = 7; // 一行最多放几个名词牌,多了换行
const ROW_PITCH = 66;
const laneRows = (n: number): number => Math.ceil(n / ROW_MAX);
const laneHeight = (n: number): number => LANE_H + (laneRows(n) - 1) * ROW_PITCH;
const LANE_YS: number[] = [];
{
  let yy = LANE_Y0;
  for (const l of NOUN_LANES) {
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
  [...s].reduce((w, ch) => w + (ch.charCodeAt(0) > 0x2e80 ? size : size * 0.56), 0);

const SLOT_STARTS: number[] = [];
{
  let t = S7_INTRO;
  for (const l of NOUN_LANES) {
    SLOT_STARTS.push(t);
    t += l.slot;
  }
}
export const S7_SUMMARY_START = SLOT_STARTS[SLOT_STARTS.length - 1] + NOUN_LANES[NOUN_LANES.length - 1].slot;
export const S7_DURATION = S7_SUMMARY_START + S7_SUMMARY;

const Lane: React.FC<{lane: NounLane; i: number; frame: number}> = ({lane, i, frame}) => {
  const y = LANE_YS[i];
  const laneH = laneHeight(lane.tags.length);
  const y0 = y + (laneH - LANE_H) / 2; // 左侧章与冠词在泳道中线
  const start = SLOT_STARTS[i];
  const p = (frame - start) / lane.slot;
  const introP = seg(frame, 20 + i * 12, 40 + i * 12);
  const started = frame >= start;
  const op = introP * (started ? 1 : 0.4);
  const active = p >= 0 && p < 1;
  const art = ARTICLE_COLOR[lane.article];
  const chipSize = lane.suffix.length > 6 ? 26 : 40;

  // 词尾章冲压:p 0.02–0.14 扩散圆环
  const stampT = seg(p, 0.02, 0.14);
  const ringR = 30 + stampT * 60;
  const ringOp = p >= 0.02 && p <= 0.14 ? 1 - stampT : 0;

  // 名词牌依次出现;超过 ROW_MAX 个换行,每行放不下时整体缩小
  const n = lane.tags.length;
  const rows = laneRows(n);
  const perRow = Math.ceil(n / rows);
  const availW = 1545 - 410 - 40;
  const rowTotal = (row: string[]) => row.reduce((s, tag) => s + 64 + textW(`${lane.article} ${tag}`, 26) + 20 + 18, 0);
  const rowsTags: string[][] = [];
  for (let r = 0; r < rows; r++) rowsTags.push(lane.tags.slice(r * perRow, (r + 1) * perRow));
  const k = Math.min(1, ...rowsTags.map((row) => availW / rowTotal(row)));
  const fs = 26 * k;
  const tags: {tag: string; x: number; w: number; tp: number; row: number}[] = [];
  let idx = 0;
  rowsTags.forEach((row, r) => {
    let x = 410;
    row.forEach((tag) => {
      const w = (64 + textW(`${lane.article} ${tag}`, 26) + 20) * k;
      const tp = seg(p, 0.14 + idx * (0.55 / n), 0.14 + idx * (0.55 / n) + 0.08);
      tags.push({tag, x, w, tp, row: r});
      x += w + 18 * k;
      idx++;
    });
  });
  const noteP = seg(p, 0.72, 0.82);

  return (
    <g opacity={op}>
      <rect x={30} y={y} width={1540} height={laneH} rx={12} fill={COLORS.bgDeep}
        stroke={active ? art : COLORS.inkDim} strokeOpacity={active ? 1 : 0.5} strokeWidth={active ? 3 : 2}
        strokeDasharray={lane.dashed ? '9 7' : undefined} />

      {/* 左:词尾章 + 冠词 */}
      <rect x={46} y={y0 + 16} width={248} height={68} rx={12} fill={`${COLORS.suffix}1A`} stroke={COLORS.suffix} strokeWidth={3}
        strokeDasharray={lane.dashed ? '7 5' : undefined} />
      <T x={170} y={y0 + 42 + (chipSize > 30 ? 12 : 4)} text={lane.suffix} size={chipSize} color={COLORS.ink} />
      <T x={170} y={y0 + 76} text={lane.hintZh} size={14} weight={500} color={COLORS.inkDim} />
      {ringOp > 0 && <circle cx={170} cy={y0 + 50} r={ringR} fill="none" stroke={COLORS.suffix} strokeWidth={4} opacity={ringOp} />}

      <line x1={298} y1={y0 + 50} x2={352} y2={y0 + 50} stroke={COLORS.ink} strokeWidth={3} />
      <polygon points="-12,-7 0,0 -12,7" fill={COLORS.ink} transform={`translate(358,${y0 + 50})`} />
      <T x={388} y={y0 + 64} text={lane.article} size={40} color={art} anchor="middle" />

      {/* 名词牌 */}
      {tags.map((t) => (
        <g key={t.tag} opacity={t.tp} transform={`translate(${(1 - t.tp) * -24},0)`}>
          <rect x={t.x + 40} y={y + 22 + t.row * ROW_PITCH} width={t.w - 40} height={56} rx={10} fill={`${art}14`} stroke={art} strokeWidth={2.5}
            strokeDasharray={lane.dashed ? '6 4' : undefined} />
          <rect x={t.x + 40} y={y + 22 + t.row * ROW_PITCH} width={8} height={56} rx={3} fill={art} />
          <text x={t.x + 62} y={y + 60 + t.row * ROW_PITCH} fontSize={fs} fontWeight={800} fill={COLORS.ink}>
            <tspan fill={art}>{lane.article} </tspan>{t.tag}
          </text>
        </g>
      ))}
      {lane.note && (
        <text x={450} y={y + laneH + 13} fontSize={15} fill={COLORS.inkDim} opacity={noteP}>{lane.note}</text>
      )}
    </g>
  );
};

const Summary: React.FC<{r: number}> = ({r}) => {
  const titleOp = seg(r, 6, 22);
  const cards: {art: 'die' | 'der' | 'das'; ends: string; at: number}[] = [
    {art: 'die', ends: '-ung', at: 66},
    {art: 'der', ends: '词干名词 · -er', at: 114},
    {art: 'das', ends: '名词化不定式', at: 144},
  ];
  return (
    <g>
      <T x={800} y={300} text="看构词,猜冠词" size={38} color={COLORS.ink} op={titleOp} />
      {cards.map((c, k) => {
        const op = seg(r, c.at, c.at + 16);
        const color = ARTICLE_COLOR[c.art];
        const x = 140 + k * 470;
        return (
          <g key={c.art} opacity={op} transform={`translate(0,${(1 - op) * 16})`}>
            <rect x={x} y={350} width={420} height={280} rx={16} fill={COLORS.bgDeep} stroke={color} strokeWidth={4} />
            <rect x={x} y={350} width={18} height={280} rx={6} fill={color} />
            <T x={x + 220} y={470} text={c.art} size={96} color={color} />
            <line x1={x + 60} y1={510} x2={x + 380} y2={510} stroke={COLORS.inkDim} strokeOpacity={0.5} />
            <T x={x + 220} y={575} text={c.ends} size={c.ends.length > 6 ? 30 : 40} color={COLORS.ink} />
          </g>
        );
      })}
    </g>
  );
};

export const NominalizerStage: React.FC = () => {
  const frame = useCurrentFrame();
  const introP = seg(frame, 0, 20);
  const r = frame - S7_SUMMARY_START;
  const dim = r >= 0 ? 1 - 0.92 * seg(r, 0, 20) : 1;
  return (
    <g>
      <text x={40} y={64} fontSize={34} fontWeight={800} fill={COLORS.ink} opacity={introP}>
        E05 · <tspan fill={COLORS.stem}>ziehen</tspan> 造词厂 · 名词化车间
      </text>
      <text x={40} y={96} fontSize={20} fill={COLORS.inkDim} opacity={introP}>
        动词变名词:形式靠记忆,冠词看构词
      </text>
      <g opacity={dim}>
        {NOUN_LANES.map((l, i) => (
          <Lane key={l.id} lane={l} i={i} frame={frame} />
        ))}
      </g>
      {r >= 0 && <Summary r={r} />}
    </g>
  );
};
