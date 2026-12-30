import React from 'react';
import {Easing, interpolate} from 'remotion';
import {COLORS} from '../../theme';
import {ARTICLE_COLOR, TEMPO_FRAMES, type ZiehenPipe, type Tempo} from '../../data/ziehen';
import {PrefixScene} from './PrefixScene';
import {Car, T, clamp01} from './parts';

// ============ 放大帧:ziehen →(前缀管)→ 动词场景 →(名词化管)→ 名词牌 ============
// 局部坐标 1600×900(与总览同一图纸空间),由外层决定缩放与位置。

// 每个档位的节拍:占镜头时长的比例(0..1),换算成帧后相对本镜头起点
type Beats = {actA: number; actB: number; chip: number; ex: number; noun: number};
const BEAT_FRACTIONS: Record<Tempo, Beats> = {
  normal: {actA: 0.1, actB: 0.3, chip: 0.3, ex: 0.5, noun: 0.7},
  medium: {actA: 0.12, actB: 0.44, chip: 0.4, ex: Infinity, noun: 0.48},
  fast: {actA: 0.133, actB: 0.533, chip: 0.267, ex: Infinity, noun: 0.4},
};
const beatsFor = (tempo: Tempo): Beats => {
  const dur = TEMPO_FRAMES[tempo];
  const fr = BEAT_FRACTIONS[tempo];
  return {
    actA: Math.round(fr.actA * dur),
    actB: Math.round(fr.actB * dur),
    chip: Math.round(fr.chip * dur),
    ex: fr.ex * dur, // Infinity 保持不变
    noun: Math.round(fr.noun * dur),
  };
};
// 推近 / 拉回各占多少帧(绝对值,不随时长缩放,避免镜头慢了推拉也变拖)
const ENVELOPE: Record<Tempo, number> = {normal: 20, medium: 15, fast: 10};

// 推近 / 拉回的包络:0 → 1 → 0,用于缩放与淡入
export const panelEnvelope = (tempo: Tempo, f: number): number => {
  const dur = TEMPO_FRAMES[tempo];
  const t = ENVELOPE[tempo];
  return interpolate(f, [0, t, dur - t, dur], [0, 1, 1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });
};

const CARD = {x: 440, y: 170, w: 560, h: 470};

const Sentence: React.FC<{text: string; stem: string; prefix: string; color: string; op: number}> = ({
  text, stem, prefix, color, op,
}) => {
  const tokens = text.split(' ');
  const norm = (s: string) => s.replace(/[.,?!]/g, '').toLowerCase();
  const stemIdx = tokens.findIndex((t) => norm(t) === norm(stem));
  let prefIdx = -1;
  tokens.forEach((t, i) => {
    if (norm(t) === norm(prefix) && i !== stemIdx) prefIdx = i; // 取最后一个:可分前缀在句尾
  });
  return (
    <text x={CARD.x + CARD.w / 2} y={742} fontSize={32} textAnchor="middle" fill={COLORS.ink} opacity={op}>
      {tokens.map((t, i) => (
        <tspan
          key={i}
          fill={i === stemIdx ? COLORS.stem : i === prefIdx ? color : COLORS.ink}
          fontWeight={i === stemIdx || i === prefIdx ? 800 : 400}
        >
          {t}{i < tokens.length - 1 ? ' ' : ''}
        </tspan>
      ))}
    </text>
  );
};

