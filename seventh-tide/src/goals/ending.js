// The end: the Light broken, the Light dark when the fleet comes, or the seventh tide kept.
import { canBurn } from '../light/greatLight.js';
import { die } from '../body/death.js';
import { push, note } from '../run/events.js';

export const FLEET_AT = 24 * 7;

/** Check for an ending. */
export function stepEnding(run) {
  if (run.over) return;
  if (run.light.hp <= 0) { die(run, 'light'); return; }
  if (run.endless || run.t < FLEET_AT) return;
  if (!canBurn(run)) { die(run, 'dark'); return; }
  run.over = { won: true, cause: 'The salt fleet found the channel by your light.', hint: 'Seven tides kept.', t: run.t };
  note(run, 'The fleet is in. Seven tides kept.');
  push(run, { type: 'over', won: true });
}

/** Keep going after the seventh tide. */
export function keepOn(run) {
  if (!run.over || !run.over.won) return false;
  run.over = null;
  run.endless = true;
  return true;
}
