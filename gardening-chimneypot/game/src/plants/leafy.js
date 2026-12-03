// Leafy crops grown for their leaves: butterhead lettuce, spinach, rainbow chard, curly kale, cabbage.
import { paint, leafGeo, leaf, stem, ball, rosette, stalkLeaf, seedling } from './parts.js';

const GROWTH = [0, 0, 0.6, 0.84, 1];

function lettuce(g, s, rnd) {
  if (s === 1) return seedling(g, rnd, '#a3d85e', { shape: 'round', len: 0.05, trueLeaf: 0.04 });
  const geo = leafGeo('round', { fold: 0.35, bend: 0.3, ruffle: 0.08 }), k = GROWTH[s];
  rosette(g, rnd, { n: 3 + s * 3, geo, mat: (i) => paint(i % 3 ? '#a3d85e' : '#86c24c'), len: 0.3 * k, low: 0.1, high: 1.0, wf: 1.1 });
  if (s > 2) ball(g, [0, 0.06 * k, 0], s === 3 ? 0.09 : 0.13, paint('#d9f09a'), [1, 0.8, 1], 'gem');
}

function spinach(g, s, rnd) {
  if (s === 1) return seedling(g, rnd, '#4f9a3e', { shape: 'spoon', len: 0.055 });
  const geo = leafGeo('oval', { fold: 0.25, bend: 0.12 }), mat = paint('#2b6a2e', 'gloss'), st = paint('#5f9a45', 'stem');
  for (let i = 0; i < 2 + s * 2; i++) {
    stalkLeaf(g, [0, 0, 0], i * 2.4 + rnd() * 0.4, 0.9 + rnd() * 0.4, 0.035 + 0.022 * s, 0.006, st, geo, mat, 0.07 + 0.052 * s, 0.35 + rnd() * 0.4, 0.95);
  }
}

// Rainbow chard: big glossy dark-green crinkled leaves held up on thick stems of mixed colours.
const CHARD_STEMS = ['#e02a3c', '#f6c62a', '#d93a8c', '#f5efdc', '#f08424', '#b81f2e'];
function chard(g, s, rnd) {
  if (s === 1) return seedling(g, rnd, '#4f9a3a', { len: 0.05, trueLeaf: 0.04 });
  const k = GROWTH[s];
  for (let i = 0; i < [0, 0, 4, 6, 8][s]; i++) {
    const c = CHARD_STEMS[i % 6], geo = leafGeo('oval', { n: 8, fold: 0.25, ruffle: 0.16, bend: -0.12, vein: c, edge: '#21522a' });
    stalkLeaf(g, [0, 0, 0], i * 2.4 + rnd() * 0.3, 1.15 + rnd() * 0.2, 0.24 * k, 0.022, paint(c, 'gloss'), geo, paint('#ffffff', 'tinted'), 0.3 * k, 0.6 + rnd() * 0.25, 1.3);
  }
}

function kale(g, s, rnd) {
  if (s === 1) return seedling(g, rnd, '#5a9a5e', { len: 0.05, trueLeaf: 0.035 });
  const k = GROWTH[s], h = [0, 0, 0.04, 0.12, 0.18][s], n = 3 + s * 2;
  const geo = leafGeo('oval', { n: 10, jag: 0.62, ruffle: 0.28, fold: 0.3, bend: -0.25 });
  stem(g, [0, 0, 0], [0, h + 0.03, 0], 0.018, paint('#6d8a66', 'stem'));
  for (let i = 0; i < n; i++) {
    const f = i / n;
    leaf(g, geo, paint(i % 2 ? '#2e5d3d' : '#3e7049'), [0, h * (0.3 + 0.7 * f), 0], i * 2.4 + rnd() * 0.4, 0.7 + 0.55 * f + rnd() * 0.2, 0.34 * k * (1.1 - 0.3 * f));
  }
}

function cabbage(g, s, rnd) {
  if (s === 1) return seedling(g, rnd, '#86b8a2', { len: 0.055, trueLeaf: 0.045 });
  const wrap = leafGeo('round', { fold: 0.25, bend: 0.25, ruffle: 0.05 }), k = GROWTH[s];
  rosette(g, rnd, { n: 6 + s, geo: wrap, mat: (i) => paint(i % 2 ? '#6f9e8f' : '#80ae9c'), len: 0.36 * k, low: 0.14, high: 0.7, wf: 1.15 });
  if (s < 3) return rosette(g, rnd, { n: 3, geo: wrap, mat: paint('#94c0a6'), len: 0.11, low: 1.1, high: 1.3 });
  const r = s === 3 ? 0.085 : 0.13;
  ball(g, [0, r * 0.85, 0], r, paint('#b6d8a2'), [1, 0.9, 1], 'gem');
  rosette(g, rnd, { at: [0, 0.02, 0], n: 4, geo: wrap, mat: paint('#94c0a6'), len: r * 1.5, low: 1.0, high: 1.3 });
}

export const LEAFY_CROPS = { lettuce, spinach, chard, kale, cabbage };
