// The false lamp: a keeper's lamp on a rod over the water, and the jaws that own it.
import * as THREE from 'three';
import { joint, bone } from '../shared/joint.js';
import { chase, smooth, easeOut } from '../shared/ease.js';
import { windup } from '../shared/windup.js';
import { flasher } from '../shared/flash.js';
import { hulkParts } from './hulk.js';
import { sailParts } from './sail.js';
import { jawParts } from './jaw.js';
import { tailParts, finParts } from './tail.js';
import { rodParts, cageParts, emberParts, ROD_TIP } from './lure.js';
import { INK } from './inks.js';

const DEPTH = { lurk: -1.95, idle: -1.9, roam: -1.75, stalk: -1.6, circle: -1.45, tell: 0.35, strike: 1.3, recover: -0.5, flee: -2.4, stagger: -0.3, dead: -0.9 };
const GAPE = { strike: 1.0, recover: 0.12, stagger: 0.5, dead: 0.8, tell: 0.9 };

/** buildFalselamp() -> { root, height, update(c, dt, time, env) } ; y = 0 is the water line */
export function buildFalselamp() {
  const root = new THREE.Group();
  const swim = joint(root, [0, DEPTH.lurk, 0]);
  const hulk = bone(swim, [...hulkParts(), ...sailParts()]);
  const jaw = bone(hulk, jawParts(), [0, -0.42, 0.1]);
  const tail = bone(hulk, tailParts(), [0, 0.05, -1.6]);
  const fins = [1, -1].map((s) => bone(hulk, finParts(s), [s * 0.95, -0.3, -0.1]));
  const rod = bone(hulk, rodParts(), [0, 0.95, 0.72]);
  const lure = bone(rod, cageParts(), ROD_TIP);
  const ember = bone(lure, emberParts(), [0, 0, 0], { glow: INK.flame, glowPower: 2.4 });
  lure.scale.setScalar(1.4);
  const glow = joint(lure, [0, -0.6, 0]);
  glow.scale.setScalar(1.25);
  root.userData.eyes = [glow];
  root.userData.lure = INK.flame;
  const flash = flasher(root);
  let y = DEPTH.lurk;
  let gape = 0;
  let nose = 0;

  function update(c, dt, time) {
    const mode = c.mode || 'lurk';
    const k = windup(c);
    let want = DEPTH[mode] ?? DEPTH.lurk;
    if (mode === 'tell') want = -1.5 + 1.75 * smooth(k);
    if (mode === 'strike') want = 1.55 * Math.sin(Math.min(1, 0.2 + (c.modeT || 0) / 0.6) * Math.PI) - 0.15;
    y = chase(y, want, mode === 'strike' ? 16 : mode === 'tell' ? 7 : 2.2, dt);
    let open = GAPE[mode] ?? 0.06;
    if (mode === 'tell') open = 0.3 + 0.7 * smooth(k);
    if (mode === 'strike') open = (c.modeT || 0) < 0.22 ? 1.05 : 0.02;
    gape = chase(gape, open, mode === 'strike' ? 22 : 7, dt);
    nose = chase(nose, mode === 'strike' ? -0.75 * (1 - easeOut(((c.modeT || 0) - 0.25) / 0.6)) : mode === 'tell' ? -0.5 * k : 0, 9, dt);
    swim.position.y = y + Math.sin(time * 1.1) * 0.06;
    swim.position.z = mode === 'strike' ? Math.sin(Math.min(1, (c.modeT || 0) / 0.55) * Math.PI) * 0.8 : 0;
    hulk.rotation.x = nose + Math.sin(time * 0.8) * 0.02;
    hulk.rotation.z = mode === 'dead' ? smooth((c.modeT || 0) / 1.4) * 2.6 : Math.sin(time * 0.7) * 0.04;
    jaw.rotation.x = gape;
    tail.rotation.y = Math.sin(time * (mode === 'flee' ? 7 : 2.2)) * 0.4;
    fins.forEach((f, i) => { f.rotation.z = (i ? -1 : 1) * (0.2 + Math.sin(time * 2 + i) * 0.2); });
    rod.rotation.x = Math.sin(time * 1.4) * 0.05 + (mode === 'tell' ? -0.3 * k : mode === 'strike' ? -0.55 : 0);
    rod.rotation.z = Math.sin(time * 1.05) * 0.07;
    lure.rotation.x = -rod.rotation.x - hulk.rotation.x + Math.sin(time * 2.1) * 0.1;
    lure.rotation.z = -rod.rotation.z * 2 + Math.sin(time * 1.6) * 0.12;
    ember.visible = mode !== 'dead';
    flash((c.flash || 0) > 0);
  }
  return { root, height: 2.4, update };
}
