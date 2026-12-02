// Far gulls: a few black cut marks that wheel over the flats by day.
import * as THREE from 'three';

/** createBirds(scene) -> { update(focus, time, night) } */
export function createBirds(scene, n = 16) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0.3, -1.1, 0.35, -0.1, -0.1, 0, -0.1, 0, 0, 0.3, 0.1, 0, -0.1, 1.1, 0.35, -0.1], 3));
  const mesh = new THREE.InstancedMesh(g, new THREE.MeshBasicMaterial({ color: '#f4f1e4', side: THREE.DoubleSide, fog: false }), n);
  mesh.frustumCulled = false;
  scene.add(mesh);
  const o = new THREE.Object3D();
  return {
    update(focus, time, night) {
      mesh.visible = night < 0.6;
      for (let i = 0; i < n; i++) {
        const a = time * (0.12 + (i % 4) * 0.03) + i * 1.9, r = 22 + (i * 7) % 40;
        o.position.set(focus.x + Math.sin(a) * r + ((i * 37) % 60) - 30, 10 + (i * 5) % 15 + Math.sin(time + i) * 1.2, focus.z + Math.cos(a) * r - 30);
        o.rotation.set(0, a + Math.PI / 2, Math.sin(a * 2) * 0.35);
        o.scale.set(0.45, 0.45 * Math.sin(time * 5 + i * 2) + 0.12, 0.45);
        o.updateMatrix();
        mesh.setMatrixAt(i, o.matrix);
      }
      mesh.instanceMatrix.needsUpdate = true;
    },
  };
}
