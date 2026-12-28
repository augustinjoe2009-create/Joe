import {Outfit} from './components/Person';

const def = <T extends Record<string, Outfit>>(o: T): Record<keyof T, Outfit> => o;
/** Tenues sans logo, écusson, numéro ni marque */
export const KITS = def({
  kid: {shirt: '#f6c62f', trim: '#2f9e57', shorts: '#2c6fd1'},
  pajama: {shirt: '#8fd3e8', longSleeves: true, shorts: '#8fd3e8', pants: true},
  teen: {shirt: '#e8e2d4', trim: '#e07a3a', shorts: '#3a4a6b', socks: '#e8e2d4', shoes: '#e07a3a'},
  brazil: {shirt: '#ffffff', sleeve: '#1f62c9', trim: '#1f62c9', pattern: {type: 'stripes', color: '#1f62c9'}, shorts: '#1f62c9', socks: '#ffffff', shoes: '#ffb42e'},
  travel: {shirt: '#e4572e', longSleeves: true, hood: true, shorts: '#34436b', pants: true, shoes: '#f4f1ea'},
  white: {shirt: '#ffffff', trim: '#2b2b38', shorts: '#2b2b38', socks: '#ffffff', shoes: '#e8443a'},
  green: {shirt: '#ffffff', sleeve: '#12894a', trim: '#12894a', pattern: {type: 'hoops', color: '#12894a'}, shorts: '#23232e', socks: '#12894a', shoes: '#ffb42e'},
  red: {shirt: '#d8262f', sleeve: '#26212c', trim: '#26212c', pattern: {type: 'half', color: '#26212c'}, shorts: '#26212c', socks: '#d8262f', shoes: '#f4f1ea'},
  england: {shirt: '#ffffff', trim: '#2a62c4', shorts: '#ffffff', socks: '#ffffff', shoes: '#ffcf33'},
  barca: {shirt: '#1f4fb0', sleeve: '#a3163f', trim: '#f2b632', pattern: {type: 'stripes', color: '#a3163f'}, shorts: '#1b2f6e', socks: '#1b2f6e', shoes: '#ff8a2a'},
  captain: {shirt: '#1f4fb0', sleeve: '#a3163f', trim: '#f2b632', pattern: {type: 'stripes', color: '#a3163f'}, shorts: '#1b2f6e', socks: '#1b2f6e', shoes: '#ff8a2a', armband: '#ffd93b'},
  casual: {shirt: '#fdfaf2', trim: '#d9cdb8', shorts: '#38507e', pants: true, shoes: '#c4683a'},
});
