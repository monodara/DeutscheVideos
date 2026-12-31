import React from 'react';
import { useCurrentFrame } from 'remotion';
import { COLORS } from '../../theme';
import { ARTICLE_COLOR, DUAL_ITEMS, S6, type DualItem } from '../../data/setzen';
import { Person, T, clamp01, lerp } from './parts';

// ============ C 区 · 2 根双面管(über、durch) ============
// 局部坐标 1600×900。每张卡:先演可分(重音在前缀),沿竖轴翻面,再演不可分(重音在词干)。
// 节拍取自旁白:卡片在 sep 句开始时激活,翻面在 insep 句开头,-setzung 名词在 noun 句亮起并标出
// "来自哪一面"(对应读法行同时高亮),der -satz 名词在 satz 句以小字出现(不分面)。
// s6.outro 出现"重音是翻面的开关"。

type Face = 'sep' | 'insep';

const GOLD = COLORS.prefix.blackGold;
const WATER = '#6FA8DC';
const CARD_W = 560;
const CARD_H = 640;
const CARD_Y = 116;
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

const Ground: React.FC<{ x1?: number; x2?: number }> = ({ x1 = 16, x2 = SW - 16 }) => (
  <line x1={x1} y1={GY} x2={x2} y2={GY} stroke={COLORS.inkDim} strokeOpacity={0.5} strokeWidth={2} />
);

// 对话气泡:尾巴朝下指向说话人
const Bubble: React.FC<{ x: number; y: number; w: number; text: string; color: string; op: number }> = ({ x, y, w, text, color, op }) => (
  <g opacity={op}>
    <rect x={x - w / 2} y={y} width={w} height={48} rx={12} fill={`${color}22`} stroke={color} strokeWidth={2.5} />
    <polygon points={`${x - 10},${y + 48} ${x + 10},${y + 48} ${x},${y + 64}`} fill={color} />
    <T x={x} y={y + 33} text={text} size={22} color={COLORS.ink} />
  </g>
);

