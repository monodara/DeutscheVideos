import React from 'react';
import { COLORS } from '../../theme';
import { Arrow, Person, T, clamp01, lerp } from './parts';

// 管道末端的"前缀场景":geben 的十个可分前缀各一幕,主角是小人 + 一件被"给"出去的东西。
// 局部坐标 560×436,地面在 y = GY。a = 0..1 为动作进度(0 = 动作前,1 = 动作完成)。
export const SCENE_W = 560;
export const SCENE_H = 436;
const GY = 360;
const GREY = COLORS.inkDim;
const ITEM = COLORS.ge; // 被给出去的东西统一用暖黄

const Ground: React.FC = () => (
  <line x1={10} y1={GY} x2={SCENE_W - 10} y2={GY} stroke={COLORS.inkDim} strokeOpacity={0.5} strokeWidth={2} />
);

// 小包裹:以底边中点 (x, y) 定位
const Box: React.FC<{ x: number; y: number; s?: number; color?: string; op?: number }> = ({ x, y, s = 1, color = ITEM, op = 1 }) => (
  <g transform={`translate(${x},${y}) scale(${s})`} opacity={op}>
    <rect x={-26} y={-44} width={52} height={44} rx={5} fill={`${color}55`} stroke={color} strokeWidth={3} />
    <line x1={0} y1={-44} x2={0} y2={0} stroke={color} strokeWidth={3} />
    <path d="M0 -44 C -14 -60, -22 -46, 0 -44 C 14 -60, 22 -46, 0 -44" fill="none" stroke={color} strokeWidth={3} />
  </g>
);

const seg = (a: number, p: number, q: number) => clamp01((a - p) / (q - p));

