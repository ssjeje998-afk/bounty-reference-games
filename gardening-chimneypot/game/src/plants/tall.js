// Tall crops that tower over the bed: sunflower (head turned toward the camera side, south-east)
// and sweetcorn (two stalks per cell, tassels, cobs in their husks).
import { paint, leafGeo, leaf, stem, ball, flower, pivot, along, mix, seedling, wiltNow } from './parts.js';

function sunflower(g, s, rnd) {
  if (s === 1) return seedling(g, rnd, '#6aa83c', { len: 0.07, h: 0.05 });
  const H = [0, 0, 0.45, 1.15, 1.6][s], top = [0.02, H, 0.04];
  const geo = leafGeo('heart', { fold: 0.2, bend: -0.25, ruffle: 0.04 }), leafMat = paint('#4d8c35'), stemMat = paint('#6c9a3c', 'stem');
  stem(g, [0, 0, 0], top, 0.02, stemMat, 'taper');
  const n = [0, 0, 5, 8, 9][s];
  for (let i = 0; i < n; i++) {
    const f = i / n;
    leaf(g, geo, leafMat, mix([0, 0.03, 0], top, (s === 2 ? 0 : 0.12) + f * 0.8), i * 2.5 + rnd() * 0.4, 0.25 + 0.3 * f, (s === 2 ? 0.19 : 0.27) * (1 - 0.4 * f), 1.1);
  }
  if (s === 2) return;
  if (s === 3) {
    ball(g, top, 0.07, paint('#5f8f34'), [1, 0.8, 1], 'gem');
    for (let i = 0; i < 7; i++) leaf(g, leafGeo('oval'), paint('#5f8f34'), top, i * 0.9, 0.9, 0.09);
    return;
  }
  const head = pivot(g, top, [0.3, 0.32 - wiltNow() * 1.2, 1]);
  ball(head, [0, -0.02, 0], 0.15, paint('#5d8c36'), [1, 0.22, 1], 'gem');
  flower(head, [0, 0, 0], 0.29, '#f9c31b', null, 16);
  flower(head, [0, 0.012, 0], 0.23, '#f0a417', null, 16).rotation.y = 0.2;
  ball(head, [0, 0.02, 0], 0.13, paint('#5a3315', 'stem'), [1, 0.3, 1], 'gem');
  ball(head, [0, 0.04, 0], 0.07, paint('#3e2210', 'stem'), [1, 0.3, 1], 'gem');
}

function sweetcorn(g, s, rnd) {
  const blade = leafGeo('strap', { n: 6, fold: 0.25, bend: -0.45 }), leafMat = paint('#6aa63e'), stemMat = paint('#86b24c', 'stem');
  const tassel = paint('#d6bb6a', 'stem'), H = [0, 0.1, 0.42, 1.2, 1.55][s];
  for (const [x, z] of [[-0.14, 0.02], [0.15, -0.03]]) {
    if (s === 1) {
      for (let i = 0; i < 3; i++) leaf(g, blade, leafMat, [x, 0, z], i * 2.1 + rnd(), 1.25, 0.1);
      continue;
    }
    const top = [x, H, z], n = [0, 0, 4, 7, 8][s];
    stem(g, [x, 0, z], top, 0.018, stemMat, 'taper');
    for (let i = 0; i < n; i++) {
      leaf(g, blade, leafMat, [x, H * (0.06 + (0.75 * i) / n), z], (i % 2) * Math.PI + 0.6 + rnd() * 0.5, 0.75 + rnd() * 0.3, Math.min(0.48, 0.24 + H * 0.16));
    }
    if (s < 3) continue;
    stem(g, top, [x, H + 0.13, z], 0.005, tassel);
    for (let k = 0; k < 6; k++) stem(g, top, along(top, k * 1.05 + rnd() * 0.4, 0.25 + rnd() * 0.4, 0.13), 0.004, tassel);
    if (s < 4) continue;
    const cob = pivot(g, [x, H * 0.45, z], [Math.sin(0.4 + x * 4), 1.6, Math.cos(0.4 + x * 4)]);
    ball(cob, [0, 0.1, 0], 0.046, paint('#f6d03c', 'fruit'), [1, 2.4, 1]);
    for (let k = 0; k < 3; k++) leaf(cob, leafGeo('oval', { fold: 0.6, bend: 0.1 }), paint('#a8c862'), [0, 0, 0], k * 2.1 + 1, 1.3, 0.15);
    stem(cob, [0, 0.2, 0], [0, 0.27, 0], 0.016, paint('#9a5228', 'stem'), 'cone');
  }
}

export const TALL_CROPS = { sunflower, sweetcorn };
