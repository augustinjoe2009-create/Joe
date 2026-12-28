import React from 'react';
import {Ball} from '../components/Ball';
import {Confetti, Floodlight, Frame, Halo, L, Layer, Sky, Stand} from '../components/Decor';
import {Person} from '../components/Person';
import {Raphinha} from '../components/Raphinha';
import {KITS} from '../kits';
import {ballToScreen, Cam, INK, kf, osc, prog, range} from '../lib';
import {LOOKS} from '../looks';
import {dims, idle, Pose} from '../poses';
import {SceneDef} from './types';

const D = dims(1), S = 1.42, X = 540, Y = 1500;
const cam = (f: number): Cam => ({x: 0, y: kf(f, [0, 34, 150], [0, -40, -20]), z: kf(f, [0, 34, 150], [1.06, 1, 1.07])});
const up = (f: number) => prog(f, 22, 40);
const world = (f: number) => ({x: 540, y: 1690 - Math.abs(osc(f, 30)) * 34 * up(f), r: 56, rot: osc(f, 60) * 14});

const Trophy: React.FC<{f: number}> = ({f}) => (
  <g stroke={INK} strokeWidth={7} strokeLinejoin="round">
    <path d="M-52-138C-120-150-116-62-40-56M52-138C120-150 116-62 40-56" fill="none" strokeWidth={25} /><path d="M-52-138C-120-150-116-62-40-56M52-138C120-150 116-62 40-56" fill="none" stroke="#ffc93a" strokeWidth={12} />
    <path d="M-62-170H62C62-80 40-44 14-34V-14H-14V-34C-40-44-62-80-62-170Z" fill="#ffd84a" />
    <path d="M-62-170H-26C-26-90-20-50-8-34C-40-44-62-80-62-170Z" fill="#d99a24" stroke="none" /><path d="M-62-170H62C62-80 40-44 14-34V-14H-14V-34C-40-44-62-80-62-170Z" fill="none" />
    <path d="M30-156Q30-100 14-70" fill="none" stroke="#fff6c8" strokeWidth={9} strokeLinecap="round" />
    <ellipse cy={-170} rx={62} ry={13} fill="#fff0a8" /><path d="M-42-14H42L50 14H-50Z" fill="#d99a24" />
    {range(3).map((i) => { const s = Math.max(0, osc(f, 34, i * 0.33)); return <path key={i} transform={`translate(${[-56, 44, 70][i]} ${[-190, -110, -200][i]}) scale(${s * 1.1})`} d="M0-30L7-7L30 0L7 7L0 30L-7 7L-30 0L-7-7Z" fill="#fff" stroke="none" />; })}
  </g>
);

const View: SceneDef['View'] = ({f, hideBall}) => {
  const c = cam(f);
  const u = up(f);
  const j = (p: number) => Math.abs(osc(f, 30, p)) * 46 * u;
  const pump = osc(f, 30) * 10 * u;
  const ty = -300 + (-634 + 300) * u + pump;
  const tx = 62 * (1 - u) + 12 * u;
  const pose: Pose = {...idle(f, D), lean: 2 - u * 3, head: 6 - u * 10, nh: {x: tx - 46, y: ty + 10, flip: u > 0.5}, fh: {x: tx + 46, y: ty + 10, flip: false}};
  const mate = (p: number, both = true): Pose => ({...idle(f + p * 40, D), na: {a: -20 - (128 + osc(f, 17, p) * 10) * u, b: 18 - 32 * u}, fa: {a: 30 + (both ? 110 - osc(f, 17, p) * 12 : 20) * u, b: 14}});
  const M = [
    {x: 340, y: 1420, s: 1.2, l: LOOKS.p3, p: 0.1, d: 1}, {x: 745, y: 1420, s: 1.2, l: LOOKS.p5, p: 0.45, d: -1},
    {x: 185, y: 1500, s: 1.28, l: LOOKS.p2, p: 0.3, d: 1}, {x: 900, y: 1500, s: 1.28, l: LOOKS.p4, p: 0.7, d: -1},
  ];
  return (
    <Frame>
      <Sky id="trSky" stops={['#2a2470', '#7a3a8c', '#ff9a5c']} />
      <Layer cam={c} depth={0.4}>
        <Stand f={f} top={600} bottom={1330} rows={6} amp={0.35 + 0.65 * u} colors={['#1f4fb0', '#a3163f', '#f2b632', '#ffffff']} base="#4a4684" boards={['#a3163f', '#f2b632', '#1f4fb0']} seed={15} flags={['#a3163f', '#1f4fb0', '#f2b632']} />
        <Floodlight x={90} y={330} s={0.9} /><Floodlight x={990} y={330} s={0.9} flip />
      </Layer>
      <Layer cam={c} depth={0.8}>
        <Halo id="trH" x={552} y={620} r={640} c="#fff0a8" o={0.35 + 0.4 * u} />
        <g transform={`rotate(${f * 0.5} 552 640)`} opacity={0.2 * u}>{range(12).map((i) => <path key={i} transform={`rotate(${i * 30} 552 640)`} d="M552 640L492 -500H612Z" fill="#fff6c8" />)}</g>
      </Layer>
      <Layer cam={c}>
        <path d="M-200 1350H1280V2300H-200Z" fill="#3c9a52" stroke={INK} strokeWidth={L} />
        <path d="M-10 1400H1090L1150 1540H-70Z" fill="#fff" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
        <path d="M-70 1540H1150V1760H-70Z" fill="#a3163f" stroke={INK} strokeWidth={8} />
        <path d="M-70 1600H1150M-70 1700H1150" stroke="#f2b632" strokeWidth={14} />
        {M.map((m, i) => <Person key={i} f={f} seed={40 + i} x={m.x} y={m.y - j(m.p)} scale={m.s} face={m.d as 1 | -1} look={m.l} outfit={KITS.barca} pose={mate(m.p, i > 1)} expr={{mouth: u > 0.4 ? 'shout' : 'smile', brow: 0.8, gy: -0.5}} shadow={0.6} />)}
        <Raphinha f={f} x={X} y={Y - j(0)} scale={S} face={-1} outfit={KITS.captain} pose={pose} expr={{mouth: u > 0.3 ? 'grin' : 'smile', brow: 0.8, gy: u > 0.5 ? -0.8 : 0.4}}
          front={<g transform={`translate(${tx} ${ty}) rotate(${osc(f, 30, 0.25) * 4 * u})`}><Trophy f={f} /></g>} />
        <path d="M400 1740H680L720 1830H360Z" fill="#f2b632" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
        {!hideBall && <Ball {...world(f)} />}
      </Layer>
      <Confetti f={f} start={26} n={120} seed="tr" />
      <Confetti f={f} start={34} n={24} seed="tr2" size={2} />
    </Frame>
  );
};
export const S09: SceneDef = {View, ball: (f) => ballToScreen(cam(f), world(f))};