export const PrefixScene: React.FC<{ id: string; color: string; a: number; pulse?: number }> = ({ id, color: c, a, pulse = 0 }) => {
  const fade = (from: number) => clamp01((a - from) / 0.2); // 标签淡入

  switch (id) {
    // ---- auf:把包放下,举白旗 ----
    case 'auf': {
      const d = seg(a, 0, 0.5);
      const f = seg(a, 0.5, 1);
      return (
        <g>
          <Ground />
          <Person x={280} y={GY} color={c} arm={f > 0.1 ? 'up' : 'side'} />
          <Box x={lerp(318, 380, d)} y={lerp(GY - 70, GY, d)} />
          <g opacity={f}>
            <line x1={256} y1={GY - 112} x2={256} y2={GY - 112 - 90 * f} stroke={COLORS.ink} strokeWidth={4} />
            <rect x={256} y={GY - 112 - 90 * f} width={62} height={38} fill={COLORS.ink} opacity={0.9} />
          </g>
          <T x={120} y={150} text="不干了" size={26} color={c} op={fade(0.5)} />
        </g>
      );
    }
    // ---- an:指着表格,把数字报出来 ----
    case 'an': {
      const rows: [string, string][] = [['身高', '1,80 m'], ['体重', '75 kg'], ['年龄', '28']];
      return (
        <g>
          <Ground />
          <Person x={130} y={GY} color={c} arm="side" />
          <rect x={230} y={130} width={290} height={200} rx={10} fill={COLORS.bgDeep} stroke={GREY} strokeWidth={3} />
          {rows.map(([k, v], i) => {
            const y = 175 + i * 56;
            const vp = seg(a, 0.1 + i * 0.25, 0.3 + i * 0.25);
            return (
              <g key={k}>
                <line x1={240} y1={y + 18} x2={510} y2={y + 18} stroke={GREY} strokeOpacity={0.4} />
                <T x={250} y={y + 6} text={k} size={22} weight={500} color={GREY} anchor="start" />
                <T x={500} y={y + 6} text={v} size={24} color={ITEM} anchor="end" op={vp} />
              </g>
            );
          })}
          <T x={375} y={110} text="报出来" size={26} color={c} op={fade(0.2)} />
        </g>
      );
    }
    // ---- aus:钱从钱包里飞出去 ----
    case 'aus': {
      return (
        <g>
          <Ground />
          <rect x={70} y={230} width={110} height={76} rx={12} fill={`${c}33`} stroke={c} strokeWidth={3} />
          <rect x={140} y={252} width={40} height={32} rx={8} fill={COLORS.bgDeep} stroke={c} strokeWidth={3} />
          {[0, 1, 2, 3, 4].map((k) => {
            const p = seg(a, k * 0.12, k * 0.12 + 0.45);
            if (p <= 0) return null;
            const x = lerp(170, 300 + k * 50, p);
            const y = 260 - Math.sin(Math.PI * p) * (110 + k * 12) + p * (GY - 290);
            return (
              <g key={k} transform={`translate(${x},${y})`} opacity={1 - 0.4 * p}>
                <circle r={18} fill={ITEM} />
                <T x={0} y={8} text="€" size={22} color={COLORS.bgDeep} />
              </g>
            );
          })}
          <T x={400} y={130} text="花出去" size={26} color={c} op={fade(0.2)} />
        </g>
      );
    }
    // ---- ab:把作业交到桌上 ----
    case 'ab': {
      const w = seg(a, 0, 0.55);
      const put = seg(a, 0.55, 0.85);
      const px = lerp(90, 300, w);
      return (
        <g>
          <Ground />
          <rect x={360} y={GY - 100} width={170} height={14} rx={3} fill={GREY} />
          <line x1={375} y1={GY - 86} x2={375} y2={GY} stroke={GREY} strokeWidth={4} />
          <line x1={515} y1={GY - 86} x2={515} y2={GY} stroke={GREY} strokeWidth={4} />
          {[0, 1, 2].map((k) => (
            <rect key={k} x={420} y={GY - 108 - k * 6} width={70} height={6} fill={COLORS.ink} opacity={0.5} />
          ))}
          <Person x={px} y={GY} color={c} arm="side" />
          <rect x={lerp(px + 26, 420, put)} y={lerp(GY - 90, GY - 126, put)} width={70} height={8} fill={ITEM} />
          <T x={455} y={GY - 150} text="交上去" size={26} color={c} op={fade(0.6)} />
        </g>
      );
    }
    // ---- zu:往锅里再加一勺 ----
    case 'zu': {
      const m = seg(a, 0, 0.55);
      const drop = seg(a, 0.55, 0.8);
      const lx = lerp(110, 290, m);
      const ly = lerp(150, 200, m);
      return (
        <g>
          <Ground />
          <path d="M200 260 H400 V320 Q400 350 370 350 H230 Q200 350 200 320 Z" fill={`${GREY}33`} stroke={GREY} strokeWidth={3} />
          <line x1={190} y1={260} x2={410} y2={260} stroke={GREY} strokeWidth={4} />
          <line x1={lx - 70} y1={ly - 40} x2={lx} y2={ly} stroke={COLORS.ink} strokeWidth={5} strokeLinecap="round" />
          <path d={`M${lx - 6} ${ly} a 22 14 0 0 0 44 0 Z`} fill={COLORS.ink} opacity={0.8} />
          {drop < 1 && <circle cx={lx + 16} cy={lerp(ly + 4, 270, drop)} r={12} fill={ITEM} opacity={drop > 0 ? 1 : 0.9} />}
          <T x={440} y={200} text="+1" size={40} color={ITEM} op={seg(a, 0.75, 0.95)} />
          <T x={300} y={110} text="多加一份" size={26} color={c} op={fade(0.2)} />
        </g>
      );
    }
    // ---- ein:把字输进屏幕 ----
    case 'ein': {
      const word = 'Hallo';
      const n = Math.floor(seg(a, 0.1, 0.9) * word.length + 0.001);
      return (
        <g>
          <rect x={250} y={100} width={260} height={160} rx={10} fill={COLORS.bgDeep} stroke={GREY} strokeWidth={3} />
          <T x={280} y={196} text={word.slice(0, n)} size={44} color={ITEM} anchor="start" />
          <rect x={280 + n * 27} y={160} width={4} height={44} fill={c} opacity={pulse > 0.5 ? 1 : 0.2} />
          <rect x={240} y={296} width={280} height={56} rx={8} fill={`${GREY}22`} stroke={GREY} strokeWidth={3} />
          {Array.from({ length: 8 }, (_, k) => (
            <rect key={k} x={252 + k * 33} y={308} width={26} height={32} rx={4}
              fill={k === (n * 3) % 8 && n < word.length ? c : 'none'} stroke={GREY} strokeWidth={2} />
          ))}
          <Arrow x1={380} y1={292} x2={380} y2={268} p={1} color={c} w={4} />
          <T x={120} y={190} text="输进去" size={26} color={c} op={fade(0.2)} />
        </g>
      );
    }
    // ---- vor:把面具举到脸前 ----
    case 'vor': {
      const m = seg(a, 0, 0.7);
      const mx = lerp(360, 280, m);
      const my = lerp(GY - 60, GY - 104, m);
      return (
        <g>
          <Ground />
          <Person x={280} y={GY} color={GREY} arm="side" />
          <g transform={`translate(${mx},${my})`}>
            <ellipse rx={26} ry={30} fill={c} />
            <ellipse cx={-10} cy={-6} rx={6} ry={4} fill={COLORS.bgDeep} />
            <ellipse cx={10} cy={-6} rx={6} ry={4} fill={COLORS.bgDeep} />
            <path d="M-12 12 Q0 22 12 12" fill="none" stroke={COLORS.bgDeep} strokeWidth={3} />
          </g>
          <T x={430} y={170} text="装样子" size={26} color={c} op={fade(0.6)} />
        </g>
      );
    }
    // ---- nach:对方一推,就退一步 ----
    case 'nach': {
      const m = seg(a, 0.1, 0.8);
      const lx = lerp(200, 270, m);
      const rx = lerp(262, 380, m);
      return (
        <g>
          <Ground />
          <Person x={lx} y={GY} color={GREY} arm="side" />
          <Person x={rx} y={GY} color={c} arm="sideL" />
          <Arrow x1={260} y1={170} x2={420} y2={170} p={m} color={c} />
          <T x={340} y={140} text="让一步" size={26} color={c} op={fade(0.3)} />
        </g>
      );
    }
    // ---- mit:出门前塞给他一个包,他带着走 ----
    case 'mit': {
      const hand = seg(a, 0, 0.35);
      const walk = seg(a, 0.35, 1);
      const bx = lerp(260, 470, walk);
      return (
        <g>
          <Ground />
          <rect x={500} y={GY - 150} width={44} height={150} rx={4} fill="none" stroke={GREY} strokeWidth={3} />
          <T x={522} y={GY - 160} text="门" size={18} weight={500} color={GREY} />
          <Person x={170} y={GY} color={GREY} arm={hand < 1 ? 'side' : 'down'} />
          <Person x={bx} y={GY} color={c} />
          <Box x={lerp(212, bx + 22, hand)} y={GY - 50} s={0.7} />
          <T x={330} y={150} text="带上" size={26} color={c} op={fade(0.3)} />
        </g>
      );
    }
    // ---- bei:往盒子里附一张卡片 ----
    case 'bei': {
      const m = seg(a, 0, 0.8);
      return (
        <g>
          <Ground />
          <rect x={230} y={GY - 90} width={160} height={90} rx={6} fill={`${ITEM}33`} stroke={ITEM} strokeWidth={3} />
          <rect x={250} y={GY - 160} width={36} height={60} rx={4} fill={`${ITEM}55`} stroke={ITEM} strokeWidth={2} />
          <g transform={`translate(${lerp(110, 330, m)},${lerp(160, GY - 100, m)}) rotate(${lerp(-20, 0, m)})`}>
            <rect x={-30} y={-20} width={60} height={40} rx={4} fill={COLORS.ink} />
            <line x1={-20} y1={-6} x2={20} y2={-6} stroke={c} strokeWidth={3} />
            <line x1={-20} y1={6} x2={10} y2={6} stroke={c} strokeWidth={3} />
          </g>
          <T x={450} y={170} text="附上" size={26} color={c} op={fade(0.4)} />
        </g>
      );
    }
    default:
      return null;
  }
};
