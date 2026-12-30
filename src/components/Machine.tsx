import React from 'react';
import {useCurrentFrame, interpolate} from 'remotion';
import {COLORS, FONT} from '../theme';
import type {MachineVariant} from '../data/prefixes';

const loop = (frame: number, T: number) => (frame % T) / T;
const seg = (t: number, a: number, b: number) =>
  interpolate(t, [a, b], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
const ease = (x: number) => x * x * (3 - 2 * x);
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;

const LINE = {stroke: COLORS.line, strokeWidth: 3.5, fill: 'none', strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const};
const THIN = {stroke: COLORS.line, strokeWidth: 2, opacity: 0.5, fill: 'none'};

// 标准工件:工厂里唯一的"东西",所有含义都靠它移动
export const Block: React.FC<{x: number; y: number; s?: number; color?: string; op?: number}> = ({
  x, y, s = 30, color = COLORS.stem, op = 1,
}) => (
  <g transform={`translate(${x}, ${y})`} opacity={op}>
    <rect x={-s / 2} y={-s} width={s} height={s} rx={4} fill={`${color}22`} stroke={color} strokeWidth={3} />
    <line x1={-s / 2} y1={-s / 2} x2={s / 2} y2={-s / 2} stroke={color} strokeWidth={1.5} opacity={0.6} />
  </g>
);

export const MACHINE_INFO: Record<MachineVariant, {name: string; zh: string}> = {
  setzen: {name: 'SETZEN', zh: '放置'},
  nehmen: {name: 'NEHMEN', zh: '拿取'},
  ziehen: {name: 'ZIEHEN', zh: '拉拽'},
  tragen: {name: 'TRAGEN', zh: '搬运'},
  fallen: {name: 'FALLEN', zh: '落下'},
  halten: {name: 'HALTEN', zh: '持停'},
  denken: {name: 'DENKEN', zh: '思考'},
  stehen: {name: 'STEHEN', zh: '站立'},
  generic: {name: 'WERK', zh: '加工'},
};

const Body: React.FC<{nr: string; name: string; zh: string; dim?: boolean}> = ({nr, name, zh, dim}) => (
  <g opacity={dim ? 0.35 : 1}>
    {/* 机身 */}
    <rect x={60} y={120} width={270} height={150} rx={14} {...LINE} />
    <line x1={84} y1={270} x2={84} y2={292} {...LINE} />
    <line x1={306} y1={270} x2={306} y2={292} {...LINE} />
    <line x1={48} y1={292} x2={420} y2={292} {...LINE} opacity={0.55} />
    {/* 散热栅 */}
    <line x1={222} y1={146} x2={306} y2={146} {...THIN} />
    <line x1={222} y1={160} x2={306} y2={160} {...THIN} />
    <line x1={222} y1={174} x2={306} y2={174} {...THIN} />
    {/* 铆钉 */}
    {[[74, 134], [316, 134], [74, 256], [316, 256]].map(([bx, by], i) => (
      <circle key={i} cx={bx} cy={by} r={4.5} {...THIN} />
    ))}
    {/* 左侧管道接口 */}
    <rect x={42} y={186} width={18} height={38} rx={4} {...LINE} />
    {/* 铭牌 Typenschild */}
    <rect x={96} y={166} width={158} height={88} rx={6} fill={COLORS.bgDeep} stroke={COLORS.line} strokeWidth={2.5} />
    <text x={175} y={192} textAnchor="middle" fontFamily={FONT.mono} fontSize={15} fill={COLORS.inkDim} letterSpacing={3}>{nr}</text>
    <text x={175} y={222} textAnchor="middle" fontFamily={FONT.sans} fontWeight={900} fontSize={27} fill={COLORS.ink}>{name}</text>
    <text x={175} y={248} textAnchor="middle" fontFamily={FONT.sans} fontSize={19} fill={COLORS.inkDim}>{zh} · Werk</text>
  </g>
);

// 各词干变体的"标准工件循环":机器用动作演示自己的词义
const Arm: React.FC<{variant: MachineVariant; f: number}> = ({variant, f}) => {
  switch (variant) {
    case 'setzen': {
      // 抓臂:抓方块 → 放到基座 → 松爪 → 返回
      const t = loop(f, 150);
      const pGo = ease(seg(t, 0, 0.3));
      const pDown = ease(seg(t, 0.3, 0.44));
      const pOpen = seg(t, 0.44, 0.52);
      const pBack = ease(seg(t, 0.54, 0.82));
      const gx = t < 0.3 ? lerp(150, 352, pGo) : t < 0.54 ? 352 : lerp(352, 150, pBack);
      const gy = t < 0.3 ? lerp(74, 104, pGo) : t < 0.44 ? lerp(104, 208, pDown) : t < 0.54 ? 208 : lerp(208, 74, pBack);
      const blockPos = t < 0.44 ? {x: gx, y: gy + 4} : {x: 352, y: 238};
      return (
        <g>
          {/* 基座 */}
          <rect x={320} y={238} width={64} height={32} rx={5} {...LINE} />
          <Block x={blockPos.x} y={blockPos.y} />
          <line x1={210} y1={112} x2={gx} y2={gy} {...LINE} strokeWidth={5} />
          {/* 抓爪 */}
          <rect x={gx - 14 - pOpen * 12} y={gy} width={12} height={16} rx={3} {...LINE} />
          <rect x={gx + 2 + pOpen * 12} y={gy} width={12} height={16} rx={3} {...LINE} />
        </g>
      );
    }
    case 'nehmen': {
      // 门架抓钳:抓起 → 吊运 → 投入料槽
      const t = loop(f, 170);
      const pGo = ease(seg(t, 0, 0.3));
      const pDown = ease(seg(t, 0.3, 0.42));
      const pUp = ease(seg(t, 0.5, 0.6));
      const pLeft = ease(seg(t, 0.6, 0.85));
      const tx = t < 0.6 ? lerp(110, 352, pGo) : lerp(352, 110, pLeft);
      const ty = t < 0.3 ? 66 : t < 0.42 ? lerp(66, 196, pDown) : t < 0.5 ? 196 : t < 0.6 ? lerp(196, 66, pUp) : 66;
      const holding = t >= 0.5 && t < 0.85;
      const dropped = t >= 0.85;
      const clawOpen = 1 - seg(t, 0.42, 0.5) + seg(t, 0.85, 0.92);
      return (
        <g>
          {/* 门架立柱 + 顶梁 */}
          <line x1={84} y1={40} x2={84} y2={120} {...LINE} strokeWidth={4} />
          <line x1={316} y1={40} x2={316} y2={120} {...LINE} strokeWidth={4} />
          <line x1={70} y1={40} x2={400} y2={40} {...LINE} strokeWidth={5} />
          <rect x={330} y={206} width={64} height={32} rx={5} {...LINE} />
          {/* 料槽 */}
          <rect x={64} y={206} width={92} height={32} rx={5} {...LINE} />
          {!holding && !dropped && <Block x={352} y={206} op={t < 0.42 ? 1 : 0} />}
          {holding && <Block x={tx} y={ty + 16} />}
          {dropped && <Block x={110} y={206} />}
          {/* 吊索 + 抓钳 */}
          <line x1={tx} y1={40} x2={tx} y2={ty} {...LINE} strokeWidth={3} />
          <rect x={tx - 16 - clawOpen * 10} y={ty} width={13} height={15} rx={3} {...LINE} />
          <rect x={tx + 3 + clawOpen * 10} y={ty} width={13} height={15} rx={3} {...LINE} />
          <rect x={tx - 14} y={ty - 12} width={28} height={12} rx={3} fill={COLORS.bgDeep} stroke={COLORS.line} strokeWidth={2.5} />
        </g>
      );
    }
    case 'ziehen': {
      // 绞盘:绳索把方块拉向机器
      const t = loop(f, 150);
      const p = ease(seg(t, 0.05, 0.72));
      const bx = lerp(370, 150, p);
      const spin = f * 5;
      return (
        <g>
          <circle cx={120} cy={78} r={24} {...LINE} />
          <circle cx={120} cy={78} r={15} {...LINE} strokeDasharray="6 6" opacity={0.8}
            transform={`rotate(${spin} 120 78)`} />
          <path d={`M120 102 Q ${lerp(260, 180, p)} ${lerp(200, 150, p)} ${bx} 200`} {...LINE} strokeWidth={3} strokeDasharray="none" opacity={0.85} />
          <Block x={bx} y={232} />
          <rect x={64} y={200} width={92} height={32} rx={5} {...LINE} />
        </g>
      );
    }
    case 'tragen': {
      // 整机驮运:车轮转动,地面后退
      const roll = f * 7;
      return (
        <g>
          <Block x={190} y={120} s={36} color={COLORS.prefix.vor} />
          {/* 车轮 */}
          {[[130, 276], [270, 276]].map(([wx, wy], i) => (
            <g key={i} transform={`rotate(${roll} ${wx} ${wy})`}>
              <circle cx={wx} cy={wy} r={20} {...LINE} />
              <line x1={wx - 13} y1={wy} x2={wx + 13} y2={wy} {...THIN} />
              <line x1={wx} y1={wy - 13} x2={wx} y2={wy + 13} {...THIN} />
            </g>
          ))}
          {/* 后退的地面 */}
          {[0, 1, 2, 3, 4].map((i) => {
            const x = ((i * 70 - f * 8) % 380 + 380) % 380 + 30;
            return <line key={i} x1={x} y1={302} x2={x + 26} y2={302} {...LINE} strokeWidth={2.5} opacity={0.5} />;
          })}
        </g>
      );
    }
    case 'halten': {
      // 夹钳:工件在抖,机器不动
      const jx = Math.sin(f / 3) * 2.5;
      return (
        <g>
          <line x1={140} y1={60} x2={320} y2={60} {...LINE} strokeWidth={5} />
          <line x1={196} y1={60} x2={196} y2={150} {...LINE} strokeWidth={5} />
          <line x1={284} y1={60} x2={284} y2={150} {...LINE} strokeWidth={5} />
          <rect x={186} y={150} width={20} height={26} rx={4} {...LINE} />
          <rect x={274} y={150} width={20} height={26} rx={4} {...LINE} />
          <Block x={240 + jx} y={208} s={40} />
          <rect x={170} y={208} width={140} height={30} rx={5} {...LINE} />
        </g>
      );
    }
    case 'fallen': {
      // 右侧落料斗:底门打开 → 方块沿重力坠落至接料台 → 关门
      const t = loop(f, 140);
      const open = seg(t, 0, 0.16) - seg(t, 0.7, 0.86);
      const fp = seg(t, 0.16, 0.5);
      const fy = lerp(124, 238, fp * fp);
      const landed = t >= 0.5;
      return (
        <g>
          {/* 支架连到机身 */}
          <line x1={330} y1={102} x2={346} y2={102} {...LINE} />
          <line x1={330} y1={120} x2={330} y2={102} {...LINE} />
          {/* 落料斗左右壁 */}
          <path d="M346 72 L346 126 M406 72 L406 126" {...LINE} />
          {/* 底门(绕左铰链向下打开) */}
          <rect x={346} y={126} width={60} height={10} rx={3} {...LINE}
            transform={`rotate(${open * 74} 346 131)`} />
          {/* 坠落虚线导轨 */}
          <line x1={376} y1={140} x2={376} y2={232} {...THIN} strokeDasharray="5 7" />
          {/* 工件 */}
          {t < 0.16 && <Block x={376} y={124} />}
          {!landed && t >= 0.16 && <Block x={376} y={fy} />}
          {landed && <Block x={376} y={238} />}
          {/* 接料台(紧贴机身右侧地面,不压铭牌) */}
          <rect x={338} y={238} width={76} height={28} rx={5} {...LINE} />
        </g>
      );
    }
    case 'denken': {
      // 头顶齿轮舱:问题进,方案出
      const t = loop(f, 120);
      const spin = f * 4;
      const pop = seg(t, 0.72, 0.85);
      return (
        <g>
          <path d="M150 120 A 80 62 0 0 1 310 120" {...LINE} />
          <g transform={`rotate(${spin} 230 88)`}>
            <circle cx={230} cy={88} r={26} {...LINE} strokeDasharray="10 8" />
          </g>
          <circle cx={230} cy={88} r={9} {...LINE} strokeWidth={4} />
          <text x={230} y={96} textAnchor="middle" fontFamily={FONT.sans} fontWeight={900} fontSize={26}
            fill={COLORS.ge} opacity={0.95}>?</text>
          {pop > 0 && (
            <g opacity={1 - pop}>
              <Block x={lerp(230, 380, pop)} y={lerp(88, 88, pop)} s={22} color={COLORS.ge} />
            </g>
          )}
        </g>
      );
    }
    case 'stehen': {
      // 立柱:方块站得稳,轻微摇晃后回正
      const wob = Math.sin(f / 17) * 3;
      return (
        <g>
          <line x1={360} y1={292} x2={360} y2={132} {...LINE} strokeWidth={6} />
          <g transform={`rotate(${wob} 360 132)`}>
            <Block x={360} y={132} s={38} />
          </g>
          <path d="M330 292 L390 292" {...LINE} strokeWidth={4} />
        </g>
      );
    }
    default:
      return null;
  }
};

// 完整机床:机身 + 铭牌 + 动作演示循环
export const Machine: React.FC<{
  variant: MachineVariant;
  nr?: string;
  style?: React.CSSProperties;
}> = ({variant, nr = 'WERK 01', style}) => {
  const info = MACHINE_INFO[variant];
  return (
    <svg width={460} height={300} viewBox="0 0 460 300" style={style}>
      <Arm variant={variant} f={useCurrentFrame()} />
      <Body nr={nr} name={info.name} zh={info.zh} />
    </svg>
  );
};
