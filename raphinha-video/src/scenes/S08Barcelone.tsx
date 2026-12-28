import React from 'react';
import {Ball} from '../components/Ball';
import {Cloud, Confetti, Frame, L, Layer, Pitch, Sky, Stand, Sun, Tufts} from '../components/Decor';
import {Person} from '../components/Person';
import {Raphinha} from '../components/Raphinha';
import {KITS} from '../kits';
import {ballToScreen, Cam, clamp, INK, kf, kl, lerp, osc, prog, range, rnd} from '../lib';
import {FITS, LOOKS} from '../looks';
import {dims, idle, kick, kickBallX, mix, Pose, run} from '../poses';
import {SceneDef} from './types';

const D = dims(1), S = 1.55, Y = 1620, R = 28, X0 = 620;
const HIT = 88, B = 106, NET = 152, C = 170; // impact, vue de derrière, filet, joie
const CROWD = ['#1f4fb0', '#a3163f', '#f2b632', '#1f4fb0', '#a3163f', '#ffffff'];
const BOARDS = ['#a3163f', '#1f4fb0', '#f2b632'];
const contact = X0 - kickBallX(D) * S;

const camA = (f: number): Cam => ({x: kf(f, [4, 26, 46, 62], [0, 90, 90, -20]), y: kf(f, [4, 26, 46, 62, HIT], [0, -190, -190, 0, 30]), z: kf(f, [4, 26, 46, 62, HIT, B], [1, 1.42, 1.42, 1, 1.1, 1.16])});
/** temps de frappe étiré : ralenti autour de l'impact */
const tk = (f: number) => kl(f, [58, 72, HIT, B + 2], [-15, -7, 0, 5]);
const xR = (f: number) => kf(f, [48, 66], [X0 + 150, X0]);

const world = (f: number) => {
  const r = R * S;
  if (f <= HIT) return {x: contact, y: Y - r, r, rot: 0};
  if (f < B) { const t = f - HIT; return {x: contact - t * 11, y: Y - r - t * 13, r, rot: -t * 7}; }
  if (f < C) {
    const t = clamp((f - B) / (NET - B));
    const z = 1 - Math.pow(1 - t, 2.2);
    const d = f > NET ? prog(f, NET, NET + 14) : 0;
    return {x: lerp(520, 768, Math.pow(t, 2.1)) - Math.sin(t * Math.PI) * 210, y: lerp(1640, 742, z) - Math.sin(t * Math.PI) * 300 + d * 210, r: lerp(118, 27, z), rot: (f - B) * 13};
  }
  return {x: 0, y: 0, r: 34 * S, rot: 0};
};
const HOLD = {x: 26, y: -350};
const jump = (f: number) => Math.abs(osc(f, 30)) * 60;
const joyBall = (f: number) => ({x: 540 - HOLD.x * 1.62, y: 1620 - jump(f) + HOLD.y * 1.62, r: 34 * 1.62, rot: -12});

const SideView: React.FC<{f: number; hideBall?: boolean}> = ({f, hideBall}) => {
  const c = camA(f);
  const wait: Pose = {...idle(f, D), nh: {x: -46, y: -262}, fh: {x: 58, y: -262, flip: true}, head: 4 + osc(f, 50) * 2, hy: idle(f, D).hy + osc(f, 40) * 2};
  const {nh, fh, ...free} = wait; void nh; void fh;
  const step = {...run((f - 48) / 22, D, 0.6)};
  let pose: Pose = f < 44 ? wait : mix(free, step, prog(f, 46, 52));
  if (f > 54) pose = mix(step, kick(tk(f), D), prog(f, 54, 62));
  const b = world(f);
  const sq = f >= HIT - 1 && f < HIT + 6 ? 0.2 * (1 - Math.abs(f - HIT - 1) / 6) : 0;
  return (
    <g>
      <Sky id="bcSky" stops={['#1f8fe8', '#7accf6', '#e4f6ff']} />
      <Layer cam={c} depth={0.2}><Sun x={210} y={250} r={92} f={f} /><Cloud x={620 + f * 0.4} y={260} s={0.9} /></Layer>
      <Layer cam={c} depth={0.55}><Stand f={f} top={560} bottom={1240} rows={6} amp={0.14} colors={CROWD} base="#7a86b0" boards={BOARDS} seed={9} flags={['#a3163f', '#1f4fb0']} /></Layer>
      <Layer cam={c}>
        <Pitch y={1250} c="#56bc4c" line={1330} />
        <Tufts y={1440} f={f} n={7} s={0.8} />
        <Raphinha f={f} x={xR(f)} y={Y} scale={S} face={-1} outfit={KITS.barca} pose={pose} wind={f > 60 && f < B ? 0.8 : 1}
          expr={{mouth: 'neutral', brow: f > 22 ? -0.55 : 0, gy: f < 20 ? 0.8 : f < 50 ? 0 : 0.8, gx: 0.9, lid: f > 26 && f < 46 ? 0.22 : 0}} />
        {!hideBall && <g><ellipse cx={b.x} cy={Y + 2} rx={48} ry={9} fill={INK} opacity={0.28} /><Ball {...b} squash={-sq} /></g>}
        {f >= HIT && range(12).map((i) => {
          const t = (f - HIT) / 20, a = -0.5 - rnd('g' + i) * 2.1, v = 130 + rnd('gv' + i) * 170;
          return <path key={i} transform={`translate(${contact + Math.cos(a) * v * t} ${Y - 10 + Math.sin(a) * v * t + 90 * t * t}) rotate(${t * 240 + i * 40})`} d="M-5 0Q0-20 5-26Q8-10 5 0Z" fill="#2f8038" stroke={INK} strokeWidth={3} />;
        })}
        {f >= HIT && <circle cx={contact} cy={Y - 44} r={50 + (f - HIT) * 9} fill="none" stroke="#fff" strokeWidth={10} opacity={0.7 * clamp(1 - (f - HIT) / 14)} />}
        <Tufts y={1700} f={f} n={8} s={1.2} />
      </Layer>
    </g>
  );
};

