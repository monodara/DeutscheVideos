import React from 'react';
import { useCurrentFrame } from 'remotion';
import { COLORS } from '../../theme';
import { ARTICLE_COLOR, DUAL_ITEMS, S6, type DualItem } from '../../data/stehen';
import { Person, T, clamp01, lerp } from './parts';

// ============ C 区 · 3 根双面管(两可前缀) ============
// 局部坐标 1600×900。每张卡:先演可分(重音在前缀),沿竖轴翻面,再演不可分(重音在词干)。
// 节拍取自旁白:卡片在 sep 句开始时激活,翻面在 insep 句开头,名词在 noun 句亮起,
// s6.outro 出现"重音是翻面的开关"。

type Face = 'sep' | 'insep';

const GOLD = COLORS.prefix.blackGold;
const RAIN = '#6FA8DC';
const CARD_W = 460;
const CARD_H = 606;
const CARD_Y = 126;
const GAP = 40;
const X0 = Math.round((1600 - (DUAL_ITEMS.length * CARD_W + (DUAL_ITEMS.length - 1) * GAP)) / 2);
// 场景框:卡片内 (15, 64),430×280,地面 y = GY
const SW = 430;
const SH = 280;
const GY = 250;

const smooth = (x: number): number => {
  const t = clamp01(x);
  return t * t * (3 - 2 * t);
};
const seg = (v: number, a: number, b: number): number => smooth((v - a) / (b - a));

const Ground: React.FC = () => <line x1={16} y1={GY} x2={SW - 16} y2={GY} stroke={COLORS.inkDim} strokeOpacity={0.5} strokeWidth={2} />;

// 雨线;skip(x) 为 true 的位置不下雨(屋檐下)
const Rain: React.FC<{ frame: number; op: number; skip?: (x: number) => boolean }> = ({ frame, op, skip }) => (
  <g opacity={op} stroke={RAIN} strokeWidth={2.5} strokeLinecap="round">
    {Array.from({ length: 14 }, (_, k) => {
      const x = 24 + k * 29;
      if (skip?.(x)) return null;
      const y = 30 + ((frame * 6 + k * 37) % 200);
      return <line key={k} x1={x} y1={y} x2={x - 5} y2={y + 16} />;
    })}
  </g>
);

