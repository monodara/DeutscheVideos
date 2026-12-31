import React from 'react';
import {Easing, interpolate} from 'remotion';
import {COLORS} from '../../theme';
import {ARTICLE_COLOR, type Article, type Laid, type SetzenNoun, type SetzenPipe, type Tempo} from '../../data/setzen';
import {PrefixScene} from './PrefixScene';
import {Chair, Seated, T, clamp01} from './parts';

// ============ 放大帧:setzen →(前缀管)→ 动词场景 →(名词机分叉)→ 上 der -satz / 下 die -setzung ============
// 局部坐标 1600×900(与总览同一图纸空间),由外层决定缩放与位置。改编自 E08 的同名组件。
// 节拍取自本镜头旁白的开始帧(laid.start):每张名词牌在自己那句旁白开始时滑入;
// 缺的那一格是虚线空槽,在 empty 句(没有时在另一张牌那句)出现。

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
const FORK_X = 1060;
const NOUN_X = 1180;
const NOUN_W = 380;
const NOUN_H = 170;
const ROW_Y: Record<'satz' | 'setzung', number> = {satz: MID_Y - 110, setzung: MID_Y + 110};
const RULE_ART: Record<'satz' | 'setzung', Article> = {satz: 'der', setzung: 'die'};
const RULE_CHIP: Record<'satz' | 'setzung', {text: string; color: string}> = {
  satz: {text: 'e → a', color: COLORS.ge},
  setzung: {text: '-ung', color: COLORS.suffix},
};

const NounCard: React.FC<{rule: 'satz' | 'setzung'; noun?: SetzenNoun; p: number}> = ({rule, noun, p}) => {
  const cy = ROW_Y[rule];
  const y = cy - NOUN_H / 2;
  const art = ARTICLE_COLOR[RULE_ART[rule]];
  if (p <= 0) return null;
  if (!noun) {
    return (
      <g opacity={p}>
        <rect x={NOUN_X} y={y} width={NOUN_W} height={NOUN_H} rx={12} fill="none" stroke={COLORS.inkDim} strokeWidth={2.5} strokeDasharray="10 7" />
        <T x={NOUN_X + 40} y={y + 50} text={RULE_ART[rule]} size={30} color={art} anchor="start" op={0.5} />
        <T x={NOUN_X + NOUN_W / 2} y={y + 104} text="—" size={56} color={COLORS.inkDim} />
        <T x={NOUN_X + NOUN_W / 2} y={y + 144} text="这一格是空的" size={20} weight={500} color={COLORS.inkDim} />
      </g>
    );
  }
  const size = noun.text.length > 13 ? 34 : noun.text.length > 10 ? 40 : 46;
  return (
    <g opacity={p} transform={`translate(${(1 - p) * -50},0)`}>
      <rect x={NOUN_X} y={y} width={NOUN_W} height={NOUN_H} rx={12} fill={`${art}14`} stroke={noun.drift ? COLORS.ge : art} strokeWidth={2.5} />
      <rect x={NOUN_X} y={y} width={16} height={NOUN_H} rx={4} fill={art} />
      <T x={NOUN_X + 40} y={y + 44} text={noun.article} size={30} color={art} anchor="start" />
      {noun.rare && (
        <g>
          <rect x={NOUN_X + NOUN_W - 92} y={y + 16} width={76} height={32} rx={16} fill="none" stroke={COLORS.inkDim} strokeWidth={2} strokeDasharray="5 4" />
          <T x={NOUN_X + NOUN_W - 54} y={y + 39} text="少用" size={18} color={COLORS.inkDim} />
        </g>
      )}
      <T x={NOUN_X + 40} y={y + 94} text={noun.text} size={size} color={COLORS.ink} anchor="start" />
      <T x={NOUN_X + 40} y={y + 128} text={noun.glossZh} size={21} weight={500} color={COLORS.inkDim} anchor="start" />
      {noun.drift && <T x={NOUN_X + 40} y={y + 156} text={noun.drift} size={16} color={COLORS.ge} anchor="start" />}
    </g>
  );
};