const BehindView: React.FC<{f: number; hideBall?: boolean}> = ({f, hideBall}) => {
  const c: Cam = {x: kf(f, [B, NET], [0, 46]), y: kf(f, [B, NET], [0, -40]), z: kf(f, [B, NET, C], [1, 1.12, 1.16])};
  const b = world(f);
  const bulge = f >= NET ? Math.sin(clamp((f - NET) / 20) * Math.PI) * 52 : 0;
  const hopW = Math.max(0, Math.sin(clamp((f - B - 4) / 34) * Math.PI)) * 88;
  const dive = prog(f, B + 18, NET + 2), fall = prog(f, NET + 2, C);
  const net = (u: number, v: number) => {
    const x = 215 + u * 650, y = 690 + v * 300;
    const d = Math.exp(-((x - 768) ** 2 + (y - 742) ** 2) / 9000);
    return `${x + d * bulge * 0.3} ${y - d * bulge * 0.7}`;
  };
  const kp: Pose = {...idle(f, D), hy: lerp(228, 262, dive), near: {x: -40, y: 0, r: 20 * dive}, far: {x: 50, y: dive * 30, r: 20 * dive}, na: {a: lerp(-40, 160, dive), b: 14}, fa: {a: lerp(60, 172, dive), b: 8}};
  return (
    <g>
      <Sky id="bcSky2" stops={['#1f8fe8', '#8fd4f8']} />
      <Layer cam={c} depth={0.7}><Stand f={f} top={210} bottom={790} rows={6} amp={kf(f, [NET - 2, NET + 6], [0.2, 1])} colors={CROWD} base="#7a86b0" boards={BOARDS} seed={12} size={0.8} flags={['#a3163f', '#1f4fb0', '#f2b632']} /></Layer>
      <Layer cam={c}>
        <rect x={-300} y={842} width={1700} height={1500} fill="#56bc4c" stroke={INK} strokeWidth={L} />
        {range(7).map((i) => <path key={i} d={`M-300 ${842 + i * i * 26 + i * 40}H1400V${842 + i * i * 26 + i * 40 + 20 + i * 24}H-300Z`} fill="#48a742" />)}
        <path d="M-300 1012H1400M60 1012L-60 1150H1140L1020 1012" stroke="#fff" strokeWidth={10} fill="none" opacity={0.9} />
        {/* but */}
        <g fill="none" stroke="#fff" strokeWidth={3} opacity={0.85}>{range(17).map((i) => <path key={i} d={'M' + range(9).map((k) => net(i / 16, k / 8)).join('L')} />)}{range(9).map((i) => <path key={i} d={'M' + range(17).map((k) => net(k / 16, i / 8)).join('L')} />)}</g>
        <path d="M170 1012V640H910V1012" fill="none" stroke={INK} strokeWidth={30} strokeLinejoin="round" /><path d="M170 1012V640H910V1012" fill="none" stroke="#fff" strokeWidth={19} strokeLinejoin="round" />
        {f >= NET && !hideBall && <Ball {...b} />}
        <Person f={f} seed={14} x={520 + dive * 95} y={1012 - Math.sin(dive * Math.PI * 0.6) * 95 * (1 - fall)} rot={dive * 56 + fall * 24} scale={0.5} look={LOOKS.p3} outfit={FITS.keeper2} pose={kp} expr={{mouth: f > NET ? 'sad' : 'shout', gy: -0.8}} shadow={0.5} />
        {/* mur : bras le long du corps, il saute */}
        {range(4).map((i) => <Person key={i} f={f} seed={30 + i} x={222 + i * 104} y={1190 - hopW * (0.85 + (i % 2) * 0.2)} scale={0.66} look={[LOOKS.p1, LOOKS.p2, LOOKS.p5, LOOKS.p4][i]} outfit={FITS.mint}
          pose={{...idle(f, D), near: {x: -14, y: 0, r: hopW * 0.4}, far: {x: 20, y: 0, r: hopW * 0.4}, na: {a: 8, b: 40}, fa: {a: -10, b: 60}, head: -8}} expr={{mouth: 'neutral', gy: -0.8, brow: -0.5}} shadow={0} />)}
        <ellipse cx={378} cy={1196} rx={230} ry={18} fill={INK} opacity={0.24} />
        {/* Raphinha de dos, au premier plan */}
        <Raphinha f={f} back x={815} y={1765 - Math.abs(osc(f, 22)) * 60 * prog(f, NET, NET + 5)} scale={1.1} face={-1} outfit={KITS.barca}
          pose={mix(kick(kl(f, [B, B + 22], [7, 22]), D), {...idle(f, D), na: {a: -146, b: -12}, fa: {a: 142, b: 12}}, prog(f, NET - 1, NET + 7))} />
        {f < NET && !hideBall && <g>
          {range(6).map((i) => { const q = world(Math.max(B, f - (i + 1) * 2.4)); return f - (i + 1) * 2.4 > B ? <circle key={i} cx={q.x} cy={q.y} r={q.r * (0.8 - i * 0.1)} fill="#fff" opacity={0.3 - i * 0.045} /> : null; })}
          <Ball {...b} />
        </g>}
      </Layer>
      <Tufts y={1880} f={f} n={6} s={2.4} />
    </g>
  );
};

