import React from 'react';
import {useCurrentFrame, useVideoConfig, interpolate, spring} from 'remotion';
import {COLORS, FONT} from '../theme';
import type {WordEntry} from '../data/words';
import {ChipRow} from './Chip';
import {WordDemo} from './WordDemo';
import {Blueprint} from './Blueprint';
import {renderHl} from './Highlight';


const Badge: React.FC<{text: string; color: string; delay: number}> = ({text, color, delay}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame: frame - delay, fps, config: {damping: 12}, durationInFrames: 14});
  return (
    <div
      style={{
        opacity: s, transform: `scale(${interpolate(s, [0, 1], [0.7, 1])})`,
        border: `2.5px solid ${color}`, color, borderRadius: 999,
        padding: '6px 18px', fontSize: 26, fontWeight: 700, fontFamily: FONT.sans,
        background: `${color}14`, whiteSpace: 'nowrap',
      }}
    >
      {text}
    </div>
  );
};

// 产线工单:一张词卡的完整版式(1920×1080,放在 Sequence 内使用)
export const WordCard: React.FC<{
  word: WordEntry;
  index: number;
  total: number;
  lineName: string;
  durationInFrames?: number; // 本张工单的帧数(进度条按它收尾,不写死)
}> = ({
  word, index, total, lineName, durationInFrames = 615,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const in1 = (d: number) => interpolate(frame, [d, d + 14], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const rise = (d: number, dist = 34) => {
    const p = interpolate(frame, [d, d + 16], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
    return {opacity: p, transform: `translateY(${(1 - p) * dist}px)`};
  };

  const genderColor = word.article ? COLORS.gender[word.article] : undefined;
  const badges: {text: string; color: string}[] = [];
  if (word.separable) badges.push({text: '⚠ 可分动词', color: COLORS.ge});
  if (word.ablautNote) badges.push({text: '⚙ 元音换挡', color: COLORS.prefix.vor});
  if (word.ungSuffix) badges.push({text: '📦 -ung 出货', color: COLORS.suffix});
  if (word.polysemy) badges.push({text: '◇ 一词多义', color: COLORS.prefix.mit});
  if (word.sepMoment) badges.push({text: '🎬 拆装时刻', color: COLORS.prefix.an});

  // 进度条:工单最后 25 帧走完,起止点由工单帧数推导,换集数不会跑偏
  const fillFrom = durationInFrames - 25;
  const fillTo = durationInFrames - 3;
  const progress = ((index + interpolate(frame, [fillFrom, fillTo], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})) / total) * 100;

  return (
    <Blueprint sheet={`BLATT 03-${index + 1}`}>
      {/* 头部 */}
      <div style={{position: 'absolute', left: 64, top: 56, fontFamily: FONT.mono, fontSize: 26, letterSpacing: 3, color: COLORS.inkDim, opacity: in1(0)}}>
        <span style={{color: COLORS.stem}}>{lineName}-LINIE</span> · 工单 {index + 1}/{total}
      </div>
      <div style={{position: 'absolute', right: 64, top: 48, display: 'flex', gap: 14}}>
        {badges.map((b, i) => <Badge key={b.text} text={b.text} color={b.color} delay={8 + i * 5} />)}
      </div>

      {/* 左列:芯片 + 词 + 音标 + 释义 —— 逐段绝对定位,冠词下划线与 IPA、释义与例句框均留出安全间距 */}
      <div style={{position: 'absolute', left: 150, top: 184}}>
        <div {...rise(24, 40)}><ChipRow morphemes={word.morphemes} delay={24} /></div>
      </div>
      <div style={{position: 'absolute', left: 150, top: 272, display: 'flex', alignItems: 'baseline', gap: 26, ...rise(84)}}>
        {word.article && (
          <span style={{fontSize: 70, fontWeight: 800, color: genderColor, fontFamily: FONT.sans}}>{word.article}</span>
        )}
        <span style={{
          fontSize: 106, fontWeight: 900, fontFamily: FONT.sans, letterSpacing: 2, lineHeight: 1.15,
          borderBottom: genderColor ? `8px solid ${genderColor}` : undefined,
          paddingBottom: 4,
        }}>{word.surface}</span>
      </div>
      <div style={{position: 'absolute', left: 150, top: 444, fontFamily: FONT.mono, fontSize: 40, lineHeight: 1.2, color: COLORS.inkDim, ...rise(120)}}>{word.ipa}</div>
      <div style={{position: 'absolute', left: 150, top: 514, fontSize: 56, lineHeight: 1.2, fontWeight: 800, ...rise(150)}}>{word.zh}</div>
      <div style={{position: 'absolute', left: 150, top: 604, width: 860, fontSize: 32, color: COLORS.inkDim, lineHeight: 1.45, ...rise(180)}}>
        {word.glossZh}
      </div>

      {/* 右列:演示窗口 */}
      <div style={{
        position: 'absolute', right: 64, top: 170, width: 740, height: 560,
        border: `2px solid ${COLORS.line}44`, borderRadius: 12,
        background: `${COLORS.bgDeep}66`, overflow: 'hidden',
        ...rise(48, 60),
      }}>
        <div style={{padding: '14px 24px', fontFamily: FONT.mono, fontSize: 22, letterSpacing: 3, color: COLORS.inkDim, borderBottom: `1px solid ${COLORS.line}22`, display: 'flex', justifyContent: 'space-between'}}>
          <span>DEMO · 动作演示</span>
          <span style={{color: COLORS.inkDim}}>LOKAL ANSICHT</span>
        </div>
        <div style={{transform: 'translateY(-6px)'}}>
          <WordDemo word={word} />
        </div>
        <div style={{padding: '0 24px', fontSize: 28, color: COLORS.inkDim}}>
          {word.morphemes.some((m) => m.kind === 'prefix') ? (
            <>词干动作 <span style={{color: COLORS.stem}}>×</span> 管道方向 = <span style={{color: COLORS.ink}}>{word.zh.split(';')[0]}</span></>
          ) : (
            <>主机基本动作 = <span style={{color: COLORS.ink}}>{word.zh.split(';')[0]}</span></>
          )}
        </div>
      </div>

      {/* 底部:例句 */}
      <div style={{
        position: 'absolute', left: 150, right: 150, bottom: 108,
        height: 200, ...rise(215, 50),
        borderLeft: `7px solid ${COLORS.stem}`,
        background: 'rgba(255,255,255,0.045)', borderRadius: '0 14px 14px 0',
        padding: '26px 40px', boxSizing: 'border-box',
      }}>
        <div style={{fontSize: 46, fontWeight: 700, lineHeight: 1.35}}>
          {renderHl(word.example, word.hl)}
        </div>
        <div style={{fontSize: 31, color: COLORS.inkDim, marginTop: 14}}>{word.exampleZh}</div>
      </div>

      {/* 进度条 */}
      {/* 进度条:右侧给图签(WORTWERK · BLATT xx)留出 660px,不再压住字 */}
      <div style={{position: 'absolute', left: 150, right: 660, bottom: 62, height: 8, background: 'rgba(255,255,255,0.08)', borderRadius: 4}}>
        <div style={{width: `${progress}%`, height: '100%', background: COLORS.stem, borderRadius: 4, boxShadow: `0 0 14px ${COLORS.stem}66`}} />
      </div>
      <div style={{position: 'absolute', left: 150, bottom: 26, fontFamily: FONT.mono, fontSize: 20, color: COLORS.inkDim}}>
        {word.pos === 'n' ? 'SUBSTANTIV' : word.pos === 'v' ? 'VERB' : 'ADJEKTIV'} · {word.id.toUpperCase()}
      </div>
    </Blueprint>
  );
};
