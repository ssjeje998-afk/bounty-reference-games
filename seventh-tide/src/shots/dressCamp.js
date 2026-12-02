// Build a keeper's camp the way a run of some nights would, through the same placement rules, with full stores.
import { place } from '../build/placement.js';
import { pieceById } from '../build/catalog.js';
import { claimTile } from '../build/grid.js';

const PLAN = [
  [1, 'deck', -1, 0], [1, 'deck', -1, 1], [1, 'deck', 2, 0], [1, 'deck', 2, 1],
  [1, 'wall', -1, 0, 'w'], [1, 'wall', -1, 1, 'w'], [1, 'wall', -1, 0, 'n'], [1, 'roof', -1, 0], [1, 'bunk', -1, 1], [1, 'bench', -1, 0],
  [1, 'lamppost', 2, 1], [1, 'brazier', 1, 0], [1, 'smokerack', 1, 1],
  [2, 'netfence', -1, 3], [2, 'netfence', 0, 3], [2, 'spikes', 5, 1], [2, 'bell', 2, 0], [3, 'eeltrap', -2, 4], [6, 'kite', 0, 1],
  [4, 'netfence', -2, 3], [4, 'netfence', -3, 3], [4, 'gate', 1, 3], [4, 'awning', 2, 0], [4, 'crabpot', -5, 5], [4, 'weir', -5, 4],
  [5, 'lamppost', -3, 1], [5, 'spikes', 5, 0], [5, 'deck', -2, 0], [5, 'chest', -2, 0], [6, 'deck', -2, 1], [6, 'stormrod', -2, 1], [6, 'horn', -3, 0],
];
const PLENTY = { sailcloth: 99, cork: 99, tar: 99, salt: 99, bone: 99, coal: 99, amber: 99, driftwood: 99, reed: 99, clay: 99, rope: 99, iron: 99, glass: 99, hide: 99, shell: 99, feather: 99, tallow: 99 };

/** Put up the pieces a keeper would have by a given night, and raise the home decks for nights past the third. */
export function dressCamp(run, night) {
  const keep = { x: run.player.x, z: run.player.z, store: run.store, stats: JSON.stringify(run.stats) };
  run.store = { ...PLENTY };
  const set = (id, gx, gz, edge) => {
    run.player.x = gx * 2;
    run.player.z = gz * 2;
    if (!place(run, id, gx, gz, edge || null)) forced(run, id, gx, gz, edge);
  };
  for (const [from, id, gx, gz, edge] of PLAN) if (from <= night) set(id, gx, gz, edge);
  if (night >= 4) for (const k of ['0,0', '1,0', '0,1', '1,1', '-1,0', '-1,1']) raise(run, k, 2);
  if (night >= 7) for (const k of ['0,0', '1,0', '0,1', '1,1']) raise(run, k, 3);
  for (const t of Object.values(run.tiles)) if (t.fixture === 'lamppost' || t.fixture === 'brazier') { t.fuel = 9; t.lit = true; }
  run.store = keep.store;
  run.stats = JSON.parse(keep.stats);
  run.player.x = keep.x;
  run.player.z = keep.z;
  run.events.length = 0;
}

function raise(run, key, level) {
  const t = run.tiles[key];
  if (t && t.deck) t.deck = Math.max(t.deck, level);
}

function forced(run, id, gx, gz, edge) {
  const t = claimTile(run, gx, gz);
  const piece = pieceById[id];
  if (piece.kind === 'deck') t.deck = Math.max(1, t.deck);
  else if (piece.kind === 'edge') t.edges[edge || 's'] = id;
  else if (piece.kind === 'roof') t.roof = true;
  else if (piece.kind === 'fixture') t.fixture = id;
  else t.ground = id;
  t.hp = t.hp || piece.hp;
}
