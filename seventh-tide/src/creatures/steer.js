// Steering: walk toward a point round what blocks this creature, turn, wander and fly.
import { tileAt, DECK_Y } from '../build/grid.js';
import { isNet } from '../build/nets.js';
import { weirHolds } from '../build/traps.js';
import { edgePiece } from '../build/walls.js';
import { litAt, fireHolds } from '../light/lightField.js';
import { waterLevel } from '../tide/tideTable.js';
import { groundAt, WORLD_HALF } from '../world/terrain.js';
import { turnToward, yawTo } from '../world/bearing.js';
import { between } from '../world/dice.js';

const FAN = [0, 0.5, -0.5, 1.0, -1.0, 1.6, -1.6, 2.3, -2.3];
const LAMPLIT = 0.3;

/** May this creature stand at a point? opts: minDepth, maxDepth, solid, net, shun (light), fire. */
export function mayStand(run, c, x, z, opts) {
  if (Math.abs(x) > WORLD_HALF - 4 || Math.abs(z) > WORLD_HALF - 4) return false;
  const level = waterLevel(run);
  const tile = tileAt(run, x, z);
  if (tile) {
    if (opts.solid && tile.deck && level < DECK_Y[tile.deck] - 0.25) return false;
    if (opts.net && isNet(tile)) return false;
    if (opts.solid && tile.ground === 'breakwater') return false;
  }
  if (opts.minDepth !== undefined || opts.maxDepth !== undefined) {
    const depth = level - groundAt(x, z);
    if (opts.minDepth !== undefined && depth < opts.minDepth) return false;
    if (opts.maxDepth !== undefined && depth > opts.maxDepth) return false;
  }
  if (opts.solid && edgePiece(run, c.x, c.z, x, z) === 'wall') return false;
  if (opts.shun) {
    const b = litAt(run, x, z);
    if (b > LAMPLIT && b >= litAt(run, c.x, c.z)) return false;
  }
  return !(opts.fire && fireHolds(run, x, z) && !fireHolds(run, c.x, c.z));
}

/** Step toward (tx, tz). Returns false when nothing in the fan is open. */
export function go(run, c, tx, tz, speed, dt, opts = {}) {
  const d = Math.hypot(tx - c.x, tz - c.z);
  if (d < 0.25) return true;
  const goal = yawTo(c.x, c.z, tx, tz);
  const look = Math.max(0.7, speed * dt * 2);
  for (const a of FAN) {
    const yaw = goal + a * (c.side || 1);
    if (!mayStand(run, c, c.x + Math.sin(yaw) * look, c.z + Math.cos(yaw) * look, opts)) continue;
    c.yaw = turnToward(c.yaw, yaw, dt * (opts.slow ? 2 : opts.stride ? 2.6 : 6));
    const slow = opts.minDepth !== undefined && !opts.maxDepth && weirHolds(run, c.x, c.z) ? 0.5 : 1;
    const v = Math.min(speed * slow, d / dt);
    c.x += Math.sin(yaw) * v * dt;
    c.z += Math.cos(yaw) * v * dt;
    c.gait = speed;
    return true;
  }
  return false;
}

/** Turn in place. */
export function face(c, x, z, dt, rate) {
  c.yaw = turnToward(c.yaw, yawTo(c.x, c.z, x, z), dt * rate);
}

/** Amble between points round (cx, cz). */
export function wander(run, c, cx, cz, r, speed, dt, opts) {
  if (c.wx === undefined || c.wT <= 0 || Math.hypot(c.wx - c.x, c.wz - c.z) < 1) {
    c.wx = cx + between(run, -r, r);
    c.wz = cz + between(run, -r, r);
    c.wT = between(run, 3, 8);
    c.mode = c.mode === 'lurk' ? 'lurk' : 'roam';
  }
  c.wT -= dt;
  if (!go(run, c, c.wx, c.wz, speed, dt, opts)) c.wT = 0;
}

/** Fly toward a point at a height. */
export function fly(c, tx, tz, speed, high, dt) {
  const d = Math.hypot(tx - c.x, tz - c.z);
  if (d > 0.1) {
    c.yaw = turnToward(c.yaw, yawTo(c.x, c.z, tx, tz), dt * 4);
    const v = Math.min(speed, d / dt);
    c.x += ((tx - c.x) / d) * v * dt;
    c.z += ((tz - c.z) / d) * v * dt;
  }
  c.high = (c.high || high) + (high - (c.high || high)) * Math.min(1, dt * 1.8);
}
