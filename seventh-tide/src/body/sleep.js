// Sleep: on a bunk the hours run six times as fast, until something comes near or the water does.
import { push } from '../run/events.js';
import { tileAt } from '../build/grid.js';
import { waterLevel } from '../tide/tideTable.js';
import { DECK_Y } from '../build/grid.js';

export const SLEEP_RATE = 6;
const HOSTILE = new Set(['stalk', 'circle', 'tell', 'strike', 'dig', 'steal']);

/** Lie down if the tile has a bunk. */
export function sleep(run) {
  const p = run.player;
  const tile = tileAt(run, p.x, p.z);
  if (!tile || tile.fixture !== 'bunk') return false;
  if (run.over || wakeCause(run)) return false;
  p.pose = 'sleep';
  p.poseT = 0;
  return true;
}

/** Why a sleeper would wake now, or null. */
export function wakeCause(run) {
  const p = run.player;
  for (const c of run.creatures) {
    if (c.mode === 'dead' || !HOSTILE.has(c.mode)) continue;
    const near = c.kind === 'longshank' ? 18 : 15;
    if (Math.hypot(c.x - p.x, c.z - p.z) < near) return 'something is close';
  }
  const tile = tileAt(run, p.x, p.z);
  if (tile && waterLevel(run) > DECK_Y[tile.deck] - 0.05) return 'water over the deck';
  if (p.warmth < 18) return 'the cold';
  return null;
}

/** Wake a sleeper when there is cause. */
export function stepSleep(run) {
  const p = run.player;
  if (p.pose !== 'sleep') return;
  const why = wakeCause(run);
  if (!why) return;
  p.pose = 'idle';
  p.poseT = 0;
  push(run, { type: 'warn', text: 'You wake: ' + why });
}
