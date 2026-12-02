// The keener: a drowned seal-woman who hauls up on the bank and cries, and the cry is what hurts.
import * as THREE from 'three';
import { joint, bone } from '../shared/joint.js';
import { chase, smooth } from '../shared/ease.js';
import { windup } from '../shared/windup.js';
import { pace } from '../shared/pace.js';
import { flasher } from '../shared/flash.js';
import { tailParts, flukeParts, trunkParts, flipperParts } from './body.js';
import { headParts, mouthParts } from './head.js';
import { crownParts, lockParts } from './hair.js';

const BOTH = { side: THREE.DoubleSide };

/** buildKeener() -> { root, height, update(c, dt, time, env) } ; origin on the ground she is hauled up on */
export function buildKeener() {
  const root = new THREE.Group();
  const body = joint(root);
  bone(body, tailParts());
  const fluke = bone(body, flukeParts(), [0, 0.1, -1.3]);
  const trunk = bone(body, trunkParts(), [0, 0.5, 0.2]);
  const head = bone(trunk, [...headParts(), ...crownParts()], [0, 0.72, 0], BOTH);
  const mouth = bone(head, mouthParts(), [0, 0.1, 0.17]);
  const locks = [1, -1].map((s) => bone(head, lockParts(s), [s * 0.14, 0.26, 0.04], BOTH));
  const arms = [1, -1].map((s) => ({ g: bone(trunk, flipperParts(s), [s * 0.22, 0.54, 0.02]), s }));
  const speedOf = pace();
  const flash = flasher(root);
  let cry = 0;
  let sink = 0;
  let crawl = 0;

  function update(c, dt, time) {
    const mode = c.mode || 'idle';
    const t = time + (c.id || 0) * 1.6;
    const v = speedOf(c, dt);
    const k = windup(c);
    const want = mode === 'strike' ? 1.15 : mode === 'tell' ? smooth(k) : mode === 'stagger' ? 0.5 : 0;
    cry = chase(cry, want, mode === 'strike' ? 18 : 6, dt);
    const gone = mode === 'lurk' ? 0.62 : mode === 'flee' ? 0.9 : mode === 'dead' ? 0.3 : 0;
    sink = chase(sink, gone, 4, dt);
    crawl += dt * v * 3;
    body.position.y = -sink + Math.abs(Math.sin(crawl)) * 0.05 * Math.min(1, v);
    body.rotation.z = mode === 'dead' ? smooth(c.modeT || 0) * 1.3 : 0;
    const quake = cry > 0.8 ? Math.sin(t * 38) * 0.02 : 0;
    trunk.rotation.x = 0.16 + Math.sin(t * 0.9) * 0.05 - cry * 0.42 + Math.min(1, v) * 0.3 + (mode === 'stagger' ? -0.3 : 0);
    trunk.rotation.z = Math.sin(t * 0.6) * 0.06 + quake;
    head.rotation.x = 0.38 - cry * 1.2 + Math.sin(t * 0.7) * 0.04;
    head.rotation.y = Math.sin(t * 0.5) * 0.22 * (1 - Math.min(1, cry)) + quake;
    mouth.scale.set(0.55 + cry * 0.45, 0.35 + cry * 1.35, 1);
    mouth.position.y = 0.1 - cry * 0.03;
    locks.forEach((l, i) => {
      l.rotation.x = -head.rotation.x - trunk.rotation.x * 0.6 + Math.sin(t * 1.1 + i) * 0.04;
      l.rotation.z = (i ? 1 : -1) * 0.04;
    });
    for (const a of arms) {
      a.g.rotation.z = a.s * (0.06 + cry * 0.3);
      a.g.rotation.x = -0.25 - cry * 0.22 + Math.sin(crawl + a.s) * 0.4 * Math.min(1, v);
    }
    fluke.rotation.x = Math.sin(t * 0.8) * 0.12 - cry * 0.3;
    flash((c.flash || 0) > 0);
  }
  return { root, height: 1.5, update };
}
