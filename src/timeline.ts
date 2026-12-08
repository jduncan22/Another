import { chapter1 } from './chapters/chapter1/cues';
import { chapter2 } from './chapters/chapter2/cues';
import { chapter3 } from './chapters/chapter3/cues';
import { FPS } from './effects/motion';

/* The whole video: chapter order and where each one starts. Lengths come from each chapter's cue sheet. */

export const VIDEO = { width: 1920, height: 1080, fps: FPS };

const lengths = [chapter1.length, chapter2.length, chapter3.length].map((s) => Math.round(s * FPS));

export const chapters = lengths.map((frames, i) => ({
  label: `Chapter ${i + 1}`,
  from: lengths.slice(0, i).reduce((a, b) => a + b, 0),
  frames,
}));

export const totalFrames = lengths.reduce((a, b) => a + b, 0);
