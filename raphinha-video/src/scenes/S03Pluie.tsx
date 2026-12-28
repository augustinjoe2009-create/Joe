import React from 'react';
import {Ball} from '../components/Ball';
import {Cloud, Frame, Halo, House, L, Pitch, Rain, Sky, Splashes, Tree} from '../components/Decor';
import {Person} from '../components/Person';
import {Raphinha} from '../components/Raphinha';
import {KITS} from '../kits';
import {clamp, dark, INK, kf, lerp, mixColor, mod, osc, prog, range} from '../lib';
import {LOOKS} from '../looks';
import {dims, idle, legLen, mix, run} from '../poses';
import {SceneDef} from './types';

const D = dims(0.5), S = 1.72, X = 520, Y = 1580, R = 27;
const speed = (f: number) => (f < 60 ? 4.6 * kf(f, [44, 60], [1, 0]) : 37 * kf(f, [112, 134], [0, 1]));
const TR: number[] = []; const PH: number[] = [];
{ let x = 0, p = 0; for (let f = -30; f < 230; f++) { TR.push(x); PH.push(p); const v = speed(f); x += v; p += v / (2.94 * (f < 100 ? 0.36 : 0.9) * legLen(D) * S); } }
const at = (a: number[], f: number) => { const i = clamp(f + 30, 0, a.length - 2); const k = Math.floor(i); return lerp(a[k], a[k + 1], i - k); };
const travel = (f: number) => at(TR, f);

/** ballon tenu sous le bras, lâché, puis conduit */
const local = (f: number) => {
  const held = {x: -26, y: -262 + osc(f, 20) * (f < 50 ? 2 : 0)};
  if (f < 104) return {...held, r: R, rot: 20};
  const roll = travel(f) / (R * S) * 57;
  const drop = clamp((f - 104) / 13);
  const lead = 92 + Math.abs(osc(at(PH, f), 1, 0.1)) * 46;
  if (f < 117) return {x: lerp(held.x, 92, drop), y: lerp(held.y, -R, drop * drop), r: R, rot: 20 + drop * 120};
  return {x: lerp(92, lead, clamp((f - 117) / 10)), y: -R - Math.abs(Math.sin((f - 117) * 0.42)) * 22 * Math.exp(-(f - 117) / 16), r: R, rot: 140 + roll};
};
const screen = (f: number) => { const b = local(f); return {x: X + b.x * S, y: Y + b.y * S, r: R * S, rot: b.rot}; };

