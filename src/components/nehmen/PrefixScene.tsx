import React from 'react';
import { COLORS } from '../../theme';
import { Arrow, Chair, Person, Seated, T, clamp01, lerp } from './parts';

// 管道末端的"前缀场景":nehmen 的 14 个可分前缀 + 2 个复合前缀各一幕,主角是小人 + 一件被"拿"的东西。
// 局部坐标 560×436,地面在 y = GY。a = 0..1 为动作进度(0 = 动作前,1 = 动作完成)。改编自 E09 的同名组件。
// 场景内容见 docs/nehmen-storyboard-v0.1.md 的"A 区各管末端场景"。
export const SCENE_W = 560;
export const SCENE_H = 436;
const GY = 360;
const GREY = COLORS.inkDim;
const ITEM = COLORS.ge; // 被拿的东西统一用暖黄

const Ground: React.FC = () => (
  <line x1={10} y1={GY} x2={SCENE_W - 10} y2={GY} stroke={COLORS.inkDim} strokeOpacity={0.5} strokeWidth={2} />
);

// 箱子:以底边中点 (x, y) 定位
const Crate: React.FC<{ x: number; y: number; s?: number; color?: string; op?: number; dashed?: boolean }> = ({ x, y, s = 1, color = ITEM, op = 1, dashed }) => (
  <g transform={`translate(${x},${y}) scale(${s})`} opacity={op}>
    <rect x={-28} y={-48} width={56} height={48} rx={5} fill={dashed ? 'none' : `${color}44`} stroke={color} strokeWidth={3} strokeDasharray={dashed ? '6 5' : undefined} />
    {!dashed && <line x1={-28} y1={-24} x2={28} y2={-24} stroke={color} strokeWidth={2} />}
  </g>
);

// 礼物:带十字丝带的箱子,以底边中点定位
const Gift: React.FC<{ x: number; y: number; c: string }> = ({ x, y, c }) => (
  <g transform={`translate(${x},${y})`}>
    <rect x={-26} y={-44} width={52} height={44} rx={5} fill={`${ITEM}44`} stroke={ITEM} strokeWidth={3} />
    <line x1={0} y1={-44} x2={0} y2={0} stroke={c} strokeWidth={4} />
    <line x1={-26} y1={-22} x2={26} y2={-22} stroke={c} strokeWidth={4} />
    <path d="M0 -44 Q-14 -60 -18 -48 Q-14 -40 0 -44 Q14 -60 18 -48 Q14 -40 0 -44" fill="none" stroke={c} strokeWidth={3} />
  </g>
);

// 帽子:以帽檐中点 (x, y) 定位
const Hat: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x},${y})`}>
    <rect x={-30} y={-6} width={60} height={8} rx={3} fill={ITEM} />
    <rect x={-17} y={-34} width={34} height={30} rx={5} fill={`${ITEM}55`} stroke={ITEM} strokeWidth={3} />
  </g>
);

// 雨伞(收起):以手握处 (x, y) 定位
const Umbrella: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x},${y})`}>
    <path d="M0 0 Q0 8 -8 8" fill="none" stroke={ITEM} strokeWidth={4} strokeLinecap="round" />
    <line x1={0} y1={0} x2={0} y2={-70} stroke={ITEM} strokeWidth={4} />
    <path d="M0 -70 L-9 -20 L9 -20 Z" fill={`${ITEM}55`} stroke={ITEM} strokeWidth={2.5} />
  </g>
);

const seg = (a: number, p: number, q: number) => clamp01((a - p) / (q - p));

