import React from 'react';
import { AbsoluteFill, Sequence } from 'remotion';
import { Chapter1 } from './chapters/chapter1/Chapter1';
import { Chapter2 } from './chapters/chapter2/Chapter2';
import { Chapter3 } from './chapters/chapter3/Chapter3';
import { chapters } from './timeline';
import { colors, fonts } from './tokens';
import './styles/global.css';

const cssVariables = {
  '--ink': colors.ink,
  '--ink-soft': colors.inkSoft,
  '--paper': colors.paper,
  '--line': colors.line,
  '--font-headline': fonts.headline,
} as React.CSSProperties;

const scenes = [Chapter1, Chapter2, Chapter3];

export const HypeVideo: React.FC = () => (
  <AbsoluteFill className="video-root" style={cssVariables}>
    {chapters.map((c, i) => {
      const Scene = scenes[i];
      return (
        <Sequence key={c.label} name={c.label} from={c.from} durationInFrames={c.frames}>
          <Scene />
        </Sequence>
      );
    })}
  </AbsoluteFill>
);
