import { appTiles, people } from '../../tokens';

/*
  Placeholder arrangement for the Teamwork Graph hero.
  Two oval rings around the title. `angle` is where on the ring each item starts
  (0 = right, 90 = bottom, 180 = left, 270 = top). Real app icons and photos come later.
*/

export const rings = [
  { width: 1380, height: 620 }, // inner ring
  { width: 1740, height: 900 }, // outer ring
];

export type GraphNode =
  | { kind: 'app'; ring: 0 | 1; angle: number; color: string; glyph: Glyph; size: number }
  | { kind: 'person'; ring: 0 | 1; angle: number; skin: string; bg: string; shirt: string; size: number };

export type Glyph = 'chevron' | 'stack' | 'dot' | 'bars' | 'triangle' | 'diamond' | 'check' | 'wave';

export const nodes: GraphNode[] = [
  { kind: 'app', ring: 0, angle: 200, color: appTiles.blue, glyph: 'chevron', size: 116 },
  { kind: 'person', ring: 0, angle: 245, skin: people.skins[0], bg: people.backgrounds[0], shirt: people.shirts[0], size: 100 },
  { kind: 'app', ring: 0, angle: 295, color: appTiles.purple, glyph: 'wave', size: 108 },
  { kind: 'person', ring: 0, angle: 340, skin: people.skins[1], bg: people.backgrounds[1], shirt: people.shirts[1], size: 96 },
  { kind: 'app', ring: 0, angle: 20, color: appTiles.green, glyph: 'check', size: 112 },
  { kind: 'person', ring: 0, angle: 65, skin: people.skins[2], bg: people.backgrounds[2], shirt: people.shirts[2], size: 104 },
  { kind: 'app', ring: 0, angle: 115, color: appTiles.orange, glyph: 'bars', size: 108 },
  { kind: 'person', ring: 0, angle: 158, skin: people.skins[3], bg: people.backgrounds[3], shirt: people.shirts[3], size: 96 },

  { kind: 'person', ring: 1, angle: 215, skin: people.skins[1], bg: people.backgrounds[4], shirt: people.shirts[4], size: 88 },
  { kind: 'app', ring: 1, angle: 262, color: appTiles.teal, glyph: 'stack', size: 96 },
  { kind: 'person', ring: 1, angle: 318, skin: people.skins[3], bg: people.backgrounds[5], shirt: people.shirts[5], size: 84 },
  { kind: 'app', ring: 1, angle: 0, color: appTiles.magenta, glyph: 'diamond', size: 96 },
  { kind: 'person', ring: 1, angle: 45, skin: people.skins[0], bg: people.backgrounds[2], shirt: people.shirts[3], size: 88 },
  { kind: 'app', ring: 1, angle: 95, color: appTiles.yellow, glyph: 'dot', size: 92 },
  { kind: 'app', ring: 1, angle: 140, color: appTiles.red, glyph: 'triangle', size: 96 },
  { kind: 'person', ring: 1, angle: 178, skin: people.skins[2], bg: people.backgrounds[0], shirt: people.shirts[1], size: 84 },
];

/** Pairs of node numbers (from the list above) joined by a graph line. */
export const links: [number, number][] = [
  [0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 0],
  [0, 8], [2, 9], [3, 10], [4, 11], [5, 12], [6, 13], [6, 14], [7, 15], [1, 9], [10, 11],
];
