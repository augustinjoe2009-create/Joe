import React from 'react';
import {Composition, Folder, useCurrentFrame} from 'remotion';
import {FPS, H, W} from './lib';
import {SceneDef} from './scenes/types';
import {Sheet} from './Sheet';
import {TIMELINE, TOTAL, Video} from './Video';

const single = (def: SceneDef): React.FC => () => <def.View f={useCurrentFrame()} />;
const SINGLES = TIMELINE.map((s) => ({...s, C: single(s.def)}));

export const Root: React.FC = () => (
  <>
    <Composition id="Raphinha" component={Video} width={W} height={H} fps={FPS} durationInFrames={TOTAL} />
    <Folder name="Scenes">
      {SINGLES.map((s) => <Composition key={s.id} id={s.id} component={s.C} width={W} height={H} fps={FPS} durationInFrames={s.dur} />)}
    </Folder>
    <Composition id="Personnage" component={Sheet} width={W} height={H} fps={FPS} durationInFrames={120} />
  </>
);
