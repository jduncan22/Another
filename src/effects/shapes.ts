import type { ShapeDef } from '../tokens';

/*
  Every avatar outline is stored as the same number of points, starting at
  12 o'clock and going clockwise. Because the points line up one-to-one,
  any shape can morph into any other by blending the points.
*/

export const POINT_COUNT = 360;

export type Points = [number, number][];

const cache = new Map<string, Points>();

const roundedPolygonOutline = (sides: number, roundness: number, rotationDeg: number): Points => {
  const corner = Math.min(Math.max(roundness, 0), 0.95);
  const inner = 1 - corner;
  const rot = (rotationDeg * Math.PI) / 180 - Math.PI / 2;
  const step = (Math.PI * 2) / sides;
  const out: Points = [];
  for (let k = 0; k < sides; k++) {
    const a = rot + k * step;
    const vx = Math.cos(a) * inner;
    const vy = Math.sin(a) * inner;
    for (let i = 0; i <= 40; i++) {
      const n = a - step / 2 + (step * i) / 40;
      out.push([vx + Math.cos(n) * corner, vy + Math.sin(n) * corner]);
    }
    const [ex, ey] = out[out.length - 1];
    const b = rot + (k + 1) * step;
    const nx = Math.cos(b) * inner + Math.cos(b - step / 2) * corner;
    const ny = Math.sin(b) * inner + Math.sin(b - step / 2) * corner;
    for (let i = 1; i < 40; i++) {
      const t = i / 40;
      out.push([ex + (nx - ex) * t, ey + (ny - ey) * t]);
    }
  }
  return out;
};

const resampleByAngle = (outline: Points): Points => {
  const polar = outline
    .map(([x, y]) => ({ a: Math.atan2(y, x), r: Math.hypot(x, y) }))
    .sort((p, q) => p.a - q.a);
  const radiusAt = (angle: number) => {
    let a = angle;
    while (a <= -Math.PI) a += Math.PI * 2;
    while (a > Math.PI) a -= Math.PI * 2;
    for (let i = 0; i < polar.length; i++) {
      const p = polar[i];
      const q = polar[(i + 1) % polar.length];
      const qa = i + 1 === polar.length ? q.a + Math.PI * 2 : q.a;
      const aa = a < polar[0].a ? a + Math.PI * 2 : a;
      if (aa >= p.a && aa <= qa) {
        const t = (aa - p.a) / (qa - p.a || 1);
        return p.r + (q.r - p.r) * t;
      }
    }
    return polar[0].r;
  };
  const pts: Points = [];
  for (let i = 0; i < POINT_COUNT; i++) {
    const a = -Math.PI / 2 + (i / POINT_COUNT) * Math.PI * 2;
    const r = radiusAt(a);
    pts.push([Math.cos(a) * r, Math.sin(a) * r]);
  }
  return pts;
};

const area = (pts: Points) => {
  let s = 0;
  for (let i = 0; i < pts.length; i++) {
    const [x1, y1] = pts[i];
    const [x2, y2] = pts[(i + 1) % pts.length];
    s += x1 * y2 - x2 * y1;
  }
  return Math.abs(s) / 2;
};

/** Unit-sized outline (same area as a circle of radius 1). */
export const shapePoints = (def: ShapeDef): Points => {
  const key = JSON.stringify(def);
  const hit = cache.get(key);
  if (hit) return hit;

  let pts: Points;
  if (def.type === 'circle') {
    pts = resampleByAngle(
      Array.from({ length: POINT_COUNT }, (_, i) => {
        const a = (i / POINT_COUNT) * Math.PI * 2;
        return [Math.cos(a), Math.sin(a)] as [number, number];
      }),
    );
  } else if (def.type === 'cloud') {
    pts = [];
    for (let i = 0; i < POINT_COUNT; i++) {
      const a = -Math.PI / 2 + (i / POINT_COUNT) * Math.PI * 2;
      const r = 1 - def.depth + def.depth * Math.abs(Math.cos((def.bumps * (a + Math.PI / 2)) / 2));
      pts.push([Math.cos(a) * r * def.stretchX, Math.sin(a) * r]);
    }
  } else {
    pts = resampleByAngle(roundedPolygonOutline(def.sides, def.roundness, def.rotation));
  }

  const k = Math.sqrt(Math.PI / area(pts));
  const normalised = pts.map(([x, y]) => [x * k, y * k] as [number, number]);
  cache.set(key, normalised);
  return normalised;
};

export const blendPoints = (a: Points, b: Points, t: number): Points =>
  a.map(([x, y], i) => [x + (b[i][0] - x) * t, y + (b[i][1] - y) * t]);

export const toPath = (pts: Points, radius: number) =>
  'M' +
  pts.map(([x, y]) => `${(x * radius).toFixed(2)},${(y * radius).toFixed(2)}`).join('L') +
  'Z';
