// The silthopper (mudskip in the rules): a walking fish that rows over the mud on its arms and is down its hole before you can bend.
import * as THREE from 'three';
import { bone, joint } from '../shared/joint.js';
import { chase, smooth } from '../shared/ease.js';
import { pace } from '../shared/pace.js';
import { flasher } from '../shared/flash.js';
import { bodyParts, eyeParts, sailParts, finParts, tailParts, holeParts } from './parts.js';

const SIT = 0.17;
const BROW = 0.118;

/** buildMudskip() -> { root, height, update(c, dt, time, env) } */
export function buildMudskip() {
  const root = new THREE.Group();
  const hole = bone(root, holeParts());
  const hop = joint(root, [0, SIT, 0]);
  hop.scale.setScalar(1.15);
  const body = bone(hop, bodyParts());
  const eyes = bone(body, eyeParts(), [0, BROW, 0.3]);
  const sail = bone(body, sailParts(), [0, 0.085, 0.06]);
  const fins = [1, -1].map((s) => bone(body, finParts(s), [s * 0.12, -0.02, 0.18]));
  const tail = bone(body, tailParts(), [0, 0.0, -0.48]);
  const speedOf = pace();
  const flash = flasher(root);
  let phase = 0;
  let deep = 0;
  let raise = 0.6;

  function update(c, dt, time) {
    const mode = c.mode || 'idle';
    const t = time + (c.id || 0) * 1.3;
    const v = speedOf(c, dt);
    phase += dt * (1.2 + v * 1.6);
    const hide = mode === 'lurk' || (mode === 'flee' && (c.modeT || 0) > 0.55);
    deep = chase(deep, hide ? 0.62 : 0, 9, dt);
    const idle = v < 0.1 && Math.sin(t * 1.1) > 0.75 ? 1 : 0;
    const jump = Math.abs(Math.sin(phase * Math.PI)) * (Math.min(0.34, v * 0.16) + idle * 0.1);
    hop.position.y = SIT + jump - deep;
    // Propped on its arms, head up, tail along the mud.
    body.rotation.x = -0.2 + (v > 0.1 ? Math.cos(phase * Math.PI * 2) * -0.18 : 0) + (mode === 'dead' ? 0.2 : 0) + deep * 1.4;
    body.rotation.z = mode === 'dead' ? smooth((c.modeT || 0) / 0.4) * 2.8 : Math.sin(t * 2.4) * 0.03;
    const stands = mode === 'tell' || mode === 'circle' || (mode !== 'flee' && mode !== 'dead' && Math.sin(t * 0.8 + 3) > 0.1);
    raise = chase(raise, stands ? 1 : 0.16, 6, dt);
    sail.scale.y = raise;
    eyes.position.y = BROW + (Math.sin(t * 2.7) > 0.95 ? -0.035 : 0);
    fins.forEach((f, i) => {
      f.rotation.x = Math.sin(phase * Math.PI * 2) * 0.5 * Math.min(1, v + idle);
      f.rotation.z = (i ? -1 : 1) * Math.sin(phase * Math.PI * 2) * 0.12;
    });
    tail.rotation.y = Math.sin(phase * 6) * 0.3;
    hole.visible = deep > 0.05 || mode === 'lurk';
    hop.visible = deep < 0.6;
    flash((c.flash || 0) > 0);
  }
  return { root, height: 0.5, update };
}
