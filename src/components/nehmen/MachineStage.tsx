import React from 'react';
import { useCurrentFrame } from 'remotion';
import { COLORS } from '../../theme';
import { ARTICLE_COLOR, S1, S1_DEMO, S1_SENSES } from '../../data/nehmen';
import { Arrow, T, clamp01, lerp } from './parts';

// ============ S1 造词机 ============
// 词干 nehmen 进入机器 1,前缀 auf- 从顶部落入 → 吐出 aufnehmen;
// 再进入名词机,"e → a" 芯片落入(变音)→ 吐出 die Aufnahme(nahm 的 a 高亮);s1.senses 时三个意思逐个弹出;
// s1.theme 时顶部出现五集对比:der Stand / die Gabe / die -ung / der -satz · die -setzung / die -nahme。
// 节拍全部取自旁白开始帧(S1.start),局部坐标 1600×900。改编自 stellen 的同名组件。

const smooth = (x: number): number => {
  const t = clamp01(x);
  return t * t * (3 - 2 * t);
};
const seg = (v: number, a: number, b: number): number => smooth((v - a) / (b - a));

const CY = 440; // 流水线中心线
const M1 = { x: 280, y: 320, w: 240, h: 240 };
const M2 = { x: 920, y: 360, w: 170, h: 160 };
const ABL = '#E879F9'; // 变音高亮(避开 auf 的黄色)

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
  const demo = S1_DEMO;
  const noun = demo.noun!;
  const pc = demo.color;
  const st = S1.start['s1.stem'];
  const p = S1.start['s1.prefix'];
  const v = S1.start['s1.verb'];
  const n = S1.start['s1.noun'];
  const r = S1.start['s1.result'];
  const se = S1.start['s1.senses'];
  const seEnd = S1.end['s1.senses'];
  const th = S1.start['s1.theme'];

  const m1op = seg(frame, 0, 20);
  const m2op = seg(frame, n - 12, n + 8);

  const stemOp = seg(frame, st, st + 14);
  const stemX = lerp(110, M1.x + M1.w / 2, seg(frame, st + 10, st + 40));

  const preY = lerp(150, M1.y + 60, seg(frame, p + 8, p + 40));
  const preOp = frame < p + 40 ? seg(frame, p, p + 12) : 1 - seg(frame, p + 40, p + 52);
  const flash1 = frame >= p + 40 && frame < p + 65 ? 1 - seg(frame, p + 40, p + 65) : 0;

  const verbP = seg(frame, v, v + 28);

  // 变音芯片 e → a:从顶部落入名词机
  const ablY = lerp(170, M2.y + 40, seg(frame, n + 12, n + 46));
  const ablOp = frame < n + 46 ? seg(frame, n + 4, n + 16) : 1 - seg(frame, n + 46, n + 58);
  const flash2 = frame >= n + 46 && frame < n + 71 ? 1 - seg(frame, n + 46, n + 71) : 0;

  const nounP = seg(frame, r, r + 25);
  const nc = ARTICLE_COLOR[noun.article];
  const prefixPart = demo.verb.slice(0, demo.prefix.length);
  const stemPart = demo.verb.slice(demo.prefix.length);
  // die Auf | n a hm | e:变音的 a 高亮
  const rest = noun.text.slice(demo.prefix.length); // 'nahme'
  const senseStep = (seEnd - se) / (S1_SENSES.length + 1.5);

  return (
    <g>
      <text x={40} y={64} fontSize={34} fontWeight={800} fill={COLORS.ink} opacity={seg(frame, 0, 15)}>
        E10 · <tspan fill={COLORS.stem}>nehmen</tspan> 造词厂 · 造词机
      </text>

      {/* 机器 1 */}
      <g opacity={m1op}>
        <rect x={M1.x} y={M1.y} width={M1.w} height={M1.h} rx={18} fill={COLORS.bgDeep}
          stroke={flash1 > 0 ? pc : COLORS.stem} strokeWidth={3 + 4 * flash1} />
        <T x={M1.x + M1.w / 2} y={M1.y + M1.h + 40} text="造词机" size={24} color={COLORS.inkDim} />
        <rect x={M1.x + M1.w / 2 - 50} y={M1.y - 8} width={100} height={16} rx={4} fill={COLORS.bg} stroke={COLORS.inkDim} strokeDasharray="5 4" />
      </g>

      <Chip cx={stemX} cy={CY} w={170} text="nehmen" color={COLORS.stem} op={stemOp} />
      {preOp > 0 && <Chip cx={M1.x + M1.w / 2} cy={preY} w={100} text={`${demo.prefix}-`} color={pc} op={preOp} />}

      {/* 机器 1 → 动词 */}
      <Arrow x1={520} y1={CY} x2={580} y2={CY} p={seg(frame, v - 12, v + 4)} color={COLORS.ink} w={4} />
      <g opacity={verbP} transform={`translate(${(1 - verbP) * -24},0)`}>
        <rect x={590} y={CY - 38} width={240} height={76} rx={12} fill={COLORS.bgDeep} stroke={pc} strokeWidth={3} />
        <text x={710} y={CY + 11} fontSize={34} fontWeight={800} textAnchor="middle">
          <tspan fill={pc}>{prefixPart}</tspan><tspan fill={COLORS.stem}>{stemPart}</tspan>
        </text>
        <T x={710} y={CY + 76} text={demo.meaningZh.split(' · ').slice(0, 2).join(' · ')} size={26} color={COLORS.inkDim} />
      </g>

      {/* 动词 → 名词机 */}
      <Arrow x1={835} y1={CY} x2={915} y2={CY} p={seg(frame, n - 4, n + 14)} color={COLORS.ink} w={4} />
      <g opacity={m2op}>
        <rect x={M2.x} y={M2.y} width={M2.w} height={M2.h} rx={16} fill={COLORS.bgDeep}
          stroke={flash2 > 0 ? ABL : COLORS.ink} strokeWidth={3 + 4 * flash2} />
        <T x={M2.x + M2.w / 2} y={M2.y + M2.h + 40} text="名词机" size={24} color={COLORS.inkDim} />
        <rect x={M2.x + M2.w / 2 - 40} y={M2.y - 8} width={80} height={16} rx={4} fill={COLORS.bg} stroke={COLORS.inkDim} strokeDasharray="5 4" />
      </g>
      {ablOp > 0 && <Chip cx={M2.x + M2.w / 2} cy={ablY} w={130} text="e → a" color={ABL} op={ablOp} />}

      {/* 名词机 → 名词 */}
      <Arrow x1={1095} y1={CY} x2={1155} y2={CY} p={seg(frame, r - 12, r + 4)} color={COLORS.ink} w={4} />
      <g opacity={nounP} transform={`translate(${(1 - nounP) * -24},0)`}>
        <rect x={1165} y={CY - 38} width={380} height={76} rx={12} fill={COLORS.bgDeep} stroke={nc} strokeWidth={3} />
        <rect x={1165} y={CY - 38} width={12} height={76} rx={4} fill={nc} />
        <text x={1360} y={CY + 11} fontSize={34} fontWeight={800} textAnchor="middle">
          <tspan fill={nc}>{noun.article} </tspan>
          <tspan fill={pc}>{noun.text.slice(0, demo.prefix.length)}</tspan>
          <tspan fill={COLORS.ink}>{rest.slice(0, 1)}</tspan>
          <tspan fill={ABL}>{rest.slice(1, 2)}</tspan>
          <tspan fill={COLORS.ink}>{rest.slice(2)}</tspan>
        </text>
      </g>

      {/* 三个意思 */}
      {S1_SENSES.map((s, k) => {
        const t0 = se + senseStep * (k + 1);
        const op = seg(frame, t0, t0 + 12);
        return (
          <g key={s} opacity={op} transform={`translate(0,${(1 - op) * 12})`}>
            <rect x={1185 + k * 120} y={CY + 64} width={104} height={48} rx={24} fill={`${COLORS.ge}22`} stroke={COLORS.ge} strokeWidth={2} />
            <T x={1237 + k * 120} y={CY + 97} text={s} size={26} color={COLORS.ge} />
          </g>
        );
      })}

      {/* 五集对比:名词从哪儿来 */}
      <g opacity={seg(frame, th, th + 18)}>
        <rect x={120} y={130} width={1360} height={84} rx={42} fill={COLORS.bgDeep} stroke={COLORS.inkDim} strokeWidth={2} />
        <text x={800} y={182} fontSize={23} fontWeight={800} textAnchor="middle" fill={COLORS.inkDim}>
          stehen <tspan fill={ARTICLE_COLOR.der}>der</tspan><tspan fill={COLORS.ink}> Stand</tspan>
          <tspan dx={12}>·</tspan><tspan dx={12}>geben </tspan>
          <tspan fill={ARTICLE_COLOR.die}>die</tspan><tspan fill={COLORS.ink}> Gabe</tspan>
          <tspan dx={12}>·</tspan><tspan dx={12}>stellen </tspan>
          <tspan fill={ARTICLE_COLOR.die}>die</tspan><tspan fill={COLORS.ink}> -ung</tspan>
          <tspan dx={12}>·</tspan><tspan dx={12}>setzen </tspan>
          <tspan fill={ARTICLE_COLOR.der}>der</tspan><tspan fill={COLORS.ink}> -satz</tspan> / <tspan fill={ARTICLE_COLOR.die}>die</tspan><tspan fill={COLORS.ink}> -setzung</tspan>
          <tspan dx={12}>·</tspan><tspan dx={12} fill={COLORS.stem}>nehmen </tspan>
          <tspan fill={ARTICLE_COLOR.die}>die</tspan><tspan fill={ABL}> -nahme</tspan>
        </text>
      </g>

      {/* 说明小字 */}
      <T x={M1.x + M1.w / 2} y={710} text="前缀:决定方向和意思" size={26} color={pc} op={seg(frame, p + 14, p + 30)} />
      <T x={M2.x + M2.w / 2} y={710} text="变音 e → a:阴性 die" size={26} color={ABL} op={seg(frame, n + 18, n + 34)} />
    </g>
  );
};
