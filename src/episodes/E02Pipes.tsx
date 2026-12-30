import React from 'react';
import {AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig, interpolate, spring} from 'remotion';
import {Blueprint} from '../components/Blueprint';
import {Pipe, PlugFlash} from '../components/Pipe';
import {Machine} from '../components/Machine';
import {MicroArrow} from '../components/MicroArrow';
import {ChipRow} from '../components/Chip';
import {PREFIXES, E02_PIPE_ORDER, type PrefixInfo, type PrefixId} from '../data/prefixes';
import {wordById} from '../data/words';
import {COLORS, FONT} from '../theme';

// ============ E02 · 十根管道(前缀集) ============
export const E02_INTRO = 600; // 20s
export const E02_SEG = 750; // 25s × 10
export const E02_OUTRO = 540; // 18s
export const E02_DURATION = E02_INTRO + E02_SEG * E02_PIPE_ORDER.length + E02_OUTRO; // 8640 = 4:48

const KIND_LABEL: Record<PrefixInfo['kind'], string> = {
  separable: 'SEPARABLE · 可分',
  inseparable: 'INSEPARABLE · 黑盒',
  dual: 'DUAL · 双面管',
};

const Intro: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = (d: number) => spring({frame: frame - d, fps, config: {damping: 14}, durationInFrames: 20});

  return (
    <Blueprint sheet="BLATT 02-0">
      <div style={{position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'}}>
        <div style={{fontFamily: FONT.mono, fontSize: 34, letterSpacing: 14, color: COLORS.stem, opacity: s(5)}}>
          W O R T W E R K
        </div>
        <div style={{fontSize: 38, color: COLORS.inkDim, marginTop: 18, opacity: s(15)}}>
          德语造词厂 · 第一季 E02
        </div>
        <div style={{fontSize: 130, fontWeight: 900, marginTop: 40, letterSpacing: 6, opacity: s(30)}}>
          十根管道
        </div>
        <div style={{fontFamily: FONT.mono, fontSize: 30, letterSpacing: 8, color: COLORS.inkDim, marginTop: 16, opacity: s(45)}}>
          DIE ZEHN ROHRE
        </div>
        <div style={{fontSize: 46, marginTop: 60, color: COLORS.ink, opacity: s(60)}}>
          前缀 = 方向管道 —— <span style={{color: COLORS.ge}}>插对方向,机器才开机</span>
        </div>
        {/* 十根管桩 */}
        <div style={{display: 'flex', gap: 22, marginTop: 90}}>
          {E02_PIPE_ORDER.map((id, i) => {
            const p = PREFIXES[id];
            return (
              <div key={id} style={{textAlign: 'center', opacity: s(75 + i * 6), transform: `translateY(${(1 - s(75 + i * 6)) * 30}px)`}}>
                <div style={{width: 104, height: 24, borderRadius: 6, background: `${p.color}2E`, border: `2.5px solid ${p.color}`}} />
                <div style={{fontSize: 27, fontWeight: 800, marginTop: 12, color: p.color, fontFamily: FONT.mono}}>{p.label}</div>
              </div>
            );
          })}
        </div>
      </div>
    </Blueprint>
  );
};

const PipeSegment: React.FC<{id: PrefixId; index: number}> = ({id, index}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const p = PREFIXES[id];
  const w = wordById(p.sampleWordId);
  const pipeProgress =
    interpolate(frame, [0, 55], [0, 0.75], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}) +
    interpolate(frame, [258, 288], [0, 0.25], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const machineOp = interpolate(frame, [195, 255], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const flashT = interpolate(frame, [288, 320], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const in1 = (d: number) => interpolate(frame, [d, d + 16], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const rise = (d: number, dist = 36) => {
    const pr = interpolate(frame, [d, d + 18], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
    return {opacity: pr, transform: `translateY(${(1 - pr) * dist}px)`};
  };
  const labelSize = p.label.length > 5 ? 88 : 150;

  return (
    <Blueprint sheet={`BLATT 02-${index + 1}`}>
      {/* 标签头 */}
      <div style={{position: 'absolute', left: 64, top: 56, fontFamily: FONT.mono, fontSize: 26, letterSpacing: 3, color: COLORS.inkDim, opacity: in1(0)}}>
        PIPE {index + 1}/10 · {KIND_LABEL[p.kind]}
      </div>

      {/* 前缀大标签 + 方向图示 */}
      <div style={{position: 'absolute', left: 150, top: 130, display: 'flex', alignItems: 'center', gap: 40, ...rise(10, 50)}}>
        <span style={{fontSize: labelSize, fontWeight: 900, color: p.color, fontFamily: FONT.mono, textShadow: `0 0 40px ${p.color}44`}}>
          {p.label}
        </span>
        <MicroArrow id={p.id} color={p.color} size={96} />
      </div>

      {/* 管道 + 机床(右侧) */}
      <svg width={1920} height={130} style={{position: 'absolute', left: 0, top: 300, opacity: in1(5)}}>
        {/* 管道中心线 y=40 → 屏幕 340,与机床左侧接口中心(screen 135+205)对齐;
            x0=28 让管口正好从蓝图图框伸出,不越界 */}
        <Pipe color={p.color} progress={pipeProgress} y={40} x0={28} socketX={1171} />
        <PlugFlash x={1171} y={40} color={p.color} t={flashT} />
      </svg>
      <Machine variant={p.machine} nr={`WERK ${String(index + 1).padStart(2, '0')}`} style={{position: 'absolute', left: 1120, top: 135, opacity: machineOp}} />

      {/* 含义 */}
      <div style={{position: 'absolute', left: 150, top: 460, ...rise(45)}}>
        <div style={{fontSize: 76, fontWeight: 900, color: COLORS.ink}}>{p.meaningZh}</div>
        <div style={{fontSize: 34, fontFamily: FONT.mono, color: COLORS.inkDim, marginTop: 14, letterSpacing: 3}}>{p.meaningEn.toUpperCase()}</div>
        <div style={{fontSize: 33, color: COLORS.inkDim, marginTop: 26, maxWidth: 860, lineHeight: 1.55}}>{p.noteZh}</div>
      </div>

      {/* 底部:语素芯片 → 整词 */}
      <div style={{position: 'absolute', left: 150, right: 150, bottom: 120, display: 'flex', alignItems: 'center', gap: 30, ...rise(310, 60)}}>
        <ChipRow morphemes={w.morphemes} delay={310} />
        <span style={{fontSize: 44, color: COLORS.inkDim}}>→</span>
        <span style={{fontSize: 68, fontWeight: 900}}>{w.article && <span style={{color: COLORS.gender[w.article], fontSize: 46}}>{w.article} </span>}{w.surface}</span>
        <span style={{fontSize: 34, fontFamily: FONT.mono, color: COLORS.inkDim}}>{w.ipa}</span>
        <span style={{fontSize: 40, color: COLORS.ink}}>{w.zh.split(';')[0]}</span>
      </div>
      <div style={{position: 'absolute', left: 150, bottom: 60, fontSize: 32, color: COLORS.inkDim, opacity: in1(380), maxWidth: 1300}}>
        {w.example} —— {w.exampleZh}
      </div>

      {/* 进度点(置于芯片行上方空区,避免被芯片遮挡) */}
      <div style={{position: 'absolute', left: 150, bottom: 222, display: 'flex', gap: 14, opacity: in1(0)}}>
        {E02_PIPE_ORDER.map((pid, i) => (
          <div key={pid} style={{
            width: 14, height: 14, borderRadius: 7,
            background: i === index ? PREFIXES[pid].color : 'rgba(255,255,255,0.14)',
            boxShadow: i === index ? `0 0 12px ${PREFIXES[pid].color}` : 'none',
          }} />
        ))}
      </div>
    </Blueprint>
  );
};

const Outro: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = (d: number) => spring({frame: frame - d, fps, config: {damping: 14}, durationInFrames: 20});

  return (
    <Blueprint sheet="BLATT 02-END">
      <div style={{position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
        <div style={{fontSize: 72, fontWeight: 900, marginTop: 90, opacity: s(5)}}>管道图例 · LEGEND</div>
        <div style={{display: 'grid', gridTemplateColumns: 'repeat(5, 320px)', gap: 26, marginTop: 70}}>
          {E02_PIPE_ORDER.map((id, i) => {
            const p = PREFIXES[id];
            return (
              <div key={id} style={{
                border: `2.5px solid ${p.color}88`, borderRadius: 14, padding: '22px 28px',
                background: `${p.color}12`, opacity: s(20 + i * 5),
              }}>
                <div style={{height: 12, width: 64, borderRadius: 6, background: p.color, marginBottom: 16}} />
                <div style={{fontSize: p.label.length > 8 ? 27 : 40, fontWeight: 900, color: p.color, fontFamily: FONT.mono, whiteSpace: 'nowrap'}}>{p.label}</div>
                <div style={{fontSize: 30, marginTop: 10, color: COLORS.ink}}>{p.meaningZh}</div>
              </div>
            );
          })}
        </div>
        <div style={{fontSize: 32, color: COLORS.inkDim, marginTop: 56, opacity: s(90)}}>
          彩蛋 · 另有三根辅管道 <span style={{color: COLORS.prefix.ueber}}>über</span> / <span style={{color: COLORS.prefix.um}}>um</span> / <span style={{color: COLORS.prefix.durch}}>durch</span> —— 在产线里等它们
        </div>
        <div style={{fontSize: 44, fontWeight: 800, marginTop: 40, opacity: s(110)}}>
          NEXT · <span style={{color: COLORS.stem}}>E03 SETZEN 产线开机</span>
        </div>
      </div>
    </Blueprint>
  );
};

export const E02Pipes: React.FC = () => {
  return (
    <AbsoluteFill>
      <Sequence durationInFrames={E02_INTRO}><Intro /></Sequence>
      {E02_PIPE_ORDER.map((id, i) => (
        <Sequence key={id} from={E02_INTRO + i * E02_SEG} durationInFrames={E02_SEG}>
          <PipeSegment id={id} index={i} />
        </Sequence>
      ))}
      <Sequence from={E02_INTRO + E02_SEG * E02_PIPE_ORDER.length} durationInFrames={E02_OUTRO}>
        <Outro />
      </Sequence>
    </AbsoluteFill>
  );
};