export const PrefixScene: React.FC<{ id: string; color: string; a: number }> = ({ id, color: c, a }) => {
  const fade = (from: number) => clamp01((a - from) / 0.2); // 标签淡入

  switch (id) {
    // ---- an:伸手接过递来的礼物 ----
    case 'an': {
      const m = seg(a, 0.1, 0.75);
      return (
        <g>
          <Ground />
          <Person x={120} y={GY} color={GREY} arm="side" />
          <Person x={430} y={GY} color={c} arm="sideL" />
          <Gift x={lerp(178, 376, m)} y={GY - 62} c={c} />
          <Arrow x1={190} y1={170} x2={370} y2={170} p={seg(a, 0.1, 0.6)} color={c} w={4} />
          <T x={280} y={120} text="接过来" size={26} color={c} op={fade(0.6)} />
        </g>
      );
    }
    // ---- auf:从地上拾起一张纸 ----
    case 'auf': {
      const m = seg(a, 0.1, 0.7);
      return (
        <g>
          <Ground />
          <Person x={230} y={GY} color={c} arm="side" />
          <g transform={`translate(${lerp(330, 272, m)},${lerp(GY - 4, GY - 80, m)}) rotate(${lerp(0, -70, m)})`}>
            <rect x={-26} y={-4} width={52} height={8} rx={2} fill="#DCE6F0" stroke={ITEM} strokeWidth={2} />
          </g>
          <Arrow x1={400} y1={GY - 20} x2={400} y2={GY - 150} p={seg(a, 0.1, 0.6)} color={c} w={4} />
          <T x={400} y={150} text="拾起来" size={26} color={c} op={fade(0.6)} />
        </g>
      );
    }
    // ---- ab:把帽子摘下来 ----
    case 'ab': {
      const m = seg(a, 0.1, 0.7);
      return (
        <g>
          <Ground />
          <Person x={260} y={GY} color={c} arm={m > 0.2 ? 'side' : 'down'} />
          <Hat x={lerp(260, 320, m)} y={lerp(GY - 118, GY - 70, m)} />
          <Arrow x1={400} y1={GY - 190} x2={400} y2={GY - 70} p={seg(a, 0.1, 0.6)} color={c} w={4} />
          <T x={440} y={140} text="摘下来" size={26} color={c} op={fade(0.6)} />
        </g>
      );
    }
    // ---- aus:从一排箱子里拿出一个 ----
    case 'aus': {
      const m = seg(a, 0.15, 0.75);
      return (
        <g>
          <Ground />
          <rect x={90} y={GY - 8} width={380} height={8} fill={GREY} opacity={0.5} />
          {[0, 1, 2, 3, 4].map((k) =>
            k === 2 ? (
              <g key={k}>
                <Crate x={160 + k * 60} y={GY - 8} s={0.8} color={GREY} dashed op={m} />
                <Crate x={160 + k * 60} y={lerp(GY - 8, GY - 170, m)} s={0.8} color={c} />
              </g>
            ) : (
              <Crate key={k} x={160 + k * 60} y={GY - 8} s={0.8} color={GREY} />
            ),
          )}
          <Arrow x1={350} y1={GY - 80} x2={350} y2={GY - 200} p={seg(a, 0.15, 0.6)} color={c} w={4} />
          <T x={280} y={110} text="拿出一个" size={26} color={c} op={fade(0.6)} />
        </g>
      );
    }
    // ---- ein:钱放进钱箱 ----
    case 'ein': {
      return (
        <g>
          <Ground />
          <rect x={190} y={240} width={180} height={120} rx={10} fill={COLORS.bgDeep} stroke={c} strokeWidth={3} />
          <rect x={250} y={234} width={60} height={12} rx={4} fill={COLORS.bg} stroke={c} strokeWidth={3} />
          {[0, 1, 2].map((k) => {
            const p = seg(a, 0.1 + k * 0.2, 0.4 + k * 0.2);
            return p > 0 && p < 1 ? (
              <g key={k}>
                <circle cx={280} cy={lerp(110, 240, p)} r={16} fill={`${ITEM}66`} stroke={ITEM} strokeWidth={3} />
                <T x={280} y={lerp(110, 240, p) + 7} text="€" size={18} color={ITEM} />
              </g>
            ) : null;
          })}
          <Arrow x1={430} y1={120} x2={430} y2={230} p={seg(a, 0.1, 0.6)} color={c} w={4} />
          <circle cx={280} cy={310} r={18} fill={`${c}${a > 0.8 ? '66' : '18'}`} stroke={c} strokeWidth={3} />
          <T x={130} y={150} text="拿进来" size={26} color={c} op={fade(0.6)} />
        </g>
      );
    }
    // ---- teil:桌旁坐进来一个人 ----
    case 'teil': {
      const m = seg(a, 0.1, 0.75);
      return (
        <g>
          <Ground />
          <rect x={110} y={GY - 90} width={340} height={10} rx={3} fill={GREY} />
          <line x1={280} y1={GY - 80} x2={280} y2={GY} stroke={GREY} strokeWidth={4} />
          <Chair x={140} y={GY - 44} />
          <Seated x={140} y={GY - 48} color={GREY} />
          <Chair x={260} y={GY - 44} />
          <Seated x={260} y={GY - 48} color={GREY} />
          <Chair x={380} y={GY - 44} op={0.6} />
          <Seated x={lerp(500, 380, m)} y={GY - 48} color={c} op={seg(a, 0, 0.2)} />
          <T x={280} y={140} text="加入进来" size={26} color={c} op={fade(0.6)} />
        </g>
      );
    }
    // ---- wahr:眼睛收到远处的信号 ----
    case 'wahr': {
      const lit = seg(a, 0.75, 0.95);
      return (
        <g>
          <path d="M100 230 Q170 170 240 230 Q170 290 100 230 Z" fill={`${c}${lit > 0 ? '22' : '00'}`} stroke={c} strokeWidth={4} />
          <circle cx={170} cy={230} r={lerp(14, 20, lit)} fill={c} />
          {[0, 1, 2].map((k) => {
            const p = seg(a, 0.1 + k * 0.15, 0.6 + k * 0.15);
            const x = lerp(470, 270, p);
            return p > 0 && (p < 1 || k === 2) ? (
              <path key={k} d={`M${x} 180 Q${x - 30} 230 ${x} 280`} fill="none" stroke={ITEM} strokeWidth={4} strokeLinecap="round" opacity={1 - p * 0.4} />
            ) : null;
          })}
          <circle cx={500} cy={230} r={14} fill={`${ITEM}66`} stroke={ITEM} strokeWidth={3} />
          <T x={280} y={340} text="感知到" size={26} color={c} op={fade(0.7)} />
        </g>
      );
    }
    // ---- vor:拿起待办清单,准备动手 ----
    case 'vor': {
      const m = seg(a, 0.1, 0.6);
      const chk = seg(a, 0.65, 0.9);
      const s = lerp(0.7, 1, m);
      return (
        <g>
          <g transform={`translate(${lerp(420, 280, m)},${lerp(270, 220, m)}) scale(${s})`}>
            <rect x={-90} y={-110} width={180} height={220} rx={10} fill={COLORS.bgDeep} stroke={c} strokeWidth={3} />
            <rect x={-30} y={-122} width={60} height={20} rx={5} fill={GREY} />
            {[0, 1, 2].map((k) => (
              <g key={k}>
                <rect x={-66} y={-70 + k * 56} width={26} height={26} rx={4} fill="none" stroke={GREY} strokeWidth={2.5} />
                <line x1={-26} y1={-57 + k * 56} x2={62} y2={-57 + k * 56} stroke={GREY} strokeWidth={4} strokeLinecap="round" />
              </g>
            ))}
            <path d="M-62 -58 L-54 -50 L-42 -68" fill="none" stroke={c} strokeWidth={4} strokeLinecap="round"
              pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - chk} />
          </g>
          <T x={480} y={120} text="着手" size={26} color={c} op={fade(0.6)} />
        </g>
      );
    }
    // ---- mit:出门时带上雨伞 ----
    case 'mit': {
      const m = seg(a, 0.1, 0.85);
      const px = lerp(140, 400, m);
      return (
        <g>
          <Ground />
          <rect x={60} y={GY - 160} width={60} height={160} fill="none" stroke={GREY} strokeWidth={3} />
          <Person x={px} y={GY} color={c} arm="side" />
          <Umbrella x={px + 34} y={GY - 72} />
          <Arrow x1={200} y1={140} x2={420} y2={140} p={seg(a, 0.1, 0.7)} color={c} w={4} />
          <T x={310} y={110} text="带上一起走" size={26} color={c} op={fade(0.6)} />
        </g>
      );
    }
    // ---- zu:柱子一节节往上长 ----
    case 'zu': {
      const g = seg(a, 0.1, 0.8);
      const H = [70, 110, 150, lerp(150, 250, g)];
      return (
        <g>
          <Ground />
          {H.map((h, k) => (
            <rect key={k} x={130 + k * 80} y={GY - h} width={56} height={h} rx={4}
              fill={k === 3 ? `${c}55` : `${GREY}33`} stroke={k === 3 ? c : GREY} strokeWidth={3} />
          ))}
          <Arrow x1={470} y1={GY - 60} x2={470} y2={GY - 240} p={seg(a, 0.1, 0.7)} color={c} w={4} />
          <T x={200} y={130} text="增加" size={26} color={c} op={fade(0.6)} />
        </g>
      );
    }
    // ---- fest:警察抓住小偷 ----
    case 'fest': {
      const m = seg(a, 0.1, 0.6);
      const grab = seg(a, 0.6, 0.8);
      return (
        <g>
          <Ground />
          <Person x={400} y={GY} color={GREY} arm="up" />
          <Person x={lerp(130, 330, m)} y={GY} color={c} arm="side" />
          <rect x={lerp(130, 330, m) - 16} y={GY - 130} width={32} height={10} rx={3} fill={c} />
          <circle cx={372} cy={GY - 78} r={12} fill="none" stroke={ITEM} strokeWidth={4} opacity={grab} />
          <T x={260} y={140} text="抓住" size={26} color={c} op={fade(0.7)} />
        </g>
      );
    }
    // ---- zurück:把东西拿回柜台 ----
    case 'zurueck': {
      const m = seg(a, 0.1, 0.75);
      return (
        <g>
          <Ground />
          <rect x={70} y={GY - 100} width={170} height={100} rx={6} fill={`${GREY}22`} stroke={GREY} strokeWidth={3} />
          <Person x={lerp(470, 330, m)} y={GY} color={c} arm="sideL" />
          <Crate x={lerp(436, 190, m)} y={lerp(GY - 66, GY - 100, m)} s={0.7} />
          <Arrow x1={470} y1={150} x2={270} y2={150} p={seg(a, 0.1, 0.7)} color={c} w={4} />
          <T x={370} y={120} text="拿回去" size={26} color={c} op={fade(0.6)} />
        </g>
      );
    }
    // ---- weg:把桌上的东西拿走 ----
    case 'weg': {
      const m = seg(a, 0.1, 0.8);
      return (
        <g>
          <Ground />
          <rect x={120} y={GY - 110} width={220} height={10} rx={3} fill={GREY} />
          <line x1={140} y1={GY - 100} x2={140} y2={GY} stroke={GREY} strokeWidth={4} />
          <line x1={320} y1={GY - 100} x2={320} y2={GY} stroke={GREY} strokeWidth={4} />
          <Crate x={230} y={GY - 110} s={0.8} color={GREY} dashed op={m} />
          <Crate x={lerp(230, 480, m)} y={lerp(GY - 110, GY - 190, m)} s={0.8} op={1 - seg(a, 0.7, 0.95) * 0.8} />
          <Arrow x1={280} y1={130} x2={480} y2={130} p={seg(a, 0.1, 0.7)} color={c} w={4} />
          <T x={230} y={110} text="拿走" size={26} color={c} op={fade(0.6)} />
        </g>
      );
    }
    // ---- hin:下雨了,只好接受 ----
    case 'hin': {
      const rain = (a * 6) % 1;
      return (
        <g>
          <Ground />
          {Array.from({ length: 9 }, (_, k) => {
            const y = 90 + ((rain * 160 + k * 37) % 160);
            return <line key={k} x1={110 + k * 42} y1={y} x2={104 + k * 42} y2={y + 22} stroke={COLORS.stem} strokeWidth={3} strokeLinecap="round" opacity={0.7} />;
          })}
          <Person x={280} y={GY} color={c} arm={a > 0.4 ? 'up' : 'down'} />
          <T x={280} y={GY - 140} text={a > 0.5 ? '…' : ''} size={30} color={c} />
          <T x={430} y={GY - 40} text="只好接受" size={26} color={c} op={fade(0.6)} />
        </g>
      );
    }
    // ---- entgegen:迎上去接过一封信 ----
    case 'entgegen': {
      const m = seg(a, 0.1, 0.75);
      return (
        <g>
          <Ground />
          <Person x={lerp(110, 220, m)} y={GY} color={c} arm="side" />
          <Person x={lerp(470, 360, m)} y={GY} color={GREY} arm="sideL" />
          <g transform={`translate(${lerp(436, 290, m)},${GY - 92})`}>
            <rect x={-26} y={-17} width={52} height={34} rx={3} fill="#DCE6F0" stroke={ITEM} strokeWidth={2.5} />
            <path d="M-26 -17 L0 4 L26 -17" fill="none" stroke={ITEM} strokeWidth={2.5} />
          </g>
          <Arrow x1={110} y1={150} x2={260} y2={150} p={seg(a, 0.1, 0.6)} color={c} w={4} />
          <Arrow x1={470} y1={150} x2={320} y2={150} p={seg(a, 0.1, 0.6)} color={GREY} w={4} />
          <T x={290} y={110} text="迎上去接" size={26} color={c} op={fade(0.6)} />
        </g>
      );
    }
    // ---- heraus:从抽屉里取出来 ----
    case 'heraus': {
      const d = seg(a, 0.1, 0.45);
      const up = seg(a, 0.5, 0.9);
      const dx = lerp(0, 90, d);
      return (
        <g>
          <Ground />
          <rect x={120} y={200} width={220} height={160} rx={6} fill={`${GREY}22`} stroke={GREY} strokeWidth={3} />
          <rect x={130 + dx} y={220} width={200} height={60} rx={4} fill={COLORS.bgDeep} stroke={c} strokeWidth={3} />
          <rect x={215 + dx} y={244} width={30} height={8} rx={3} fill={c} />
          <Crate x={300 + dx} y={lerp(240, 150, up)} s={0.6} op={seg(a, 0.4, 0.5)} />
          <Arrow x1={460} y1={250} x2={460} y2={130} p={up} color={c} w={4} />
          <T x={200} y={130} text="取出来" size={26} color={c} op={fade(0.6)} />
        </g>
      );
    }
    default:
      return null;
  }
};
