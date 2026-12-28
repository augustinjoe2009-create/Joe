import React from 'react';
import {Ball} from '../components/Ball';
import {Cloud, Frame, L, Palm, Pitch, Sky, Stand, Sun, Tufts} from '../components/Decor';
import {Person} from '../components/Person';
import {Raphinha} from '../components/Raphinha';
import {KITS} from '../kits';
import {clamp, INK, kf, osc, prog, range} from '../lib';
import {FITS, LOOKS} from '../looks';
import {dims, idle, legLen, mix, Pose, poseKeys, run} from '../poses';
import {SceneDef} from './types';

const D = dims(0.8), A = dims(1), S = 1.45, X = 650, R = 29, V = 27;
const T1 = 52, T2 = 112; // instants des deux dribbles
const PH = (f: number) => (f * V) / (2.94 * 0.85 * legLen(D) * S);
const hop = (f: number) => Math.max(0, 1 - Math.pow((f - T1) / 13, 2));
const lane = (f: number) => prog(f, T2 - 20, T2 - 5) * (1 - prog(f, T2 + 14, T2 + 34));
const Yp = (f: number) => 1590 + lane(f) * 90;
const screen = (f: number) => {
  const h = Math.max(0, 1 - Math.pow((f - T1 + 1) / 16, 2));
  const lead = 100 + Math.abs(osc(PH(f), 1, 0.12)) * 44;
  const roulette = lane(f) * Math.sin(prog(f, T2 - 14, T2 + 12) * Math.PI) * 40;
  return {x: X - (lead - roulette) * S, y: Yp(f) - R * S - h * 330, r: R * S, rot: (-f * V) / (R * S) * 57};
};

