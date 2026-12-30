import React from 'react';
import { useCurrentFrame } from 'remotion';
import { COLORS } from '../../theme';
import { PREFIX_COUNT, S2, prefixesIn } from '../../data/geben';
import { T, clamp01 } from './parts';

// ============ S2 三区地图 ============
// 三块并列面板:A 区(可分离,内含"更多可分"小区)、B 区(不可分离)、C 区(两可,本集为空)。
// 个数与芯片全部来自数据。每个区在对应旁白开始时出现;s2.next 时点亮 A、压暗 B 和 C。局部坐标 1600×900。

const smooth = (x: number): number => {
  const t = clamp01(x);
  return t * t * (3 - 2 * t);
};
const seg = (v: number, a: number, b: number): number => smooth((v - a) / (b - a));

type Chip = { text: string; color: string };

const PW = 480;
const PH = 560;
const PY = 170;
const PX = [40, 560, 1080];
const C_COLOR = COLORS.prefix.durch;

const chipsOf = (zone: 'A' | 'X' | 'B'): Chip[] => prefixesIn(zone).map((p) => ({ text: p.prefix, color: p.color }));

// 芯片网格:每行 4 个
const Chips: React.FC<{ chips: Chip[]; x: number; y: number; start: number; frame: number; w?: number }> = ({ chips, x, y, start, frame, w = 100 }) => (
  <g>
    {chips.map((c, k) => {
      const cp = seg(frame, start + 14 + k * 4, start + 28 + k * 4);
      const cx = x + 22 + (k % 4) * 112 + 50;
      const cy = y + Math.floor(k / 4) * 62 + 22;
      return (
        <g key={c.text} opacity={cp}>
          <rect x={cx - w / 2} y={cy - 22} width={w} height={44} rx={10} fill={`${c.color}26`} stroke={c.color} strokeWidth={2.5} />
          <T x={cx} y={cy + 8} text={c.text} size={c.text.length > 5 ? 20 : 24} color={c.color} />
        </g>
      );
    })}
  </g>
);

const Panel: React.FC<{
  x: number; color: string; zone: string; title: string; count: number; frame: number; start: number;
  dim: number; border: number; dashed?: boolean; desc: [string, string]; children?: React.ReactNode;
}> = ({ x, color, zone, title, count, frame, start, dim, border, dashed, desc, children }) => {
  const p = seg(frame, start, start + 20);
  return (
    <g opacity={p * dim} transform={`translate(0,${(1 - p) * 20})`}>
      <rect x={x} y={PY} width={PW} height={PH} rx={18} fill={COLORS.bgDeep} stroke={color} strokeWidth={border} strokeDasharray={dashed ? '14 8' : undefined} />
      <rect x={x} y={PY} width={PW} height={74} rx={18} fill={`${color}22`} />
      <T x={x + 40} y={PY + 52} text={`${zone} 区`} size={44} color={color} anchor="start" weight={800} />
      <T x={x + 150} y={PY + 50} text={`${title} · ${count}`} size={30} color={COLORS.ink} anchor="start" />
      {children}
      <T x={x + PW / 2} y={PY + 470} text={desc[0]} size={26} color={COLORS.ink} op={seg(frame, start + 30, start + 46)} />
      <T x={x + PW / 2} y={PY + 512} text={desc[1]} size={26} color={COLORS.inkDim} op={seg(frame, start + 38, start + 54)} />
    </g>
  );
};

export const ZoneMapStage: React.FC = () => {
  const frame = useCurrentFrame();
  const f0 = S2.start['s2.next'];
  const focus = seg(frame, f0, f0 + 20); // 0 → 1:点亮 A,压暗 B、C
  const dimOther = 1 - 0.65 * focus;
  const aStart = S2.start['s2.a'];
  const xStart = S2.start['s2.x'];
  const cStart = S2.start['s2.c'];
  const a = chipsOf('A');
  const x = chipsOf('X');
  const xP = seg(frame, xStart, xStart + 18);
  const aRows = Math.ceil(a.length / 4);
  const subY = PY + 110 + aRows * 62 + 14;

  return (
    <g>
      <text x={40} y={64} fontSize={34} fontWeight={800} fill={COLORS.ink} opacity={seg(frame, 0, 15)}>
        E07 · <tspan fill={COLORS.stem}>geben</tspan> 造词厂 · 三区地图
      </text>
      <text x={40} y={96} fontSize={20} fill={COLORS.inkDim} opacity={seg(frame, 6, 22)}>
        {PREFIX_COUNT} 个前缀,按读法分成三个区
      </text>

      {/* A 区:10 个介词前缀 + 更多可分小区 */}
      <Panel x={PX[0]} color={COLORS.stem} zone="A" title="可分离" count={a.length} frame={frame} start={aStart}
        dim={1} border={3 + 2 * focus} desc={['每根管道指向不同方向', '方向就是前缀的意思']}>
        <Chips chips={a} x={PX[0]} y={PY + 110} start={aStart} frame={frame} />
        <g opacity={xP}>
          <rect x={PX[0] + 16} y={subY} width={PW - 32} height={108} rx={12} fill="none" stroke={COLORS.stem} strokeOpacity={0.6} strokeDasharray="8 6" strokeWidth={2} />
          <T x={PX[0] + 32} y={subY + 28} text={`更多可分 · ${x.length}(副词等)`} size={18} weight={600} color={COLORS.inkDim} anchor="start" />
          <Chips chips={x} x={PX[0] + 2} y={subY + 58} start={xStart - 12} frame={frame} />
        </g>
      </Panel>

      <Panel x={PX[1]} color={COLORS.prefix.blackGold} zone="B" title="不可分离" count={prefixesIn('B').length} frame={frame} start={S2.start['s2.b']}
        dim={dimOther} border={3} desc={['像黑盒,看不见内部', '只看进去什么、出来什么']}>
        <Chips chips={chipsOf('B')} x={PX[1]} y={PY + 110} start={S2.start['s2.b']} frame={frame} />
      </Panel>

      {/* C 区:空 */}
      <Panel x={PX[2]} color={C_COLOR} zone="C" title="两可" count={0} frame={frame} start={cStart}
        dim={dimOther} border={3} dashed desc={['本集没有两可前缀', 'über、um 在 geben 里只能不分']}>
        <T x={PX[2] + PW / 2} y={PY + 300} text="0" size={150} color={C_COLOR} weight={800} op={0.35 * seg(frame, cStart + 10, cStart + 30)} />
        <T x={PX[2] + PW / 2} y={PY + 360} text="空" size={30} color={COLORS.inkDim} op={seg(frame, cStart + 20, cStart + 36)} />
      </Panel>
    </g>
  );
};
