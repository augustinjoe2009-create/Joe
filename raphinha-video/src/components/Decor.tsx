import React from 'react';
import {Cam, camTransform, dark, H, INK, light, mixColor, mod, osc, range, rnd, W} from '../lib';

export const L = 6; // contour des décors

export const Frame: React.FC<{children: React.ReactNode; bg?: string}> = ({children, bg = '#000'}) => (
  <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{position: 'absolute', background: bg}}>{children}</svg>
);
export const Layer: React.FC<{cam: Cam; depth?: number; children: React.ReactNode}> = ({cam, depth = 1, children}) => (
  <g transform={camTransform(cam, depth)}>{children}</g>
);
export const Sky: React.FC<{id: string; stops: string[]}> = ({id, stops}) => (
  <g>
    <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
      {stops.map((c, i) => <stop key={i} offset={i / (stops.length - 1)} stopColor={c} />)}
    </linearGradient>
    <rect x={-60} y={-60} width={W + 120} height={H + 120} fill={`url(#${id})`} />
  </g>
);
export const Sun: React.FC<{x: number; y: number; r: number; c?: string; f: number}> = ({x, y, r, c = '#ffe48a', f}) => (
  <g>
    {[2.6, 1.9, 1.4].map((k, i) => <circle key={i} cx={x} cy={y} r={r * k + osc(f, 70, i * 0.2) * 8} fill={c} opacity={0.16} />)}
    <circle cx={x} cy={y} r={r} fill={light(c, 0.3)} stroke={c} strokeWidth={8} />
  </g>
);
export const Cloud: React.FC<{x: number; y: number; s?: number; c?: string; line?: boolean; o?: number}> = ({x, y, s = 1, c = '#fff', line = true, o = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
    <path d="M-120 40C-170 40-170-20-118-20C-116-70-46-84-24-46C4-96 86-76 82-24C140-36 152 40 96 40Z" fill={c} stroke={line ? INK : 'none'} strokeWidth={L / s} strokeLinejoin="round" />
    <path d="M-120 40C-150 40-158 16-146 2C-110 26 60 26 128 0C140 20 124 40 96 40Z" fill="#3a4a8a" opacity={0.14} />
  </g>
);
export const Hills: React.FC<{y: number; c: string; amp?: number; seed?: number; x0?: number; x1?: number}> = ({y, c, amp = 70, seed = 0, x0 = -600, x1 = 1700}) => {
  const n = Math.ceil((x1 - x0) / 60);
  const pts = range(n + 1).map((i) => {
    const x = x0 + i * 60;
    return `L${x} ${y - (Math.sin(x / 210 + seed) + Math.sin(x / 90 + seed * 2.3) * 0.35 + 1) * amp}`;
  });
  return <path d={`M${x0} ${H + 400}${pts.join('')}L${x1} ${H + 400}Z`} fill={c} stroke={INK} strokeWidth={L} strokeLinejoin="round" />;
};

export type HouseP = {
  x: number; y: number; w: number; h: number; c: string; roof?: 'tile' | 'flat' | 'gable' | 'steep'; roofC?: string;
  lit?: number; door?: boolean; timber?: boolean; tiles?: boolean; brick?: boolean; cols?: number; rows?: number; tank?: boolean; lw?: number;
};
/** maison : x = bord gauche, y = sol */
export const House: React.FC<HouseP> = ({x, y, w, h, c, roof = 'tile', roofC = '#c4552f', lit = 0, door, timber, tiles, brick, cols = 2, rows = 1, tank, lw = L}) => {
  const win = mixColor('#4a6a8c', '#ffd76a', lit);
  const cw = w / cols;
  const rh = (door ? h * 0.52 : h * 0.86) / rows;
  return (
    <g transform={`translate(${x} ${y})`} stroke={INK} strokeWidth={lw} strokeLinejoin="round">
      {tank && <g><path d={`M${w * 0.62} ${-h - 10}v-40M${w * 0.86} ${-h - 10}v-40`} /><rect x={w * 0.56} y={-h - 110} width={w * 0.36} height={66} rx={10} fill="#3f86c9" /></g>}
      <rect x={0} y={-h} width={w} height={h} fill={c} />
      <rect x={0} y={-h} width={w * 0.16} height={h} fill={INK} opacity={0.12} stroke="none" />
      {brick && range(9).map((i) => <rect key={i} x={w * (0.08 + rnd(`${x}b${i}`) * 0.76)} y={-h * (0.06 + rnd(`${x}c${i}`) * 0.86)} width={34} height={14} fill={dark(c, 0.16)} stroke="none" />)}
      {tiles && <g stroke={light(c, 0.5)} strokeWidth={3} opacity={0.6}>{range(Math.floor(w / 40)).map((i) => <path key={i} d={`M${i * 40} ${-h}L${i * 40 + 40} ${-h * 0.8}M${i * 40 + 40} ${-h}L${i * 40} ${-h * 0.8}`} />)}</g>}
      {timber && <g stroke="#5a3626" strokeWidth={12} fill="none"><path d={`M6 ${-h * 0.5}H${w - 6}M${w / 2} ${-h}V${-h * 0.0}M10 ${-h * 0.5}L${w / 2} ${-h}L${w - 10} ${-h * 0.5}M10 0V${-h}M${w - 10} 0V${-h}`} /></g>}
      {range(rows).map((r) => range(cols).map((k) => {
        const ww = Math.min(cw * 0.5, 84), hh = Math.min(rh * 0.6, 100);
        return (
          <g key={`${r}-${k}`} transform={`translate(${cw * k + (cw - ww) / 2} ${-h + h * 0.09 + r * rh + (rh - hh) * 0.3})`}>
            <rect width={ww} height={hh} fill={win} strokeWidth={lw * 0.8} />
            <path d={`M${ww / 2} 0V${hh}M0 ${hh / 2}H${ww}`} strokeWidth={lw * 0.5} />
          </g>
        );
      }))}
      {door && <g><rect x={w * 0.36} y={-h * 0.4} width={w * 0.28} height={h * 0.4} fill={dark(roofC, 0.25)} /><circle cx={w * 0.58} cy={-h * 0.19} r={4} fill="#ffd76a" stroke="none" /></g>}
      {roof === 'tile' && <path d={`M-22 ${-h + 8}L${w * 0.14} ${-h - 62}H${w * 0.86}L${w + 22} ${-h + 8}Z`} fill={roofC} />}
      {roof === 'gable' && <path d={`M-20 ${-h + 8}L${w / 2} ${-h - w * 0.42}L${w + 20} ${-h + 8}Z`} fill={roofC} />}
      {roof === 'steep' && <path d={`M-14 ${-h + 6}L${w / 2} ${-h - w * 0.8}L${w + 14} ${-h + 6}Z`} fill={roofC} />}
      {roof === 'flat' && <rect x={-12} y={-h - 14} width={w + 24} height={22} fill={roofC} />}
    </g>
  );
};

export const Tree: React.FC<{x: number; y: number; s?: number; c?: string; f: number}> = ({x, y, s = 1, c = '#3f9a4c', f}) => {
  const sw = osc(f, 80, x / 300) * 4;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} stroke={INK} strokeWidth={L / s} strokeLinejoin="round">
      <path d={`M-14 0L-9 -130L9 -130L14 0Z`} fill="#7a4a2c" />
      <path d={`M${-90 + sw} -130C-130 -180-90-250-40 -240C${-20 + sw}-300 70-290 70-236C124-236 126-150 84-130Z`} fill={c} />
      <path d={`M${-88 + sw} -132C-112-160-100-190-90-200C-60-150 40-150 100-170C104-150 96-138 84-130Z`} fill={INK} opacity={0.18} stroke="none" />
    </g>
  );
};
export const Palm: React.FC<{x: number; y: number; s?: number; f: number; c?: string}> = ({x, y, s = 1, f, c = '#2f8f4e'}) => {
  const sw = osc(f, 90, x / 200) * 5;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} strokeLinejoin="round" stroke={INK} strokeWidth={L / s}>
      <path d={`M-14 0Q6 -170 ${20 + sw} -330L${38 + sw} -326Q28 -160 14 0Z`} fill="#8a5a34" />
      {[-160, -125, -90, -50, -15, 20, 200].map((a, i) => (
        <path key={i} transform={`translate(${30 + sw} -330) rotate(${a + sw})`} d="M0 0Q70 -50 150 10Q70 -8 0 0Z" fill={i % 2 ? c : dark(c, 0.15)} />
      ))}
    </g>
  );
};

