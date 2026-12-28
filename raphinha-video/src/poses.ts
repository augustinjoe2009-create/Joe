import {clamp, lerp, mod, osc, smooth, Vec} from './lib';

/** Mensurations selon l'âge : 0 = enfant, 0.5 = adolescent, 1 = adulte. La tête reste la même. */
export const dims = (age: number) => ({
  thigh: lerp(64, 130, age),
  shin: lerp(64, 130, age),
  torso: lerp(112, 176, age),
  upper: lerp(54, 86, age),
  fore: lerp(50, 80, age),
  head: lerp(0.74, 0.84, age),
  sw: lerp(38, 56, age),
  ww: lerp(30, 40, age),
  k: lerp(0.74, 1, age),
});
export type Dims = ReturnType<typeof dims>;
export const legLen = (d: Dims) => d.thigh + d.shin;
export const ANKLE = 17;
export const standHip = (d: Dims) => legLen(d) * 0.985 + ANKLE * d.k;

/** pied : x = avant, y = hauteur au-dessus du sol, r = rotation (+ = pointe vers le bas) */
export type Foot = {x: number; y: number; r: number};
export type Arm = {a: number; b: number};
export type Pose = {
  hx: number; hy: number; lean: number; head: number;
  near: Foot; far: Foot; na: Arm; fa: Arm;
  /** cibles facultatives des mains (repère du personnage, y vers le haut = négatif) */
  nh?: Vec & {flip?: boolean}; fh?: Vec & {flip?: boolean};
};

const mixAny = (a: any, b: any, t: number): any => {
  if (typeof a === 'number' && typeof b === 'number') return lerp(a, b, t);
  if (a && b && typeof a === 'object') {
    const o: any = {};
    for (const k of Object.keys(a)) o[k] = k in b ? mixAny(a[k], b[k], t) : a[k];
    return o;
  }
  return t < 0.5 ? a : b;
};
export const mix = (a: Pose, b: Pose, t: number): Pose => mixAny(a, b, clamp(t));
export const poseKeys = (f: number, keys: [number, Pose][]): Pose => {
  if (f <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    if (f <= keys[i][0]) {
      const t = (f - keys[i - 1][0]) / (keys[i][0] - keys[i - 1][0]);
      return mix(keys[i - 1][1], keys[i][1], smooth(t));
    }
  }
  return keys[keys.length - 1][1];
};

export const idle = (f: number, d: Dims, o: Partial<Pose> = {}): Pose => {
  const br = osc(f, 64);
  return {
    hx: 0, hy: standHip(d) - 3 + br * 1.5, lean: 1 + br * 0.8, head: br * 1.2,
    near: {x: -14 * d.k, y: 0, r: 0}, far: {x: 22 * d.k, y: 0, r: 0},
    na: {a: -8 + br * 2, b: 16}, fa: {a: 12 - br * 2, b: 16},
    ...o,
  };
};

const runFoot = (p: number, L: number, amp: number): Foot => {
  const q = mod(p, 1);
  const s = L * 0.62 * amp;
  if (q < 0.38) {
    const t = q / 0.38;
    return {x: lerp(s * 0.8, -s, t), y: 0, r: lerp(-8, 28, t * t)};
  }
  const t = (q - 0.38) / 0.62;
  const e = smooth(t);
  return {
    x: lerp(-s, s * 0.8, e) - Math.sin(Math.PI * t) * s * 0.12,
    y: Math.pow(Math.sin(Math.PI * Math.pow(t, 0.72)), 1.2) * L * 0.44 * amp,
    r: lerp(30, -10, e) + Math.sin(Math.PI * clamp(t * 1.25)) * 48 * amp,
  };
};
/** cycle de course ; phase en foulées, amp 0.35 = marche, 1 = sprint */
export const run = (phase: number, d: Dims, amp = 1): Pose => {
  const L = legLen(d);
  const s = Math.sin(phase * Math.PI * 2 + 0.6);
  return {
    hx: 0,
    hy: standHip(d) - L * 0.09 * amp + Math.sin(phase * Math.PI * 4 + 0.9) * L * 0.045 * amp,
    lean: 15 * amp, head: -9 * amp + Math.sin(phase * Math.PI * 4) * 2,
    near: runFoot(phase, L, amp), far: runFoot(phase + 0.5, L, amp),
    na: {a: -s * 58 * amp - 6, b: lerp(18, 88, amp) + s * 10},
    fa: {a: s * 58 * amp - 2, b: lerp(18, 88, amp) - s * 10},
  };
};

/** frappe avec la jambe proche (= gauche quand il est tourné vers la gauche) ; t = images depuis l'impact */
export const kick = (t: number, d: Dims): Pose => {
  const L = legLen(d);
  const sh = standHip(d);
  const plant: Foot = {x: 8, y: 0, r: 0};
  return poseKeys(t, [
    [-15, {hx: -46, hy: sh - L * 0.08, lean: 14, head: -4, near: {x: -20, y: 0, r: 10}, far: {x: 34, y: L * 0.16, r: -14}, na: {a: 40, b: 70}, fa: {a: -40, b: 60}}],
    [-7, {hx: -22, hy: sh - L * 0.09, lean: -4, head: 8, near: {x: -L * 0.66, y: L * 0.46, r: 66}, far: plant, na: {a: -62, b: 24}, fa: {a: 78, b: 22}}],
    [0, {hx: 0, hy: sh - L * 0.06, lean: 8, head: 8, near: {x: L * 0.36, y: 8, r: 24}, far: plant, na: {a: -34, b: 30}, fa: {a: 44, b: 34}}],
    [8, {hx: 12, hy: sh, lean: -14, head: 10, near: {x: L * 0.86, y: L * 0.72, r: -48}, far: {x: 8, y: 0, r: 0}, na: {a: -78, b: 20}, fa: {a: 66, b: 30}}],
    [22, {hx: 26, hy: sh - L * 0.03, lean: 2, head: 0, near: {x: 70 * d.k, y: 0, r: 0}, far: {x: 0, y: 0, r: 8}, na: {a: -24, b: 30}, fa: {a: 24, b: 34}}],
  ]);
};
export const kickBallX = (d: Dims) => legLen(d) * 0.36 + 62 * d.k;

/** jonglage du pied proche : pose + ballon dans le repère du personnage */
export const juggle = (f: number, d: Dims, r: number, period = 27, height = 230) => {
  const c = f / period;
  const t = mod(c, 1);
  const n = Math.floor(c);
  const L = legLen(d);
  const up = Math.pow(Math.abs(Math.cos(Math.PI * t)), 5);
  const base = idle(f, d);
  const h = height * (0.85 + 0.3 * Math.abs(Math.sin(n * 2.1)));
  const lift = L * 0.3;
  const fx = L * 0.42;
  const pose: Pose = {
    ...base,
    hy: standHip(d) - 7 - up * 3,
    lean: -3 + up * 5, head: 12 - Math.sin(Math.PI * t) * 20,
    near: {x: lerp(0, fx, up), y: lift * up, r: lerp(0, -14, up)},
    far: {x: -6 * d.k, y: 0, r: 0},
    na: {a: -38 - up * 26, b: 42}, fa: {a: 46 + up * 20, b: 40},
  };
  const by = -(lift + ANKLE * d.k + r + 4) - 4 * h * t * (1 - t);
  return {pose, ball: {x: fx + 26 * d.k, y: by, r, rot: f * 7}};
};
