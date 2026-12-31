import React from 'react';
import { useCurrentFrame } from 'remotion';
import { COLORS } from '../../theme';
import {
  ARTICLE_COLOR, ARTICLE_COUNTS, DRIFT_NOUNS, GAP_COUNT, NEHMUNG_COUNT, NEXT_STEM, NOUN_COUNT, PREFIX_COUNT, PREV_COUNTS, S8, ZONES,
  driftPair, prefixesIn, type Article,
} from '../../data/nehmen';
import { Person, T, clamp01 } from './parts';

// ============ S8 回顾与预告 ============
// 局部坐标 1600×900。数字全部从数据统计。改编自 E09 的同名组件:
// 比例条变成五条(本集 + 前四集);E09 的 der Satz 彩蛋换成本集的漂移名词(7 张"名词 → 漂到的意思")。
// 节拍取自旁白:三张数字卡随 s8.stem / verbs / nouns 出现;本集比例条随 s8.bar,
// 前四集的比例条随 s8.vs1–vs4 展开;原因框随 s8.why,漂移名词随 s8.drift,要点随 s8.key;
// s8.next 起压暗并出现预告:nehmen(拿)→ kommen(来)。

const smooth = (x: number): number => {
  const t = clamp01(x);
  return t * t * (3 - 2 * t);
};
const seg = (v: number, a: number, b: number): number => smooth((v - a) / (b - a));
const at = (id: string) => S8.start[id];

const BAR_X = 260;
const BAR_W = 1280;
const ORDER: Article[] = ['der', 'die', 'das'];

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

