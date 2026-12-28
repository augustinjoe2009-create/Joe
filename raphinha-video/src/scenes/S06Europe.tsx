import React from 'react';
import {Ball} from '../components/Ball';
import {Cloud, Frame, Hills, House, L, Pitch, Sky, Sun, Tree, Tufts} from '../components/Decor';
import {Outfit} from '../components/Person';
import {Raphinha} from '../components/Raphinha';
import {KITS} from '../kits';
import {dark, INK, kl, mod, osc, range} from '../lib';
import {dims, legLen, run} from '../poses';
import {SceneDef} from './types';

const D = dims(0.95), S = 1.52, X = 500, Y = 1600, R = 28, V = 36;
const PH = (f: number) => (f * V) / (2.94 * 0.95 * legLen(D) * S);
const screen = (f: number) => {
  const lead = 118 + Math.abs(osc(PH(f), 1, 0.1)) * 62;
  return {x: X + lead * S, y: Y - R * S - Math.abs(osc(PH(f), 1, 0.1)) * 26, r: R * S, rot: ((f * V) / (R * S)) * 57};
};

type Place = 'castle' | 'lisbon' | 'france';
const Backdrop: React.FC<{f: number; place: Place}> = ({f, place}) => {
  const s = f * V;
  const t = (i: number, w: number, d: number, n: number, pad = 420) => mod(i * w - s * d, w * n) - pad;
  if (place === 'castle')
    return (
      <g>
        <Sky id="s6a" stops={['#2f9ae0', '#8fd6f6', '#fff0cc']} /><Sun x={840} y={330} r={84} f={f} />
        {range(4).map((i) => <Cloud key={i} x={t(i, 480, 0.06, 4)} y={270 + (i % 3) * 120} s={1} />)}
        <g transform={`translate(${-mod(s * 0.1, 660)} 0)`}><Hills y={960} c="#7fae6a" amp={80} x1={2400} /></g>
        <g transform={`translate(${560 - s * 0.1} 890)`} stroke={INK} strokeWidth={L} strokeLinejoin="round">
          {[[-230, 190, 260], [60, 170, 260]].map(([x, w, h], i) => <rect key={i} x={x} y={-h + 60} width={w} height={h} fill="#cdb998" />)}
          <path d="M-90 60V-380H-90V-420H-60V-390H-35V-420H-5V-390H20V-420H50V-390H75V-420H100V60Z" fill="#e0cfae" />
          {[-230, -170, -110, 110, 170, 208].map((x, i) => <rect key={i} x={x} y={-236} width={34} height={36} fill="#cdb998" />)}
          <path d="M-20-280V-230M30-280V-230M0 60V-40Q5-80 34-40V60" strokeWidth={14} /><path d="M-90 60V-380H-60V60Z" fill={INK} opacity={0.14} stroke="none" />
        </g>
        {range(7).map((i) => <House key={i} x={t(i, 250, 0.32, 7)} y={1200} w={210} h={200 + (i % 3) * 50} c={['#fffaf0', '#ffe9c4', '#fffaf0', '#f4d9c0'][i % 4]} roof="tile" roofC="#cf5f34" cols={2} rows={2} door />)}
        {range(5).map((i) => <Tree key={i} x={t(i, 520, 0.55, 5)} y={1260} s={0.85} f={f} c="#5a8a3c" />)}
        <Pitch y={1250} c="#58b44e" scroll={s} line={1330} />
      </g>
    );
  if (place === 'lisbon')
    return (
      <g>
        <Sky id="s6b" stops={['#ff9a6a', '#ffc98a', '#fff0c4']} /><Sun x={260} y={420} r={96} c="#ffb84a" f={f} />
        {range(4).map((i) => <Cloud key={i} x={t(i, 480, 0.06, 4)} y={260 + (i % 3) * 100} s={1} c="#fff0e0" />)}
        <rect x={-60} y={890} width={1200} height={400} fill="#4aa8c8" stroke={INK} strokeWidth={L} />
        <g transform={`translate(${900 - mod(s * 0.12, 2000)} 0)`} fill="none" strokeLinejoin="round">
          <path d="M-1400 860H2400" stroke={INK} strokeWidth={30} /><path d="M-1400 860H2400" stroke="#d8402c" strokeWidth={18} />
          {[-900, -200, 500, 1200].map((x) => <g key={x}><path d={`M${x} 960V520`} stroke={INK} strokeWidth={46} /><path d={`M${x} 958V524`} stroke="#d8402c" strokeWidth={32} /><path d={`M${x} 530Q${x + 350} 1130 ${x + 700} 530`} stroke={INK} strokeWidth={14} />{range(9).map((k) => { const u = (k + 1) / 10; return <path key={k} d={`M${x + 700 * u} ${530 + 1200 * u * (1 - u)}V850`} stroke={INK} strokeWidth={5} />; })}</g>)}
        </g>
        {range(8).map((i) => <House key={i} x={t(i, 215, 0.34, 8)} y={1210} w={208} h={250 + ((i * 3) % 4) * 45} c={['#4a8fd0', '#ffd45e', '#f28a9c', '#5cc0a8'][i % 4]} roof="tile" roofC="#d8663a" cols={2} rows={2} door tiles={i % 2 === 0} />)}
        <g transform={`translate(${kl(f, [60, 150], [1500, -500])} 1236)`} stroke={INK} strokeWidth={L} strokeLinejoin="round"><path d="M110-240L170-330" /><rect x={-20} y={-236} width={330} height={30} rx={12} fill="#fff" /><rect x={0} y={-210} width={290} height={176} rx={20} fill="#ffcf2e" /><path d="M0-90H290V-50Q290-34 270-34H20Q0-34 0-50Z" fill="#fff" />{range(4).map((i) => <rect key={i} x={20 + i * 65} y={-190} width={52} height={74} rx={6} fill="#6ab8e0" />)}<circle cx={70} cy={-22} r={24} fill="#3a3a4a" /><circle cx={220} cy={-22} r={24} fill="#3a3a4a" /></g>
        <Pitch y={1250} c="#4fae5c" scroll={s} line={1330} />
      </g>
    );
  return (
    <g>
      <Sky id="s6c" stops={['#5a8ad0', '#a8c8ec', '#ffe4c8']} /><Sun x={820} y={300} r={72} c="#fff0b8" f={f} />
      {range(5).map((i) => <Cloud key={i} x={t(i, 420, 0.06, 5)} y={230 + (i % 3) * 130} s={1.2} c="#f2f4fa" />)}
      <g transform={`translate(${-mod(s * 0.08, 660)} 0)`}><Hills y={990} c="#8a9ac0" amp={40} x1={2400} /></g>
      <g transform={`translate(${1280 - s * 0.1} 1060)`} stroke={INK} strokeWidth={L} strokeLinejoin="round">
        {[0, 210].map((x) => <g key={x}><rect x={x} y={-420} width={110} height={460} fill="#d8cfc0" /><path d={`M${x - 10}-420L${x + 55}-600L${x + 120}-420Z`} fill="#5a6888" /><path d={`M${x + 40}-300V-360Q${x + 55}-390 ${x + 70}-360V-300Z`} fill="#4a5674" /></g>)}
        <rect x={110} y={-300} width={100} height={340} fill="#cbc1b0" /><circle cx={160} cy={-210} r={34} fill="#6ab0dc" />
      </g>
      {range(7).map((i) => <House key={i} x={t(i, 250, 0.34, 7)} y={1210} w={206} h={280 + ((i * 2) % 3) * 40} c={['#fff2dc', '#f2b8a0', '#ffe08a', '#c8dcc0'][i % 4]} roof="steep" roofC="#56607c" cols={2} rows={2} timber />)}
      {range(5).map((i) => <Tree key={i} x={t(i, 520, 0.56, 5)} y={1262} s={0.9} f={f} c={['#e08a34', '#d8602e', '#e8b03c'][i % 3]} />)}
      <Pitch y={1250} c="#5fae4a" scroll={s} line={1330} />
      {range(14).map((i) => <ellipse key={i} cx={mod(i * 97 - s * 0.7 - f * 3, 1300) - 100} cy={mod(i * 173 + f * 6, 1250) + 200} rx={13} ry={7} fill={i % 2 ? '#e08a34' : '#d8402c'} stroke={INK} strokeWidth={3} transform={`rotate(${f * 6 + i * 50} ${mod(i * 97 - s * 0.7 - f * 3, 1300) - 100} ${mod(i * 173 + f * 6, 1250) + 200})`} />)}
    </g>
  );
};

