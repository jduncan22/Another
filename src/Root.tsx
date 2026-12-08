import React from 'react';
import { Composition } from 'remotion';
import { HypeVideo } from './HypeVideo';
import { VIDEO, totalFrames } from './timeline';

export const RemotionRoot: React.FC = () => (
  <Composition
    id="HypeVideo"
    component={HypeVideo}
    durationInFrames={totalFrames}
    fps={VIDEO.fps}
    width={VIDEO.width}
    height={VIDEO.height}
  />
);
