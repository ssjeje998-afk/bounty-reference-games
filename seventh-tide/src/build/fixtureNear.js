// Find the nearest standing fixture of a kind.
import { allTiles, TILE } from './grid.js';

/** { gx, gz, tile, d } of the nearest fixture of `kind` within `reach` of the player (or of a point), or null. */
export function fixtureNear(run, kind, reach, x = run.player.x, z = run.player.z) {
  let best = null;
  for (const [gx, gz, tile] of allTiles(run)) {
    if (tile.fixture !== kind) continue;
    const d = Math.hypot(gx * TILE - x, gz * TILE - z);
    if (d <= reach && (!best || d < best.d)) best = { gx, gz, tile, d };
  }
  return best;
}
