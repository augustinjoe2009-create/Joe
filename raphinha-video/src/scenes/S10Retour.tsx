import React from 'react';
import {Ball} from '../components/Ball';
import {Frame} from '../components/Decor';
import {Person} from '../components/Person';
import {Raphinha} from '../components/Raphinha';
import {KITS} from '../kits';
import {ballToScreen, Cam, clamp, kf, kl, lerp, prog} from '../lib';
import {FITS, LOOKS} from '../looks';
import {dims, idle, juggle, mix, Pose} from '../poses';
import {Alley} from './Alley';
import {SceneDef} from './types';

const A = dims(1), K = dims(0), SA = 1.5, SK = 1.75, XA = 745, XK = 318, Y = 1600, R = 30;
const GIVE = [30, 48], PLAY = 72;
const cam = (f: number): Cam => ({x: kf(f, [0, 60, 150], [20, 0, -10]), y: kf(f, [0, 60, 150], [90, 40, -20]), z: kf(f, [0, 60, 150], [1.2, 1.12, 1])});
const adultB = {x: XA - 176 * SA, y: Y - 236 * SA};
const kidB = {x: XK + 74 * SK, y: Y - 188 * SK};
const jug = (f: number) => juggle(f - PLAY, K, R, 27, 125);
const world = (f: number) => {
  const r = R * 1.65;
  if (f < PLAY) { const t = prog(f, GIVE[0], GIVE[1]); return {x: lerp(adultB.x, kidB.x, t), y: lerp(adultB.y, kidB.y, t) - Math.sin(t * Math.PI) * 16, r, rot: t * -40}; }
  const b = jug(f).ball, t = clamp((f - PLAY) / 1);
  // l'enfant lâche le ballon puis commence à jongler
  return {x: lerp(kidB.x, XK + b.x * SK, t), y: Y + b.y * SK, r, rot: -40 + (f - PLAY) * 7};
};
const drop = (f: number) => prog(f, PLAY - 12, PLAY);

const View: SceneDef['View'] = ({f, hideBall}) => {
  const rise = prog(f, 54, 78);
  const b = world(f);
  const lb = {x: (XA - b.x) / SA, y: (b.y - Y) / SA};
  const crouch: Pose = {...idle(f, A), hx: -34, hy: 150, lean: 20, head: -8, near: {x: 44, y: 0, r: 0}, far: {x: -96, y: 22, r: 48}, na: {a: 50, b: 30}, fa: {a: 58, b: 34}};
  const stand: Pose = {...idle(f, A), na: {a: -34, b: 78}, fa: {a: 6, b: 26}, head: 10};
  let ap = mix(crouch, stand, rise);
  if (f < GIVE[1] + 1) ap = {...ap, nh: {x: lb.x - 14, y: lb.y + 26}, fh: {x: lb.x + 8, y: lb.y + 34}};
  const kb = {x: (b.x - XK) / SK, y: (b.y - Y) / SK};
  const reach = prog(f, 12, GIVE[1]);
  let kp: Pose = {...idle(f, K), lean: 4, head: -6};
  if (f < PLAY - 8) kp = {...kp, nh: {x: lerp(30, kb.x - 12, reach), y: lerp(-130, kb.y + 24, reach)}, fh: {x: lerp(46, kb.x + 12, reach), y: lerp(-130, kb.y + 28, reach)}};
  else kp = mix({...kp, na: {a: 54, b: 40}, fa: {a: 60, b: 40}}, jug(Math.max(f, PLAY)).pose, drop(f));
  const fade = kl(f, [118, 146], [0, 1]);
  return (
    <Frame>
      <Alley f={f} cam={cam(f)} tod="dusk">
        <Raphinha f={f} x={XA} y={Y} scale={SA} face={-1} outfit={KITS.casual} pose={ap} expr={{mouth: f > PLAY + 6 ? 'grin' : 'smile', gx: 0.7, gy: 0.6, brow: 0.5}} />
        <Person f={f} seed={50} x={XK} y={Y} scale={SK} age={0} look={LOOKS.kid2} outfit={FITS.kid2} pose={kp} expr={{mouth: f > 26 ? 'grin' : 'smile', gx: 0.7, gy: f < PLAY ? (f < GIVE[1] ? -0.2 : 0.5) : 0.4 - Math.sin((Math.PI * ((f - PLAY) % 27)) / 27) * 0.9, brow: 0.9}} />
        {!hideBall && <Ball {...b} />}
      </Alley>
      <rect x={-60} y={-60} width={1200} height={2040} fill="#000" opacity={fade} />
    </Frame>
  );
};
export const S10: SceneDef = {View, ball: (f) => ballToScreen(cam(f), world(f))};
