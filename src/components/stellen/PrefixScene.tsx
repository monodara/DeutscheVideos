import React from 'react';
import { COLORS } from '../../theme';
import { Arrow, Person, T, clamp01, lerp } from './parts';

// 管道末端的"前缀场景":stellen 的十一个可分前缀各一幕,主角是小人 + 一件被"摆放"的东西。
// 局部坐标 560×436,地面在 y = GY。a = 0..1 为动作进度(0 = 动作前,1 = 动作完成)。
export const SCENE_W = 560;
export const SCENE_H = 436;
const GY = 360;
const GREY = COLORS.inkDim;
const ITEM = COLORS.ge; // 被摆放的东西统一用暖黄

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

const seg = (a: number, p: number, q: number) => clamp01((a - p) / (q - p));

export const PrefixScene: React.FC<{ id: string; color: string; a: number; pulse?: number }> = ({ id, color: c, a, pulse = 0 }) => {
  const fade = (from: number) => clamp01((a - from) / 0.2); // 标签淡入

  switch (id) {
    // ---- vor:把一个人带到前面,介绍给大家 ----
    case 'vor': {
      const m = seg(a, 0, 0.6);
      const tag = seg(a, 0.55, 0.85);
      const gx = lerp(360, 300, m);
      return (
        <g>
          <Ground />
          {[400, 460, 520].map((x) => <Person key={x} x={x} y={GY} s={0.8} color={GREY} op={0.6} />)}
          <Person x={140} y={GY} color={c} arm="side" />
          <Person x={gx} y={GY} color={COLORS.ink} />
          <g opacity={tag}>
            <rect x={gx - 50} y={GY - 196} width={100} height={40} rx={8} fill={`${ITEM}33`} stroke={ITEM} strokeWidth={2} />
            <T x={gx} y={GY - 168} text="Anna" size={24} color={ITEM} />
          </g>
          <T x={140} y={150} text="这是安娜" size={26} color={c} op={fade(0.5)} />
        </g>
      );
    }
    // ---- ein:把旋钮调到位 ----
    case 'ein': {
      const r = seg(a, 0.1, 0.8);
      const ang = lerp(-70, 40, r);
      return (
        <g>
          <rect x={150} y={110} width={260} height={230} rx={14} fill={COLORS.bgDeep} stroke={GREY} strokeWidth={3} />
          {[-70, -35, 0, 40, 70].map((t) => (
            <line key={t} x1={280} y1={250} x2={280 + 96 * Math.sin((t * Math.PI) / 180)} y2={250 - 96 * Math.cos((t * Math.PI) / 180)}
              stroke={t === 40 ? c : GREY} strokeOpacity={t === 40 ? 1 : 0.4} strokeWidth={t === 40 ? 4 : 2} strokeDasharray="2 64" />
          ))}
          <circle cx={280} cy={250} r={62} fill={`${c}22`} stroke={c} strokeWidth={3} />
          <line x1={280} y1={250} x2={280 + 54 * Math.sin((ang * Math.PI) / 180)} y2={250 - 54 * Math.cos((ang * Math.PI) / 180)}
            stroke={ITEM} strokeWidth={7} strokeLinecap="round" />
          <circle cx={280} cy={250} r={8} fill={ITEM} />
          <T x={280} y={146} text="✓" size={30} color={c} op={seg(a, 0.8, 0.95)} />
          <T x={480} y={230} text="调好" size={26} color={c} op={fade(0.6)} />
        </g>
      );
    }
    // ---- fest:放大镜盯住一处,看出问题 ----
    case 'fest': {
      const m = seg(a, 0, 0.6);
      const hit = seg(a, 0.6, 0.8);
      const mx = lerp(120, 380, m);
      return (
        <g>
          <Ground />
          {[0, 1, 2, 3, 4].map((k) => (
            <rect key={k} x={90 + k * 80} y={GY - 70} width={56} height={70} rx={6}
              fill={k === 4 && hit > 0 ? `${c}44` : `${GREY}22`} stroke={k === 4 && hit > 0 ? c : GREY} strokeWidth={3} />
          ))}
          <g transform={`translate(${mx},${GY - 150})`}>
            <circle r={44} fill={`${COLORS.ink}10`} stroke={COLORS.ink} strokeWidth={5} />
            <line x1={32} y1={32} x2={70} y2={70} stroke={COLORS.ink} strokeWidth={9} strokeLinecap="round" />
          </g>
          <T x={500} y={GY - 20} text="!" size={44} color={c} op={hit} />
          <T x={280} y={110} text="看清楚了" size={26} color={c} op={fade(0.7)} />
        </g>
      );
    }
    // ---- her:流水线上做出产品 ----
    case 'her': {
      const n = 3;
      return (
        <g>
          <Ground />
          <rect x={40} y={GY - 150} width={130} height={150} rx={10} fill={COLORS.bgDeep} stroke={c} strokeWidth={3} />
          <rect x={60} y={GY - 210} width={30} height={60} fill={`${c}44`} stroke={c} strokeWidth={2} />
          <T x={105} y={GY - 70} text="工厂" size={22} weight={600} color={c} />
          <rect x={170} y={GY - 26} width={360} height={14} rx={7} fill={`${GREY}44`} stroke={GREY} strokeWidth={2} />
          {Array.from({ length: n }, (_, k) => {
            const p = seg(a, k * 0.22, k * 0.22 + 0.4);
            if (p <= 0) return null;
            return <Crate key={k} x={lerp(190, 480 - k * 90, p)} y={GY - 26} s={0.8} />;
          })}
          <T x={380} y={150} text="做出来" size={26} color={c} op={fade(0.3)} />
        </g>
      );
    }
    // ---- dar:在画板上画一个人 ----
    case 'dar': {
      const d = seg(a, 0.1, 0.85);
      return (
        <g>
          <Ground />
          <line x1={300} y1={GY} x2={340} y2={110} stroke={GREY} strokeWidth={4} />
          <line x1={420} y1={GY} x2={380} y2={110} stroke={GREY} strokeWidth={4} />
          <rect x={260} y={120} width={200} height={170} rx={6} fill="#DCE6F0" />
          <g transform="translate(360,270) scale(0.95)">
            <circle cx={0} cy={-104} r={15} fill="none" stroke={c} strokeWidth={5} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - seg(d, 0, 0.3)} />
            <path d="M0 -89 L0 -40 M-20 -58 L0 -80 L20 -58 M-16 0 L0 -40 L16 0" fill="none" stroke={c} strokeWidth={5}
              strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - seg(d, 0.3, 1)} />
          </g>
          <Person x={150} y={GY} color={c} arm="side" />
          <T x={150} y={150} text="画出来" size={26} color={c} op={fade(0.5)} />
        </g>
      );
    }
    // ---- auf:把板子立起来 ----
    case 'auf': {
      const lift = seg(a, 0.1, 0.8);
      return (
        <g>
          <Ground />
          <Person x={190} y={GY} color={c} arm="side" />
          <g transform={`translate(330,${GY}) rotate(${lerp(-90, 0, lift)})`}>
            <rect x={0} y={-170} width={70} height={170} rx={8} fill={`${ITEM}33`} stroke={ITEM} strokeWidth={3} />
          </g>
          <Arrow x1={470} y1={GY - 20} x2={470} y2={GY - 170} p={seg(a, 0.2, 0.8)} color={c} w={4} />
          <T x={430} y={130} text="立起来" size={26} color={c} op={fade(0.6)} />
        </g>
      );
    }
    // ---- aus:把东西摆进展柜 ----
    case 'aus': {
      const items = 3;
      const light = seg(a, 0.75, 0.95);
      return (
        <g>
          <Ground />
          <rect x={110} y={140} width={340} height={220} rx={8} fill={`${c}${light > 0 ? '22' : '0A'}`} stroke={c} strokeWidth={3} />
          <line x1={110} y1={250} x2={450} y2={250} stroke={c} strokeOpacity={0.5} strokeWidth={2} />
          {Array.from({ length: items }, (_, k) => {
            const p = seg(a, k * 0.2, k * 0.2 + 0.35);
            return (
              <g key={k} opacity={p} transform={`translate(${160 + k * 120},${lerp(220, 248, p)})`}>
                <rect x={-26} y={-56} width={52} height={56} rx={6} fill={`${ITEM}55`} stroke={ITEM} strokeWidth={3} />
              </g>
            );
          })}
          {[0, 1, 2].map((k) => (
            <line key={k} x1={160 + k * 120} y1={146} x2={160 + k * 120} y2={176} stroke={ITEM} strokeWidth={3} opacity={light} />
          ))}
          <T x={280} y={118} text="摆出来给人看" size={26} color={c} op={fade(0.6)} />
        </g>
      );
    }
    // ---- an:把梯子靠到墙上 ----
    case 'an': {
      const lean = seg(a, 0.1, 0.8);
      return (
        <g>
          <Ground />
          <rect x={430} y={90} width={40} height={GY - 90} fill={`${GREY}33`} stroke={GREY} strokeWidth={3} />
          <g transform={`translate(300,${GY}) rotate(${lerp(-80, 25, lean)})`}>
            <line x1={-16} y1={0} x2={-16} y2={-260} stroke={ITEM} strokeWidth={5} />
            <line x1={16} y1={0} x2={16} y2={-260} stroke={ITEM} strokeWidth={5} />
            {[1, 2, 3, 4, 5].map((k) => <line key={k} x1={-16} y1={-k * 45} x2={16} y2={-k * 45} stroke={ITEM} strokeWidth={4} />)}
          </g>
          <Person x={190} y={GY} color={c} arm="side" />
          <T x={140} y={150} text="靠上去" size={26} color={c} op={fade(0.6)} />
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
    // ---- zu:把包裹送到门口 ----
    case 'zu': {
      const w = seg(a, 0, 0.7);
      const put = seg(a, 0.7, 0.9);
      const px = lerp(90, 340, w);
      return (
        <g>
          <Ground />
          <rect x={440} y={GY - 170} width={70} height={170} rx={4} fill="none" stroke={GREY} strokeWidth={3} />
          <circle cx={452} cy={GY - 84} r={4} fill={GREY} />
          <Person x={px} y={GY} color={c} arm="side" />
          <Crate x={lerp(px + 40, 405, put)} y={lerp(GY - 60, GY, put)} s={0.7} />
          <T x={300} y={140} text="送到" size={26} color={c} op={fade(0.6)} />
        </g>
      );
    }
    // ---- nach:把表往回拨 ----
    case 'nach': {
      const r = seg(a, 0.1, 0.8);
      const ang = lerp(90, 0, r); // 分针从 3 点拨回 12 点
      const rad = (ang * Math.PI) / 180;
      return (
        <g>
          <circle cx={280} cy={220} r={110} fill={COLORS.bgDeep} stroke={GREY} strokeWidth={4} />
          {Array.from({ length: 12 }, (_, k) => {
            const t = (k * 30 * Math.PI) / 180;
            return <line key={k} x1={280 + 92 * Math.sin(t)} y1={220 - 92 * Math.cos(t)} x2={280 + 102 * Math.sin(t)} y2={220 - 102 * Math.cos(t)} stroke={GREY} strokeWidth={3} />;
          })}
          <line x1={280} y1={220} x2={280} y2={160} stroke={COLORS.ink} strokeWidth={6} strokeLinecap="round" />
          <line x1={280} y1={220} x2={280 + 88 * Math.sin(rad)} y2={220 - 88 * Math.cos(rad)} stroke={c} strokeWidth={5} strokeLinecap="round" />
          <circle cx={280} cy={220} r={7} fill={c} />
          <path d="M 400 150 A 140 140 0 0 0 330 92" fill="none" stroke={c} strokeWidth={3} opacity={seg(a, 0.1, 0.4)} />
          <polygon points="-10,-6 2,0 -10,6" fill={c} transform="translate(330,92) rotate(200)" opacity={seg(a, 0.1, 0.4)} />
          <T x={470} y={300} text="往回拨" size={26} color={c} op={fade(0.6)} />
        </g>
      );
    }
    default:
      return null;
  }
};
