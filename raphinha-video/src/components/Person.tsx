import React, {useId} from 'react';
import {clamp, dark, INK, osc, Vec} from '../lib';
import {ANKLE, dims, Foot, Pose} from '../poses';
import {Expr, Head, Look} from './Head';

export type Outfit = {
  shirt: string; sleeve?: string; trim?: string;
  pattern?: {type: 'stripes' | 'hoops' | 'half'; color: string};
  shorts: string; pants?: boolean; dress?: string; longSleeves?: boolean;
  socks?: string; shoes?: string; armband?: string; hood?: boolean; gloves?: string;
};
export type PersonProps = {
  pose: Pose; look: Look; outfit: Outfit; age?: number; f: number;
  x?: number; y?: number; scale?: number; face?: 1 | -1; rot?: number;
  expr?: Expr; seed?: number; wind?: number; wet?: boolean; back?: boolean; shadow?: number;
  /** objet tenu, dessiné entre le torse et le bras proche */
  front?: React.ReactNode; behind?: React.ReactNode; over?: React.ReactNode;
};

const LINE = 9;
/** capsule effilée entre deux articulations */
const cap = (a: Vec, ra: number, b: Vec, rb: number) => {
  const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1;
  const nx = -dy / d, ny = dx / d;
  return `M${a.x + nx * ra} ${a.y + ny * ra}A${ra} ${ra} 0 0 1 ${a.x - nx * ra} ${a.y - ny * ra}L${b.x - nx * rb} ${b.y - ny * rb}A${rb} ${rb} 0 0 1 ${b.x + nx * rb} ${b.y + ny * rb}Z`;
};
const at = (a: Vec, b: Vec, t: number): Vec => ({x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t});
const ik = (a: Vec, b: Vec, l1: number, l2: number, side: number): [Vec, Vec] => {
  const dx = b.x - a.x, dy = b.y - a.y;
  const raw = Math.hypot(dx, dy) || 1;
  const d = clamp(raw, Math.abs(l1 - l2) + 4, l1 + l2 - 0.5);
  const ux = dx / raw, uy = dy / raw;
  const p = (l1 * l1 - l2 * l2 + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(0, l1 * l1 - p * p)) * side;
  return [{x: a.x + ux * p + uy * h, y: a.y + uy * p - ux * h}, {x: a.x + ux * d, y: a.y + uy * d}];
};

type Part = {d: string; c: string};
/** un membre = un contour unique puis les aplats de couleur, puis une ombre simple */
const Parts: React.FC<{parts: Part[]; shade?: string[]}> = ({parts, shade}) => (
  <g>
    {parts.map((p, i) => <path key={i} d={p.d} fill={INK} stroke={INK} strokeWidth={LINE} strokeLinejoin="round" />)}
    {parts.map((p, i) => <path key={i} d={p.d} fill={p.c} />)}
    {shade && <path d={shade.join('')} fill={INK} opacity={0.16} />}
  </g>
);

