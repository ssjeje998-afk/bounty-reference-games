// A castaway is on the flats from the dawn of its day, waving, until somebody comes.
import { HANDS, HAND_HP } from './roster.js';
import { groundAt } from '../world/terrain.js';

/** One hand as the run keeps it. */
export const newHand = (h) => ({
  id: h.id, state: 'waiting', hp: HAND_HP, post: 'rest', x: h.x, y: groundAt(h.x, h.z), z: h.z, yaw: Math.atan2(-h.x, -h.z),
  pose: 'wave', poseT: 0, cool: 0, fed: true, hungry: 0, aim: null, mark: null, work: 0, hurtT: 0,
});

/** Put every castaway of this day or before on the flats. */
export function arriveHands(run, day) {
  for (const h of HANDS) if (h.day <= day && !run.hands.some((k) => k.id === h.id)) run.hands.push(newHand(h));
}
