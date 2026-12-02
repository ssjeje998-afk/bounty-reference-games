// Mooring a punt: at the bank's edge, one at a time, with an empty hold.
import { groundAt } from '../world/terrain.js';
import { TILE } from '../build/grid.js';

export const PUNT_HP = 70;
export const HOLD = 12;

/** Why a punt cannot be moored on a tile, or null. */
export function moorBlock(run, gx, gz) {
  if (run.punt) return 'you have a punt';
  const g = groundAt(gx * TILE, gz * TILE);
  if (g > 0.3 || g < -1.4) return 'moor it at the bank edge';
  return null;
}

/** Put the punt on the ground there. */
export function moor(run, gx, gz) {
  run.punt = { x: gx * TILE, z: gz * TILE, yaw: Math.atan2(gx, gz), vx: 0, vz: 0, hp: PUNT_HP, aboard: false, hold: Array(HOLD).fill(null), afloat: false };
}
