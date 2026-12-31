import React from 'react';
import { COLORS } from '../../theme';
import { Arrow, Chair, Person, Seated, T, clamp01, lerp } from './parts';

// 管道末端的"前缀场景":setzen 的 11 个可分前缀 + 2 个复合前缀各一幕,主角是小人 + 一件被"放"的东西。
// 局部坐标 560×436,地面在 y = GY。a = 0..1 为动作进度(0 = 动作前,1 = 动作完成)。改编自 E08 的同名组件。
export const SCENE_W = 560;
export const SCENE_H = 436;
const GY = 360;
const GREY = COLORS.inkDim;
const ITEM = COLORS.ge; // 被放置的东西统一用暖黄

const Ground: React.FC = () => (
  <line x1={10} y1={GY} x2={SCENE_W - 10} y2={GY} stroke={COLORS.inkDim} strokeOpacity={0.5} strokeWidth={2} />
);

// 箱子:以底边中点 (x, y) 定位
const Crate: React.FC<{ x: number; y: number; s?: number; color?: string; op?: number }> = ({ x, y, s = 1, color = ITEM, op = 1 }) => (
  <g transform={`translate(${x},${y}) scale(${s})`} opacity={op}>
    <rect x={-28} y={-48} width={56} height={48} rx={5} fill={`${color}44`} stroke={color} strokeWidth={3} />
    <line x1={-28} y1={-24} x2={28} y2={-24} stroke={color} strokeWidth={2} />
  </g>
);

