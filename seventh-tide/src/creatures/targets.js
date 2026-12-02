// What creatures go for besides you: posts, traps and smoke racks.
import { allTiles, TILE } from '../build/grid.js';

/** The nearest standing deck, or ground piece if no deck is in reach: { gx, gz, d } or null. */
export function nearestTile(run, x, z, reach = 80) {
  let best = null;
  for (const [gx, gz, tile] of allTiles(run)) {
    if (!tile.deck && !tile.ground) continue;
    const d = Math.hypot(gx * TILE - x, gz * TILE - z) + (tile.deck ? 0 : 3);
    if (d < reach && (!best || d < best.d)) best = { gx, gz, d };
  }
  return best;
}

/** A smoke rack with something on it and no roof, or null. */
export function openRack(run) {
  for (const [gx, gz, tile] of allTiles(run)) {
    if (tile.fixture === 'smokerack' && tile.stock > 0 && !tile.roof) return { gx, gz };
  }
  return null;
}