const Scene: React.FC<{ id: string; face: Face; a: number; c: string; frame: number }> = ({ id, face, a, c, frame }) => {
  const label = (text: string, color = c) => <T x={SW / 2} y={40} text={text} size={28} color={color} op={clamp01((a - 0.15) / 0.2)} />;
  switch (`${id}-${face}`) {
    // ---- über · 可分:木板伸出墙沿 ----
    case 'ueber-sep': {
      const tip = lerp(290, 370, a);
      return (
        <g>
          <Ground />
          <rect x={70} y={150} width={220} height={GY - 150} fill="#3A4A5C" />
          <rect x={70} y={132} width={tip - 70} height={18} rx={3} fill={COLORS.stem} opacity={0.85} />
          <rect x={290} y={132} width={tip - 290} height={18} rx={3} fill={c} />
          <line x1={290} y1={120} x2={290} y2={GY} stroke={COLORS.ink} strokeWidth={2} strokeDasharray="5 5" />
          {a > 0.3 && (
            <g opacity={clamp01((a - 0.3) / 0.2)}>
              <line x1={290} y1={112} x2={tip} y2={112} stroke={c} strokeWidth={3} />
              <line x1={tip} y1={104} x2={tip} y2={120} stroke={c} strokeWidth={3} />
            </g>
          )}
          {label('突出来')}
        </g>
      );
    }
    // ---- über · 不可分:小人穿过风暴,挺过去 ----
    case 'ueber-insep': {
      const px = lerp(50, 380, a);
      const inside = px > 150 && px < 290;
      const passed = px >= 300;
      return (
        <g>
          <Ground />
          <rect x={150} y={60} width={140} height={GY - 60} rx={8} fill="#3A4A5C" opacity={0.7} />
          <T x={220} y={86} text="难关" size={20} weight={600} color={COLORS.inkDim} />
          <g opacity={0.8}>
            {[0, 1, 2, 3, 4].map((k) => {
              const y = 100 + ((frame * 5 + k * 31) % 140);
              return <line key={k} x1={160 + k * 28} y1={y} x2={150 + k * 28} y2={y + 18} stroke={RAIN} strokeWidth={2.5} />;
            })}
          </g>
          <Person x={px} y={GY} s={0.8} color={inside ? COLORS.inkDim : c} />
          {passed && <T x={px + 36} y={GY - 100} text="✓" size={36} color={c} op={clamp01((px - 300) / 30)} />}
          {label('挺过去')}
        </g>
      );
    }
    // ---- unter · 可分:下雨,站到屋檐下 ----
    case 'unter-sep': {
      const px = lerp(80, 300, a);
      return (
        <g>
          <Ground />
          <Rain frame={frame} op={0.8} skip={(x) => x > 225 && x < 385} />
          <polygon points={`220,120 390,120 370,100 240,100`} fill={c} opacity={0.8} />
          <line x1={236} y1={120} x2={236} y2={GY} stroke={COLORS.inkDim} strokeWidth={4} />
          <line x1={374} y1={120} x2={374} y2={GY} stroke={COLORS.inkDim} strokeWidth={4} />
          <Person x={px} y={GY} s={0.8} color={c} />
          {label('避一避')}
        </g>
      );
    }
    // ---- unter · 不可分:组织图,上级连到下属 ----
    case 'unter-insep': {
      const lineP = seg(a, 0.1, 0.6);
      return (
        <g>
          <rect x={160} y={64} width={110} height={52} rx={8} fill={`${c}22`} stroke={c} strokeWidth={3} />
          <T x={215} y={98} text="上级" size={22} color={COLORS.ink} />
          <line x1={215} y1={116} x2={215} y2={lerp(116, 140, lineP)} stroke={c} strokeWidth={3} />
          {[110, 215, 320].map((x) => (
            <g key={x} opacity={lineP}>
              <line x1={215} y1={140} x2={x} y2={140} stroke={c} strokeWidth={3} />
              <line x1={x} y1={140} x2={x} y2={150} stroke={c} strokeWidth={3} />
              <Person x={x} y={GY} s={0.72} color={x === 215 ? c : COLORS.inkDim} />
            </g>
          ))}
          {label('隶属于')}
        </g>
      );
    }
    // ---- um · 可分:花倒下(口语:死掉) ----
    case 'um-sep': {
      const rot = lerp(0, 78, seg(a, 0.1, 0.7));
      const col = a > 0.5 ? COLORS.inkDim : COLORS.prefix.um;
      return (
        <g>
          <Ground />
          <rect x={185} y={GY - 34} width={60} height={34} rx={4} fill="#3A4A5C" />
          <g transform={`translate(215,${GY - 34}) rotate(${rot})`}>
            <line x1={0} y1={0} x2={0} y2={-110} stroke={col} strokeWidth={5} />
            <ellipse cx={14} cy={-60} rx={14} ry={7} fill={col} />
            <circle cx={0} cy={-122} r={16} fill={col} />
          </g>
          {label('死掉(口语)', COLORS.ge)}
          <T x={SW / 2} y={72} text="少用" size={18} weight={500} color={COLORS.ge} op={clamp01((a - 0.3) / 0.2)} />
        </g>
      );
    }
    // ---- um · 不可分:一圈人围住中间 ----
    case 'um-insep': {
      const n = 6;
      return (
        <g>
          <ellipse cx={215} cy={GY - 50} rx={150} ry={44} fill="none" stroke={c} strokeWidth={2} strokeDasharray="7 6" opacity={seg(a, 0.6, 0.9)} />
          <circle cx={215} cy={GY - 50} r={12} fill={COLORS.stem} />
          {Array.from({ length: n }, (_, k) => {
            // 均匀排在椭圆上,按 y 从远到近绘制
            const ang = -Math.PI / 2 + ((k + 0.5) / n) * Math.PI * 2; // 错开半格,正前方不挡中心点
            return { k, x: 215 + Math.cos(ang) * 150, y: GY - 50 + Math.sin(ang) * 44 };
          })
            .sort((p, q) => p.y - q.y)
            .map(({ k, x, y }) => (
              <Person key={k} x={x} y={y} s={0.5} color={c} op={seg(a, k * 0.07, k * 0.07 + 0.15)} />
            ))}
          {label('围住')}
        </g>
      );
    }
  }
  return null;
};

// 词形:可分 → 前缀大写(重音),不可分 → 词干大写(重音)
const Word: React.FC<{ prefix: string; face: Face; color: string; size: number; x: number; y: number; anchor?: 'start' | 'middle' }> = ({
  prefix, face, color, size, x, y, anchor = 'start',
}) => (
  <text x={x} y={y} fontSize={size} fontWeight={700} textAnchor={anchor} fill={COLORS.ink}>
    {face === 'sep' ? (
      <>
        <tspan fill={color} fontWeight={900}>{prefix.toUpperCase()}</tspan>stehen
      </>
    ) : (
      <>
        {prefix}<tspan fill={color} fontWeight={900}>STEH</tspan>en
      </>
    )}
  </text>
);