const SKINS = ['#e3b08a', '#c68a5c', '#8a5434', '#dba27c', '#a9693f'];
const HAIRS = ['#17131a', '#4a2a1a', '#8a5a2a', '#d6a13c', '#3a3234'];
/** foule simplifiée ; amp 0 = calme, 1 = explosion de joie */
export const Crowd: React.FC<{
  f: number; x0?: number; x1?: number; y: number; rows: number; amp: number; colors: string[]; seed?: number; size?: number; gap?: number; step?: number; flags?: string[]; density?: number;
}> = ({f, x0 = -300, x1 = 1380, y, rows, amp, colors, seed = 0, size = 1, gap = 82, step = 92, flags, density = 1}) => (
  <g strokeLinejoin="round" strokeLinecap="round">
    {range(rows).map((r) => {
      const n = Math.ceil((x1 - x0) / (gap * size));
      const ry = y + r * step * size;
      return (
        <g key={r}>
          {range(n).map((i) => {
            const id = `${seed}-${r}-${i}`;
            if (rnd(id + 'd') > density) return null;
            const p = rnd(id);
            const j = Math.abs(osc(f, 26 + p * 10, p)) * 34 * amp + osc(f, 70, p) * 2;
            const c = colors[Math.floor(rnd(id + 'c') * colors.length)];
            const sk = SKINS[Math.floor(rnd(id + 's') * 5)];
            const up = amp > 0.35 && p > 0.22;
            const wv = osc(f, 22, p) * 9;
            return (
              <g key={i} transform={`translate(${x0 + (i + (r % 2) * 0.5) * gap * size} ${ry - j * size}) scale(${size})`}>
                {up && <g fill="none"><path d={`M-24 34L${-38 + wv} -44M24 34L${38 + wv} -44`} stroke={INK} strokeWidth={21} /><path d={`M-24 34L${-38 + wv} -44M24 34L${38 + wv} -44`} stroke={sk} strokeWidth={12} /></g>}
                <path d="M-36 130V48Q-34 22 0 22Q34 22 36 48V130Z" fill={c} stroke={INK} strokeWidth={5} />
                <circle cy={-4} r={26} fill={sk} stroke={INK} strokeWidth={5} />
                <path d="M-26-6Q-26-34 0-34Q26-34 26-6Q0-22-26-6Z" fill={HAIRS[Math.floor(rnd(id + 'h') * 5)]} />
                <circle cx={-8} cy={0} r={3} fill={INK} /><circle cx={9} cy={0} r={3} fill={INK} />
                {amp > 0.35 ? <ellipse cy={12} rx={8} ry={7} fill="#7a1f2b" /> : <path d="M-6 11Q1 15 8 11" stroke={INK} strokeWidth={3} fill="none" />}
              </g>
            );
          })}
          {flags && amp > 0.2 && range(3).map((i) => {
            const fx = x0 + ((i + 0.3 + rnd(`fl${seed}${r}${i}`) * 0.5) / 3) * (x1 - x0);
            const w1 = osc(f, 24, i * 0.3 + r * 0.2) * 14;
            return (
              <g key={i} transform={`translate(${fx} ${ry - 30}) rotate(${osc(f, 50, i * 0.4 + r) * 10})`} stroke={INK} strokeWidth={5}>
                <path d="M0 40V-140" strokeWidth={8} />
                <path d={`M0-140Q40 ${-160 + w1} 75 ${-138}T150 ${-140 + w1}V${-66 + w1}Q115 ${-50 - w1} 75-62T0-66Z`} fill={flags[(i + r) % flags.length]} />
              </g>
            );
          })}
        </g>
      );
    })}
  </g>
);

