import React from 'react';
import {Cloud, Halo, Hills, House, L, Layer, Palm, Sky, Sun, Tree} from '../components/Decor';
import {Cam, dark, INK, kl, mixColor, osc, range} from '../lib';

/** Ruelle de Restinga : partagée par la scène 1 (aube) et la scène 10 (crépuscule) */
export const Alley: React.FC<{f: number; cam: Cam; tod: 'dawn' | 'dusk'; children?: React.ReactNode}> = ({f, cam, tod, children}) => {
  const dawn = tod === 'dawn';
  const t = kl(f, [0, 150], [0, 1]);
  const sky = dawn
    ? [mixColor('#3a4590', '#5db4e6', t), mixColor('#c5679a', '#ffd08a', t), mixColor('#ff9a5c', '#ffe9b0', t)]
    : [mixColor('#4a56a8', '#2a2a68', t), mixColor('#f0768a', '#b0447a', t), mixColor('#ffb45c', '#ff7a4a', t)];
  const sunY = dawn ? kl(f, [0, 180], [1010, 690]) : kl(f, [0, 150], [800, 960]);
  const lit = dawn ? 1 - t : t;
  const tint = dawn ? kl(f, [0, 120], [0.34, 0.04]) : kl(f, [0, 150], [0.1, 0.24]);
  return (
    <g>
      <Sky id="alleySky" stops={sky} />
      <Layer cam={cam} depth={0.08}><Sun x={dawn ? 560 : 540} y={sunY} r={118} c={dawn ? '#ffd257' : '#ff9d42'} f={f} /></Layer>
      <Layer cam={cam} depth={0.18}>
        <Cloud x={220 + f * 0.35} y={400} s={0.9} c={dawn ? '#ffe3d0' : '#f7a08c'} line={false} o={0.9} />
        <Cloud x={860 - f * 0.25} y={270} s={1.15} c={dawn ? '#fff0e0' : '#e8809a'} line={false} o={0.85} />
      </Layer>
      {/* plan lointain */}
      <Layer cam={cam} depth={0.3}>
        <Hills y={1090} c={dawn ? '#6f8fb0' : '#6a4f8c'} amp={64} seed={1} />
        <g>
          {range(15).map((i) => <House key={i} x={-260 + i * 108} y={1170 - (i % 3) * 24} w={96} h={84 + (i % 4) * 20} c={['#e8a07a', '#d9c07a', '#9ab8c8', '#d98a8a'][i % 4]} roof={i % 2 ? 'flat' : 'tile'} roofC="#a8503a" cols={2} lw={4} lit={lit} />)}
        </g>
        <Palm x={180} y={1130} s={0.62} f={f} /><Palm x={890} y={1140} s={0.72} f={f} />
      </Layer>
      {/* plan moyen */}
      <Layer cam={cam} depth={0.65}>
        <Tree x={330} y={1240} s={0.75} f={f} c="#4f9a4a" />
        <House x={130} y={1300} w={210} h={270} c="#5cb8a8" roof="flat" roofC="#3f7f78" door lit={lit} tank />
        <House x={740} y={1300} w={220} h={250} c="#f0a848" roof="tile" door lit={lit} />
        <House x={-150} y={1310} w={270} h={330} c="#d9745a" roof="tile" brick door lit={lit} />
        <House x={965} y={1310} w={270} h={340} c="#7a9ad8" roof="flat" roofC="#4a5a8c" door lit={lit} tank />
      </Layer>
      <Halo id="alleyHalo" x={540} y={sunY} r={760} c="#ffcf80" o={0.38} />
      {/* plan principal */}
      <Layer cam={cam}>
        <path d="M-400 1290H1480V2400H-400Z" fill={dawn ? '#c99466' : '#b07a5c'} />
        <path d="M430 1290H650L1240 2400H-160Z" fill={dawn ? '#e0b184' : '#c98f6c'} stroke={INK} strokeWidth={L} />
        {range(9).map((i) => <ellipse key={i} cx={[430, 640, 350, 720, 240, 850, 560, 170, 930][i]} cy={[1370, 1400, 1470, 1520, 1600, 1640, 1700, 1760, 1780][i]} rx={14 + i * 2} ry={5 + i * 0.6} fill={INK} opacity={0.18} />)}
        <House x={-330} y={1500} w={430} h={600} c="#e2684c" roof="tile" roofC="#9c3f2c" brick lit={lit} cols={2} door />
        <House x={985} y={1500} w={430} h={630} c="#f3cf5e" roof="flat" roofC="#b8743c" brick lit={lit} cols={2} door />
        {/* poteau et fils */}
        <path d="M152 1420V560" stroke={INK} strokeWidth={30} /><path d="M152 1417V563" stroke="#8a6a50" strokeWidth={18} />
        <path d="M80 640H226" stroke={INK} strokeWidth={20} /><path d="M82 640H224" stroke="#8a6a50" strokeWidth={9} />
        {[0, 1, 2].map((i) => <path key={i} d={`M${90 + i * 62} 634Q600 ${730 + i * 22 + osc(f, 90, i * 0.2) * 7} 1300 ${520 + i * 26}`} fill="none" stroke={INK} strokeWidth={4} />)}
        {children}
      </Layer>
      {/* premier plan */}
      <Layer cam={cam} depth={1.6}>
        <path d={`M-300 236Q540 ${330 + osc(f, 80) * 5} 1400 220`} stroke={INK} strokeWidth={5} fill="none" />
        {[['#ffffff', -10], ['#4aa8d8', 150], ['#f28a9c', 860], ['#7cc46a', 1010]].map(([c, x], i) => {
          const w = osc(f, 44, i * 0.23) * 14;
          return <path key={i} d={`M${x} ${268}h110Q${+x + 118 + w * 0.5} 350 ${+x + 108 + w} 420Q${+x + 60 + w} ${432 + w * 0.4} ${+x + 2 + w} 416Q${+x + w * 0.5 - 6} 350 ${x} 268Z`} fill={c as string} stroke={INK} strokeWidth={L} strokeLinejoin="round" />;
        })}
        {[[-20, 1790, 1], [1090, 1800, -1]].map(([x, y, s], i) => (
          <g key={i} transform={`translate(${x} ${y}) scale(${s} 1)`} stroke={INK} strokeWidth={L} strokeLinejoin="round">
            {range(6).map((k) => <path key={k} transform={`rotate(${-34 + k * 24 + osc(f, 70, k * 0.12) * 3})`} d="M0 0Q-46 -130 0 -260Q46 -130 0 0Z" fill={k % 2 ? '#3f9a4c' : dark('#3f9a4c', 0.18)} />)}
            <path d="M-80 0H80L58 190H-58Z" fill="#c4683a" />
          </g>
        ))}
      </Layer>
      <rect x={-60} y={-60} width={1200} height={2040} fill={dawn ? '#5a2a80' : '#5a1f5c'} opacity={tint} pointerEvents="none" />
    </g>
  );
};
