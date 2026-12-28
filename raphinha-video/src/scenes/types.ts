import React from 'react';
import {BallState} from '../lib';

/** Chaque scène fournit sa vue et la position écran du ballon, pour l'enchaînement. */
export type SceneDef = {
  View: React.FC<{f: number; hideBall?: boolean}>;
  ball: (f: number) => BallState;
};
