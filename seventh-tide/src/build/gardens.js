// Gardens: trampled or not, and what stands in them every second dawn.
import { allTiles, TILE } from './grid.js';

const HEAVY = new Set(['rakecrab', 'brinehound', 'ebbstag', 'hermit', 'longshank']);

/** Mark gardens that something has walked on. */
export function tramplings(run) {
  if (!run.placed.garden || run.tick % 8) return;
  for (const [gx, gz, tile] of allTiles(run)) {
    if (tile.ground !== 'garden' || tile.trampled) continue;
    const hit = run.creatures.some((c) => HEAVY.has(c.kind) && c.mode !== 'dead' && Math.hypot(c.x - gx * TILE, c.z - gz * TILE) < 1);
    if (hit) { tile.trampled = true; run.events.push({ type: 'trampled', gx, gz }); }
  }
}

/** Dawn in the gardens: two clean nights make a crop. */
export function growGardens(run) {
  for (const [, , tile] of allTiles(run)) {
    if (tile.ground !== 'garden') continue;
    tile.grown = tile.trampled ? 0 : (tile.grown || 0) + 1;
    tile.trampled = false;
    if (tile.grown < 2) continue;
    tile.grown = 0;
    tile.turn = (tile.turn || 0) + 1;
    tile.stockItem = tile.turn % 3 ? 'samphire' : 'kelp';
    tile.stock = Math.min(6, tile.stock + 3);
  }
}
