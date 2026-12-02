// Ladders can be gnawed through: thirty health each, kept on the tile by edge.
import { EDGES, TILE, allTiles } from './grid.js';
import { push, warn, note } from '../run/events.js';

const LADDER_HP = 34;

/** The nearest ladder foot to a point: { gx, gz, edge, tile, x, z } or null. */
export function nearestLadder(run, x, z, reach) {
  let best = null;
  for (const [gx, gz, tile] of allTiles(run)) {
    for (const [edge, [dx, dz]] of Object.entries(EDGES)) {
      if (tile.edges[edge] !== 'ladder') continue;
      const lx = gx * TILE + dx * 1.2;
      const lz = gz * TILE + dz * 1.2;
      const d = Math.hypot(lx - x, lz - z);
      if (d < reach && (!best || d < best.d)) best = { gx, gz, edge, tile, x: lx, z: lz, d };
    }
  }
  return best;
}

/** Gnaw a ladder by n; true when it goes. */
export function gnawLadder(run, l, n) {
  l.tile.gnawed = l.tile.gnawed || {};
  l.tile.gnawed[l.edge] = (l.tile.gnawed[l.edge] || 0) + n;
  warn(run, 'ladder', 'Hounds are gnawing your ladder', 1.2);
  if (l.tile.gnawed[l.edge] < LADDER_HP) return false;
  l.tile.edges[l.edge] = null;
  l.tile.gnawed[l.edge] = 0;
  run.stats.night.lost += 1;
  note(run, 'Hounds took a ladder.');
  push(run, { type: 'broke', piece: 'ladder', gx: l.gx, gz: l.gz, edge: l.edge, by: 'brinehound' });
  return true;
}
