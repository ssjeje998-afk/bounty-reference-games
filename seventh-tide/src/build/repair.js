// Repair: one driftwood puts forty health back into a tile.
import { tileOf, TILE } from './grid.js';
import { pieceById } from './catalog.js';
import { haveAtHand, spendAtHand } from '../inventory/store.js';
import { push } from '../run/events.js';

export const REPAIR_COST = { driftwood: 1 };

/** The most health a tile can have. */
export function fullHp(tile) {
  if (tile.deck) return 100 + 30 * (tile.deck - 1);
  const id = tile.ground || tile.fixture;
  return id ? pieceById[id].hp : 0;
}

/** Can this tile be mended from here? */
export function canRepair(run, gx, gz) {
  const tile = tileOf(run, gx, gz);
  if (!tile || tile.hp <= 0 || tile.hp >= fullHp(tile) - 1) return false;
  const p = run.player;
  return Math.hypot(gx * TILE - p.x, gz * TILE - p.z) < 5 && haveAtHand(run, REPAIR_COST);
}

/** Mend a tile. */
export function repair(run, gx, gz) {
  if (!canRepair(run, gx, gz)) return false;
  spendAtHand(run, REPAIR_COST);
  const tile = tileOf(run, gx, gz);
  tile.hp = Math.min(fullHp(tile), tile.hp + 40);
  push(run, { type: 'repaired', gx, gz });
  return true;
}

/** The most damaged tile within reach, or null. */
export function worstTile(run) {
  let best = null;
  for (const key of Object.keys(run.tiles)) {
    const [gx, gz] = key.split(',').map(Number);
    if (!canRepair(run, gx, gz)) continue;
    const share = run.tiles[key].hp / fullHp(run.tiles[key]);
    if (!best || share < best.share) best = { gx, gz, share };
  }
  return best;
}
