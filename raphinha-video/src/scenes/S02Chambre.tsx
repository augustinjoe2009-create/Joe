import React from 'react';
import {Ball} from '../components/Ball';
import {Frame, Halo, L, Layer} from '../components/Decor';
import {blink, Head} from '../components/Head';
import {Person} from '../components/Person';
import {RAPHINHA} from '../components/Raphinha';
import {ballToScreen, Cam, dark, INK, kf, mixColor, osc, range, rnd} from '../lib';
import {FITS, LOOKS} from '../looks';
import {idle, dims, Pose} from '../poses';
import {SceneDef} from './types';

const cam = (f: number): Cam => ({x: kf(f, [0, 175], [0, 0]), y: kf(f, [0, 175], [0, 110]), z: kf(f, [0, 175], [1, 1.12])});
const breathe = (f: number) => osc(f, 74) * 5;
const world = (f: number) => ({x: 590, y: 1496 + breathe(f) * 0.8, r: 64, rot: 14 + breathe(f) * 0.5});

const Guitar: React.FC<{f: number}> = ({f}) => (
  <g transform="translate(34 -196) rotate(-16)" stroke={INK} strokeWidth={7} strokeLinejoin="round">
    <path d="M40-14H214V14H40Z" fill="#5a3626" /><path d="M208-22H262V22H208Z" fill="#7a4a2c" />
    <path d="M-92 0C-92-74-20-72-6-42C10-60 66-56 66 0C66 56 10 60-6 42C-20 72-92 74-92 0Z" fill="#e09a4a" />
    <circle cx={4} r={20} fill="#3a2218" /><path d="M-62-20V20" strokeWidth={9} />
    {[-6, 0, 6].map((y, i) => <path key={y} d={`M-60 ${y}Q60 ${y + osc(f, 4, i * 0.3) * 2.5} 250 ${y}`} stroke="#fff2d0" strokeWidth={2} fill="none" />)}
  </g>
);

