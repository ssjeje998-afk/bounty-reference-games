// What a piece costs on a given tile: raising a deck costs more each level.
import { pieceById } from './catalog.js';
import { tileOf } from './grid.js';

const RAISE = [1, 1.4, 2];

/** needs = { item: n } for a piece on a tile. */
export function costOf(run, id, gx, gz) {
  const piece = pieceById[id];
  if (id !== 'deck') return piece.needs;
  const tile = tileOf(run, gx, gz);
  const k = RAISE[tile ? Math.min(2, tile.deck) : 0];
  return Object.fromEntries(Object.entries(piece.needs).map(([item, n]) => [item, Math.ceil(n * k)]));
}
