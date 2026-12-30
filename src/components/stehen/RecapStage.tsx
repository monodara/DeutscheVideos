import React from 'react';
import { useCurrentFrame } from 'remotion';
import { COLORS } from '../../theme';
import {
  ARTICLE_COLOR, ARTICLE_COUNTS, DRIFT_EXAMPLES, GAP_COUNT, NOUN_COUNT, PREFIX_COUNT, S8, prefixesIn,
} from '../../data/stehen';
import { T, clamp01 } from './parts';

// ============ S8 回顾与预告 ============
// 局部坐标 1600×900。数字全部从数据统计。
// 节拍取自旁白:三张数字卡随 s8.stem / verbs / nouns 出现,比例条随 s8.bar 展开,
// 漂移例子随 s8.drift,要点随 s8.key,s8.next 起压暗并出现预告。

const smooth = (x: number): number => {
  const t = clamp01(x);
  return t * t * (3 - 2 * t);
};
const seg = (v: number, a: number, b: number): number => smooth((v - a) / (b - a));
const at = (id: string) => S8.start[id];

const HINT = { der: '词干名词 Stand', die: '-ung', das: '-nis' };

export const RecapStage: React.FC = () => {
  const frame = useCurrentFrame();

  const tiles = [
    { big: '1', label: '个词干', sub: 'stehen', color: COLORS.stem, cue: 's8.stem' },
    { big: String(PREFIX_COUNT), label: '个动词', sub: `A ${prefixesIn('A').length} · B ${prefixesIn('B').length} · C ${prefixesIn('C').length}`, color: COLORS.ink, cue: 's8.verbs' },
    { big: String(NOUN_COUNT), label: '个名词', sub: `${GAP_COUNT} 个空位`, color: COLORS.ink, cue: 's8.nouns' },
  ];

  const barAt = at('s8.bar');
  const barP = seg(frame, barAt, barAt + 40);
  const BAR_X = 60;
  const BAR_W = 1480;
  const order = (['der', 'die', 'das'] as const).slice().sort((x, y) => ARTICLE_COUNTS[y] - ARTICLE_COUNTS[x]);
  let bx = BAR_X;

  const driftAt = at('s8.drift');
  const keyAt = at('s8.key');
  const nextAt = at('s8.next');
  const fade = 1 - 0.98 * seg(frame, nextAt, nextAt + 18);
  const tease = seg(frame, nextAt + 6, nextAt + 30);

  return (
    <g>
      <text x={40} y={64} fontSize={34} fontWeight={800} fill={COLORS.ink} opacity={seg(frame, 0, 15)}>
        E06 · <tspan fill={COLORS.stem}>stehen</tspan> 造词厂 · 回顾
      </text>

      <g opacity={fade}>
        {tiles.map((t, i) => {
          const p = seg(frame, at(t.cue), at(t.cue) + 20);
          const x = 40 + i * 520;
          return (
            <g key={t.label} opacity={p} transform={`translate(0,${(1 - p) * 16})`}>
              <rect x={x} y={130} width={480} height={180} rx={16} fill={COLORS.bgDeep} stroke={t.color} strokeWidth={3} />
              <T x={x + 130} y={252} text={t.big} size={116} color={t.color} weight={800} />
              <T x={x + 330} y={212} text={t.label} size={34} color={COLORS.inkDim} />
              <T x={x + 330} y={262} text={t.sub} size={28} color={t.color === COLORS.stem ? COLORS.stem : COLORS.inkDim} />
            </g>
          );
        })}

        {/* 冠词比例条 */}
        <T x={BAR_X} y={372} text={`${NOUN_COUNT} 个名词,按冠词分`} size={26} color={COLORS.inkDim} anchor="start" op={seg(frame, barAt, barAt + 15)} />
        {order.map((a) => {
          const w = (ARTICLE_COUNTS[a] / NOUN_COUNT) * BAR_W * barP;
          const x = bx;
          bx += w;
          const label = w > 400 ? `${a} ${ARTICLE_COUNTS[a]} · ${HINT[a]}` : `${a} ${ARTICLE_COUNTS[a]}`;
          return (
            <g key={a}>
              <rect x={x} y={392} width={Math.max(0, w - 4)} height={76} rx={10} fill={`${ARTICLE_COLOR[a]}33`} stroke={ARTICLE_COLOR[a]} strokeWidth={3} />
              {w > 60 && (
                <T x={x + (w - 4) / 2} y={442} text={label} size={w > 400 ? 30 : 22} color={ARTICLE_COLOR[a]} op={barP > 0.9 ? 1 : 0} />
              )}
            </g>
          );
        })}
        {/* 小比例的冠词在条下方标出词尾 */}
        <g opacity={barP > 0.9 ? seg(frame, barAt + 40, barAt + 54) : 0}>
          <T x={BAR_X + BAR_W} y={500} text={`die = ${HINT.die} · das = ${HINT.das}`} size={20} weight={500} color={COLORS.inkDim} anchor="end" />
        </g>

        {/* 漂移例子 */}
        <g opacity={seg(frame, driftAt, driftAt + 18)}>
          <T x={60} y={560} text="意思会漂:" size={28} color={COLORS.ge} anchor="start" />
          {DRIFT_EXAMPLES.map((p, k) => {
            const op = seg(frame, driftAt + 18 + k * 14, driftAt + 32 + k * 14);
            const x = 220 + k * 450;
            return (
              <g key={p.id} opacity={op}>
                <rect x={x} y={526} width={420} height={56} rx={10} fill={COLORS.bgDeep} stroke={COLORS.ge} strokeWidth={2} />
                <text x={x + 210} y={562} fontSize={23} fontWeight={700} textAnchor="middle" fill={COLORS.ink}>
                  {p.verb} <tspan fill={COLORS.inkDim}>{p.noun!.drift?.match(/从"(.+?)"/)?.[1] ?? p.meaningZh}</tspan> → {p.noun!.text} <tspan fill={COLORS.ge}>{p.noun!.glossZh}</tspan>
                </text>
              </g>
            );
          })}
        </g>

        <T x={800} y={690} text="前缀改意思,构词定冠词" size={52} color={COLORS.ink} weight={800} op={seg(frame, keyAt, keyAt + 20)} />
      </g>

      {/* 预告 */}
      <g opacity={tease}>
        <rect x={650} y={330} width={300} height={90} rx={16} fill={`${COLORS.stem}1A`} stroke={COLORS.stem} strokeWidth={4} strokeDasharray="12 8" />
        <T x={800} y={395} text="?" size={64} color={COLORS.stem} weight={800} />
        <T x={800} y={510} text="下一台机器" size={44} color={COLORS.ink} weight={800} />
        <T x={800} y={565} text="换一个词干" size={34} color={COLORS.inkDim} />
      </g>
    </g>
  );
};
