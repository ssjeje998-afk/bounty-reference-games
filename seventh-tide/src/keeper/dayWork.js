// A day's gathering: walk to a place, work through its nodes, pick up what lies on the way.
import { rest, toward } from './legs.js';
import { placeForToday } from './dayPlan.js';
import { chooseNode } from './chooseNode.js';
import { nodeInReach } from '../gather/harvest.js';

const PATIENCE = 2.6;

/** The input for gathering, or null when there is nothing left worth a walk. */
export function dayWork(run, dt, mind) {
  const p = run.player;
  if (!mind.place || mind.placeTrip !== mind.day * 10 + mind.trips) { mind.place = placeForToday(run, mind.trips); mind.placeTrip = mind.day * 10 + mind.trips; mind.target = null; }
  const here = mind.place.id === 'hollin' ? 48 : mind.place.r + 14;
  if (!mind.target || mind.target.left <= 0 || mind.skip.has(mind.target.id)) {
    mind.target = chooseNode(run, mind.skip, mind.place.x, mind.place.z, here);
    mind.hold = 0;
  }
  const n = mind.target;
  if (!n) return null;
  if (Math.hypot(n.x - p.x, n.z - p.z) > 1.5) return toward(run, n.x, n.z, true);
  mind.hold += dt;
  if (run.events.some((e) => e.type === 'pickup')) { mind.hold = 0; mind.target = null; }
  if (run.events.some((e) => e.type === 'full')) mind.skip.add(n.id);
  if (mind.hold > PATIENCE || !nodeInReach(run)) { mind.skip.add(n.id); mind.target = null; }
  const i = rest();
  i.use = true;
  i.aimX = n.x;
  i.aimZ = n.z;
  return i;
}
