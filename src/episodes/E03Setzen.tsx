import React from 'react';
import {AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig, interpolate, spring} from 'remotion';
import {Blueprint} from '../components/Blueprint';
import {Machine} from '../components/Machine';
import {Piktogram} from '../components/Piktogram';
import {ChipRow} from '../components/Chip';
import {WordCard} from '../components/WordCard';
import {SeparationMoment} from '../components/SeparationMoment';
import {SETZEN_LINE, wordById} from '../data/words';
import {COLORS, FONT} from '../theme';

// ============ E03 · SETZEN 产线 ============
export const E03_INTRO = 450; // 15s
export const E03_BASE = 360; // 12s
export const E03_CARD = 615; // 20.5s × 10
export const E03_SEP = 720; // 24s
export const E03_OUTRO = 480; // 16s
export const E03_DURATION = E03_INTRO + E03_BASE + E03_CARD * SETZEN_LINE.length + E03_SEP + E03_OUTRO; // 8160 = 4:32

const Intro: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = (d: number) => spring({frame: frame - d, fps, config: {damping: 13}, durationInFrames: 22});

  return (
    <Blueprint sheet="BLATT 03-0">
      <div style={{position: 'absolute', left: 0, right: 0, top: 90, textAlign: 'center', opacity: s(5)}}>
        <div style={{fontSize: 64, fontWeight: 900, letterSpacing: 4}}>
          E03 · <span style={{color: COLORS.stem}}>SETZEN</span> 产线
        </div>
        <div style={{fontSize: 34, color: COLORS.inkDim, marginTop: 16}}>
          基本动作:放置 · to put
        </div>
      </div>
      {/* 动作小人 → 工业化机床 */}
      <div style={{position: 'absolute', left: 210, top: 280, opacity: s(20), transform: `scale(${interpolate(s(20), [0, 1], [0.8, 1])})`}}>
        <Piktogram variant="setzen" size={320} />
        <div style={{textAlign: 'center', fontSize: 28, color: COLORS.inkDim, marginTop: 10, fontFamily: FONT.mono, letterSpacing: 3}}>BASIC ACTION</div>
      </div>
      <div style={{position: 'absolute', left: 640, top: 400, fontSize: 60, color: COLORS.inkDim, opacity: s(55)}}>→ 工业化 →</div>
      <div style={{position: 'absolute', left: 1060, top: 240, opacity: s(75), transform: `scale(${interpolate(s(75), [0, 1], [0.7, 1])})`}}>
        <Machine variant="setzen" nr="WERK 03" />
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 120, textAlign: 'center', fontSize: 42, opacity: s(100)}}>
        这台机器只做一件事:<span style={{color: COLORS.ge}}>把东西放到该在的位置上</span>
      </div>
    </Blueprint>
  );
};

const BaseWord: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = (d: number) => spring({frame: frame - d, fps, config: {damping: 13}, durationInFrames: 20});
  const w = wordById('setzen');

  return (
    <Blueprint sheet="BLATT 03-0b">
      <Machine variant="setzen" nr="WERK 03" style={{position: 'absolute', left: 130, top: 330, transform: 'scale(1.25)'}} />
      <div style={{position: 'absolute', left: 780, top: 260, opacity: s(5)}}>
        <div style={{fontFamily: FONT.mono, fontSize: 28, letterSpacing: 4, color: COLORS.inkDim}}>HOST FORM · 主机形态</div>
        <div style={{marginTop: 40}}><ChipRow morphemes={w.morphemes} delay={10} big /></div>
        <div style={{fontSize: 120, fontWeight: 900, marginTop: 44}}>{w.surface}</div>
        <div style={{fontSize: 40, fontFamily: FONT.mono, color: COLORS.inkDim, marginTop: 24}}>{w.ipa}</div>
        <div style={{fontSize: 56, fontWeight: 800, marginTop: 36}}>{w.zh}</div>
        <div style={{fontSize: 34, color: COLORS.inkDim, marginTop: 24, maxWidth: 900, lineHeight: 1.6}}>
          所有派生词都从这台机器出发:前缀决定方块去哪,后缀决定出货形态。
        </div>
      </div>
    </Blueprint>
  );
};

const Outro: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = (d: number) => spring({frame: frame - d, fps, config: {damping: 13}, durationInFrames: 20});

  return (
    <Blueprint sheet="BLATT 03-END">
      <div style={{position: 'absolute', left: 180, top: 200}}>
        <div style={{fontFamily: FONT.mono, fontSize: 30, letterSpacing: 5, color: COLORS.inkDim, opacity: s(5)}}>SHIFT REPORT · 交接班记录</div>
        <div style={{fontSize: 150, fontWeight: 900, marginTop: 30, opacity: s(15)}}>
          <span style={{color: COLORS.stem}}>10</span> 词产出
        </div>
        <div style={{fontSize: 36, color: COLORS.inkDim, marginTop: 36, lineHeight: 1.7, opacity: s(35)}}>
          setzen 家族全图 15+ 词,复习日全厂巡检<br />
          别忘了:Absatz 一词三义(段落 · 鞋跟 · 销量)
        </div>
      </div>
      <div style={{position: 'absolute', right: 140, top: 260, opacity: s(55), transform: `scale(${interpolate(s(55), [0, 1], [0.75, 1])})`}}>
        <Machine variant="nehmen" nr="WERK 04" style={{transform: 'scale(0.9)'}} />
      </div>
      <div style={{position: 'absolute', right: 160, top: 620, fontSize: 44, fontWeight: 800, opacity: s(80)}}>
        NEXT · <span style={{color: COLORS.ge}}>E04 NEHMEN 抓取钳开机</span>
      </div>
    </Blueprint>
  );
};

export const E03Setzen: React.FC = () => {
  const cardsStart = E03_INTRO + E03_BASE;
  // 拆装时刻的主角:数据里标了 sepMoment 的那个词条
  const sepWord = SETZEN_LINE.find((w) => w.sepMoment) ?? SETZEN_LINE[0];
  return (
    <AbsoluteFill>
      <Sequence durationInFrames={E03_INTRO}><Intro /></Sequence>
      <Sequence from={E03_INTRO} durationInFrames={E03_BASE}><BaseWord /></Sequence>
      {SETZEN_LINE.map((w, i) => (
        <Sequence key={w.id} from={cardsStart + i * E03_CARD} durationInFrames={E03_CARD}>
          <WordCard word={w} index={i} total={SETZEN_LINE.length} lineName="SETZEN" durationInFrames={E03_CARD} />
        </Sequence>
      ))}
      <Sequence from={cardsStart + E03_CARD * SETZEN_LINE.length} durationInFrames={E03_SEP}>
        <SeparationMoment wordId={sepWord.id} />
      </Sequence>
      <Sequence from={cardsStart + E03_CARD * SETZEN_LINE.length + E03_SEP} durationInFrames={E03_OUTRO}>
        <Outro />
      </Sequence>
    </AbsoluteFill>
  );
};
