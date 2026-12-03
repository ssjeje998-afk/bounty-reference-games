// Herbs and flowers for the café and the bees: basil, mint, marigold, nasturtium.
import * as THREE from 'three';
import { paint, leafGeo, leaf, stem, ball, flower, rosette, mix, seedling, cachedGeo, put } from './parts.js';

/** Upright stems with opposite leaf pairs, each pair turned a quarter from the last (the mint family). */
function pairedStems(g, rnd, { stems, h, spread, nodes, geo, mat, stemMat, len, wf = 1.25 }) {
  const tops = [];
  for (let j = 0; j < stems; j++) {
    const a = j * 2.4 + rnd() * 0.4, base = [Math.sin(a) * spread * 0.4, 0, Math.cos(a) * spread * 0.3];
    const top = [Math.sin(a) * spread * 1.3, h * (0.8 + rnd() * 0.3), Math.cos(a) * spread];
    stem(g, base, top, 0.006, stemMat);
    tops.push(top);
    for (let i = 1; i <= nodes; i++) {
      const t = i / nodes, yaw = a + i * 1.57, l = len * (1.25 - 0.5 * t), e = 0.3 + t * 0.6;
      leaf(g, geo, mat, mix(base, top, t), yaw, e, l, wf);
      leaf(g, geo, mat, mix(base, top, t), yaw + Math.PI, e, l, wf);
    }
  }
  return tops;
}

function basil(g, s, rnd) {
  if (s === 1) return seedling(g, rnd, '#62bd44', { shape: 'round', len: 0.035, h: 0.025 });
  pairedStems(g, rnd, {
    stems: [0, 0, 2, 3, 4][s], h: [0, 0, 0.1, 0.16, 0.2][s], spread: [0, 0, 0.05, 0.1, 0.13][s], nodes: Math.min(s, 2) + 1,
    geo: leafGeo('oval', { fold: 0.45, bend: 0.2 }), mat: paint('#56ba3b', 'gloss'), stemMat: paint('#6aa848', 'stem'), len: 0.065 + 0.01 * s,
  });
}

function mint(g, s, rnd) {
  const tops = pairedStems(g, rnd, {
    stems: [0, 2, 3, 4, 5][s], h: [0, 0.06, 0.12, 0.17, 0.21][s], spread: [0, 0.02, 0.08, 0.12, 0.14][s], nodes: Math.min(s, 2) + 1,
    geo: leafGeo('oval', { fold: 0.3, bend: 0.1, ruffle: 0.06 }), mat: paint('#4b9a4a'), stemMat: paint('#5f7a4a', 'stem'), len: 0.05 + 0.012 * s,
  });
  if (s === 4) tops.forEach((t, i) => i % 2 === 0 && ball(g, [t[0], t[1] + 0.035, t[2]], 0.017, paint('#b79ad9', 'stem'), [1, 3, 1], 'gem'));
}

function marigold(g, s, rnd) {
  if (s === 1) return seedling(g, rnd, '#4c8a3a', { shape: 'spoon', len: 0.04 });
  const k = [0, 0, 0.6, 0.85, 1][s], green = paint('#3d7a36');
  ball(g, [0, 0.05 * k, 0], 0.1 * k, paint('#356e30'), [1.3, 0.8, 1.1], 'gem');
  rosette(g, rnd, { at: [0, 0.02, 0], n: 5 + s * 2, geo: leafGeo('oval', { n: 8, jag: 0.45, fold: 0.2, bend: -0.25 }), mat: green, len: 0.2 * k, wf: 0.8, low: 0.4, high: 1.2 });
  if (s < 3) return;
  for (let i = 0; i < 5; i++) {
    const a = i * 2.4, d = i ? 0.07 + 0.05 * (i % 2) : 0, p = [Math.sin(a) * d * 1.3, (s === 3 ? 0.13 : 0.16) + 0.03 * s - d * 0.3, Math.cos(a) * d];
    if (s === 3) { ball(g, p, 0.024, paint('#7a9a32', 'stem'), [1, 1.3, 1], 'bead'); continue; }
    ball(g, p, 0.055, paint(i % 3 ? '#ff8c0a' : '#ffba18', 'stem'), [1, 0.75, 1], 'gem');
    ball(g, [p[0], p[1] + 0.018, p[2]], 0.031, paint('#ec600a', 'stem'), [1, 0.8, 1], 'bead');
  }
}

const NASTURTIUM_FLOWERS = ['#f26a1b', '#e2321f', '#f6a81b'];
function nasturtium(g, s, rnd) {
  const disc = cachedGeo('disc', () => new THREE.CircleGeometry(1, 10).rotateX(-Math.PI / 2)), st = paint('#8ab45a', 'stem');
  const n = [0, 2, 6, 10, 13][s], reach = [0, 0.03, 0.12, 0.2, 0.26][s];
  for (let i = 0; i < n; i++) {
    const yaw = i * 2.4 + rnd() * 0.5, d = reach * (0.35 + 0.65 * rnd()), p = [Math.sin(yaw) * d * 1.3, 0.03 + rnd() * (0.03 + 0.025 * s), Math.cos(yaw) * d];
    stem(g, [0, 0, 0], p, 0.004, st);
    const pad = put(g, disc, paint(i % 2 ? '#80b94c' : '#6aa83f'));
    pad.position.set(p[0], p[1], p[2]);
    pad.scale.setScalar((0.03 + 0.012 * s) * (0.8 + rnd() * 0.4));
    pad.rotation.set((rnd() - 0.5) * 0.6, 0, (rnd() - 0.5) * 0.6);
  }
  if (s < 3) return;
  for (let i = 0; i < (s === 3 ? 4 : 6); i++) {
    const yaw = i * 1.05 + 0.3, p = [Math.sin(yaw) * reach * 0.9, 0.1 + rnd() * 0.04, Math.cos(yaw) * reach * 0.7];
    if (s === 3) ball(g, p, 0.014, paint('#f08a2a', 'stem'), [1, 1.6, 1], 'gem');
    else flower(g, p, 0.058, NASTURTIUM_FLOWERS[i % 3], '#f9d65a', 5, [Math.sin(yaw) * 0.5, 1, Math.cos(yaw) * 0.5 + 0.3]);
  }
}

export const HERB_CROPS = { basil, mint, marigold, nasturtium };
