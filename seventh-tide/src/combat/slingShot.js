// The sling: clay or shell from the belt, thirty metres, and it stings.
import { tangle } from './bolas.js';
import { wound } from './wound.js';
import { STATS } from '../creatures/stats.js';
import { spend } from '../body/stamina.js';
import { count, take } from '../inventory/belt.js';
import { yawTo } from '../world/bearing.js';
import { push } from '../run/events.js';
import { newId } from '../world/dice.js';
import { groundAt } from '../world/terrain.js';
import { waterLevel } from '../tide/tideTable.js';

const SPEED = 27;
const COST = 7;

/** What the sling would throw now, or null. */
export const slingShotItem = (run) => (count(run, 'clay') ? 'clay' : count(run, 'shell') ? 'shell' : null);

/** Sling at the aim point. */
export function slingShot(run, aimX, aimZ) {
  const p = run.player;
  const item = slingShotItem(run);
  if (!run.gear.sling || p.swingT > 0.06 || p.depth > 1.3) return false;
  if (!item) { push(run, { type: 'warn', text: 'The sling needs clay or shell' }); p.swingT = 0.4; return false; }
  if (!spend(run, COST)) return false;
  take(run, item, 1);
  p.yaw = yawTo(p.x, p.z, aimX, aimZ);
  p.swingT = 0.42;
  p.sinceSwing = 0;
  p.pose = 'throw';
  p.poseT = 0;
  const prey = aimedAt(run, aimX, aimZ);
  const d = Math.max(2, Math.hypot(aimX - p.x, aimZ - p.z));
  const toY = prey ? prey.y + STATS[prey.kind].tall * 0.5 : Math.max(groundAt(aimX, aimZ), waterLevel(run)) + 0.4;
  const time = d / SPEED;
  run.stones.push({ id: newId(run), x: p.x, y: p.y + 1.5, z: p.z, vx: Math.sin(p.yaw) * SPEED, vz: Math.cos(p.yaw) * SPEED, vy: (toY - p.y - 1.5) / time + 4.5 * time, age: 0, item, n: item === 'shell' ? 17 : 13 });
  push(run, { type: 'sling', item });
  return true;
}

const aimedAt = (run, x, z) => run.creatures.find((c) => c.mode !== 'dead' && Math.hypot(c.x - x, c.z - z) < STATS[c.kind].wide + 1.1);

/** Advance stones in flight. */
export function stepStones(run, dt) {
  for (let i = run.stones.length - 1; i >= 0; i--) {
    const s = run.stones[i];
    s.age += dt;
    s.x += s.vx * dt;
    s.z += s.vz * dt;
    s.y += s.vy * dt;
    s.vy -= 9 * dt;
    const c = struck(run, s);
    const floor = Math.max(waterLevel(run), groundAt(s.x, s.z));
    if (c && s.item === 'bolas') { wound(run, c, s.n, s.x - s.vx * 0.1, s.z - s.vz * 0.1, { kind: 'sling' }); tangle(run, c); } else if (c) wound(run, c, s.n, s.x - s.vx * 0.1, s.z - s.vz * 0.1, { push: 2, stagger: 8, kind: 'sling' });
    else if (s.y >= floor - 0.3 && s.age < 1.4) continue;
    else push(run, { type: 'splash', x: s.x, z: s.z, big: false });
    run.stones.splice(i, 1);
  }
}

function struck(run, s) {
  for (const c of run.creatures) {
    if (c.mode === 'dead' || (c.mode === 'lurk' && (c.kind === 'siftworm' || c.kind === 'mudskip'))) continue;
    const k = STATS[c.kind];
    if (Math.hypot(c.x - s.x, c.z - s.z) < k.wide + 0.4 && s.y > c.y - 0.6 && s.y < c.y + k.tall + 0.7) return c;
  }
  return null;
}
