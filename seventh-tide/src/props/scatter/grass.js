// Cord-grass on the dry crown of Hollin Bank and the other banks.
import * as THREE from 'three';
import { place } from '../../render/shapes/place.js';
import { paint } from '../../render/print/paint.js';
import { weld } from '../../render/print/weld.js';
import { PLACES } from '../../world/places.js';
import { groundAt } from '../../world/terrain.js';
import { rng } from '../../world/hash.js';
import { instanced } from './instanced.js';

/** One blade: two flat triangles. */
function blade() {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute([-0.035, 0, 0, 0.035, 0, 0, 0.05, 0.2, 0, 0.035, 0, 0, 0.09, 0.34, 0, 0.05, 0.2, 0], 3));
  g.computeVertexNormals();
  return g;
}

function tuft() {
  const parts = [];
  for (let i = 0; i < 6; i++) parts.push(paint(place(blade(), { turn: [0.25, i * 1.05, 0], at: [Math.sin(i * 1.05) * 0.05, 0, Math.cos(i * 1.05) * 0.05], scale: 0.9 + (i % 3) * 0.25 }), '#5f7038', '#a8a854'));
  return weld(parts);
}

/** buildGrass(seed) -> Group, one bed a place */
export function buildGrass(seed) {
  const r = rng(seed + 37);
  const group = new THREE.Group();
  const shape = tuft();
  for (const p of PLACES) {
    const spots = [];
    const n = p.id === 'hollin' ? 620 : p.top > -0.2 ? 420 : 0;
    for (let i = 0; i < n; i++) {
      const a = r() * 6.28, d = p.r * Math.sqrt(r());
      const x = p.x + Math.sin(a) * d, z = p.z + Math.cos(a) * d, y = groundAt(x, z);
      if (y < 0.0) continue;
      spots.push({ x, y: y - 0.02, z, yaw: r() * 6.28, s: 0.6 + r() * 0.8 });
    }
    if (!spots.length) continue;
    const m = instanced(shape, spots, { sway: 0.9, side: THREE.DoubleSide });
    m.layers.set(1);
    m.userData = { x: p.x, z: p.z, reach: 60 + p.r };
    group.add(m);
  }
  return group;
}
