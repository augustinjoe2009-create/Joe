import React from 'react';
import {Ball} from '../components/Ball';
import {Confetti, Floodlight, Frame, L, Layer, Pitch, Rain, Sky, Splashes, Stand} from '../components/Decor';
import {Person} from '../components/Person';
import {Raphinha} from '../components/Raphinha';
import {KITS} from '../kits';
import {ballToScreen, Cam, clamp, INK, kf, kl, lerp, osc, prog, range, rnd} from '../lib';
import {FITS, LOOKS} from '../looks';
import {dims, idle, kick, kickBallX, legLen, mix, Pose, poseKeys, run} from '../poses';
import {SceneDef} from './types';

const D = dims(1), S = 1.5, Y = 1620, R = 28;
const HIT = 46, NET = 64, X0 = 640; // frappe, filet, position au tir
const cam = (f: number): Cam => ({x: kf(f, [HIT + 1, NET - 1, 80, 96], [0, -885, -885, 0]), y: kf(f, [HIT, NET, 80, 100, 180], [0, -130, -130, -70, -40]), z: 1 + prog(f, 100, 175) * 0.06});
const xR = (f: number) => (f < HIT ? X0 + (HIT - f) * 15 * clamp((HIT - f) / 14 + 0.3) * 0.28 : kf(f, [HIT + 14, 100, 118], [X0, 660, 560]));
const PH = (f: number) => f / 21;
const contact = X0 - kickBallX(D) * S;
const world = (f: number) => {
  const r = R * S;
  if (f <= HIT) {
    const lead = kl(f, [0, 24, HIT - 12, HIT], [190, 175, 60, 0]);
    return {x: contact - lead * 0.25 + (xR(f) - X0) * 0.86, y: Y - r - Math.abs(osc(PH(f), 1)) * 8 * clamp((HIT - f) / 10), r, rot: -f * 14};
  }
  if (f <= NET) {
    const t = (f - HIT) / (NET - HIT);
    return {x: lerp(contact, -470, t), y: lerp(Y - r, 1010, Math.pow(t, 0.8)), r: lerp(r, 38, t), rot: -HIT * 14 - (f - HIT) * 26};
  }
  if (f < 104) {
    const t = clamp((f - NET) / 20);
    return {x: -470 - Math.sin(t * Math.PI) * 40 + t * 30, y: lerp(1010, 1500, t * t), r: 38, rot: -1112 + (f - NET) * 5};
  }
  const t = prog(f, 118, 166);
  return {x: lerp(-160, 250, t), y: 1690, r: 44, rot: lerp(-420, 0, t)};
};

const Goal: React.FC<{f: number}> = ({f}) => {
  const b = f >= NET ? Math.sin(clamp((f - NET) / 26) * Math.PI) * Math.exp(-(f - NET) / 30) * 90 : 0;
  const net = (u: number, v: number) => {
    // surface du filet, gonflée autour du point d'impact
    const x = -730 + u * 560, y = 850 + v * 560;
    const d = Math.exp(-((x + 470) ** 2 + (y - 1010) ** 2) / 26000);
    return `${x - d * b * 0.8} ${y - d * b * 0.55}`;
  };
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <g fill="none" stroke="#f4f8ff" strokeWidth={4} opacity={0.85}>
        {range(15).map((i) => <path key={i} d={'M' + range(13).map((k) => net(i / 14, k / 12)).join('L')} />)}
        {range(13).map((i) => <path key={i} d={'M' + range(15).map((k) => net(k / 14, i / 12)).join('L')} />)}
      </g>
      <path d="M-790 1480V800H-110V1480M-790 800L-730 850M-110 800L-170 850M-730 850V1410M-170 850V1410" fill="none" stroke={INK} strokeWidth={34} />
      <path d="M-730 850V1410M-170 850V1410M-790 800L-730 850M-110 800L-170 850" fill="none" stroke="#c4ccdc" strokeWidth={12} />
      <path d="M-790 1480V800H-110V1480" fill="none" stroke="#fff" strokeWidth={22} />
    </g>
  );
};

