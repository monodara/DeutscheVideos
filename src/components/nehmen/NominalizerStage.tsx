import React from 'react';
import { useCurrentFrame } from 'remotion';
import { COLORS } from '../../theme';
import { ARTICLE_COLOR, NEHMEN_LANES, NOUN_COUNT, S7, type LaneTag, type NehmenLane } from '../../data/nehmen';
import { T, clamp01 } from './parts';

// ============ 名词化车间 · 1 条主线 + 1 条旁支 ============
// 局部坐标 1600×900。左边是构词章 + 冠词,右边名词牌依次冒出(按前缀顺序)。改编自 E09 的同名组件:
// 本集主线只有一条(20 张 die 牌,-nehmung 的词尾标绿),旁支虚线、每张牌自带冠词。
// 节拍取自旁白:每条道在它第一句开始时激活并冲压章,名词牌在该道前两句内依次出现;
// s7.nehmung:只亮 -nehmung 的牌;s7.drift:漂移的牌变黄;s7.rare:框出少用的;
// s7.sum 起泳道淡出,die / der / das 三张总结卡依次弹出。

const LANE_Y0 = 160;
const LANE_H = 100;
const LANE_GAP = 34;
const ROW_MAX = 5;
const ROW_PITCH = 66;
const TAG_H = 50;
const TAG_X0 = 440;
const TAG_X1 = 1556;
const FS = 28;
const laneRows = (n: number): number => Math.ceil(n / ROW_MAX);
const laneHeight = (n: number): number => LANE_H + (laneRows(n) - 1) * ROW_PITCH;
const LANE_YS: number[] = [];
{
  let yy = LANE_Y0;
  for (const l of NEHMEN_LANES) {
    LANE_YS.push(yy);
    yy += laneHeight(l.tags.length) + LANE_GAP;
  }
}

const smooth = (x: number): number => {
  const t = clamp01(x);
  return t * t * (3 - 2 * t);
};
const seg = (v: number, a: number, b: number): number => smooth((v - a) / (b - a));
const at = (id: string): number => S7.start[id];

const textW = (s: string, size: number): number =>
  [...s].reduce((w, ch) => w + (ch.charCodeAt(0) > 0x2e80 ? size : size * 0.64), 0);

type PlacedTag = LaneTag & { x: number; y: number; w: number; k: number; idx: number };

// 名词牌位置:每行不超过 ROW_MAX 个,各行数量尽量平均,放不下时整体缩小
const placeTags = (lane: NehmenLane, i: number): PlacedTag[] => {
  const y = LANE_YS[i];
  const label = (t: LaneTag) => (lane.side ? `${t.article} ${t.text}` : t.text);
  const n = lane.tags.length;
  const rows = laneRows(n);
  const perRow = Math.ceil(n / rows);
  const rowsTags = Array.from({ length: rows }, (_, r) => lane.tags.slice(r * perRow, (r + 1) * perRow));
  const pad = 40;
  const rowTotal = (row: LaneTag[]) => row.reduce((s, t) => s + pad + textW(label(t), FS) + 12, 0);
  const k = Math.min(1, ...rowsTags.map((row) => (TAG_X1 - TAG_X0) / rowTotal(row)));
  let idx = 0;
  return rowsTags.flatMap((row, r) => {
    let x = TAG_X0;
    return row.map((t) => {
      const w = (pad + textW(label(t), FS)) * k;
      const item = { ...t, x, y: y + 25 + r * ROW_PITCH, w, k, idx };
      x += w + 12 * k;
      idx++;
      return item;
    });
  });
};
const PLACED = NEHMEN_LANES.map(placeTags);

// 聚焦节拍(只作用于主线)
const focus = (frame: number) => {
  const nehmungP = seg(frame, at('s7.nehmung'), at('s7.nehmung') + 14);
  const driftP = seg(frame, at('s7.drift'), at('s7.drift') + 14);
  const rareP = seg(frame, at('s7.rare'), at('s7.rare') + 14);
  const sideP = seg(frame, at('s7.side.person'), at('s7.side.person') + 14);
  return {
    nehmung: nehmungP * (1 - driftP),
    drift: driftP * (1 - rareP),
    rare: rareP * (1 - sideP),
    hot: driftP,
  };
};

