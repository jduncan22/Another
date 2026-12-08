import React from 'react';
import { AbsoluteFill, Easing, interpolateColors, useCurrentFrame } from 'remotion';
import { Avatar, Face } from '../../components/Avatar';
import { Camera } from '../../components/Camera';
import { Stage } from '../../components/Stage';
import { blink, expoOut, float, mix, progress, sec, whipSpin } from '../../effects/motion';
import { shapePoints } from '../../effects/shapes';
import { avatars, bloomPetals, colors, laptop as laptopColours } from '../../tokens';
import { chapter3 as cue } from './cues';
import './chapter3.css';

const avatar = avatars.sunny;
const R = cue.avatarSize;

// Petal angles (degrees, 0 = right, -90 = top). The first three receive the thinking dots.
const DOT_PETALS = [210, -90, -30];
const EXTRA_PETALS = [30, 90, 150];
const PETAL_DIST = R * 1.42;
const PETAL_RX = R * 0.42;
const PETAL_RY = R * 0.27;
const DOT_R = R * 0.09;
const DOT_X = [-0.3 * R, 0, 0.3 * R];

const Laptop: React.FC = () => {
  const w = R * 1.15;
  const h = R * 0.72;
  return (
    <g>
      <rect
        x={-w / 2}
        y={-h / 2}
        width={w}
        height={h}
        rx={R * 0.08}
        fill={laptopColours.lid}
        stroke={colors.paper}
        strokeWidth={8}
        paintOrder="stroke"
      />
      <rect x={-w / 2 + 6} y={-h / 2 + 6} width={w - 12} height={h - 12} rx={R * 0.06} fill="none" stroke={laptopColours.lidEdge} strokeWidth={3} />
      <circle cx={0} cy={-h * 0.04} r={R * 0.09} fill={laptopColours.logo} />
      <rect x={-w * 0.56} y={h / 2 - 2} width={w * 1.12} height={R * 0.09} rx={R * 0.045} fill={laptopColours.base} stroke={colors.paper} strokeWidth={6} paintOrder="stroke" />
    </g>
  );
};

