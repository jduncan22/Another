/*
  CHAPTER 2 CUE SHEET — Teamwork Graph "signed out" hero (placeholder)
  All times are in SECONDS from the start of this chapter.
  Where things sit is in arrangement.ts; how they look is in chapter2.css and tokens.ts.
*/

export const chapter2 = {
  length: 5.0,

  title: {
    at: 0.15, // first letter starts rising
    letterGap: 0.033, // delay between letters (1 frame)
    wordGap: 0.1, // extra delay before the second word
    rise: 0.25, // how long each letter takes to rise into place
  },

  nodes: {
    at: 0.35, // first tile / person pops out from behind the title
    gap: 0.06, // delay between each one
    flyOut: 0.7, // how long each takes to reach its orbit
  },

  lines: {
    at: 1.1, // graph lines start fading in
    fade: 0.6,
  },

  orbit: {
    degreesPerSecond: 7, // inner ring turns clockwise, outer ring the other way
    bobAmount: 8, // px of gentle bobbing
  },

  camera: {
    pushIn: 1.06, // slow push-in from 1 to this over the whole chapter
  },
};
