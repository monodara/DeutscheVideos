import React from 'react';
import {COLORS} from '../../theme';
import {Car, T, lerp, clamp01} from './parts';

// 两可前缀的场景:每个前缀两幕(可分 / 不可分),a = 0..1 动作进度。
// 局部坐标 560×436,地面 y = GY。ziehen 的 C 区只有 über / durch / unter 三个前缀(um 已放在 A 区)。
export type DualId = 'um' | 'ueber' | 'durch' | 'unter'; // um 在 ziehen 里放在 A 区,这里没有场景
export type Face = 'sep' | 'insep';

const GY = 360;
const S = 1.5;
const CRATE = COLORS.stem;
const WALL = '#3A4A5C';
const RED = '#FF6B6B';

const Ground: React.FC = () => (
  <line x1={10} y1={GY} x2={550} y2={GY} stroke={COLORS.inkDim} strokeOpacity={0.5} strokeWidth={2} />
);

export const DualScene: React.FC<{id: DualId; face: Face; a: number; color: string}> = ({id, face, a, color: c}) => {
  const fade = (from: number) => clamp01((a - from) / 0.2);
  const key = `${id}-${face}`;

  switch (key) {
    // ---- über · 可分:外套从上面披到身上 ----
    case 'ueber-sep': {
      const coatY = lerp(110, 232, a);
      return (
        <g>
          <Ground />
          <circle cx={280} cy={200} r={26} fill="none" stroke={COLORS.inkDim} strokeWidth={4} />
          <rect x={256} y={236} width={48} height={92} rx={10} fill="none" stroke={COLORS.inkDim} strokeWidth={4} />
          <line x1={268} y1={328} x2={268} y2={GY} stroke={COLORS.inkDim} strokeWidth={4} />
          <line x1={292} y1={328} x2={292} y2={GY} stroke={COLORS.inkDim} strokeWidth={4} />
          <rect x={236} y={coatY} width={88} height={100} rx={12} fill={c} opacity={0.45 + 0.4 * a} />
          <line x1={280} y1={coatY} x2={280} y2={coatY + 100} stroke={COLORS.bgDeep} strokeWidth={3} />
          <T x={430} y={170} text="披上" size={30} color={c} op={fade(0.2)} />
        </g>
      );
    }
    // ---- über · 不可分:账户余额被拉过零线(透支) ----
    case 'ueber-insep': {
      const h = a * 130;
      return (
        <g>
          <line x1={90} y1={190} x2={470} y2={190} stroke={COLORS.ink} strokeWidth={3} />
          <T x={74} y={196} text="0" size={22} color={COLORS.ink} anchor="end" />
          <rect x={250} y={190} width={60} height={h} fill={RED} opacity={0.8} />
          <rect x={250} y={190 - 70} width={60} height={70} fill={c} opacity={0.35} />
          {h > 10 && <T x={280} y={190 + h + 34} text="−" size={40} color={RED} />}
          <T x={280} y={110} text="超过了零线" size={30} color={c} op={fade(0.3)} />
          <T x={280} y={400} text="(账户)" size={16} weight={400} color={COLORS.inkDim} />
        </g>
      );
    }
    // ---- durch · 可分:绳子穿过墙洞,一拉到底 ----
    case 'durch-sep': {
      const end = lerp(60, 500, a);
      return (
        <g>
          <Ground />
          <rect x={250} y={130} width={60} height={100} fill={WALL} />
          <rect x={250} y={290} width={60} height={GY - 290} fill={WALL} />
          <T x={280} y={118} text="墙" size={20} weight={500} color={COLORS.inkDim} />
          <line x1={60} y1={260} x2={end} y2={260} stroke={c} strokeWidth={6} />
          <circle cx={end} cy={260} r={11} fill={COLORS.bgDeep} stroke={c} strokeWidth={5} />
          <T x={280} y={90} text="一拉到底" size={26} color={c} op={fade(0.2)} />
        </g>
      );
    }
    // ---- durch · 不可分:从头到尾贯穿整片区域 ----
    case 'durch-insep': {
      const end = lerp(70, 500, a);
      const inRegion = clamp01((end - 130) / 300);
      return (
        <g>
          <Ground />
          <rect x={130} y={160} width={300} height={200} rx={6} fill={`${c}10`} stroke={c} strokeWidth={3} strokeDasharray="9 6" />
          <T x={280} y={190} text="整片区域" size={22} weight={500} color={c} />
          <line x1={130} y1={110} x2={130} y2={GY} stroke={COLORS.ink} strokeWidth={3} />
          <line x1={430} y1={110} x2={430} y2={GY} stroke={COLORS.ink} strokeWidth={3} />
          <line x1={130} y1={GY - 8} x2={130 + 300 * inRegion} y2={GY - 8} stroke={c} strokeWidth={8} />
          <line x1={70} y1={270} x2={end} y2={270} stroke={c} strokeWidth={4} strokeDasharray="10 6" />
          <circle cx={end} cy={270} r={10} fill={COLORS.bgDeep} stroke={c} strokeWidth={4} />
          <T x={280} y={90} text="从头贯穿到尾" size={26} color={c} op={fade(0.2)} />
        </g>
      );
    }
    // ---- unter · 可分:极少用 ----
    case 'unter-sep':
      return (
        <g>
          <rect x={120} y={140} width={320} height={190} rx={12} fill="none" stroke={COLORS.inkDim} strokeWidth={3} strokeDasharray="9 7" />
          <T x={280} y={248} text="—" size={64} color={COLORS.inkDim} />
          <T x={280} y={296} text="极少用" size={26} color={COLORS.ge} />
        </g>
      );
    // ---- unter · 不可分:被拉进检查门,接受检查 ----
    case 'unter-insep': {
      const cx = lerp(90, 480, a);
      const pass = clamp01((cx - 270) / 60);
      return (
        <g>
          <Ground />
          <rect x={200} y={170} width={20} height={GY - 170} fill={WALL} />
          <rect x={340} y={170} width={20} height={GY - 170} fill={WALL} />
          <rect x={200} y={150} width={160} height={30} rx={4} fill={WALL} />
          <T x={280} y={140} text="检查" size={20} weight={500} color={COLORS.inkDim} />
          <line x1={220} y1={190} x2={340} y2={190} stroke={c} strokeWidth={3} strokeDasharray="6 5" opacity={0.6} />
          <Car cx={90} cy={GY} s={S} color={CRATE} opacity={0.25} />
          <Car cx={cx} cy={GY} s={S} color={CRATE} />
          <line x1={cx + 51} y1={GY - 36} x2={cx + 121} y2={GY - 36} stroke={c} strokeWidth={4} />
          <circle cx={cx + 121} cy={GY - 36} r={9} fill={COLORS.bgDeep} stroke={c} strokeWidth={4} />
          {pass > 0.5 && <T x={280} y={250} text="✓" size={44} color={c} op={pass} />}
          <T x={280} y={100} text="接受检查" size={30} color={c} op={fade(0.2)} />
        </g>
      );
    }
  }
  return null;
};
