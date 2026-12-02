// The three dead beacons of the flats: where they stand, what lighting one does, and what it costs by day and by night.
import { isLampHour } from '../clock/lampHours.js';

export const BEACONS = {
  chapel: { id: 'chapel', name: 'Chapel Beacon', x: 92, z: -138, gift: 'longshanks keep to the north: one fewer each night' },
  wreck: { id: 'wreck', name: 'Corrie Beacon', x: 116, z: -28, gift: 'hound packs come one short' },
  farstake: { id: 'farstake', name: 'Far Stake Beacon', x: 156, z: 138, gift: 'the undertow comes wounded' },
};
export const BEACON_COST = { tallow: 1, driftwood: 3 };
export const BEACON_NIGHT_COST = { tallow: 2, driftwood: 4 };

/** The fuel a beacon takes now: wet wood at night takes more of both. */
export const beaconCost = (run) => (isLampHour(run.t) ? BEACON_NIGHT_COST : BEACON_COST);
