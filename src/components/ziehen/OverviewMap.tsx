import React from 'react';
import {COLORS} from '../../theme';
import {ARTICLE_COLOR, ZIEHEN_PIPES, type ZiehenPipe} from '../../data/ziehen';
import {Car, T} from './parts';

// ============ A 区总览:ziehen 位于中央,10 根管道朝各自含义的方向弯出 ============
// 局部坐标 1600×900。

export type PipeVis = {
  draw: number; // 0..1 管身伸出
  light: number; // 0..1 亮度(0.4 = 默认暗,1 = 当前,0.7 = 已讲过)
  label: number; // 动词标签淡入
  noun: number; // 名词淡入(S3c)
};

const MACHINE = {x: 710, y: 390, w: 180, h: 120};

// 管末端的小图标(靶心 / 门 / 车库 / 墙):只在总览里以小尺寸暗示,放大后才展开成场景
const EndIcon: React.FC<{pipe: ZiehenPipe}> = ({pipe}) => {
  const c = pipe.color;
  switch (pipe.id) {
    case 'an':
      return (
        <g>
          <circle cx={1112} cy={250} r={18} fill="none" stroke={c} strokeWidth={3} />
          <circle cx={1112} cy={250} r={7} fill={c} />
        </g>
      );
    case 'zu':
      return <rect x={1098} y={612} width={12} height={56} fill={c} />;
    case 'ein':
      return <rect x={150} y={375} width={248} height={130} rx={8} fill={`${c}10`} stroke={c} strokeWidth={2} strokeDasharray="7 5" />;
    case 'aus':
      return <path d="M560 332H690" stroke={c} strokeWidth={3} strokeDasharray="8 5" />;
    default:
      return null;
  }
};

const PipeShape: React.FC<{pipe: ZiehenPipe; vis: PipeVis}> = ({pipe, vis}) => {
  const c = pipe.color;
  const fast = pipe.tempo === 'fast';
  const thick = fast ? 12 : 20;
  const p = vis.draw;
  const common = {fill: 'none', strokeLinejoin: 'round' as const};
  return (
    <g opacity={vis.light}>
      {fast ? (
        <g opacity={p}>
          <path d={pipe.path} {...common} stroke={c} strokeOpacity={0.25} strokeWidth={thick} />
          <path d={pipe.path} {...common} stroke={c} strokeWidth={2} strokeDasharray="8 6" />
        </g>
      ) : pipe.double ? (
        <g>
          <path d={pipe.path} {...common} stroke={c} strokeWidth={30} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} />
          <path d={pipe.path} {...common} stroke={COLORS.bg} strokeWidth={20} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} />
        </g>
      ) : (
        <g>
          <path d={pipe.path} {...common} stroke={c} strokeOpacity={0.3} strokeWidth={thick} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} />
          <path d={pipe.path} {...common} stroke={c} strokeWidth={3} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} />
        </g>
      )}
      {p > 0.98 && (
        <polygon
          points="-12,-6 0,0 -12,6"
          fill={COLORS.ink}
          transform={`translate(${pipe.end.x},${pipe.end.y}) rotate(${pipe.end.angle})`}
        />
      )}
      <g opacity={p}>
        <EndIcon pipe={pipe} />
      </g>
      {/* 管身上的前缀胶囊 */}
      <g opacity={p}>
        <rect
          x={pipe.capsule.x - 40} y={pipe.capsule.y - 15} width={80} height={30} rx={15}
          fill={COLORS.bgDeep} stroke={c} strokeWidth={fast ? 1.5 : 2.5} strokeDasharray={fast ? '4 3' : undefined}
        />
        <T x={pipe.capsule.x} y={pipe.capsule.y + 6} text={pipe.prefix} size={fast ? 15 : 17} color={c} />
      </g>
    </g>
  );
};

const PipeLabel: React.FC<{pipe: ZiehenPipe; vis: PipeVis}> = ({pipe, vis}) => {
  const {x, y, anchor} = pipe.label;
  const fast = pipe.tempo === 'fast';
  const size = fast ? 20 : 24;
  const noun = pipe.noun;
  const art = noun ? ARTICLE_COLOR[noun.article] : COLORS.inkDim;
  return (
    <g>
      <text x={x} y={y} fontSize={size} textAnchor={anchor} fontWeight={600} opacity={vis.label * (0.45 + 0.55 * vis.light)}>
        <tspan fill={pipe.color} fontWeight={800}>{pipe.prefix}</tspan>
        <tspan fill={COLORS.ink}>ziehen</tspan>
      </text>
      <text x={x} y={y + 28} fontSize={size - 2} textAnchor={anchor} opacity={vis.noun}>
        {noun ? (
          <>
            <tspan fill={art} fontWeight={800}>{noun.article} </tspan>
            <tspan fill={COLORS.ink}>{noun.text}</tspan>
          </>
        ) : (
          <tspan fill={COLORS.inkDim}>— 没有名词</tspan>
        )}
      </text>
    </g>
  );
};

export const OverviewMap: React.FC<{vis: PipeVis[]; machine: number}> = ({vis, machine}) => (
  <g>
    {ZIEHEN_PIPES.map((p, i) => (
      <PipeShape key={p.id} pipe={p} vis={vis[i]} />
    ))}
    {/* 机床 */}
    <g opacity={machine}>
      <rect x={MACHINE.x} y={MACHINE.y} width={MACHINE.w} height={MACHINE.h} rx={12} fill={COLORS.bgDeep} stroke={COLORS.stem} strokeWidth={3} />
      <T x={800} y={438} text="ziehen" size={30} color={COLORS.stem} />
      <Car cx={800} cy={496} s={0.9} color={COLORS.stem} />
    </g>
    {ZIEHEN_PIPES.map((p, i) => (
      <PipeLabel key={p.id} pipe={p} vis={vis[i]} />
    ))}
  </g>
);
