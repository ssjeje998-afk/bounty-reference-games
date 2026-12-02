// Hollin as you find it: a two-by-two deck, a ladder, and the Light on its tile.
import { newTile, keyOf } from '../build/grid.js';

/** The tiles of a new run. */
export function startTiles() {
  const tiles = {};
  for (const [gx, gz] of [[0, 0], [1, 0], [0, 1], [1, 1]]) {
    const t = newTile();
    t.deck = 1;
    t.hp = gx === 0 && gz === 0 ? 150 : 100;
    tiles[keyOf(gx, gz)] = t;
  }
  tiles['1,1'].edges.s = 'ladder';
  tiles['0,0'].edges.n = 'ladder';
  return tiles;
}