/** tribune : gradins, foule, toit et panneaux vierges */
export const Stand: React.FC<{
  f: number; top: number; bottom: number; rows: number; amp: number; colors: string[]; base: string; boards: string[]; seed?: number; size?: number; flags?: string[]; roof?: string; x0?: number; x1?: number; density?: number;
}> = ({f, top, bottom, rows, amp, colors, base, boards, seed, size = 1, flags, roof, x0 = -420, x1 = 1500, density}) => {
  const step = (bottom - top - 40) / rows;
  return (
    <g>
      <rect x={x0} y={top - 90} width={x1 - x0} height={bottom - top + 90} fill={base} />
      <rect x={x0} y={bottom} width={x1 - x0} height={420} fill={dark(base, 0.35)} />
      {range(rows).map((r) => <rect key={r} x={x0} y={top + r * step + 40 * size} width={x1 - x0} height={10} fill={INK} opacity={0.3} />)}
      <Crowd f={f} x0={x0} x1={x1} y={top} rows={rows} step={step / size} amp={amp} colors={colors} seed={seed} size={size} flags={flags} density={density} />
      {roof && (
        <g stroke={INK} strokeWidth={L}>
          <path d={`M${x0} ${top - 330}H${x1}V${top - 150}Q${(x0 + x1) / 2} ${top - 90} ${x0} ${top - 150}Z`} fill={roof} />
          {range(10).map((i) => { const x = x0 + (i + 0.5) * ((x1 - x0) / 10); return <path key={i} d={`M${x - 90} ${top - 330}L${x} ${top - 128}L${x + 90} ${top - 330}`} fill="none" stroke={dark(roof, 0.35)} />; })}
        </g>
      )}
      {range(Math.ceil((x1 - x0) / 240)).map((i) => (
        <g key={i}>
          <rect x={x0 + i * 240} y={bottom - 34} width={240} height={86} fill={boards[i % boards.length]} stroke={INK} strokeWidth={L} />
          <path d={`M${x0 + i * 240 + 150} ${bottom - 30}l50 0l-40 78l-50 0Z`} fill="#fff" opacity={0.16} />
        </g>
      ))}
    </g>
  );
};

