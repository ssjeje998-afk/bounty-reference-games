// The plucker: a big skua that rides the wind and steals by day.
import * as THREE from 'three';
import { joint, bone } from '../shared/joint.js';
import { chase, smooth } from '../shared/ease.js';
import { windup } from '../shared/windup.js';
import { flasher } from '../shared/flash.js';
import { bodyParts, headParts } from './plumage.js';
import { armParts, handParts, SPAN } from './wing.js';

/** buildPlucker() -> { root, height, update(c, dt, time, env) } ; the caller sets the flying height */
export function buildPlucker() {
  const root = new THREE.Group();
  const fly = joint(root, [0, 0.3, 0]);
  const body = bone(fly, bodyParts());
  const head = bone(body, headParts(), [0, 0.08, 0.36]);
  const wings = [1, -1].map((s) => {
    const arm = bone(body, armParts(s), [s * 0.12, 0.08, 0.06]);
    const hand = bone(arm, handParts(s), [s * SPAN, 0, 0]);
    return { arm, hand, s };
  });
  const load = joint(body, [0, -0.34, 0.1]);
  const flash = flasher(root);
  let dive = 0;
  let fold = 0;

  function update(c, dt, time) {
    const mode = c.mode || 'idle';
    const k = windup(c);
    const t = time + (c.id || 0) * 1.7;
    const rate = mode === 'steal' || mode === 'flee' ? 11 : mode === 'strike' ? 3 : mode === 'stagger' ? 16 : 6.2;
    const glide = mode === 'circle' ? 0.45 : mode === 'strike' ? 0.15 : 1;
    const beat = Math.sin(t * rate) * 0.62 * glide;
    dive = chase(dive, mode === 'strike' ? 0.85 : mode === 'tell' ? -0.25 * k : mode === 'dead' ? 1.2 : 0.04, 8, dt);
    fold = chase(fold, mode === 'strike' ? 0.75 : mode === 'dead' ? 1.0 : 0, 9, dt);
    body.rotation.x = dive;
    body.rotation.z = mode === 'circle' ? 0.38 : mode === 'stagger' ? Math.sin(t * 14) * 0.5 : Math.sin(t * 0.9) * 0.08;
    fly.position.y = 0.3 - beat * 0.08 - (mode === 'dead' ? smooth((c.modeT || 0) / 0.5) * 0.2 : 0);
    head.rotation.x = -dive * 0.5 + 0.1;
    head.rotation.y = Math.sin(t * 1.3) * 0.2;
    for (const w of wings) {
      w.arm.rotation.z = w.s * (beat + 0.16);
      w.arm.rotation.y = w.s * fold * 0.5;
      w.hand.rotation.z = w.s * (Math.sin(t * rate - 0.7) * 0.5 * glide - 0.12);
      w.hand.rotation.y = w.s * fold * 0.8;
    }
    flash((c.flash || 0) > 0);
  }
  root.userData.load = load;
  return { root, height: 0.7, update };
}
