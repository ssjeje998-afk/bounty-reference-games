// What a creature knows of the player this step.
import { litAt } from '../light/lightField.js';
import { daylight, hourOfDay } from '../clock/dayClock.js';
import { waterLevel } from '../tide/tideTable.js';
import { groundAt } from '../world/terrain.js';
import { giftOf } from '../gifts/table.js';
import { yawTo } from '../world/bearing.js';

/** The part of the senses that is the same for every creature this step. */
export function commonSenses(run) {
  const p = run.player;
  const level = waterLevel(run);
  const h = hourOfDay(run.t);
  return {
    px: p.x, pz: p.z, level, sea: level - groundAt(p.x, p.z), lit: litAt(run, p.x, p.z), light: daylight(run.t),
    night: h >= 17.8 || h < 5.6, day: daylight(run.t) > 0.5, still: Math.hypot(p.vx, p.vz) < 0.25 && p.swingT <= 0, quiet: p.quiet,
    notice: 1 - giftOf(run, 'quietcoat'), d: 0, yaw: 0, reach: false,
  };
}

/** Point the common senses at one creature. reach: could it touch the player (same footing, or water over the deck)? */
export function aimSenses(run, c, s) {
  const p = run.player;
  s.d = Math.hypot(p.x - c.x, p.z - c.z);
  s.yaw = yawTo(c.x, c.z, p.x, p.z);
  s.reach = !p.onDeck || s.level > p.y - 0.12;
  return s;
}
