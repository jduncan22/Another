import React from 'react';
import { type Points, toPath } from '../effects/shapes';

export type FaceState = {
  color: string;
  openLeft?: number; // 1 = open, 0.1 = closed
  openRight?: number;
  lookX?: number; // fraction of radius
  lookY?: number;
  smile?: number; // 0 = hidden, 1 = fully drawn
  opacity?: number;
};

type Props = {
  id: string;
  points: Points;
  radius: number;
  colors: [string, string];
  x?: number;
  y?: number;
  angle?: number;
  scale?: number;
  opacity?: number;
  face?: FaceState;
  /** Drawn behind the body, in the avatar's own (rotating) space. */
  under?: React.ReactNode;
  /** Drawn on top of the body, in the avatar's own (rotating) space. */
  children?: React.ReactNode;
};

export const Face: React.FC<{ face: FaceState; radius: number }> = ({ face, radius: R }) => {
  const lx = (face.lookX ?? 0) * R;
  const ly = (face.lookY ?? 0) * R;
  const eyeW = 0.13 * R;
  const eyeH = 0.27 * R;
  const eye = (cx: number, open: number) => (
    <rect
      x={cx - eyeW / 2}
      y={-eyeH / 2}
      width={eyeW}
      height={eyeH}
      rx={eyeW / 2}
      fill={face.color}
      transform={`translate(${lx} ${-0.1 * R + ly}) scale(1 ${open})`}
    />
  );
  return (
    <g opacity={face.opacity ?? 1}>
      {eye(-0.27 * R, face.openLeft ?? 1)}
      {eye(0.27 * R, face.openRight ?? 1)}
      {(face.smile ?? 1) > 0 ? (
        <path
          d={`M${-0.19 * R + lx},${0.22 * R + ly} Q${lx},${0.38 * R + ly} ${0.19 * R + lx},${0.22 * R + ly}`}
          fill="none"
          stroke={face.color}
          strokeWidth={0.075 * R}
          strokeLinecap="round"
          pathLength={1}
          strokeDasharray={`${face.smile ?? 1} 2`}
          strokeDashoffset={-(1 - (face.smile ?? 1)) / 2}
        />
      ) : null}
    </g>
  );
};

/** One avatar: outline, gradient fill, optional face. Coordinates are in pixels from the frame centre. */
export const Avatar: React.FC<Props> = ({
  id,
  points,
  radius,
  colors,
  x = 0,
  y = 0,
  angle = 0,
  scale = 1,
  opacity = 1,
  face,
  under,
  children,
}) => {
  const gradientId = `grad-${id}`;
  return (
    <g transform={`translate(${x} ${y}) rotate(${angle}) scale(${scale})`} opacity={opacity}>
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={colors[0]} />
          <stop offset="1" stopColor={colors[1]} />
        </linearGradient>
      </defs>
      {under}
      <path d={toPath(points, radius)} fill={`url(#${gradientId})`} />
      {face ? <Face face={face} radius={radius} /> : null}
      {children}
    </g>
  );
};
