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

const toLinear = (c: number) => (c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
const toGamma = (c: number) => (c <= 0.0031308 ? c * 12.92 : 1.055 * Math.pow(c, 1 / 2.4) - 0.055);

const hexToOklab = (hex: string): [number, number, number] => {
  const n = parseInt(hex.replace('#', ''), 16);
  const r = toLinear(((n >> 16) & 255) / 255);
  const g = toLinear(((n >> 8) & 255) / 255);
  const b = toLinear((n & 255) / 255);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
};

const oklabToRgb = ([L, A, B]: [number, number, number]) => {
  const l = Math.pow(L + 0.3963377774 * A + 0.2158037573 * B, 3);
  const m = Math.pow(L - 0.1055613458 * A - 0.0638541728 * B, 3);
  const s = Math.pow(L - 0.0894841775 * A - 1.291485548 * B, 3);
  const rgb = [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
  return rgb.map((c) => Math.round(Math.min(1, Math.max(0, toGamma(c))) * 255));
};

/**
 * Blend two hex colours in a straight line (OKLab), so the in-between never passes through
 * an unrelated hue (e.g. orange → blue doesn't detour via red or magenta).
 */
export const blendColour = (a: string, b: string, t: number) => {
  const p = hexToOklab(a);
  const q = hexToOklab(b);
  const [r, g, bl] = oklabToRgb([mix(p[0], q[0], t), mix(p[1], q[1], t), mix(p[2], q[2], t)]);
  return `rgb(${r}, ${g}, ${bl})`;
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
