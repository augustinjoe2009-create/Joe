import React from 'react';
import {Ball} from '../components/Ball';
import {Frame} from '../components/Decor';
import {Raphinha} from '../components/Raphinha';
import {KITS} from '../kits';
import {ballToScreen, Cam, kf} from '../lib';
import {dims, juggle} from '../poses';
import {Alley} from './Alley';
import {SceneDef} from './types';

const D = dims(0), S = 1.95, X = 590, Y = 1600, R = 27;
const cam = (f: number): Cam => ({x: kf(f, [0, 175], [-46, 26]), y: kf(f, [0, 175], [-30, 10]), z: kf(f, [0, 175], [1, 1.12])});
const state = (f: number) => {
  const j = juggle(f, D, R, 27, 165);
  // dernière frappe : le ballon s'envole
  if (f > 162) j.ball.y = -(61 + R + 4) - (f - 162) * 15;
  return j;
};
const world = (f: number) => {
  const b = state(f).ball;
  return {x: X - b.x * S, y: Y + b.y * S, r: R * S, rot: -b.rot};
};
const View: SceneDef['View'] = ({f, hideBall}) => {
  const {pose} = state(f);
  const high = f > 164;
  return (
    <Frame>
      <Alley f={f} cam={cam(f)} tod="dawn">
        <Raphinha f={f} x={X} y={Y} scale={S} face={-1} age={0} outfit={KITS.kid} pose={high ? {...pose, head: -14} : pose}
          expr={{mouth: high ? 'grin' : 'smile', gx: 0.9, gy: high ? -1 : -Math.sin((Math.PI * (f % 27)) / 27) + 0.6, brow: 0.5}} />
        {!hideBall && <Ball {...world(f)} />}
      </Alley>
    </Frame>
  );
};
export const S01: SceneDef = {View, ball: (f) => ballToScreen(cam(f), world(f))};
