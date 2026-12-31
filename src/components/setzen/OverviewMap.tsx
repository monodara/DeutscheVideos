import React from 'react';
import {COLORS} from '../../theme';
import {ARTICLE_COLOR, A_PIPES, type SetzenNoun, type SetzenPipe} from '../../data/setzen';
import {Chair, Seated, T} from './parts';

// ============ A 区总览:setzen 位于中央,11 根管道朝各自含义的方向弯出 ============
// 局部坐标 1600×900。几何见 src/data/setzen.ts 的 GEOM。改编自 E08 的同名组件:
// 收尾时标签第二行同时列出两个名词(der 蓝、die 红,没有的画"—"),漂移的名词随 drift 变金色。

export type PipeVis = {
  draw: number; // 0..1 管身伸出
  light: number; // 0..1 亮度(0.4 = 默认暗,1 = 当前,0.7 = 已讲过)
  label: number; // 动词标签淡入
  noun: number; // 名词淡入(S3 收尾)
  drift: number; // 漂移名词变金色(S3 收尾最后一句)
};

const MACHINE = {x: 710, y: 390, w: 180, h: 120};

const PipeShape: React.FC<{pipe: SetzenPipe; vis: PipeVis}> = ({pipe, vis}) => {
  const c = pipe.color;
  const g = pipe.geom!;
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

const NounSpan: React.FC<{n?: SetzenNoun; drift: number}> = ({n, drift}) =>
  n ? (
    <tspan fill={n.drift && drift > 0.5 ? COLORS.ge : ARTICLE_COLOR[n.article]} fontWeight={800}>{n.text}</tspan>
  ) : (
    <tspan fill={COLORS.inkDim}>—</tspan>
  );

const PipeLabel: React.FC<{pipe: SetzenPipe; vis: PipeVis}> = ({pipe, vis}) => {
  const {x, y, anchor} = pipe.geom!.label;
  const fast = pipe.tempo === 'fast';
  const size = fast ? 20 : 24;
  return (
    <g>
      <text x={x} y={y} fontSize={size} textAnchor={anchor} fontWeight={600} opacity={vis.label * (0.45 + 0.55 * vis.light)}>
        <tspan fill={pipe.color} fontWeight={800}>{pipe.prefix}</tspan>
        <tspan fill={COLORS.ink}>setzen</tspan>
      </text>
      <text x={x} y={y + 27} fontSize={size - 4} textAnchor={anchor} opacity={vis.noun}>
        <NounSpan n={pipe.satz} drift={vis.drift} />
        <tspan fill={COLORS.inkDim}> · </tspan>
        <NounSpan n={pipe.setzung} drift={vis.drift} />
      </text>
    </g>
  );
};

export const OverviewMap: React.FC<{vis: PipeVis[]; machine: number}> = ({vis, machine}) => (
  <g>
    {A_PIPES.map((p, i) => (
      <PipeShape key={p.id} pipe={p} vis={vis[i]} />
    ))}
    <g opacity={machine}>
      <rect x={MACHINE.x} y={MACHINE.y} width={MACHINE.w} height={MACHINE.h} rx={12} fill={COLORS.bgDeep} stroke={COLORS.stem} strokeWidth={3} />
      <T x={800} y={430} text="setzen" size={30} color={COLORS.stem} />
      <Chair x={790} y={480} s={0.45} />
      <Seated x={790} y={478} s={0.45} color={COLORS.stem} />
    </g>
    {A_PIPES.map((p, i) => (
      <PipeLabel key={p.id} pipe={p} vis={vis[i]} />
    ))}
  </g>
);
