import type { CameraMove } from '../../effects/camera';
import type { AvatarId } from '../../tokens';

/*
  CHAPTER 1 CUE SHEET — avatar flicks (whip-spin match-cut morph)
  All times are in SECONDS from the start of this chapter. Change a number to move a moment.
*/

export const chapter1 = {
  length: 6.6, // total chapter length

  avatarSize: 210, // radius in px of the avatar at rest (frame is 1080 tall)

  order: ['sunny', 'cloud', 'hexagon', 'square'] as AvatarId[],

  entrance: {
    at: 0.0, // first avatar pops in
    stiffness: 180,
    damping: 13,
  },

  // When each switch's wind-up starts. One entry per change (3 changes for 4 avatars).
  switches: [1.2, 2.85, 4.5],

  // Shape of every switch (measured from reference video 2)
  spin: {
    windUp: 0.37, // turn the "wrong" way first
    windUpAngle: -10, // degrees (about 7% of the whip)
    pause: 0.07, // tiny hold before the whip
    whip: 0.3, // accelerating spin up to peak speed — the cut happens at the end of this
    land: 0.4, // slow down after the cut so the new face lands upright
    turns: 1,
  },

  morph: {
    before: 0.23, // morph starts this long before the cut (hidden by the spin)
    amountAtCut: 0.7, // how far the outline has morphed when the cut snaps it to the new shape
    pressure: 1.1, // grows to this size during the morph…
    settle: 1.5, // …then eases back to 1 over this long after the cut (expo-out)
    dropAtCut: 30, // px the new shape starts lower at the cut, then floats back up
  },

  colourCarry: {
    before: 0.17, // colour starts blending this long before the cut…
    after: 0.37, // …and finishes this long after it
  },

  motionTrail: {
    copies: 4, // faint ghost copies drawn behind fast spins
    spacing: 0.3, // frames between copies
    strength: 0.22, // opacity of each copy at full speed
  },

  eyes: {
    blinks: [0.75, 2.35, 3.95, 5.45, 6.15],
    lookDuringWindUp: 0.08, // eyes glance toward the coming spin (fraction of radius)
  },

  idleFloat: { amplitude: 6, period: 2.5 },

  // CAMERA (values from reference video 1). zoom 1 = normal framing.
  camera: {
    // Pull-back reveal as the first avatar pops in
    intro: [
      { at: 0, zoom: 1.6 },
      { at: 0.7, zoom: 1.0, ease: 'expoOut' },
    ] as CameraMove[],
    // Repeated for every switch. Times are seconds RELATIVE TO THE CUT (negative = before it).
    eachSwitch: [
      { at: -0.74, zoom: 1.0, ease: 'inOutSine' }, // wind-up starts
      { at: 0, zoom: 1.12, ease: 'inCubic' }, // push in through the whip into the cut
      { at: 0.034, zoom: 1.3, ease: 'snap' }, // 1-frame punch on the cut
      { at: 0.17, zoom: 1.36, ease: 'outQuad' }, // keeps growing for 4 frames
      { at: 0.7, zoom: 1.0, ease: 'inOutCubic' }, // settles back (S-curve)
    ] as CameraMove[],
    drift: { zoomPerSecond: 0.008, sway: 6, swayPeriod: 5 },
  },
};
