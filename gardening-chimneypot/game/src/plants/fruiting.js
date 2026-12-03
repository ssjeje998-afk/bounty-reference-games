// Fruiting crops grown for what hangs or lies under the leaves: chilli, aubergine, courgette,
// pumpkin, strawberry. Fruit is placed toward the front and outside so it reads from above.
import * as THREE from 'three';
import { paint, leafGeo, leaf, stem, ball, flower, bush, along, spots, seedling, stalkLeaf, cachedGeo, put } from './parts.js';

function chilli(g, s, rnd) {
  if (s === 1) return seedling(g, rnd, '#3f8a3a', { len: 0.04, h: 0.035, trueLeaf: 0.03 });
  const tips = bush(g, rnd, {
    h: [0, 0, 0.24, 0.38, 0.45][s], w: [0, 0, 0.12, 0.18, 0.21][s], n: 3 + s, leaves: 4, len: 0.1,
    geo: leafGeo('oval', { fold: 0.3, bend: -0.1 }), mat: paint('#3a8a34', 'gloss'), stemMat: paint('#5a8a3a', 'stem'),
  });
  tips.forEach((t, i) => {
    if (s === 3) flower(g, [t[0] * 1.15, t[1], t[2] * 1.15], 0.032, '#fbfaf2', '#e8d870', 5, [t[0], 0.5, t[2] + 0.1]);
    if (s < 4) return;
    for (const k of [0, 1]) {
      const a = [t[0] * (1.1 + k * 0.15), t[1] - 0.03 - k * 0.06, t[2] * (1.1 + k * 0.15)];
      stem(g, a, [a[0] + t[0] * 0.25, a[1] - 0.16, a[2] + t[2] * 0.25], 0.025, paint((i + k) % 4 === 3 ? '#ff8a12' : '#ec1f14', 'fruit'), 'cone');
    }
  });
}

function aubergine(g, s, rnd) {
  if (s === 1) return seedling(g, rnd, '#5f8a52', { len: 0.045, h: 0.035, trueLeaf: 0.035 });
  const tips = bush(g, rnd, {
    h: [0, 0, 0.28, 0.44, 0.52][s], w: [0, 0, 0.13, 0.19, 0.22][s], n: 2 + s, leaves: 3, len: 0.16, wf: 1.25,
    geo: leafGeo('oval', { fold: 0.2, bend: -0.2, ruffle: 0.05 }), mat: paint('#5d8150'), stemMat: paint('#5b4560', 'stem'),
  });
  tips.forEach((t, i) => {
    if (s === 3) flower(g, [t[0] * 1.15, t[1] - 0.03, t[2] * 1.15], 0.045, '#9b68d4', '#f2cf3a', 5, [t[0], 0.3, t[2] + 0.2]);
    if (s < 4 || i > 2) return;
    const top = [t[0] * 1.3, t[1] * 0.78, t[2] * 1.3 + 0.06];
    stem(g, t, top, 0.008, paint('#4f7a3a', 'stem'));
    ball(g, [top[0], top[1] - 0.13, top[2]], 0.072, paint('#4a1d63', 'fruit'), [1, 2.0, 1]);
    ball(g, top, 0.036, paint('#4f7a3a', 'gloss'), [1.3, 0.6, 1.3], 'bead');
  });
}

function courgette(g, s, rnd) {
  if (s === 1) return seedling(g, rnd, '#5f9a3a', { len: 0.07, h: 0.03 });
  const geo = leafGeo('round', { n: 8, jag: 0.68, fold: 0.18, bend: -0.12 }), st = paint('#79a650', 'stem');
  for (let i = 0; i < [0, 0, 4, 6, 7][s]; i++) {
    stalkLeaf(g, [0, 0.03, 0], i * 2.4 + rnd() * 0.4, 1.0 + rnd() * 0.3, 0.08 + 0.05 * s, 0.009, st, geo, paint(i % 2 ? '#3d7a30' : '#4f8c3a'), 0.13 + 0.045 * s, 0.25 + rnd() * 0.3);
  }
  if (s < 3) return;
  const gold = (p, to) => flower(g, p, 0.08, '#ffc21a', '#f39a12', 5, to);
  gold([0.12, 0.1, 0.12], [0.4, 1, 0.5]);
  if (s === 3) return gold([-0.12, 0.09, 0.1], [-0.4, 1, 0.4]);
  [0.35, -0.55, 1.2].forEach((yaw, i) => {
    const c = along([0, 0.04, 0], yaw, 0, 0.27), m = ball(g, c, 0.042, paint(i === 2 ? '#4f8a35' : '#2c6626', 'fruit'), [1, 1, 3.4]);
    m.rotation.y = yaw;
    if (i === 0) gold(along(c, yaw, 0.1, 0.15), [Math.sin(yaw), 0.8, Math.cos(yaw)]);
  });
}

