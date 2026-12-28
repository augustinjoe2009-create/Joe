import React from 'react';
import {useCurrentFrame} from 'remotion';
import {Raphinha} from './components/Raphinha';
import {Ball} from './components/Ball';
import {dims, idle, juggle, kick, run} from './poses';
import {KITS} from './kits';
import {range} from './lib';

/** Planche de contrôle du personnage (hors film) */
export const Sheet: React.FC = () => {
  const f = useCurrentFrame();
  const c = dims(0), a = dims(1), t = dims(0.5);
  const j = juggle(f, c, 24);
  return (
    <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{background: '#8fd0e8'}}>
      <g transform="translate(200 600)"><Raphinha f={f} age={0} pose={j.pose} outfit={KITS.kid} /><Ball {...j.ball} /></g>
      <Raphinha f={f} x={520} y={600} age={0.5} pose={idle(f, t)} outfit={KITS.teen} expr={{mouth: 'sad', brow: -0.5}} />
      <Raphinha f={f} x={850} y={600} pose={idle(f, a)} outfit={KITS.barca} expr={{mouth: 'grin'}} />
      {range(4).map((i) => <Raphinha key={i} f={f} x={150 + i * 260} y={1200} pose={run(f / 20 + i / 6, a)} outfit={[KITS.white, KITS.green, KITS.red, KITS.brazil][i]} />)}
      {[-15, -7, 0, 8].map((k, i) => <Raphinha key={i} f={f} face={-1} x={930 - i * 250} y={1800} pose={kick(k, a)} outfit={KITS.barca} expr={{mouth: 'neutral'}} />)}
    </svg>
  );
};
