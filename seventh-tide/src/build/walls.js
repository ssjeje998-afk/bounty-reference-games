// What stands between two neighbouring points: a wall, a ladder or nothing.
import { gridOf, tileOf, EDGES, OPPOSITE } from './grid.js';

/** The edge letter crossed going from one tile to a neighbour, or null. */
export function edgeCrossed(ax, az, bx, bz) {
  const dx = gridOf(bx) - gridOf(ax);
  const dz = gridOf(bz) - gridOf(az);
  if (dx === 0 && dz === 0) return null;
  if (Math.abs(dx) >= Math.abs(dz)) return dx > 0 ? 'e' : 'w';
  return dz > 0 ? 's' : 'n';
}

/** The edge piece between a point and the next, seen from either side. */
export function edgePiece(run, ax, az, bx, bz) {
  const e = edgeCrossed(ax, az, bx, bz);
  if (!e) return null;
  const gx = gridOf(ax);
  const gz = gridOf(az);
  const here = tileOf(run, gx, gz);
  if (here && here.edges[e]) return here.edges[e];
  const there = tileOf(run, gx + EDGES[e][0], gz + EDGES[e][1]);
  return there ? there.edges[OPPOSITE[e]] : null;
}
