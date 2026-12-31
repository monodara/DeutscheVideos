import React from 'react';
import {Easing, interpolate} from 'remotion';
import {COLORS} from '../../theme';
import {ARTICLE_COLOR, type Laid, type NehmenPipe, type Tempo} from '../../data/nehmen';
import {PrefixScene} from './PrefixScene';
import {T, clamp01} from './parts';

// ============ 放大帧:nehmen →(前缀管)→ 动词场景 →(名词机)→ 一张 die 名词牌 ============
// 局部坐标 1600×900(与总览同一图纸空间),由外层决定缩放与位置。改编自 E09 的同名组件:
// E09 有 -satz / -setzung 两个出口;本集每根管只有一个出口。名词机上的规则芯片:
// -nahme 写"e → a",-nehmung 写"-ung"(不变元音)。名词牌在 noun 句开始时滑入。

// 推近 / 拉回各占多少帧
const ENVELOPE: Record<Tempo, number> = {normal: 20, medium: 15, fast: 10};

// 推近 / 拉回的包络:0 → 1 → 0,用于缩放与淡入
export const panelEnvelope = (tempo: Tempo, dur: number, f: number): number => {
  const t = ENVELOPE[tempo];
  return interpolate(f, [0, t, dur - t, dur], [0, 1, 1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });
};

const CARD = {x: 400, y: 170, w: 560, h: 470};
const MID_Y = CARD.y + CARD.h / 2;
const NOUN_X = 1120;
const NOUN_W = 440;
const NOUN_H = 230;
const RULE_CHIP = {
  nahme: {text: 'e → a', color: COLORS.ge},
  nehmung: {text: '-ung', color: COLORS.suffix},
};

const NounCard: React.FC<{pipe: NehmenPipe; p: number}> = ({pipe, p}) => {
  const noun = pipe.noun;
  const art = ARTICLE_COLOR[noun.article];
  const y = MID_Y - NOUN_H / 2;
  if (p <= 0) return null;
  const size = noun.text.length > 13 ? 38 : noun.text.length > 10 ? 44 : 52;
  // -nehmung:词尾标绿;-nahme:变过的 a 标金
  const stemAt = noun.rule === 'nehmung' ? noun.text.length - 'nehmung'.length : noun.text.length - 'nahme'.length;
  const head = noun.text.slice(0, stemAt);
  const tail = noun.text.slice(stemAt);
  return (
    <g opacity={p} transform={`translate(${(1 - p) * -50},0)`}>
      <rect x={NOUN_X} y={y} width={NOUN_W} height={NOUN_H} rx={12} fill={`${art}14`} stroke={noun.drift ? COLORS.ge : art} strokeWidth={2.5} />
      <rect x={NOUN_X} y={y} width={16} height={NOUN_H} rx={4} fill={art} />
      <T x={NOUN_X + 40} y={y + 50} text={noun.article} size={32} color={art} anchor="start" />
      {noun.rare && (
        <g>
          <rect x={NOUN_X + NOUN_W - 92} y={y + 18} width={76} height={32} rx={16} fill="none" stroke={COLORS.inkDim} strokeWidth={2} strokeDasharray="5 4" />
          <T x={NOUN_X + NOUN_W - 54} y={y + 41} text="少用" size={18} color={COLORS.inkDim} />
        </g>
      )}
      <text x={NOUN_X + 40} y={y + 112} fontSize={size} fontWeight={700} fill={COLORS.ink}>
        <tspan>{head}</tspan>
        {noun.rule === 'nehmung' ? (
          <tspan fill={COLORS.suffix}>{tail}</tspan>
        ) : (
          <>
            <tspan>n</tspan>
            <tspan fill={COLORS.ge}>a</tspan>
            <tspan>{tail.slice(2)}</tspan>
          </>
        )}
      </text>
      <T x={NOUN_X + 40} y={y + 154} text={noun.glossZh} size={24} weight={500} color={COLORS.inkDim} anchor="start" />
      {noun.drift && <T x={NOUN_X + 40} y={y + 194} text={noun.drift} size={18} color={COLORS.ge} anchor="start" />}
      {noun.rule === 'nehmung' && !noun.drift && <T x={NOUN_X + 40} y={y + 194} text="不变元音,加 -ung" size={18} color={COLORS.suffix} anchor="start" />}
    </g>
  );
};

