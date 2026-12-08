import React from 'react';

/** A full-frame SVG whose (0, 0) point is the centre of the 1920×1080 frame. */
export const Stage: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({
  children,
  style,
}) => (
  <svg className="stage" viewBox="-960 -540 1920 1080" style={style}>
    {children}
  </svg>
);
