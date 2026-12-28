import React from 'react';
import {Look} from './Head';
import {Person, PersonProps} from './Person';

/** Visage unique, jamais modifié : seules la taille, la tenue et la pose changent. */
export const RAPHINHA: Look = Object.freeze({skin: '#bd7f52', hair: '#17131a', style: 'short'}) as Look;

export const Raphinha: React.FC<Omit<PersonProps, 'look' | 'seed'>> = (p) => <Person {...p} look={RAPHINHA} seed={0} />;