const View: SceneDef['View'] = ({f, hideBall}) => {
  const scroll = -f * V;
  const h = hop(f);
  const rp = run(PH(f), D, 0.85);
  const L0 = legLen(D);
  const jump: Pose = {...rp, lean: 10, near: {x: L0 * 0.6, y: L0 * 0.34, r: -10}, far: {x: -L0 * 0.5, y: L0 * 0.4, r: 50}, na: {a: -80, b: 30}, fa: {a: 92, b: 20}};
  const pose = mix(rp, jump, clamp(h * 1.6));
  // adversaires : viennent de la gauche, dépassés vers la droite
  const ox = (t: number, k: number) => X - (t - f) * (V + k);
  const La = legLen(A);
  const slide: Pose = {hx: -60, hy: 54, lean: -62, head: 34, near: {x: La * 0.86, y: 14, r: -34}, far: {x: La * 0.38, y: 4, r: -10}, na: {a: -62, b: 10}, fa: {a: 96, b: 20}};
  const o1 = poseKeys(f, [[T1 - 22, run(f / 22, A, 0.85)], [T1 - 9, slide], [T1 + 20, slide]]);
  const lunge: Pose = {...idle(f, A), hy: 214, lean: 24, head: -10, near: {x: 150, y: 0, r: -6}, far: {x: -110, y: 0, r: 26}, na: {a: 78, b: 14}, fa: {a: -64, b: 20}};
  const lost: Pose = {...lunge, hy: 176, lean: 46, head: -34, na: {a: 118, b: 10}, fa: {a: -110, b: 10}};
  const o2 = poseKeys(f, [[T2 - 20, run(f / 22 + 0.3, A, 0.85)], [T2 - 6, lunge], [T2 + 14, lost]]);
  const write = f > 122;
  const nod = write ? osc(f, 16) * 7 : 0;
  const cx = kf(f, [0, 180], [40, 170]);
  const zoom = 1 + prog(f, 128, 168) * 0.05;
  return (
    <Frame>
      <g transform={`translate(540 760) scale(${zoom}) translate(-540 -760)`}>
        <Sky id="brSky" stops={['#2f9ae0', '#7cccf4', '#d8f2ff']} />
        <Sun x={880} y={200} r={76} f={f} />
        <Cloud x={200 + cx * 0.3} y={210} s={1.1} /><Cloud x={640 + cx * 0.3} y={130} s={0.8} />
        {range(4).map((i) => <Palm key={i} x={-20 + i * 360 + cx * 0.6} y={470} s={0.8} f={f} />)}
        {/* tribune */}
        <g transform={`translate(${cx} 0)`}>
          <Stand f={f} top={470} bottom={1010} rows={4} amp={kf(f, [T1 - 4, T1 + 8, T2, T2 + 14], [0.1, 0.5, 0.4, 0.9])} colors={['#ffffff', '#1f62c9', '#8fc4f0', '#f6c62f', '#e8a07a']} base="#8f9ab4" boards={['#1f62c9', '#ffffff', '#f6c62f', '#2f9e57']} seed={4} size={0.95} flags={['#1f62c9', '#ffffff']} density={0.86} />
          {/* recruteur */}
          <rect x={90} y={560} width={360} height={330} rx={18} fill="#6f7a98" stroke={INK} strokeWidth={L} />
          <Person f={f} seed={5} x={225} y={1130} scale={1.02} look={LOOKS.scout} outfit={FITS.scout}
            pose={{...idle(f, A), lean: 7 + prog(f, 30, 60) * 5, head: 12 + nod, nh: {x: 74 + (write ? osc(f, 7) * 9 : 0), y: -345 + (write ? osc(f, 9) * 4 : 0)}, fh: {x: 104, y: -322, flip: false}}}
            expr={{mouth: f > T2 ? 'grin' : f > T1 ? 'smile' : 'neutral', gx: 0.5, gy: 0.9, brow: f > T1 ? 1 : 0}}
            front={<g transform="translate(92 -352) rotate(-14)" stroke={INK} strokeWidth={6} strokeLinejoin="round"><rect x={-44} y={-32} width={92} height={66} rx={6} fill="#c4683a" /><rect x={-38} y={-38} width={82} height={62} rx={4} fill="#fffdf4" /></g>}
            over={<path d={`M${84 + (write ? osc(f, 7) * 9 : 0)} -352l26 -46`} stroke={INK} strokeWidth={10} strokeLinecap="round" />} />
          <g><path d="M60 852H490" stroke={INK} strokeWidth={26} /><path d="M62 852H488" stroke="#e8ecf4" strokeWidth={14} />{[90, 220, 350, 460].map((x) => <path key={x} d={`M${x} 856V970`} stroke={INK} strokeWidth={14} />)}</g>
          {range(9).map((i) => <g key={i}><rect x={-420 + i * 240} y={960} width={240} height={96} fill={['#1f62c9', '#ffffff', '#f6c62f', '#2f9e57'][i % 4]} stroke={INK} strokeWidth={L} /><path d={`M${-270 + i * 240} 964l50 0l-46 88l-50 0Z`} fill="#fff" opacity={0.2} /></g>)}
        </g>
        <Pitch y={1056} scroll={scroll * 0.9} line={1130} c="#56b84c" />
        <Tufts y={1300} scroll={scroll} f={f} n={7} s={0.8} />
        <Person f={f} seed={7} x={ox(T1, 6)} y={1560} scale={1.42} look={LOOKS.p1} outfit={FITS.yellow} pose={o1} expr={{mouth: f > T1 ? 'shout' : 'neutral', brow: -0.6, gy: f > T1 - 6 ? -0.6 : 0.3}} />
        <Person f={f} seed={8} x={ox(T2, 4)} y={1540} scale={1.42} look={LOOKS.p4} outfit={FITS.yellow} pose={o2} expr={{mouth: f > T2 ? 'shout' : 'neutral', brow: f > T2 ? 1 : -0.6}} />
        {h > 0 && <ellipse cx={X} cy={Yp(f)} rx={110} ry={16} fill={INK} opacity={0.22} />}
        <Raphinha f={f} x={X} y={Yp(f) - h * 175} scale={S} face={-1} age={0.8} outfit={KITS.brazil} pose={pose} wind={1.6} shadow={h > 0 ? 0 : 1}
          expr={{mouth: f > T1 + 6 ? 'grin' : 'smile', brow: 0.3, gx: 0.7, gy: 0.4}} />
        {!hideBall && <Ball {...screen(f)} />}
        {range(7).map((i) => { const t = clamp((f - T1 + 8 - i) / 20); return t > 0 && t < 1 ? <rect key={i} x={X - 150 + i * 40 + t * 260} y={1560 - Math.sin(t * Math.PI) * (90 + i * 16)} width={14} height={14} fill="#2f8038" stroke={INK} strokeWidth={3} transform={`rotate(${t * 300} ${X - 150 + i * 40 + t * 260} 1560)`} /> : null; })}
        <Tufts y={1850} scroll={scroll * 1.7} f={f} n={6} s={2.1} />
      </g>
    </Frame>
  );
};
export const S04: SceneDef = {View, ball: screen};