function pumpkinGeo() {
  return cachedGeo('pumpkin', () => {
    const geo = new THREE.SphereGeometry(1, 16, 10), p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 - 0.1 * Math.abs(Math.sin(Math.atan2(z, x) * 4)) ** 0.7;
      p.setXYZ(i, x * k, y * 0.7 - (Math.abs(y) > 0.9 ? 0.08 * Math.sign(y) : 0), z * k);
    }
    geo.computeVertexNormals();
    return geo;
  });
}

function pumpkin(g, s, rnd) {
  if (s === 1) return seedling(g, rnd, '#5c9a3c', { len: 0.075, h: 0.03 });
  const geo = leafGeo('round', { n: 8, jag: 0.7, fold: 0.2, bend: -0.15 }), vine = paint('#6f9a45', 'stem'), reach = [0, 0, 0.32, 0.45, 0.52][s];
  [-2.4, 2.3, -1.4, 1.5].slice(0, s).forEach((yaw, vi) => {
    let p = [0, 0.02, 0];
    for (let i = 1; i <= 3; i++) {
      const q = along([0, 0.02, 0], yaw + (rnd() - 0.5) * 0.3, 0, (reach * i) / 3);
      stem(g, p, q, 0.009, vine);
      p = q;
      stalkLeaf(g, p, yaw + (i % 2 ? 1 : -1), 1.2, 0.09 + 0.03 * s, 0.007, vine, geo, paint((vi + i) % 2 ? '#4a8834' : '#3e7a2e'), 0.13 + 0.045 * s, 0.35);
    }
  });
  if (s === 3) {
    flower(g, [0.05, 0.07, 0.15], 0.075, '#f6b01a', '#f08c10', 5, [0.2, 1, 0.6]);
    ball(g, [-0.1, 0.04, 0.12], 0.04, paint('#7fa83a', 'fruit'), [1, 0.8, 1]);
  }
  if (s === 4) {
    const fruit = put(g, pumpkinGeo(), paint('#f27a17', 'fruit'));
    fruit.position.set(0.03, 0.14, 0.2);
    fruit.scale.setScalar(0.21);
    stem(g, [0.03, 0.27, 0.2], [0.06, 0.34, 0.18], 0.02, paint('#6e6a33', 'stem'), 'taper');
  }
}

function strawberry(g, s, rnd) {
  const geo = leafGeo('oval', { jag: 0.72, fold: 0.35, bend: -0.05 }), leafMat = paint('#3d8a3a'), st = paint('#6a9a48', 'stem');
  const n = [0, 2, 3, 4, 5][s], stalk = [0, 0.035, 0.07, 0.1, 0.11][s], len = [0, 0.04, 0.06, 0.078, 0.085][s];
  for (const [x, z] of spots(s === 1 ? 2 : 3, 0.15, rnd)) {
    if (s >= 3) ball(g, [x, 0, z], 0.15, paint('#c49d4c', 'wood'), [1.1, 0.07, 0.85], 'gem');
    for (let i = 0; i < n; i++) {
      const yaw = i * 2.4 + rnd() * 0.5, end = stalkLeaf(g, [x, 0.01, z], yaw, 1.0, stalk, 0.004, st, geo, leafMat, len, 0.3);
      leaf(g, geo, leafMat, end, yaw + 0.8, 0.3, len * 0.9);
      leaf(g, geo, leafMat, end, yaw - 0.8, 0.3, len * 0.9);
    }
    if (s < 3) continue;
    const out = Math.atan2(x, z);
    for (let j = 0; j < (s === 3 ? 2 : 1); j++) flower(g, along([x, 0.07, z], out + j * 1.4 - 0.7, 0, 0.09), 0.034, '#fffdf4', '#f3c631', 5, [0, 1, 0.5]);
    if (s === 4) for (let j = 0; j < 3; j++) {
      const b = along([x, 0.03, z], out + j * 0.9 - 1.0 + (rnd() - 0.5) * 0.3, 0, 0.12 + rnd() * 0.04);
      ball(g, b, 0.042, paint('#f0202f', 'fruit'), [1, 1.25, 1]);
      ball(g, [b[0], b[1] + 0.047, b[2]], 0.021, paint('#3d8a3a', 'gloss'), [1.4, 0.5, 1.4], 'bead');
    }
  }
}

export const FRUITING_CROPS = { chilli, aubergine, courgette, pumpkin, strawberry };
