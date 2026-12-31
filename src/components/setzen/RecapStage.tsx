import React from 'react';
import { useCurrentFrame } from 'remotion';
import { COLORS } from '../../theme';
import {
  ARTICLE_COLOR, ARTICLE_COUNTS, GAP_COUNT, NEXT_STEM, NOUN_COUNT, PREFIX_COUNT, PREV_COUNTS, S8, SATZ_SENSES, ZONES,
  prefixesIn, type Article,
} from '../../data/setzen';
import { Chair, Person, Seated, T, clamp01 } from './parts';

// ============ S8 回顾与预告 ============
// 局部坐标 1600×900。数字全部从数据统计。改编自 stellen 的同名组件。
// 节拍取自旁白:三张数字卡随 s8.stem / verbs / nouns 出现;本集比例条随 s8.bar,
// 前三集的比例条随 s8.vs1 / vs2 / vs3 展开;原因框随 s8.why,der Satz 义项随 s8.satz,要点随 s8.key;
// s8.next 起压暗并出现预告:setzen(让它坐)→ nehmen(拿)。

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
    { big: '1', label: '个词干', sub: 'setzen', color: COLORS.stem, cue: 's8.stem' },
    { big: String(PREFIX_COUNT), label: '个动词', sub: zoneSub, color: COLORS.ink, cue: 's8.verbs' },
    { big: String(NOUN_COUNT), label: '个名词', sub: `${GAP_COUNT} 个空位`, color: COLORS.ink, cue: 's8.nouns' },
  ];

  const barAt = at('s8.bar');
  const barP = seg(frame, barAt, barAt + 36);
  const prevAt = PREV_COUNTS.map((_, k) => at(`s8.vs${k + 1}`));
  const whyAt = at('s8.why');
  const whyP = seg(frame, whyAt, whyAt + 18);
  const satzAt = at('s8.satz');
  const keyAt = at('s8.key');
  const nextAt = at('s8.next');
  const fade = 1 - seg(frame, nextAt, nextAt + 18);
  const tease = seg(frame, nextAt + 6, nextAt + 30);
  const pair = seg(frame, at('s8.next2'), at('s8.next2') + 24);
  const pickP = seg(frame, at('s8.next2') + 30, at('s8.next2') + 60); // 箱子从桌上被拿起

  return (
    <g>
      <text x={40} y={64} fontSize={34} fontWeight={800} fill={COLORS.ink} opacity={seg(frame, 0, 15)}>
        E09 · <tspan fill={COLORS.stem}>setzen</tspan> 造词厂 · 回顾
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

        {/* 冠词比例条:本集 + 前三集 */}
        <g opacity={seg(frame, barAt, barAt + 15)}>
          <T x={60} y={318} text="本集 setzen" size={28} color={COLORS.stem} anchor="start" />
          <T x={60} y={346} text={`${NOUN_COUNT} 个名词`} size={18} weight={500} color={COLORS.inkDim} anchor="start" />
        </g>
        <ArticleBar y={286} h={66} counts={ARTICLE_COUNTS} p={barP} big />
        {PREV_COUNTS.map((pc, k) => {
          const y = 368 + k * 52;
          const a = prevAt[k];
          return (
            <g key={pc.stem}>
              <g opacity={seg(frame, a, a + 15)}>
                <T x={60} y={y + 28} text={`${pc.label} ${pc.stem}`} size={24} color={COLORS.inkDim} anchor="start" />
              </g>
              <ArticleBar y={y} h={40} counts={pc.counts} p={seg(frame, a, a + 36)} big={false} />
            </g>
          );
        })}
        <g opacity={whyP}>
          <rect x={BAR_X} y={530} width={BAR_W} height={42} rx={10} fill="none" stroke={COLORS.inkDim} strokeOpacity={0.5} strokeDasharray="6 5" />
          <text x={BAR_X + BAR_W / 2} y={559} fontSize={22} fontWeight={700} textAnchor="middle" fill={COLORS.ink}>
            两条传送带:<tspan fill={ARTICLE_COLOR.der}>der</tspan> -satz(词干变音)+<tspan fill={ARTICLE_COLOR.die}> die</tspan> -setzung(加 -ung)→ 几乎对半
          </text>
        </g>

        {/* der Satz 多义彩蛋 */}
        <g opacity={seg(frame, satzAt, satzAt + 18)}>
          <text x={60} y={632} fontSize={30} fontWeight={800} fill={COLORS.ink}>
            <tspan fill={ARTICLE_COLOR.der}>der</tspan> Satz
          </text>
          <T x={60} y={660} text="词干名词 · 不计入" size={15} weight={500} color={COLORS.inkDim} anchor="start" />
          {SATZ_SENSES.map((s, k) => {
            const op = seg(frame, satzAt + 14 + k * 8, satzAt + 26 + k * 8);
            const x = 240 + k * 146;
            return (
              <g key={s} opacity={op} transform={`translate(0,${(1 - op) * 10})`}>
                <rect x={x} y={604} width={134} height={48} rx={10} fill={`${COLORS.ge}14`} stroke={COLORS.ge} strokeWidth={2} />
                <T x={x + 67} y={636} text={s} size={s.length > 4 ? 19 : 22} weight={700} color={COLORS.ink} />
              </g>
            );
          })}
        </g>

        <T x={800} y={760} text="前缀改意思,构词定冠词" size={50} color={COLORS.ink} weight={800} op={seg(frame, keyAt, keyAt + 20)} />
      </g>

      {/* 预告:setzen 让它坐 → nehmen 拿 */}
      <g opacity={tease}>
        <T x={800} y={210} text="下一台机器" size={40} color={COLORS.inkDim} weight={800} />
        <rect x={600} y={250} width={400} height={120} rx={16} fill={`${COLORS.stem}1A`} stroke={COLORS.stem} strokeWidth={4} />
        <T x={800} y={332} text={NEXT_STEM} size={72} color={COLORS.stem} weight={800} />

        <g opacity={pair}>
          {/* 左:本集 setzen 让它坐 */}
          <rect x={300} y={440} width={380} height={300} rx={16} fill={COLORS.bgDeep} stroke={COLORS.inkDim} strokeWidth={2.5} />
          <T x={490} y={492} text="setzen" size={40} color={COLORS.inkDim} />
          <Chair x={500} y={640} s={1} color={COLORS.inkDim} />
          <Seated x={500} y={636} s={1} color={COLORS.inkDim} />
          <line x1={360} y1={682} x2={620} y2={682} stroke={COLORS.inkDim} strokeOpacity={0.6} strokeWidth={3} />
          <T x={490} y={722} text="让它坐" size={26} weight={600} color={COLORS.inkDim} />

          <polygon points="-22,-16 0,0 -22,16" fill={COLORS.ink} transform={`translate(790,590)`} />
          <line x1={712} y1={590} x2={772} y2={590} stroke={COLORS.ink} strokeWidth={5} />

          {/* 右:nehmen 从桌上拿起一个箱子 */}
          <rect x={920} y={440} width={380} height={300} rx={16} fill={COLORS.bgDeep} stroke={COLORS.stem} strokeWidth={3} />
          <T x={1110} y={492} text={NEXT_STEM} size={40} color={COLORS.stem} />
          <Person x={1040} y={682} s={1.1} color={COLORS.stem} arm="side" />
          <path d="M1130 682V620M1210 682V620M1118 620H1222" stroke={COLORS.inkDim} strokeWidth={4} strokeLinecap="round" fill="none" />
          <rect x={1078 + (1 - pickP) * 70} y={548 + (1 - pickP) * 26} width={56} height={46} rx={6} fill={`${COLORS.ge}33`} stroke={COLORS.ge} strokeWidth={3} />
          <line x1={980} y1={682} x2={1240} y2={682} stroke={COLORS.inkDim} strokeOpacity={0.6} strokeWidth={3} />
          <T x={1110} y={722} text="拿" size={26} weight={700} color={COLORS.stem} />
        </g>
      </g>
    </g>
  );
};
