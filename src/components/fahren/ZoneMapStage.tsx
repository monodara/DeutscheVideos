import React from 'react';
import {useCurrentFrame} from 'remotion';
import {COLORS} from '../../theme';
import {FAHREN_PIPES} from '../../data/fahren';
import {T, clamp01} from './parts';

// ============ S2 三区地图 ============
// 三块并列面板:A 区(可分离 10)、B 区(不可分离 5)、C 区(两可 4)。
// 结尾压暗 B、C,点亮 A,衔接 S3。局部坐标 1600×900。

const smooth = (x: number): number => {
  const t = clamp01(x);
  return t * t * (3 - 2 * t);
};
const seg = (v: number, a: number, b: number): number => smooth((v - a) / (b - a));

type Zone = {
  key: 'A' | 'B' | 'C';
  title: string;
  count: number;
  color: string;
  chips: {text: string; color: string}[];
  desc: [string, string];
  start: number;
};

const ZONES: Zone[] = [
  {
    key: 'A', title: '可分离', count: 10, color: COLORS.stem, start: 40,
    chips: FAHREN_PIPES.map((p) => ({text: p.prefix, color: p.color})),
    desc: ['每根管道走向不同', '前缀的方向就是意思'],
  },
  {
    key: 'B', title: '不可分离', count: 5, color: COLORS.prefix.blackGold, start: 135,
    chips: ['be', 'er', 'ver', 'ent', 'zer'].map((t) => ({text: t, color: COLORS.prefix.blackGold})),
    desc: ['像黑盒,看不见内部', '只看进去什么、出来什么'],
  },
  {
    key: 'C', title: '两可', count: 4, color: COLORS.prefix.durch, start: 235,
    chips: [
      {text: 'um', color: COLORS.prefix.um},
      {text: 'über', color: COLORS.prefix.ueber},
      {text: 'durch', color: COLORS.prefix.durch},
      {text: 'unter', color: COLORS.prefix.unter},
    ],
    desc: ['一面可分,一面不可分', '读法不同,意思也不同'],
  },
];

const PW = 480;
const PH = 560;
const PY = 170;
const PX = [40, 560, 1080];

export const ZoneMapStage: React.FC = () => {
  const frame = useCurrentFrame();
  const focus = seg(frame, 315, 335); // 0 → 1:点亮 A,压暗 B、C

  return (
    <g>
      <text x={40} y={64} fontSize={34} fontWeight={800} fill={COLORS.ink} opacity={seg(frame, 0, 15)}>
        E04 · <tspan fill={COLORS.stem}>fahren</tspan> 造词厂 · 三区地图
      </text>
      <text x={40} y={96} fontSize={20} fill={COLORS.inkDim} opacity={seg(frame, 6, 22)}>
        19 个前缀,按读法分成三个区
      </text>

      {ZONES.map((z, zi) => {
        const x = PX[zi];
        const p = seg(frame, z.start, z.start + 20);
        const isA = z.key === 'A';
        const dim = isA ? 1 : 1 - 0.65 * focus;
        const border = isA ? 3 + 2 * focus : 3;
        return (
          <g key={z.key} opacity={p * dim} transform={`translate(0,${(1 - p) * 20})`}>
            <rect x={x} y={PY} width={PW} height={PH} rx={18} fill={COLORS.bgDeep} stroke={z.color} strokeWidth={border}
              strokeDasharray={z.key === 'C' ? '14 8' : undefined} />
            <rect x={x} y={PY} width={PW} height={74} rx={18} fill={`${z.color}22`} />
            <T x={x + 40} y={PY + 52} text={`${z.key} 区`} size={44} color={z.color} anchor="start" weight={800} />
            <T x={x + 150} y={PY + 50} text={`${z.title} · ${z.count}`} size={30} color={COLORS.ink} anchor="start" />

            {z.chips.map((c, k) => {
              const cp = seg(frame, z.start + 14 + k * 4, z.start + 28 + k * 4);
              const col = k % 4;
              const row = Math.floor(k / 4);
              const cx = x + 22 + col * 112 + 50;
              const cy = PY + 130 + row * 62 + 22;
              return (
                <g key={c.text} opacity={cp}>
                  <rect x={cx - 50} y={cy - 22} width={100} height={44} rx={10} fill={`${c.color}26`} stroke={c.color} strokeWidth={2.5} />
                  <T x={cx} y={cy + 8} text={c.text} size={24} color={c.color} />
                </g>
              );
            })}

            <T x={x + PW / 2} y={PY + 440} text={z.desc[0]} size={26} color={COLORS.ink} op={seg(frame, z.start + 30, z.start + 46)} />
            <T x={x + PW / 2} y={PY + 482} text={z.desc[1]} size={26} color={COLORS.inkDim} op={seg(frame, z.start + 38, z.start + 54)} />
          </g>
        );
      })}
    </g>
  );
};