const View: SceneDef['View'] = ({f, hideBall}) => {
  const c = cam(f);
  const joy = kf(f, [NET - 2, NET + 10], [0.12, 1]);
  const LL = legLen(D);
  let pose = mix(run(PH(f), D, 0.85), kick(f - HIT, D), prog(f, HIT - 22, HIT - 13));
  const cele = run(PH(f) + 0.2, D, 0.75);
  const arms = {na: {a: -118 + osc(f, 18) * 8, b: 14}, fa: {a: 118 - osc(f, 18) * 8, b: 14}};
  const knees: Pose = {hx: -20, hy: LL * 0.5, lean: -13 + osc(f, 40) * 2, head: -10, near: {x: -LL * 0.42, y: 2, r: 78}, far: {x: -LL * 0.3, y: 2, r: 78}, na: {a: -122 + osc(f, 22) * 6, b: 12}, fa: {a: 122 - osc(f, 22) * 6, b: 12}};
  if (f > HIT + 16) pose = mix(pose, {...cele, ...arms, lean: 2}, prog(f, HIT + 16, HIT + 26));
  if (f > 104) pose = mix({...cele, ...arms, lean: 2}, knees, prog(f, 104, 116));
  const kp = poseKeys(f, [
    [HIT + 2, {...idle(f, D), hy: 236, na: {a: 40, b: 40}, fa: {a: 60, b: 40}}],
    [NET, {...idle(f, D), hy: 262, lean: 4, near: {x: -20, y: 0, r: 40}, far: {x: 70, y: 40, r: 30}, na: {a: 150, b: 10}, fa: {a: 165, b: 6}}],
  ]);
  const dive = prog(f, HIT + 5, NET + 1), fall = prog(f, NET, NET + 14);
  return (
    <Frame>
      <Sky id="enSky" stops={['#121a44', '#24407c', '#3f62a0']} />
      <Layer cam={c} depth={0.55}>
        <Stand f={f} top={610} bottom={1290} rows={6} amp={joy} x0={-1100} colors={['#ffffff', '#f4f4f7', '#2a62c4', '#ffd45e', '#dfe6f4']} base="#33426e" boards={['#2a62c4', '#ffcf33', '#ffffff']} roof="#4a5a84" seed={7} flags={['#ffffff', '#ffd45e', '#2a62c4']} />
        <Floodlight x={-560} y={330} s={0.95} /><Floodlight x={150} y={300} s={1} /><Floodlight x={930} y={300} s={1} flip />
        {joy > 0.5 && range(12).map((i) => { const on = (f + i * 5) % 19 < 3; return on ? <path key={i} transform={`translate(${rnd('fx' + i) * 1900 - 800} ${620 + rnd('fy' + i) * 560}) scale(1.3)`} d="M0-34L8-8L34 0L8 8L0 34L-8 8L-34 0L-8-8Z" fill="#fff" /> : null; })}
      </Layer>
      <Layer cam={c}>
        <Pitch y={1290} c="#3c9a52" x0={-1500} x1={1900} line={1482} />
        <Goal f={f} />
        {f < 112 && f > NET - 1 && !hideBall && <Ball {...world(f)} />}
        <Person f={f} seed={11} x={-300 - dive * 80} y={1500 - Math.sin(dive * Math.PI * 0.62) * 150 * (1 - fall)} rot={dive * 62} scale={1.05} face={-1} look={LOOKS.p5} outfit={FITS.keeper} pose={kp} wet shadow={0.6} expr={{mouth: f > NET ? 'sad' : 'shout', brow: 0.4, gy: -0.5}} />
      </Layer>
      <Rain f={f} n={60} seed="far" o={0.4} len={50} w={3} />
      <Layer cam={c}>
        {f > 112 && [[-1, 1000, 126, 'p2'], [1, 90, 134, 'p3']].map(([d, x, t0, l], i) => {
          const t = prog(f, +t0, +t0 + 22);
          return <Person key={i} f={f} seed={20 + i} x={lerp(+x + (d === -1 ? 420 : -420), d === -1 ? 850 : 262, t)} y={1560} scale={1.24} face={d as 1 | -1} look={LOOKS[l as 'p2']} outfit={KITS.england} wet
            pose={mix(run(PH(f), D, 0.8), {...idle(f, D), lean: 4, na: {a: -146 - osc(f, 16) * 10, b: -14}, fa: {a: 140 - osc(f, 16) * 10, b: 12}}, t)} expr={{mouth: 'shout', brow: 1}} />;
        })}
        <Raphinha f={f} x={xR(f)} y={Y} scale={S} face={-1} outfit={KITS.england} pose={pose} wet wind={1.5}
          expr={f < HIT + 12 ? {mouth: 'neutral', brow: -0.5, gy: 0.6} : f < 100 ? {mouth: 'grin', brow: 0.6} : {mouth: 'shout', brow: 0.9, gy: -0.6}} />
        {f > 108 && f < 128 && range(8).map((i) => { const t = clamp((f - 108 - (i % 3) * 2) / 15); return <circle key={i} cx={xR(f) + 40 + i * 26 + t * 90} cy={Y - Math.sin(t * Math.PI) * (50 + i * 12)} r={11 * (1 - t) + 1} fill="#e2f3ff" stroke={INK} strokeWidth={3} />; })}
        {!hideBall && (f <= NET - 1 || f >= 112) && <Ball {...world(f)} />}
        {f >= HIT && f < HIT + 9 && <g stroke="#fff" strokeWidth={12} strokeLinecap="round" opacity={1 - (f - HIT) / 9}>{range(7).map((i) => { const a = (i / 7) * 6.28; const r0 = 60 + (f - HIT) * 12; return <path key={i} d={`M${contact + Math.cos(a) * r0} ${Y - 42 + Math.sin(a) * r0}l${Math.cos(a) * 46} ${Math.sin(a) * 46}`} />; })}</g>}
      </Layer>
      <Splashes f={f} y0={1330} y1={1860} n={20} />
      {f > NET + 4 && <Confetti f={f} start={NET + 4} n={70} seed="en" colors={['#ffffff', '#ffd45e', '#2a62c4']} />}
      <Rain f={f} n={56} o={0.6} len={100} w={5} seed="near" />
      <Layer cam={c} depth={1.5}><path d="M-1800 1890H2400V2300H-1800Z" fill="#12224a" stroke={INK} strokeWidth={L} />{range(9).map((i) => <circle key={i} cx={-1300 + i * 330} cy={1884} r={46} fill="#1c3266" stroke={INK} strokeWidth={L} />)}</Layer>
    </Frame>
  );
};
export const S07: SceneDef = {View, ball: (f) => ballToScreen(cam(f), world(f))};
