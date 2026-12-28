import React from 'react';
import {Ball} from '../components/Ball';
import {Cloud, Frame, Hills, House, L, Layer, Palm, Sky, Sun} from '../components/Decor';
import {Person} from '../components/Person';
import {Raphinha} from '../components/Raphinha';
import {KITS} from '../kits';
import {ballToScreen, Cam, clamp, dark, INK, kf, kl, lerp, mod, osc, prog, range} from '../lib';
import {FITS, LOOKS} from '../looks';
import {dims, idle, Pose} from '../poses';
import {SceneDef} from './types';

const CUT = 92; // passage de l'aéroport à l'océan
const D = dims(0.85), A = dims(1), K = dims(0.12);

export const Plane: React.FC<{x: number; y: number; s: number; r?: number; f: number}> = ({x, y, s, r = 0, f}) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`} stroke={INK} strokeWidth={8} strokeLinejoin="round">
    <path d="M-60-30L-190-190H-130L70-34Z" fill="#c9d4e6" />
    <path d="M-330-40L-420-190H-350L-240-46Z" fill="#f2a33a" />
    <path d="M-390-20C-340-66 180-86 290-64C360-48 400-16 400 8C400 40 330 56 240 56H-180C-280 52-370 20-390-20Z" fill="#fff" />
    <path d="M-372 0C-240 34 260 34 398 14C392 44 330 56 240 56H-180C-270 52-340 28-372 0Z" fill="#2f7de0" />
    <path d="M300-58C344-46 372-28 384-10H300Z" fill="#26304a" />
    {range(9).map((i) => <rect key={i} x={-230 + i * 54} y={-40} width={26} height={32} rx={11} fill="#8fd0f0" strokeWidth={5} />)}
    <path d="M40 24L-120 210H-50L190 26Z" fill="#dfe7f4" />
    <g><rect x={-10} y={76} width={110} height={46} rx={22} fill="#f2a33a" /><path d={`M-14 99l${-30 - osc(f, 3) * 10} 0`} stroke="#fff" /></g>
    <path d="M-360-18L-470 10H-420L-300-6Z" fill="#dfe7f4" />
  </g>
);

const zoomIn = (f: number): Cam => ({x: 0, y: kf(f, [58, CUT + 4], [0, -30]), z: kf(f, [0, 58, CUT + 6], [1, 1.03, 1.08])});
/** le ballon : au sol pendant l'étreinte, puis il s'envole et suit l'avion de nuage en nuage */
const screen = (f: number) => {
  const r = kl(f, [58, CUT], [52.5, 56]);
  if (f < 58) return ballToScreen(zoomIn(f), {x: 200, y: 1600, r: 50, rot: osc(f, 50) * 5});
  const t = clamp((f - 58) / (CUT - 58));
  if (t < 1) return {x: lerp(183, 330, t), y: lerp(1632, 1160, t) - Math.sin(t * Math.PI) * 380, r, rot: f * 9};
  const p = mod(f - CUT, 24) / 24;
  return {x: 330 + Math.sin((f - CUT) / 30) * 40, y: 1160 - 4 * 165 * p * (1 - p), r, rot: f * 9};
};

const Airport: React.FC<{f: number; hideBall?: boolean}> = ({f, hideBall}) => {
  const c = zoomIn(f);
  const hug = prog(f, 0, 16);
  const sway = osc(f, 56) * 2.4;
  const far = (1 - hug);
  const me: Pose = {...idle(f, D), lean: 6 * hug + sway, head: 8 * hug, nh: {x: lerp(110, 116, hug), y: -330}, fh: {x: lerp(150, 128, hug), y: -386}};
  const px = kl(f, [0, 60, CUT], [0, 40, 230]), py = kf(f, [44, CUT], [0, -520]);
  return (
    <g>
      <Layer cam={c} depth={0.9}>
        <Sky id="apSky" stops={['#4aa8ec', '#a8dcf8', '#fff0cc']} />
        <Cloud x={300 + f * 0.4} y={480} s={1} /><Cloud x={820 + f * 0.3} y={620} s={0.8} />
        <Hills y={1010} c="#6fae7a" amp={26} />
        <rect x={-300} y={1000} width={1700} height={300} fill="#7f8aa0" stroke={INK} strokeWidth={L} />
        <path d="M-300 1080H1400" stroke="#fff" strokeWidth={8} strokeDasharray="60 40" />
        <Plane f={f} x={420 + px} y={930 + py} s={0.62} r={kf(f, [44, 66], [0, -14])} />
      </Layer>
      <Layer cam={c}>
        {/* baie vitrée */}
        <g stroke={INK} strokeWidth={L}>
          {range(5).map((i) => <rect key={i} x={-160 + i * 350 - 13} y={250} width={26} height={980} fill="#5a6480" />)}
          <rect x={-300} y={760} width={1700} height={18} fill="#5a6480" />
          <path d="M-300 -300H1400V262H-300Z" fill="#dfe6f2" /><path d="M-300 216H1400V262H-300Z" fill="#f2a33a" />
          {range(5).map((i) => <rect key={i} x={-120 + i * 300} y={100} width={180} height={26} rx={13} fill="#fffbe0" />)}
        </g>
        <path d="M60 280L200 280L-40 1200L-160 1200ZM760 280L840 280L620 1200L530 1200Z" fill="#fff" opacity={0.16} />
        <path d="M-300 1220H1400V2300H-300Z" fill="#e9dcc8" stroke={INK} strokeWidth={L} />
        {range(7).map((i) => <path key={i} d={`M${540 + (i - 3) * 190} 1222L${540 + (i - 3) * 520} 2300`} stroke="#c9b89c" strokeWidth={5} />)}
        {[1330, 1500, 1760].map((y) => <path key={y} d={`M-300 ${y}H1400`} stroke="#c9b89c" strokeWidth={5} />)}
        {/* sièges */}
        <g stroke={INK} strokeWidth={L}>{range(3).map((i) => <g key={i} transform={`translate(${800 + i * 110} 1300)`}><rect x={0} y={-110} width={92} height={90} rx={14} fill="#2f7de0" /><rect x={-4} y={-30} width={100} height={26} rx={10} fill="#2566bd" /><path d="M46 0V50" strokeWidth={14} /></g>)}</g>
        {/* famille enlacée */}
        <Person f={f} seed={1} x={350 - far * 90} y={1560} scale={1.4} look={LOOKS.father} outfit={FITS.father}
          pose={{...idle(f, A), lean: 8 + sway, head: 4, nh: {x: 150, y: -322}, fh: {x: 150, y: -400}}} expr={{mouth: 'smile', lid: hug > 0.8 ? 1 : 0.2, brow: 0.6}} />
        <Person f={f} seed={2} x={742 + far * 100} y={1570} scale={1.32} face={-1} look={LOOKS.mother} outfit={FITS.mother}
          pose={{...idle(f + 10, A), lean: 9 - sway, head: 6, nh: {x: 134, y: -322}, fh: {x: 130, y: -380}}} expr={{mouth: 'smile', lid: hug > 0.8 ? 1 : 0.2, brow: 0.8}} />
        <Raphinha f={f} x={548} y={1600} scale={1.42} age={0.85} outfit={KITS.travel} pose={me} expr={{mouth: f > 20 && f < 60 ? 'grin' : 'smile', lid: f > 24 && f < 58 ? 1 : 0, brow: 0.5}} />
        <Person f={f} seed={4} x={690 + far * 80} y={1660} scale={1.36} age={0.12} face={-1} look={LOOKS.sister} outfit={FITS.sister}
          pose={{...idle(f, K), lean: 9 - sway, head: -8, nh: {x: 86, y: -190}, fh: {x: 92, y: -210}}} expr={{mouth: 'grin', gy: -0.6}} />
        {/* valise */}
        <g transform="translate(852 1680)" stroke={INK} strokeWidth={L} strokeLinejoin="round"><path d="M-30-210V-270H30V-210" fill="none" strokeWidth={12} /><rect x={-72} y={-214} width={144} height={200} rx={20} fill="#2f9e8a" /><path d="M-36-200V-28M0-200V-28M36-200V-28" stroke="#23796a" /><circle cx={-46} cy={-6} r={13} fill="#3a3a4a" /><circle cx={46} cy={-6} r={13} fill="#3a3a4a" /></g>
      </Layer>
      {!hideBall && f < CUT + 6 && <g><ellipse cx={screen(f).x} cy={screen(f).y + 50} rx={52} ry={10} fill={INK} opacity={f < 58 ? 0.25 : 0} /><Ball {...screen(f)} /></g>}
      <Layer cam={c} depth={1.5}>
        <g stroke={INK} strokeWidth={L} strokeLinejoin="round">{range(7).map((k) => <path key={k} transform={`translate(-10 1830) rotate(${-30 + k * 20 + osc(f, 80, k * 0.1) * 2})`} d="M0 0Q-50 -150 0 -300Q50 -150 0 0Z" fill={k % 2 ? '#3f9a4c' : dark('#3f9a4c', 0.2)} />)}<path d="M-120 1820H100L70 2100H-90Z" fill="#fff" /></g>
      </Layer>
    </g>
  );
};

const Ocean: React.FC<{f: number; hideBall?: boolean}> = ({f, hideBall}) => {
  const g = f - CUT;
  const sc = g * 15;
  const eur = kf(f, [CUT + 26, 184], [1500, 300]);
  const b = screen(f);
  const p = mod(g, 24) / 24;
  return (
    <g>
      <Sky id="ocSky" stops={['#2f8fe0', '#8fd4f6', '#ffe6b8']} />
      <Sun x={800} y={420} r={92} f={f} />
      {range(4).map((i) => <Cloud key={i} x={mod(i * 430 - sc * 0.25, 1720) - 280} y={250 + (i % 3) * 150} s={0.9} />)}
      {/* océan */}
      <rect x={-60} y={1240} width={1200} height={800} fill="#2a86c8" stroke={INK} strokeWidth={L} />
      <path d="M720 1244L560 1960H1010L880 1244Z" fill="#ffe9a8" opacity={0.3} />
      {/* côte brésilienne qui s'éloigne */}
      <g transform={`translate(${40 - sc * 1.15} 0)`}><path d="M-600 1330V1130Q-420 960-330 1120Q-250 820-130 1000Q-60 1130 60 1180Q240 1230 330 1330Z" fill="#3f9a5c" stroke={INK} strokeWidth={L} /><path d="M-600 1340V1296H250Q340 1310 350 1340Z" fill="#ffe0a0" stroke={INK} strokeWidth={L} /><Palm x={60} y={1300} s={0.6} f={f} /><Palm x={180} y={1310} s={0.5} f={f} /></g>
      {/* côte européenne */}
      <g transform={`translate(${eur} 0)`}>
        <path d="M0 1350Q40 1190 200 1180Q420 1080 1200 1110V1350Z" fill="#8ab05a" stroke={INK} strokeWidth={L} />
        <House x={300} y={1150} w={96} h={110} c="#fff4e0" roof="gable" cols={1} lw={5} /><House x={420} y={1140} w={110} h={150} c="#ffd98a" roof="tile" cols={2} lw={5} /><House x={550} y={1130} w={100} h={120} c="#fff" roof="gable" cols={1} lw={5} /><House x={670} y={1130} w={110} h={170} c="#f2a68a" roof="tile" cols={2} rows={2} lw={5} />
        <g transform="translate(170 1196)" stroke={INK} strokeWidth={L} strokeLinejoin="round"><path d="M-36 0L-24-230H24L36 0Z" fill="#fff" /><path d="M-32-70L-28-140H28L32-70ZM-25-200L-24-230H24L25-200Z" fill="#e4473a" /><rect x={-26} y={-280} width={52} height={50} fill="#ffe48a" /><path d="M-36-280L0-326L36-280Z" fill="#e4473a" /></g>
      </g>
      {range(5).map((r) => (
        <path key={r} d={`M-60 ${1330 + r * 125}` + range(16).map((i) => `q40 ${-26 - r * 5} 80 0`).join('') + 'V2000H-60Z'} transform={`translate(${-mod(sc * (0.5 + r * 0.24), 80)} ${osc(f, 50, r * 0.2) * 8})`} fill={['#3a9ad8', '#2f8ccc', '#267cbc', '#1f6cab', '#195c98'][r]} stroke={INK} strokeWidth={L} strokeLinejoin="round" />
      ))}
      <Cloud x={b.x + 10} y={1258 + Math.exp(-p * 7) * 26} s={1.15} />
      <path d={`M-100 ${720}Q100 ${726 + osc(f, 40) * 6} 220 ${712 + osc(f, 60) * 14}`} stroke="#fff" strokeWidth={18} strokeLinecap="round" fill="none" opacity={0.75} />
      <Plane f={f} x={kf(f, [CUT - 6, CUT + 26, 180], [300, 560, 600])} y={680 + osc(f, 60) * 16} s={0.94} r={-5 + osc(f, 60, 0.2) * 2} />
      {!hideBall && f >= CUT + 6 && <Ball {...b} />}
      {range(2).map((i) => <Cloud key={i} x={mod(i * 1150 + 700 - sc * 1.9, 2300) - 500} y={1660 + i * 90} s={2.3} />)}
    </g>
  );
};

const View: SceneDef['View'] = ({f, hideBall}) => {
  const o = clamp((f - (CUT - 6)) / 12);
  return (
    <Frame>
      {o < 1 && <Airport f={f} hideBall={hideBall} />}
      {o > 0 && <g opacity={o}><Ocean f={f} hideBall={hideBall} /></g>}
      {!hideBall && f >= CUT - 6 && f <= CUT + 8 && <Ball {...screen(f)} />}
    </Frame>
  );
};
export const S05: SceneDef = {View, ball: screen};
