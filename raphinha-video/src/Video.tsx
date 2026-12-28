import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Ball} from './components/Ball';
import {Frame} from './components/Decor';
import {BallState, clamp, lerp} from './lib';
import {S01} from './scenes/S01Restinga';
import {S02} from './scenes/S02Chambre';
import {S03} from './scenes/S03Pluie';
import {S04} from './scenes/S04Bresil';
import {S05} from './scenes/S05Depart';
import {S06} from './scenes/S06Europe';
import {S07} from './scenes/S07Angleterre';
import {S08} from './scenes/S08Barcelone';
import {S09} from './scenes/S09Trophee';
import {S10} from './scenes/S10Retour';
import {SceneDef} from './scenes/types';

/** durée en secondes de chaque scène : 60 s = 1800 images */
export const SCENES: {id: string; def: SceneDef; sec: number}[] = [
  {id: 'S01-Restinga', def: S01, sec: 6}, {id: 'S02-Chambre', def: S02, sec: 6}, {id: 'S03-Pluie', def: S03, sec: 6},
  {id: 'S04-Bresil', def: S04, sec: 6}, {id: 'S05-Depart', def: S05, sec: 6}, {id: 'S06-Europe', def: S06, sec: 7},
  {id: 'S07-Angleterre', def: S07, sec: 6}, {id: 'S08-Barcelone', def: S08, sec: 7}, {id: 'S09-Trophee', def: S09, sec: 5},
  {id: 'S10-Retour', def: S10, sec: 5},
];
export const TIMELINE = SCENES.reduce<{id: string; def: SceneDef; from: number; dur: number}[]>((a, s) => {
  const last = a[a.length - 1];
  return [...a, {id: s.id, def: s.def, from: last ? last.from + last.dur : 0, dur: s.sec * 30}];
}, []);
export const TOTAL = TIMELINE.reduce((n, s) => n + s.dur, 0);

const TR = 9; // demi-durée d'une transition
const BIG = 1240; // rayon qui couvre tout l'écran
const ease = (t: number) => t * t * t;
const toBig = (b: BallState, t: number): BallState => {
  const k = ease(clamp(t));
  return {x: lerp(b.x, 540, Math.min(1, t * 1.1)), y: lerp(b.y, 960, Math.min(1, t * 1.1)), r: b.r * Math.pow(BIG / b.r, Math.max(k, t * 0.75 * t)), rot: b.rot + t * 50};
};

export const Video: React.FC = () => {
  const g = useCurrentFrame();
  const i = Math.max(0, TIMELINE.findIndex((s) => g < s.from + s.dur));
  const cur = TIMELINE[i];
  const f = g - cur.from;
  const next = TIMELINE[i + 1];
  const leaving = next && f >= cur.dur - TR;
  const entering = i > 0 && f < TR;
  let ball: BallState | null = null;
  // le ballon grossit jusqu'à remplir l'écran, puis redevient celui de la scène suivante
  if (leaving) ball = toBig(cur.def.ball(f), (f - (cur.dur - TR)) / TR);
  if (entering) ball = toBig(cur.def.ball(f), 1 - f / TR);
  const {View} = cur.def;
  return (
    <AbsoluteFill style={{backgroundColor: '#000'}}>
      <View f={f} hideBall={ball !== null} />
      {ball && <Frame bg="transparent"><Ball {...ball} /></Frame>}
    </AbsoluteFill>
  );
};
