// Shelter: a roof is half of it, an awning a little less, each wall an eighth.
import { tileAt, tileOf, gridOf, EDGES, OPPOSITE } from './grid.js';

/** How sheltered a point is, 0..1. */
export function shelterAt(run, x, z) {
  const tile = tileAt(run, x, z);
  if (!tile || !tile.deck) return 0;
  let s = tile.roof ? (tile.roof === 'awning' ? 0.4 : 0.5) : 0;
  const gx = gridOf(x);
  const gz = gridOf(z);
  for (const e of Object.keys(EDGES)) if (wallOn(run, tile, gx, gz, e)) s += 0.125;
  return Math.min(1, s);
}

const wallOn = (run, tile, gx, gz, e) => {
  const near = tileOf(run, gx + EDGES[e][0], gz + EDGES[e][1]);
  return tile.edges[e] === 'wall' || (near && near.edges[OPPOSITE[e]] === 'wall');
};

/** Is there a wall between a point and something coming along yaw (the way it travels)? */
export function walledAgainst(run, x, z, yaw) {
  const tile = tileAt(run, x, z);
  if (!tile || !tile.deck) return false;
  const fx = -Math.sin(yaw);
  const fz = -Math.cos(yaw);
  const e = Math.abs(fx) > Math.abs(fz) ? (fx > 0 ? 'e' : 'w') : fz > 0 ? 's' : 'n';
  return !!wallOn(run, tile, gridOf(x), gridOf(z), e);
}
