// Roots and alliums: radish, carrot, beetroot, spring onion, garlic. Small crops grow as a little
// clump per cell so the cell reads as a patch; from stage 3 the roots push their shoulders up.
import { paint, leafGeo, leaf, stem, ball, spots, row, seedling, stalkLeaf } from './parts.js';

/** Sprouts come up as a loose triangle; from stage 2 the crop stands in a staggered row of n. */
const sown = (s, n, rnd) => (s === 1 ? spots(3, 0.13, rnd) : row(n, rnd));

function radish(g, s, rnd) {
  const geo = leafGeo('spoon', { jag: 0.6, bend: -0.1 }), green = paint('#4f9a35');
  for (const [x, z] of sown(s, 4, rnd)) {
    if (s === 1) { seedling(g, rnd, '#7cc444', { at: [x, 0, z], shape: 'heart', len: 0.05 }); continue; }
    const r = [0, 0, 0, 0.054, 0.078][s];
    if (r) ball(g, [x, r * 0.65, z], r, paint('#f2306c', 'fruit'));
    for (let i = 0; i < 2 + s; i++) leaf(g, geo, green, [x, r * 1.5, z], i * 2.4 + rnd(), 1.05 + rnd() * 0.3, (0.1 + 0.045 * s) * (0.9 + rnd() * 0.2), 1.1);
  }
}

function carrot(g, s, rnd) {
  const green = paint('#4fae3a');
  for (const [x, z] of sown(s, 4, rnd)) {
    if (s === 1) {
      for (let i = 0; i < 4; i++) leaf(g, leafGeo('frond', { n: 6, jag: 0.4, fold: 0 }), paint('#6cc04a'), [x, 0, z], i * 1.6 + rnd(), 1.0, 0.08, 1.6);
      continue;
    }
    const sh = [0, 0, 0, 0.04, 0.055][s];
    if (sh) stem(g, [x, 0.045, z], [x, -0.14, z], sh, paint('#f27b1a', 'fruit'), 'cone');
    const frond = leafGeo('frond', { n: 12, jag: 0.3, fold: 0.1, bend: -0.2 });
    for (let i = 0; i < 3 + s; i++) leaf(g, frond, green, [x, 0.04, z], i * 2.4 + rnd(), 1.0 + rnd() * 0.35, (0.08 + 0.065 * s) * (0.85 + rnd() * 0.3), 1.5);
  }
}

function beetroot(g, s, rnd) {
  const geo = leafGeo('oval', { fold: 0.2, ruffle: 0.06, bend: -0.15, vein: '#c0213f', edge: '#3a6e33' });
  const red = paint('#b8213f', 'stem'), leafMat = paint('#ffffff', 'tinted');
  for (const [x, z] of sown(s, 3, rnd)) {
    if (s === 1) { seedling(g, rnd, '#6a9a3e', { at: [x, 0, z], len: 0.055 }); continue; }
    const r = [0, 0, 0, 0.062, 0.086][s];
    if (r) ball(g, [x, r * 0.6, z], r, paint('#86163f', 'fruit'));
    for (let i = 0; i < 2 + s; i++) {
      stalkLeaf(g, [x, r, z], i * 2.4 + rnd(), 1.15, 0.03 + 0.03 * s, 0.008, red, geo, leafMat, 0.09 + 0.052 * s, 0.75 + rnd() * 0.3, 1.1);
    }
  }
}

function scallion(g, s, rnd) {
  const n = [0, 2, 4, 5, 5][s], h = [0, 0.08, 0.22, 0.33, 0.4][s], blade = paint(s === 1 ? '#6cb07c' : '#4f9470'), white = paint('#f1f1e2', 'fruit');
  for (const [cx, cz] of sown(s, 3, rnd)) {
    for (let i = 0; i < n; i++) {
      const a = i * 2.4 + rnd(), d = 0.012 + 0.045 * rnd(), x = cx + Math.cos(a) * d, z = cz + Math.sin(a) * d;
      const hh = h * (0.75 + rnd() * 0.35), lean = 0.08 + rnd() * 0.18;
      stem(g, [x, 0, z], [x + Math.cos(a) * hh * lean, hh, z + Math.sin(a) * hh * lean], [0, 0.012, 0.015, 0.02, 0.022][s], blade, 'taper');
      if (s > 2) ball(g, [x, 0.025, z], 0.025, white, [1, 1.6, 1], 'bead');
    }
  }
}

function garlic(g, s, rnd) {
  const geo = leafGeo('strap', { fold: 0.3, bend: -0.3 }), blue = paint('#79a07a'), yellowing = paint('#c2b25e');
  const len = [0, 0.08, 0.22, 0.32, 0.34][s], n = s + 1;
  for (const [x, z] of sown(s, 3, rnd)) {
    const yaw0 = 0.9 + rnd() * 0.5, neck = [x, 0.02 + 0.025 * s, z];
    stem(g, [x, 0, z], neck, 0.018, paint('#d3dcb2', 'stem'));
    for (let i = 0; i < n; i++) {
      leaf(g, geo, s === 4 && i < 2 ? yellowing : blue, [x, neck[1] * (0.4 + (0.6 * i) / n), z],
        yaw0 + (i % 2) * Math.PI + (rnd() - 0.5) * 0.3, 0.85 + (0.55 * i) / n, len * (1 - 0.08 * i), 2.8);
    }
    if (s === 3) { // the scape: a curly flower stalk ending in a pointed bud
      let p = [x, 0.3, z];
      stem(g, neck, p, 0.009, blue);
      for (let k = 1; k <= 6; k++) {
        const a = Math.PI - k * 0.95, q = [x + 0.05 + Math.cos(a) * 0.05, 0.33 + Math.sin(a) * 0.05, z];
        stem(g, p, q, 0.009, blue);
        p = q;
      }
      ball(g, p, 0.02, paint('#c9d6b0', 'stem'), [1, 1.8, 1], 'bead');
    }
    if (s === 4) ball(g, [x, 0.035, z], 0.065, paint('#f2ebdc', 'fruit'), [1, 0.85, 1]);
  }
}

export const ROOT_CROPS = { radish, carrot, beetroot, scallion, garlic };