const LEGS: {place: Place; kit: Outfit}[] = [
  {place: 'castle', kit: KITS.white}, {place: 'lisbon', kit: KITS.green}, {place: 'france', kit: KITS.red},
];
/** bord du changement de décor : balaie l'écran de droite à gauche */
const edge = (f: number, i: number) => (i === 0 ? -400 : kl(f, [[0, 62, 132][i], [0, 80, 150][i]], [1330, -260]));

const View: SceneDef['View'] = ({f, hideBall}) => {
  const pose = run(PH(f), D, 0.95);
  const slant = 130;
  return (
    <Frame>
      {LEGS.map(({place, kit}, i) => {
        const e = edge(f, i);
        const next = i < 2 ? edge(f, i + 1) : 9999;
        if (e > 1250 || next < -240) return null;
        return (
          <g key={place}>
            <clipPath id={`leg${i}`}><path d={`M${e + slant} -60H1400V2000H${e - slant}Z`} /></clipPath>
            <g clipPath={`url(#leg${i})`}>
              <Backdrop f={f} place={place} />
              <Tufts y={1420} scroll={f * V} f={f} n={6} s={0.9} />
              <Raphinha f={f} x={X} y={Y} scale={S} age={0.95} outfit={kit} pose={pose} wind={1.9} expr={{mouth: 'grin', brow: 0.3}} />
            </g>
            {i > 0 && e > -250 && <g><path d={`M${e + slant} -60L${e - slant} 2000`} stroke={INK} strokeWidth={34} /><path d={`M${e + slant} -60L${e - slant} 2000`} stroke="#fff" strokeWidth={20} /></g>}
          </g>
        );
      })}
      {!hideBall && <Ball {...screen(f)} />}
      {range(5).map((i) => { const x = mod(i * 330 - f * V * 1.5, 1650) - 300; return <path key={i} d={`M${x} ${500 + i * 190}h${120 + i * 20}`} stroke="#fff" strokeWidth={9} strokeLinecap="round" opacity={0.5} />; })}
      <Tufts y={1870} scroll={f * V * 1.7} f={f} n={6} s={2.2} c={dark('#3f9a40', 0.12)} />
    </Frame>
  );
};
export const S06: SceneDef = {View, ball: screen};
