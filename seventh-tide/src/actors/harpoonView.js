// Harpoons in flight and the line back to Ansa's hand.
import * as THREE from 'three';
import { buildHarpoon } from './ansa/tools.js';

/** createHarpoonView(scene) -> { update(run, hand) } */
export function createHarpoonView(scene) {
  const pool = [];
  const line = new THREE.Line(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(6), 3)), new THREE.LineBasicMaterial({ color: '#e9dfc6' }));
  line.frustumCulled = false;
  scene.add(line);
  function update(run, hand) {
    const list = run.harpoons || [];
    list.forEach((h, i) => {
      if (!pool[i]) { pool[i] = buildHarpoon(); scene.add(pool[i]); }
      const m = pool[i];
      m.visible = true;
      m.position.set(h.x, h.y, h.z);
      m.rotation.set(-Math.atan2(h.vy || 0, Math.hypot(h.vx || 0, h.vz || 0) || 1), Math.atan2(h.vx || 0, h.vz || 1), 0, 'YXZ');
    });
    for (let i = list.length; i < pool.length; i++) pool[i].visible = false;
    line.visible = list.length > 0;
    if (list.length) {
      const a = line.geometry.attributes.position;
      a.setXYZ(0, hand.x, hand.y, hand.z);
      a.setXYZ(1, list[0].x, list[0].y, list[0].z);
      a.needsUpdate = true;
    }
  }
  return { update };
}
