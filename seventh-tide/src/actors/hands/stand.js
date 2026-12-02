// Where a hand's feet are: on its cask (afloat if the sea has it), in the punt's bow, or where the rules put it.
import { groundAt } from '../../world/terrain.js';
import { CASK_TOP } from './cask.js';

const DRAUGHT = 0.3;
// In the bow, on the fore basket, facing aft: Ansa poles from amidships.
const BOW = 1.18;

/** stand(hand, run, time, waterY) -> { x, y, z, yaw, cask: the cask's foot or null, wet } */
export function stand(h, run, time, waterY) {
  const yaw = h.yaw || 0;
  if (h.state === 'waiting') {
    const bed = groundAt(h.x, h.z);
    const wet = waterY > bed + 0.05;
    const foot = waterY - DRAUGHT > bed ? waterY - DRAUGHT + Math.sin(time * 1.5 + h.x) * 0.04 : bed;
    return { x: h.x, y: foot + CASK_TOP, z: h.z, yaw, cask: foot, wet };
  }
  const boat = run.punt;
  if (h.state === 'aboard' && boat) {
    const bed = groundAt(boat.x, boat.z) + 0.12;
    const y = waterY > bed ? waterY + Math.sin(time * 1.4) * 0.03 : bed;
    return { x: boat.x + Math.sin(boat.yaw) * BOW, y: y + 0.08, z: boat.z + Math.cos(boat.yaw) * BOW, yaw: boat.yaw + Math.PI, cask: null, wet: false };
  }
  return { x: h.x, y: h.y, z: h.z, yaw, cask: null, wet: h.state === 'following' && waterY > h.y + 0.05 };
}
