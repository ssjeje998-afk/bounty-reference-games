// The four grounds you can see from the fire: the clearing, the pinewood round it, the stream to the west and
// the flint scree to the east. Each says what grows there and how the ground is tinted.

export function nearBiomes() {
  return NEAR;
}

export const CLEARING_RADIUS = 15;
export const STREAM_HALF_WIDTH = 1.5;

/** The stream wanders north to south, west of the camp. */
export function streamCentreX(z) {
  return -19 + Math.sin(z * 0.11) * 3.2 + Math.sin(z * 0.047 + 1.3) * 2;
}

const NEAR = {
  streamBank: { key: 'streamBank', name: 'STREAM BANK', ground: [0.4, 0.38, 0.27], gives: 'fish, fiber', covers: (x, z) => Math.abs(x - streamCentreX(z)) < STREAM_HALF_WIDTH + 2.5 },
  flintScree: { key: 'flintScree', name: 'FLINT SCREE', ground: [0.42, 0.4, 0.4], gives: 'flint, quartz with a pick', covers: (x, z) => x > 17 && z > -16 && z < 14 && Math.hypot(x - 25, z + 1) < 11 },
  clearing: { key: 'clearing', name: 'THE CLEARING', ground: [0.36, 0.42, 0.2], gives: 'berries, fiber', covers: (x, z) => Math.hypot(x, z) < CLEARING_RADIUS },
  pinewood: { key: 'pinewood', name: 'PINEWOOD', ground: [0.2, 0.3, 0.17], gives: 'wood, resin', covers: () => true },
};
