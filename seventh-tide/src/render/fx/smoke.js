// A smoke pot's cloud: round flat puffs, printed in three greys, that rise and thin as it burns out.
import * as THREE from 'three';
import { groundAt } from '../../world/terrain.js';

const INKS = ['#8e8f9c', '#b7b5b4', '#dcd5c6'];

/** createSmoke(scene) -> { update(run, time, waterY) } */
export function createSmoke(scene, max = 72) {
  const mesh = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshToonMaterial({ transparent: true, opacity: 0.82 }), max);
  mesh.frustumCulled = false;
  mesh.count = 0;
  scene.add(mesh);
  const o = new THREE.Object3D();
  const c = new THREE.Color();
  return {
    update(run, time, waterY) {
      let n = 0;
      for (const s of run.smokes || []) {
        const y = Math.max(waterY, groundAt(s.x, s.z));
        const left = Math.min(1, s.t / 1.5);
        for (let i = 0; i < 24 && n < max; i++) {
          const a = i * 2.39996, r = s.r * Math.sqrt((i + 0.5) / 24) * 0.92;
          o.position.set(s.x + Math.sin(a) * r, y + 0.5 + ((i * 7) % 5) * 0.28 + Math.sin(time * 1.3 + i) * 0.2, s.z + Math.cos(a) * r);
          o.scale.setScalar((0.75 + ((i * 3) % 4) * 0.2) * left);
          o.updateMatrix();
          mesh.setMatrixAt(n, o.matrix);
          mesh.setColorAt(n, c.set(INKS[i % 3]));
          n += 1;
        }
      }
      mesh.count = n;
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    },
  };
}
