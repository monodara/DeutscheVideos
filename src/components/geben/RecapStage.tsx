import React from 'react';
import { useCurrentFrame } from 'remotion';
import { COLORS } from '../../theme';
import {
  ARTICLE_COLOR, ARTICLE_COUNTS, DRIFT_EXAMPLES, GAP_COUNT, NEXT_STEM, NOUN_COUNT, PREFIX_COUNT, S8, STEHEN_ARTICLE_COUNTS, prefixesIn,
  type Article,
} from '../../data/geben';
import { Person, T, clamp01 } from './parts';

// ============ S8 回顾与预告 ============
// 局部坐标 1600×900。数字全部从数据统计。
// 节拍取自旁白:三张数字卡随 s8.stem / verbs / nouns 出现,本集比例条随 s8.bar 展开,
// 上集 stehen 的比例条随 s8.vs 展开,词干名词标签随 s8.why,漂移例子随 s8.drift,要点随 s8.key,
// s8.next 起压暗并出现预告:stehen(站着)→ stellen(让它站)。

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

  const tiles = [
    { big: '1', label: '个词干', sub: 'geben', color: COLORS.stem, cue: 's8.stem' },
    { big: String(PREFIX_COUNT), label: '个动词', sub: `A ${prefixesIn('A').length} · +${prefixesIn('X').length} · B ${prefixesIn('B').length}`, color: COLORS.ink, cue: 's8.verbs' },
    { big: String(NOUN_COUNT), label: '个名词', sub: `${GAP_COUNT} 个空位`, color: COLORS.ink, cue: 's8.nouns' },
  ];

  const barAt = at('s8.bar');
  const barP = seg(frame, barAt, barAt + 36);
  const vsAt = at('s8.vs');
  const vsP = seg(frame, vsAt, vsAt + 36);
  const whyAt = at('s8.why');
  const whyP = seg(frame, whyAt, whyAt + 18);
  const driftAt = at('s8.drift');
  const keyAt = at('s8.key');
  const nextAt = at('s8.next');
  const fade = 1 - 0.98 * seg(frame, nextAt, nextAt + 18);
  const tease = seg(frame, nextAt + 6, nextAt + 30);
  const pair = seg(frame, at('s8.next2'), at('s8.next2') + 24);

  return (
    <g>
      <text x={40} y={64} fontSize={34} fontWeight={800} fill={COLORS.ink} opacity={seg(frame, 0, 15)}>
        E07 · <tspan fill={COLORS.stem}>geben</tspan> 造词厂 · 回顾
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
              <T x={x + 330} y={240} text={t.sub} size={28} color={t.color === COLORS.stem ? COLORS.stem : COLORS.inkDim} />
            </g>
          );
        })}

        {/* 冠词比例条:本集 vs 上集 */}
        <g opacity={seg(frame, barAt, barAt + 15)}>
          <T x={60} y={366} text="本集 geben" size={28} color={COLORS.stem} anchor="start" />
          <T x={60} y={394} text={`${NOUN_COUNT} 个名词`} size={18} weight={500} color={COLORS.inkDim} anchor="start" />
        </g>
        <ArticleBar y={334} h={70} counts={ARTICLE_COUNTS} p={barP} big />
        <g opacity={seg(frame, vsAt, vsAt + 15)}>
          <T x={60} y={452} text="上集 stehen" size={24} color={COLORS.inkDim} anchor="start" />
        </g>
        <ArticleBar y={424} h={44} counts={STEHEN_ARTICLE_COUNTS} p={vsP} big={false} />
        <g opacity={whyP}>
          <rect x={BAR_X} y={484} width={BAR_W} height={42} rx={10} fill="none" stroke={COLORS.inkDim} strokeOpacity={0.5} strokeDasharray="6 5" />
          <text x={BAR_X + BAR_W / 2} y={513} fontSize={22} fontWeight={700} textAnchor="middle" fill={COLORS.ink}>
            词干名词定方向:<tspan fill={ARTICLE_COLOR.der}>der</tspan> Stand → 多数 der;<tspan fill={ARTICLE_COLOR.die}> die</tspan> Gabe → 多数 die
          </text>
        </g>

        {/* 漂移例子 */}
        <g opacity={seg(frame, driftAt, driftAt + 18)}>
          <T x={60} y={600} text="意思会漂:" size={28} color={COLORS.ge} anchor="start" />
          {DRIFT_EXAMPLES.map((p, k) => {
            const op = seg(frame, driftAt + 18 + k * 14, driftAt + 32 + k * 14);
            const x = 220 + k * 450;
            return (
              <g key={p.id} opacity={op}>
                <rect x={x} y={566} width={420} height={56} rx={10} fill={COLORS.bgDeep} stroke={COLORS.ge} strokeWidth={2} />
                <text x={x + 210} y={602} fontSize={23} fontWeight={700} textAnchor="middle" fill={COLORS.ink}>
                  {p.verb} <tspan fill={COLORS.inkDim}>{p.noun!.drift?.match(/从"(.+?)"/)?.[1] ?? p.meaningZh}</tspan> → {p.noun!.text} <tspan fill={COLORS.ge}>{p.noun!.glossZh.split(' · ')[0]}</tspan>
                </text>
              </g>
            );
          })}
        </g>

        <T x={800} y={720} text="前缀改意思,构词定冠词" size={52} color={COLORS.ink} weight={800} op={seg(frame, keyAt, keyAt + 20)} />
      </g>

      {/* 预告:stehen 站着 → stellen 让它站 */}
      <g opacity={tease}>
        <T x={800} y={210} text="下一台机器" size={40} color={COLORS.inkDim} weight={800} />
        <rect x={600} y={250} width={400} height={120} rx={16} fill={`${COLORS.stem}1A`} stroke={COLORS.stem} strokeWidth={4} />
        <T x={800} y={332} text={NEXT_STEM} size={72} color={COLORS.stem} weight={800} />

        <g opacity={pair}>
          {/* 左:stehen 自己站着 */}
          <rect x={300} y={440} width={380} height={300} rx={16} fill={COLORS.bgDeep} stroke={COLORS.inkDim} strokeWidth={2.5} />
          <T x={490} y={492} text="stehen" size={40} color={COLORS.ink} />
          <Person x={490} y={680} s={1.1} color={COLORS.inkDim} />
          <line x1={360} y1={682} x2={620} y2={682} stroke={COLORS.inkDim} strokeOpacity={0.6} strokeWidth={3} />
          <T x={490} y={722} text="站着" size={26} weight={600} color={COLORS.inkDim} />

          <polygon points="-22,-16 0,0 -22,16" fill={COLORS.ink} transform={`translate(790,590)`} />
          <line x1={712} y1={590} x2={772} y2={590} stroke={COLORS.ink} strokeWidth={5} />

          {/* 右:stellen 把东西立起来 */}
          <rect x={920} y={440} width={380} height={300} rx={16} fill={COLORS.bgDeep} stroke={COLORS.stem} strokeWidth={3} />
          <T x={1110} y={492} text={NEXT_STEM} size={40} color={COLORS.stem} />
          <Person x={1050} y={680} s={1.1} color={COLORS.stem} arm="side" />
          <rect x={1112} y={566} width={60} height={110} rx={6} fill={`${COLORS.ge}33`} stroke={COLORS.ge} strokeWidth={3} />
          <line x1={980} y1={682} x2={1240} y2={682} stroke={COLORS.inkDim} strokeOpacity={0.6} strokeWidth={3} />
          <T x={1110} y={722} text="让它站" size={26} weight={700} color={COLORS.stem} />
        </g>
      </g>
    </g>
  );
};
