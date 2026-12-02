// Reed beds: clumps of blades with feathered heads, thick in the Reed Sea and fringing the banks.
import * as THREE from 'three';
import { tube } from '../../render/shapes/tube.js';
import { paint } from '../../render/print/paint.js';
import { weld } from '../../render/print/weld.js';
import { PLACES } from '../../world/places.js';
import { groundAt } from '../../world/terrain.js';
import { rng } from '../../world/hash.js';
import { instanced } from './instanced.js';

function clump(seed) {
  const r = rng(seed);
  const parts = [];
  for (let i = 0; i < 9; i++) {
    const a = r() * 6.28, d = r() * 0.34, h = 1.0 + r() * 1.0;
    const lx = Math.sin(a) * 0.32, lz = Math.cos(a) * 0.32;
    parts.push(paint(tube([[Math.sin(a) * d, 0, Math.cos(a) * d], [Math.sin(a) * d + lx * 0.3, h * 0.6, Math.cos(a) * d + lz * 0.3], [Math.sin(a) * d + lx, h, Math.cos(a) * d + lz]], [0.028, 0.02, 0.004], { seg: 3, sides: 3, cap: false }), '#6f7740', '#c7b45e'));
    if (i % 3 === 0) parts.push(paint(tube([[Math.sin(a) * d + lx * 0.9, h * 0.97, Math.cos(a) * d + lz * 0.9], [Math.sin(a) * d + lx * 1.3, h * 1.16, Math.cos(a) * d + lz * 1.3]], [0.05, 0.02], { seg: 2, sides: 4 }), '#8a6a48', '#b98f62'));
  }
  return weld(parts);
}

/** buildReeds(seed) -> Group of instanced clumps */
export function buildReeds(seed) {
  const r = rng(seed + 11);
  let beds = [[], [], []];
  const g = new THREE.Group();
  const shapes = [3, 4, 5].map(clump);
  const drop = (x, z, s) => {
    const y = groundAt(x, z);
    if (y < -0.8) return;
    beds[Math.floor(r() * 3)].push({ x, y: y - 0.05, z, yaw: r() * 6.28, s });
  };
  for (const p of PLACES) {
    const n = p.id === 'reedsea' ? 1100 : p.id === 'hollin' ? 90 : p.id === 'chapel' || p.id === 'rookery' ? 110 : 36;
    for (let i = 0; i < n; i++) {
      const a = r() * 6.28;
      const d = p.id === 'hollin' ? p.r * (0.82 + r() * 0.34) : p.r * Math.sqrt(r()) * 1.1;
      const x = p.x + Math.sin(a) * d, z = p.z + Math.cos(a) * d;
      if (p.id === 'hollin' && z > 2 && Math.abs(x) < 16) continue;
      drop(x, z, 0.75 + r() * 0.7);
    }
    const bed = new THREE.Group();
    bed.userData = { x: p.x, z: p.z, reach: 105 + p.r };
    beds.forEach((b, i) => { if (b.length) bed.add(instanced(shapes[i], b, { sway: 0.7, side: THREE.DoubleSide })); });
    g.add(bed);
    beds = [[], [], []];
  }
  return g;
}
