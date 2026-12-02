// The spear's thrust drawn as one pale brush stroke.
import * as THREE from 'three';

/** createSwipe(scene) -> { fire(x, y, z, yaw, reach, crit), update(dt) } */
export function createSwipe(scene) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute([-0.16, 0, 0, 0.16, 0, 0, 0, 0, 1, -0.5, 0, 0.35, 0.5, 0, 0.35, 0, 0, 1.0], 3));
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: '#fff6dc', transparent: true, side: THREE.DoubleSide, depthWrite: false, fog: false }));
  m.visible = false;
  m.layers.set(1);
  scene.add(m);
  let t = 9;
  return {
    fire(x, y, z, yaw, reach, crit) {
      m.position.set(x, y, z);
      m.rotation.set(0, yaw, 0);
      m.scale.set(crit ? 1.5 : 1, 1, reach);
      m.material.color.set(crit ? '#ffd27a' : '#fff6dc');
      t = 0;
    },
    update(dt) {
      t += dt;
      m.visible = t < 0.34;
      m.material.opacity = 0.9 * (1 - t / 0.34);
    },
  };
}
