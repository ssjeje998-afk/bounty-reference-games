// Moving Ansa: walking, wading, swimming, dodging, climbing ladders, and being carried by the current.
import { walkSpeed, wadePace, SPRINT, WALK } from '../body/pace.js';
import { worn } from '../inventory/wear.js';
import { weirHolds } from '../build/traps.js';
import { pole } from '../punt/pole.js';
import { undertowPull } from '../tide/undertowPull.js';
import { surfaceAt } from '../build/deckHeight.js';
import { edgePiece } from '../build/walls.js';
import { waterLevel } from '../tide/tideTable.js';
import { groundAt, WORLD_HALF } from '../world/terrain.js';
import { COST } from '../body/stamina.js';
import { turnToward } from '../world/bearing.js';
import { tileAt } from '../build/grid.js';
import { push } from '../run/events.js';

const STEP_UP = 0.6;
const FLOAT = 1.2;

/** Can the feet go from here to there? A dodge keeps its feet: it stops at the edge of a deck. */
function open(run, x, z, level) {
  if (Math.abs(x) > WORLD_HALF - 5 || Math.abs(z) > WORLD_HALF - 5) return false;
  const p = run.player;
  const edge = edgePiece(run, p.x, p.z, x, z);
  if (edge === 'wall') return false;
  const to = surfaceAt(run, x, z).y;
  if (p.dodgeT > 0 && p.onDeck && to < p.y - STEP_UP) return false;
  const from = p.depth > 1.3 ? level : Math.max(p.y, level - FLOAT + 0.35);
  return to <= from + STEP_UP || edge === 'ladder';
}

/** Move for dt seconds; returns the stamina this costs a second. */
export function movePlayer(run, input, dt) {
  if (run.punt && run.punt.aboard) return pole(run, input, dt);
  const p = run.player;
  const level = waterLevel(run);
  const here = surfaceAt(run, p.x, p.z);
  p.depth = Math.max(0, level - here.y);
  const m = Math.hypot(input.mx, input.mz);
  const moving = m > 0.1 && p.pose !== 'gather';
  const sprint = moving && input.sprint && !input.quiet && p.stamina > 2 && p.depth < 0.8;
  let speed = walkSpeed(run) * wadePace(run, p.depth);
  if (sprint) speed *= SPRINT / WALK;
  if (input.quiet) speed *= 0.5;
  const tile = tileAt(run, p.x, p.z);
  if (tile && tile.ground && tile.ground !== 'gate') speed *= 0.6;
  if (p.heldBy) speed *= 0.35;
  if (p.swingT > 0.1) speed *= 0.4;
  p.quiet = !!input.quiet;
  const k = Math.min(1, dt * 16);
  p.vx += ((moving ? (input.mx / Math.max(1, m)) * speed : 0) - p.vx) * k;
  p.vz += ((moving ? (input.mz / Math.max(1, m)) * speed : 0) - p.vz) * k;
  const pull = run.gear.staff ? { x: 0, z: 0 } : undertowPull(run, p.depth);
  if (weirHolds(run, p.x, p.z)) { pull.x *= 0.2; pull.z *= 0.2; }
  let vx = p.vx + p.kx + pull.x + (p.heldBy ? p.pullX : 0);
  let vz = p.vz + p.kz + pull.z + (p.heldBy ? p.pullZ : 0);
  if (p.dodgeT > 0) { vx = p.dvx + p.kx; vz = p.dvz + p.kz; }
  const fade = Math.max(0, 1 - dt * 8);
  p.kx *= fade;
  p.kz *= fade;
  const nx = p.x + vx * dt;
  const nz = p.z + vz * dt;
  if (open(run, nx, nz, level)) { p.x = nx; p.z = nz; }
  else if (open(run, nx, p.z, level)) p.x = nx;
  else if (open(run, p.x, nz, level)) p.z = nz;
  settle(run, level, dt);
  if (moving && p.dodgeT <= 0 && p.swingT <= 0.05 && p.throwT <= 0) p.yaw = turnToward(p.yaw, Math.atan2(input.mx, input.mz), dt * 14);
  run.stats.total.walked += Math.hypot(p.vx, p.vz) * dt;
  if (p.depth > 1.3) return moving ? COST.swim * (worn(run, 'corkvest') ? 0.33 : 1) : 0;
  if (sprint) return COST.sprint;
  return p.depth > 0.8 && moving ? COST.chest : 0;
}

function settle(run, level, dt) {
  const p = run.player;
  const s = surfaceAt(run, p.x, p.z);
  const goal = Math.max(s.y, level - FLOAT);
  const was = p.depth;
  p.y += (goal - p.y) * Math.min(1, dt * (goal > p.y ? 14 : 9));
  if (goal > p.y && goal - p.y < 0.02) p.y = goal;
  p.depth = Math.max(0, level - s.y);
  p.onDeck = s.deck > 0;
  p.wading = p.depth > 0.35;
  if (was < 0.5 && p.depth > 0.9 && groundAt(p.x, p.z) < level) push(run, { type: 'splash', x: p.x, z: p.z, big: true });
}