export const DetailPanel: React.FC<{pipe: SetzenPipe; laid: Laid; f: number; frame: number}> = ({pipe, laid, f, frame}) => {
  const color = pipe.color;
  const n = pipe.narr;
  const actA = laid.start[n.act.id];
  const actB = actA + Math.min(50, laid.end[n.act.id] - actA);
  const act = Easing.inOut(Easing.cubic)(clamp01((f - actA) / (actB - actA)));
  const chipP = clamp01((f - (actA - 8)) / 10);
  const flow = (frame * 3) % 24;

  // 名词节拍:有名词的牌在自己那句开始;空槽在 empty 句(没有时在另一张牌那句)开始
  const nounCues = [n.satz, n.setzung].filter((c): c is NonNullable<typeof c> => !!c);
  const firstNoun = laid.start[nounCues[0].id];
  const emptyAt = n.empty ? laid.start[n.empty.id] : laid.start[nounCues[nounCues.length - 1].id];
  const slideIn = (at: number) => Easing.out(Easing.cubic)(clamp01((f - at) / 14));
  const satzP = slideIn(n.satz ? laid.start[n.satz.id] : emptyAt);
  const setzungP = slideIn(n.setzung ? laid.start[n.setzung.id] : emptyAt);
  const forkP = slideIn(firstNoun - 6);

  return (
    <g>
      {/* 底板 */}
      <rect x={0} y={0} width={1600} height={900} fill={COLORS.bg} />
      <rect x={0} y={0} width={1600} height={900} fill="url(#g24)" />
      <rect x={4} y={4} width={1592} height={892} fill="none" stroke={color} strokeWidth={6} />

      {/* 标题:动词芯片 */}
      <text x={40} y={92} fontSize={64} fontWeight={800} opacity={chipP}>
        <tspan fill={color}>{pipe.prefix}</tspan>
        <tspan fill={COLORS.stem}>setz</tspan>
        <tspan fill={COLORS.inkDim}>en</tspan>
      </text>
      <T x={1560} y={86} text={pipe.meaningZh} size={34} color={COLORS.ink} anchor="end" op={chipP} />
      {pipe.zone === 'X' && (
        <g opacity={chipP}>
          <rect x={660} y={46} width={280} height={54} rx={27} fill="none" stroke={color} strokeWidth={2} strokeDasharray="6 4" />
          <T x={800} y={83} text="复合前缀 · 也可分" size={26} color={color} />
        </g>
      )}

      {/* 机床 */}
      <rect x={40} y={MID_Y - 65} width={150} height={130} rx={12} fill={COLORS.bgDeep} stroke={COLORS.stem} strokeWidth={3} />
      <T x={115} y={MID_Y - 24} text="setzen" size={28} color={COLORS.stem} />
      <Chair x={108} y={MID_Y + 30} s={0.5} />
      <Seated x={108} y={MID_Y + 28} s={0.5} color={COLORS.stem} />

      {/* ① 前缀管 */}
      <line x1={190} y1={MID_Y} x2={CARD.x - 4} y2={MID_Y} stroke={color} strokeOpacity={0.3} strokeWidth={22} />
      <line x1={190} y1={MID_Y} x2={CARD.x - 14} y2={MID_Y} stroke={color} strokeWidth={3} strokeDasharray="14 10" strokeDashoffset={-flow} />
      <polygon points="-16,-9 0,0 -16,9" fill={COLORS.ink} transform={`translate(${CARD.x - 2},${MID_Y})`} />
      <rect x={240} y={MID_Y - 16} width={110} height={32} rx={16} fill={COLORS.bgDeep} stroke={color} strokeWidth={2} />
      <T x={295} y={MID_Y + 6} text={pipe.prefix} size={17} color={color} />

      {/* ② 动词场景 */}
      <rect x={CARD.x} y={CARD.y} width={CARD.w} height={CARD.h} rx={14} fill={COLORS.bgDeep} stroke={color} strokeWidth={3} />
      <g transform={`translate(${CARD.x},${CARD.y + 10})`}>
        <PrefixScene id={pipe.id} color={color} a={act} />
      </g>
      <T x={CARD.x + CARD.w / 2} y={CARD.y + CARD.h + 36} text={pipe.captionZh} size={22} weight={500} color={COLORS.inkDim}
        op={clamp01((act - 0.6) / 0.4)} />

      {/* ③ 名词机分叉:上 e → a,下 -ung */}
      <g opacity={forkP}>
        <line x1={CARD.x + CARD.w} y1={MID_Y} x2={FORK_X} y2={MID_Y} stroke={COLORS.ink} strokeOpacity={0.5} strokeWidth={4} />
        <line x1={FORK_X} y1={ROW_Y.satz} x2={FORK_X} y2={ROW_Y.setzung} stroke={COLORS.ink} strokeOpacity={0.5} strokeWidth={4} />
        {(['satz', 'setzung'] as const).map((r) => {
          const has = !!pipe[r];
          const chip = RULE_CHIP[r];
          return (
            <g key={r} opacity={has ? 1 : 0.35}>
              <line x1={FORK_X} y1={ROW_Y[r]} x2={NOUN_X - 8} y2={ROW_Y[r]} stroke={ARTICLE_COLOR[RULE_ART[r]]} strokeWidth={3}
                strokeDasharray={has ? '8 6' : '3 6'} strokeDashoffset={has ? -flow : 0} />
              <rect x={FORK_X + 6} y={ROW_Y[r] - 44} width={98} height={30} rx={15} fill={COLORS.bgDeep} stroke={chip.color} strokeWidth={2} />
              <T x={FORK_X + 55} y={ROW_Y[r] - 23} text={chip.text} size={17} color={chip.color} />
            </g>
          );
        })}
      </g>

      {/* ④ 两张名词牌 */}
      <NounCard rule="satz" noun={pipe.satz} p={satzP} />
      <NounCard rule="setzung" noun={pipe.setzung} p={setzungP} />
    </g>
  );
};
