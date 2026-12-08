import { Easing, interpolate } from 'remotion';

/*
  Reusable motion helpers. Cue sheets are written in seconds; these helpers
  turn them into frames and eased 0→1 progress values.
*/

export const FPS = 30;

/** Seconds → frames (not rounded, so motion stays smooth). */
export const sec = (s: number) => s * FPS;

export const expoOut = Easing.bezier(0.16, 1, 0.3, 1);

/** 0 before `from`, 1 after `to`, eased in between. Times are in frames. */
export const progress = (
  frame: number,
  from: number,
  to: number,
  easing: (t: number) => number = (t) => t,
) =>
  interpolate(frame, [from, Math.max(to, from + 0.001)], [0, 1], {
    easing,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

export const mix = (a: number, b: number, t: number) => a + (b - a) * t;

const hexToHsl = (hex: string): [number, number, number] => {
  const n = parseInt(hex.replace('#', ''), 16);
  const r = ((n >> 16) & 255) / 255;
  const g = ((n >> 8) & 255) / 255;
  const b = (n & 255) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  if (max === min) return [0, 0, l];
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  const h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h * 60, s, l];
};

/** Blend two hex colours through the colour wheel, so the midpoint stays vivid instead of going grey. */
export const hueDirection = (a: string, b: string) => {
  let dh = hexToHsl(b)[0] - hexToHsl(a)[0];
  if (dh > 180) dh -= 360;
  if (dh < -180) dh += 360;
  return dh >= 0 ? 1 : -1;
};

/** `direction` forces the way round the wheel (1 or -1), so several stops can travel together. */
export const blendHue = (a: string, b: string, t: number, direction?: 1 | -1) => {
  const [h1, s1, l1] = hexToHsl(a);
  const [h2, s2, l2] = hexToHsl(b);
  let dh = h2 - h1;
  if (dh > 180) dh -= 360;
  if (dh < -180) dh += 360;
  if (direction === 1 && dh < 0) dh += 360;
  if (direction === -1 && dh > 0) dh -= 360;
  const h = (h1 + dh * t + 360) % 360;
  return `hsl(${h.toFixed(1)}, ${(mix(s1, s2, t) * 100).toFixed(1)}%, ${(mix(l1, l2, t) * 100).toFixed(1)}%)`;
};

export type WhipSettings = {
  windUp: number; // seconds turning the "wrong" way first
  windUpAngle: number; // degrees, negative = anticlockwise
  pause: number; // seconds held at the end of the wind-up
  whip: number; // seconds of accelerating spin, up to the peak
  land: number; // seconds of slowing down after the peak
  turns: number; // full turns in the whole move (keeps the face upright at the end)
};

/**
 * Wind-up → accelerating whip → peak speed (the cut point) → slow down and land.
 * Based on reference video 2: the whip eases in like Easing.poly(2.5), the landing
 * eases out like Easing.out(Easing.cubic), with matching speed at the peak.
 */
export const whipSpin = (frame: number, start: number, s: WhipSettings) => {
  const W = sec(s.windUp);
  const P = sec(s.pause);
  const H = sec(s.whip);
  const L = sec(s.land);
  const total = 360 * s.turns - s.windUpAngle;
  const a = total / (1 + (2.5 * L) / (3 * H));
  const b = total - a;
  const peak = start + W + P + H;

  const angleAt = (f: number) => {
    const r = f - start;
    if (r <= 0) return 0;
    if (r < W) return s.windUpAngle * Easing.inOut(Easing.quad)(r / W);
    if (r < W + P) return s.windUpAngle;
    if (r < W + P + H) return s.windUpAngle + a * Math.pow((r - W - P) / H, 2.5);
    if (r < W + P + H + L) return s.windUpAngle + a + b * (1 - Math.pow(1 - (r - W - P - H) / L, 3));
    return 360 * s.turns;
  };

  return {
    angle: angleAt(frame),
    speed: Math.abs(angleAt(frame) - angleAt(frame - 1)),
    windUpEnd: start + W,
    peak,
    end: peak + L,
  };
};

/** Eye openness: 1 = open, 0.1 = closed. Blinks last 4 frames. */
export const blink = (frame: number, timesInSeconds: number[], length = 4) => {
  let open = 1;
  for (const t of timesInSeconds) {
    const s = sec(t);
    if (frame >= s && frame <= s + length) {
      const half = length / 2;
      const d = Math.abs(frame - s - half) / half;
      open = Math.min(open, 0.1 + 0.9 * d);
    }
  }
  return open;
};

/** Gentle idle float, in pixels. */
export const float = (frame: number, amplitude = 6, periodFrames = 75, phase = 0) =>
  Math.sin(((frame + phase) / periodFrames) * Math.PI * 2) * amplitude;
