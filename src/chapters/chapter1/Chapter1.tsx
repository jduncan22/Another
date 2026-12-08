import React from 'react';
import { AbsoluteFill, Easing, spring, useCurrentFrame } from 'remotion';
import { Avatar } from '../../components/Avatar';
import { Camera } from '../../components/Camera';
import { Stage } from '../../components/Stage';
import { FPS, blendColour, blink, expoOut, float, mix, progress, sec, whipSpin } from '../../effects/motion';
import { blendPoints, shapePoints } from '../../effects/shapes';
import { avatars } from '../../tokens';
import { chapter1 as cue } from './cues';
import './chapter1.css';

/** Everything about the avatar at a (possibly fractional) frame. */
const stateAt = (f: number) => {
  const order = cue.order.map((id) => avatars[id]);
  let k = -1;
  cue.switches.forEach((t, i) => {
    if (f >= sec(t)) k = i;
  });

  const idleY = float(f, cue.idleFloat.amplitude, sec(cue.idleFloat.period));
  const open = blink(f, cue.eyes.blinks);

  if (k < 0) {
    const a = order[0];
    const pop = spring({
      frame: f - sec(cue.entrance.at),
      fps: FPS,
      config: { stiffness: cue.entrance.stiffness, damping: cue.entrance.damping },
    });
    return {
      points: shapePoints(a.shape),
      colors: a.colors,
      background: a.background,
      faceColor: a.face,
      angle: 0,
      speed: 0,
      scale: pop * a.scale,
      y: idleY,
      open,
      lookX: 0,
    };
  }

  const from = order[k];
  const to = order[Math.min(k + 1, order.length - 1)];
  const spin = whipSpin(f, sec(cue.switches[k]), cue.spin);
  const cut = spin.peak;

  const colourT = progress(
    f,
    cut - sec(cue.colourCarry.before),
    cut + sec(cue.colourCarry.after),
    Easing.inOut(Easing.sin),
  );
  const colors: [string, string] = [
    blendColour(from.colors[0], to.colors[0], colourT),
    blendColour(from.colors[1], to.colors[1], colourT),
  ];

  if (f < cut) {
    const morphT = progress(f, cut - sec(cue.morph.before), cut, Easing.in(Easing.quad));
    const look = progress(f, sec(cue.switches[k]), spin.windUpEnd, Easing.inOut(Easing.quad));
    return {
      points: blendPoints(shapePoints(from.shape), shapePoints(to.shape), morphT * cue.morph.amountAtCut),
      colors,
      background: from.background,
      faceColor: from.face,
      angle: spin.angle,
      speed: spin.speed,
      scale: mix(from.scale, to.scale, morphT) * mix(1, cue.morph.pressure, morphT),
      y: idleY,
      open,
      lookX: look * cue.eyes.lookDuringWindUp,
    };
  }

  const settle = progress(f, cut, cut + sec(cue.morph.settle), expoOut);
  return {
    points: shapePoints(to.shape),
    colors,
    background: to.background,
    faceColor: to.face,
    angle: spin.angle,
    speed: spin.speed,
    scale: to.scale * mix(cue.morph.pressure, 1, settle),
    y: idleY + cue.morph.dropAtCut * (1 - settle),
    open,
    lookX: 0,
  };
};

const cutOffset = cue.spin.windUp + cue.spin.pause + cue.spin.whip;
const cameraMoves = [
  ...cue.camera.intro,
  ...cue.switches.flatMap((t) => cue.camera.eachSwitch.map((m) => ({ ...m, at: t + cutOffset + m.at }))),
];

export const Chapter1: React.FC = () => {
  const frame = useCurrentFrame();
  const now = stateAt(frame);
  const R = cue.avatarSize;

  const trail = Array.from({ length: cue.motionTrail.copies }, (_, i) => {
    const f = frame - (i + 1) * cue.motionTrail.spacing;
    const s = stateAt(f);
    const strength = Math.min(now.speed / 40, 1) * cue.motionTrail.strength;
    return { s, strength, i };
  }).filter((t) => t.strength > 0.01);

  return (
    <AbsoluteFill className="ch1" style={{ backgroundColor: now.background }}>
      <Camera moves={cameraMoves} drift={cue.camera.drift}>
        <Stage>
          {trail.reverse().map(({ s, strength, i }) => (
            <Avatar
              key={i}
              id={`trail-${i}`}
              points={s.points}
              radius={R}
              colors={s.colors}
              y={s.y}
              angle={s.angle}
              scale={s.scale}
              opacity={strength}
            />
          ))}
          <Avatar
            id="hero"
            points={now.points}
            radius={R}
            colors={now.colors}
            y={now.y}
            angle={now.angle}
            scale={now.scale}
            face={{
              color: now.faceColor,
              openLeft: now.open,
              openRight: now.open,
              lookX: now.lookX,
            }}
          />
        </Stage>
      </Camera>
    </AbsoluteFill>
  );
};
