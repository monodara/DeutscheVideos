import React from 'react';
import { useCurrentFrame } from 'remotion';
import { COLORS } from '../../theme';
import { ARTICLE_COLOR, DUAL_ITEMS, S6, type DualItem } from '../../data/stellen';
import { Person, T, clamp01, lerp } from './parts';

// ============ C 区 · 2 根双面管(um、unter) ============
// 局部坐标 1600×900。每张卡:先演可分(重音在前缀),沿竖轴翻面,再演不可分(重音在词干)。
// 节拍取自旁白:卡片在 sep 句开始时激活,翻面在 insep 句开头,名词在 noun 句亮起,
// 名词槽标出"来自哪一面",对应的读法行同时高亮。s6.outro 出现"重音是翻面的开关"。

type Face = 'sep' | 'insep';

const GOLD = COLORS.prefix.blackGold;
const RAIN = '#6FA8DC';
const CARD_W = 560;
const CARD_H = 606;
const CARD_Y = 126;
const GAP = 80;
const X0 = Math.round((1600 - (DUAL_ITEMS.length * CARD_W + (DUAL_ITEMS.length - 1) * GAP)) / 2);
// 场景框:卡片内 (20, 64),520×280,地面 y = GY
const SW = 520;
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
    {Array.from({ length: 17 }, (_, k) => {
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
    // ---- um · 可分:两个柜子互换位置(挪位置) ----
    case 'um-sep': {
      const m = seg(a, 0.1, 0.8);
      const arc = Math.sin(Math.PI * m) * 50;
      const xA = lerp(150, 370, m);
      const xB = lerp(370, 150, m);
      return (
        <g>
          <Ground />
          <rect x={xA - 45} y={GY - 110 - arc} width={90} height={110} rx={6} fill={`${COLORS.ge}44`} stroke={COLORS.ge} strokeWidth={3} />
          <rect x={xB - 35} y={GY - 70 + arc * 0.4} width={70} height={70} rx={6} fill={`${c}33`} stroke={c} strokeWidth={3} />
          <path d="M 180 110 Q 260 70 340 110" fill="none" stroke={COLORS.ink} strokeWidth={3} opacity={seg(a, 0, 0.3)} />
          <polygon points="-10,-6 2,0 -10,6" fill={COLORS.ink} transform="translate(340,110) rotate(28)" opacity={seg(a, 0, 0.3)} />
          {label('挪位置')}
        </g>
      );
    }
    // ---- um · 不可分:一圈人围住中间的房子(包围) ----
    case 'um-insep': {
      const n = 6;
      return (
        <g>
          <ellipse cx={260} cy={GY - 50} rx={200} ry={50} fill="none" stroke={c} strokeWidth={2} strokeDasharray="7 6" opacity={seg(a, 0.6, 0.9)} />
          <polygon points={`236,${GY - 52} 284,${GY - 52} 284,${GY - 84} 260,${GY - 104} 236,${GY - 84}`} fill={COLORS.stem} opacity={0.85} />
          {Array.from({ length: n }, (_, k) => {
            const ang = -Math.PI / 2 + ((k + 0.5) / n) * Math.PI * 2; // 错开半格,正前方不挡房子
            return { k, x: 260 + Math.cos(ang) * 200, y: GY - 50 + Math.sin(ang) * 50 };
          })
            .sort((p, q) => p.y - q.y)
            .map(({ k, x, y }) => (
              <Person key={k} x={x} y={y} s={0.5} color={c} op={seg(a, k * 0.06, k * 0.06 + 0.15)} />
            ))}
          {label('包围')}
        </g>
      );
    }
    // ---- unter · 可分:下雨,站到屋檐下(避雨) ----
    case 'unter-sep': {
      const px = lerp(90, 360, a);
      return (
        <g>
          <Ground />
          <Rain frame={frame} op={0.8} skip={(x) => x > 275 && x < 445} />
          <polygon points="270,120 450,120 430,100 290,100" fill={c} opacity={0.8} />
          <line x1={286} y1={120} x2={286} y2={GY} stroke={COLORS.inkDim} strokeWidth={4} />
          <line x1={434} y1={120} x2={434} y2={GY} stroke={COLORS.inkDim} strokeWidth={4} />
          <Person x={px} y={GY} s={0.8} color={c} />
          {label('避雨')}
        </g>
      );
    }
    // ---- unter · 不可分:指着别人说"是他干的!"(诬赖) ----
    case 'unter-insep': {
      const say = seg(a, 0.15, 0.5);
      const q = seg(a, 0.55, 0.85);
      return (
        <g>
          <Ground />
          <Person x={150} y={GY} s={0.9} color={c} arm="side" />
          <Person x={370} y={GY} s={0.9} color={COLORS.inkDim} />
          <g opacity={say}>
            <rect x={70} y={70} width={170} height={50} rx={12} fill={`${c}22`} stroke={c} strokeWidth={2.5} />
            <polygon points="130,120 150,120 145,138" fill={c} />
            <T x={155} y={104} text="是他干的!" size={22} color={c} />
          </g>
          <T x={420} y={GY - 100} text="?" size={44} color={COLORS.ink} op={q} />
          <T x={370} y={GY - 150} text="不是我" size={20} weight={600} color={COLORS.inkDim} op={q} />
          {label('诬赖')}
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
        <tspan fill={color} fontWeight={900}>{prefix.toUpperCase()}</tspan>stellen
      </>
    ) : (
      <>
        {prefix}<tspan fill={color} fontWeight={900}>STELL</tspan>en
      </>
    )}
  </text>
);

const Card: React.FC<{ item: DualItem; i: number; frame: number }> = ({ item, i, frame }) => {
  const dual = item.dual!;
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
  const reading = face === 'sep' ? dual.sep : dual.insep;
  const sideColor = dual.nounSide === 'sep' ? c : GOLD;
  const noun = item.noun!;

  const row = (y: number, f: Face, color: string, meaningZh: string, rowOp: number) => {
    const mark = nounP > 0 && dual.nounSide === f;
    return (
      <g opacity={rowOp}>
        {mark && <rect x={8} y={y - 4} width={CARD_W - 16} height={38} rx={10} fill={`${color}1F`} stroke={color} strokeWidth={2} opacity={nounP} />}
        <rect x={20} y={y} width={70} height={30} rx={15} fill="none" stroke={color} strokeWidth={2} />
        <T x={55} y={y + 21} text={f === 'sep' ? '可分' : '不可分'} size={f === 'sep' ? 17 : 15} color={color} />
        <Word prefix={item.prefix} face={f} color={color} size={22} x={102} y={y + 23} />
        <T x={CARD_W - 20} y={y + 23} text={meaningZh} size={21} weight={600} color={COLORS.ink} anchor="end" />
      </g>
    );
  };

  return (
    <g transform={`translate(${x0},${CARD_Y})`} opacity={op}>
      <rect width={CARD_W} height={CARD_H} rx={14} fill={COLORS.bgDeep} stroke={active ? faceColor : c} strokeWidth={active ? 4 : 3} />
      <rect width={CARD_W} height={52} rx={14} fill={c} fillOpacity={0.28} />
      <T x={20} y={38} text={`${item.prefix}-`} size={32} color={c} anchor="start" />
      <T x={CARD_W - 20} y={36} text={face === 'sep' ? '可分' : '不可分'} size={24} color={faceColor} anchor="end" />

      {/* 翻面区:场景 + 词形 + 分词一起沿竖轴翻转 */}
      <g transform={`translate(${cx},0) scale(${sx},1) translate(${-cx},0)`}>
        <g transform="translate(20,64)">
          <rect width={SW} height={SH} rx={12} fill={COLORS.bg} stroke={faceColor} strokeWidth={3} />
          <Scene id={item.id} face={face} a={a} c={faceColor} frame={frame} />
        </g>
        <Word prefix={item.prefix} face={face} color={faceColor} size={34} x={cx} y={388} anchor="middle" />
        <text x={cx} y={416} fontSize={18} fontWeight={500} textAnchor="middle" fill={COLORS.inkDim}>
          {face === 'sep' ? '重音在前缀' : '重音在词干'} · 分词 <tspan fill={face === 'sep' ? COLORS.ge : COLORS.ink} fontWeight={700}>{reading.participle}</tspan>
        </text>
      </g>

      {row(436, 'sep', c, dual.sep.meaningZh, sepRow)}
      {row(478, 'insep', GOLD, dual.insep.meaningZh, inRow)}

      {/* 名词槽:标出名词来自哪一面 */}
      <g opacity={nounP}>
        <line x1={20} y1={526} x2={CARD_W - 20} y2={526} stroke={COLORS.inkDim} strokeOpacity={0.4} />
        <rect x={0} y={540} width={8} height={56} fill={ARTICLE_COLOR[noun.article]} />
        <text x={22} y={568} fontSize={28} fontWeight={800} fill={COLORS.ink}>
          <tspan fill={ARTICLE_COLOR[noun.article]}>{noun.article} </tspan>{noun.text}
        </text>
        <T x={22} y={592} text={noun.glossZh} size={17} weight={500} color={COLORS.inkDim} anchor="start" />
        <g>
          <rect x={CARD_W - 190} y={546} width={170} height={36} rx={18} fill="none" stroke={sideColor} strokeWidth={2} />
          <T x={CARD_W - 105} y={570} text={`来自${dual.nounSide === 'sep' ? '可分' : '不可分'}面`} size={18} color={sideColor} />
        </g>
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
        E08 · <tspan fill={COLORS.stem}>stellen</tspan> 造词厂 · C 区
      </text>
      <text x={40} y={96} fontSize={20} fill={COLORS.inkDim} opacity={introP}>
        {DUAL_ITEMS.length} 根双面管(两可前缀):同一个前缀,翻面换意思
      </text>
      {DUAL_ITEMS.map((it, i) => (
        <Card key={it.id} item={it} i={i} frame={frame} />
      ))}
      <g opacity={outro}>
        <rect x={500} y={750} width={600} height={56} rx={28} fill={COLORS.bgDeep} stroke={GOLD} strokeWidth={3} />
        <T x={800} y={789} text="重音是翻面的开关" size={30} color={GOLD} />
      </g>
    </g>
  );
};