export const RecapStage: React.FC = () => {
  const frame = useCurrentFrame();

  const zoneSub = ZONES.map((z) => `${z} ${prefixesIn(z).length}`).join(' · ');
  const tiles = [
    { big: '1', label: '个词干', sub: 'nehmen', color: COLORS.stem, cue: 's8.stem' },
    { big: String(PREFIX_COUNT), label: '个动词', sub: zoneSub, color: COLORS.ink, cue: 's8.verbs' },
    { big: String(NOUN_COUNT), label: '个名词', sub: `${GAP_COUNT} 个空位`, color: COLORS.ink, cue: 's8.nouns' },
  ];

  const barAt = at('s8.bar');
  const barP = seg(frame, barAt, barAt + 36);
  const prevAt = PREV_COUNTS.map((_, k) => at(`s8.vs${k + 1}`));
  const whyAt = at('s8.why');
  const whyP = seg(frame, whyAt, whyAt + 18);
  const driftAt = at('s8.drift');
  const keyAt = at('s8.key');
  const nextAt = at('s8.next');
  const fade = 1 - seg(frame, nextAt, nextAt + 18);
  const tease = seg(frame, nextAt + 6, nextAt + 30);
  const pair = seg(frame, at('s8.next2'), at('s8.next2') + 24);
  const walkP = seg(frame, at('s8.next2') + 30, at('s8.next2') + 70); // 小人从门口走进来

  return (
    <g>
      <text x={40} y={64} fontSize={34} fontWeight={800} fill={COLORS.ink} opacity={seg(frame, 0, 15)}>
        E10 · <tspan fill={COLORS.stem}>nehmen</tspan> 造词厂 · 回顾
      </text>

      <g opacity={fade}>
        {tiles.map((t, i) => {
          const p = seg(frame, at(t.cue), at(t.cue) + 20);
          const x = 40 + i * 520;
          return (
            <g key={t.label} opacity={p} transform={`translate(0,${(1 - p) * 16})`}>
              <rect x={x} y={110} width={480} height={150} rx={16} fill={COLORS.bgDeep} stroke={t.color} strokeWidth={3} />
              <T x={x + 130} y={222} text={t.big} size={104} color={t.color} weight={800} />
              <T x={x + 330} y={178} text={t.label} size={34} color={COLORS.inkDim} />
              <T x={x + 330} y={226} text={t.sub} size={t.sub.length > 14 ? 22 : 28} color={t.color === COLORS.stem ? COLORS.stem : COLORS.inkDim} />
            </g>
          );
        })}

        {/* 冠词比例条:本集 + 前四集 */}
        <g opacity={seg(frame, barAt, barAt + 15)}>
          <T x={60} y={318} text="本集 nehmen" size={28} color={COLORS.stem} anchor="start" />
          <T x={60} y={346} text={`${NOUN_COUNT} 个名词`} size={18} weight={500} color={COLORS.inkDim} anchor="start" />
        </g>
        <ArticleBar y={286} h={66} counts={ARTICLE_COUNTS} p={barP} big />
        {PREV_COUNTS.map((pc, k) => {
          const y = 368 + k * 46;
          const a = prevAt[k];
          return (
            <g key={pc.stem}>
              <g opacity={seg(frame, a, a + 15)}>
                <T x={60} y={y + 26} text={`${pc.label} ${pc.stem}`} size={22} color={COLORS.inkDim} anchor="start" />
              </g>
              <ArticleBar y={y} h={36} counts={pc.counts} p={seg(frame, a, a + 36)} big={false} />
            </g>
          );
        })}
        <g opacity={whyP}>
          <rect x={BAR_X} y={556} width={BAR_W} height={42} rx={10} fill="none" stroke={COLORS.inkDim} strokeOpacity={0.5} strokeDasharray="6 5" />
          <text x={BAR_X + BAR_W / 2} y={585} fontSize={22} fontWeight={700} textAnchor="middle" fill={COLORS.ink}>
            一条传送带:<tspan fill={ARTICLE_COLOR.die}>die</tspan> -nahme(词干变音)+ {NEHMUNG_COUNT} 个 -nehmung → 全是 <tspan fill={ARTICLE_COLOR.die}>die</tspan>
          </text>
        </g>

        {/* 漂移名词:名词 → 漂到的意思 */}
        <g opacity={seg(frame, driftAt, driftAt + 18)}>
          <T x={60} y={648} text="漂远了" size={30} color={COLORS.ge} anchor="start" />
          <T x={60} y={676} text={`${DRIFT_NOUNS.length} 个名词`} size={16} weight={500} color={COLORS.inkDim} anchor="start" />
          {DRIFT_NOUNS.map((n, k) => {
            const op = seg(frame, driftAt + 14 + k * 8, driftAt + 26 + k * 8);
            const x = 240 + k * 190;
            const to = driftPair(n)?.[1] ?? n.glossZh;
            return (
              <g key={n.text} opacity={op} transform={`translate(0,${(1 - op) * 10})`}>
                <rect x={x} y={618} width={180} height={64} rx={10} fill={`${COLORS.ge}14`} stroke={COLORS.ge} strokeWidth={2} />
                <T x={x + 90} y={644} text={n.text} size={n.text.length > 10 ? 17 : 19} weight={800} color={COLORS.ink} />
                <T x={x + 90} y={671} text={to} size={19} weight={700} color={COLORS.ge} />
              </g>
            );
          })}
        </g>

        <T x={800} y={770} text="前缀改意思,构词定冠词" size={46} color={COLORS.ink} weight={800} op={seg(frame, keyAt, keyAt + 20)} />
      </g>

      {/* 预告:nehmen 拿 → kommen 来 */}
      <g opacity={tease}>
        <T x={800} y={210} text="下一台机器" size={40} color={COLORS.inkDim} weight={800} />
        <rect x={600} y={250} width={400} height={120} rx={16} fill={`${COLORS.stem}1A`} stroke={COLORS.stem} strokeWidth={4} />
        <T x={800} y={332} text={NEXT_STEM} size={72} color={COLORS.stem} weight={800} />

        <g opacity={pair}>
          {/* 左:本集 nehmen 拿起箱子 */}
          <rect x={300} y={440} width={380} height={300} rx={16} fill={COLORS.bgDeep} stroke={COLORS.inkDim} strokeWidth={2.5} />
          <T x={490} y={492} text="nehmen" size={40} color={COLORS.inkDim} />
          <Person x={440} y={682} s={1.1} color={COLORS.inkDim} arm="side" />
          <rect x={478} y={548} width={56} height={46} rx={6} fill={`${COLORS.inkDim}33`} stroke={COLORS.inkDim} strokeWidth={3} />
          <line x1={360} y1={682} x2={620} y2={682} stroke={COLORS.inkDim} strokeOpacity={0.6} strokeWidth={3} />
          <T x={490} y={722} text="拿" size={26} weight={600} color={COLORS.inkDim} />

          <polygon points="-22,-16 0,0 -22,16" fill={COLORS.ink} transform={`translate(790,590)`} />
          <line x1={712} y1={590} x2={772} y2={590} stroke={COLORS.ink} strokeWidth={5} />

          {/* 右:kommen 小人从门口走过来 */}
          <rect x={920} y={440} width={380} height={300} rx={16} fill={COLORS.bgDeep} stroke={COLORS.stem} strokeWidth={3} />
          <T x={1110} y={492} text={NEXT_STEM} size={40} color={COLORS.stem} />
          <rect x={1196} y={532} width={70} height={150} fill="none" stroke={COLORS.inkDim} strokeWidth={3} />
          <Person x={1231 - walkP * 200} y={682} s={1.1} color={COLORS.stem} op={0.3 + 0.7 * walkP} />
          <line x1={960} y1={682} x2={1280} y2={682} stroke={COLORS.inkDim} strokeOpacity={0.6} strokeWidth={3} />
          <T x={1110} y={722} text="来" size={26} weight={700} color={COLORS.stem} />
        </g>
      </g>
    </g>
  );
};
