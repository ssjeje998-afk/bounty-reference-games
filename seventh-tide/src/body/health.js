// Health: hurt, heal, and the slow mending of a fed and warm body.
import { modeOf } from './difficulty.js';
import { push, note } from '../run/events.js';
import { tally } from '../score/nightStats.js';

/** Hurt the player. from: a creature kind, 'cold', 'hunger', 'drowned' or 'worm'. Returns the damage done. */
export function hurt(run, n, from, quiet = false) {
  const p = run.player;
  if (run.over || n <= 0) return 0;
  const scaled = quiet ? n : n * modeOf(run).hurt;
  const before = p.health;
  p.health = Math.max(0, p.health - scaled);
  p.lastHurt = from;
  if (!quiet) {
    p.hurtT = 0.45;
    p.pose = 'hurt';
    p.poseT = 0;
    push(run, { type: 'hurt', n: Math.round(scaled), from, x: p.x, z: p.z });
    tally(run, 'damage', scaled);
    if (p.health < 25 && before >= 25) note(run, 'Badly hurt by ' + from + '.');
  }
  const w = run.stats.night;
  if (p.health < w.closest) w.closest = p.health;
  return scaled;
}

/** Heal the player. */
export function mend(run, n) {
  if (run.player.health > 0) run.player.health = Math.min(100, run.player.health + n);
}

/** Slow mending while fed and warm. */
export function stepMending(run, hours) {
  const p = run.player;
  p.tea = Math.max(0, (p.tea || 0) - hours);
  if (p.hunger > 35 && p.warmth > 30) mend(run, hours * (p.pose === 'sleep' ? 5 : 2.6) * (p.tea > 0 ? 2.2 : 1));
}
