// Where each post is stood on the home deck, two hands at one post side by side.
import { tileAt } from '../build/grid.js';
import { waterLevel } from '../tide/tideTable.js';

const SPOTS = {
  light: { x: 1.15, z: 0.95, yaw: -2.2 },
  guard: { x: 2.6, z: 2.65, yaw: 0.78 },
  nets: { x: 0.3, z: 2.7, yaw: 0 },
  mend: { x: 2.65, z: -0.5, yaw: 1.6 },
  rest: { x: 2.4, z: 1.1, yaw: 2.4 },
};
const APART = 0.75;

/** { x, z, yaw } of a hand's place; beside the Light if its own boards are gone. */
export function spotOf(run, h) {
  const at = h.post === 'mend' && h.mark ? { x: h.mark.x, z: h.mark.z } : SPOTS[h.post];
  const before = run.hands.filter((k) => k.state === 'home' && k.post === h.post);
  const x = at.x - Math.max(0, before.indexOf(h)) * APART;
  const tile = tileAt(run, x, at.z);
  if (tile && tile.deck) return { x, z: at.z, yaw: at.yaw };
  return { x: 0.75, z: 0.8, yaw: waterLevel(run) > 0 ? 0 : 0.8 };
}
