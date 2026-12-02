// The far shore: two or three flat paper hills at the edge of sight, and lone sea stacks.
import * as THREE from 'three';

function ridge(radius, seed, height, from, to) {
  const pos = [];
  const n = 90;
  const h = (k) => {
    const a = k * 34 + seed;
    const shape = Math.max(0, Math.sin(k * Math.PI));
    return (0.35 + 0.35 * Math.sin(a * 0.37) + 0.2 * Math.sin(a * 0.9 + 1) + 0.1 * Math.sin(a * 2.3)) * height * shape;
  };
  for (let i = 0; i < n; i++) {
    const k0 = i / n, k1 = (i + 1) / n;
    const a0 = from + (to - from) * k0, a1 = from + (to - from) * k1;
    const x0 = Math.sin(a0) * radius, z0 = Math.cos(a0) * radius, x1 = Math.sin(a1) * radius, z1 = Math.cos(a1) * radius;
    const h0 = Math.max(0.5, h(k0)), h1 = Math.max(0.5, h(k1));
    pos.push(x0, -2, z0, x1, -2, z1, x1, h1, z1, x0, -2, z0, x1, h1, z1, x0, h0, z0);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  return g;
}

/** createFarShore() -> { group, set(plate) } */
export function createFarShore() {
  const group = new THREE.Group();
  const layers = [[640, 2, 46, 2.2, 4.1, 0.62], [560, 9, 30, 3.0, 5.0, 0.42], [600, 17, 38, 0.2, 1.5, 0.55], [540, 5, 20, 5.4, 6.6, 0.4]].map(([r, seed, h, a, b, k]) => {
    const m = new THREE.Mesh(ridge(r, seed, h, a, b), new THREE.MeshBasicMaterial({ fog: false, side: THREE.DoubleSide }));
    m.frustumCulled = false;
    m.renderOrder = -5;
    group.add(m);
    return { m, k };
  });
  function set(plate) {
    for (const l of layers) l.m.material.color.copy(plate.mid).lerp(plate.low, l.k).multiplyScalar(0.93);
  }
  return { group, set };
}
