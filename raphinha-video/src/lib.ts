import {interpolate, Easing, random} from 'remotion';

export const W = 1080;
export const H = 1920;
export const FPS = 30;
export const INK = '#1d1726';

export type Vec = {x: number; y: number};
export type BallState = {x: number; y: number; r: number; rot: number};

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const smooth = (t: number) => {
  const c = clamp(t);
  return c * c * (3 - 2 * c);
};
/** progression 0→1 adoucie entre deux images */
export const prog = (f: number, a: number, b: number) => smooth((f - a) / (b - a));
/** images-clés adoucies */
export const kf = (f: number, frames: number[], values: number[], easing = Easing.inOut(Easing.quad)) =>
  interpolate(f, frames, values, {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing});
/** images-clés linéaires */
export const kl = (f: number, frames: number[], values: number[]) =>
  interpolate(f, frames, values, {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
export const osc = (f: number, period: number, phase = 0) => Math.sin(((f / period) + phase) * Math.PI * 2);
export const rnd = (seed: string | number) => random(seed);
export const mod = (a: number, n: number) => ((a % n) + n) % n;
export const range = (n: number) => Array.from({length: n}, (_, i) => i);

const hex = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
export const mixColor = (a: string, b: string, t: number) => {
  const [p, q] = [hex(a), hex(b)];
  return '#' + p.map((v, i) => Math.round(lerp(v, q[i], clamp(t))).toString(16).padStart(2, '0')).join('');
};
export const dark = (c: string, t = 0.2) => mixColor(c, INK, t);
export const light = (c: string, t = 0.25) => mixColor(c, '#ffffff', t);

/** Caméra : x,y = décalage du monde, z = zoom autour du centre de l'écran */
export type Cam = {x: number; y: number; z: number};
export const camTransform = (c: Cam, depth = 1) => {
  const z = lerp(1, c.z, depth);
  return `translate(${W / 2} ${H / 2}) scale(${z}) translate(${-W / 2 - c.x * depth} ${-H / 2 - c.y * depth})`;
};
export const toScreen = (c: Cam, p: Vec): Vec => ({
  x: W / 2 + c.z * (p.x - W / 2 - c.x),
  y: H / 2 + c.z * (p.y - H / 2 - c.y),
});
export const ballToScreen = (c: Cam, b: BallState): BallState => ({...toScreen(c, b), r: b.r * c.z, rot: b.rot});