const Scene: React.FC<{ id: string; face: Face; a: number; c: string; frame: number }> = ({ id, face, a, c, frame }) => {
  const label = (text: string, color = c) => <T x={SW / 2} y={40} text={text} size={28} color={color} op={clamp01((a - 0.15) / 0.2)} />;
  switch (`${id}-${face}`) {
    // ---- über · 可分:小船载人从左岸划到右岸(摆渡) ----
    case 'ueber-sep': {
      const m = seg(a, 0.1, 0.85);
      const bx = lerp(150, 370, m);
      const bob = Math.sin(frame / 6) * 2;
      return (
        <g>
          <Ground x1={16} x2={110} />
          <Ground x1={410} x2={SW - 16} />
          <rect x={110} y={GY - 4} width={300} height={24} fill={WATER} fillOpacity={0.25} />
          {[0, 1, 2].map((k) => (
            <path key={k} d={`M ${130 + k * 95} ${GY + 6} q 12 -8 24 0 t 24 0`} fill="none" stroke={WATER} strokeWidth={2}
              transform={`translate(${(frame * 0.8 + k * 20) % 30 - 15},0)`} />
          ))}
          <g transform={`translate(${bx},${GY - 2 + bob})`}>
            <polygon points="-50,-14 50,-14 36,6 -36,6" fill={`${c}55`} stroke={c} strokeWidth={3} />
            <line x1={24} y1={-14} x2={52} y2={-70} stroke={COLORS.inkDim} strokeWidth={3} />
            <Person x={-6} y={-14} s={0.6} color={c} />
          </g>
          <path d="M 170 120 Q 260 84 350 120" fill="none" stroke={COLORS.ink} strokeWidth={3} opacity={seg(a, 0, 0.3)} />
          <polygon points="-10,-6 2,0 -10,6" fill={COLORS.ink} transform="translate(350,120) rotate(28)" opacity={seg(a, 0, 0.3)} />
          {label('摆渡')}
        </g>
      );
    }
    // ---- über · 不可分:一句德语变成中文(翻译) ----
    case 'ueber-insep': {
      const q1 = seg(a, 0.1, 0.35);
      const arr = seg(a, 0.35, 0.6);
      const q2 = seg(a, 0.6, 0.85);
      return (
        <g>
          <Ground />
          <Person x={120} y={GY} s={0.85} color={c} />
          <Person x={400} y={GY} s={0.85} color={COLORS.inkDim} />
          <Bubble x={120} y={80} w={150} text="Guten Tag!" color={c} op={q1} />
          <Bubble x={400} y={80} w={110} text="你好!" color={COLORS.stem} op={q2} />
          <g opacity={arr}>
            <line x1={205} y1={104} x2={lerp(205, 330, arr)} y2={104} stroke={COLORS.ink} strokeWidth={3} />
            <polygon points="-10,-6 2,0 -10,6" fill={COLORS.ink} transform={`translate(${lerp(205, 330, arr)},104)`} />
          </g>
          {label('翻译')}
        </g>
      );
    }
    // ---- durch · 可分:小人推着"计划"箱冲破一道墙,到达旗子(贯彻) ----
    case 'durch-sep': {
      const m = seg(a, 0.05, 0.9);
      const boxX = lerp(110, 380, m);
      const broken = boxX > 230;
      const fly = clamp01((boxX - 230) / 80);
      return (
        <g>
          <Ground />
          {[0, 1, 2, 3].map((k) => {
            const dx = broken ? fly * (30 + k * 12) : 0;
            const dy = broken ? -fly * (20 - k * 8) + fly * fly * 40 : 0;
            return (
              <rect key={k} x={262 + dx} y={GY - 30 * (k + 1) + dy} width={26} height={28} rx={3}
                fill={`${COLORS.inkDim}55`} stroke={COLORS.inkDim} strokeWidth={2}
                transform={broken ? `rotate(${fly * (k % 2 ? 25 : -20)},${275 + dx},${GY - 30 * k - 15 + dy})` : undefined} />
            );
          })}
          <line x1={470} y1={GY} x2={470} y2={GY - 120} stroke={COLORS.ink} strokeWidth={3} />
          <polygon points={`470,${GY - 120} 506,${GY - 106} 470,${GY - 92}`} fill={c} />
          <rect x={boxX - 30} y={GY - 54} width={60} height={54} rx={6} fill={`${c}33`} stroke={c} strokeWidth={3} />
          <T x={boxX} y={GY - 20} text="计划" size={18} color={COLORS.ink} />
          <Person x={boxX - 62} y={GY} s={0.75} color={c} arm="side" />
          {label('贯彻')}
        </g>
      );
    }
    // ---- durch · 不可分:一整块石头里渐渐混满金色颗粒(掺杂) ----
    case 'durch-insep': {
      const n = 26;
      return (
        <g>
          <rect x={110} y={80} width={300} height={160} rx={18} fill={`${COLORS.inkDim}33`} stroke={COLORS.inkDim} strokeWidth={3} />
          {Array.from({ length: n }, (_, k) => {
            const x = 130 + ((k * 73) % 260);
            const y = 98 + ((k * 47) % 124);
            return <circle key={k} cx={x} cy={y} r={6 + (k % 3) * 2} fill={c} opacity={seg(a, 0.08 + (k / n) * 0.6, 0.16 + (k / n) * 0.6)} />;
          })}
          {label('掺杂')}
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
        <tspan fill={color} fontWeight={900}>{prefix.toUpperCase()}</tspan>setzen
      </>
    ) : (
      <>
        {prefix}<tspan fill={color} fontWeight={900}>SETZ</tspan>en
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
  const zS = S6.start[item.narr.satz.id];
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
  const satzP = seg(frame, zS, zS + 14);
  const active = frame >= sS && frame < S6.end[item.narr.satz.id] + 14;
  const cx = CARD_W / 2;
  const reading = face === 'sep' ? dual.sep : dual.insep;
  const side = dual.setzungSide;
  const sideColor = side === 'sep' ? c : GOLD;
  const noun = item.setzung!;
  const satz = item.satz;

  const row = (y: number, f: Face, color: string, meaningZh: string, rowOp: number) => {
    const mark = nounP > 0 && side === f;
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

      {/* -setzung 名词槽:标出来自哪一面 */}
      <g opacity={nounP}>
        <line x1={20} y1={526} x2={CARD_W - 20} y2={526} stroke={COLORS.inkDim} strokeOpacity={0.4} />
        <rect x={0} y={540} width={8} height={56} fill={ARTICLE_COLOR[noun.article]} />
        <text x={22} y={568} fontSize={28} fontWeight={800} fill={COLORS.ink}>
          <tspan fill={ARTICLE_COLOR[noun.article]}>{noun.article} </tspan>{noun.text}
        </text>
        <T x={22} y={592} text={noun.glossZh} size={17} weight={500} color={COLORS.inkDim} anchor="start" />
        <g>
          <rect x={CARD_W - 190} y={546} width={170} height={36} rx={18} fill="none" stroke={sideColor} strokeWidth={2} />
          <T x={CARD_W - 105} y={570} text={`来自${side === 'sep' ? '可分' : '不可分'}面`} size={18} color={sideColor} />
        </g>
      </g>

      {/* der -satz 名词:小字,不分面 */}
      {satz && (
        <g opacity={satzP}>
          <rect x={0} y={606} width={6} height={24} fill={ARTICLE_COLOR[satz.article]} opacity={0.8} />
          <text x={22} y={625} fontSize={20} fontWeight={700} fill={COLORS.inkDim}>
            <tspan fill={ARTICLE_COLOR[satz.article]}>{satz.article} </tspan>{satz.text}
            <tspan fontSize={16} fontWeight={500}>{`  ${satz.glossZh}`}</tspan>
          </text>
          {satz.rare && (
            <g>
              <rect x={CARD_W - 72} y={607} width={52} height={24} rx={12} fill="none" stroke={COLORS.inkDim} strokeDasharray="3 3" />
              <T x={CARD_W - 46} y={624} text="少用" size={14} weight={600} color={COLORS.inkDim} />
            </g>
          )}
        </g>
      )}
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
        E09 · <tspan fill={COLORS.stem}>setzen</tspan> 造词厂 · C 区
      </text>
      <text x={40} y={96} fontSize={20} fill={COLORS.inkDim} opacity={introP}>
        {DUAL_ITEMS.length} 根双面管(两可前缀):同一个前缀,翻面换意思
      </text>
      {DUAL_ITEMS.map((it, i) => (
        <Card key={it.id} item={it} i={i} frame={frame} />
      ))}
      <g opacity={outro}>
        <rect x={520} y={766} width={560} height={48} rx={24} fill={COLORS.bgDeep} stroke={GOLD} strokeWidth={3} />
        <T x={800} y={799} text="重音是翻面的开关" size={28} color={GOLD} />
      </g>
    </g>
  );
};
