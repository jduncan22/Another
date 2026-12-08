import { Easing } from 'remotion';
import { expoOut, mix, progress, sec } from './motion';

/*
  Camera track used by every chapter. Each chapter's cue sheet lists camera "moves":
  at a time (seconds) the camera arrives at a zoom (1 = normal, 2 = twice as close)
  and an optional pan (px, from centre). `ease` is how it travels from the previous move.
  A slow drift runs on top, so the camera never fully stops (reference video 1).
*/

export type CameraEase = 'snap' | 'linear' | 'expoOut' | 'inOutCubic' | 'outQuad' | 'inCubic' | 'inOutSine';

export type CameraMove = { at: number; zoom: number; x?: number; y?: number; ease?: CameraEase };

export type CameraDrift = {
  zoomPerSecond: number; // slow continuous push-in (0.01 = 1% closer every second)
  sway: number; // px of slow side-to-side / up-down wander
  swayPeriod: number; // seconds per wander cycle
};

const easings: Record<CameraEase, (t: number) => number> = {
  snap: () => 1,
  linear: (t) => t,
  expoOut,
  inOutCubic: Easing.inOut(Easing.cubic),
  outQuad: Easing.out(Easing.quad),
  inCubic: Easing.in(Easing.cubic),
  inOutSine: Easing.inOut(Easing.sin),
};

export const cameraAt = (frame: number, moves: CameraMove[], drift: CameraDrift) => {
  const sorted = [...moves].sort((a, b) => a.at - b.at);
  let zoom = sorted[0]?.zoom ?? 1;
  let x = sorted[0]?.x ?? 0;
  let y = sorted[0]?.y ?? 0;
  for (let i = 1; i < sorted.length; i++) {
    const prev = sorted[i - 1];
    const next = sorted[i];
    const ease = next.ease ?? 'inOutCubic';
    const start = ease === 'snap' ? sec(next.at) - 1 : sec(prev.at);
    const t = progress(frame, start, sec(next.at), easings[ease]);
    if (t <= 0) break;
    zoom = mix(zoom, next.zoom, t);
    x = mix(x, next.x ?? 0, t);
    y = mix(y, next.y ?? 0, t);
  }
  const seconds = frame / 30;
  const wander = (seconds / drift.swayPeriod) * Math.PI * 2;
  return {
    zoom: zoom * (1 + drift.zoomPerSecond * seconds),
    x: x + Math.sin(wander) * drift.sway,
    y: y + Math.cos(wander * 0.7) * drift.sway * 0.6,
  };
};
