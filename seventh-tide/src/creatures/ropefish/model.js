// The ropefish: four metres of living rope that ties itself round what you have and drags it off.
import * as THREE from 'three';
import { bone } from '../shared/joint.js';
import { liveTube } from '../shared/liveTube.js';
import { easeOut } from '../shared/ease.js';
import { windup } from '../shared/windup.js';
import { flasher } from '../shared/flash.js';
import { coil } from './coils.js';
import { mouthParts } from './mouth.js';
import { INK } from './inks.js';

const RINGS = 46;
const SIDES = 9;
const LONG = 4.2;
const girth = (k) => 0.185 * (1 - k * k * 0.75) + (k < 0.08 ? 0.01 : 0);
const lay = (i, j) => ((i + j * 2) % 9 < 2 ? INK.lay : (i + j * 2) % 9 > 6 ? INK.belly : INK.rope);

/** buildRopefish() -> { root, height, update(c, dt, time, env) } ; y = 0 is the water line */
export function buildRopefish() {
  const root = new THREE.Group();
  const body = liveTube(RINGS, SIDES, girth, lay);
  root.add(body.mesh);
  const head = bone(root, mouthParts());
  const flash = flasher(root);
  const want = new THREE.Vector3();
  const nose = new THREE.Vector3();
  const ahead = new THREE.Vector3(0, 0, 1);
  const spine = Array.from({ length: RINGS }, (_, i) => new THREE.Vector3(0, -0.5, -i * 0.09));
  let first = true;

  function update(c, dt, time) {
    const mode = c.mode || 'lurk';
    const t = time + (c.id || 0) * 1.1;
    const k = mode === 'strike' ? easeOut((c.modeT || 0) / 0.26) : windup(c);
    const lie = coil(mode);
    const rate = first ? 1e3 : mode === 'strike' ? 22 : mode === 'steal' ? 8 : 6;
    first = false;
    const follow = 1 - Math.exp(-rate * Math.max(dt, 1e-4));
    for (let i = 0; i < RINGS; i++) {
      lie(want, (i / (RINGS - 1)) * LONG, t, k);
      spine[i].lerp(want, follow);
    }
    body.bend(spine);
    head.position.copy(spine[0]);
    nose.subVectors(spine[0], spine[3]).normalize();
    head.quaternion.setFromUnitVectors(ahead, nose);
    const gape = mode === 'strike' ? 1.4 : mode === 'tell' ? 1 + k * 0.35 + Math.sin(t * 18) * 0.04 : mode === 'steal' ? 0.8 : 0.92;
    head.scale.set(gape, gape, 1);
    flash((c.flash || 0) > 0);
  }
  return { root, height: 1.4, update };
}