const Card: React.FC<{ item: DualItem; i: number; frame: number }> = ({ item, i, frame }) => {
  const x0 = X0 + i * (CARD_W + GAP);
  const sS = S6.start[item.narr.sep.id];
  const sE = S6.end[item.narr.sep.id];
  const iS = S6.start[item.narr.insep.id];
  const iE = S6.end[item.narr.insep.id];
  const nS = S6.start[item.narr.noun.id];
  const c = item.color;

  const introP = seg(frame, 24 + i * 14, 44 + i * 14);
  const op = introP * (frame >= sS ? 1 : 0.45);
  const frontA = seg(frame, sS + 6, sE);
  const fl = seg(frame, iS, iS + 16);
  const backA = seg(frame, iS + 16, iE);
  const face: Face = fl < 0.5 ? 'sep' : 'insep';
  const sx = Math.max(0.02, Math.abs(Math.cos(fl * Math.PI)));
  const faceColor = face === 'sep' ? c : GOLD;
  const a = face === 'sep' ? frontA : backA;
  const sepRow = seg(frame, sS + 20, sS + 36);
  const inRow = seg(frame, iS + 20, iS + 36);
  const nounP = seg(frame, nS, nS + 14);
  const active = frame >= sS && frame < nS + 60;
  const cx = CARD_W / 2;
  const meaning = face === 'sep' ? item.sep : item.insep;

  const row = (y: number, f: Face, color: string, m: { meaningZh: string; rare?: boolean }, rowOp: number) => (
    <g opacity={rowOp}>
      <rect x={16} y={y} width={70} height={30} rx={15} fill="none" stroke={color} strokeWidth={2} />
      <T x={51} y={y + 21} text={f === 'sep' ? '可分' : '不可分'} size={f === 'sep' ? 17 : 15} color={color} />
      <Word prefix={item.prefix} face={f} color={color} size={22} x={98} y={y + 23} />
      <T x={CARD_W - 16} y={y + 23} text={m.meaningZh} size={21} weight={600} color={m.rare ? COLORS.ge : COLORS.ink} anchor="end" />
    </g>
  );

  return (
    <g transform={`translate(${x0},${CARD_Y})`} opacity={op}>
      <rect width={CARD_W} height={CARD_H} rx={14} fill={COLORS.bgDeep} stroke={active ? faceColor : c} strokeWidth={active ? 4 : 3} />
      <rect width={CARD_W} height={52} rx={14} fill={c} fillOpacity={0.28} />
      <T x={20} y={38} text={`${item.prefix}-`} size={32} color={c} anchor="start" />
      <T x={CARD_W - 20} y={36} text={face === 'sep' ? '可分' : '不可分'} size={24} color={faceColor} anchor="end" />

      {/* 翻面区:场景 + 词形 + 分词一起沿竖轴翻转 */}
      <g transform={`translate(${cx},0) scale(${sx},1) translate(${-cx},0)`}>
        <g transform="translate(15,64)">
          <rect width={SW} height={SH} rx={12} fill={COLORS.bg} stroke={faceColor} strokeWidth={3} />
          <Scene id={item.id} face={face} a={a} c={faceColor} frame={frame} />
        </g>
        <Word prefix={item.prefix} face={face} color={faceColor} size={34} x={cx} y={388} anchor="middle" />
        <text x={cx} y={416} fontSize={18} fontWeight={500} textAnchor="middle" fill={COLORS.inkDim}>
          {face === 'sep' ? '重音在前缀' : '重音在词干'} · 分词 <tspan fill={face === 'sep' ? COLORS.ge : COLORS.ink} fontWeight={700}>{meaning.participle}</tspan>
        </text>
      </g>

      {row(434, 'sep', c, item.sep, sepRow)}
      {row(474, 'insep', GOLD, item.insep, inRow)}

      {/* 名词槽 */}
      <g opacity={nounP}>
        <line x1={16} y1={522} x2={CARD_W - 16} y2={522} stroke={COLORS.inkDim} strokeOpacity={0.4} />
        {item.noun && (
          <g>
            <rect x={0} y={536} width={8} height={56} fill={ARTICLE_COLOR[item.noun.article]} />
            <text x={22} y={564} fontSize={28} fontWeight={800} fill={COLORS.ink}>
              <tspan fill={ARTICLE_COLOR[item.noun.article]}>{item.noun.article} </tspan>{item.noun.text}
            </text>
            <T x={22} y={588} text={item.noun.glossZh} size={17} weight={500} color={COLORS.inkDim} anchor="start" />
            {item.noun.drift && <T x={CARD_W - 16} y={588} text={item.noun.drift} size={16} weight={500} color={COLORS.ge} anchor="end" />}
          </g>
        )}
      </g>
    </g>
  );
};

export const DualPipeStage: React.FC = () => {
  const frame = useCurrentFrame();
  const introP = seg(frame, 0, 20);
  const outAt = S6.start['s6.outro'];
  const outro = seg(frame, outAt, outAt + 18);
  return (
    <g>
      <text x={40} y={64} fontSize={34} fontWeight={800} fill={COLORS.ink} opacity={introP}>
        E06 · <tspan fill={COLORS.stem}>stehen</tspan> 造词厂 · C 区
      </text>
      <text x={40} y={96} fontSize={20} fill={COLORS.inkDim} opacity={introP}>
        {DUAL_ITEMS.length} 根双面管(两可前缀):同一个前缀,翻面换意思
      </text>
      {DUAL_ITEMS.map((it, i) => (
        <Card key={it.id} item={it} i={i} frame={frame} />
      ))}
      <g opacity={outro}>
        <rect x={500} y={746} width={600} height={56} rx={28} fill={COLORS.bgDeep} stroke={GOLD} strokeWidth={3} />
        <T x={800} y={785} text="重音是翻面的开关" size={30} color={GOLD} />
      </g>
    </g>
  );
};

