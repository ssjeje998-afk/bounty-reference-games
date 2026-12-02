// The walk between Hollin and a place: how long it takes and how long the way stays open.
import { groundAt } from '../../world/terrain.js';
import { HOURS_PER_SECOND } from '../../clock/dayClock.js';
import { levelOn } from '../../hud/read/tideRead.js';

const WALK = 4.2;
const THIGH = 0.8;

/** walkSum(run, place, day, hour) -> { walk, low, shutsAt, spare } seconds, ground, hour after dawn, seconds */
export function walkSum(run, place, day, hour) {
  const far = Math.hypot(place.x, place.z);
  let low = 9;
  for (let i = 0; i <= 30; i++) low = Math.min(low, groundAt((place.x * i) / 30, (place.z * i) / 30));
  let shutsAt = 24;
  for (let h = 9; h <= 24; h += 0.1) if (levelOn(run, day, h) - low > THIGH) { shutsAt = h; break; }
  const walk = far / WALK;
  return { walk, low, shutsAt, spare: (shutsAt - hour) / HOURS_PER_SECOND - walk };
}
