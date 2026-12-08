import React from 'react';
import { useCurrentFrame } from 'remotion';
import { type CameraDrift, type CameraMove, cameraAt } from '../effects/camera';

/** Wraps a chapter's artwork and moves it like a camera. The background stays outside, so it always fills the frame. */
export const Camera: React.FC<{ moves: CameraMove[]; drift: CameraDrift; children: React.ReactNode }> = ({
  moves,
  drift,
  children,
}) => {
  const frame = useCurrentFrame();
  const cam = cameraAt(frame, moves, drift);
  return (
    <div className="camera" style={{ transform: `translate(${cam.x}px, ${cam.y}px) scale(${cam.zoom})` }}>
      {children}
    </div>
  );
};
