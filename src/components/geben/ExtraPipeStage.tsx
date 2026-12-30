import React from 'react';
import { useCurrentFrame } from 'remotion';
import { COLORS } from '../../theme';
import { ARTICLE_COLOR, EXTRA_PIPES, S6, type ExtraPipe } from '../../data/geben';
import { Person, T, clamp01 } from './parts';

// ============ S6 · 更多可分前缀:4 根普通管(和 A 区同款,只换颜色) ============
// 局部坐标 1600×900。geben 在左,4 根管道从机器右侧分出,末端右侧是动词 / 名词说明。
// 节拍:intro 期间 4 根管依次伸出(暗);每根的 verb 句点亮管道并显示动词,noun 句显示名词;
// s6.rule 起压暗,中央显示 4 个分词,ge 高亮。

const MACHINE = { x: 110, y: 380, w: 190, h: 130 };
const ROW_Y = [215, 365, 515, 665];
const SPLIT_X = 400;
const END_X = 760;
const CAP_X = 590;
const TEXT_X = 800;
const MEAN_X = 1150;

const smooth = (x: number): number => {
  const t = clamp01(x);
  return t * t * (3 - 2 * t);
};
const seg = (v: number, a: number, b: number): number => smooth((v - a) / (b - a));

const Row: React.FC<{ pipe: ExtraPipe; i: number; frame: number }> = ({ pipe, i, frame }) => {
  const c = pipe.color;
  const y = ROW_Y[i];
  const s = S6.start[pipe.narr.verb.id];
  const n = S6.start[pipe.narr.noun.id];
  const nextVerb = i + 1 < EXTRA_PIPES.length ? S6.start[EXTRA_PIPES[i + 1].narr.verb.id] : S6.start['s6.rule'];
  const draw = seg(frame, 30 + i * 12, 60 + i * 12);
  const on = seg(frame, s, s + 12);
  const done = frame >= nextVerb ? seg(frame, nextVerb, nextVerb + 12) : 0;
  const light = 0.35 + 0.65 * on - 0.25 * done;
  const verbP = seg(frame, s + 6, s + 20);
  const nounP = seg(frame, n, n + 14);
  const extraP = pipe.narr.extra ? seg(frame, S6.start[pipe.narr.extra.id], S6.start[pipe.narr.extra.id] + 14) : 0;
  const cy = MACHINE.y + MACHINE.h / 2;
  const path = `M${MACHINE.x + MACHINE.w},${cy} H${SPLIT_X} V${y} H${END_X}`;
  const common = { fill: 'none', strokeLinejoin: 'round' as const, pathLength: 1, strokeDasharray: '1 1', strokeDashoffset: 1 - draw };
  const noun = pipe.noun;

  return (
    <g>
      <g opacity={light}>
        <path d={path} {...common} stroke={c} strokeOpacity={0.3} strokeWidth={20} />
        <path d={path} {...common} stroke={c} strokeWidth={3} />
        {draw > 0.98 && <polygon points="-12,-6 0,0 -12,6" fill={COLORS.ink} transform={`translate(${END_X + 8},${y})`} />}
        <g opacity={draw}>
          <rect x={CAP_X - 55} y={y - 16} width={110} height={32} rx={16} fill={COLORS.bgDeep} stroke={c} strokeWidth={2.5} />
          <T x={CAP_X} y={y + 7} text={pipe.prefix} size={18} color={c} />
        </g>
      </g>

      {/* 动词 + 中文 */}
      <g opacity={verbP * (0.55 + 0.45 * (1 - done))}>
        <text x={TEXT_X} y={y - 10} fontSize={38} fontWeight={800}>
          <tspan fill={c}>{pipe.prefix}</tspan>
          <tspan fill={COLORS.ink}>geben</tspan>
        </text>
        <T x={MEAN_X} y={y - 12} text={pipe.meaningZh} size={24} weight={600} color={COLORS.ink} anchor="start" />
      </g>

      {/* 名词 */}
      {noun && (
        <g opacity={nounP * (0.55 + 0.45 * (1 - done))}>
          <text x={TEXT_X} y={y + 32} fontSize={28} fontWeight={700}>
            <tspan fill={ARTICLE_COLOR[noun.article]} fontWeight={800}>{noun.article} </tspan>
            <tspan fill={COLORS.ink}>{noun.text}</tspan>
          </text>
          <T x={MEAN_X} y={y + 30} text={noun.glossZh} size={22} weight={500} color={COLORS.inkDim} anchor="start" />
          {noun.note && <T x={TEXT_X} y={y + 62} text={noun.note} size={18} weight={600} color={COLORS.ge} anchor="start" />}
          {noun.drift && <T x={TEXT_X} y={y + 62} text={noun.drift} size={18} weight={600} color={COLORS.ge} anchor="start" />}
        </g>
      )}

      {/* durch:只能分开 */}
      {extraP > 0 && (
        <g opacity={extraP * (0.55 + 0.45 * (1 - done))}>
          <rect x={TEXT_X - 4} y={y + 44} width={430} height={30} rx={15} fill="none" stroke={COLORS.ge} strokeWidth={2} />
          <T x={TEXT_X + 211} y={y + 65} text="别的词里两可 · geben 里只可分" size={18} color={COLORS.ge} />
        </g>
      )}
    </g>
  );
};

