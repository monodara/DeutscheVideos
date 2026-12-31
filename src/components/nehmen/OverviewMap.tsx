import React from 'react';
import { COLORS } from '../../theme';
import { ARTICLE_COLOR, A_PIPES, MAP_C, type NehmenNoun, type NehmenPipe } from '../../data/nehmen';
import { T } from './parts';

// ============ A 区总览:nehmen 位于中央,14 根管道放射状伸出 ============
// 局部坐标 1600×900。几何见 src/data/nehmen.ts 的 geomFor(放射状,方向大致对应含义)。改编自 E09 的同名组件:
// 每根管只有一个名词槽(die);收尾时名词在标签第二行淡入,漂移的变金色,-nehmung 的词尾用绿色标出,少用的变暗。

export type PipeVis = {
  draw: number; // 0..1 管身伸出
  light: number; // 0..1 亮度(0.4 = 默认暗,1 = 当前,0.7 = 已讲过)
  label: number; // 动词标签淡入
  noun: number; // 名词淡入(S3 收尾)
  drift: number; // 漂移名词变金色(S3 收尾)
  rare: number; // 少用名词变暗(S3 收尾最后一句)
};

const MACHINE = { x: MAP_C.x - 90, y: MAP_C.y - 60, w: 180, h: 120 };

const PipeShape: React.FC<{ pipe: NehmenPipe; vis: PipeVis }> = ({ pipe, vis }) => {
  const c = pipe.color;
  const g = pipe.geom!;
  const fast = pipe.tempo === 'fast';
  const thick = fast ? 12 : 18;
  const p = vis.draw;
  const common = { fill: 'none', strokeLinecap: 'round' as const };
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

// 名词:漂移的变金色;-nehmung 的词尾标绿;少用的在 rare 句变暗
const NounSpan: React.FC<{ n: NehmenNoun; vis: PipeVis }> = ({ n, vis }) => {
  const base = n.drift && vis.drift > 0.5 ? COLORS.ge : ARTICLE_COLOR[n.article];
  const op = n.rare ? 1 - 0.55 * vis.rare : 1;
  if (n.rule === 'nehmung') {
    const head = n.text.slice(0, n.text.length - 'nehmung'.length);
    return (
      <tspan opacity={op} fontWeight={800}>
        <tspan fill={base}>{head}</tspan>
        <tspan fill={COLORS.suffix}>nehmung</tspan>
      </tspan>
    );
  }
  return (
    <tspan fill={base} fontWeight={800} opacity={op}>{n.text}</tspan>
  );
};

const PipeLabel: React.FC<{ pipe: NehmenPipe; vis: PipeVis }> = ({ pipe, vis }) => {
  const { x, y, anchor } = pipe.geom!.label;
  const fast = pipe.tempo === 'fast';
  const size = fast ? 20 : 24;
  return (
    <g>
      <text x={x} y={y} fontSize={size} textAnchor={anchor} fontWeight={600} opacity={vis.label * (0.45 + 0.55 * vis.light)}>
        <tspan fill={pipe.color} fontWeight={800}>{pipe.prefix}</tspan>
        <tspan fill={COLORS.ink}>nehmen</tspan>
      </text>
      <text x={x} y={y + 27} fontSize={size - 4} textAnchor={anchor} opacity={vis.noun}>
        <NounSpan n={pipe.noun} vis={vis} />
      </text>
    </g>
  );
};

// 机器图标:一只手往上提起一个箱子(nehmen = 拿起来)
const MachineIcon: React.FC = () => (
  <g transform={`translate(${MAP_C.x},${MAP_C.y + 48})`}>
    <rect x={-16} y={-26} width={32} height={26} rx={4} fill={`${COLORS.ge}44`} stroke={COLORS.ge} strokeWidth={2.5} />
    <path d="M-26 -12 Q-26 -36 0 -36 Q26 -36 26 -12" fill="none" stroke={COLORS.stem} strokeWidth={3} strokeLinecap="round" />
    <line x1={0} y1={-36} x2={0} y2={-46} stroke={COLORS.stem} strokeWidth={3} strokeLinecap="round" />
  </g>
);

export const OverviewMap: React.FC<{ vis: PipeVis[]; machine: number }> = ({ vis, machine }) => (
  <g>
    {A_PIPES.map((p, i) => (
      <PipeShape key={p.id} pipe={p} vis={vis[i]} />
    ))}
    <g opacity={machine}>
      <rect x={MACHINE.x} y={MACHINE.y} width={MACHINE.w} height={MACHINE.h} rx={12} fill={COLORS.bgDeep} stroke={COLORS.stem} strokeWidth={3} />
      <T x={MAP_C.x} y={MAP_C.y - 18} text="nehmen" size={30} color={COLORS.stem} />
      <MachineIcon />
    </g>
    {A_PIPES.map((p, i) => (
      <PipeLabel key={p.id} pipe={p} vis={vis[i]} />
    ))}
  </g>
);
