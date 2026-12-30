import React from 'react';
import { useCurrentFrame, interpolate } from 'remotion';
import { COLORS, FONT } from '../theme';
import { Blueprint } from './Blueprint';
import { ChipRow } from './Chip';
import { renderHl } from './Highlight';
import { ALL_WORDS, type Morpheme } from '../data/words';
import { prefixInk } from '../data/prefixes';

// 拆装时刻:可分前缀在句子里跳尾 + 完成时 ge 三明治
// 720 帧(24s),放在 Sequence 内使用
// 句子素材全部来自词条数据的 sepForms,换词干(E04–E07)不用改组件
// endAt(可选):完成时阶段在哪一帧淡出完毕,默认 720;配音比 720 帧长时(E06 起)传场景时长
export const SeparationMoment: React.FC<{ wordId?: string; sheet?: string; endAt?: number }> = ({
  wordId = 'aufsetzen', sheet = 'BLATT 03-SEP', endAt = 720,
}) => {
  const frame = useCurrentFrame();
  const fade = (a: number, b: number, c: number, d: number) =>
    interpolate(frame, [a, b, c, d], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  const word = ALL_WORDS.find((w) => w.id === wordId);
  const forms = word?.sepForms;
  const pfx = word?.morphemes.find((m) => m.kind === 'prefix');
  const pfxLabel = pfx?.t ?? '';
  const pfxColor = prefixInk(pfx?.prefix ?? 'black');

  // 三个阶段依次淡入淡出:同一高度的两个阶段(错位/跳尾)首尾相接不重叠,避免叠字
  const wrongOp = fade(20, 50, 250, 280);
  const flyOp = fade(295, 325, 480, 510);
  const geOp = fade(515, 545, Math.max(690, endAt - 30), Math.max(720, endAt));

  const flyP = interpolate(frame, [315, 395], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const flyEase = flyP * flyP * (3 - 2 * flyP);

  if (!word || !forms) {
    return (
      <Blueprint sheet={sheet}>
        <div style={{ position: 'absolute', left: 150, top: 300, fontSize: 44, color: COLORS.inkDim, fontFamily: FONT.sans }}>
          该词条缺少拆分示范数据(sepForms)· {wordId}
        </div>
      </Blueprint>
    );
  }

  const participle = `${forms.pastChips.prefix}${forms.pastChips.ge}${forms.pastChips.stem}`;
  const chips: Morpheme[] = [{ t: forms.pastChips.prefix, kind: 'prefix', prefix: pfx?.prefix ?? 'black' }];
  if (forms.pastChips.ge) chips.push({ t: forms.pastChips.ge, kind: 'ge' });
  chips.push({ t: forms.pastChips.stem, kind: 'stem' });

  // 错句里被波浪线指出的部分
  const wrongIdx = forms.wrong.indexOf(forms.wrongHl);
  const wrongHead = wrongIdx === -1 ? forms.wrong : forms.wrong.slice(0, wrongIdx);
  const wrongTail = wrongIdx === -1 ? '' : forms.wrong.slice(wrongIdx + forms.wrongHl.length);

  // 跳尾句里的词干(站 V2 位)
  const midIdx = forms.mid.indexOf(forms.midHl);
  const midHead = midIdx === -1 ? forms.mid : forms.mid.slice(0, midIdx);
  const midTail = midIdx === -1 ? '' : forms.mid.slice(midIdx + forms.midHl.length);

  return (
    <Blueprint sheet={sheet}>
      {/* 标题戳 */}
      <div style={{
        position: 'absolute', left: 150, top: 100, display: 'flex', alignItems: 'center', gap: 28,
      }}>
        <div style={{
          border: `3px solid ${COLORS.prefix.an}`, color: COLORS.prefix.an, borderRadius: 10,
          padding: '10px 30px', fontSize: 48, fontWeight: 900, fontFamily: FONT.sans,
          background: `${COLORS.prefix.an}12`, transform: 'rotate(-2deg)',
          boxShadow: `0 0 30px ${COLORS.prefix.an}33`,
        }}>
          🎬 拆装时刻
        </div>
        <div style={{ fontSize: 32, color: COLORS.inkDim }}>可分前缀:词典里连着,句子里会跳</div>
      </div>

      {/* 阶段一:错误示范 */}
      <div style={{ position: 'absolute', left: 150, top: 330, right: 150, opacity: wrongOp }}>
        <div style={{ fontSize: 76, fontWeight: 700, fontFamily: FONT.sans }}>
          {wrongHead}
          {wrongIdx !== -1 && (
            <span style={{
              color: pfxColor, textDecoration: 'underline wavy',
              textDecorationColor: '#FF6B6B', textUnderlineOffset: 14,
            }}>{forms.wrongHl}</span>
          )}
          {wrongTail}
        </div>
        <div style={{ fontSize: 36, color: '#FF8A8A', marginTop: 26, fontWeight: 700 }}>✗ {forms.wrongZh}</div>
      </div>

      {/* 阶段二:跳尾 */}
      <div style={{ position: 'absolute', left: 150, top: 330, right: 150, opacity: flyOp }}>
        <div style={{ fontSize: 76, fontWeight: 700, fontFamily: FONT.sans, position: 'relative' }}>
          {midHead}
          {midIdx !== -1 && <span style={{ color: COLORS.stem, fontWeight: 900 }}>{forms.midHl}</span>}
          {midTail}
          <span style={{
            display: 'inline-block',
            position: 'relative',
            marginLeft: 16,
            padding: '0 22px',
            border: `3.5px solid ${pfxColor}`, borderRadius: 12,
            color: pfxColor, fontWeight: 900, background: `${pfxColor}1C`,
            // 从句中上方(动词附近)斜向飞落到句尾,飞行段抬离文字行,不压任何字母
            transform: `translate(${(1 - flyEase) * -300}px, ${(1 - flyEase) * -52}px) scale(${0.55 + flyEase * 0.45})`,
            opacity: flyEase,
            boxShadow: `0 0 ${34 * (1 - Math.abs(flyEase * 2 - 1))}px ${pfxColor}66`,
          }}>
            {pfxLabel}
            {forms.stressNote && (
              <span style={{
                position: 'absolute', top: -38, left: '50%', transform: 'translateX(-50%)',
                fontSize: 26, fontWeight: 900, whiteSpace: 'nowrap', color: pfxColor,
                opacity: flyP > 0.9 ? 1 : 0,
              }}>▼ 重读</span>
            )}
          </span>
          .
        </div>
        <div style={{ fontSize: 36, color: COLORS.suffix, marginTop: 26, fontWeight: 700, opacity: flyP > 0.9 ? 1 : 0.3 }}>
          ✓ {forms.midZh}
        </div>
        {forms.stressNote && (
          <div style={{ fontSize: 36, color: pfxColor, marginTop: 14, fontWeight: 800, opacity: flyP > 0.9 ? 1 : 0 }}>
            {forms.stressNote}
          </div>
        )}
      </div>

      {/* 阶段三:完成时 ge 三明治 */}
      <div style={{ position: 'absolute', left: 150, top: 310, right: 150, opacity: geOp }}>
        <div style={{ marginBottom: 40 }}>
          <ChipRow delay={520} morphemes={chips} big />
        </div>
        <div style={{ fontSize: 66, fontWeight: 700, fontFamily: FONT.sans, marginTop: 30 }}>
          {renderHl(forms.past, [
            { t: participle, c: COLORS.ge },
            ...(forms.aux ? [{ t: forms.aux.t, c: COLORS.prefix.mit }] : []),
          ])}
        </div>
        <div style={{ fontSize: 34, color: COLORS.inkDim, marginTop: 24 }}>
          {forms.pastZh}
        </div>
        {forms.aux && (
          <div style={{
            display: 'inline-block', marginTop: 28, padding: '6px 24px', borderRadius: 12,
            border: `3px solid ${COLORS.prefix.mit}`, color: COLORS.prefix.mit,
            background: `${COLORS.prefix.mit}18`, fontSize: 34, fontWeight: 800,
            opacity: interpolate(frame, [600, 620], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }),
          }}>
            助动词 {forms.aux.t} · {forms.aux.noteZh}
          </div>
        )}
      </div>

      {/* 阶段指示器 */}
      <div style={{ position: 'absolute', left: 150, bottom: 90, display: 'flex', gap: 16, alignItems: 'center' }}>
        {['错位', '跳尾', 'ge 三明治'].map((label, i) => {
          const active = (i === 0 && frame < 295) || (i === 1 && frame >= 295 && frame < 515) || (i === 2 && frame >= 515);
          return (
            <div key={label} style={{
              fontFamily: FONT.sans, fontSize: 24, fontWeight: 700, padding: '8px 22px', borderRadius: 999,
              border: `2.5px solid ${active ? COLORS.stem : `${COLORS.line}44`}`,
              color: active ? COLORS.stem : COLORS.inkDim,
              background: active ? `${COLORS.stem}18` : 'transparent',
            }}>
              {i + 1} · {label}
            </div>
          );
        })}
      </div>
    </Blueprint>
  );
};
