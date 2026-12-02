// The longshank: a heron taller than a house, built from joints and driven by its mode.
import * as THREE from 'three';
import { joint, bone } from '../shared/joint.js';
import { leg2 } from '../shared/leg2.js';
import { chase, smooth, easeOut } from '../shared/ease.js';
import { windup } from '../shared/windup.js';
import { pace } from '../shared/pace.js';
import { flasher } from '../shared/flash.js';
import { trunkParts } from './trunk.js';
import { cloakParts } from './cloak.js';
import { thighParts, shankParts, footParts, THIGH, SHANK } from './legs.js';
import { neckParts, NECK_BONE } from './neck.js';
import { headParts } from './head.js';
import { neckPose } from './neckPose.js';
import { foot } from './stride.js';

const HIP_Y = 3.72;

function buildLeg(parent, side) {
  const hip = bone(parent, thighParts(), [side * 0.26, -0.02, 0]);
  const knee = bone(hip, shankParts(), [0, -THIGH, 0]);
  const toe = bone(knee, footParts(), [0, -SHANK, 0]);
  return { hip, knee, toe, side };
}

/** buildLongshank() -> { root, height, update(c, dt, time, env) } */
export function buildLongshank() {
  const root = new THREE.Group();
  const trunk = joint(root, [0, HIP_Y, 0]);
  const pitch = bone(trunk, trunkParts());
  const wings = [1, -1].map((s) => bone(pitch, cloakParts(s), [s * 0.4, 0.62, 0.42]));
  const legs = [1, -1].map((s) => buildLeg(root, s));
  for (const l of legs) l.hip.position.y = HIP_Y;
  const neck = [];
  let at = joint(pitch, [0, 0.86, 1.0]);
  for (let i = 0; i < 4; i++) {
    const b = bone(at, neckParts(i), [0, i ? NECK_BONE : 0, 0]);
    neck.push(b);
    at = b;
  }
  const head = bone(at, headParts(), [0, NECK_BONE, 0]);
  const speedOf = pace();
  const flash = flasher(root);
  const lean = [...neckPose('idle'), 0, 0, 0];
  let phase = 0;

  function update(c, dt, time) {
    const v = speedOf(c, dt);
    const mode = c.mode || 'idle';
    const k = windup(c);
    const down = mode === 'strike' ? easeOut((c.modeT || 0) / 0.14) : 0;
    const want = neckPose(mode);
    const rate = mode === 'strike' ? 26 : mode === 'tell' ? 5 : 3.2;
    for (let i = 0; i < 5; i++) lean[i] = chase(lean[i], want[i], rate, dt);
    const bodyLean = mode === 'strike' ? 0.5 : mode === 'tell' ? -0.14 * k : mode === 'dead' ? 1.0 : 0.04;
    lean[5] = chase(lean[5], bodyLean, mode === 'strike' ? 20 : 4, dt);
    const crouch = mode === 'strike' ? 0.62 * down : mode === 'tell' ? 0.22 * smooth(k) : mode === 'stalk' ? 0.16 : mode === 'dead' ? 2.2 : 0;
    lean[6] = chase(lean[6], crouch, mode === 'strike' ? 18 : 4, dt);
    lean[7] = chase(lean[7], mode === 'tell' ? 0.75 * k : mode === 'strike' ? 0.95 : mode === 'flee' ? 1.1 : mode === 'stagger' ? 0.8 : 0.06, 6, dt);

    phase += dt * Math.max(0, v) / 2.3;
    const reach = Math.min(1.9, 0.25 + v * 1.15);
    const bob = Math.sin(phase * Math.PI * 4) * Math.min(0.06, v * 0.05);
    const hipY = HIP_Y - lean[6] + bob;
    trunk.position.y = hipY;
    trunk.position.z = Math.sin(time * 0.7) * 0.03;
    pitch.rotation.x = lean[5];
    pitch.rotation.z = Math.sin(phase * Math.PI * 2) * Math.min(0.06, v * 0.05);
    let sum = lean[5];
    neck.forEach((b, i) => {
      b.rotation.x = lean[i] - sum + (i ? Math.sin(time * 0.9 + i) * 0.015 : 0);
      sum = lean[i];
    });
    head.rotation.x = lean[4] - sum;
    head.rotation.y = mode === 'idle' || mode === 'roam' ? Math.sin(time * 0.6) * 0.45 : 0;
    wings.forEach((w, i) => {
      const s = i ? -1 : 1;
      w.rotation.z = s * (lean[7] + Math.sin(time * 1.3 + i) * 0.02);
      w.rotation.x = lean[7] * 0.35;
    });
    legs.forEach((l, i) => {
      const f = foot(phase + i * 0.5, reach, 0.85);
      const still = v < 0.08;
      const z = still ? (i ? -0.22 : 0.26) : f.z;
      const lift = still ? 0 : f.lift;
      l.hip.position.y = hipY;
      const a = leg2(lift + 0.02 - hipY, z, THIGH, SHANK, 1);
      l.hip.rotation.x = a.hip;
      l.knee.rotation.x = a.knee;
      l.toe.rotation.x = -(a.hip + a.knee) + lift * 0.9;
    });
    root.rotation.z = mode === 'dead' ? smooth((c.modeT || 0) / 1.2) * 1.35 : 0;
    flash((c.flash || 0) > 0);
  }
  return { root, height: 5.2, update };
}