const Joy: React.FC<{f: number; hideBall?: boolean}> = ({f, hideBall}) => {
  const j = jump(f);
  const arms = (s: number): Pose => ({...idle(f, D), na: {a: -148 - osc(f, 15, s) * 12, b: -14}, fa: {a: 142 - osc(f, 15, s) * 12, b: 12}, near: {x: -20, y: 0, r: 10}, far: {x: 30, y: 0, r: 10}});
  const b = joyBall(f);
  return (
    <g>
      <Sky id="bcSky3" stops={['#1f8fe8', '#7accf6', '#e4f6ff']} />
      <Sun x={860} y={230} r={90} f={f} />
      <Stand f={f} top={520} bottom={1230} rows={6} amp={1} colors={CROWD} base="#7a86b0" boards={BOARDS} seed={9} flags={['#a3163f', '#1f4fb0', '#f2b632']} />
      <Pitch y={1240} c="#56bc4c" line={1320} />
      <Person f={f} seed={21} x={215} y={1560 - Math.abs(osc(f, 28, 0.2)) * 50} scale={1.28} look={LOOKS.p2} outfit={KITS.barca} pose={arms(0)} expr={{mouth: 'shout', brow: 1}} />
      <Person f={f} seed={22} x={870} y={1560 - Math.abs(osc(f, 26, 0.35)) * 50} scale={1.28} face={-1} look={LOOKS.p1} outfit={KITS.barca} pose={arms(0.4)} expr={{mouth: 'shout', brow: 1}} />
      <Raphinha f={f} x={540} y={1620 - j} scale={1.62} face={-1} outfit={KITS.barca} wind={1.6} shadow={0.6}
        pose={{...idle(f, D), lean: -4, head: -8, near: {x: -24, y: 0, r: j * 0.5}, far: {x: 40, y: j * 0.7, r: 20}, fa: {a: 138 + osc(f, 20) * 5, b: 8}, nh: {x: HOLD.x + 18, y: HOLD.y + 26}}}
        expr={{mouth: 'grin', brow: 0.9, gy: -0.4}} front={!hideBall ? <Ball x={HOLD.x} y={HOLD.y} r={34} rot={12} /> : undefined} />
      <Confetti f={f} start={C - 16} n={80} seed="bc" colors={['#a3163f', '#1f4fb0', '#f2b632', '#ffffff']} />
      <Tufts y={1870} f={f} n={6} s={2.2} />
    </g>
  );
};
const View: SceneDef['View'] = (p) => <Frame>{p.f < B ? <SideView {...p} /> : p.f < C ? <BehindView {...p} /> : <Joy {...p} />}</Frame>;
export const S08: SceneDef = {View, ball: (f) => (f < B ? ballToScreen(camA(f), world(f)) : f < C ? world(f) : joyBall(f))};
