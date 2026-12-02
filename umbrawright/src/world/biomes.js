// The grounds of the world, gathered from the two files under biomes/: four round the camp and four further
// south. Each says what grows there and how the ground is tinted; biomeAt() names the ground under a point.
import { farBiomes } from './biomes/theFourFarGroundsToTheSouth.js';
import { CLEARING_RADIUS, STREAM_HALF_WIDTH, nearBiomes, streamCentreX } from './biomes/theFourGroundsRoundTheCamp.js';

export function biomeAt(x, z) {
  for (const biome of IN_ORDER) if (biome.covers(x, z)) return biome;
  return BIOMES.pinewood;
}

export { CLEARING_RADIUS, STREAM_HALF_WIDTH, streamCentreX };
export const WORLD_RADIUS = 46;

const near = nearBiomes();
const far = farBiomes();

export const BIOMES = { clearing: near.clearing, pinewood: near.pinewood, streamBank: near.streamBank, flintScree: near.flintScree, ...far };

/** The stream and the scree win where they cross another ground; the pinewood is whatever is left. */
const IN_ORDER = [near.streamBank, near.flintScree, ...Object.values(far), near.clearing, near.pinewood];

export function isInStream(x, z) {
  return Math.abs(x - streamCentreX(z)) < STREAM_HALF_WIDTH;
}
