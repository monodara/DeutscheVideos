import React from 'react';

// 前缀方向微图标:48×48 SVG,蓝图白描风格
export const MicroArrow: React.FC<{id: string; color: string; size?: number}> = ({id, color, size = 64}) => {
  const common = {stroke: color, strokeWidth: 4.5, fill: 'none', strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const};
  const head = (x: number, y: number, dx: number, dy: number) => {
    // 箭头小三角:尖端在 (x,y),底边在行进方向的反侧
    const s = 12;
    const nx = dy, ny = -dx;
    const p1 = `${x - dx * s + nx * s * 0.6},${y - dy * s + ny * s * 0.6}`;
    const p2 = `${x - dx * s - nx * s * 0.6},${y - dy * s - ny * s * 0.6}`;
    return <polygon points={`${x},${y} ${p1} ${p2}`} fill={color} />;
  };

  const glyph = () => {
    switch (id) {
      case 'ab': // ↘ 掉落
        return (<>{head(16, 34, 0.5, 0.87)}<path d="M14 12 L 15 32" {...common} /></>);
      case 'an': // 贴墙
        return (<>{head(30, 24, 1, 0)}<path d="M8 24 L 26 24" {...common} /><path d="M34 10 L 34 38" {...common} /></>);
      case 'auf': // ↑ 向上
        return (<>{head(24, 10, 0, -1)}<path d="M24 38 L 24 14" {...common} /><path d="M14 44 L 34 44" {...common} /></>);
      case 'aus': // 出箱
        return (<>{head(44, 24, 1, 0)}<path d="M14 10 L 14 38 M14 24 L 38 24" {...common} /><path d="M46 10 L 46 38" {...common} opacity={0.5} /></>);
      case 'ein': // 入箱
        return (<>{head(30, 24, 1, 0)}<path d="M6 24 L 26 24" {...common} /><path d="M34 10 L 34 38 M34 10 L 44 10 M34 38 L 44 38" {...common} /></>);
      case 'mit': // 双箭头
        return (<>{head(38, 15, 1, 0)}<path d="M10 15 L 30 15" {...common} />{head(38, 33, 1, 0)}<path d="M10 33 L 30 33" {...common} /></>);
      case 'nach': // 虚线跟随
        return (<>{head(40, 24, 1, 0)}<path d="M6 24 L 16 24 M22 24 L 32 24" {...common} strokeDasharray="1 0" /></>);
      case 'vor': // 越过旗线
        return (<>{head(40, 18, 1, 0)}<path d="M8 18 L 32 18" {...common} /><path d="M22 8 L 22 40" {...common} opacity={0.6} /></>);
      case 'zu': // 合门
        return (<>{head(32, 24, 1, 0)}<path d="M6 24 L 26 24" {...common} /><path d="M36 8 L 40 24 L 36 40" {...common} /></>);
      case 'ueber': // 拱越
        return (<>{head(36, 10, 0.9, -0.45)}<path d="M8 38 Q 24 4 38 14" {...common} /><rect x="30" y="30" width="12" height="10" {...common} /></>);
      case 'um': // 环绕
        return (<>{head(34, 10, 0.7, -0.7)}<path d="M38 30 A 14 12 0 1 1 34 12" {...common} /></>);
      case 'durch': // 穿箱
        return (<>{head(44, 24, 1, 0)}<path d="M4 24 L 40 24" {...common} /><rect x="16" y="12" width="14" height="24" {...common} opacity={0.6} /></>);
      default: // 黑盒:无方向,只有漩涡
        return (<>{<path d="M24 24 m -12 0 a 12 12 0 1 1 12 12 a 7 7 0 1 1 -7 -7 a 3 3 0 1 0 3 3" {...common} />}</>);
    }
  };

  return (
    <svg width={size} height={size} viewBox="0 0 48 48">
      {glyph()}
    </svg>
  );
};
