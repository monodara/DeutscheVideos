import React from 'react';
import { COLORS } from '../../theme';
import { Arrow, Person, T, clamp01, lerp } from './parts';

// 管道末端的"前缀场景":stehen 的十个可分前缀各一幕,主角是一个站着的小人(Person)。
// 局部坐标 560×436,地面在 y = GY。a = 0..1 为动作进度(0 = 动作前,1 = 动作完成)。
export const SCENE_W = 560;
export const SCENE_H = 436;
const GY = 360;
const GREY = COLORS.inkDim;

const Ground: React.FC = () => (
  <line x1={10} y1={GY} x2={SCENE_W - 10} y2={GY} stroke={COLORS.inkDim} strokeOpacity={0.5} strokeWidth={2} />
);

export const PrefixScene: React.FC<{ id: string; color: string; a: number; pulse?: number }> = ({ id, color: c, a, pulse = 0 }) => {
  const fade = (from: number) => clamp01((a - from) / 0.2); // 标签淡入

  switch (id) {
    // ---- auf:从床上躺着到站起来 ----
    case 'auf': {
      return (
        <g>
          <Ground />
          <rect x={140} y={GY - 30} width={220} height={30} rx={6} fill={`${GREY}22`} stroke={GREY} strokeWidth={3} />
          <line x1={150} y1={GY} x2={150} y2={GY - 30} stroke={GREY} strokeWidth={3} />
          <Person x={lerp(330, 430, a)} y={lerp(GY - 34, GY, a)} rot={lerp(-90, 0, a)} color={c} arm={a > 0.9 ? 'up' : 'down'} />
          <Arrow x1={90} y1={320} x2={90} y2={160} p={clamp01(a * 1.2)} color={c} />
          <T x={90} y={136} text="站起来" size={26} color={c} op={fade(0.2)} />
        </g>
      );
    }
    // ---- an:走到队尾排队 ----
    case 'an': {
      return (
        <g>
          <Ground />
          <rect x={40} y={GY - 90} width={60} height={90} rx={6} fill="none" stroke={GREY} strokeWidth={3} />
          <T x={70} y={GY - 100} text="窗口" size={18} weight={500} color={GREY} />
          {[150, 230, 310].map((x) => (
            <Person key={x} x={x} y={GY} color={GREY} op={0.7} />
          ))}
          <Person x={lerp(520, 390, a)} y={GY} color={c} />
          <Arrow x1={510} y1={180} x2={400} y2={180} p={clamp01(a * 1.3)} color={c} />
          <T x={455} y={156} text="站到队尾" size={26} color={c} op={fade(0.2)} />
        </g>
      );
    }
    // ---- aus:位置还空着,人还没到 ----
    case 'aus': {
      const q = 0.35 + 0.35 * pulse;
      return (
        <g>
          <Ground />
          {[130, 210, 370].map((x) => (
            <Person key={x} x={x} y={GY} color={GREY} op={0.7} />
          ))}
          <Person x={290} y={GY} color={c} dashed op={q + 0.3 * a} />
          <T x={290} y={210} text="?" size={48} color={c} op={fade(0.2)} />
          <T x={290} y={150} text="位置还空着" size={26} color={c} op={fade(0.35)} />
          <Person x={510} y={GY} s={0.7} color={GREY} op={0.25 + 0.35 * a} />
          <T x={510} y={GY - 100} text="还没到" size={18} weight={500} color={GREY} op={fade(0.5)} />
        </g>
      );
    }
    // ---- zu:这一份归他 ----
    case 'zu': {
      const bx = lerp(110, 330, a);
      return (
        <g>
          <Ground />
          <Person x={420} y={GY} color={c} />
          <rect x={bx - 32} y={GY - 64} width={64} height={64} rx={8} fill={COLORS.ge} opacity={0.85} />
          <T x={bx} y={GY - 22} text="份" size={26} color={COLORS.bgDeep} />
          <Arrow x1={110} y1={230} x2={360} y2={230} p={clamp01(a * 1.3)} color={c} />
          <T x={235} y={206} text="归他" size={26} color={c} op={fade(0.2)} />
        </g>
      );
    }
    // ---- vor:站到队伍最前面 ----
    case 'vor': {
      const x = lerp(110, 450, a);
      const y = GY - 90 * Math.sin(Math.PI * a);
      return (
        <g>
          <Ground />
          <line x1={510} y1={150} x2={510} y2={GY} stroke={COLORS.ink} strokeWidth={4} />
          <polygon points="510,150 550,168 510,186" fill={c} />
          {[210, 290, 370].map((px) => (
            <Person key={px} x={px} y={GY} color={GREY} op={0.6} />
          ))}
          <path d="M120 250 Q280 70 450 250" fill="none" stroke={c} strokeWidth={4} strokeDasharray="1 1"
            pathLength={1} strokeDashoffset={1 - clamp01(a * 1.2)} />
          <Person x={x} y={y} color={c} />
          <T x={280} y={110} text="站到最前" size={26} color={c} op={fade(0.2)} />
        </g>
      );
    }
    // ---- bei:站到旁边,扶一把 ----
    case 'bei': {
      return (
        <g>
          <Ground />
          <Person x={230} y={GY} rot={lerp(24, 6, a)} color={GREY} />
          <Person x={lerp(480, 290, a)} y={GY} color={c} arm={a > 0.85 ? 'sideL' : 'down'} />
          <Arrow x1={470} y1={180} x2={340} y2={180} p={clamp01(a * 1.3)} color={c} />
          <T x={405} y={156} text="扶一把" size={26} color={c} op={fade(0.2)} />
        </g>
      );
    }
    // ---- ab:两人隔开一段 ----
    case 'ab': {
      const l = lerp(250, 150, a);
      const r = lerp(310, 410, a);
      return (
        <g>
          <Ground />
          <Person x={l} y={GY} color={GREY} op={0.55} />
          <Person x={r} y={GY} color={c} />
          <g opacity={fade(0.3)}>
            <line x1={l} y1={190} x2={r} y2={190} stroke={c} strokeWidth={3} />
            <line x1={l} y1={178} x2={l} y2={202} stroke={c} strokeWidth={3} />
            <line x1={r} y1={178} x2={r} y2={202} stroke={c} strokeWidth={3} />
          </g>
          <T x={280} y={150} text="隔开一段" size={26} color={c} op={fade(0.3)} />
        </g>
      );
    }
    // ---- durch:顶着风雨站到最后 ----
    case 'durch': {
      const drop = (a * 600) % 60;
      return (
        <g>
          <Ground />
          {Array.from({ length: 12 }, (_, k) => {
            const x0 = 60 + k * 40;
            const y0 = 90 + ((k * 37) % 60) + drop;
            return <line key={k} x1={x0} y1={y0} x2={x0 - 14} y2={y0 + 34} stroke={c} strokeOpacity={0.45} strokeWidth={3} />;
          })}
          <Arrow x1={40} y1={260} x2={200} y2={260} p={clamp01(a * 1.5)} color={GREY} w={4} />
          <Person x={300} y={GY} color={c} />
          <T x={300} y={110} text="顶住" size={26} color={c} op={fade(0.4)} />
        </g>
      );
    }
    // ---- ein:站出来担保 ----
    case 'ein': {
      const x = lerp(220, 300, a);
      return (
        <g>
          <Ground />
          <Person x={140} y={GY} color={GREY} op={0.6} />
          <Person x={x} y={GY} color={c} />
          <g opacity={fade(0.4)}>
            <path d={`M${x} 140 L${x + 34} 152 L${x + 30} 190 Q${x} 214 ${x} 214 Q${x} 214 ${x - 30} 190 L${x - 34} 152 Z`}
              fill={`${c}33`} stroke={c} strokeWidth={3} />
            <path d={`M${x - 12} 176 L${x - 2} 186 L${x + 14} 166`} fill="none" stroke={c} strokeWidth={4} />
          </g>
          <T x={430} y={200} text="担保" size={26} color={c} op={fade(0.4)} />
        </g>
      );
    }
    // ---- nach:站在后面,矮一截 ----
    case 'nach': {
      return (
        <g>
          <Ground />
          <Person x={380} y={GY} color={GREY} />
          <Person x={200} y={GY} s={lerp(1, 0.72, a)} color={c} />
          <line x1={150} y1={GY - 125} x2={430} y2={GY - 125} stroke={GREY} strokeWidth={2} strokeDasharray="6 5" opacity={fade(0.3)} />
          <T x={200} y={150} text="矮一截" size={26} color={c} op={fade(0.3)} />
        </g>
      );
    }
    default:
      return null;
  }
};
