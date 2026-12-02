// Guarding the posts: stand over whatever is digging, where the spear reaches down between its plates.
import { allTiles, TILE } from '../build/grid.js';

/** The deck tile nearest to a digger as [x, z], or null when nothing digs. */
export function guardPost(run) {
  const digger = run.creatures.find((c) => c.mode === 'dig' && c.kind !== 'undertow' && Math.hypot(c.x - 1, c.z - 1) < 10);
  if (!digger) return null;
  let best = null;
  for (const [gx, gz, tile] of allTiles(run)) {
    if (!tile.deck) continue;
    const d = Math.hypot(digger.x - gx * TILE, digger.z - gz * TILE);
    if (!best || d < best.d) best = { d, at: [gx * TILE, gz * TILE] };
  }
  return best && best.at;
}
