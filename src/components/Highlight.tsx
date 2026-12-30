import React from 'react';

// 例句高亮:把句子按高亮片段切分,片段用同色 + 900 字重 + 光晕突出
export const renderHl = (text: string, hl?: {t: string; c: string}[]) => {
  if (!hl) return <>{text}</>;
  let parts: {t: string; c?: string}[] = [{t: text}];
  for (const h of hl) {
    const next: {t: string; c?: string}[] = [];
    for (const p of parts) {
      if (p.c) { next.push(p); continue; }
      const idx = p.t.indexOf(h.t);
      if (idx === -1) { next.push(p); continue; }
      if (idx > 0) next.push({t: p.t.slice(0, idx)});
      next.push({t: h.t, c: h.c});
      if (idx + h.t.length < p.t.length) next.push({t: p.t.slice(idx + h.t.length)});
    }
    parts = next;
  }
  return (
    <>
      {parts.map((p, i) =>
        p.c ? (
          <span key={i} style={{color: p.c, fontWeight: 900, textShadow: `0 0 20px ${p.c}55`}}>{p.t}</span>
        ) : (
          <span key={i}>{p.t}</span>
        ),
      )}
    </>
  );
};
