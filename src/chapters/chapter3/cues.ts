/*
  CHAPTER 3 CUE SHEET — thinking → bloom → face → spin → laptop drop (placeholder art)
  All times are in SECONDS from the start of this chapter.
*/

export const chapter3 = {
  length: 7.6,

  avatarSize: 170, // radius in px

  thinking: {
    pulseEvery: 0.8, // each dot pulses once per this many seconds
    dotDelay: 0.13, // the next dot pulses this much later
  },

  bloom: {
    at: 1.4, // dots fly out into petals while the avatar spins once
    duration: 0.8,
    petalDrift: 22, // degrees per second the open bloom keeps turning
  },

  unbloom: {
    at: 2.9, // petals fold back into three dots
    duration: 0.6,
  },

  formFace: {
    at: 3.5, // the outer dots stretch into eyes, the middle one becomes the smile
    duration: 0.35,
  },

  spin: {
    at: 3.95,
    windUp: 0.3,
    windUpAngle: -12,
    pause: 0.05,
    whip: 0.3,
    land: 0.45,
    turns: 1,
  },

  // Prop drop + camera punch (recipe B from reference video 1)
  laptop: {
    at: 5.05, // laptop appears in the top-right corner and flies in
    flyIn: 0.43,
    hover: 0.1,
    fall: 0.17, // gravity fall into the avatar's hands
    punchPeak: 1.68, // camera jumps to this in 1 frame on contact…
    punchMax: 1.9, // …keeps growing to this…
    punchGrow: 0.13,
    punchHold: 0.17, // …holds (the avatar winks)…
    settleTo: 1.22, // …then settles to this closer framing
    settle: 0.5,
  },

  eyes: {
    blinks: [4.9, 6.9],
    wink: 5.9, // right eye wink during the punch hold
  },

  idleFloat: { amplitude: 6, period: 2.6 },
};
