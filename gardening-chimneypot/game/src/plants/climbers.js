// Climbers that bring their own supports: sugar peas on a cane-and-string fence, runner beans up a
// cane tepee, tomatoes tied to a stake.
import { paint, leafGeo, leaf, stem, ball, flower, cane, mix, along, seedling } from './parts.js';

/** A stem climbing from a to b in wobbly steps, twining round a cane when twist > 0. Returns its nodes. */
function climb(g, rnd, a, b, segs, r, mat, twist = 0, wobble = 0.02) {
  const nodes = [a];
  for (let i = 1; i <= segs; i++) {
    const t = i / segs, j = i < segs ? (rnd() - 0.5) * wobble : 0, p = mix(a, b, t);
    nodes.push([p[0] + Math.cos(t * twist) * 0.014 * Math.sign(twist) + j, p[1], p[2] + Math.sin(t * twist) * 0.014 + j]);
    stem(g, nodes[i - 1], nodes[i], r, mat);
  }
  return nodes;
}

/** A bent seedling hook pushing up with two first leaves (peas and beans). */
function hook(g, hex) {
  const st = paint(hex, 'stem'), geo = leafGeo('oval', { fold: 0.3 });
  stem(g, [0, 0, 0], [0, 0.07, 0], 0.006, st);
  stem(g, [0, 0.07, 0], [0.03, 0.06, 0.01], 0.006, st);
  leaf(g, geo, paint(hex), [0.03, 0.06, 0.01], 0.8, 0.4, 0.045);
  leaf(g, geo, paint(hex), [0.03, 0.06, 0.01], 2.4, 0.4, 0.045);
}

function pea(g, s, rnd) {
  if (s === 1) return hook(g, '#86bd5c');
  const H = [0, 0, 0.75, 1.05, 1.15][s], top = [0, 0, 0.38, 0.8, 1.0][s];
  const geo = leafGeo('oval', { fold: 0.3, bend: 0.1 }), leafMat = paint('#8cc25e'), stemMat = paint('#7fb257', 'stem');
  for (const x of [-0.29, 0.29]) cane(g, [x, -0.05, 0], [x, H, 0]);
  for (let y = 0.18; y < H; y += 0.2) stem(g, [-0.29, y, 0], [0.29, y, 0], 0.003, paint('#efe6cf', 'wood'));
  let k = 0;
  for (const x of [-0.17, 0, 0.17]) {
    const nodes = climb(g, rnd, [x, 0, 0.02], [x + (rnd() - 0.5) * 0.08, top * (0.85 + rnd() * 0.15), 0.02], 7, 0.005, stemMat, 0, 0.05);
    for (const p of nodes.slice(1)) {
      const back = k++ % 2 ? Math.PI : 0, len = 0.06 + 0.012 * s;
      leaf(g, geo, leafMat, p, back + 0.9, 0.3, len);
      leaf(g, geo, leafMat, p, back - 0.9, 0.3, len);
      if (s === 3 && k % 3 === 0) flower(g, [p[0], p[1], p[2] + 0.04], 0.032, '#fbfaf1', '#dcebb8', 5, [0, 0.4, 1]);
      if (s === 4 && k % 3 === 0) flower(g, [p[0], p[1], p[2] + 0.04], 0.03, '#fbfaf1', '#dcebb8', 5, [0, 0.4, 1]);
      if (s === 4 && k % 3 === 1 && p[1] > 0.2) ball(g, [p[0] + 0.01, p[1] - 0.07, p[2] + 0.04], 0.03, paint('#93d24c', 'fruit'), [0.6, 2.4, 0.38]);
    }
  }
}