export const DetailPanel: React.FC<{pipe: NehmenPipe; laid: Laid; f: number; frame: number}> = ({pipe, laid, f, frame}) => {
  const color = pipe.color;
  const n = pipe.narr;
  const actA = laid.start[n.act.id];
  const actB = actA + Math.min(50, laid.end[n.act.id] - actA);
  const act = Easing.inOut(Easing.cubic)(clamp01((f - actA) / (actB - actA)));
  const chipP = clamp01((f - (actA - 8)) / 10);
  const flow = (frame * 3) % 24;
  const nounAt = laid.start[n.noun.id];
  const nounP = Easing.out(Easing.cubic)(clamp01((f - nounAt) / 14));
  const forkP = Easing.out(Easing.cubic)(clamp01((f - (nounAt - 6)) / 14));
  const chip = RULE_CHIP[pipe.noun.rule];

  return (
    <g>
      {/* 底板 */}
      <rect x={0} y={0} width={1600} height={900} fill={COLORS.bg} />
      <rect x={0} y={0} width={1600} height={900} fill="url(#g24)" />
      <rect x={4} y={4} width={1592} height={892} fill="none" stroke={color} strokeWidth={6} />

      {/* 标题:动词芯片 */}
      <text x={40} y={92} fontSize={64} fontWeight={800} opacity={chipP}>
        <tspan fill={color}>{pipe.prefix}</tspan>
        <tspan fill={COLORS.stem}>nehm</tspan>
        <tspan fill={COLORS.inkDim}>en</tspan>
      </text>
      <T x={1560} y={86} text={pipe.meaningZh} size={34} color={COLORS.ink} anchor="end" op={chipP} />
      {pipe.zone === 'X' && (
        <g opacity={chipP}>
          <rect x={720} y={46} width={280} height={54} rx={27} fill="none" stroke={color} strokeWidth={2} strokeDasharray="6 4" />
          <T x={860} y={83} text="复合前缀 · 也可分" size={26} color={color} />
        </g>
      )}

      {/* 机床 */}
      <rect x={40} y={MID_Y - 65} width={150} height={130} rx={12} fill={COLORS.bgDeep} stroke={COLORS.stem} strokeWidth={3} />
      <T x={115} y={MID_Y - 24} text="nehmen" size={28} color={COLORS.stem} />
      <g transform={`translate(115,${MID_Y + 44})`}>
        <rect x={-16} y={-26} width={32} height={26} rx={4} fill={`${COLORS.ge}44`} stroke={COLORS.ge} strokeWidth={2.5} />
        <path d="M-26 -12 Q-26 -36 0 -36 Q26 -36 26 -12" fill="none" stroke={COLORS.stem} strokeWidth={3} strokeLinecap="round" />
      </g>

      {/* ① 前缀管 */}
      <line x1={190} y1={MID_Y} x2={CARD.x - 4} y2={MID_Y} stroke={color} strokeOpacity={0.3} strokeWidth={22} />
      <line x1={190} y1={MID_Y} x2={CARD.x - 14} y2={MID_Y} stroke={color} strokeWidth={3} strokeDasharray="14 10" strokeDashoffset={-flow} />
      <polygon points="-16,-9 0,0 -16,9" fill={COLORS.ink} transform={`translate(${CARD.x - 2},${MID_Y})`} />
      <rect x={235} y={MID_Y - 16} width={120} height={32} rx={16} fill={COLORS.bgDeep} stroke={color} strokeWidth={2} />
      <T x={295} y={MID_Y + 6} text={pipe.prefix} size={17} color={color} />

      {/* ② 动词场景 */}
      <rect x={CARD.x} y={CARD.y} width={CARD.w} height={CARD.h} rx={14} fill={COLORS.bgDeep} stroke={color} strokeWidth={3} />
      <g transform={`translate(${CARD.x},${CARD.y + 10})`}>
        <PrefixScene id={pipe.id} color={color} a={act} />
      </g>
      <T x={CARD.x + CARD.w / 2} y={CARD.y + CARD.h + 36} text={pipe.captionZh} size={22} weight={500} color={COLORS.inkDim}
        op={clamp01((act - 0.6) / 0.4)} />

      {/* ③ 名词机:一个出口,规则芯片 */}
      <g opacity={forkP}>
        <line x1={CARD.x + CARD.w} y1={MID_Y} x2={NOUN_X - 8} y2={MID_Y} stroke={ARTICLE_COLOR[pipe.noun.article]} strokeWidth={3}
          strokeDasharray="8 6" strokeDashoffset={-flow} />
        <rect x={CARD.x + CARD.w + 30} y={MID_Y - 50} width={100} height={32} rx={16} fill={COLORS.bgDeep} stroke={chip.color} strokeWidth={2} />
        <T x={CARD.x + CARD.w + 80} y={MID_Y - 27} text={chip.text} size={18} color={chip.color} />
      </g>

      {/* ④ 名词牌 */}
      <NounCard pipe={pipe} p={nounP} />
    </g>
  );
};
