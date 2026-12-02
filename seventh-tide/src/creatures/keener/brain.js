// Keener mind: hauls out at the edge of the water and wails; inside eighteen metres it takes warmth and strength.
import { keener as S } from './stats.js';
import { go, face } from '../steer.js';
import { setMode } from '../mind.js';
import { groundAt } from '../../world/terrain.js';
import { push, warn } from '../../run/events.js';

/** Walk along the edge: toward water if high and dry, toward land if afloat. */
function edgeStep(run, c, dt, s) {
  const depth = s.level - groundAt(c.x, c.z);
  if (s.d < 13 && depth > 0) return false;
  if (depth > 0.5) return go(run, c, 0, 0, S.speed, dt, { solid: true });
  if (depth < -0.25) return go(run, c, c.x * 2, c.z * 2, S.speed, dt, { solid: true });
  return false;
}

export function think(run, c, dt, s) {
  const p = run.player;
  if (c.mode === 'flee') {
    go(run, c, c.x * 2 - s.px, c.z * 2 - s.pz, S.run, dt, {});
    if (c.modeT > c.fleeFor) setMode(c, 'roam');
    return;
  }
  if (s.d < 3 || c.angry > 7) { setMode(c, 'flee'); c.fleeFor = c.hp < c.max * 0.6 ? 60 : 14; c.angry = 0; return; }
  if (edgeStep(run, c, dt, s)) { c.mode = 'roam'; return; }
  face(c, s.px, s.pz, dt, 1.4);
  c.mode = 'idle';
  c.wail = (c.wail || 0) + dt;
  if (c.wail > 3.2) { c.wail = 0; push(run, { type: 'wail', x: c.x, z: c.z }); }
  if (s.d > S.hears) return;
  c.mode = 'stalk';
  p.stamina = Math.max(0, p.stamina - 2.5 * dt);
  p.warmth = Math.max(0, p.warmth - (p.toddy > 0 ? 0.25 : 0.95) * dt);
  p.wailT = 0.3;
  warn(run, 'keener', 'A keener is wailing: warmth and strength go while it can see you', 2);
}
