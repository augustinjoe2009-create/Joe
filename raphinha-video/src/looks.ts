import {Look} from './components/Head';
import {Outfit} from './components/Person';

export const LOOKS = {
  father: {skin: '#a9693f', hair: '#3a3234', style: 'bald', mustache: true} as Look,
  mother: {skin: '#c68a5c', hair: '#3d2016', style: 'long'} as Look,
  sister: {skin: '#bd7f52', hair: '#2a1712', style: 'bun'} as Look,
  scout: {skin: '#dba27c', hair: '#6b5a4c', style: 'short', hat: '#8a5a34', mustache: true} as Look,
  kid2: {skin: '#8a5434', hair: '#1c1216', style: 'curly'} as Look,
  p1: {skin: '#e3b08a', hair: '#8a5a2a', style: 'short', beard: true} as Look,
  p2: {skin: '#7a4a2e', hair: '#17131a', style: 'bald', beard: true} as Look,
  p3: {skin: '#e8bb96', hair: '#d6a13c', style: 'bun'} as Look,
  p4: {skin: '#95603c', hair: '#1c1216', style: 'curly'} as Look,
  p5: {skin: '#d99e74', hair: '#4a2a1a', style: 'curly', beard: true} as Look,
};
export const FITS: Record<string, Outfit> = {
  father: {shirt: '#3f9a86', shorts: '#4a4a5c', pants: true, shoes: '#6b4530', trim: '#f0d9b0'},
  mother: {shirt: '#e8a33a', shorts: '#e8a33a', dress: '#e8a33a', shoes: '#a34a5c'},
  sister: {shirt: '#e86a92', shorts: '#e86a92', dress: '#e86a92', shoes: '#fff4e0'},
  scout: {shirt: '#c9a56a', longSleeves: true, hood: true, shorts: '#4c4038', pants: true, shoes: '#3a2a22'},
  yellow: {shirt: '#ffcf33', trim: '#c2272d', shorts: '#c2272d', socks: '#ffcf33', shoes: '#2b2b38'},
  keeper: {shirt: '#ff7a2e', longSleeves: true, shorts: '#2b2b38', socks: '#ff7a2e', shoes: '#ffffff', gloves: '#eaf6ff'},
  keeper2: {shirt: '#7be04a', longSleeves: true, shorts: '#22402a', socks: '#7be04a', shoes: '#ffffff', gloves: '#eaf6ff'},
  sky: {shirt: '#c8342f', trim: '#ffffff', shorts: '#ffffff', socks: '#c8342f', shoes: '#2b2b38'},
  mint: {shirt: '#f4f4f7', sleeve: '#6a3f9c', trim: '#6a3f9c', shorts: '#6a3f9c', socks: '#f4f4f7', shoes: '#2b2b38'},
  kid2: {shirt: '#3fb6a8', trim: '#ffffff', shorts: '#d8483a'},
};