const View: SceneDef['View'] = ({f, hideBall}) => {
  const tr = travel(f);
  const hope = prog(f, 72, 120);
  const up = prog(f, 70, 96);
  const walk = {...run(at(PH, f), D, 0.36), lean: 9, head: 26};
  const still = {...idle(f, D), hy: idle(f, D).hy + osc(f, 40) * 2, lean: lerp(7, -2, up), head: lerp(27, -7, up), fa: {a: lerp(6, 22, up), b: lerp(14, 70, up)}};
  let pose = mix(walk, still, prog(f, 48, 62));
  if (f > 106) pose = mix(still, run(at(PH, f), D, 0.9), prog(f, 108, 124));
  if (f < 110) pose = {...pose, nh: {x: -14, y: local(Math.min(f, 104)).y + 28}};
  const b = local(f);
  const tile = (i: number, w: number, depth: number, n: number, pad = 400) => mod(i * w - tr * depth, w * n) - pad;
  const grey = (c: string, k = 0.35) => mixColor(c, '#5a6a80', k - hope * 0.2);
  return (
    <Frame>
      <Sky id="rainSky" stops={[mixColor('#39465e', '#4f6f9c', hope), mixColor('#5f7088', '#8fb0cc', hope), mixColor('#8a98a8', '#ffdca0', hope)]} />
      <Halo id="hope" x={820} y={420} r={620} c="#ffe9a8" o={0.75 * hope} />
      {range(5).map((i) => <Cloud key={i} x={mod(i * 330 - tr * 0.05 - f * 0.6, 1650) - 260} y={190 + (i % 3) * 110} s={1.5} c={mixColor('#6f7d94', '#b8c8dc', hope)} />)}
      {/* lointain : ville */}
      {range(9).map((i) => <House key={i} x={tile(i, 210, 0.12, 9)} y={1090} w={180} h={200 + ((i * 7) % 5) * 60} c={grey(['#c9907a', '#c9b27a', '#8aa8b8'][i % 3], 0.6)} roof="flat" roofC="#5a6478" cols={3} rows={3} lw={4} lit={0.25} />)}
      {/* plan moyen : terrain d'essai et grillage */}
      <Pitch y={1080} c={grey('#4f9a50')} scroll={tr * 0.5} />
      {range(5).map((i) => <Tree key={i} x={tile(i, 560, 0.3, 5)} y={1120} s={0.85} f={f * 2} c={grey('#3f8a4c')} />)}
      <g transform={`translate(${230 - tr * 0.5} 1190)`} fill="none" stroke={INK} strokeWidth={16}><path d="M0 0V-190H300V0" /><path d="M0 0V-190H300V0" stroke="#fff" strokeWidth={8} /><path d={range(9).map((i) => `M${i * 36} -186V0`).join('') + range(5).map((i) => `M4 ${-i * 38 - 8}H296`).join('')} stroke="#fff" strokeWidth={2.5} opacity={0.6} /></g>
      {range(3).map((i) => <Person key={i} f={f} seed={i + 2} look={[LOOKS.p4, LOOKS.p1, LOOKS.p5][i]} outfit={{...KITS.teen, shirt: '#d8a83a'}} age={0.5} scale={0.42} x={[640, 800, 990][i] - tr * 0.5} y={1215} pose={run(f / 22 + i * 0.3, D, 0.5)} face={i === 1 ? -1 : 1} />)}
      <g opacity={0.85}>
        <path d={range(26).map((i) => { const x = mod(i * 60 - tr * 0.75, 1560) - 240; return `M${x} 1290L${x + 60} 1210M${x + 60} 1290L${x} 1210M${x} 1210L${x + 60} 1130M${x + 60} 1210L${x} 1130M${x} 1130L${x + 60} 1050M${x + 60} 1130L${x} 1050`; }).join('')} stroke="#aeb8c6" strokeWidth={3} />
        <path d="M-60 1050H1140" stroke={INK} strokeWidth={14} /><path d="M-60 1050H1140" stroke="#8a94a6" strokeWidth={6} />
        {range(5).map((i) => { const x = tile(i, 320, 0.75, 5, 240); return <g key={i}><path d={`M${x} 1310V1030`} stroke={INK} strokeWidth={20} /><path d={`M${x} 1306V1034`} stroke="#8a94a6" strokeWidth={10} /></g>; })}
      </g>
      {/* chemin mouillé */}
      <path d="M-60 1296H1140V2000H-60Z" fill={grey('#a88a74', 0.5)} stroke={INK} strokeWidth={L} />
      <path d="M-60 1296H1140V1340H-60Z" fill={dark(grey('#a88a74', 0.5), 0.2)} />
      {range(6).map((i) => { const x = tile(i, 420, 1, 6); return <g key={i}><ellipse cx={x} cy={[1440, 1690, 1530, 1760, 1400, 1650][i]} rx={130} ry={26} fill={mixColor('#7f93aa', '#c9d8e0', hope)} stroke={INK} strokeWidth={5} /><path d={`M${x - 70} ${[1440, 1690, 1530, 1760, 1400, 1650][i] - 6}h60`} stroke="#fff" strokeWidth={5} opacity={0.6} strokeLinecap="round" /></g>; })}
      <Rain f={f} n={60} seed="far" o={0.35} len={46} w={3} />
      <Splashes f={f} y0={1330} y1={1850} />
      <Raphinha f={f} x={X} y={Y} scale={S} age={0.5} outfit={KITS.teen} pose={pose} wet wind={f > 112 ? 1.6 : 0.5}
        expr={{mouth: f < 76 ? 'sad' : f < 104 ? 'neutral' : 'smile', lid: f < 70 ? 0.42 : 0, brow: lerp(-0.7, 0.4, up), gx: 0.3, gy: lerp(0.9, -0.3, up)}}
        front={!hideBall && f < 110 ? <Ball {...b} /> : undefined} />
      {!hideBall && f >= 110 && <Ball {...screen(f)} />}
      {f > 118 && range(5).map((i) => { const t = mod(f + i * 3, 12) / 12; return <circle key={i} cx={X - 60 - t * 120 - i * 14} cy={Y - Math.sin(t * Math.PI) * (50 + i * 14)} r={9 * (1 - t) + 2} fill="#e2f3ff" stroke={INK} strokeWidth={3} />; })}
      <Rain f={f} n={Math.round(64 - hope * 26)} o={0.62} len={92} w={5} seed="near" />
      {/* premier plan */}
      {range(3).map((i) => { const x = tile(i, 900, 1.5, 3, 500); return <path key={i} transform={`translate(${x} 1960)`} d={`M-120 0Q-130-130 -100-190Q-60-120 -50-60Q-40-190 0-250Q30-150 30-60Q60-150 110-190Q120-90 100 0Z`} fill="#2a4a42" stroke={INK} strokeWidth={8} strokeLinejoin="round" />; })}
    </Frame>
  );
};
export const S03: SceneDef = {View, ball: screen};