const View: SceneDef['View'] = ({f, hideBall}) => {
  const c = cam(f);
  const a = dims(1);
  const lamp = kf(f, [96, 140], [1, 0.42]);
  const sleepy = kf(f, [52, 66, 72, 100], [0, 0.62, 0.35, 1]);
  const br = breathe(f);
  const wall = mixColor('#33506e', '#e0a062', lamp * 0.62);
  const strum = osc(f, 15);
  const seat = (o: Partial<Pose>): Pose => ({...idle(f, a), hy: 152, near: {x: 104, y: 0, r: 0}, far: {x: 134, y: 0, r: 0}, ...o});
  const b = world(f);
  return (
    <Frame bg="#26324a">
      <Layer cam={c} depth={0.5}>
        <rect x={-300} y={-200} width={1700} height={1700} fill={wall} />
        {range(12).map((i) => <path key={i} d={`M${-260 + i * 150} -200V1500`} stroke={dark(wall, 0.16)} strokeWidth={8} />)}
        {/* fenêtre et lune */}
        <g stroke={INK} strokeWidth={L}>
          <rect x={352} y={300} width={350} height={360} rx={8} fill="#1d2a5c" />
          <g stroke="none">
            {range(16).map((i) => <circle key={i} cx={372 + rnd('st' + i) * 310} cy={320 + rnd('su' + i) * 230} r={2.5 + rnd('sv' + i) * 3} fill="#fff" opacity={0.55 + 0.45 * osc(f, 40, i * 0.17)} />)}
            <circle cx={600} cy={398} r={42} fill="#fff4cf" /><circle cx={584} cy={390} r={36} fill="#1d2a5c" />
          </g>
          <path d="M355 657V590L420 560L470 600L540 566L610 610L699 580V657Z" fill="#141c40" strokeWidth={4} />
          <path d="M527 300V660M352 480H702" strokeWidth={12} stroke="#7a4a2c" />
          <rect x={340} y={290} width={374} height={382} rx={8} fill="none" stroke="#7a4a2c" strokeWidth={18} />
          <rect x={330} y={280} width={394} height={402} rx={10} fill="none" />
          {[-1, 1].map((s) => {
            const w = osc(f, 90, s * 0.2) * 12;
            return <path key={s} transform={`translate(527 0) scale(${s} 1)`} d={`M120 268H238V720Q${190 + w} 740 ${166 + w} 712Q${190 + w * 0.5} 480 120 268Z`} fill="#d8665a" strokeLinejoin="round" />;
          })}
          <path d="M270 266H784" strokeWidth={14} />
        </g>
        {/* étagère */}
        <g stroke={INK} strokeWidth={L} strokeLinejoin="round">
          <rect x={62} y={640} width={210} height={20} fill="#8a5a34" />
          <path d="M84 640l-6-58h52l-6 58Z" fill="#4aa8a0" /><path d="M150 640v-74h26v74ZM180 640v-60h22v60Z" fill="#e0b04a" /><circle cx={236} cy={612} r={26} fill="#c9593a" />
        </g>
      </Layer>
      <Layer cam={c} depth={0.8}>
        <path d="M-300 1210H1400V2200H-300Z" fill={mixColor('#4a3a44', '#a4683e', lamp * 0.7)} stroke={INK} strokeWidth={L} />
        {/* lits superposés */}
        <g stroke={INK} strokeWidth={L} strokeLinejoin="round">
          <rect x={610} y={900} width={430} height={66} rx={14} fill="#f1e6d2" />
          <rect x={628} y={858} width={120} height={56} rx={24} fill="#fff" />
          <g transform={`translate(716 888) rotate(-68) scale(.62)`}><Head look={LOOKS.sister} f={f} seed={4} expr={{lid: 1, mouth: 'sleep'}} wind={0} /></g>
          <path d={`M770 906Q800 ${846 - br} 880 ${858 - br}T1040 880V966H770Z`} fill="#8a6ac4" />
          <rect x={600} y={960} width={450} height={26} fill="#8a5a34" />
          <rect x={620} y={1190} width={420} height={70} rx={14} fill="#f1e6d2" /><rect x={600} y={1250} width={450} height={30} fill="#8a5a34" />
          <path d="M880 1190Q920 1150 1040 1160V1260H880Z" fill="#e0708a" />
          {[600, 1030].map((x) => <rect key={x} x={x} y={790} width={26} height={570} fill="#7a4a2c" />)}
        </g>
        <Person f={f} seed={2} x={800} y={1350} scale={0.96} face={-1} look={LOOKS.mother} outfit={FITS.mother}
          pose={seat({lean: 3 + osc(f, 60) * 3, head: 6 + osc(f, 60) * 4, nh: {x: 78, y: -186}, fh: {x: 96, y: -180}})} expr={{mouth: 'smile', gy: 0.5, lid: 0.3}} wind={0.3} />
        {/* père à la guitare */}
        <g stroke={INK} strokeWidth={L} strokeLinejoin="round"><path d="M176 1370l14-128M330 1370l-14-128" strokeWidth={18} /><rect x={160} y={1216} width={186} height={30} rx={10} fill="#b8743c" /></g>
        <Person f={f} seed={1} x={250} y={1370} scale={1.02} look={LOOKS.father} outfit={FITS.father}
          pose={seat({lean: 5 + osc(f, 60, 0.2) * 3, head: 6 + osc(f, 60, 0.3) * 6, nh: {x: 26 + strum * 5, y: -196 + strum * 17}, fh: {x: 184 + osc(f, 60) * 10, y: -243}})}
          front={<Guitar f={f} />} expr={{mouth: 'smile', gy: 0.6, lid: 0.25}} wind={0.3} />
        {/* ampoule */}
        <g transform={`rotate(${osc(f, 110) * 2.5} 540 -200)`}>
          <Halo id="lampH" x={540} y={208} r={760} c="#ffd68a" o={0.6 * lamp} />
          <path d="M540 -300V168" stroke={INK} strokeWidth={6} /><path d="M494 196Q500 150 540 146Q580 150 586 196Z" fill="#e4572e" stroke={INK} strokeWidth={L} /><circle cx={540} cy={208} r={24} fill={mixColor('#c9a56a', '#fff6c8', lamp)} stroke={INK} strokeWidth={L} />
        </g>
      </Layer>
      <rect x={-60} y={-60} width={1200} height={2040} fill="#141a4a" opacity={(1 - lamp) * 0.42} />
      {/* lit de l'enfant */}
      <Layer cam={c}>
        <g stroke={INK} strokeWidth={8} strokeLinejoin="round">
          <rect x={96} y={1376} width={46} height={390} rx={14} fill="#8a5a34" />
          <rect x={120} y={1590} width={850} height={120} rx={26} fill="#f1e6d2" />
          <rect x={104} y={1690} width={880} height={46} rx={10} fill="#8a5a34" />
          <rect x={940} y={1520} width={44} height={246} rx={14} fill="#8a5a34" />
          <path d={`M150 1596Q140 1500 210 1492Q320 1480 392 1506Q424 1560 398 1600Z`} fill="#ffffff" />
          <path d={`M400 1600Q392 ${1524 - br} 470 ${1516 - br}L560 1530V1600Z`} fill="#8fd3e8" />
        </g>
        <g transform={`translate(424 ${1562 - br * 0.5}) rotate(${-64 + osc(f, 74) * 1}) scale(1.36)`}>
          <Head look={RAPHINHA} f={f} wind={0.2} expr={{mouth: f > 96 ? 'sleep' : 'smile', lid: Math.max(sleepy, f < 60 ? blink(f, 3) : 0), gx: 0.2, gy: -0.5}} />
        </g>
        <path d={`M452 1604Q470 ${1560 - br} 560 ${1552 - br * 1.3}Q720 ${1500 - br * 1.6} 830 ${1534 - br}Q940 1545 962 1610L966 1668Q700 1690 440 1664Z`} fill="#e4a03a" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
        {[0, 1, 2, 3].map((i) => <path key={i} d={`M${540 + i * 110} ${1560 - br - (i === 1 || i === 2 ? 26 : 8)}Q${556 + i * 110} 1610 ${536 + i * 112} 1672`} fill="none" stroke={i % 2 ? '#c9593a' : '#fff2d0'} strokeWidth={15} opacity={0.9} />)}
        {!hideBall && <Ball {...b} />}
        {/* bras autour du ballon */}
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d={`M478 ${1560 - br}Q520 ${1604 - br * 0.5} 600 ${b.y + 40}`} stroke={INK} strokeWidth={58} /><path d={`M478 ${1560 - br}Q520 ${1604 - br * 0.5} 600 ${b.y + 40}`} stroke="#8fd3e8" strokeWidth={44} />
          <circle cx={622} cy={b.y + 32} r={25} fill={RAPHINHA.skin} stroke={INK} strokeWidth={7} />
        </g>
      </Layer>
      <Layer cam={c} depth={1.5}>
        <path d="M-200 1830Q540 1770 1300 1830V2300H-200Z" fill="#1a1c38" opacity={0.75} />
      </Layer>
    </Frame>
  );
};
export const S02: SceneDef = {View, ball: (f) => ballToScreen(cam(f), world(f))};
