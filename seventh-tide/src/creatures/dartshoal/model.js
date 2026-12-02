// The dartshoal: nine needles that rise as a shimmer and leap as one.
import * as THREE from 'three';
import { printMaterial } from '../../render/print/material.js';
import { flasher } from '../shared/flash.js';
import { windup } from '../shared/windup.js';
import { dartGeometry } from './dart.js';
import { seat } from './swim.js';

const N = 9;

/** buildDartshoal() -> { root, height, update(c, dt, time, env) } ; y = 0 is the water line */
export function buildDartshoal() {
  const root = new THREE.Group();
  const mesh = new THREE.InstancedMesh(dartGeometry(), printMaterial({ side: THREE.DoubleSide }), N);
  mesh.castShadow = true;
  mesh.frustumCulled = false;
  root.add(mesh);
  const flash = flasher(root);
  const want = { x: 0, y: 0, z: 0, pitch: 0, roll: 0, yaw: 0 };
  const at = Array.from({ length: N }, () => ({ x: 0, y: -0.6, z: 0, pitch: 0, roll: 0, yaw: 0 }));
  const o = new THREE.Object3D();
  o.rotation.order = 'YXZ';
  let last = '';

  function update(c, dt, time) {
    const mode = c.mode || 'lurk';
    const k = windup(c);
    const modeT = c.modeT || 0;
    const back = last === 'strike' && mode !== 'strike';
    const follow = mode === 'strike' ? 1 : back ? 1 : 1 - Math.exp(-9 * dt);
    last = mode;
    const alive = Math.max(1, Math.round(N * Math.max(0.34, c.max ? (c.hp ?? c.max) / c.max : 1)));
    for (let i = 0; i < N; i++) {
      seat(want, i, mode, time + (c.id || 0), modeT, k);
      for (const key of Object.keys(want)) at[i][key] += (want[key] - at[i][key]) * follow;
      o.position.set(at[i].x, at[i].y, at[i].z);
      o.rotation.set(at[i].pitch, at[i].yaw, at[i].roll);
      o.scale.setScalar(i < alive ? 1.4 : 0.001);
      o.updateMatrix();
      mesh.setMatrixAt(i, o.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
    flash((c.flash || 0) > 0);
  }
  return { root, height: 0.6, update };
}
