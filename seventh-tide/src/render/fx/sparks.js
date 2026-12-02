// Bursts of cut-paper chips: splashes, mud, pickups, and the long darts a blow throws off.
import * as THREE from 'three';

const KINDS = {
  hit: { ink: ['#fff4d0', '#ffd27a', '#ffb347'], n: 14, v: 6, up: 3, g: 12, size: 0.16, life: 0.5, dart: true },
  crit: { ink: ['#ffffff', '#fff0b8', '#ffd27a'], n: 22, v: 8, up: 3.4, g: 9, size: 0.2, life: 0.6, dart: true },
  splash: { ink: ['#f3f7f2', '#cfe2e6', '#8fb6c4'], n: 18, v: 3.4, up: 6, g: 13, size: 0.17, life: 0.75 },
  mud: { ink: ['#6b5c52', '#8b7862', '#4a4248'], n: 14, v: 3, up: 4, g: 12, size: 0.16, life: 0.6 },
  pick: { ink: ['#fff4d0', '#e9c46a'], n: 8, v: 1.6, up: 3.2, g: 4, size: 0.1, life: 0.6 },
  wood: { ink: ['#c99a62', '#8d6a48', '#e8d0a0'], n: 12, v: 3.4, up: 3, g: 11, size: 0.15, life: 0.6 },
  ember: { ink: ['#ffd27a', '#ff8a2a', '#e0451f'], n: 12, v: 2.2, up: 4, g: -1, size: 0.09, life: 0.9 },
};

const UP = new THREE.Vector3(0, 1, 0);
const way = new THREE.Vector3();

/** createSparks(scene) -> { burst(kind, x, y, z), update(dt) } */
export function createSparks(scene, max = 320) {
  const geo = new THREE.TetrahedronGeometry(1, 0);
  const mesh = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ fog: false }), max);
  mesh.frustumCulled = false;
  mesh.count = 0;
  mesh.layers.set(1);
  scene.add(mesh);
  const bits = [];
  const o = new THREE.Object3D();
  const c = new THREE.Color();
  function burst(kind, x, y, z, scale = 1) {
    const k = KINDS[kind] || KINDS.hit;
    for (let i = 0; i < k.n && bits.length < max; i++) {
      const a = Math.random() * 6.28, v = k.v * (0.35 + Math.random() * 0.65) * scale;
      bits.push({ x, y, z, vx: Math.sin(a) * v, vy: k.up * (0.4 + Math.random() * 0.8) * scale, vz: Math.cos(a) * v, g: k.g, s: k.size * (0.6 + Math.random() * 0.8) * scale, t: 0, life: k.life * (0.7 + Math.random() * 0.5), ink: k.ink[i % k.ink.length], dart: !!k.dart, r: Math.random() * 6 });
    }
  }
  function update(dt) {
    for (let i = bits.length - 1; i >= 0; i--) {
      const b = bits[i];
      b.t += dt;
      if (b.t > b.life) { bits.splice(i, 1); continue; }
      b.vy -= b.g * dt;
      b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt;
    }
    bits.forEach((b, i) => {
      o.position.set(b.x, b.y, b.z);
      const s = b.s * (1 - (b.t / b.life) ** 2);
      if (b.dart) {
        o.quaternion.setFromUnitVectors(UP, way.set(b.vx, b.vy, b.vz).normalize());
        o.scale.set(s * 0.3, s * 2.3, s * 0.3);
      } else {
        o.rotation.set(b.r + b.t * 7, b.r * 2 + b.t * 5, 0);
        o.scale.setScalar(s);
      }
      o.updateMatrix();
      mesh.setMatrixAt(i, o.matrix);
      mesh.setColorAt(i, c.set(b.ink));
    });
    mesh.count = bits.length;
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }
  return { burst, update };
}
