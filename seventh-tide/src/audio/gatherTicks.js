// The small ticks of a hand at work while a gather is held.
import { gatherTick } from './cues/hands.js';

/** createGatherTicks(bus) -> (run, dt) */
export function createGatherTicks(bus) {
  let wait = 0;
  return (run, dt) => {
    wait -= dt;
    if (run.player.pose !== 'gather' || wait > 0) return;
    gatherTick(bus);
    wait = 0.17;
  };
}