export const DetailPanel: React.FC<{pipe: ZiehenPipe; f: number; frame: number}> = ({pipe, f, frame}) => {
  const B = beatsFor(pipe.tempo);
  const color = pipe.color;
  const act = Easing.inOut(Easing.cubic)(clamp01((f - B.actA) / (B.actB - B.actA)));
  const chipP = clamp01((f - B.chip) / 10);
  const exP = clamp01((f - B.ex) / 10);
  const nounP = Easing.out(Easing.cubic)(clamp01((f - B.noun) / 14));
  const pulse = 0.5 + 0.5 * Math.sin(frame / 5);
  const flow = (frame * 3) % 24;
  const noun = pipe.noun; // mit 没有名词
  const art = noun ? ARTICLE_COLOR[noun.article] : COLORS.inkDim;
  const midY = CARD.y + CARD.h / 2; // 管线的水平中线

  return (
    <g>
      {/* 底板 */}
      <rect x={0} y={0} width={1600} height={900} fill={COLORS.bg} />
      <rect x={0} y={0} width={1600} height={900} fill="url(#g24)" />
      <rect x={4} y={4} width={1592} height={892} fill="none" stroke={color} strokeWidth={6} />

      {/* 标题:动词芯片(随 chip 节拍出现) */}
      <text x={40} y={92} fontSize={64} fontWeight={800} opacity={chipP}>
        <tspan fill={color}>{pipe.prefix}</tspan>
        <tspan fill={COLORS.stem}>zieh</tspan>
        <tspan fill={COLORS.inkDim}>en</tspan>
      </text>
      <T x={1560} y={86} text={pipe.meaningZh} size={34} color={COLORS.ink} anchor="end" op={chipP} />
      {pipe.rare && (
        <g opacity={chipP}>
          <rect x={620} y={46} width={360} height={54} rx={27} fill="none" stroke={COLORS.ge} strokeWidth={2} strokeDasharray="6 4" />
          <T x={800} y={83} text={pipe.rare} size={26} color={COLORS.ge} />
        </g>
      )}

      {/* 机床 */}
      <rect x={40} y={midY - 65} width={170} height={130} rx={12} fill={COLORS.bgDeep} stroke={COLORS.stem} strokeWidth={3} />
      <T x={125} y={midY - 20} text="ziehen" size={28} color={COLORS.stem} />
      <Car cx={125} cy={midY + 48} s={1} color={COLORS.stem} />

      {/* ① 前缀管 */}
      <line x1={210} y1={midY} x2={CARD.x - 4} y2={midY} stroke={color} strokeOpacity={0.3} strokeWidth={22} />
      <line x1={210} y1={midY} x2={CARD.x - 14} y2={midY} stroke={color} strokeWidth={3} strokeDasharray="14 10" strokeDashoffset={-flow} />
      <polygon points="-16,-9 0,0 -16,9" fill={COLORS.ink} transform={`translate(${CARD.x - 2},${midY})`} />
      <rect x={265} y={midY - 16} width={90} height={32} rx={16} fill={COLORS.bgDeep} stroke={color} strokeWidth={2} />
      <T x={310} y={midY + 6} text={pipe.prefix} size={17} color={color} />

      {/* ② 动词场景 */}
      <rect x={CARD.x} y={CARD.y} width={CARD.w} height={CARD.h} rx={14} fill={COLORS.bgDeep} stroke={color} strokeWidth={3} />
      <g transform={`translate(${CARD.x},${CARD.y + 10})`}>
        <PrefixScene id={pipe.id} a={act} pulse={pulse} />
      </g>
      <T x={CARD.x + CARD.w / 2} y={CARD.y + CARD.h + 36} text={pipe.captionZh} size={22} weight={500} color={COLORS.inkDim}
        op={clamp01((act - 0.6) / 0.4)} />
      {pipe.example && (
        <Sentence text={pipe.example.text} stem={pipe.example.stem} prefix={pipe.example.prefix} color={color} op={exP} />
      )}

      {/* ③ 名词化管 */}
      <g opacity={nounP}>
        <line x1={CARD.x + CARD.w} y1={midY} x2={1195} y2={midY} stroke={COLORS.ink} strokeOpacity={0.2} strokeWidth={14} />
        <line x1={CARD.x + CARD.w} y1={midY} x2={1190} y2={midY} stroke={COLORS.ink} strokeWidth={2.5} strokeDasharray="8 6" strokeDashoffset={-flow} />
        <polygon points="-14,-8 0,0 -14,8" fill={COLORS.ink} transform={`translate(1198,${midY})`} />
        <rect x={1040} y={midY - 16} width={130} height={32} rx={16} fill={COLORS.bgDeep} stroke={COLORS.suffix} strokeWidth={2} />
        <T x={1105} y={midY + 6} text={noun ? noun.rule : '没有名词'} size={17} color={noun ? COLORS.suffix : COLORS.inkDim} />
      </g>

      {/* ④ 名词牌:沿管道滑入(没有名词时是一个虚线空位) */}
      <g opacity={nounP} transform={`translate(${(1 - nounP) * -50},0)`}>
        {noun ? (
          <g>
            <rect x={1200} y={midY - 95} width={360} height={190} rx={12} fill={`${art}14`} stroke={art} strokeWidth={2.5} />
            <rect x={1200} y={midY - 95} width={16} height={190} rx={4} fill={art} />
            <T x={1240} y={midY - 40} text={noun.article} size={34} color={art} anchor="start" />
            <T x={1240} y={midY + 15} text={noun.text} size={48} color={COLORS.ink} anchor="start" />
            <T x={1240} y={midY + 47} text={noun.glossZh} size={17} weight={400} color={COLORS.inkDim} anchor="start" />
            <T x={1240} y={midY + 75} text={noun.example} size={16} weight={400} color={COLORS.ink} anchor="start" />
            {noun.drift && (
              <g>
                <rect x={1200} y={midY + 108} width={360} height={38} rx={19} fill="none" stroke={COLORS.ge} strokeWidth={2} />
                <T x={1380} y={midY + 134} text={noun.drift} size={20} color={COLORS.ge} />
              </g>
            )}
          </g>
        ) : (
          <g>
            <rect x={1200} y={midY - 95} width={360} height={190} rx={12} fill="none" stroke={COLORS.inkDim} strokeWidth={2.5} strokeDasharray="10 7" />
            <T x={1380} y={midY + 10} text="—" size={64} color={COLORS.inkDim} />
            <T x={1380} y={midY + 52} text="没有惯用名词" size={22} weight={500} color={COLORS.inkDim} />
          </g>
        )}
      </g>
    </g>
  );
};