/** pelouse à bandes, défilement horizontal */
export const Pitch: React.FC<{y: number; c?: string; scroll?: number; line?: number; x0?: number; x1?: number}> = ({y, c = '#4fb04a', scroll = 0, line, x0 = -500, x1 = 1580}) => {
  const bw = 230;
  const off = mod(-scroll, bw * 2);
  return (
    <g>
      <rect x={x0} y={y} width={x1 - x0} height={H - y + 400} fill={c} />
      {range(Math.ceil((x1 - x0) / (bw * 2)) + 2).map((i) => {
        const x = x0 - bw * 2 + i * bw * 2 + off;
        const c0 = 540;
        const k = 2.1;
        return <path key={i} d={`M${x} ${y}h${bw}L${c0 + (x + bw - c0) * k} ${H + 400}L${c0 + (x - c0) * k} ${H + 400}Z`} fill={dark(c, 0.13)} />;
      })}
      <path d={`M${x0} ${y}H${x1}`} stroke={INK} strokeWidth={L} />
      {line !== undefined && <path d={`M${x0} ${line}H${x1}`} stroke="#fff" strokeWidth={14} opacity={0.9} />}
    </g>
  );
};
export const Tufts: React.FC<{y: number; scroll?: number; c?: string; f: number; n?: number; s?: number}> = ({y, scroll = 0, c = '#2f8038', f, n = 9, s = 1}) => (
  <g>
    {range(n).map((i) => {
      const x = mod(i * (1500 / n) + rnd('t' + i + y) * 90 - scroll, 1500) - 210;
      const w = osc(f, 46, i * 0.2) * 5;
      return <path key={i} transform={`translate(${x} ${y + rnd('u' + i) * 70}) scale(${s})`} d={`M-30 0Q${-24 + w} -34 ${-32 + w} -52Q-12-34-8-6Q${-2 + w}-48 ${6 + w}-72Q10-34 12-6Q${24 + w}-36 ${36 + w}-46Q26-20 30 0Z`} fill={c} stroke={INK} strokeWidth={5 / s} strokeLinejoin="round" />;
    })}
  </g>
);

