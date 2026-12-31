import React from 'react';
import { useCurrentFrame } from 'remotion';
import { COLORS } from '../../theme';
import { ARTICLE_COLOR, S1, S1_DEMO } from '../../data/setzen';
import { Arrow, T, clamp01, lerp } from './parts';

// ============ S1 造词机 · 名词机第一次分叉 ============
// 词干 setzen 进入机器 1,前缀 um- 从顶部落入 → 吐出 umsetzen;
// 动词进入名词机(两个出口):s1.satz 时"e → a"章从顶部落入上口 → der Umsatz;
// s1.setzung 时 -ung 从底部推入下口 → die Umsetzung;两句 .mean 各弹出一个意思,
// s1.theme 时两个意思之间出现 ≠,顶部出现四集对比条。局部坐标 1600×900。

const smooth = (x: number): number => {
  const t = clamp01(x);
  return t * t * (3 - 2 * t);
};
const seg = (v: number, a: number, b: number): number => smooth((v - a) / (b - a));

const CY = 400; // 流水线中心线
const M1 = { x: 150, y: 290, w: 220, h: 220 };
const M2 = { x: 745, y: 250, w: 180, h: 300 };
const UP = 330; // 上出口
const DN = 470; // 下出口
const CARD_X = 1010;
const CARD_W = 300;
const PILL_X = 1340;

const Chip: React.FC<{ cx: number; cy: number; w: number; text: string; color: string; op?: number; size?: number }> = ({
  cx, cy, w, text, color, op = 1, size = 30,
}) => (
  <g opacity={op}>
    <rect x={cx - w / 2} y={cy - 26} width={w} height={52} rx={12} fill={`${color}26`} stroke={color} strokeWidth={3} />
    <T x={cx} y={cy + size * 0.35} text={text} size={size} color={color} />
  </g>
);