// ---- 收尾:4 个分词,ge 高亮 ----
const Participles: React.FC<{ frame: number }> = ({ frame }) => {
  const r = S6.start['s6.rule'];
  const p = S6.start['s6.past'];
  const titleOp = seg(frame, r + 8, r + 24);
  return (
    <g>
      <T x={800} y={250} text="规则一样:前缀 + ge + geben" size={38} color={COLORS.ink} op={titleOp} />
      {EXTRA_PIPES.map((pipe, i) => {
        const op = seg(frame, p + i * 10, p + i * 10 + 16);
        const y = 370 + i * 100;
        return (
          <g key={pipe.id} opacity={op} transform={`translate(0,${(1 - op) * 12})`}>
            <text x={800} y={y} fontSize={60} fontWeight={800} textAnchor="middle">
              <tspan fill={pipe.color}>{pipe.prefix}</tspan>
              <tspan fill={COLORS.ge}>ge</tspan>
              <tspan fill={COLORS.ink}>geben</tspan>
            </text>
          </g>
        );
      })}
    </g>
  );
};

export const ExtraPipeStage: React.FC = () => {
  const frame = useCurrentFrame();
  const introP = seg(frame, 0, 20);
  const ruleAt = S6.start['s6.rule'];
  const dim = frame >= ruleAt ? 1 - 0.98 * seg(frame, ruleAt, ruleAt + 20) : 1;
  const kindP = seg(frame, S6.start['s6.kind'], S6.start['s6.kind'] + 14);

  return (
    <g>
      <text x={40} y={64} fontSize={34} fontWeight={800} fill={COLORS.ink} opacity={introP}>
        E07 · <tspan fill={COLORS.stem}>geben</tspan> 造词厂 · 更多可分前缀
      </text>
      <text x={40} y={96} fontSize={20} fill={COLORS.inkDim} opacity={introP}>
        {EXTRA_PIPES.length} 根普通管道:和 A 区一样会跳尾
      </text>

      <g opacity={dim}>
        <g opacity={introP}>
          <rect x={MACHINE.x} y={MACHINE.y} width={MACHINE.w} height={MACHINE.h} rx={12} fill={COLORS.bgDeep} stroke={COLORS.stem} strokeWidth={3} />
          <T x={MACHINE.x + MACHINE.w / 2} y={MACHINE.y + 42} text="geben" size={30} color={COLORS.stem} />
          <Person x={MACHINE.x + MACHINE.w / 2 - 12} y={MACHINE.y + MACHINE.h - 12} s={0.5} color={COLORS.stem} arm="side" />
        </g>
        <g opacity={kindP}>
          <rect x={MACHINE.x - 20} y={MACHINE.y + MACHINE.h + 30} width={MACHINE.w + 40} height={64} rx={10} fill="none" stroke={COLORS.inkDim} strokeWidth={2} strokeDasharray="6 5" />
          <T x={MACHINE.x + MACHINE.w / 2} y={MACHINE.y + MACHINE.h + 58} text="不一定是介词" size={20} weight={600} color={COLORS.inkDim} />
          <T x={MACHINE.x + MACHINE.w / 2} y={MACHINE.y + MACHINE.h + 84} text="副词也行" size={20} weight={600} color={COLORS.ink} />
        </g>
        {EXTRA_PIPES.map((p, i) => (
          <Row key={p.id} pipe={p} i={i} frame={frame} />
        ))}
      </g>

      {frame >= ruleAt && <Participles frame={frame} />}
    </g>
  );
};
