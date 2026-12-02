// What the keeper builds and where: decks above the next flood, a brazier, spikes and nets round the posts.
import * as cmd from '../run/commands.js';

const DECKS = [[0, 0], [1, 0], [0, 1], [1, 1]];
const RING = [[0, 2], [1, 2], [2, 1], [2, 0], [-1, 0], [-1, 1], [1, -1], [2, 2], [-1, 2], [2, -1], [-1, -1]];

/** Raise the lowest deck tile one level. */
export function raiseDeck(run) {
  const low = DECKS.slice().sort((a, b) => level(run, a) - level(run, b))[0];
  return cmd.place(run, 'deck', low[0], low[1]);
}

/** Put back a ladder the hounds took. */
export function mendLadder(run) {
  if (run.tiles['1,1'] && run.tiles['1,1'].deck && !run.tiles['1,1'].edges.s && cmd.place(run, 'ladder', 1, 1, 's')) return true;
  return !!(run.tiles['0,0'] && run.tiles['0,0'].deck && !run.tiles['0,0'].edges.n && cmd.place(run, 'ladder', 0, 0, 'n'));
}

const level = (run, [x, z]) => (run.tiles[x + ',' + z] ? run.tiles[x + ',' + z].deck : 0);

/** Put up the next defence that can be afforded. */
export function setDefences(run) {
  if (mendLadder(run)) return true;
  if (!run.placed.brazier && cmd.place(run, 'brazier', 1, 0)) return true;
  if (!run.placed.eeltrap && cmd.place(run, 'eeltrap', 3, 1)) return true;
  if (!run.placed.stove && (cmd.place(run, 'stove', 1, 0) || cmd.place(run, 'stove', 0, 1))) return true;
  if (cmd.atHand(run, 'driftwood') < 12) return false;
  for (const [x, z] of RING) if (run.placed.breakwater < 3 || !run.placed.breakwater ? cmd.place(run, 'breakwater', x, z) : false) return true;
  for (const [x, z] of RING) if (cmd.place(run, 'spikes', x, z)) return true;
  if (cmd.atHand(run, 'rope') < 6) return false;
  for (const [x, z] of RING) if (cmd.place(run, 'netfence', x, z)) return true;
  return false;
}
