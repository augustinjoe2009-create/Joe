import React, {useId} from 'react';
import {BallState, INK, range} from '../lib';

const pent = (cx: number, cy: number, r: number, a0: number) =>
  range(5).map((i) => {
    const a = a0 + (i * Math.PI * 2) / 5;
    return `${(cx + Math.cos(a) * r).toFixed(2)},${(cy + Math.sin(a) * r).toFixed(2)}`;
  }).join(' ');

/** Le ballon, fil rouge du film. Dessiné en unités de rayon 100. */
export const Ball: React.FC<BallState & {squash?: number; dir?: number; opacity?: number}> = ({x, y, r, rot, squash = 0, dir = 0, opacity = 1}) => {
  const id = 'b' + useId().replace(/\W/g, '');
  const up = -Math.PI / 2;
  return (
    <g transform={`translate(${x} ${y}) rotate(${dir}) scale(${(r / 100) * (1 + squash)} ${(r / 100) * (1 - squash)}) rotate(${-dir})`} opacity={opacity}>
      <clipPath id={id}><circle r={100} /></clipPath>
      <circle r={100} fill="#fff" stroke={INK} strokeWidth={r < 60 ? 22 : 15} />
      <g clipPath={`url(#${id})`}>
        <g transform={`rotate(${rot})`}>
          <polygon points={pent(0, 0, 35, up)} fill="#2a2438" />
          {range(5).map((i) => {
            const a = up + (i * Math.PI * 2) / 5;
            const c = Math.cos(a), s = Math.sin(a);
            return (
              <g key={i} stroke="#2a2438" strokeWidth={7}>
                <line x1={c * 33} y1={s * 33} x2={c * 64} y2={s * 64} />
                <polygon points={pent(c * 96, s * 96, 35, a + Math.PI)} fill="#2a2438" />
                <line x1={c * 64} y1={s * 64} x2={Math.cos(a + 0.45) * 88} y2={Math.sin(a + 0.45) * 88} />
                <line x1={c * 64} y1={s * 64} x2={Math.cos(a - 0.45) * 88} y2={Math.sin(a - 0.45) * 88} />
              </g>
            );
          })}
        </g>
        <path d="M-110 30Q-10 90 100-40L120 120L-110 120Z" fill="#241a4a" opacity={0.2} />
        <ellipse cx={-34} cy={-46} rx={26} ry={15} fill="#fff" opacity={0.75} transform="rotate(-35 -34 -46)" />
      </g>
      <circle r={100} fill="none" stroke={INK} strokeWidth={r < 60 ? 14 : 9} />
    </g>
  );
};
