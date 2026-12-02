// Wading: the deeper the water, the slower the legs, until you are swimming.
export const ANKLE = 0.35;
export const THIGH = 0.8;
export const CHEST = 1.3;

/** Share of the walking speed left at a depth. */
export function wadeFactor(depth) {
  if (depth < ANKLE) return 1;
  if (depth < THIGH) return 0.74;
  if (depth < CHEST) return 0.5;
  return 0.44;
}

/** 'dry' | 'ankle' | 'thigh' | 'chest' | 'swim' */
export function wadeName(depth) {
  if (depth < 0.06) return 'dry';
  if (depth < ANKLE) return 'ankle';
  if (depth < THIGH) return 'thigh';
  if (depth < CHEST) return 'chest';
  return 'swim';
}