// 帽子:以帽檐中点 (x, y) 定位
const Hat: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x},${y})`}>
    <rect x={-30} y={-6} width={60} height={8} rx={3} fill={ITEM} />
    <rect x={-17} y={-34} width={34} height={30} rx={5} fill={`${ITEM}55`} stroke={ITEM} strokeWidth={3} />
  </g>
);

const seg = (a: number, p: number, q: number) => clamp01((a - p) / (q - p));

export const PrefixScene: React.FC<{ id: string; color: string; a: number }> = ({ id, color: c, a }) => {
  const fade = (from: number) => clamp01((a - from) / 0.2); // 标签淡入

  switch (id) {
    // ---- ein:把零件装进机器 ----
    case 'ein': {
      const d = seg(a, 0.1, 0.75);
      return (
        <g>
          <Ground />
          <rect x={200} y={200} width={200} height={160} rx={12} fill={COLORS.bgDeep} stroke={GREY} strokeWidth={3} />
          <rect x={262} y={192} width={76} height={16} rx={4} fill={COLORS.bg} stroke={c} strokeWidth={3} />
          <Crate x={300} y={lerp(150, 250, d)} s={0.8} op={1 - seg(a, 0.7, 0.85)} />
          <circle cx={300} cy={300} r={18} fill={`${c}${a > 0.8 ? '66' : '18'}`} stroke={c} strokeWidth={3} />
          <Arrow x1={460} y1={110} x2={460} y2={230} p={seg(a, 0.1, 0.6)} color={c} w={4} />
          <T x={300} y={100} text="装进去" size={26} color={c} op={fade(0.6)} />
        </g>
      );
    }
    // ---- um:把花盆从左边挪到右边 ----
    case 'um': {
      const m = seg(a, 0.1, 0.8);
      const px = lerp(150, 410, m);
      const py = GY - Math.sin(m * Math.PI) * 90;
      return (
        <g>
          <Ground />
          <rect x={110} y={GY - 6} width={80} height={6} fill={GREY} opacity={0.5} />
          <rect x={370} y={GY - 6} width={80} height={6} fill={c} opacity={0.6} />
          <g transform={`translate(${px},${py})`}>
            <path d="M-26 -50 L26 -50 L18 0 L-18 0 Z" fill={`${ITEM}44`} stroke={ITEM} strokeWidth={3} />
            <path d="M0 -50 V-90 M0 -70 Q-22 -82 -26 -100 M0 -76 Q22 -88 24 -108" fill="none" stroke={COLORS.suffix} strokeWidth={4} strokeLinecap="round" />
          </g>
          <path d="M150 230 Q280 130 410 230" fill="none" stroke={c} strokeWidth={3} strokeDasharray="8 6" opacity={seg(a, 0, 0.3)} />
          <T x={280} y={110} text="换个地方" size={26} color={c} op={fade(0.6)} />
        </g>
      );
    }
    // ---- an:笔尖落到纸上 ----
    case 'an': {
      const d = seg(a, 0.1, 0.7);
      const ink = seg(a, 0.7, 0.95);
      return (
        <g>
          <rect x={150} y={250} width={300} height={100} rx={6} fill="#DCE6F0" />
          <g transform={`translate(${lerp(330, 230, d)},${lerp(130, 268, d)}) rotate(35)`}>
            <rect x={-9} y={-120} width={18} height={110} rx={4} fill={`${c}55`} stroke={c} strokeWidth={3} />
            <polygon points="-9,-10 9,-10 0,10" fill={ITEM} />
          </g>
          <line x1={230} y1={290} x2={lerp(230, 300, ink)} y2={290} stroke="#33475B" strokeWidth={4} strokeLinecap="round" />
          <T x={300} y={110} text="准备开始" size={26} color={c} op={fade(0.6)} />
        </g>
      );
    }
    // ---- ab:把箱子放下 ----
    case 'ab': {
      const d = seg(a, 0.1, 0.7);
      return (
        <g>
          <Ground />
          <Person x={230} y={GY} color={c} arm="side" />
          <Crate x={300} y={lerp(GY - 60, GY, d)} />
          <Arrow x1={380} y1={GY - 150} x2={380} y2={GY - 40} p={seg(a, 0.1, 0.7)} color={c} w={4} />
          <T x={430} y={170} text="放下" size={26} color={c} op={fade(0.6)} />
        </g>
      );
    }
    // ---- auf:把帽子戴到头上 ----
    case 'auf': {
      const d = seg(a, 0.1, 0.7);
      return (
        <g>
          <Ground />
          <Person x={280} y={GY} color={c} />
          <Hat x={280} y={lerp(120, GY - 118, d)} />
          <Arrow x1={380} y1={110} x2={380} y2={200} p={seg(a, 0.1, 0.6)} color={c} w={4} />
          <T x={150} y={150} text="戴上" size={26} color={c} op={fade(0.6)} />
        </g>
      );
    }
    // ---- aus:把箱子放到门外 ----
    case 'aus': {
      const m = seg(a, 0.1, 0.8);
      return (
        <g>
          <Ground />
          <path d="M80 360 V190 L180 120 L280 190 V360" fill="none" stroke={GREY} strokeWidth={3} />
          <rect x={250} y={250} width={30} height={110} fill={COLORS.bg} stroke={GREY} strokeWidth={2} />
          <Crate x={lerp(180, 420, m)} y={GY} s={0.8} />
          <Arrow x1={300} y1={200} x2={470} y2={200} p={seg(a, 0.1, 0.7)} color={c} w={4} />
          <T x={420} y={150} text="放到外面" size={26} color={c} op={fade(0.6)} />
        </g>
      );
    }
    // ---- fest:在日历上圈定一天 ----
    case 'fest': {
      const r = seg(a, 0.2, 0.8);
      return (
        <g>
          <rect x={150} y={100} width={260} height={240} rx={10} fill={COLORS.bgDeep} stroke={GREY} strokeWidth={3} />
          <rect x={150} y={100} width={260} height={40} rx={10} fill={`${c}33`} />
          {Array.from({ length: 15 }, (_, k) => (
            <rect key={k} x={168 + (k % 5) * 48} y={156 + Math.floor(k / 5) * 58} width={34} height={40} rx={4} fill={`${GREY}22`} stroke={GREY} strokeOpacity={0.5} />
          ))}
          <circle cx={281} cy={234} r={32} fill="none" stroke={c} strokeWidth={5} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - r} />
          <T x={480} y={240} text="定下" size={26} color={c} op={fade(0.7)} />
        </g>
      );
    }
    // ---- fort:读完一章,接着下一章 ----
    case 'fort': {
      const m = seg(a, 0.3, 0.8);
      return (
        <g>
          <rect x={90} y={150} width={160} height={200} rx={8} fill={`${GREY}22`} stroke={GREY} strokeWidth={3} />
          <T x={170} y={260} text="1" size={64} color={GREY} />
          <Arrow x1={260} y1={250} x2={330} y2={250} p={seg(a, 0.1, 0.4)} color={c} w={4} />
          <g opacity={m} transform={`translate(${(1 - m) * -30},0)`}>
            <rect x={340} y={150} width={160} height={200} rx={8} fill={`${c}22`} stroke={c} strokeWidth={3} />
            <T x={420} y={260} text="2" size={64} color={c} />
          </g>
          <T x={295} y={110} text="接着往下" size={26} color={c} op={fade(0.7)} />
        </g>
      );
    }
    // ---- vor:把一盘菜端到坐着的人面前 ----
    case 'vor': {
      const m = seg(a, 0.1, 0.75);
      return (
        <g>
          <Ground />
          <Chair x={130} y={GY - 44} />
          <Seated x={130} y={GY - 48} color={GREY} />
          <rect x={210} y={GY - 90} width={170} height={10} rx={3} fill={GREY} />
          <line x1={295} y1={GY - 80} x2={295} y2={GY} stroke={GREY} strokeWidth={4} />
          <Person x={470} y={GY} color={c} arm="sideL" />
          <ellipse cx={lerp(420, 250, m)} cy={lerp(GY - 140, GY - 98, m)} rx={34} ry={10} fill={`${ITEM}55`} stroke={ITEM} strokeWidth={3} />
          <T x={300} y={140} text="端上来" size={26} color={c} op={fade(0.6)} />
        </g>
      );
    }
    // ---- zu:往汤里加盐 ----
    case 'zu': {
      const tilt = seg(a, 0.1, 0.4);
      return (
        <g>
          <Ground />
          <path d="M180 260 H400 L380 350 H200 Z" fill={`${GREY}33`} stroke={GREY} strokeWidth={3} />
          <g transform={`translate(330,140) rotate(${lerp(0, 150, tilt)})`}>
            <rect x={-18} y={-40} width={36} height={60} rx={8} fill={`${ITEM}44`} stroke={ITEM} strokeWidth={3} />
          </g>
          {[0, 1, 2, 3, 4].map((k) => {
            const p = seg(a, 0.4 + k * 0.08, 0.6 + k * 0.08);
            return p > 0 && p < 1 ? <circle key={k} cx={322 + (k % 3) * 8} cy={lerp(180, 262, p)} r={4} fill={COLORS.ink} /> : null;
          })}
          <T x={150} y={150} text="加进去" size={26} color={c} op={fade(0.6)} />
        </g>
      );
    }
    // ---- bei:在墓碑旁放一束花(安葬) ----
    case 'bei': {
      const m = seg(a, 0.1, 0.7);
      return (
        <g>
          <Ground />
          <path d="M200 360 V200 Q260 150 320 200 V360" fill={`${GREY}22`} stroke={GREY} strokeWidth={3} />
          <Person x={460} y={GY} color={c} arm="sideL" />
          <g transform={`translate(${lerp(420, 350, m)},${lerp(GY - 80, GY, m)})`}>
            <line x1={0} y1={0} x2={0} y2={-40} stroke={COLORS.suffix} strokeWidth={4} />
            <circle cx={0} cy={-46} r={10} fill={ITEM} />
          </g>
          <T x={260} y={130} text="放在旁边" size={26} color={c} op={fade(0.6)} />
        </g>
      );
    }
    // ---- voraus:先打好地基,房子才能盖上去 ----
    case 'voraus': {
      const base = seg(a, 0.1, 0.5);
      const house = seg(a, 0.55, 0.9);
      return (
        <g>
          <Ground />
          <rect x={160} y={lerp(240, GY - 30, base)} width={240} height={30} rx={4} fill={`${ITEM}55`} stroke={ITEM} strokeWidth={3} opacity={base} />
          <path d="M180 330 V230 L280 160 L380 230 V330" fill="none" stroke={c} strokeWidth={3} strokeDasharray="8 6" opacity={house} />
          <T x={280} y={110} text="先放好" size={26} color={c} op={fade(0.4)} />
        </g>
      );
    }
    // ---- zusammen:两块拼到一起 ----
    case 'zusammen': {
      const m = seg(a, 0.1, 0.7);
      return (
        <g>
          <rect x={lerp(110, 190, m)} y={190} width={90} height={90} rx={6} fill={`${ITEM}44`} stroke={ITEM} strokeWidth={3} />
          <rect x={lerp(370, 280, m)} y={190} width={90} height={90} rx={6} fill={`${c}44`} stroke={c} strokeWidth={3} />
          <T x={280} y={130} text="拼起来" size={26} color={c} op={fade(0.6)} />
        </g>
      );
    }
    default:
      return null;
  }
};
