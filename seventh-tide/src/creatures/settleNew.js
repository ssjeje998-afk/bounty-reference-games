// The day's gentle creatures and the channel's own: herds, silthoppers and the ropefish under the crossing.
import { makeCreature } from './make.js';
import { groundAt } from '../world/terrain.js';
import { between } from '../world/dice.js';

const HERDS = [[-46, -18], [52, -62], [-70, 48], [64, 24], [10, -92]];
const HOLES = [[24, 22], [-26, 20], [30, -18], [-18, -30], [40, 8], [-40, 4]];
const CROSSING = [[18, 57], [-26, 75], [78, 58]];

/** Put them where they live for the day. */
export function settleGentle(run, day) {
  const [hx, hz] = HERDS[(run.seed + day) % HERDS.length];
  const n = 3 + ((run.seed + day) % 2);
  for (let i = 0; i < n; i++) makeCreature(run, 'ebbstag', hx + between(run, -7, 7), hz + between(run, -7, 7), { daily: true });
  for (const [x, z] of HOLES) {
    const px = x + between(run, -5, 5);
    const pz = z + between(run, -5, 5);
    if (groundAt(px, pz) > -1.5) makeCreature(run, 'mudskip', px, pz, { daily: true });
  }
  if (day < 3) return;
  const [rx, rz] = CROSSING[(run.seed + day) % CROSSING.length];
  makeCreature(run, 'ropefish', rx, rz, { daily: true, mode: 'lurk' });
}
