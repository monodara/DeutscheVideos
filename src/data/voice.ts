import type { Cue } from './fahren';

// ============ "先配音,再定时长"的公共部分(E07 起;E06 stehen 仍用 stehen.ts 里的同名实现) ============
// 每条旁白:id 稳定(配音文件名);text = 字幕(中德混排);voice = 配音读的纯中文(省略时读 text)。
// minAt(可选):这句最早从场景内第几帧开始,用于对齐固定节拍的动画。
export type VCue = { id: string; text: string; voice?: string; minAt?: number };

export const VOICE_LEAD = 9; // 场景开头到第一句的帧数
export const VOICE_GAP = 8; // 句间停顿
export const VOICE_TAIL = 24; // 最后一句结束到场景结束

export type Timing = Record<string, { frames: number; voice: string }>;

export type Laid = {
  cues: Cue[]; // 给 Subtitle 用:at = 相对场景起点的秒数
  start: Record<string, number>; // 每条的开始帧(相对场景)
  end: Record<string, number>;
  duration: number; // 场景总帧数
  estimated: string[]; // 时长是估算的条目(未合成或文字已改)
};

// 多段场景(如 S3:总览 → 每根放大 → 回总览)的一段
export type Segment = { key: string; laid: Laid; cues: VCue[]; start: number };

export const voiceText = (c: VCue): string => c.voice ?? c.text;

// 还没合成过的条目按 4.3 字/秒、标点 +0.25 秒估算,方便先写代码
const estimateFrames = (c: VCue): number => {
  const s = voiceText(c);
  const chars = [...s].filter((ch) => ch.charCodeAt(0) > 0x2e80 && !',。:;!?、,'.includes(ch)).length;
  const pauses = [...s].filter((ch) => ',。:;、,'.includes(ch)).length;
  return Math.round((chars / 4.3 + pauses * 0.25) * 30);
};

export type LayoutOpts = { min?: number; hold?: Record<string, number>; lead?: number };

// 绑定某一集的配音时长表,返回该集用的 layout()
export const makeLayout = (timing: Timing) => {
  const cueFrames = (c: VCue): number => {
    const t = timing[c.id];
    return t && t.voice === voiceText(c) ? t.frames : estimateFrames(c);
  };
  // opts.min:场景最短帧数;opts.hold:某条之后额外停顿的帧数;opts.lead:开头留白帧数
  const layout = (cues: VCue[], opts: LayoutOpts = {}): Laid => {
    let t = opts.lead ?? VOICE_LEAD;
    const start: Record<string, number> = {};
    const end: Record<string, number> = {};
    const out: Cue[] = [];
    const estimated: string[] = [];
    for (const c of cues) {
      if (c.minAt !== undefined) t = Math.max(t, c.minAt);
      start[c.id] = t;
      out.push({ at: t / 30, text: c.text });
      const tt = timing[c.id];
      if (!tt || tt.voice !== voiceText(c)) estimated.push(c.id);
      t += cueFrames(c);
      end[c.id] = t;
      t += VOICE_GAP + (opts.hold?.[c.id] ?? 0);
    }
    const duration = Math.max(opts.min ?? 0, t - VOICE_GAP + VOICE_TAIL);
    return { cues: out, start, end, duration, estimated };
  };
  return { layout, cueFrames };
};

// 带量词时用:2 读"两"(两个),其余同 zhNum
export const zhCount = (n: number): string => (n === 2 ? '两' : zhNum(n));

// 1–99 的中文数字,旁白里的数量从数据生成
export const zhNum = (n: number): string => {
  const d = '零一二三四五六七八九';
  if (n < 10) return d[n];
  const tens = Math.floor(n / 10);
  const ones = n % 10;
  return `${tens === 1 ? '' : d[tens]}十${ones ? d[ones] : ''}`;
};