function runnerbean(g, s, rnd) {
  if (s === 1) return hook(g, '#4f8c36');
  const apex = [0, 1.45, 0], feet = [[-0.25, 0, -0.16], [0.25, 0, -0.16], [0.25, 0, 0.16], [-0.25, 0, 0.16]];
  const geo = leafGeo('heart', { fold: 0.2, bend: -0.15 }), leafMat = paint('#4a8a32'), stemMat = paint('#5d8f3a', 'stem');
  const scarlet = paint('#e8261c', 'stem'), pod = paint('#5c9c34', 'fruit'), reach = [0, 0, 0.3, 0.82, 0.95][s];
  for (const f of feet) cane(g, [f[0], -0.05, f[2]], mix(f, apex, 1.1));
  feet.forEach((f, fi) => {
    const out = Math.atan2(f[0], f[2]);
    const nodes = climb(g, rnd, f, mix(f, apex, reach), 7, 0.006, stemMat, fi % 2 ? 16 : -16, 0);
    nodes.slice(1).forEach((p, i) => {
      leaf(g, geo, leafMat, p, out + (i % 2 ? 0.9 : -0.9) + (rnd() - 0.5) * 0.4, 0.15 + rnd() * 0.3, 0.13 + 0.015 * s);
      const o = along(p, out + 0.2, 0, 0.06);
      if (s >= 3 && i % 2 === 1 && (s === 3 || i % 4 === 1)) for (let j = 0; j < 3; j++) ball(g, [o[0], o[1] + j * 0.032, o[2]], 0.026 - j * 0.004, scarlet, [1, 1, 1], 'bead');
      if (s === 4 && i % 3 === 2) stem(g, o, [o[0], o[1] - 0.24, o[2] + 0.01], 0.011, pod, 'taper');
    });
  });
}

function tomato(g, s, rnd) {
  if (s === 1) return seedling(g, rnd, '#4f8c3c', { len: 0.04, h: 0.04, trueLeaf: 0.035 });
  const H = [0, 0, 0.5, 0.95, 1.15][s];
  const geo = leafGeo('oval', { n: 8, jag: 0.5, fold: 0.2, bend: -0.25 }), leafMat = paint('#3f7f34'), stemMat = paint('#5b8f3c', 'stem');
  cane(g, [0.06, -0.05, -0.05], [0.06, H + 0.18, -0.05], 0.011);
  const nodes = climb(g, rnd, [0, 0, 0], [0, H, 0], 3 + s * 2, 0.014, stemMat, 0, 0.06);
  nodes.slice(1).forEach((p, i) => {
    const yaw = i * 2.3 + rnd() * 0.4, len = (0.15 + 0.04 * s) * (1.15 - (0.4 * p[1]) / H);
    leaf(g, geo, leafMat, p, yaw, 0.1 + rnd() * 0.3, len, 1.05);
    leaf(g, geo, leafMat, p, yaw + 2.6, 0.25 + rnd() * 0.3, len * 0.75, 1.05);
  });
  if (s < 3) return;
  [[0.36, 0.5], [0.6, -0.7], [0.83, 1.3]].forEach(([t, yaw], ti) => {
    const base = [0, H * t, 0], end = along(base, yaw, -0.3, 0.12);
    stem(g, base, end, 0.006, stemMat);
    if (s === 3) {
      for (let j = 0; j < 3; j++) flower(g, along(end, yaw + j - 1, -0.6, 0.035), 0.024, '#f6d23a', '#e9a21a', 5, [Math.sin(yaw), 0.2, Math.cos(yaw)]);
      return;
    }
    [[0, 0, 0], [0.05, -0.035, 0.012], [-0.045, -0.04, 0.02], [0.008, -0.08, 0.03], [0.045, -0.085, -0.012]].forEach(([dx, dy, dz], j) => {
      const c = ti === 2 && j > 2 ? '#8fbf3f' : ti === 2 && j > 1 ? '#ff8a24' : '#f02a1e';
      ball(g, [end[0] + dx * 1.3, end[1] + dy * 1.3 - 0.02, end[2] + dz * 1.3], 0.052, paint(c, 'fruit'));
    });
  });
}

export const CLIMBING_CROPS = { pea, runnerbean, tomato };
