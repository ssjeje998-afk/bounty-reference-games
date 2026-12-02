// Stones, shells and wrack strewn over the flats.
import * as THREE from 'three';
import { ball } from '../../render/shapes/solid.js';
import { rough } from '../../render/shapes/rough.js';
import { place } from '../../render/shapes/place.js';
import { paint } from '../../render/print/paint.js';
import { weld } from '../../render/print/weld.js';
import { tube } from '../../render/shapes/tube.js';
import { groundAt } from '../../world/terrain.js';
import { rng } from '../../world/hash.js';
import { instanced } from './instanced.js';

const stone = (seed) => weld([paint(place(rough(ball(0.5, 1), 0.25, 1.6, seed), { scale: [1.25, 0.6, 1] }), '#5f6a80', '#98a0ab')]);
const wrack = (seed) => weld([0, 1, 2, 3].map((i) => paint(tube([[-0.5 + i * 0.2, 0.02, -0.4], [-0.1 + i * 0.1, 0.12, Math.sin(i + seed) * 0.3], [0.4 - i * 0.1, 0.03, 0.5]], [0.03, 0.09, 0.02], { seg: 5, sides: 5, squash: 0.5 }), '#3f4a38', '#6a6a3c')));

/** buildStones(seed) -> Group */
export function buildStones(seed) {
  const r = rng(seed + 23);
  const a = [], b = [], w = [];
  for (let i = 0; i < 420; i++) {
    const x = (r() - 0.5) * 400, z = (r() - 0.5) * 400;
    if (Math.hypot(x, z) < 9) continue;
    const spot = { x, y: groundAt(x, z) + 0.05, z, yaw: r() * 6.28, s: 0.25 + r() * r() * 1.5 };
    (r() < 0.5 ? a : b).push(spot);
  }
  for (let i = 0; i < 260; i++) {
    const t = r() * 6.28, d = 24 + r() * 9;
    const x = i < 110 ? Math.sin(t) * d : (r() - 0.5) * 360, z = i < 110 ? Math.cos(t) * d : (r() - 0.5) * 360;
    w.push({ x, y: groundAt(x, z), z, yaw: r() * 6.28, s: 0.6 + r() * 1.1 });
  }
  const g = new THREE.Group();
  g.add(instanced(stone(1), a), instanced(stone(2), b), instanced(wrack(1), w, { side: THREE.DoubleSide }));
  return g;
}
