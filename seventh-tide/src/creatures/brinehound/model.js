// The brinehound: a wolf of the tide that swims shoulders out, braces chest-high to rush, and leaps clear of the water to bite.
import * as THREE from 'three';
import { joint, bone } from '../shared/joint.js';
import { chase, clamp, smooth } from '../shared/ease.js';
import { windup } from '../shared/windup.js';
import { pace } from '../shared/pace.js';
import { flasher } from '../shared/flash.js';
import { glint } from '../shared/glint.js';
import { hullParts, neckParts } from './hull.js';
import { headParts, jawParts } from './head.js';
import { pawParts, hindParts, flukeParts } from './paws.js';
import { haste, hold, rows } from './pose.js';

const STAND = 0.62;
// Over this much water a standing leg would be lost under it, so the hound swims.
const WADES = 0.25;
const FREEBOARD = 0.16;
// Its crown over its own y, braced to rush in wading water: 1.7 swimming, 2.6 reared, 2.9 at the top of a leap.
const CROWN = 2.0;

/** Where the water and the ground put it: how high over its own origin, and whether it swims. */
function stance(env, y) {
  const shallow = env.groundY === undefined ? 0 : Math.max(0, env.groundY + STAND - y);
  if (env.waterY === undefined) return { up: shallow + 0.06, swims: shallow > 0.05 ? 0 : 1 };
  const depth = env.waterY - (env.groundY === undefined ? -9 : env.groundY);
  if (depth < WADES) return { up: shallow + 0.06, swims: 0 };
  // The rules carry a swimmer under the surface; the body is drawn riding on it.
  return { up: clamp(env.waterY - y, 0, 0.9) + FREEBOARD, swims: 1 };
}

/** buildBrinehound() -> { root, height, update(c, dt, time, env) } ; it floats itself to env.waterY, or stands on env.groundY */
export function buildBrinehound() {
  const root = new THREE.Group();
  const swim = joint(root);
  const hull = bone(swim, hullParts());
  const neck = bone(hull, neckParts(), [0, 0.18, 0.66]);
  const head = bone(neck, headParts(), [0, 0.16, 0.34]);
  const jaw = bone(head, jawParts(), [0, -0.04, 0.12]);
  const paws = [1, -1].map((s) => bone(hull, pawParts(s), [s * 0.25, -0.02, 0.5]));
  const hinds = [1, -1].map((s) => bone(hull, hindParts(s), [s * 0.12, -0.06, -0.7]));
  const fluke = bone(hull, flukeParts(), [0, -0.1, -1.12]);
  swim.scale.setScalar(1.32);
  for (const p of paws) p.scale.setScalar(1.3);
  const eyes = [-1, 1].map((s) => glint(head, s * 0.165, 0.14, 0.4));
  const speedOf = pace();
  const flash = flasher(root);
  let now = null;
  let lift = 0;
  let stroke = 0;

  function update(c, dt, time, env = {}) {
    const v = speedOf(c, dt);
    const mode = c.mode || 'idle';
    const t = time + (c.id || 0) * 1.7;
    const seat = stance(env, root.position.y);
    const swims = mode === 'dead' ? 0 : seat.swims;
    const want = hold(mode, c.modeT || 0, windup(c), swims);
    if (!now) { now = { ...want }; lift = seat.up; }
    lift = chase(lift, seat.up, 8, dt);
    for (const n of Object.keys(want)) now[n] = chase(now[n], want[n], haste(mode), dt);
    stroke += dt * (2.5 + v * 2.2);
    const free = rows(mode) ? 1 : 0;
    const going = Math.min(1, v);
    const bounce = !free ? 0 : swims ? Math.sin(t * 2.2) * 0.045 : Math.abs(Math.sin(stroke)) * Math.min(0.18, v * 0.06);
    // Struck and held, it thrashes.
    const thrash = mode === 'stagger' ? Math.sin(t * 9) : 0;
    const fall = mode === 'dead' ? smooth((c.modeT || 0) / 0.8) : 0;
    swim.position.set(0, lift + now.up + bounce - fall * 0.3, now.ahead);
    hull.scale.z = now.long;
    hull.rotation.set(now.pitch + free * Math.sin(stroke) * 0.05 * going, Math.sin(stroke * 0.9) * 0.1 * going + thrash * 0.05, fall * 2.4 + Math.sin(t * 1.6) * 0.06);
    neck.rotation.set(now.neck, thrash * 0.08, 0);
    head.rotation.set(now.head, now.turn + (free && mode !== 'circle' ? Math.sin(t * 0.9) * 0.18 : 0), now.tilt);
    jaw.rotation.x = now.gape;
    paws.forEach((p, i) => {
      const beat = Math.sin(stroke + (i ? Math.PI : 0)) * free;
      p.rotation.x = (i ? now.far : now.near) + beat * (swims ? 0.4 : 0.75 * Math.min(1, 0.3 + v * 0.4)) + (i ? 0 : thrash * 0.16);
      p.rotation.z = (i ? -1 : 1) * now.wide;
    });
    hinds.forEach((h, i) => { h.rotation.x = now.trail + free * Math.sin(stroke * 1.1 + (i ? 0 : Math.PI)) * 0.35; });
    fluke.rotation.set(swims * 0.35 + now.trail * 0.3 + Math.sin(stroke * 1.2) * 0.3 * free, Math.sin(t * 1.4) * 0.2, 0);
    for (const e of eyes) e.visible = mode !== 'dead';
    flash((c.flash || 0) > 0);
  }
  return { root, height: CROWN, update };
}
