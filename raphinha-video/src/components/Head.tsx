import React, {useId} from 'react';
import {clamp, dark, INK, light, osc} from '../lib';

export type Mouth = 'smile' | 'grin' | 'sad' | 'neutral' | 'shout' | 'sleep';
export type Expr = {mouth?: Mouth; lid?: number; brow?: number; gx?: number; gy?: number};
export type Look = {
  skin: string; hair: string;
  style: 'short' | 'curly' | 'long' | 'bald' | 'bun';
  beard?: boolean; mustache?: boolean; glasses?: boolean; hat?: string;
};

export const blink = (f: number, seed = 0) => {
  const t = (((f + seed * 37) % 88) + 88) % 88;
  return t < 7 ? Math.sin((Math.PI * t) / 6.5) : 0;
};

const FACE = 'M-62-40C-70-102 62-118 84-45C91-20 91 8 85 30C78 68 54 97 22 97C-14 97-48 66-60 20Z';

export const Head: React.FC<{look: Look; expr?: Expr; f: number; seed?: number; wind?: number; wet?: boolean; back?: boolean}> = ({
  look, expr = {}, f, seed = 0, wind = 1, wet, back,
}) => {
  const id = 'h' + useId().replace(/\W/g, '');
  const {skin, hair, style} = look;
  const sh = dark(skin, 0.2);
  const lid = clamp(Math.max(expr.lid ?? 0, blink(f, seed)));
  const gx = (expr.gx ?? 0.4) * 5;
  const gy = (expr.gy ?? 0) * 6;
  const brow = expr.brow ?? 0;
  const mouth = expr.mouth ?? 'smile';
  const s = (i: number) => osc(f, 26, i * 0.17 + seed) * 4 * wind;
  const hl = light(hair, 0.18);

  const eye = (cx: number, rx: number, ry: number) =>
    lid > 0.8 ? (
      <path d={`M${cx - rx} 4Q${cx} 15 ${cx + rx} 4`} fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />
    ) : (
      <g>
        <clipPath id={`${id}e${cx}`}><ellipse cx={cx} cy={3 + lid * 5} rx={rx} ry={ry * (1 - lid)} /></clipPath>
        <ellipse cx={cx} cy={3 + lid * 5} rx={rx} ry={ry * (1 - lid)} fill="#fff" />
        <g clipPath={`url(#${id}e${cx})`}>
          <circle cx={cx + gx} cy={4 + gy} r={10.5} fill="#3b2213" />
          <circle cx={cx + gx + 3.5} cy={gy} r={3.4} fill="#fff" />
        </g>
        <path d={`M${cx - rx} ${3 + lid * 5 - 2}Q${cx} ${3 + lid * 5 - ry * (1 - lid) * 2 + 2} ${cx + rx} ${3 + lid * 5 - 2}`} fill="none" stroke={INK} strokeWidth={5.5} strokeLinecap="round" />
      </g>
    );

  if (back)
    return (
      <g transform="translate(6 -96)" strokeLinejoin="round">
        <path d={FACE} fill={skin} stroke={INK} strokeWidth={8} />
        <ellipse cx={76} cy={14} rx={15} ry={22} fill={skin} stroke={INK} strokeWidth={7} />
        <ellipse cx={-58} cy={14} rx={15} ry={22} fill={skin} stroke={INK} strokeWidth={7} />
        <path d={`M-60 4C-74-34-76-66-54-86L${-48 + s(0)}-101L${-32 + s(0)}-97L${-18 + s(1)}-112L${-2 + s(1)}-104L${14 + s(2)}-115L${28 + s(2)}-105L${46 + s(3)}-109L${56 + s(3)}-97L${76 + s(4)}-90L80-78C92-60 88-20 78 4C70 40 58 58 44 62L-14 62C-40 54-54 34-60 4Z`} fill={hair} stroke={INK} strokeWidth={8} />
        <path d="M-42-80Q-14-96 18-94M32-93Q50-91 62-79" fill="none" stroke={hl} strokeWidth={6} strokeLinecap="round" />
      </g>
    );
  return (
    <g transform="translate(6 -96)" strokeLinejoin="round">
      {style === 'long' && (
        <path d={`M-60-70C-108-40-96 60-${100 + s(1)} 128Q-50 152-20 118L20 60Z`} fill={hair} stroke={INK} strokeWidth={8} />
      )}
      {style === 'bun' && <circle cx={-66} cy={-84 + s(0) * 0.4} r={34} fill={hair} stroke={INK} strokeWidth={8} />}
      <path d={FACE} fill={skin} stroke={INK} strokeWidth={8} />
      <clipPath id={`${id}f`}><path d={FACE} /></clipPath>
      <g clipPath={`url(#${id}f)`}>
        <path d="M-80-60L-30-60C-46 0-26 62 40 84L30 120L-90 120Z" fill={sh} opacity={0.55} />
        <ellipse cx={-4} cy={40} rx={15} ry={9} fill="#e2674a" opacity={0.28} />
        <ellipse cx={74} cy={38} rx={11} ry={8} fill="#e2674a" opacity={0.28} />
        {look.beard && <path d="M-60 14C-34 40-16 40 0 40Q36 26 70 38L96 20L80 110L-60 110Z" fill={hair} opacity={0.92} />}
      </g>
      {/* oreille */}
      <ellipse cx={-58} cy={12} rx={16} ry={22} fill={skin} stroke={INK} strokeWidth={7} />
      <path d="M-62 4Q-50 8-58 22" fill="none" stroke={sh} strokeWidth={6} strokeLinecap="round" />
      {/* cheveux */}
      {style === 'short' && (
        <g>
          <path
            d={`M-60-8C-74-34-76-66-54-86L${-48 + s(0)}-101L${-32 + s(0)}-97L${-18 + s(1)}-112L${-2 + s(1)}-104L${14 + s(2)}-115L${28 + s(2)}-105L${46 + s(3)}-109L${56 + s(3)}-97L${76 + s(4)}-90L78-78C90-66 91-54 86-42C78-60 60-72 38-70C10-67-20-68-38-54C-43-36-43-20-47-6Z`}
            fill={hair} stroke={INK} strokeWidth={8}
          />
          <path d={`M-42-80Q-14-96 18-94M32-93Q50-91 62-79`} fill="none" stroke={hl} strokeWidth={6} strokeLinecap="round" />
        </g>
      )}
      {style === 'curly' && (
        <g fill={hair}>
          {[[-62, -28, 24], [-66, -62, 28], [-44, -94, 30], [-8, -112, 32], [32, -110, 30], [66, -88, 27], [78, -58, 17]].map(([x, y, r], i) => (
            <circle key={i} cx={x + s(i) * 0.6} cy={y} r={r} stroke={INK} strokeWidth={8} />
          ))}
          <path d="M-60-20C-70-80 0-112 84-56C40-72-20-70-44-40Z" />
        </g>
      )}
      {(style === 'long' || style === 'bun') && (
        <path d="M-64 0C-90-60-60-122 14-122C70-122 98-84 87-40C70-74 44-78 26-84C10-58-24-44-42-40Q-44-14-48-2Z" fill={hair} stroke={INK} strokeWidth={8} />
      )}
      {look.hat && (
        <g>
          <path d="M-70-50C-72-150 86-158 88-56Z" fill={look.hat} stroke={INK} strokeWidth={8} />
          <path d="M-100-46Q10-86 122-54Q126-40 108-40Q10-62-84-30Q-104-32-100-46Z" fill={dark(look.hat, 0.2)} stroke={INK} strokeWidth={8} />
        </g>
      )}
      {/* yeux */}
      {eye(10, 15, 19)}
      {eye(59, 13, 18)}
      <g fill="none" stroke={look.style === 'bald' ? '#5a4a44' : hair} strokeWidth={9} strokeLinecap="round">
        <path d={`M-10 ${-29 - brow * 7}Q8 ${-40 - brow * 7} 27 ${-30 + brow * -2}`} />
        <path d={`M47 ${-30 + brow * -2}Q61 ${-39 - brow * 7} 75 ${-28 - brow * 7}`} />
      </g>
      <path d="M40 12Q56 33 37 36" fill="none" stroke={dark(skin, 0.6)} strokeWidth={5.5} strokeLinecap="round" />
      {look.glasses && (
        <g fill="#26304a" stroke={INK} strokeWidth={6}>
          <rect x={-12} y={-16} width={42} height={36} rx={12} /><rect x={40} y={-16} width={38} height={36} rx={12} />
          <path d="M-12-4L-52-2M30-2L40-2" fill="none" /><path d="M-4-8L8-8M48-8L58-8" stroke="#9fc4e8" strokeWidth={5} strokeLinecap="round" />
        </g>
      )}
      {/* bouche */}
      {mouth === 'smile' && <path d="M4 54Q36 82 66 51M0 50Q3 53 6 58" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />}
      {mouth === 'grin' && (
        <g>
          <path d="M2 49Q36 58 70 47Q64 84 36 84Q8 84 2 49Z" fill="#fff" stroke={INK} strokeWidth={6} />
          <path d="M8 66Q36 74 65 64" fill="none" stroke="#c9ced8" strokeWidth={3} />
        </g>
      )}
      {mouth === 'shout' && (
        <g>
          <path d="M2 47Q36 54 70 45Q70 92 36 92Q4 92 2 47Z" fill="#7a1f2b" stroke={INK} strokeWidth={6} />
          <path d="M8 52Q36 58 65 50L62 61Q36 67 11 62Z" fill="#fff" />
          <ellipse cx={36} cy={82} rx={17} ry={7} fill="#e8707a" />
        </g>
      )}
      {mouth === 'sad' && <path d="M12 68Q36 48 60 66" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />}
      {mouth === 'neutral' && <path d="M14 60Q36 64 58 58" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />}
      {mouth === 'sleep' && <path d="M16 57Q36 70 56 55" fill="none" stroke={INK} strokeWidth={5.5} strokeLinecap="round" />}
      {look.mustache && <path d="M4 48Q24 34 38 42Q52 34 70 46Q52 54 38 49Q22 56 4 48Z" fill={hair} stroke={INK} strokeWidth={3} />}
      {wet && range3.map((i) => {
        const y = ((f * 2.2 + i * 40) % 110) - 40;
        return <ellipse key={i} cx={[-30, 30, 76][i]} cy={y} rx={3.5} ry={7} fill="#cfeaff" opacity={0.85} />;
      })}
    </g>
  );
};
const range3 = [0, 1, 2];
