// The harpoon: one throw, a line on it, and whatever it hits comes to you.
import { strain, STRAIN } from '../creatures/undertow/phase.js';
import { wound } from './wound.js';
import { STATS } from '../creatures/stats.js';
import { spend, COST } from '../body/stamina.js';
import { yawTo } from '../world/bearing.js';
import { push } from '../run/events.js';
import { newId } from '../world/dice.js';
import { waterLevel } from '../tide/tideTable.js';
import { groundAt } from '../world/terrain.js';

const SPEED = 24;
const HAUL_SECS = 2.2;
const HEAVY = new Set(['undertow', 'rakecrab']);

/** Throw it, or pull it back if it is out. */
export function throwHarpoon(run, aimX, aimZ) {
  const p = run.player;
  if (!run.gear.harpoon) return false;
  if (run.harpoons.length) {
    if (run.harpoons[0].age > 0.5) { run.harpoons.length = 0; push(run, { type: 'recall' }); }
    return false;
  }
  if (p.depth > 1.3 || p.swingT > 0.06 || !spend(run, COST.throw)) return false;
  p.yaw = yawTo(p.x, p.z, aimX, aimZ);
  p.throwT = 0.4;
  p.pose = 'throw';
  p.poseT = 0;
  const d = Math.max(3, Math.min(20, Math.hypot(aimX - p.x, aimZ - p.z)));
  run.harpoons.push({ id: 'h' + newId(run), x: p.x, y: p.y + 1.5, z: p.z, vx: Math.sin(p.yaw) * SPEED, vy: 3.2 - 9 / d, vz: Math.cos(p.yaw) * SPEED, stuck: null, age: 0, flown: 0 });
  push(run, { type: 'throw' });
  return true;
}

/** Advance the harpoon in flight or in flesh. */
export function stepHarpoons(run, dt) {
  const p = run.player;
  for (let i = run.harpoons.length - 1; i >= 0; i--) {
    const h = run.harpoons[i];
    h.age += dt;
    if (h.stuck) { if (!haul(run, h, dt)) run.harpoons.splice(i, 1); continue; }
    if (h.age > 2.6 || h.flown > 22) { run.harpoons.splice(i, 1); push(run, { type: 'recall' }); continue; }
    if (h.vx === 0 && h.vz === 0) continue;
    h.x += h.vx * dt;
    h.z += h.vz * dt;
    h.y += h.vy * dt;
    h.vy -= 9 * dt;
    h.flown += SPEED * dt;
    const floor = Math.max(waterLevel(run), groundAt(h.x, h.z));
    const c = struck(run, h);
    if (c) { hitWith(run, h, c, p); continue; }
    if (h.y < floor) { h.vx = 0; h.vz = 0; h.vy = 0; h.y = floor; push(run, { type: 'splash', x: h.x, z: h.z, big: false }); }
  }
}

function struck(run, h) {
  for (const c of run.creatures) {
    if (c.mode === 'dead' || (c.kind === 'siftworm' && c.mode === 'lurk')) continue;
    const s = STATS[c.kind];
    if (Math.hypot(c.x - h.x, c.z - h.z) < s.wide + 0.45 && h.y < c.y + s.tall + 0.8 && h.y > c.y - 1.8) return c;
  }
  return null;
}

function hitWith(run, h, c, p) {
  const fromX = p.x;
  const fromZ = p.z;
  wound(run, c, 28, fromX, fromZ, { push: 0, stagger: c.kind === 'falselamp' ? 80 : 18, kind: 'harpoon' });
  h.vx = 0; h.vy = 0; h.vz = 0;
  h.age = 0;
  if (c.mode !== 'dead') h.stuck = c.id;
}

function haul(run, h, dt) {
  const c = run.creatures.find((k) => k.id === h.stuck);
  if (!c || c.mode === 'dead' || h.age > HAUL_SECS) { push(run, { type: 'recall' }); return false; }
  const p = run.player;
  const d = Math.hypot(p.x - c.x, p.z - c.z);
  h.x = c.x; h.z = c.z; h.y = c.y + STATS[c.kind].tall * 0.5;
  strain(c, STRAIN.line * dt);
  if (!HEAVY.has(c.kind) && d > 2.4) {
    const v = c.kind === 'falselamp' ? 5.5 : c.kind === 'longshank' ? 1.5 : 6;
    c.x += ((p.x - c.x) / d) * v * dt;
    c.z += ((p.z - c.z) / d) * v * dt;
    c.hauled = run.t;
    if (c.kind === 'falselamp') { c.mode = 'stagger'; c.modeT = 0; c.stagger = 1.8; }
  }
  return true;
}