const Lane: React.FC<{ lane: NehmenLane; i: number; frame: number }> = ({ lane, i, frame }) => {
  const y = LANE_YS[i];
  const laneH = laneHeight(lane.tags.length);
  const y0 = y + (laneH - LANE_H) / 2;
  const start = at(lane.cues[0].id);
  const revealEnd = S7.end[lane.cues[Math.min(1, lane.cues.length - 1)].id];
  const next = NEHMEN_LANES[i + 1];
  const stop = next ? at(next.cues[0].id) : at('s7.sum');
  const introP = seg(frame, 20 + i * 12, 40 + i * 12);
  const op = introP * (frame >= start ? 1 : 0.4);
  const active = frame >= start && frame < stop;
  const laneColor = lane.article ? ARTICLE_COLOR[lane.article] : COLORS.inkDim;
  const chipSize = lane.suffix.length > 4 ? 30 : 40;
  const stampT = seg(frame, start, start + 14);
  const ringOp = frame >= start && frame <= start + 14 ? 1 - stampT : 0;
  const n = lane.tags.length;
  const span = Math.max(1, revealEnd - start - 20);
  const f = lane.side ? { nehmung: 0, drift: 0, rare: 0, hot: 0 } : focus(frame);
  const noteAt = lane.cues.length > 1 ? at(lane.cues[1].id) : start + 30;
  const noteP = seg(frame, noteAt, noteAt + 14);

  return (
    <g opacity={op}>
      <rect x={30} y={y} width={1540} height={laneH} rx={12} fill={COLORS.bgDeep}
        stroke={active ? laneColor : COLORS.inkDim} strokeOpacity={active ? 1 : 0.5} strokeWidth={active ? 3 : 2}
        strokeDasharray={lane.side ? '9 7' : undefined} />

      {/* 左:构词章 + 冠词 */}
      <rect x={46} y={y0 + 14} width={248} height={72} rx={12} fill={`${COLORS.suffix}1A`} stroke={COLORS.suffix} strokeWidth={3}
        strokeDasharray={lane.side ? '7 5' : undefined} />
      <T x={170} y={y0 + 42 + (chipSize > 30 ? 12 : 8)} text={lane.suffix} size={chipSize} color={COLORS.ink} />
      <T x={170} y={y0 + 78} text={lane.hintZh} size={14} weight={500} color={COLORS.inkDim} />
      {ringOp > 0 && <circle cx={170} cy={y0 + 50} r={30 + stampT * 60} fill="none" stroke={COLORS.suffix} strokeWidth={4} opacity={ringOp} />}

      <line x1={298} y1={y0 + 50} x2={344} y2={y0 + 50} stroke={COLORS.ink} strokeWidth={3} />
      <polygon points="-12,-7 0,0 -12,7" fill={COLORS.ink} transform={`translate(350,${y0 + 50})`} />
      {lane.article ? (
        <T x={390} y={y0 + 64} text={lane.article} size={40} color={laneColor} />
      ) : (
        <T x={390} y={y0 + 58} text="der/das" size={20} color={COLORS.inkDim} />
      )}

      {/* 名词牌 */}
      {PLACED[i].map((t) => {
        const art = ARTICLE_COLOR[t.article];
        const tAt = start + 12 + (t.idx * span) / n;
        const tp = seg(frame, tAt, tAt + 10);
        const isNehmung = t.rule === 'nehmung';
        const hot = t.drift ? f.hot : 0;
        const dim = f.nehmung * (isNehmung ? 0 : 0.65) + f.drift * (t.drift ? 0 : 0.5) + f.rare * (t.rare ? 0 : 0.6);
        const stroke = hot > 0.5 ? COLORS.ge : isNehmung && f.nehmung > 0.3 ? COLORS.suffix : art;
        const head = isNehmung ? t.text.slice(0, -'nehmung'.length) : t.text;
        return (
          <g key={`${t.article}-${t.text}`} opacity={tp * (1 - dim)} transform={`translate(${(1 - tp) * 24},0)`}>
            <rect x={t.x} y={t.y} width={t.w} height={TAG_H} rx={10} fill={hot > 0.5 ? `${COLORS.ge}22` : `${art}14`} stroke={stroke}
              strokeWidth={2.5 + hot * 1.5} strokeDasharray={lane.side ? '6 4' : undefined} />
            <rect x={t.x} y={t.y} width={8} height={TAG_H} rx={3} fill={art} />
            <text x={t.x + 18 * t.k} y={t.y + 34} fontSize={FS * t.k} fontWeight={800} fill={COLORS.ink}>
              {lane.side && <tspan fill={art}>{t.article} </tspan>}
              {head}
              {isNehmung && <tspan fill={COLORS.suffix}>nehmung</tspan>}
            </text>
            {t.rare && f.rare > 0 && (
              <rect x={t.x - 6} y={t.y - 6} width={t.w + 12} height={TAG_H + 12} rx={13} fill="none"
                stroke={COLORS.ink} strokeWidth={2} strokeDasharray="5 4" opacity={f.rare} />
            )}
          </g>
        );
      })}
      {lane.note && (
        <text x={TAG_X0} y={y + laneH + 22} fontSize={17} fill={COLORS.inkDim} opacity={noteP}>{lane.note}</text>
      )}
    </g>
  );
};

const Summary: React.FC<{ frame: number }> = ({ frame }) => {
  const s0 = at('s7.sum');
  const titleOp = seg(frame, s0 + 4, s0 + 20);
  const cards: { art: 'der' | 'die' | 'das'; ends: string; foot: string; cue: string; side: boolean }[] = [
    { art: 'die', ends: '-nahme · -ung', foot: `本集名词 ${NEHMEN_LANES[0].tags.length} / ${NOUN_COUNT} 个`, cue: 's7.sum.die', side: false },
    { art: 'der', ends: '指人 -er', foot: '旁支 · 不计入', cue: 's7.sum.der', side: true },
    { art: 'das', ends: '原形当名词', foot: '旁支 · 不计入', cue: 's7.sum.das', side: true },
  ];
  return (
    <g>
      <T x={800} y={290} text="看构词,猜冠词" size={38} color={COLORS.ink} op={titleOp} />
      {cards.map((c, k) => {
        const op = seg(frame, at(c.cue), at(c.cue) + 16);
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
  const sumAt = at('s7.sum');
  const dim = frame >= sumAt ? 1 - seg(frame, sumAt, sumAt + 20) : 1;
  return (
    <g>
      <text x={40} y={64} fontSize={34} fontWeight={800} fill={COLORS.ink} opacity={introP}>
        E10 · <tspan fill={COLORS.stem}>nehmen</tspan> 造词厂 · 名词化车间
      </text>
      <text x={40} y={96} fontSize={20} fill={COLORS.inkDim} opacity={introP}>
        一条主线:die -nahme(绿色词尾是 -nehmung);虚线是旁支,不计入总数
      </text>
      <g opacity={dim}>
        {NEHMEN_LANES.map((l, i) => (
          <Lane key={l.id} lane={l} i={i} frame={frame} />
        ))}
      </g>
      {frame >= sumAt && <Summary frame={frame} />}
    </g>
  );
};
