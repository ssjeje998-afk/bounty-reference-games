// Pitching a tile: mended whole, and the sea and the claws take half of it from then on.
import { tileOf, TILE } from './grid.js';
import { fullHp } from './repair.js';
import { supply, useSupply } from '../craft/supplies.js';
import { push } from '../run/events.js';

/** Can this tile be pitched from here? */
export function canPitch(run, gx, gz) {
  const tile = tileOf(run, gx, gz);
  if (!tile || !tile.deck || tile.pitched || !supply(run, 'pitch')) return false;
  return Math.hypot(gx * TILE - run.player.x, gz * TILE - run.player.z) < 5;
}

/** Pitch a tile. */
export function pitchTile(run, gx, gz) {
  if (!canPitch(run, gx, gz) || !useSupply(run, 'pitch')) return false;
  const tile = tileOf(run, gx, gz);
  tile.pitched = true;
  tile.hp = fullHp(tile);
  push(run, { type: 'pitched', gx, gz });
  return true;
}
