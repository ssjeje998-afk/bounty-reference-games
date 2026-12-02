// The moonmoth: a column of pale moths that finds any lamp and will not leave it.
import * as THREE from 'three';
import { printMaterial } from '../../render/print/material.js';
import { joint } from '../shared/joint.js';
import { flasher } from '../shared/flash.js';
import { bodyGeometry, wingGeometry, INK } from './wing.js';
import { flight } from './flight.js';

const N = 16;
// They fly tail-down, so their wings are seen open from the side.
const TILT = -0.8;

/** buildMoonmoth() -> { root, height, update(c, dt, time, env) } ; origin on the ground, the swarm hangs about 1.4 m up */
export function buildMoonmoth() {
  const root = new THREE.Group();
  const swarm = joint(root, [0, 1.4, 0]);
  const wings = new THREE.InstancedMesh(wingGeometry(), printMaterial({ glow: INK.glow, glowPower: 0.26, side: THREE.DoubleSide }), N * 2);
  const bodies = new THREE.InstancedMesh(bodyGeometry(), printMaterial({ side: THREE.DoubleSide }), N);
  wings.frustumCulled = false;
  bodies.frustumCulled = false;
  swarm.add(wings, bodies);
  const heart = joint(swarm);
  root.userData.eyes = [heart];
  root.userData.lure = INK.glow;
  const flash = flasher(root);
  const want = new THREE.Vector3();
  const at = Array.from({ length: N }, () => new THREE.Vector3());
  const to = Array.from({ length: N }, () => new THREE.Vector3(0, 0, 1));
  const moth = new THREE.Object3D();
  moth.rotation.order = 'YXZ';
  const half = new THREE.Object3D();
  const m = new THREE.Matrix4();
  let first = true;

  function update(c, dt, time) {
    const mode = c.mode || 'roam';
    const t = time + (c.id || 0) * 3.1;
    const follow = first ? 1 : 1 - Math.exp(-(mode === 'circle' ? 5 : 3) * dt);
    first = false;
    swarm.position.y += ((mode === 'circle' ? 2.05 : 1.4) - swarm.position.y) * Math.min(1, dt * 3);
    heart.scale.setScalar(mode === 'dead' ? 0.01 : mode === 'circle' ? 0.8 : 0.55);
    for (let i = 0; i < N; i++) {
      flight(want, i, mode, t, c.modeT || 0);
      const px = at[i].x, pz = at[i].z;
      at[i].lerp(want, follow);
      to[i].x += (at[i].x - px) * 6;
      to[i].z += (at[i].z - pz) * 6;
      to[i].normalize();
      const flap = mode === 'dead' ? 0.1 : 0.12 + Math.sin(t * (9 + (i % 4) * 1.5) + i * 2) * 0.62;
      moth.position.copy(at[i]);
      moth.rotation.set(mode === 'dead' ? 0 : TILT, Math.atan2(to[i].x, to[i].z), Math.sin(t * 2 + i) * 0.3);
      moth.scale.setScalar(0.95 + (i % 3) * 0.22);
      moth.updateMatrix();
      bodies.setMatrixAt(i, moth.matrix);
      for (let s = 0; s < 2; s++) {
        half.rotation.set(0, 0, s ? Math.PI - flap : flap);
        half.scale.set(1, s ? -1 : 1, 1);
        half.updateMatrix();
        wings.setMatrixAt(i * 2 + s, m.multiplyMatrices(moth.matrix, half.matrix));
      }
    }
    wings.instanceMatrix.needsUpdate = true;
    bodies.instanceMatrix.needsUpdate = true;
    flash((c.flash || 0) > 0);
  }
  return { root, height: 2.4, update };
}
