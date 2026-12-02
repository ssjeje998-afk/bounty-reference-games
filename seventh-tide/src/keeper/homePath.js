// The way home: round the deck to the nearest ladder, and up.
import { toward } from './legs.js';
import { TILE, EDGES, allTiles } from '../build/grid.js';

/** Every ladder as { out: [x, z] at its foot, in: [x, z] on its deck }. */
function ladders(run) {
  const list = [];
  for (const [gx, gz, tile] of allTiles(run)) {
    for (const [e, [dx, dz]] of Object.entries(EDGES)) {
      if (tile.edges[e] === 'ladder' && tile.deck) list.push({ out: [gx * TILE + dx * 2.3, gz * TILE + dz * 2.3], in: [gx * TILE, gz * TILE] });
    }
  }
  return list;
}

/** Walk home and climb. */
export function goUp(run, sprint) {
  const p = run.player;
  const all = ladders(run);
  if ((p.onDeck && p.depth < 0.4) || !all.length) return toward(run, 1, 1);
  all.sort((a, b) => Math.hypot(p.x - a.out[0], p.z - a.out[1]) - Math.hypot(p.x - b.out[0], p.z - b.out[1]));
  const l = all[0];
  const lined = Math.abs((p.x - l.out[0]) * (l.in[1] - l.out[1]) - (p.z - l.out[1]) * (l.in[0] - l.out[0])) < 1.2;
  if (lined && Math.hypot(p.x - l.in[0], p.z - l.in[1]) < 3.2) return toward(run, l.in[0], l.in[1]);
  const to = around(run, l.out);
  return toward(run, to[0], to[1], sprint);
}

/** Go round the deck instead of into its side. */
function around(run, to) {
  const p = run.player;
  const beside = p.x > -3.4 && p.x < 5.4 && p.z > -3.4 && p.z < 5.4;
  if (beside && Math.sign(p.z - 1) !== Math.sign(to[1] - 1)) return [p.x < 1 ? -3.3 : 5.3, p.z + Math.sign(to[1] - p.z) * 2];
  return to;
}
