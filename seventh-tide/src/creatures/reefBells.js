// The Glass Reef by day: tidebells that stay in its pools.
import { makeCreature } from './make.js';
import { placeById } from '../world/places.js';
import { between } from '../world/dice.js';

/** Put bells in the reef pools and a keener on the Whale Road for the day. */
export function settleFar(run, day) {
  const reef = placeById.glassreef;
  const n = day > 2 ? 3 : 2;
  for (let i = 0; i < n; i++) makeCreature(run, 'tidebell', reef.x + between(run, -16, 16), reef.z + between(run, -16, 16), { daily: true });
  const road = placeById.whaleroad;
  if (day > 1) makeCreature(run, 'keener', road.x + between(run, -14, 14), road.z + between(run, -14, 14), { daily: true, mode: 'idle' });
}
