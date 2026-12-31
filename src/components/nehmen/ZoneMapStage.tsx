import React from 'react';
import { useCurrentFrame } from 'remotion';
import { COLORS } from '../../theme';
import { PREFIX_COUNT, S2, prefixesIn, type Zone } from '../../data/nehmen';
import { T, clamp01 } from './parts';

// ============ S2 三区地图 ============
// 三块并列面板:A 区(可分离 14,内含"复合前缀"小区放 entgegen / heraus)、B 区(不可分离 4)、C 区(两可,只有 über)。
// 改编自 E09 的同名组件。
// 个数与芯片全部来自数据。每个区在对应旁白开始时出现;s2.next 时点亮 A、压暗 B 和 C。局部坐标 1600×900。

const smooth = (x: number): number => {
  const t = clamp01(x);
  return t * t * (3 - 2 * t);
};
const seg = (v: number, a: number, b: number): number => smooth((v - a) / (b - a));

type Chip = { text: string; color: string };

const PW = 480;
const PH = 640;
const PY = 140;
const PX = [40, 560, 1080];
const C_COLOR = COLORS.prefix.ueber;

const chipsOf = (zone: Zone): Chip[] => prefixesIn(zone).map((p) => ({ text: p.prefix, color: p.color }));

// 芯片网格:每行 4 个
const Chips: React.FC<{ chips: Chip[]; x: number; y: number; start: number; frame: number; w?: number; dashed?: boolean }> = ({ chips, x, y, start, frame, w = 100, dashed }) => (
  <g>
    {chips.map((c, k) => {
      const cp = seg(frame, start + 14 + k * 4, start + 28 + k * 4);
      const cx = x + 22 + (k % 4) * 112 + 50;
      const cy = y + Math.floor(k / 4) * 62 + 22;
      return (
        <g key={c.text} opacity={cp}>
          <rect x={cx - w / 2} y={cy - 22} width={w} height={44} rx={10} fill={`${c.color}26`} stroke={c.color} strokeWidth={2.5}
            strokeDasharray={dashed ? '6 4' : undefined} />
          <T x={cx} y={cy + 8} text={c.text} size={c.text.length > 7 ? 17 : c.text.length > 5 ? 20 : 24} color={c.color} />
        </g>
      );
    })}
  </g>
);

const Panel: React.FC<{
  x: number; color: string; zone: string; title: string; count: number; frame: number; start: number;
  dim: number; border: number; desc: [string, string]; children?: React.ReactNode;
}> = ({ x, color, zone, title, count, frame, start, dim, border, desc, children }) => {
  const p = seg(frame, start, start + 20);
  return (
    <g opacity={p * dim} transform={`translate(0,${(1 - p) * 20})`}>
      <rect x={x} y={PY} width={PW} height={PH} rx={18} fill={COLORS.bgDeep} stroke={color} strokeWidth={border} />
      <rect x={x} y={PY} width={PW} height={74} rx={18} fill={`${color}22`} />
      <T x={x + 40} y={PY + 52} text={`${zone} 区`} size={44} color={color} anchor="start" weight={800} />
      <T x={x + 150} y={PY + 50} text={`${title} · ${count}`} size={30} color={COLORS.ink} anchor="start" />
      {children}
      <T x={x + PW / 2} y={PY + 560} text={desc[0]} size={26} color={COLORS.ink} op={seg(frame, start + 30, start + 46)} />
      <T x={x + PW / 2} y={PY + 602} text={desc[1]} size={26} color={COLORS.inkDim} op={seg(frame, start + 38, start + 54)} />
    </g>
  );
};

export const ZoneMapStage: React.FC = () => {
  const frame = useCurrentFrame();
  const f0 = S2.start['s2.next'];
  const focus = seg(frame, f0, f0 + 20); // 0 → 1:点亮 A,压暗 B、C
  const dimOther = 1 - 0.65 * focus;
  const aStart = S2.start['s2.a'];
  const kStart = S2.start['s2.x'];
  const cStart = S2.start['s2.c'];
  const c2Start = S2.start['s2.c2'];
  const a = chipsOf('A');
  const k = chipsOf('X');
  const kP = seg(frame, kStart, kStart + 18);
  const aRows = Math.ceil(a.length / 4);
  const subY = PY + 110 + aRows * 62 + 14;
  const c = chipsOf('C');

  return (
    <g>
      <text x={40} y={64} fontSize={34} fontWeight={800} fill={COLORS.ink} opacity={seg(frame, 0, 15)}>
        E10 · <tspan fill={COLORS.stem}>nehmen</tspan> 造词厂 · 三区地图
      </text>
      <text x={40} y={96} fontSize={20} fill={COLORS.inkDim} opacity={seg(frame, 6, 22)}>
        {PREFIX_COUNT} 个前缀,按读法分成三个区
      </text>

      {/* A 区:14 个可分前缀 + 复合前缀小区 */}
      <Panel x={PX[0]} color={COLORS.stem} zone="A" title="可分离" count={a.length} frame={frame} start={aStart}
        dim={1} border={3 + 2 * focus} desc={['每根管道指向不同方向', '方向就是前缀的意思']}>
        <Chips chips={a} x={PX[0]} y={PY + 110} start={aStart} frame={frame} />
        <g opacity={kP}>
          <rect x={PX[0] + 16} y={subY} width={PW - 32} height={108} rx={12} fill="none" stroke={COLORS.inkDim} strokeOpacity={0.7} strokeDasharray="8 6" strokeWidth={2} />
          <T x={PX[0] + 32} y={subY + 28} text={`复合前缀 · ${k.length}(也可分)`} size={18} weight={600} color={COLORS.inkDim} anchor="start" />
          <Chips chips={k} x={PX[0] + 2} y={subY + 58} start={kStart - 12} frame={frame} />
        </g>
      </Panel>

      <Panel x={PX[1]} color={COLORS.prefix.blackGold} zone="B" title="不可分离" count={prefixesIn('B').length} frame={frame} start={S2.start['s2.b']}
        dim={dimOther} border={3} desc={['像黑盒,看不见内部', '只看进去什么、出来什么']}>
        <Chips chips={chipsOf('B')} x={PX[1]} y={PY + 110} start={S2.start['s2.b']} frame={frame} />
      </Panel>

      {/* C 区:两可,一根双面管(über);芯片居中 */}
      <Panel x={PX[2]} color={C_COLOR} zone="C" title="两可" count={c.length} frame={frame} start={cStart}
        dim={dimOther} border={3} desc={['同一个前缀,两种读法', '重音不同,意思不同']}>
        <Chips chips={c} x={PX[2] + PW / 2 - 72 - (Math.min(c.length, 4) - 1) * 56} y={PY + 110} start={cStart} frame={frame} />
        <g opacity={seg(frame, c2Start, c2Start + 18)}>
          <rect x={PX[2] + 40} y={PY + 200} width={PW - 80} height={70} rx={12} fill={`${C_COLOR}14`} stroke={C_COLOR} strokeOpacity={0.7} strokeWidth={2} />
          <T x={PX[2] + PW / 2} y={PY + 245} text="重音在前缀 → 可分" size={26} color={C_COLOR} />
          <rect x={PX[2] + 40} y={PY + 290} width={PW - 80} height={70} rx={12} fill={`${COLORS.prefix.blackGold}14`} stroke={COLORS.prefix.blackGold} strokeOpacity={0.7} strokeWidth={2} />
          <T x={PX[2] + PW / 2} y={PY + 335} text="重音在词干 → 不可分" size={26} color={COLORS.prefix.blackGold} />
        </g>
      </Panel>
    </g>
  );
};