export const Rain: React.FC<{f: number; n?: number; o?: number; slant?: number; seed?: string; len?: number; speed?: number; w?: number}> = ({f, n = 90, o = 0.5, slant = -0.18, seed = 'r', len = 70, speed = 62, w = 4}) => (
  <path
    d={range(n).map((i) => {
      const v = speed * (0.8 + rnd(seed + 'v' + i) * 0.4);
      const y = mod(rnd(seed + 'y' + i) * 2200 + f * v, 2200) - 140;
      const x = mod(rnd(seed + i) * 1500 + f * v * slant, 1500) - 200;
      return `M${x.toFixed(1)} ${y.toFixed(1)}l${(slant * len).toFixed(1)} ${len}`;
    }).join('')}
    stroke="#d6ecff" strokeWidth={w} strokeLinecap="round" opacity={o} fill="none"
  />
);
export const Splashes: React.FC<{f: number; y0: number; y1: number; n?: number; o?: number}> = ({f, y0, y1, n = 26, o = 0.7}) => (
  <g fill="none" stroke="#e2f3ff" strokeWidth={4} opacity={o}>
    {range(n).map((i) => {
      const per = 14 + Math.floor(rnd('sp' + i) * 8);
      const c = Math.floor((f + i * 5) / per), t = mod(f + i * 5, per) / per;
      const y = y0 + rnd(`sy${i}-${c}`) * (y1 - y0);
      return <ellipse key={i} cx={rnd(`sx${i}-${c}`) * W} cy={y} rx={4 + t * 30} ry={2 + t * 9} opacity={1 - t} />;
    })}
  </g>
);
const CONF = ['#ffd93b', '#e4473a', '#2f7de0', '#ffffff', '#3fc27a', '#ff8ac0'];
export const Confetti: React.FC<{f: number; n?: number; seed?: string; colors?: string[]; size?: number; start?: number}> = ({f, n = 90, seed = 'c', colors = CONF, size = 1, start}) => (
  <g>
    {range(n).map((i) => {
      const v = 6 + rnd(seed + 'v' + i) * 8;
      const raw = rnd(seed + 'y' + i) * 2100 + f * v;
      const y = start === undefined ? mod(raw, 2100) - 100 : (f - start) * v * 1.6 - rnd(seed + 'y' + i) * 900 - 40;
      if (y < -60 || y > H + 40) return null;
      const x = rnd(seed + i) * 1160 - 40 + osc(f, 50 + v * 3, i * 0.13) * 40;
      const flip = Math.abs(osc(f, 22 + v, i * 0.31));
      return <rect key={i} x={-9} y={-15} width={18} height={30} rx={3} fill={colors[i % colors.length]} stroke={INK} strokeWidth={3} transform={`translate(${x} ${y}) rotate(${f * v * 0.7 + i * 40}) scale(${size} ${size * (0.2 + 0.8 * flip)})`} />;
    })}
  </g>
);
export const Floodlight: React.FC<{x: number; y: number; s?: number; on?: number; flip?: boolean}> = ({x, y, s = 1, on = 1, flip}) => (
  <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
    {on > 0 && <path d="M-60 40L160 1300L900 1300L70 0Z" fill="#fffbe0" opacity={0.11 * on} />}
    <path d="M-10 60L-18 1200H18L10 60Z" fill="#6a7288" stroke={INK} strokeWidth={L} />
    <rect x={-105} y={-75} width={210} height={150} rx={12} fill="#3c4356" stroke={INK} strokeWidth={L} />
    {range(8).map((i) => <circle key={i} cx={-75 + (i % 4) * 50} cy={-35 + Math.floor(i / 4) * 68} r={20} fill={on ? '#fffbe0' : '#aab4c4'} stroke={INK} strokeWidth={4} />)}
    {on > 0 && <circle r={190} fill="#fffbe0" opacity={0.16 * on} />}
  </g>
);
export const Halo: React.FC<{x: number; y: number; r: number; c: string; o: number; id: string}> = ({x, y, r, c, o, id}) => (
  <g>
    <radialGradient id={id}><stop offset="0" stopColor={c} stopOpacity={o} /><stop offset="1" stopColor={c} stopOpacity={0} /></radialGradient>
    <circle cx={x} cy={y} r={r} fill={`url(#${id})`} />
  </g>
);
