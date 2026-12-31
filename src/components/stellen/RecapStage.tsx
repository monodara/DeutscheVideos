import React from 'react';
import { useCurrentFrame } from 'remotion';
import { COLORS } from '../../theme';
import {
  ARTICLE_COLOR, ARTICLE_COUNTS, DRIFT_EXAMPLES, GAP_COUNT, NEXT_STEM, NOUN_COUNT, PREFIX_COUNT, PREV_COUNTS, S8, ZONES, ZONE_NAME,
  driftPair, prefixesIn, type Article,
} from '../../data/stellen';
import { Person, T, clamp01 } from './parts';

// ============ S8 回顾与预告 ============
// 局部坐标 1600×900。数字全部从数据统计。改编自 geben 的同名组件。
// 节拍取自旁白:三张数字卡随 s8.stem / verbs / nouns 出现;本集比例条随 s8.bar,
// geben、stehen 的比例条随 s8.vs1 / vs2 展开;原因框随 s8.why,漂移例子随 s8.drift,要点随 s8.key;
// s8.next 起压暗并出现预告:sitzen(坐着)→ setzen(让它坐)。

const smooth = (x: number): number => {
  const t = clamp01(x);
  return t * t * (3 - 2 * t);
};
const seg = (v: number, a: number, b: number): number => smooth((v - a) / (b - a));
const at = (id: string) => S8.start[id];

const BAR_X = 260;
const BAR_W = 1280;
const ORDER: Article[] = ['die', 'der', 'das'];

const ArticleBar: React.FC<{ y: number; h: number; counts: Record<Article, number>; p: number; big: boolean }> = ({ y, h, counts, p, big }) => {
  const total = ORDER.reduce((s, a) => s + counts[a], 0);
  let bx = BAR_X;
  return (
    <g>
      {ORDER.map((a) => {
        if (counts[a] === 0) return null;
        const w = (counts[a] / total) * BAR_W * p;
        const x = bx;
        bx += w;
        return (
          <g key={a}>
            <rect x={x} y={y} width={Math.max(0, w - 4)} height={h} rx={10} fill={`${ARTICLE_COLOR[a]}33`} stroke={ARTICLE_COLOR[a]} strokeWidth={3} />
            {w > 60 && (
              <T x={x + (w - 4) / 2} y={y + h / 2 + (big ? 11 : 8)} text={w > 300 ? `${a} ${counts[a]}` : String(counts[a])}
                size={big ? 32 : 22} color={ARTICLE_COLOR[a]} op={p > 0.9 ? 1 : 0} />
            )}
          </g>
        );
      })}
    </g>
  );
};

// 坐在椅子上的小人:(x, y) 为椅面中点,身高与 Person 同比例
const Seated: React.FC<{ x: number; y: number; s?: number; color: string }> = ({ x, y, s = 1, color }) => {
  const st = { stroke: color, strokeWidth: 5, strokeLinecap: 'round' as const, fill: 'none' };
  const chair = { stroke: COLORS.inkDim, strokeWidth: 4, strokeLinecap: 'round' as const, fill: 'none' };
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <path d="M-22 4H38M-22 4V-56M-22 4V44M38 4V44" {...chair} />
      <circle cx={-4} cy={-68} r={15} {...st} />
      <line x1={-4} y1={-53} x2={-4} y2={-2} {...st} />
      <path d="M-4 -40 L16 -20" {...st} />
      <path d="M-4 -2 H30 V40" {...st} />
    </g>
  );
};

