// Poling: the punt goes where you push, glides a little, and only where there is water under it.
import { waterLevel } from '../tide/tideTable.js';
import { groundAt, WORLD_HALF } from '../world/terrain.js';
import { tileAt, DECK_Y } from '../build/grid.js';
import { turnToward } from '../world/bearing.js';
import { undertowPull } from '../tide/undertowPull.js';
import { FLOATS } from './board.js';

const SPEED = 5.2;
const PUSH = 2.6;
const GLIDE = 1.1;

/** May the punt lie at a point? */
function afloatAt(run, x, z, level) {
  if (Math.abs(x) > WORLD_HALF - 6 || Math.abs(z) > WORLD_HALF - 6) return false;
  const tile = tileAt(run, x, z);
  if (tile && tile.deck && level < DECK_Y[tile.deck] + FLOATS) return false;
  if (tile && (tile.ground === 'breakwater' || tile.ground === 'weir')) return false;
  return level - groundAt(x, z) >= FLOATS;
}

/** Move the punt and whoever is in it; returns the stamina this costs a second. */
export function pole(run, input, dt) {
  const b = run.punt;
  const p = run.player;
  const level = waterLevel(run);
  const m = Math.hypot(input.mx, input.mz);
  const moving = m > 0.1 && p.stamina > 1;
  const speed = SPEED * (run.weather.now === 'gale' ? 0.8 : 1) * (input.quiet ? 0.5 : 1) * (input.sprint && p.stamina > 20 ? 1.2 : 1);
  const k = Math.min(1, dt * (moving ? PUSH : GLIDE));
  b.vx += ((moving ? (input.mx / m) * speed : 0) - b.vx) * k;
  b.vz += ((moving ? (input.mz / m) * speed : 0) - b.vz) * k;
  const pull = undertowPull(run, level - groundAt(b.x, b.z));
  drift(run, b, (b.vx + pull.x * 0.4 + p.kx * 0.5) * dt, (b.vz + pull.z * 0.4 + p.kz * 0.5) * dt, level);
  const fade = Math.max(0, 1 - dt * 8);
  p.kx *= fade;
  p.kz *= fade;
  if (Math.hypot(b.vx, b.vz) > 0.4) b.yaw = turnToward(b.yaw, Math.atan2(b.vx, b.vz), dt * 2.6);
  if (moving && p.swingT <= 0.05 && p.throwT <= 0) p.yaw = turnToward(p.yaw, Math.atan2(input.mx, input.mz), dt * 10);
  Object.assign(p, { x: b.x, z: b.z, vx: b.vx, vz: b.vz, y: Math.max(level, groundAt(b.x, b.z)) + 0.22, depth: 0, onDeck: true, wading: false, quiet: !!input.quiet });
  run.stats.total.poled = (run.stats.total.poled || 0) + Math.hypot(b.vx, b.vz) * dt;
  return moving ? (input.sprint ? 11 : 1.5) : 0;
}

function drift(run, b, dx, dz, level) {
  if (afloatAt(run, b.x + dx, b.z + dz, level)) { b.x += dx; b.z += dz; return; }
  if (afloatAt(run, b.x + dx, b.z, level)) { b.x += dx; b.vz *= 0.5; return; }
  if (afloatAt(run, b.x, b.z + dz, level)) { b.z += dz; b.vx *= 0.5; return; }
  b.vx *= 0.3;
  b.vz *= 0.3;
}
