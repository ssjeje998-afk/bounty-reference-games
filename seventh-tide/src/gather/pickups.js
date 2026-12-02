// Dropped things: what creatures leave and what the player lets fall; walk over them to take them.
import { add } from '../inventory/belt.js';
import { newId } from '../world/dice.js';
import { surfaceAt } from '../build/deckHeight.js';
import { push } from '../run/events.js';
import { tally } from '../score/nightStats.js';

const REACH = 1.3;

/** Drop n of an item at a point. */
export function dropAt(run, item, n, x, z) {
  run.drops.push({ id: 'd' + newId(run), item, n, x, z, y: surfaceAt(run, x, z).y + 0.15, born: run.t });
}

/** Pick up what lies underfoot; drops drift off after a day. */
export function stepPickups(run) {
  const p = run.player;
  for (let i = run.drops.length - 1; i >= 0; i--) {
    const d = run.drops[i];
    if (run.t - d.born > 20) { run.drops.splice(i, 1); continue; }
    if (run.t - d.born < 0.03) continue;
    if (Math.hypot(d.x - p.x, d.z - p.z) > REACH || d.held > run.t) continue;
    const got = add(run, d.item, d.n);
    if (!got) continue;
    tally(run, 'gathered', got);
    push(run, { type: 'pickup', item: d.item, n: got, x: d.x, y: d.y + 0.4, z: d.z });
    d.n -= got;
    if (d.n <= 0) run.drops.splice(i, 1);
  }
}
