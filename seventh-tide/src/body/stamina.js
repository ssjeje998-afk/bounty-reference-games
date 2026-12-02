// Stamina: sprinting, dodging, thrusting and deep water spend it; standing still gets it back.
import { inHeat } from './heat.js';

export const COST = { sprint: 13, dodge: 20, thrust: 8, throw: 12, brand: 10, chest: 5, swim: 6.5 };

/** Spend a lump if there is enough; false if not. */
export function spend(run, n) {
  const p = run.player;
  if (p.stamina < n * 0.6) return false;
  p.stamina = Math.max(0, p.stamina - n);
  p.restT = 0;
  return true;
}

/** Advance stamina by dt seconds; `drain` is what movement costs a second. Returns true when swimming on empty. */
export function stepStamina(run, dt, drain) {
  const p = run.player;
  p.restT += dt;
  p.wailT = Math.max(0, (p.wailT || 0) - dt);
  if (drain > 0) {
    p.stamina = Math.max(0, p.stamina - drain * dt);
    p.restT = 0;
  } else if (p.restT > 0.35) {
    const tired = (p.hunger < 20 ? 0.6 : 1) * (inHeat(run) ? 0.65 : 1) * (p.wailT > 0 ? 0.5 : 1);
    p.stamina = Math.min(100, p.stamina + dt * 24 * tired);
  }
  return p.depth > 1.3 && p.stamina <= 0;
}
