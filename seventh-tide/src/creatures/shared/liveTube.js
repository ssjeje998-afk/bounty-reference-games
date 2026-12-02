// A tube whose spine is moved every frame: one draw call for anything that coils.
import * as THREE from 'three';
import { printMaterial } from '../../render/print/material.js';

/** liveTube(rings, sides, radius(k), ink(ring, side)) -> { mesh, bend(points) } ; points = rings Vector3s */
export function liveTube(rings, sides, radius, ink) {
  const n = rings * sides;
  const pos = new THREE.BufferAttribute(new Float32Array(n * 3), 3);
  const nor = new THREE.BufferAttribute(new Float32Array(n * 3), 3);
  const col = new Float32Array(n * 3);
  const idx = [];
  const c = new THREE.Color();
  for (let i = 0; i < rings; i++) for (let j = 0; j < sides; j++) {
    c.set(ink(i, j)).toArray(col, (i * sides + j) * 3);
    if (i === rings - 1) continue;
    const a = i * sides + j;
    const b = i * sides + ((j + 1) % sides);
    idx.push(a, b, a + sides, b, b + sides, a + sides);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', pos);
  g.setAttribute('normal', nor);
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  g.setIndex(idx);
  const mesh = new THREE.Mesh(g, printMaterial({ side: THREE.DoubleSide }));
  mesh.castShadow = true;
  mesh.frustumCulled = false;
  const t = new THREE.Vector3(), u = new THREE.Vector3(), w = new THREE.Vector3(), o = new THREE.Vector3();

  function bend(p) {
    u.set(0, 1, 0.01);
    for (let i = 0; i < rings; i++) {
      t.subVectors(p[Math.min(rings - 1, i + 1)], p[Math.max(0, i - 1)]).normalize();
      u.addScaledVector(t, -u.dot(t)).normalize();
      w.crossVectors(t, u);
      const r = radius(i / (rings - 1));
      for (let j = 0; j < sides; j++) {
        const a = (j / sides) * Math.PI * 2;
        o.copy(u).multiplyScalar(Math.cos(a)).addScaledVector(w, Math.sin(a));
        nor.setXYZ(i * sides + j, o.x, o.y, o.z);
        pos.setXYZ(i * sides + j, p[i].x + o.x * r, p[i].y + o.y * r, p[i].z + o.z * r);
      }
    }
    pos.needsUpdate = true;
    nor.needsUpdate = true;
  }
  return { mesh, bend };
}
