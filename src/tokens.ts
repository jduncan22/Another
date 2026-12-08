/*
  DESIGN TOKENS — every colour and avatar shape in the video lives here.

  These are first-pass approximations of Atlassian Rovo-style colours.
  When the real avatar designs arrive, swap the hex values and shape
  settings below; nothing else needs to change.

  Shape settings:
    circle   — a plain circle
    cloud    — `bumps` = how many scallops, `depth` = how deep the dips are (0–0.3),
               `stretchX` = how much wider than tall
    polygon  — `sides`, `roundness` = corner rounding (0 = sharp, 0.5 = very soft),
               `rotation` = turn the shape in degrees (e.g. 45 puts a square flat on its base)
  `scale` fine-tunes how big each avatar looks next to the others (1 = same area as the circle).
  `colors` is a two-stop gradient: [top, bottom].
*/

export const colors = {
  ink: '#172B4D', // faces, headline text
  inkSoft: '#44546F',
  paper: '#F8F8F8', // default background
  white: '#FFFFFF',
  line: 'rgba(23, 43, 77, 0.14)', // graph lines in chapter 2
};

export type ShapeDef =
  | { type: 'circle' }
  | { type: 'cloud'; bumps: number; depth: number; stretchX: number }
  | { type: 'polygon'; sides: number; roundness: number; rotation: number };

export type AvatarToken = {
  name: string;
  shape: ShapeDef;
  scale: number;
  colors: [string, string];
  background: string;
  face: string;
};

export const avatars = {
  sunny: {
    name: 'Orange / yellow circle',
    shape: { type: 'circle' },
    scale: 1,
    colors: ['#FFD247', '#FF8B1F'],
    background: '#FFF4DC',
    face: colors.ink,
  },
  cloud: {
    name: 'Blue cloud',
    shape: { type: 'cloud', bumps: 9, depth: 0.12, stretchX: 1.12 },
    scale: 1.04,
    colors: ['#8FD3FF', '#1868DB'],
    background: '#E6F2FF',
    face: colors.ink,
  },
  hexagon: {
    name: 'Red hexagon',
    shape: { type: 'polygon', sides: 6, roundness: 0.22, rotation: 0 },
    scale: 1.02,
    colors: ['#FF9C8A', '#E2483D'],
    background: '#FFECEB',
    face: colors.ink,
  },
  square: {
    name: 'Lime square',
    shape: { type: 'polygon', sides: 4, roundness: 0.3, rotation: 45 },
    scale: 1,
    colors: ['#D3F38A', '#82B536'],
    background: '#F1F9E1',
    face: colors.ink,
  },
} satisfies Record<string, AvatarToken>;

export type AvatarId = keyof typeof avatars;

/* Chapter 2 — app tiles and people around "Teamwork Graph" (placeholders) */
export const appTiles = {
  blue: '#1868DB',
  teal: '#2898BD',
  purple: '#6E5DC6',
  orange: '#F68909',
  green: '#22A06B',
  magenta: '#CD519D',
  yellow: '#F5CD47',
  red: '#E2483D',
};

export const people = {
  skins: ['#F2C5A0', '#C98E64', '#8D5A3B', '#F7D8B5'],
  backgrounds: ['#E9F2FF', '#FFF7D6', '#FFECEB', '#EFFFD6', '#F3F0FF', '#DCFFF1'],
  shirts: ['#1868DB', '#6E5DC6', '#22A06B', '#E2483D', '#F68909', '#2898BD'],
};

/* Chapter 3 — bloom petals and the laptop prop */
export const bloomPetals = ['#FF8B1F', '#1868DB', '#E2483D', '#82B536', '#FFD247', '#8FD3FF'];

export const laptop = {
  lid: '#DCDFE4',
  lidEdge: '#B7BCC6',
  logo: '#1868DB',
  base: '#8590A2',
};

export const fonts = {
  headline: "'Inter', system-ui, sans-serif",
};