export const RecapStage: React.FC = () => {
  const frame = useCurrentFrame();

  const zoneSub = ZONES.map((z) => `${z === 'K' ? ZONE_NAME.K : z} ${prefixesIn(z).length}`).join(' · ');
  const tiles = [
    { big: '1', label: '个词干', sub: 'stellen', color: COLORS.stem, cue: 's8.stem' },
    { big: String(PREFIX_COUNT), label: '个动词', sub: zoneSub, color: COLORS.ink, cue: 's8.verbs' },
    { big: String(NOUN_COUNT), label: '个名词', sub: `${GAP_COUNT} 个空位`, color: COLORS.ink, cue: 's8.nouns' },
  ];

  const barAt = at('s8.bar');
  const barP = seg(frame, barAt, barAt + 36);
  const prevAt = [at('s8.vs1'), at('s8.vs2')];
  const whyAt = at('s8.why');
  const whyP = seg(frame, whyAt, whyAt + 18);
  const driftAt = at('s8.drift');
  const keyAt = at('s8.key');
  const nextAt = at('s8.next');
  const fade = 1 - seg(frame, nextAt, nextAt + 18);
  const tease = seg(frame, nextAt + 6, nextAt + 30);
  const pair = seg(frame, at('s8.next2'), at('s8.next2') + 24);

  return (
    <g>
      <text x={40} y={64} fontSize={34} fontWeight={800} fill={COLORS.ink} opacity={seg(frame, 0, 15)}>
        E08 · <tspan fill={COLORS.stem}>stellen</tspan> 造词厂 · 回顾
      </text>

      <g opacity={fade}>
        {tiles.map((t, i) => {
          const p = seg(frame, at(t.cue), at(t.cue) + 20);
          const x = 40 + i * 520;
          return (
            <g key={t.label} opacity={p} transform={`translate(0,${(1 - p) * 16})`}>
              <rect x={x} y={120} width={480} height={160} rx={16} fill={COLORS.bgDeep} stroke={t.color} strokeWidth={3} />
              <T x={x + 130} y={238} text={t.big} size={108} color={t.color} weight={800} />
              <T x={x + 330} y={192} text={t.label} size={34} color={COLORS.inkDim} />
              <T x={x + 330} y={240} text={t.sub} size={t.sub.length > 14 ? 22 : 28} color={t.color === COLORS.stem ? COLORS.stem : COLORS.inkDim} />
            </g>
          );
        })}

        {/* 冠词比例条:本集 + 前两集 */}
        <g opacity={seg(frame, barAt, barAt + 15)}>
          <T x={60} y={362} text="本集 stellen" size={28} color={COLORS.stem} anchor="start" />
          <T x={60} y={390} text={`${NOUN_COUNT} 个名词`} size={18} weight={500} color={COLORS.inkDim} anchor="start" />
        </g>
        <ArticleBar y={330} h={66} counts={ARTICLE_COUNTS} p={barP} big />
        {PREV_COUNTS.map((pc, k) => {
          const y = 414 + k * 56;
          const a = prevAt[k];
          return (
            <g key={pc.stem}>
              <g opacity={seg(frame, a, a + 15)}>
                <T x={60} y={y + 29} text={`${pc.label} ${pc.stem}`} size={24} color={COLORS.inkDim} anchor="start" />
              </g>
              <ArticleBar y={y} h={42} counts={pc.counts} p={seg(frame, a, a + 36)} big={false} />
            </g>
          );
        })}
        <g opacity={whyP}>
          <rect x={BAR_X} y={534} width={BAR_W} height={42} rx={10} fill="none" stroke={COLORS.inkDim} strokeOpacity={0.5} strokeDasharray="6 5" />
          <text x={BAR_X + BAR_W / 2} y={563} fontSize={22} fontWeight={700} textAnchor="middle" fill={COLORS.ink}>
            <tspan fill={ARTICLE_COLOR.der}>der</tspan> Stand → 多数 der ·<tspan fill={ARTICLE_COLOR.die}> die</tspan> Gabe → 多数 die · 本集没有词干名词,全靠 -ung →<tspan fill={ARTICLE_COLOR.die}> 全是 die</tspan>
          </text>
        </g>

        {/* 漂移例子 */}
        <g opacity={seg(frame, driftAt, driftAt + 18)}>
          <T x={60} y={642} text="意思会漂:" size={28} color={COLORS.ge} anchor="start" />
          {DRIFT_EXAMPLES.map((p, k) => {
            const op = seg(frame, driftAt + 18 + k * 14, driftAt + 32 + k * 14);
            const x = 220 + k * 450;
            const pairZh = driftPair(p.noun!);
            return (
              <g key={p.id} opacity={op}>
                <rect x={x} y={608} width={420} height={56} rx={10} fill={COLORS.bgDeep} stroke={COLORS.ge} strokeWidth={2} />
                <text x={x + 210} y={644} fontSize={22} fontWeight={700} textAnchor="middle" fill={COLORS.ink}>
                  <tspan fill={COLORS.inkDim}>{pairZh?.[0] ?? p.meaningZh}</tspan> → {p.noun!.text} <tspan fill={COLORS.ge}>{pairZh?.[1] ?? p.noun!.glossZh}</tspan>
                </text>
              </g>
            );
          })}
        </g>

        <T x={800} y={760} text="前缀改意思,构词定冠词" size={52} color={COLORS.ink} weight={800} op={seg(frame, keyAt, keyAt + 20)} />
      </g>

      {/* 预告:sitzen 坐着 → setzen 让它坐 */}
      <g opacity={tease}>
        <T x={800} y={210} text="下一台机器" size={40} color={COLORS.inkDim} weight={800} />
        <rect x={600} y={250} width={400} height={120} rx={16} fill={`${COLORS.stem}1A`} stroke={COLORS.stem} strokeWidth={4} />
        <T x={800} y={332} text={NEXT_STEM} size={72} color={COLORS.stem} weight={800} />

        <g opacity={pair}>
          {/* 左:sitzen 自己坐着 */}
          <rect x={300} y={440} width={380} height={300} rx={16} fill={COLORS.bgDeep} stroke={COLORS.inkDim} strokeWidth={2.5} />
          <T x={490} y={492} text="sitzen" size={40} color={COLORS.ink} />
          <Seated x={480} y={638} s={1.1} color={COLORS.inkDim} />
          <line x1={360} y1={686} x2={620} y2={686} stroke={COLORS.inkDim} strokeOpacity={0.6} strokeWidth={3} />
          <T x={490} y={722} text="坐着" size={26} weight={600} color={COLORS.inkDim} />

          <polygon points="-22,-16 0,0 -22,16" fill={COLORS.ink} transform={`translate(790,590)`} />
          <line x1={712} y1={590} x2={772} y2={590} stroke={COLORS.ink} strokeWidth={5} />

          {/* 右:setzen 把孩子放到椅子上 */}
          <rect x={920} y={440} width={380} height={300} rx={16} fill={COLORS.bgDeep} stroke={COLORS.stem} strokeWidth={3} />
          <T x={1110} y={492} text={NEXT_STEM} size={40} color={COLORS.stem} />
          <Person x={1020} y={682} s={1.1} color={COLORS.stem} arm="side" />
          <Seated x={1105} y={651} s={0.7} color={COLORS.ge} />
          <line x1={980} y1={682} x2={1240} y2={682} stroke={COLORS.inkDim} strokeOpacity={0.6} strokeWidth={3} />
          <T x={1110} y={722} text="让它坐" size={26} weight={700} color={COLORS.stem} />
        </g>
      </g>
    </g>
  );
};
