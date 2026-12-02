// Gathering: hold use on a node; each full hold gives one load.
import { NODE_KINDS } from './nodeKinds.js';
import { giftOf } from '../gifts/table.js';
import { worn } from '../inventory/wear.js';
import { add } from '../inventory/belt.js';
import { groundAt } from '../world/terrain.js';
import { waterLevel } from '../tide/tideTable.js';
import { push, warn, note } from '../run/events.js';
import { tally } from '../score/nightStats.js';

export const REACH = 1.9;

/** The nearest node with something left, within reach, or null. */
export function nodeInReach(run) {
  const p = run.player;
  const afloat = run.punt && run.punt.aboard;
  let best = null;
  let bd = REACH;
  for (const n of run.nodes) {
    if (n.left <= 0) continue;
    const dx = n.x - p.x;
    if (dx > REACH || dx < -REACH) continue;
    const d = Math.hypot(dx, n.z - p.z);
    if (d < bd && !(afloat && waterLevel(run) - groundAt(n.x, n.z) > 0.9)) { bd = d; best = n; }
  }
  return best;
}

/** Hold use on a node for dt seconds. Returns true while gathering. */
export function harvest(run, node, dt) {
  const p = run.player;
  const kind = NODE_KINDS[node.kind];
  if (p.depth > 1.2) return false;
  if (p.gatherId !== node.id) { p.gatherId = node.id; p.gatherT = 0; }
  p.gatherT += dt * (worn(run, 'gloves') ? 1.45 : 1) * (1 + giftOf(run, 'surehands'));
  if (p.pose !== 'gather') { p.pose = 'gather'; p.poseT = 0; }
  if (p.gatherT < kind.secs) return true;
  p.gatherT = 0;
  const y = groundAt(node.x, node.z) + 0.6;
  const got = add(run, node.kind, kind.gives);
  if (!got) {
    warn(run, 'full', 'No room on the belt for ' + node.kind, 0.4);
    push(run, { type: 'full', item: node.kind });
    return false;
  }
  node.left -= 1;
  tally(run, 'gathered', got);
  run.stats.total.items[node.kind] = (run.stats.total.items[node.kind] || 0) + got;
  if (!run.seen[node.kind]) { run.seen[node.kind] = true; note(run, 'First ' + node.kind + '.'); }
  push(run, { type: 'pickup', item: node.kind, n: got, x: node.x, y, z: node.z });
  return true;
}

/** How far along the present hold is, 0..1. */
export function gatherShare(run) {
  const p = run.player;
  if (p.pose !== 'gather' || !p.gatherId) return 0;
  const n = run.nodes.find((k) => k.id === p.gatherId);
  return n ? Math.min(1, p.gatherT / NODE_KINDS[n.kind].secs) : 0;
}
