// The ebbstag: the salt-deer of the flats, grazing the wrack line until something moves.
import * as THREE from 'three';
import { bone, joint } from '../shared/joint.js';
import { chase, smooth } from '../shared/ease.js';
import { leg2 } from '../shared/leg2.js';
import { pace } from '../shared/pace.js';
import { flasher } from '../shared/flash.js';
import { trunkParts, neckParts } from './trunk.js';
import { headParts } from './head.js';
import { antlerParts } from './antlers.js';
import { upperParts, lowerParts, UPPER, LOWER } from './legs.js';

const SPINE = 1.46;
const LEGS = [[0.2, 0.42, 0, false], [-0.2, 0.42, 0.5, false], [0.19, -0.48, 0.62, true], [-0.19, -0.48, 0.12, true]];
const GALLOP = [0, 0.14, 0.52, 0.64];

/** buildEbbstag() -> { root, height, update(c, dt, time, env) } */
export function buildEbbstag() {
  const root = new THREE.Group();
  const trunk = bone(root, trunkParts(), [0, SPINE, 0]);
  const neck = bone(trunk, neckParts(), [0, 0.08, 0.6]);
  const head = bone(neck, headParts(), [0, 0.84, 0.02]);
  bone(head, antlerParts(), [0, 0.14, 0.02]);
  const legs = LEGS.map(([x, z, at, hind]) => {
    const hip = bone(root, upperParts(hind), [x, SPINE - 0.1, z]);
    return { hip, knee: bone(hip, lowerParts(), [0, -UPPER, 0]), x, z, at, hind };
  });
  const speedOf = pace();
  const flash = flasher(root);
  let phase = 0;
  let bow = 0.5;
  let pitch = 0;

  function update(c, dt, time) {
    const mode = c.mode || 'idle';
    const v = speedOf(c, dt);
    const t = time + (c.id || 0) * 2.3;
    const run = Math.min(1, Math.max(0, (v - 2.2) / 2.5));
    phase += (dt * v) / (1.3 + run * 1.5);
    const graze = (mode === 'graze' || mode === 'idle') && v < 0.6 && Math.sin(t * 0.5) < 0.55;
    const want = mode === 'tell' ? 0.95 : graze ? 2.15 : run > 0.1 ? 0.85 : mode === 'stagger' ? 0.0 : 0.42;
    bow = chase(bow, want, graze ? 2.5 : 6, dt);
    const rock = Math.sin(phase * Math.PI * 2) * 0.13 * run;
    pitch = chase(pitch, rock + (graze ? 0.12 : 0), 14, dt);
    const fall = mode === 'dead' ? smooth((c.modeT || 0) / 0.7) : 0;
    const hop = run * Math.abs(Math.sin(phase * Math.PI)) * 0.22;
    trunk.position.y = SPINE + hop - (graze ? 0.06 : 0);
    trunk.rotation.x = pitch;
    neck.rotation.x = bow + Math.sin(phase * Math.PI * 4) * 0.05 * Math.min(1, v);
    head.rotation.x = -bow * (graze ? 0.35 : 0.72) + (graze ? Math.sin(t * 5) * 0.06 : 0);
    head.rotation.y = graze ? Math.sin(t * 0.7) * 0.3 : Math.sin(t * 0.4) * 0.15;
    const reach = Math.min(1.5, v * (0.62 - run * 0.28) + 0.02);
    legs.forEach((l, i) => {
      const p0 = phase + (run > 0.4 ? GALLOP[i] : l.at);
      const p = p0 - Math.floor(p0);
      const duty = 0.6 - run * 0.22;
      const swing = p < duty ? 0 : (p - duty) / (1 - duty);
      const z = v < 0.12 ? (i % 2 ? -0.06 : 0.08) : p < duty ? reach * (0.5 - p / duty) : reach * (smooth(swing) - 0.5);
      const lift = v < 0.12 ? 0 : Math.sin(swing * Math.PI) * (0.18 + run * 0.4);
      const hipY = SPINE - 0.1 + hop + (l.hind ? pitch * 0.45 : -pitch * 0.45);
      l.hip.position.y = hipY;
      const a = leg2(lift + 0.02 - hipY, z, UPPER, LOWER, l.hind ? 1 : -1);
      l.hip.rotation.x = a.hip;
      l.knee.rotation.x = a.knee;
    });
    root.rotation.z = fall * 1.5;
    flash((c.flash || 0) > 0);
  }
  return { root, height: 2.6, update };
}