export const Chapter3: React.FC = () => {
  const f = useCurrentFrame();
  const L = cue.laptop;

  // Bloom and fold back
  const bloomStart = sec(cue.bloom.at);
  const bloomEnd = sec(cue.bloom.at + cue.bloom.duration);
  const bloomT = progress(f, bloomStart, bloomEnd, Easing.inOut(Easing.cubic));
  const foldT = progress(f, sec(cue.unbloom.at), sec(cue.unbloom.at + cue.unbloom.duration), Easing.inOut(Easing.cubic));
  const open = bloomT - foldT;
  const drift = Math.max(0, f - bloomEnd) / 30 * cue.bloom.petalDrift;
  const bloomSpin = 360 * bloomT;

  // Face forming from the dots
  const formT = progress(f, sec(cue.formFace.at), sec(cue.formFace.at + cue.formFace.duration), Easing.inOut(Easing.quad));

  // Spin after the face forms
  const spin = whipSpin(f, sec(cue.spin.at), cue.spin);

  // Laptop: fly in, hover, fall, contact
  const flyStart = sec(L.at);
  const hoverStart = flyStart + sec(L.flyIn);
  const fallStart = hoverStart + sec(L.hover);
  const contact = fallStart + sec(L.fall);
  const fly = progress(f, flyStart, hoverStart, Easing.out(Easing.cubic));
  const fall = progress(f, fallStart, contact, Easing.in(Easing.cubic));
  const anticipation = progress(f, flyStart + sec(L.flyIn) * 0.5, hoverStart, Easing.out(Easing.quad));
  const dip =
    f < contact ? 0 : f < contact + 2 ? progress(f, contact, contact + 2) : 1 - progress(f, contact + 2, contact + 6, Easing.out(Easing.quad));

  // Camera punch
  let camera = 1;
  if (f >= contact) {
    const grow = progress(f, contact + 1, contact + 1 + sec(L.punchGrow), Easing.out(Easing.quad));
    const settleStart = contact + 1 + sec(L.punchGrow + L.punchHold);
    const settle = progress(f, settleStart, settleStart + sec(L.settle), Easing.inOut(Easing.cubic));
    camera = f < contact + 1 ? mix(1, L.punchPeak, f - contact) : mix(mix(L.punchPeak, L.punchMax, grow), L.settleTo, settle);
  }

  const lookUp = anticipation * (1 - fall);
  const bodyY =
    float(f, cue.idleFloat.amplitude, sec(cue.idleFloat.period)) - anticipation * (1 - fall) * R * 0.25 + dip * R * 0.15;
  const angle = bloomSpin + spin.angle;
  const bodyScale = 1 + 0.08 * Math.sin(bloomT * Math.PI) + 0.06 * Math.sin(foldT * Math.PI);

  // Thinking pulse (fades out as the dots leave)
  const pulse = (i: number) => {
    const phase = (f / sec(cue.thinking.pulseEvery) - (i * cue.thinking.dotDelay) / cue.thinking.pulseEvery) % 1;
    const p = Math.max(0, Math.sin(phase * Math.PI * 2));
    return p * (1 - progress(f, bloomStart - 6, bloomStart));
  };

  const petals = EXTRA_PETALS.map((deg, i) => (
    <ellipse
      key={`extra-${deg}`}
      cx={PETAL_DIST}
      cy={0}
      rx={PETAL_RX}
      ry={PETAL_RY}
      fill={bloomPetals[3 + i]}
      transform={`rotate(${deg + drift}) scale(${open})`}
    />
  ));

  const dots =
    formT < 1
      ? DOT_PETALS.map((deg, i) => {
          const rad = ((deg + drift) * Math.PI) / 180;
          const px = Math.cos(rad) * PETAL_DIST;
          const py = Math.sin(rad) * PETAL_DIST;
          const s = 1 + 0.35 * pulse(i);
          const fill = interpolateColors(open, [0, 1], [avatar.face, bloomPetals[i]]);
          if (formT > 0) {
            if (i === 1) {
              const r = DOT_R * (1 - formT);
              return <circle key={i} cx={0} cy={0.18 * R * formT} r={r} fill={avatar.face} />;
            }
            const ex = i === 0 ? -0.27 * R : 0.27 * R;
            const w = mix(DOT_R * 2, 0.13 * R, formT);
            const h = mix(DOT_R * 2, 0.27 * R, formT);
            const cx = mix(DOT_X[i], ex, formT);
            const cy = mix(0, -0.1 * R, formT);
            return <rect key={i} x={cx - w / 2} y={cy - h / 2} width={w} height={h} rx={w / 2} fill={avatar.face} />;
          }
          return (
            <ellipse
              key={i}
              cx={mix(DOT_X[i], px, open)}
              cy={mix(0, py, open)}
              rx={mix(DOT_R * s, PETAL_RX, open)}
              ry={mix(DOT_R * s, PETAL_RY, open)}
              fill={fill}
              opacity={mix(0.55 + 0.45 * pulse(i), 1, progress(f, bloomStart - 6, bloomStart))}
              transform={`rotate(${(deg + drift) * open} ${mix(DOT_X[i], px, open)} ${mix(0, py, open)})`}
            />
          );
        })
      : null;

  const eyesOpen = blink(f, cue.eyes.blinks);
  const wink = blink(f, [cue.eyes.wink], 6);

  // Laptop position: corner → hover above head (arc) → falls into the hands
  const startX = 760;
  const startY = -560;
  const hoverY = -R * 2.1;
  const heldY = R * 0.72;
  const arcX = mix(startX, 0, fly);
  const arcY = mix(startY, hoverY, fly) - Math.sin(fly * Math.PI) * 120;
  const bob = f >= hoverStart && f < fallStart ? Math.sin(((f - hoverStart) / 3) * Math.PI) * 4 : 0;
  const laptopX = arcX;
  const laptopY = f < fallStart ? arcY + bob : mix(hoverY, heldY, fall) + (f >= contact ? bodyY : 0);
  const laptopAngle = f < fallStart ? -20 * fly : mix(-20, 0, fall);
  const laptopScale = fly;
  const handsIn = progress(f, contact, contact + 4, Easing.out(Easing.back(2)));

  return (
    <AbsoluteFill className="ch3" style={{ background: `radial-gradient(ellipse 55% 75% at 50% 50%, ${avatar.background} 0%, ${colors.paper} 100%)` }}>
      <Camera moves={cue.camera.moves} drift={cue.camera.drift}>
        <Stage>
          <g transform={`scale(${camera})`}>
            <Avatar
              id="ch3"
              points={shapePoints(avatar.shape)}
              radius={R}
              colors={avatar.colors}
              y={bodyY}
              angle={angle}
              scale={bodyScale}
              under={petals}
              face={
                formT >= 1
                  ? {
                      color: avatar.face,
                      openLeft: eyesOpen,
                      openRight: Math.min(eyesOpen, wink),
                      lookY: -0.12 * lookUp,
                    }
                  : undefined
              }
            >
              {dots}
              {formT > 0 && formT < 1 ? <Face face={{ color: avatar.face, smile: formT, openLeft: 0, openRight: 0 }} radius={R} /> : null}
            </Avatar>
  
            {f >= flyStart ? (
              <g transform={`translate(${laptopX} ${laptopY}) rotate(${laptopAngle}) scale(${laptopScale})`}>
                <Laptop />
              </g>
            ) : null}
  
            {handsIn > 0 ? (
              <g transform={`translate(0 ${heldY + bodyY})`}>
                {[-1, 1].map((side) => (
                  <circle
                    key={side}
                    cx={side * R * 0.6}
                    cy={R * 0.18}
                    r={R * 0.12 * handsIn}
                    fill={avatar.colors[1]}
                    stroke={colors.paper}
                    strokeWidth={6}
                    paintOrder="stroke"
                  />
                ))}
              </g>
            ) : null}
          </g>
        </Stage>
      </Camera>
    </AbsoluteFill>
  );
};
