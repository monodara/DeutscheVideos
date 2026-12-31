import React from 'react';
import {COLORS} from '../../theme';
import {ARTICLE_COLOR, STELLEN_PIPES, type StellenPipe} from '../../data/stellen';
import {Person, T} from './parts';

// ============ A 区总览:stellen 位于中央,11 根管道朝各自含义的方向弯出 ============
// 局部坐标 1600×900。几何见 src/data/stellen.ts 的 GEOM。

export type PipeVis = {
  draw: number; // 0..1 管身伸出
  light: number; // 0..1 亮度(0.4 = 默认暗,1 = 当前,0.7 = 已讲过)
  label: number; // 动词标签淡入
  noun: number; // 名词淡入(S3 收尾)
};

const MACHINE = {x: 710, y: 390, w: 180, h: 120};

const PipeShape: React.FC<{pipe: StellenPipe; vis: PipeVis}> = ({pipe, vis}) => {
  const c = pipe.color;
  const g = pipe.geom;
  const fast = pipe.tempo === 'fast';
  const thick = fast ? 12 : 20;
  const p = vis.draw;
  const common = {fill: 'none', strokeLinejoin: 'round' as const};
  return (
    <g opacity={vis.light}>
      {fast ? (
        <g opacity={p}>
          <path d={g.path} {...common} stroke={c} strokeOpacity={0.25} strokeWidth={thick} />
          <path d={g.path} {...common} stroke={c} strokeWidth={2} strokeDasharray="8 6" />
        </g>
      ) : g.double ? (
        <g>
          <path d={g.path} {...common} stroke={c} strokeWidth={30} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} />
          <path d={g.path} {...common} stroke={COLORS.bg} strokeWidth={20} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} />
        </g>
      ) : (
        <g>
          <path d={g.path} {...common} stroke={c} strokeOpacity={0.3} strokeWidth={thick} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} />
          <path d={g.path} {...common} stroke={c} strokeWidth={3} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} />
        </g>
      )}
      {p > 0.98 && (
        <polygon points="-12,-6 0,0 -12,6" fill={COLORS.ink} transform={`translate(${g.end.x},${g.end.y}) rotate(${g.end.angle})`} />
      )}
      <g opacity={p}>
        <rect x={g.capsule.x - 40} y={g.capsule.y - 15} width={80} height={30} rx={15}
          fill={COLORS.bgDeep} stroke={c} strokeWidth={fast ? 1.5 : 2.5} strokeDasharray={fast ? '4 3' : undefined} />
        <T x={g.capsule.x} y={g.capsule.y + 6} text={pipe.prefix} size={fast ? 15 : 17} color={c} />
      </g>
    </g>
  );
};

const PipeLabel: React.FC<{pipe: StellenPipe; vis: PipeVis}> = ({pipe, vis}) => {
  const {x, y, anchor} = pipe.geom.label;
  const fast = pipe.tempo === 'fast';
  const size = fast ? 20 : 24;
  const noun = pipe.noun;
  const art = noun ? ARTICLE_COLOR[noun.article] : COLORS.inkDim;
  return (
    <g>
      <text x={x} y={y} fontSize={size} textAnchor={anchor} fontWeight={600} opacity={vis.label * (0.45 + 0.55 * vis.light)}>
        <tspan fill={pipe.color} fontWeight={800}>{pipe.prefix}</tspan>
        <tspan fill={COLORS.ink}>stellen</tspan>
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
    {STELLEN_PIPES.map((p, i) => (
      <PipeShape key={p.id} pipe={p} vis={vis[i]} />
    ))}
    <g opacity={machine}>
      <rect x={MACHINE.x} y={MACHINE.y} width={MACHINE.w} height={MACHINE.h} rx={12} fill={COLORS.bgDeep} stroke={COLORS.stem} strokeWidth={3} />
      <T x={800} y={432} text="stellen" size={30} color={COLORS.stem} />
      <Person x={786} y={500} s={0.48} color={COLORS.stem} arm="side" />
    </g>
    {STELLEN_PIPES.map((p, i) => (
      <PipeLabel key={p.id} pipe={p} vis={vis[i]} />
    ))}
  </g>
);
