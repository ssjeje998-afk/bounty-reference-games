// The hermit: a giant that moves house, and the house is sometimes yours.
import * as THREE from 'three';
import { bone, joint } from '../shared/joint.js';
import { chase, smooth, easeOut } from '../shared/ease.js';
import { windup } from '../shared/windup.js';
import { pace } from '../shared/pace.js';
import { flasher } from '../shared/flash.js';
import { spiralParts } from './spiral.js';
import { wear } from './loads.js';
import { bodyParts, legParts, armParts, clawParts, thumbParts, smallArmParts, eyeParts, feelerParts, WRIST } from './limbs.js';

const LEGS = [[0.36, 0.5, 1.0], [0.36, 0.1, 1.15]];

/** buildHermit() -> { root, height, update(c, dt, time, env) } */
export function buildHermit() {
  const root = new THREE.Group();
  const body = bone(root, bodyParts());
  const back = joint(body);
  const shell = bone(back, spiralParts());
  const legs = [1, -1].flatMap((s) => LEGS.map(([x, z, reach], i) => ({ g: bone(root, legParts(s, reach), [s * x, 0.5, z]), s, i })));
  const arm = bone(body, armParts(), [0.36, 0.5, 0.6]);
  const claw = bone(arm, clawParts(), WRIST);
  const thumb = bone(claw, thumbParts(), [0, 0.22, 0.66]);
  const small = bone(body, smallArmParts(), [-0.32, 0.48, 0.66]);
  const eyes = bone(body, eyeParts(), [0, 0.66, 0.74]);
  const feelers = [1, -1].map((s) => bone(body, feelerParts(s), [s * 0.14, 0.62, 0.9]));
  const speedOf = pace();
  const flash = flasher(root);
  let load;
  let worn = null;
  let step = 0;
  let lift = 0;
  let tuck = 0;

  function dress(kind) {
    load = kind;
    if (worn) back.remove(worn);
    worn = kind ? wear(kind) : null;
    if (worn) back.add(worn);
    shell.visible = !worn;
  }

  function update(c, dt, time) {
    const mode = c.mode || 'idle';
    if ((c.load || null) !== load) dress(c.load || null);
    const t = time + (c.id || 0) * 1.4;
    const v = speedOf(c, dt);
    const k = windup(c);
    step += dt * (v > 0.05 ? 2.4 + v * 3 : mode === 'steal' ? 4 : 0);
    const slam = mode === 'strike' ? easeOut((c.modeT || 0) / 0.14) : 0;
    lift = chase(lift, slam ? 0.55 : mode === 'tell' ? -0.95 * smooth(k) : mode === 'steal' ? -0.5 : 0, slam ? 26 : 8, dt);
    tuck = chase(tuck, mode === 'stagger' || mode === 'dead' ? 1 : 0, 9, dt);
    body.position.y = Math.abs(Math.sin(step)) * 0.05 - tuck * 0.22;
    body.rotation.x = lift * 0.16;
    body.rotation.z = Math.sin(step) * 0.04 + (mode === 'dead' ? smooth(c.modeT || 0) * 0.5 : 0);
    back.rotation.z = Math.sin(step + 0.6) * 0.06;
    back.rotation.x = Math.sin(step * 2) * 0.02;
    for (const l of legs) {
      const p = step + l.i * Math.PI * 0.9 + (l.s > 0 ? 0 : Math.PI);
      l.g.rotation.y = Math.sin(p) * 0.3 * Math.min(1, v + 0.1) - l.s * (l.i ? -0.1 : 0.35);
      l.g.rotation.z = l.s * (Math.max(0, Math.cos(p)) * 0.3 * Math.min(1, v) - tuck * 0.4);
    }
    arm.rotation.x = lift + tuck * 0.4;
    arm.rotation.y = -0.15 + Math.sin(t * 0.9) * 0.05 - tuck * 0.5;
    claw.rotation.x = lift * 0.35 + Math.sin(t * 1.2) * 0.05;
    thumb.rotation.x = mode === 'tell' ? -0.5 * k : slam ? 0.15 : -0.14 + Math.sin(t * 1.7) * 0.08;
    small.rotation.x = Math.sin(t * 2.1) * 0.15;
    eyes.rotation.x = Math.sin(t * 1.3) * 0.1 - tuck * 0.8;
    eyes.rotation.z = Math.sin(t * 0.8) * 0.12;
    feelers.forEach((f, i) => {
      f.rotation.x = Math.sin(t * 1.1 + i * 1.9) * 0.2 + tuck * 0.7;
      f.rotation.z = Math.sin(t * 0.8 + i * 2.4) * 0.16;
    });
    flash((c.flash || 0) > 0);
  }
  return { root, height: 1.8, update };
}