export const MachineStage: React.FC = () => {
  const frame = useCurrentFrame();
  const at = (id: string) => S1.start[id];
  const demo = S1_DEMO;
  const pc = demo.color;
  const satz = demo.satz!;
  const setzung = demo.setzung!;
  const st = at('s1.stem');
  const p = at('s1.prefix');
  const v = at('s1.verb');
  const sp = at('s1.split');
  const a = at('s1.satz');
  const b = at('s1.setzung');
  const th = at('s1.theme');

  const m1op = seg(frame, 0, 20);
  const m2op = seg(frame, sp - 12, sp + 8);

  // 词干:左侧出现 → 滑进机器 1
  const stemOp = seg(frame, st, st + 14);
  const stemX = lerp(70, M1.x + M1.w / 2, seg(frame, st + 10, st + 40));

  // 前缀:从顶部落入机器 1
  const preY = lerp(130, M1.y + 60, seg(frame, p + 8, p + 40));
  const preOp = frame < p + 40 ? seg(frame, p, p + 12) : 1 - seg(frame, p + 40, p + 52);
  const flash1 = frame >= p + 40 && frame < p + 65 ? 1 - seg(frame, p + 40, p + 65) : 0;
  const verbP = seg(frame, v, v + 28);

  // 上口:e → a 章从顶部落下
  const ablY = lerp(140, M2.y + 50, seg(frame, a + 8, a + 40));
  const ablOp = frame < a + 40 ? seg(frame, a, a + 12) : 1 - seg(frame, a + 40, a + 52);
  const flashUp = frame >= a + 40 && frame < a + 65 ? 1 - seg(frame, a + 40, a + 65) : 0;
  const satzP = seg(frame, a + 44, a + 68);

  // 下口:-ung 从底部推上来
  const ungY = lerp(760, M2.y + M2.h - 50, seg(frame, b + 8, b + 40));
  const ungOp = frame < b + 40 ? seg(frame, b, b + 12) : 1 - seg(frame, b + 40, b + 52);
  const flashDn = frame >= b + 40 && frame < b + 65 ? 1 - seg(frame, b + 40, b + 65) : 0;
  const setzungP = seg(frame, b + 44, b + 68);

  const meanA = seg(frame, at('s1.satz.mean'), at('s1.satz.mean') + 14);
  const meanB = seg(frame, at('s1.setzung.mean'), at('s1.setzung.mean') + 14);
  const neq = seg(frame, th, th + 16);

  const derC = ARTICLE_COLOR.der;
  const dieC = ARTICLE_COLOR.die;
  const pre = demo.verb.slice(0, demo.prefix.length); // 'um'
  const stemPart = demo.verb.slice(demo.prefix.length); // 'setzen'
  const satzHead = satz.text.slice(0, -4); // 'Um'
  const setzungHead = setzung.text.slice(0, -3); // 'Umsetz'

  return (
    <g>
      <text x={40} y={64} fontSize={34} fontWeight={800} fill={COLORS.ink} opacity={seg(frame, 0, 15)}>
        E09 · <tspan fill={COLORS.stem}>setzen</tspan> 造词厂 · 造词机
      </text>

      {/* 机器 1 */}
      <g opacity={m1op}>
        <rect x={M1.x} y={M1.y} width={M1.w} height={M1.h} rx={18} fill={COLORS.bgDeep}
          stroke={flash1 > 0 ? pc : COLORS.stem} strokeWidth={3 + 4 * flash1} />
        <T x={M1.x + M1.w / 2} y={M1.y + M1.h + 40} text="造词机" size={24} color={COLORS.inkDim} />
        <rect x={M1.x + M1.w / 2 - 50} y={M1.y - 8} width={100} height={16} rx={4} fill={COLORS.bg} stroke={COLORS.inkDim} strokeDasharray="5 4" />
      </g>
      <Chip cx={stemX} cy={CY} w={150} text="setzen" color={COLORS.stem} op={stemOp} />
      {preOp > 0 && <Chip cx={M1.x + M1.w / 2} cy={preY} w={90} text={`${demo.prefix}-`} color={pc} op={preOp} />}

      {/* 机器 1 → 动词 */}
      <Arrow x1={370} y1={CY} x2={420} y2={CY} p={seg(frame, v - 12, v + 4)} color={COLORS.ink} w={4} />
      <g opacity={verbP} transform={`translate(${(1 - verbP) * -24},0)`}>
        <rect x={430} y={CY - 38} width={220} height={76} rx={12} fill={COLORS.bgDeep} stroke={pc} strokeWidth={3} />
        <text x={540} y={CY + 11} fontSize={32} fontWeight={800} textAnchor="middle">
          <tspan fill={pc}>{pre}</tspan><tspan fill={COLORS.stem}>{stemPart}</tspan>
        </text>
        <T x={540} y={CY + 76} text="实施 · 挪位" size={26} color={COLORS.inkDim} />
      </g>

      {/* 动词 → 名词机 */}
      <Arrow x1={655} y1={CY} x2={738} y2={CY} p={seg(frame, sp - 4, sp + 14)} color={COLORS.ink} w={4} />
      <g opacity={m2op}>
        <rect x={M2.x} y={M2.y} width={M2.w} height={M2.h} rx={16} fill={COLORS.bgDeep} stroke={COLORS.ink} strokeWidth={3} />
        <T x={M2.x + M2.w / 2} y={M2.y + M2.h + 40} text="名词机" size={24} color={COLORS.inkDim} />
        {/* 上下两个口 */}
        <rect x={M2.x + M2.w - 10} y={UP - 24} width={20} height={48} rx={5} fill={COLORS.bg}
          stroke={flashUp > 0 ? derC : COLORS.inkDim} strokeWidth={2 + 3 * flashUp} />
        <rect x={M2.x + M2.w - 10} y={DN - 24} width={20} height={48} rx={5} fill={COLORS.bg}
          stroke={flashDn > 0 ? dieC : COLORS.inkDim} strokeWidth={2 + 3 * flashDn} />
        <T x={M2.x + M2.w / 2} y={UP + 9} text="der" size={26} color={derC} />
        <T x={M2.x + M2.w / 2} y={DN + 9} text="die" size={26} color={dieC} />
        <line x1={M2.x + 20} y1={CY} x2={M2.x + M2.w - 20} y2={CY} stroke={COLORS.inkDim} strokeOpacity={0.4} strokeDasharray="6 5" />
      </g>
      {ablOp > 0 && <Chip cx={M2.x + M2.w / 2} cy={ablY} w={120} text="e → a" color={COLORS.ge} op={ablOp} size={28} />}
      {ungOp > 0 && <Chip cx={M2.x + M2.w / 2} cy={ungY} w={110} text="-ung" color={COLORS.suffix} op={ungOp} />}

      {/* 上口 → der Umsatz */}
      <Arrow x1={935} y1={UP} x2={1000} y2={UP} p={seg(frame, a + 36, a + 50)} color={derC} w={4} />
      <g opacity={satzP} transform={`translate(${(1 - satzP) * -24},0)`}>
        <rect x={CARD_X} y={UP - 38} width={CARD_W} height={76} rx={12} fill={COLORS.bgDeep} stroke={derC} strokeWidth={3} />
        <rect x={CARD_X} y={UP - 38} width={12} height={76} rx={4} fill={derC} />
        <text x={CARD_X + CARD_W / 2 + 6} y={UP + 12} fontSize={34} fontWeight={800} textAnchor="middle">
          <tspan fill={derC}>der </tspan>
          <tspan fill={COLORS.ink}>{satzHead}s</tspan><tspan fill={COLORS.ge}>a</tspan><tspan fill={COLORS.ink}>tz</tspan>
        </text>
      </g>

      {/* 下口 → die Umsetzung */}
      <Arrow x1={935} y1={DN} x2={1000} y2={DN} p={seg(frame, b + 36, b + 50)} color={dieC} w={4} />
      <g opacity={setzungP} transform={`translate(${(1 - setzungP) * -24},0)`}>
        <rect x={CARD_X} y={DN - 38} width={CARD_W} height={76} rx={12} fill={COLORS.bgDeep} stroke={dieC} strokeWidth={3} />
        <rect x={CARD_X} y={DN - 38} width={12} height={76} rx={4} fill={dieC} />
        <text x={CARD_X + CARD_W / 2 + 6} y={DN + 12} fontSize={32} fontWeight={800} textAnchor="middle">
          <tspan fill={dieC}>die </tspan>
          <tspan fill={COLORS.ink}>{setzungHead}</tspan><tspan fill={COLORS.suffix}>ung</tspan>
        </text>
      </g>

      {/* 两个意思 */}
      <g opacity={meanA} transform={`translate(0,${(1 - meanA) * 12})`}>
        <rect x={PILL_X} y={UP - 26} width={150} height={52} rx={26} fill={`${COLORS.ge}22`} stroke={COLORS.ge} strokeWidth={2} />
        <T x={PILL_X + 75} y={UP + 10} text={satz.glossZh} size={28} color={COLORS.ge} />
      </g>
      <g opacity={meanB} transform={`translate(0,${(1 - meanB) * 12})`}>
        <rect x={PILL_X} y={DN - 26} width={150} height={52} rx={26} fill={`${COLORS.ink}14`} stroke={COLORS.inkDim} strokeWidth={2} />
        <T x={PILL_X + 75} y={DN + 10} text={setzung.glossZh.split(' · ')[0]} size={28} color={COLORS.ink} />
      </g>
      <T x={PILL_X + 75} y={CY + 22} text="≠" size={60} color={COLORS.ink} op={neq} />

      {/* 四集对比:名词从哪儿来 */}
      <g opacity={neq}>
        <rect x={110} y={120} width={1380} height={76} rx={38} fill={COLORS.bgDeep} stroke={COLORS.inkDim} strokeWidth={2} />
        <text x={800} y={169} fontSize={27} fontWeight={800} textAnchor="middle" fill={COLORS.inkDim}>
          stehen <tspan fill={ARTICLE_COLOR.der}>der</tspan><tspan fill={COLORS.ink}> Stand</tspan>
          <tspan dx={12}>·</tspan><tspan dx={12}>geben </tspan>
          <tspan fill={dieC}>die</tspan><tspan fill={COLORS.ink}> Gabe</tspan>
          <tspan dx={12}>·</tspan><tspan dx={12}>stellen </tspan>
          <tspan fill={dieC}>die</tspan><tspan fill={COLORS.suffix}> -ung</tspan>
          <tspan dx={12}>·</tspan><tspan dx={12} fill={COLORS.stem}>setzen </tspan>
          <tspan fill={derC}>der</tspan><tspan fill={COLORS.ink}> -satz</tspan>
          <tspan fill={COLORS.inkDim}> + </tspan>
          <tspan fill={dieC}>die</tspan><tspan fill={COLORS.suffix}> -setzung</tspan>
        </text>
      </g>

      {/* 说明小字 */}
      <T x={M1.x + M1.w / 2} y={690} text="前缀:决定方向和意思" size={26} color={pc} op={seg(frame, p + 14, p + 30)} />
      <T x={M2.x + M2.w / 2} y={690} text="两个出口:der 和 die" size={26} color={COLORS.ink} op={seg(frame, sp + 10, sp + 26)} />
    </g>
  );
};
