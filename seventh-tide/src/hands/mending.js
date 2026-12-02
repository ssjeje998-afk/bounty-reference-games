// The mending post: the worst tile a little better every hour, a driftwood from the store for every forty.
import { WORK } from './roster.js';
import { effort } from './lightPost.js';
import { fullHp } from '../build/repair.js';
import { allTiles, TILE } from '../build/grid.js';

/** The tile in the worst state, or null when all are whole. */
function worst(run) {
  let best = null;
  for (const [gx, gz, tile] of allTiles(run)) {
    const full = fullHp(tile);
    if (!full || tile.hp <= 0 || tile.hp >= full - 0.5) continue;
    if (!best || tile.hp / full < best.share) best = { gx, gz, tile, full, share: tile.hp / full };
  }
  return best;
}

/** A driftwood for the next stretch of work: false when the store has none. */
function wooded(run, h) {
  if (h.wood > 0) return true;
  if (!run.store.driftwood) return false;
  run.store.driftwood -= 1;
  h.wood = WORK.mend.perWood;
  return true;
}

/** Mend for `hours`; returns the pose. */
export function mend(run, h, hours) {
  let due = WORK.mend.perHour * effort(h) * hours;
  let pose = 'idle';
  h.mark = null;
  while (due > 1e-9) {
    const w = worst(run);
    if (!w || !wooded(run, h)) return pose;
    const n = Math.min(due, h.wood, w.full - w.tile.hp);
    w.tile.hp += n;
    h.wood -= n;
    due -= n;
    if (w.tile.deck) h.mark = { x: w.gx * TILE, z: w.gz * TILE };
    pose = 'mend';
  }
  return pose;
}