export const Person: React.FC<PersonProps> = ({
  pose, look, outfit: o, age = 1, f, x = 0, y = 0, scale = 1, face = 1, rot = 0,
  expr, seed = 0, wind = 1, wet, back, shadow = 1, front, behind, over,
}) => {
  const id = 'p' + useId().replace(/\W/g, '');
  const d = dims(age);
  const k = d.k;
  const rad = (pose.lean * Math.PI) / 180;
  const T = d.torso;
  const local = (px: number, py: number): Vec => ({
    x: pose.hx + px * Math.cos(rad) - py * Math.sin(rad),
    y: -pose.hy + px * Math.sin(rad) + py * Math.cos(rad),
  });
  const w = (i: number) => osc(f, 17, i * 0.21 + seed * 0.3) * 4.5 * wind;

  const leg = (foot: Foot, far: boolean) => {
    const hip = local((far ? 13 : -11) * k, 2);
    const ankle = {x: foot.x + pose.hx * 0, y: -foot.y - ANKLE * k};
    const [knee, ank] = ik(hip, ankle, d.thigh, d.shin, 1);
    const tone = (c: string) => (far ? dark(c, 0.2) : c);
    const skin = tone(look.skin), sock = o.socks && tone(o.socks), sho = tone(o.shorts);
    const rH = 30 * k, rK = 20 * k, rA = 13 * k;
    const parts: Part[] = [];
    if (o.pants) {
      parts.push({d: cap(hip, rH, knee, rK * 1.18), c: sho}, {d: cap(knee, rK * 1.18, at(knee, ank, 0.94), rA * 1.55), c: sho});
    } else {
      parts.push({d: cap(hip, rH, knee, rK), c: skin}, {d: cap(knee, rK, at(knee, ank, 0.4), rK * 0.98), c: skin}, {d: cap(at(knee, ank, 0.4), rK * 0.98, ank, rA), c: skin});
      if (sock) parts.push({d: cap(at(knee, ank, 0.28), rK * 1.04, at(knee, ank, 0.5), rK), c: sock}, {d: cap(at(knee, ank, 0.5), rK, ank, rA * 1.08), c: sock});
    }
    const boot = `M-17-12L-20 10Q-20 17-11 17L40 17Q50 16 46 4Q40-5 20-8L14-16Z`;
    const shoe = o.shoes ? tone(o.shoes) : skin;
    const off = (a: Vec, r: number): Vec => ({x: a.x - r * 0.4, y: a.y});
    return (
      <g>
        <Parts parts={parts} shade={[cap(off(hip, rH), rH * 0.5, off(knee, rK), rK * 0.5), cap(off(knee, rK), rK * 0.5, off(ank, rA), rA * 0.5)]} />
        <g transform={`translate(${ank.x} ${ank.y}) rotate(${foot.r}) scale(${k * 1.12})`}>
          <path d={boot} fill={shoe} stroke={INK} strokeWidth={LINE * 0.8} strokeLinejoin="round" />
          <path d="M-18 9L44 9" stroke={o.shoes ? '#fff' : dark(look.skin, 0.25)} strokeWidth={4} opacity={0.7} />
        </g>
        {!o.pants && !o.dress && (() => {
          const e = at(hip, knee, 0.62);
          const e2 = {x: e.x + w(far ? 3 : 1) * 0.7, y: e.y};
          return <Parts parts={[{d: cap(hip, rH * 1.08, e2, rK * 1.55), c: sho}]} shade={[cap(off(hip, rH), rH * 0.5, off(e2, rK * 1.4), rK * 0.6)]} />;
        })()}
      </g>
    );
  };

  const arm = (a: {a: number; b: number}, hand: Pose['nh'], far: boolean) => {
    const S = local((far ? d.sw * 0.66 : -d.sw * 0.5), -T + 28 * k);
    let E: Vec, Hn: Vec;
    if (hand) [E, Hn] = ik(S, hand, d.upper, d.fore, hand.flip ? 1 : -1);
    else {
      const A = (a.a * Math.PI) / 180, B = ((a.a + a.b) * Math.PI) / 180;
      E = {x: S.x + Math.sin(A) * d.upper, y: S.y + Math.cos(A) * d.upper};
      Hn = {x: E.x + Math.sin(B) * d.fore, y: E.y + Math.cos(B) * d.fore};
    }
    const tone = (c: string) => (far ? dark(c, 0.2) : c);
    const skin = tone(look.skin), sl = tone(o.sleeve ?? o.shirt);
    const r1 = 18 * k, r2 = 14.5 * k, r3 = 11.5 * k;
    const palm = {x: Hn.x + (Hn.x - E.x) * 0.08, y: Hn.y + (Hn.y - E.y) * 0.08};
    const parts: Part[] = [
      {d: cap(S, r1, E, r2), c: skin}, {d: cap(E, r2, Hn, r3), c: skin},
      {d: cap(Hn, 15 * k, palm, 16 * k), c: o.gloves ?? skin},
    ];
    const cut = at(S, E, 0.62);
    if (o.longSleeves) parts.push({d: cap(S, r1 * 1.18, E, r2 * 1.25), c: sl}, {d: cap(E, r2 * 1.25, at(E, Hn, 0.86), r3 * 1.4), c: sl});
    else parts.push({d: cap(S, r1 * 1.2, {x: cut.x + w(4) * 0.4, y: cut.y}, r1 * 1.36), c: sl});
    const p0 = at(S, E, 0.36), p1 = at(S, E, 0.56);
    return (
      <g>
        <Parts parts={parts} shade={[cap({x: S.x - 7 * k, y: S.y + 2}, r1 * 0.5, {x: E.x - 5 * k, y: E.y + 3}, r2 * 0.5)]} />
        {o.armband && !far && <Parts parts={[{d: cap(p0, r1 * 1.36, p1, r1 * 1.4), c: o.armband}]} />}
      </g>
    );
  };

  const sw = d.sw, ww = d.ww, hem = 20 * k;
  const torso = `M${-sw} ${-T + 30 * k}Q${-sw * 0.92} ${-T + 4} ${-15 * k} ${-T - 4}L${23 * k} ${-T - 4}Q${sw * 0.94} ${-T + 3} ${sw * 0.95} ${-T + 32 * k}C${sw * 1.02} ${-T * 0.5} ${ww * 1.05} ${-T * 0.35} ${ww + 5 + w(0)} ${hem + w(1) * 0.6}Q${ww * 0.4} ${hem + 9 + w(2)} 0 ${hem + 2}Q${-ww * 0.5} ${hem + 10 + w(3)} ${-ww - 5 + w(0)} ${hem + w(2) * 0.6}C${-ww * 1.05} ${-T * 0.35} ${-sw * 0.98} ${-T * 0.5} ${-sw} ${-T + 30 * k}Z`;
  const neck = local(5 * k, -T + 4 * k);
  const maxLift = Math.min(pose.near.y, pose.far.y);

  return (
    <g transform={`translate(${x} ${y}) scale(${scale * face} ${scale})`}>
      {shadow > 0 && <ellipse cx={pose.hx * 0.5 + 6} cy={3} rx={92 * k * (1 - clamp(maxLift / 400) * 0.5)} ry={15 * k} fill="#120c22" opacity={0.28 * shadow} />}
      <g transform={rot ? `rotate(${rot} ${pose.hx} ${-pose.hy})` : undefined}>
        {behind}
        {arm(pose.fa, pose.fh, true)}
        {leg(pose.far, true)}
        {leg(pose.near, false)}
        {o.dress && (() => {
          if (pose.hy < d.thigh * 1.6) {
            // assise : la robe couvre les cuisses
            const hip = local(-6 * k, 2);
            const [knee] = ik(hip, {x: pose.near.x, y: -pose.near.y - ANKLE * k}, d.thigh, d.shin, 1);
            const low = {x: knee.x + 6, y: knee.y + 46 + w(2) * 0.5};
            return <Parts parts={[{d: cap(hip, 38 * k, knee, 34 * k), c: o.dress!}, {d: cap(knee, 34 * k, low, 38 * k), c: o.dress!}]} />;
          }
          const a = local(-ww, -10), b = local(ww, -10);
          const by = -pose.hy + d.thigh * 1.25;
          return <path d={`M${a.x} ${a.y}Q${a.x - 26} ${by - 60} ${a.x - 34 + w(1)} ${by}Q${(a.x + b.x) / 2} ${by + 18 + w(3)} ${b.x + 34 + w(2)} ${by}Q${b.x + 22} ${by - 60} ${b.x} ${b.y}Z`} fill={o.dress} stroke={INK} strokeWidth={LINE * 0.8} strokeLinejoin="round" />;
        })()}
        {/* cou */}
        <path d={cap(local(3 * k, -T + 14 * k), 17 * k, neck, 17 * k)} fill={dark(look.skin, 0.2)} stroke={INK} strokeWidth={LINE * 0.8} />
        <g transform={`translate(${pose.hx} ${-pose.hy}) rotate(${pose.lean})`}>
          <path d={torso} fill={INK} stroke={INK} strokeWidth={LINE} strokeLinejoin="round" />
          <clipPath id={id}><path d={torso} /></clipPath>
          <g clipPath={`url(#${id})`}>
            <rect x={-130} y={-T - 30} width={260} height={T + 90} fill={o.shirt} />
            {o.pattern?.type === 'stripes' && [-2, -1, 0, 1, 2].map((i) => (
              <path key={i} d={`M${i * 37 * k + 2} ${-T - 20}Q${i * 34 * k} ${-T / 2} ${i * 31 * k + w(i + 2) * 0.7} 60`} stroke={o.pattern!.color} strokeWidth={18.5 * k} fill="none" />
            ))}
            {o.pattern?.type === 'hoops' && [0, 1, 2, 3, 4].map((i) => (
              <path key={i} d={`M-120 ${-T + 28 * k + i * 45 * k}Q0 ${-T + 40 * k + i * 45 * k + w(i) * 0.6} 120 ${-T + 28 * k + i * 45 * k}`} stroke={o.pattern!.color} strokeWidth={22 * k} fill="none" />
            ))}
            {o.pattern?.type === 'half' && <rect x={0} y={-T - 30} width={130} height={T + 90} fill={o.pattern.color} />}
            <path d={`M-130 ${-T - 20}L${-sw * 0.42} ${-T}Q${-ww * 0.2} ${-T * 0.45} ${-ww * 0.35} 60L-130 60Z`} fill={INK} opacity={0.17} />
            <path d={`M${ww * 0.2} ${-14 + w(1)}Q${ww * 0.6} -20 ${ww} -34`} stroke={INK} strokeWidth={4} opacity={0.22} fill="none" strokeLinecap="round" />
            {o.hood && <path d={`M${2 * k} ${-T}L${4 * k} 40`} stroke={INK} strokeWidth={4} opacity={0.6} />}
          </g>
          <path d={`M${-15 * k} ${-T - 3}Q${6 * k} ${-T + 18 * k} ${23 * k} ${-T - 3}`} fill={dark(look.skin, 0.2)} stroke={o.trim ?? dark(o.shirt, 0.35)} strokeWidth={7 * k} />
          {o.hood && <path d={`M${-34 * k} ${-T + 8}Q${-52 * k} ${-T + 44 * k} ${-14 * k} ${-T + 34 * k}Q${10 * k} ${-T + 26 * k} ${28 * k} ${-T + 6}`} fill={dark(o.shirt, 0.12)} stroke={INK} strokeWidth={6} strokeLinejoin="round" />}
        </g>
        <g transform={`translate(${neck.x} ${neck.y}) rotate(${pose.lean * 0.4 + pose.head}) scale(${d.head})`}>
          <Head look={look} expr={expr} f={f} seed={seed} wind={wind} wet={wet} back={back} />
        </g>
        {front}
        {arm(pose.na, pose.nh, false)}
        {over}
      </g>
    </g>
  );
};
