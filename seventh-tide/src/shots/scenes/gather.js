// Day three in a passing rain: clams dug from the bed west of home, and a net fence put up across the hounds' way in.
import { play, stageRun } from '../stage.js';
import { show } from '../frame.js';
import { place } from '../../build/placement.js';

const WOOD = { x: -12, z: 6.3 };
const FENCE = { gx: -5, gz: 3 };

export function gather(game) {
  const run = stageRun({
    seed: 93, night: 3, hour: 13.6, dress: 3,
    belt: [['driftwood', 3], ['rope', 4], ['clam', 3], ['reed', 5]], gear: { ironspear: true },
    player: { x: WOOD.x + 0.9, z: WOOD.z + 0.5, yaw: -2.0, health: 86, hunger: 63, warmth: 71, lampFuel: 4.6 },
    weather: { now: 'rain', next: 'clear', wind: 7, windYaw: 0.8, rain: 0.45, fog: 0.05 },
  });
  play(run, 0.3);
  run.events.length = 0;
  play(run, 1.97, { use: true });
  const p = run.player;
  // the fence went up two seconds before the clams came out, so its cost has floated off and its slip still hangs
  const each = (r, i, n) => { if (i === n - 68) place(r, 'netfence', FENCE.gx, FENCE.gz); };
  show(game, run, { yaw: Math.atan2(-p.x, -p.z) + 0.4, pitch: 0.24, dist: 8, fov: 44, height: 0.9, lean: 0.3, mode: 'quiet', settle: 3, each });
}
