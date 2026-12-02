// The fogwalker: a drowned lantern-carrier made of hanging cloth, seen only as a smear until it lifts its arms.
import * as THREE from 'three';
import { bone, joint } from '../shared/joint.js';
import { chase, smooth, easeOut } from '../shared/ease.js';
import { windup } from '../shared/windup.js';
import { pace } from '../shared/pace.js';
import { flasher } from '../shared/flash.js';
import { shroudParts } from './strips.js';
import { stiltParts, torsoParts, headParts, upperArmParts, foreArmParts, crookParts, HIP, SHOULDER, UPPER } from './figure.js';

const BOTH = { side: THREE.DoubleSide };

/** buildFogwalker() -> { root, height, update(c, dt, time, env) } */
export function buildFogwalker() {
  const root = new THREE.Group();
  const hang = joint(root);
  const torso = bone(hang, torsoParts());
  const head = bone(torso, headParts(), [0, SHOULDER + 0.1, 0.04]);
  const shroud = [0, 1, 2, 3].map((i) => bone(torso, shroudParts((i * Math.PI) / 2, i), [0, SHOULDER - 0.05, 0], BOTH));
  const stilts = [1, -1].map((s) => bone(hang, stiltParts(s), [s * 0.17, HIP, 0], BOTH));
  const arms = [1, -1].map((s) => {
    const upper = bone(torso, upperArmParts(s), [s * 0.5, SHOULDER - 0.02, 0.02], BOTH);
    return { upper, fore: bone(upper, foreArmParts(s), [0, -UPPER, 0], BOTH), s };
  });
  const crook = bone(arms[0].fore, crookParts(), [0.02, -1.35, 0.1]);
  const speedOf = pace();
  const flash = flasher(root);
  let phase = 0;
  let raise = 0;
  let lean = 0;

  function update(c, dt, time) {
    const mode = c.mode || 'idle';
    const t = time + (c.id || 0) * 2.1;
    const v = speedOf(c, dt);
    const k = windup(c);
    phase += (dt * v) / 1.9;
    const down = mode === 'strike' ? easeOut((c.modeT || 0) / 0.18) : 0;
    raise = chase(raise, mode === 'tell' ? smooth(k) : mode === 'strike' ? 0.42 : mode === 'stagger' ? 0.3 : 0, mode === 'strike' ? 18 : 5, dt);
    lean = chase(lean, mode === 'tell' ? -0.12 * k : mode === 'strike' ? 0.42 * down : mode === 'stagger' ? -0.3 : mode === 'stalk' ? 0.12 : 0.03, mode === 'strike' ? 18 : 4, dt);
    const fall = mode === 'dead' ? smooth((c.modeT || 0) / 1.3) : 0;
    hang.position.y = Math.sin(phase * Math.PI * 4) * 0.05 * Math.min(1, v);
    hang.scale.set(1 + fall * 0.9, 1 - fall * 0.88, 1 + fall * 0.9);
    torso.rotation.x = lean;
    torso.rotation.z = Math.sin(t * 0.7) * 0.04 + Math.sin(phase * Math.PI * 2) * 0.05 * Math.min(1, v);
    head.rotation.x = 0.16 - lean * 0.6;
    head.rotation.z = Math.sin(t * 0.45) * 0.22;
    stilts.forEach((l, i) => {
      const swing = Math.sin(phase * Math.PI * 2 + i * Math.PI);
      l.rotation.x = swing * 0.3 * Math.min(1, v + 0.05);
      l.rotation.z = (i ? -1 : 1) * 0.02;
    });
    shroud.forEach((g, i) => {
      g.rotation.x = Math.sin(t * 1.3 + i * 1.9) * 0.06 + (mode === 'stagger' ? 0.18 : 0);
      g.rotation.z = Math.cos(t * 1.05 + i * 2.3) * 0.07;
    });
    arms.forEach((a, i) => {
      a.upper.rotation.x = -raise * 2.5 - down * 0.5 + Math.sin(t * 0.8 + i) * 0.06 + Math.sin(phase * Math.PI * 2 + i * Math.PI) * 0.1;
      a.upper.rotation.z = a.s * (0.24 + raise * 0.42);
      a.fore.rotation.z = -a.s * 0.12;
      a.fore.rotation.x = -0.16 - raise * 0.35 - down * 0.2 + Math.sin(t * 0.9 + i * 2) * 0.05;
    });
    crook.rotation.x = -(arms[0].upper.rotation.x + arms[0].fore.rotation.x) * 0.9 - lean;
    crook.rotation.z = -0.1 - raise * 0.4;
    flash((c.flash || 0) > 0);
  }
  return { root, height: 4.5, update };
}
