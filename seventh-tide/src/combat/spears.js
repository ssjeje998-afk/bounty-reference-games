// The three spears: wood, iron for weight, antler for reach. Taking up the spear again changes between them.
import { push } from '../run/events.js';

export const SPEARS = {
  wood: { name: 'Wooden spear', power: 1, reach: 0 },
  iron: { name: 'Iron spear', power: 1.55, reach: 0, gear: 'ironspear' },
  antler: { name: 'Antler spear', power: 1.25, reach: 1.0, gear: 'antlerspear' },
};

/** The spears owned, in order. */
export const spearsOwned = (run) => Object.keys(SPEARS).filter((s) => !SPEARS[s].gear || run.gear[SPEARS[s].gear]);

/** The spear in the hand: the one chosen, or the best owned. */
export function spearHeld(run) {
  const own = spearsOwned(run);
  return own.includes(run.spear) ? run.spear : own.includes('iron') ? 'iron' : own[own.length - 1];
}

/** Change to the next spear owned. */
export function nextSpear(run) {
  const own = spearsOwned(run);
  if (own.length < 2) return false;
  run.spear = own[(own.indexOf(spearHeld(run)) + 1) % own.length];
  push(run, { type: 'tool', tool: 'spear', spear: run.spear });
  return true;
}
