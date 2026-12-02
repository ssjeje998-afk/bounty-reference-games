// Sling stones in the air, each with a short pale tail.
import * as THREE from 'three';

/** createStones(scene) -> { update(run) } */
export function createStones(scene) {
  const pool = [];
  const geo = new THREE.IcosahedronGeometry(0.1, 0);
  const ink = new THREE.MeshBasicMaterial({ color: '#f4ead0', fog: false });
  return {
    update(run) {
      const list = run.stones || [];
      list.forEach((s, i) => {
        if (!pool[i]) { pool[i] = new THREE.Mesh(geo, ink); scene.add(pool[i]); }
        pool[i].visible = true;
        pool[i].position.set(s.x, s.y, s.z);
        pool[i].rotation.y = Math.atan2(s.vx, s.vz);
        pool[i].scale.set(1, 1, 3.2);
      });
      for (let i = list.length; i < pool.length; i++) pool[i].visible = false;
    },
  };
}
