import React from 'react';
import {COLORS} from '../theme';
import type {MachineVariant} from '../data/prefixes';

// DIN 安全标志风格的动作小人:词根本义的"图示"
// 白描小人 + 标志环,像德国车间里的指示牌
export const Piktogram: React.FC<{variant: MachineVariant; size?: number}> = ({variant, size = 260}) => {
  const L = {stroke: COLORS.ink, strokeWidth: 7, fill: 'none', strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const};
  const block = (x: number, y: number, s = 34, color = COLORS.stem) => (
    <rect x={x - s / 2} y={y - s} width={s} height={s} rx={4} fill={`${color}22`} stroke={color} strokeWidth={3.5} />
  );

  const pose = () => {
    switch (variant) {
      case 'setzen': // 放置:小人把方块放到基座上
        return (
          <>
            <circle cx={120} cy={92} r={17} {...L} />
            <path d="M120 109 L120 168" {...L} />
            <path d="M120 168 L100 224 M120 168 L142 224" {...L} />
            <path d="M120 122 L172 152" {...L} />
            <rect x={186} y={196} width={84} height={16} rx={3} {...L} />
            {block(228, 196)}
          </>
        );
      case 'nehmen': // 拿取:小人伸手抓取悬浮物
        return (
          <>
            <circle cx={100} cy={92} r={17} {...L} />
            <path d="M100 109 L100 168" {...L} />
            <path d="M100 168 L84 224 M100 168 L118 224" {...L} />
            <path d="M100 122 L156 112" {...L} />
            {block(200, 112)}
            <path d="M178 92 L188 102 M222 92 L212 102" {...L} strokeWidth={5} />
          </>
        );
      case 'tragen': // 搬运:小人扛箱前行
        return (
          <>
            <circle cx={110} cy={86} r={17} {...L} />
            <path d="M110 103 L110 168" {...L} />
            <path d="M110 168 L92 218 M110 168 L134 214" {...L} />
            <path d="M110 116 L142 96" {...L} />
            {block(178, 104, 44, COLORS.prefix.vor)}
          </>
        );
      case 'halten': // 持握:小人握杆站定
        return (
          <>
            <circle cx={130} cy={86} r={17} {...L} />
            <path d="M130 103 L130 168" {...L} />
            <path d="M130 168 L112 224 M130 168 L150 224" {...L} />
            <path d="M130 118 L176 118" {...L} />
            <path d="M176 40 L176 196" {...L} strokeWidth={9} />
          </>
        );
      case 'fallen': // 落下:小人坠落
        return (
          <>
            <circle cx={140} cy={70} r={17} {...L} transform="rotate(24 140 70)" />
            <path d="M136 88 L124 138" {...L} />
            <path d="M124 138 L106 178 M124 138 L146 172" {...L} />
            <path d="M134 104 L100 128 M136 96 L172 116" {...L} />
            <line x1={60} y1={230} x2={240} y2={230} {...L} />
          </>
        );
      case 'ziehen': // 拉拽:小人后仰拉绳
        return (
          <>
            <circle cx={104} cy={92} r={17} {...L} />
            <path d="M104 109 L112 166" {...L} />
            <path d="M112 166 L98 222 M112 166 L136 220" {...L} />
            <path d="M104 120 L146 96" {...L} />
            <path d="M146 96 L216 60" {...L} strokeWidth={5} />
            {block(238, 60, 30, COLORS.prefix.vor)}
          </>
        );
      case 'denken': // 思考:齿轮在头顶
        return (
          <>
            <circle cx={120} cy={110} r={17} {...L} />
            <path d="M120 127 L120 180" {...L} />
            <path d="M120 180 L102 230 M120 180 L140 230" {...L} />
            <g>
              <circle cx={170} cy={70} r={26} {...L} strokeDasharray="9 7" />
              <circle cx={170} cy={70} r={9} {...L} strokeWidth={5} />
            </g>
            <path d="M132 92 L148 80" {...L} strokeDasharray="4 8" strokeWidth={4} />
          </>
        );
      case 'stehen': // 站立:小人立上标台
        return (
          <>
            <circle cx={130} cy={70} r={17} {...L} />
            <path d="M130 87 L130 146" {...L} />
            <path d="M130 146 L118 196 M130 146 L144 196" {...L} />
            <path d="M130 96 L110 116 M130 96 L152 112" {...L} />
            <rect x={88} y={196} width={90} height={16} rx={3} {...L} />
          </>
        );
      default: // generic
        return (
          <>
            <circle cx={130} cy={86} r={17} {...L} />
            <path d="M130 103 L130 168" {...L} />
            <path d="M130 168 L112 224 M130 168 L148 224" {...L} />
            <path d="M130 118 L108 150 M130 118 L152 150" {...L} />
          </>
        );
    }
  };

  return (
    <svg width={size} height={size} viewBox="0 0 300 300">
      <circle cx={150} cy={150} r={128} stroke={COLORS.line} strokeWidth={4} fill="none" opacity={0.75} strokeDasharray="26 10" />
      <circle cx={150} cy={150} r={116} stroke={COLORS.line} strokeWidth={2} fill="none" opacity={0.4} />
      {pose()}
    </svg>
  );
};
